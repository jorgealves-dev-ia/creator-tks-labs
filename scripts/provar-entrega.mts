/**
 * T4a · C1a — proves the video delivery and the site's security headers.
 *
 *   node scripts/provar-entrega.mts --base <address>               headers only, writes nothing
 *   node --env-file-if-exists=.env.local scripts/provar-entrega.mts --base https://creatortkslabs.shop --arquivo
 *
 * `--arquivo` creates three objects in Storage: a copy of the owner's largest
 * video and a synthetic file, both under `tiktok-entrega/simulated/<run>/`, and
 * a synthetic target outside that prefix, under `prova-entrega/<run>/`. It signs
 * only those, never an original, and removes at the end only what it created.
 *
 * A signed address is access to a private file, so `--arquivo` only talks to
 * production, or to a local site backed by a local Storage, and only after the
 * site's own proof passed. Nothing received from outside is printed. Any
 * failure exits with 1. docs/plano-tiktok-contas.md §9.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { request as http } from "node:http";
import { request as https } from "node:https";
import { parseArgs } from "node:util";

import { createClient } from "@supabase/supabase-js";

const PRODUCTION = "https://creatortkslabs.shop";
/** The CDN waits this long for the first byte, and between one chunk and the next. */
const CDN_LIMIT_MS = 120_000;
/** Vercel never caches above 10 MB, so the cache check needs a file below it. */
const SMALL_BYTES = 1_000_000;
const BRIEF_SECONDS = 30;

/** A message of ours, safe to print. Any other error may carry a signed address. */
class Stop extends Error {}

/** `blob:https://site/x` has the site's origin and no host: the request would go to this machine. */
const isWeb = (text = ""): text is string => /^https?:\/\//i.test(text) && URL.canParse(text);
const isLocal = (url: URL) => ["localhost", "127.0.0.1"].includes(url.hostname);

type Reply = { status: number; headers: Record<string, unknown>; body: Buffer; ms: number; maxGapMs: number };

/** Sends the path exactly as written: `fetch` would resolve `..` before it left. */
function read(origin: URL, path: string, method = "GET"): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    let last = start;
    let maxGapMs = 0;
    const chunks: Buffer[] = [];
    const tick = () => {
      const now = performance.now();
      maxGapMs = Math.max(maxGapMs, now - last);
      last = now;
    };
    const send = origin.protocol === "https:" ? https : http;
    const call = send(
      { hostname: origin.hostname, port: origin.port, path, method, timeout: CDN_LIMIT_MS },
      (response) => {
        tick();
        response.on("data", (chunk: Buffer) => {
          tick();
          chunks.push(chunk);
        });
        response.on("error", reject);
        response.on("end", () =>
          resolve({
            status: response.statusCode ?? 0,
            headers: response.headers,
            body: Buffer.concat(chunks),
            ms: performance.now() - start,
            maxGapMs,
          }),
        );
      },
    );
    call.on("timeout", () => call.destroy(new Stop("sem resposta em 120 s")));
    call.on("error", reject);
    call.end();
  });
}

let failures = 0;
let unproven = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name} · ${detail}`);
}
function onlyLive(name: string) {
  unproven++;
  console.log(`– ${name} · não provado: só no ar`);
}

function checkPage(name: string, reply: Reply, status: number, expected: Record<string, string>) {
  const wrong = Object.keys(expected).filter((key) => reply.headers[key] !== expected[key]);
  const headers = wrong.map((key) => `${key} ${key in reply.headers ? "diferente" : "ausente"}`).join(", ");
  check(name, reply.status === status && wrong.length === 0, `resposta ${reply.status} · ${headers || "cabeçalhos certos"}`);
}

const SITE = {
  "content-security-policy": "frame-ancestors 'none'",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};
const MEDIA = { "content-security-policy": "sandbox", "x-content-type-options": "nosniff" };
/** How a path that should not exist may be answered. A 5xx is a fault, not a refusal. */
const REFUSED = [307, 308, 400, 404];

async function proveSite(base: URL) {
  for (const method of ["GET", "HEAD"]) {
    checkPage(`${method} /`, await read(base, "/", method), 200, SITE);
    checkPage(`${method} /login`, await read(base, "/login", method), 200, SITE);
    const back = await read(base, "/api/auth/tiktok/callback?code=x&state=y", method);
    checkPage(`${method} volta do login`, back, 307, {
      ...SITE,
      "referrer-policy": "no-referrer",
      "cache-control": "no-store",
    });
    // Without a session: to the login page, and the one-time code stays behind.
    const clean = new URL(String(back.headers.location), base).href === new URL("/login", base).href;
    check(`${method} volta do login, sem o código`, clean, clean ? "vai para /login" : "endereço diferente de /login");
    checkPage(`${method} /midia, sem ir ao login`, await read(base, "/midia/nada", method), 404, MEDIA);
  }
  const inside = await read(base, "/midia/../studio");
  check("a exceção não abre tela privada", REFUSED.includes(inside.status), `resposta ${inside.status}`);
}

async function proveDelivery(base: URL, supabase: URL, key: string) {
  const admin = createClient(supabase.origin, key, { auth: { persistSession: false } });
  const storage = admin.storage.from("assets");
  const { data: owner } = await admin.from("platform_owners").select("user_id").limit(1).single();
  const { data: largest } = await admin
    .from("assets")
    .select("storage_path")
    .match({ user_id: owner?.user_id, storage_bucket: "assets", mime_type: "video/mp4" })
    .not("byte_size", "is", null)
    .order("byte_size", { ascending: false })
    .limit(1)
    .single();
  if (!largest) throw new Stop("não achei o maior vídeo da conta dona");

  const run = randomUUID();
  const folders = [`tiktok-entrega/simulated/${run}`, `prova-entrega/${run}`] as const;
  const name = () => `${randomUUID()}_${randomUUID()}_${randomUUID()}.mp4`;
  const [big, small, target] = [`${folders[0]}/${name()}`, `${folders[0]}/${name()}`, `${folders[1]}/alvo.mp4`];
  const bytes = randomBytes(SMALL_BYTES);
  const created: string[] = [];

  const create = async (path: string, creation: PromiseLike<{ error: unknown }>) => {
    if ((await creation).error) throw new Stop("não consegui criar um arquivo de teste");
    created.push(path);
  };
  const sign = async (path: string, seconds: number) => {
    const { data } = await storage.createSignedUrl(path, seconds);
    if (!data) throw new Stop("não consegui assinar um arquivo de teste");
    return new URL(data.signedUrl);
  };
  const media = (path: string) => path.replace("tiktok-entrega", "/midia");

  try {
    const options = { contentType: "video/mp4", cacheControl: "3600" };
    await create(big, storage.copy(largest.storage_path, big));
    await create(small, storage.upload(small, bytes, options));
    await create(target, storage.upload(target, bytes, options));

    const signed = await sign(big, 600);
    const direct = await read(signed, signed.pathname + signed.search);
    const through = await read(base, media(big) + signed.search);
    check("entrega sem redirecionar", through.status === 200, `resposta ${through.status}`);
    check(
      "arquivo igual ao do Storage",
      direct.status === 200 && through.body.equals(direct.body),
      `${through.body.length} de ${direct.body.length} bytes`,
    );
    const inherited = through.headers["content-type"] === "video/mp4";
    check("a cópia herda o tipo de vídeo", inherited, inherited ? "video/mp4" : "outro tipo");
    check(
      "tempo",
      through.maxGapMs < CDN_LIMIT_MS,
      `${Math.round(through.ms)} ms ao todo, maior espera ${Math.round(through.maxGapMs)} ms de ${CDN_LIMIT_MS}`,
    );
    // `next start` hands over the origin's headers as they came. What the CDN does is what this proves.
    if (isLocal(base)) onlyLive("cabeçalhos sobre o arquivo");
    else checkPage("cabeçalhos sobre o arquivo", through, 200, MEDIA);

    const token = signed.searchParams.get("token") ?? "";
    const at = token.lastIndexOf(".") + 5;
    const forged = token.slice(0, at) + (token[at] === "A" ? "B" : "A") + token.slice(at + 1);
    const altered = await read(base, `${media(big)}?token=${forged}`);
    check("assinatura alterada recusada", altered.status === 400, `resposta ${altered.status}`);

    // The same address, before and after it expires: a cached copy would answer both.
    const expiresAt = Date.now() + BRIEF_SECONDS * 1000;
    const brief = media(small) + (await sign(small, BRIEF_SECONDS)).search;
    const reads = [await read(base, brief), await read(base, brief)];
    const intact = reads.every((reply) => reply.status === 200 && reply.body.equals(bytes));
    check("duas leituras boas antes de vencer", intact, reads.map((reply) => reply.status).join(" e "));
    const cache = reads[1]!.headers["x-vercel-cache"];
    if (isLocal(base) && cache === undefined) onlyLive("segunda leitura fora do cache");
    else {
      const known = ["MISS", "BYPASS", "HIT", "STALE", "PRERENDER", "REVALIDATED"].find((value) => value === cache);
      check("segunda leitura fora do cache", cache === "MISS" || cache === "BYPASS", known ?? "sem evidência do cache");
    }

    // A valid signature for a file outside the prefix: if a path escapes, its bytes come out.
    const outside = await sign(target, 60);
    const control = await read(outside, outside.pathname + outside.search);
    if (!control.body.equals(bytes)) throw new Stop("o alvo da fuga não abre nem direto: a prova não valeria");
    const from = media(folders[0]);
    const attempts = {
      "fora do prefixo": `/midia/${target}`,
      "fuga com ..": `${from}/../../../${target}`,
      "fuga com %2e%2e": `${from}/%2e%2e/%2e%2e/%2e%2e/${target}`,
      "fuga com %2f": `${from}/..%2f..%2f..%2f${target}`,
      "fuga com barra dupla": `${from.replace("/midia/", "/midia//")}//..//..//..//${target}`,
    };
    for (const [label, path] of Object.entries(attempts)) {
      const reply = await read(base, path + outside.search);
      const leaked = reply.body.includes(bytes.subarray(0, 64)) ? reply.body.length : 0;
      // Only here may a 403 pass: Vercel's edge answers %2e%2e with it, before our rules.
      check(label, [...REFUSED, 403].includes(reply.status) && leaked === 0, `resposta ${reply.status}, ${leaked} bytes do alvo`);
    }

    await new Promise((resolve) => setTimeout(resolve, expiresAt + 4_000 - Date.now()));
    const expired = await read(base, brief);
    check("assinatura vencida recusada", intact && expired.status === 400, `resposta ${expired.status}`);
  } finally {
    const removal = created.length > 0 ? await storage.remove(created) : { error: null };
    const left = await Promise.all(folders.map((folder) => storage.list(folder)));
    const clean = !removal.error && left.every(({ data }) => data?.length === 0);
    check("arquivos de teste apagados", clean, clean ? `${created.length} de ${created.length}` : `confira ${folders.join(" e ")}`);
  }
}

try {
  const { values: args } = parseArgs({ options: { base: { type: "string" }, arquivo: { type: "boolean" } } });
  if (!isWeb(args.base)) throw new Stop("falta --base <endereço http ou https>");
  const base = new URL(args.base);
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (args.arquivo) {
    if (!isWeb(supabase) || !key) throw new Stop("--arquivo precisa das variáveis do Supabase no ambiente");
    const allowed = isLocal(base) ? isLocal(new URL(supabase)) : base.origin === PRODUCTION;
    if (!allowed) throw new Stop(`--arquivo só aceita ${PRODUCTION}, ou um site local com Storage local`);
  }
  await proveSite(base);
  if (args.arquivo) {
    if (failures > 0) throw new Stop("a prova do site falhou: não toquei no Storage");
    await proveDelivery(base, new URL(supabase!), key!);
  } else onlyLive("a entrega, sem --arquivo");
} catch (error) {
  check("parou", false, error instanceof Stop ? error.message : "falha de rede ou do Supabase");
}
console.log(failures > 0 ? `VERMELHO · ${failures}` : unproven > 0 ? `VERDE no que rodou · ${unproven} não provado` : "VERDE");
process.exitCode = failures > 0 ? 1 : 0;
