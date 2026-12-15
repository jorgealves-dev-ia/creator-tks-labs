import "server-only";

import { z } from "zod";

import { thumbnailPath } from "@/lib/assets/thumbnail-path";
import type { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  STYLE_KEYS,
  STYLE_MENU,
  STYLE_ORDER,
  readImageStyle,
  readVideoStyle,
  type ImageStyleChoice,
  type StyleKey,
  type VideoStyleChoice,
} from "@/lib/styles/menu";

/**
 * A biblioteca de estilos — docs/plano-estilos-video.md §3.5 e «O desenho da E4».
 *
 * O que mora aqui é a regra, com o cliente do Supabase recebido de fora: as
 * ações (`library-actions.ts`) só autenticam e chamam. Nada aqui toca em
 * dinheiro, nem chama provedor — é banco e Storage, com o RLS da pessoa.
 */

type ServerClient = Awaited<ReturnType<typeof createSupabaseServerClient>>;

export const LIBRARY_BUCKET = "style-library";
const SOURCE_BUCKET = "assets";
/** Uma hora: a biblioteca é aberta, olhada e fechada; não é a galeria. */
const URL_TTL_SECONDS = 60 * 60;
export const TITLE_MAX = 60;
const EXTRA_MAX = 600;
/** Quantos estilos salvos a biblioteca lê de uma vez. */
const READ_LIMIT = 200;

export type LibraryMedia = { videoUrl: string | null; beforeUrl: string | null };

export type SavedStyleCard = LibraryMedia & {
  id: string;
  title: string;
  baseStyle: StyleKey;
  imageChoice: ImageStyleChoice | null;
  videoChoice: VideoStyleChoice | null;
  imageExtraPt: string | null;
  videoExtraPt: string | null;
  published: boolean;
  mine: boolean;
};

export type HouseStyleCard = {
  key: StyleKey;
  /** O último estilo publicado com esta base — o exemplo do cartão da casa. */
  example: (LibraryMedia & { fromTitle: string }) | null;
};

export type StyleLibrary = {
  isOwner: boolean;
  house: HouseStyleCard[];
  /** Os publicados, de qualquer conta (só a dona publica). */
  team: SavedStyleCard[];
  /** Os da pessoa que ainda não foram publicados. */
  mine: SavedStyleCard[];
};

const styleKey = z.enum(STYLE_KEYS);

const rowSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  title: z.string(),
  base_style: z.string(),
  image_choice: z.unknown(),
  video_choice: z.unknown(),
  image_extra_pt: z.string().nullable(),
  video_extra_pt: z.string().nullable(),
  example_path: z.string(),
  before_path: z.string().nullable(),
  published: z.boolean(),
  published_at: z.string().nullable(),
});

type Row = z.infer<typeof rowSchema>;

async function signPaths(supabase: ServerClient, paths: readonly string[]): Promise<Map<string, string>> {
  const unique = [...new Set(paths)];
  const signed = new Map<string, string>();

  if (unique.length === 0) return signed;

  const { data } = await supabase.storage.from(LIBRARY_BUCKET).createSignedUrls(unique, URL_TTL_SECONDS);

  for (const entry of data ?? []) {
    if (entry.path && entry.signedUrl) signed.set(entry.path, entry.signedUrl);
  }

  return signed;
}

/** O que o salvo guarda, lido de novo como se viesse de qualquer versão do código. */
function cardOf(row: Row, userId: string, urls: ReadonlyMap<string, string>): SavedStyleCard | null {
  const base = styleKey.safeParse(row.base_style);

  // Um estilo de base que o catálogo deixou de conhecer não vira cartão: «Usar»
  // marcaria uma chave que o servidor recusa.
  if (!base.success) return null;

  const image = readImageStyle(row.image_choice);
  const video = readVideoStyle(row.video_choice);

  return {
    id: row.id,
    title: row.title,
    baseStyle: base.data,
    imageChoice: image?.key === base.data ? image : null,
    videoChoice: video?.key === base.data ? video : null,
    imageExtraPt: row.image_extra_pt,
    videoExtraPt: row.video_extra_pt,
    published: row.published,
    mine: row.user_id === userId,
    videoUrl: urls.get(row.example_path) ?? null,
    beforeUrl: row.before_path ? (urls.get(row.before_path) ?? null) : null,
  };
}

export async function readLibrary(
  supabase: ServerClient,
  userId: string,
  isOwner: boolean,
): Promise<StyleLibrary> {
  const { data } = await supabase
    .from("saved_styles")
    .select(
      "id, user_id, title, base_style, image_choice, video_choice, image_extra_pt, video_extra_pt, example_path, before_path, published, published_at",
    )
    .order("created_at", { ascending: false })
    .limit(READ_LIMIT);

  const rows = (data ?? []).flatMap((value) => {
    const parsed = rowSchema.safeParse(value);
    return parsed.success ? [parsed.data] : [];
  });

  const urls = await signPaths(
    supabase,
    rows.flatMap((row) => [row.example_path, ...(row.before_path ? [row.before_path] : [])]),
  );

  const cards = rows.flatMap((row) => {
    const card = cardOf(row, userId, urls);
    return card ? [{ card, publishedAt: row.published_at }] : [];
  });

  const team = cards
    .filter(({ card }) => card.published)
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .map(({ card }) => card);

  const house = STYLE_ORDER.map((key): HouseStyleCard => {
    const latest = team.find((card) => card.baseStyle === key && card.videoUrl);

    return {
      key,
      example: latest
        ? { videoUrl: latest.videoUrl, beforeUrl: latest.beforeUrl, fromTitle: latest.title }
        : null,
    };
  });

  return {
    isOwner,
    house,
    team,
    mine: cards.filter(({ card }) => card.mine && !card.published).map(({ card }) => card),
  };
}

// ---------------------------------------------------------------------------
// Salvar como estilo — a partir do Resultado de um vídeo
// ---------------------------------------------------------------------------

export const saveInputSchema = z.strictObject({
  assetId: z.uuid(),
  baseStyle: styleKey,
  title: z.string().max(TITLE_MAX).optional(),
});

export type SaveStyleResult =
  | { ok: true; id: string; title: string }
  | { ok: false; reason: "invalid" | "not_found" | "not_video" | "copy_failed" | "error" };

const paramsSchema = z.object({
  source_asset_id: z.string().optional(),
  prompt_pt: z.string().optional(),
  estilo: z.unknown().optional(),
});

const referenceSchema = z.object({
  tipo: z.string().optional(),
  asset_id: z.string().optional(),
  grupo: z.object({ rotulo: z.string().nullable().optional() }).nullable().optional(),
});

const structureSchema = z.object({
  receita: z.object({ versao: z.string().optional() }).nullable().optional(),
  referencias: z.array(z.unknown()).optional(),
});

function extensionOf(path: string, mime: string): string {
  const fromPath = /\.([a-z0-9]{2,5})$/i.exec(path)?.[1];

  if (fromPath) return fromPath.toLowerCase();

  return mime.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "bin";
}

function clean(text: string | null | undefined): string | null {
  const trimmed = (text ?? "").trim();
  return trimmed === "" ? null : trimmed.slice(0, EXTRA_MAX);
}

/** O nome que o motor dá quando a pessoa não dá: o estilo e o produto. Nunca a data. */
export function defaultTitle(base: StyleKey, productLabel: string | null): string {
  const style = STYLE_MENU[base].pt;
  const label = productLabel?.trim();
  const title = label ? `${style} · ${label}` : `${style} · salvo`;

  return title.length <= TITLE_MAX ? title : `${title.slice(0, TITLE_MAX - 1).trimEnd()}…`;
}

type GenerationRead = {
  id: string;
  params: z.infer<typeof paramsSchema>;
  structure: z.infer<typeof structureSchema>;
  promptPt: string | null;
};

async function generationOf(supabase: ServerClient, assetId: string): Promise<GenerationRead | null> {
  const { data } = await supabase
    .from("generations")
    .select("id, params, prompt_compiled, prompt_user_pt")
    .eq("result_asset_id", assetId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data) return null;

  const params = paramsSchema.safeParse(data.params);
  const compiled = z.object({ structure: z.unknown() }).safeParse(data.prompt_compiled);
  const structure = structureSchema.safeParse(compiled.success ? compiled.data.structure : null);

  return {
    id: data.id,
    params: params.success ? params.data : {},
    structure: structure.success ? structure.data : {},
    promptPt: data.prompt_user_pt,
  };
}

export async function saveStyleFromVideo(
  supabase: ServerClient,
  userId: string,
  input: unknown,
): Promise<SaveStyleResult> {
  const parsed = saveInputSchema.safeParse(input);

  if (!parsed.success) return { ok: false, reason: "invalid" };

  const { assetId, baseStyle } = parsed.data;

  // 1. O vídeo — da pessoa (o RLS só devolve o que é dela).
  const { data: video } = await supabase
    .from("assets")
    .select("id, kind, storage_path, mime_type, user_id")
    .eq("id", assetId)
    .maybeSingle();

  if (!video || video.user_id !== userId) return { ok: false, reason: "not_found" };
  if (video.kind !== "video") return { ok: false, reason: "not_video" };

  // 2. Como ele nasceu: o estilo do vídeo, a imagem de partida e, dela, o estilo
  //    da imagem e a foto do produto. Um vídeo de antes dos estilos não tem nada
  //    disso, e tudo bem: vale o estilo de base que a pessoa escolheu.
  const videoGen = await generationOf(supabase, assetId);
  const videoStyle = readVideoStyle(videoGen?.params.estilo);
  const sourceId = videoGen?.params.source_asset_id ?? null;
  const imageGen = sourceId ? await generationOf(supabase, sourceId) : null;
  const imageStyle = readImageStyle(imageGen?.params.estilo);

  const products = (imageGen?.structure.referencias ?? []).flatMap((value) => {
    const reference = referenceSchema.safeParse(value);
    return reference.success && reference.data.tipo === "produto" && reference.data.asset_id
      ? [reference.data]
      : [];
  });

  const beforeId = products[0]?.asset_id ?? sourceId;
  const { data: before } = beforeId
    ? await supabase
        .from("assets")
        .select("id, storage_path, mime_type, user_id, kind")
        .eq("id", beforeId)
        .maybeSingle()
    : { data: null };

  const title =
    parsed.data.title?.trim() || defaultTitle(baseStyle, products[0]?.grupo?.rotulo ?? null);

  // 3. As cópias. O exemplo é da biblioteca, não da galeria (decisão 10).
  const id = crypto.randomUUID();
  const folder = `${userId}/${id}`;
  const examplePath = `${folder}/exemplo.${extensionOf(video.storage_path, video.mime_type)}`;
  const source = supabase.storage.from(SOURCE_BUCKET);
  const copied: string[] = [];

  const { error: copyError } = await source.copy(video.storage_path, examplePath, {
    destinationBucket: LIBRARY_BUCKET,
  });

  if (copyError) return { ok: false, reason: "copy_failed" };

  copied.push(examplePath);

  let beforePath: string | null = null;

  if (before && before.user_id === userId && before.kind === "image") {
    // A miniatura primeiro: o «antes» é um canto do cartão, e a foto inteira
    // custaria egress em cada abertura da biblioteca. Sem miniatura, a original.
    const extension = extensionOf(before.storage_path, before.mime_type);

    for (const [from, ext] of [
      [thumbnailPath(before.storage_path), "webp"],
      [before.storage_path, extension],
    ] as const) {
      const target = `${folder}/antes.${ext}`;
      const { error } = await source.copy(from, target, { destinationBucket: LIBRARY_BUCKET });

      if (!error) {
        beforePath = target;
        copied.push(target);
        break;
      }
    }
  }

  // 4. A linha. Se ela falha, as cópias saem: arquivo sem linha é órfão.
  const { error: insertError } = await supabase.from("saved_styles").insert({
    id,
    user_id: userId,
    title,
    base_style: baseStyle,
    image_choice: imageStyle?.key === baseStyle ? imageStyle : null,
    video_choice: videoStyle?.key === baseStyle ? videoStyle : null,
    image_extra_pt: imageStyle?.key === baseStyle ? clean(imageGen?.promptPt) : null,
    video_extra_pt: videoStyle?.key === baseStyle ? clean(videoGen?.params.prompt_pt) : null,
    example_path: examplePath,
    example_mime: video.mime_type.startsWith("video/") ? video.mime_type : "video/mp4",
    before_path: beforePath,
    from_generation_id: videoGen?.id ?? null,
    recipe_version: videoGen?.structure.receita?.versao ?? null,
  });

  if (insertError) {
    await supabase.storage.from(LIBRARY_BUCKET).remove(copied).catch(() => undefined);
    return { ok: false, reason: "error" };
  }

  return { ok: true, id, title };
}

// ---------------------------------------------------------------------------
// Publicar e apagar
// ---------------------------------------------------------------------------

export const idInputSchema = z.strictObject({ id: z.uuid() });
export const publishInputSchema = z.strictObject({ id: z.uuid(), published: z.boolean() });

export async function publishStyle(supabase: ServerClient, input: unknown): Promise<boolean> {
  const parsed = publishInputSchema.safeParse(input);

  if (!parsed.success) return false;

  const { data, error } = await supabase.rpc("set_style_published", {
    p_style_id: parsed.data.id,
    p_published: parsed.data.published,
  });

  return !error && data === true;
}

export async function deleteSavedStyle(
  supabase: ServerClient,
  userId: string,
  input: unknown,
): Promise<boolean> {
  const parsed = idInputSchema.safeParse(input);

  if (!parsed.success) return false;

  const { data } = await supabase
    .from("saved_styles")
    .delete()
    .eq("id", parsed.data.id)
    .eq("user_id", userId)
    .select("example_path, before_path");

  const row = data?.[0];

  if (!row) return false;

  // A linha saiu; os arquivos vão atrás. Se a remoção falhar, ficam órfãos no
  // balde da biblioteca — que a varredura ainda não cobre (aberto no ESTADO).
  await supabase.storage
    .from(LIBRARY_BUCKET)
    .remove([row.example_path, ...(row.before_path ? [row.before_path] : [])])
    .catch(() => undefined);

  return true;
}
