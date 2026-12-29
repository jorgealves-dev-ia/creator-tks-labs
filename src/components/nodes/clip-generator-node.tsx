"use client";

import { Handle, Position, useReactFlow, type Node, type NodeProps } from "@xyflow/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useShallow } from "zustand/react/shallow";

import { BlockPorts, PortRefusalLine } from "@/components/nodes/block-ports";
import { StatusPill, VideoBalanceNotice } from "@/components/nodes/block-parts";
import { DownloadButton } from "@/components/nodes/download-button";
import { GeneratingFrame, useNow } from "@/components/nodes/generating-frame";
import { NodeHeader } from "@/components/nodes/node-header";
import { AdjustDialog, VoiceDialog } from "@/components/nodes/clip-dialogs";
import { HoverTip } from "@/components/nodes/pop-menu";
import { TimeEstimate } from "@/components/nodes/time-estimate";
import { useInputPicture } from "@/components/nodes/use-input-picture";
import { useResultColumn } from "@/components/nodes/use-result-column";
import { useVideoCatalog } from "@/components/nodes/use-video-catalog";
import { VideoConfig } from "@/components/nodes/video-config";
import { WiredPromptNote } from "@/components/nodes/wired-prompt-note";
import { garantirQuadroDerivado } from "@/lib/assets/derive-frame";
import { type LastFrameFailure } from "@/lib/assets/last-frame";
import { useBusyNodes } from "@/lib/canvas/busy-nodes";
import type { SignedAssetUrls } from "@/lib/assets/actions";
import { signAssets } from "@/lib/assets/sign-batch";
import { BOARD_SLUG, BORN_CLIP, bornClipModel, clipNumbers, clipRoles, clipSources, sharedRole, type ClipPictureRole, productPhotos, productRequest, type ClipProductCard, hasPendingClick, ownsItsSound, clickSlot, settleClick, speechWarning, takeClick, translatesSpeech, watchClicks, type ClipRole } from "@/lib/canvas/clip";
import { openingVideos } from "@/lib/canvas/opening";
import { wiredPrompt } from "@/lib/canvas/prompt-cards";
import { cardPicture, useCanvasStore } from "@/lib/canvas/store";
import { ClipPictures } from "@/components/nodes/clip-pictures";
import { citedImageNumbers } from "@/lib/video/image-citations";
import { PROMPT_MAX_LENGTH } from "@/lib/generation/capacity";
import { gatherPictures } from "@/lib/generation/clip-pictures";
import { useGenerationTick } from "@/lib/generation/generation-feed";
import { listNodeVideos, type VideoJobRow } from "@/lib/generation/history";
import { findMentions } from "@/lib/generation/mentions";
import { videoFrameState } from "@/lib/generation/progress";
import { durationLabel, estimateFor, videoTimeKey } from "@/lib/generation/timing";
import { refreshGenerationTimes, useGenerationTimes } from "@/lib/generation/timing-store";
import { CLIP_REFERENCES_PROMPT_LIMIT, VIDEO_PROMPT_LIMIT, reconcileVideo, requestVideoGeneration, type VideoGenerationFailure, CLIP_MUSIC_LIMIT, CLIP_CARDS_LIMIT, CLIP_NOTE_LIMIT, CLIP_SPEECH_LIMIT, type ClipDirections, type ClipSpeech } from "@/lib/generation/video-contract";
import { t } from "@/lib/i18n/pt-BR";
import { holdQuoted, withoutQuotes } from "@/lib/prompt/quoted";
import { useBalance } from "@/lib/sparks/balance-store";
import { REFRAME_RATIOS, cropSize, pictureLimits, textRatio, sameRatio } from "@/lib/video/framing";
import { clipSchema } from "@/lib/video/motion-control-model";
import { motionModel } from "@/lib/video/motion-models";
import { resolveVideoChoice, soundAvailable, soundExtraOf } from "@/lib/video/video-options";

/**
 * «Criar um vídeo» — a video from words, from one picture, or from both.
 *
 * The sibling of `video-generator-node.tsx` and built on the same rule: the live
 * state is the database, read through `listNodeVideos` and re-read on the
 * Realtime tick. Three things are its own:
 *
 *   the pictures  are read from the wires and the cards every time, never copied
 *                 into the block
 *   the model     is born as the first that can start from words alone
 *   the click     carries a number (`lib/canvas/clip.ts`): one click, one video
 *   the roles     a picture with a role («Storyboard», «Personagem»…) goes as a
 *                 guide, not as the first frame; as many as the model takes, and the choices made
 *                 there are kept apart from the usual ones
 *
 * No sales adjustments, no try-on, no back view, no examples, no type to pick.
 */

const copy = t.videoNode;
const own = t.clipNode;

export type ClipGeneratorNodeData = {
  placedResults?: string[];
  modelId?: string | null;
  durationSeconds?: number | null;
  resolution?: string | null;
  withAudio?: boolean;
  /** Null = the picture's own ratio; from words alone, the vertical one. */
  aspectRatio?: string | null;
  /** «A voz do modelo» chosen in «Voz e fala». The line is kept while it is off. */
  voice?: boolean;
  speechText?: string;
  speaker?: ClipSpeech["speaker"];
  camera?: ClipDirections["camera"] | null;
  pace?: ClipDirections["pace"] | null;
  look?: ClipDirections["look"] | null;
  /** The model that copies a movement, kept apart: taking the wire off gives the usual one back. */
  motionModelId?: string | null;
  /** The role said for each wired picture; nothing written down = the card's mark, or none. */
  references?: ClipRole[];
  /** The card that is «Primeira cena», when the person said so. */
  firstScene?: string | null;
  /** The number of each wired card, which stays with it. */
  numbers?: Record<string, number>;
  /** The choices made with roles, apart: going back gives the others as they were. */
  board?: { modelId?: string; durationSeconds?: number; resolution?: string; aspectRatio?: string };
  /** «Trilha sonora», in any form of the block that has sound. */
  music?: string;
};

export type ClipGeneratorNodeType = Node<ClipGeneratorNodeData, "clip-generator">;

// The video block's limits and marks, which it keeps to itself.
const INPUT_CARD_WIDTH = 224;
const CLIP_NODE_WIDTH = 400;
const MAX_LIVE_VIDEOS = 4;
const CONTINUE_PORT_TOP = 237;
const RECONCILE_AFTER_SECONDS = 90;
const PLACED_KEPT = 60;

const isLive = (job: VideoJobRow) => job.status === "queued" || job.status === "running";

/** With a picture: the model's own ratios; a model with none follows the picture, and the house crops. */
const ratiosOf = (model: { aspectRatios: readonly string[] }): readonly string[] =>
  model.aspectRatios.length > 0 ? model.aspectRatios : REFRAME_RATIOS;

/** A scenery is the setting, or the scene the video starts in. */
const SCENE_MENU: readonly ClipPictureRole[] = ["setting", "first"];

/** The photos a wired card brings: a product's, or its one. */
const shots = (card: { assetId: string | null; product?: ClipProductCard }) => card.product?.photos.map((photo) => photo.assetId) ?? (card.assetId ? [card.assetId] : []);

export function ClipGeneratorNode({ id, data, selected }: NodeProps<ClipGeneratorNodeType>) {
  const providers = useVideoCatalog();
  const projectId = useCanvasStore((state) => state.projectId);
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const addContinuation = useCanvasStore((state) => state.addContinuation);
  const placeResult = useResultColumn(id);
  const balance = useBalance((state) => state.sparks);
  const tick = useGenerationTick(id);
  const { setCenter, getZoom } = useReactFlow();

  const [jobs, setJobs] = useState<VideoJobRow[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState<string | null>(null);
  const [continuing, setContinuing] = useState(false);
  const [continueNote, setContinueNote] = useState<string | null>(null);
  /** The lock that exists before any `await` — a state would arrive one render late. */
  const sending = useRef(false);
  /** A number still written down means a request whose answer never came. */
  const flowId = useCanvasStore((state) => state.workflowId);
  const pending = useSyncExternalStore(watchClicks, () => hasPendingClick(clickSlot(flowId, id)), () => false);

  const prompt = useCanvasStore((state) => wiredPrompt(state.nodes, state.edges, id)).trim();
  // Each wired picture as a string, so the selector stays stable.
  const wired = useCanvasStore(
    useShallow((state) =>
      clipSources(state.nodes, state.edges, id).map((card) => {
        const node = state.nodes.find((entry) => entry.id === card);
        const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
        // On a product card the field is its description, never an instruction.
        const product: ClipProductCard | undefined =
          node?.type === "input-product"
            ? { photos: productPhotos(node.data), name: text(node.data.nome), description: text(node.data.instrucao), readingId: text(node.data.readingId) }
            : undefined;
        const note = product ? "" : text(node?.data.instrucao).slice(0, CLIP_NOTE_LIMIT);
        const assetId = product ? (product.photos[0]?.assetId ?? null) : cardPicture(state.nodes, card) || null;

        return JSON.stringify({ source: card, assetId, type: node?.type, kind: String(node?.data.kind ?? ""), note, product });
      }),
    ),
  );
  const cards = wired.map((entry) => JSON.parse(entry) as { source: string; assetId: string | null; type?: string; kind: string; note: string; product?: ClipProductCard });
  const numbers = clipNumbers(data.numbers, cards.map((card) => card.source));
  const roles = clipRoles(data, cards);
  const pictures = cards.map((card, i) => ({ ...card, number: numbers[i]!, role: roles[i]!, chosen: data.firstScene === card.source || (data.references ?? []).some((entry) => entry.source === card.source) })).sort((a, b) => a.number - b.number);
  // Alone and unmarked it is the first scene, as before; anything else goes as references.
  /** What goes in the request: the tiles keep each card's own mark, a repeated photo is sent with one. */
  const hasProduct = pictures.some((entry) => entry.product);
  /** The photos a product shows: another card with one of them counts as the product's, unless it opens the video. */
  const owned = new Set(pictures.flatMap((entry) => (entry.product ? shots(entry) : [])));
  const sent = pictures.map((entry) => {
    if (!entry.assetId) return entry;
    // A product's photo is the product's, unless a card asks to open the video with it.
    const role = !owned.has(entry.assetId)
      ? sharedRole(pictures, entry.assetId)
      : pictures.some((other) => other.assetId === entry.assetId && other.role === "first") ? ("first" as const) : ("product" as const);

    return { ...entry, role };
  });
  // The card that asked to open the video, when its photo is on more than one.
  const first = sent.find((entry) => entry.role === "first" && entry.source === data.firstScene) ?? sent.find((entry) => entry.role === "first");
  /** A first scene that every card shows is one picture: it goes the usual way, with no reference. */
  const marked = pictures.length > 0 && !(first && pictures.every((entry) => entry.assetId === first.assetId && shots(entry).every((photo) => photo === first.assetId)));
  /** The only photo of the product already opens the video: nothing would be left to consult. */
  const onlyFirst = !marked && hasProduct;
  const picture = pictures.length === 0 ? undefined : marked ? (first?.assetId ?? null) : pictures[0]!.assetId;
  const textOnly = pictures.length === 0;
  const movementWires = (state: ReturnType<typeof useCanvasStore.getState>) =>
    state.edges.filter((edge) => edge.target === id && state.nodes.some((n) => n.id === edge.source && n.type === "input-motion"));
  const wiredMotion = useCanvasStore((state) => {
    const wires = movementWires(state);

    if (wires.length === 0) return null;
    return wires.length > 1 ? "multiple" : (state.nodes.find((n) => n.id === wires[0]!.source) ?? null);
  });
  const copying = wiredMotion !== null;
  const motionClip = clipSchema.safeParse(wiredMotion && wiredMotion !== "multiple" ? wiredMotion.data.motion : null).data;
  /** The video is born from the words: no picture, and no movement that would ask for one. */
  const fromText = textOnly && !copying;

  // ── The catalogue decides the model, the choice and the price, in this order ──
  const sold = providers.filter((provider) => provider.status === "ready").flatMap((provider) => provider.models);
  // The roles are offered to a wired picture, and only while some model serves them.
  const canRole = !textOnly && !copying && sold.some((entry) => Boolean(entry.referenceAspectRatios));
  const roled = canRole && marked;
  const sheetMarked = marked && sent.some((entry) => entry.role === "storyboard");
  /** A sheet keeps its own choices and opens on its route. How many pictures there are never changes the model. */
  const sheet = roled && sheetMarked;
  /** What goes as a guide: all of them but the first scene. */
  const others = roled ? sent.filter((entry) => entry.number !== first?.number) : [];
  // The same photo on two cards goes once: the count is of photos.
  const photos = new Set(pictures.flatMap((entry) => (entry.assetId ? shots(entry) : [entry.source]))).size;
  // A product's photo on another card has its own line, unless it opens the video.
  const repeated = pictures.filter((entry, i) => entry.assetId && !entry.product && (!owned.has(entry.assetId) || entry.assetId === first?.assetId) && pictures.findIndex((other) => !other.product && other.assetId === entry.assetId) < i);
  const repeatedPhotos = [...new Set(repeated.map((entry) => entry.assetId!))];
  const empty = roled ? pictures.find((entry) => entry.assetId === null) : undefined;
  const imageGone = useMissingPicture((roled ? pictures.flatMap(shots) : [picture]).filter(Boolean).join(","));
  const waiting = roled ? empty !== undefined : picture === null;
  const chosen = sheet ? { durationSeconds: data.durationSeconds, resolution: data.resolution, ...data.board } : data;
  // As with the line: no letter and no digit is an empty field.
  const music = !copying && /[\p{L}\p{N}]/u.test(data.music ?? "") ? data.music!.trim() : "";
  const models = sold
    // With a movement wired, only the models that copy one; without it, only the others.
    .filter((entry) => (motionModel(entry.slug) !== null) === copying)
    .filter((entry) => !sheet || Boolean(entry.referenceAspectRatios));
  const model = copying
    ? (models.find((entry) => entry.id === data.motionModelId) ?? models.find((entry) => entry.isDefault) ?? models[0] ?? null)
    : sheet
      ? (models.find((entry) => entry.id === data.board?.modelId) ?? models.find((entry) => entry.slug === BOARD_SLUG) ?? models[0] ?? null)
      : (models.find((entry) => entry.id === data.modelId) ?? bornClipModel(models));
  // A movement is sold by the seconds of the trecho, without sound: no line, no price, no click.
  const option = copying
    ? (model?.videoOptions.find((entry) => entry.seconds === motionClip?.seconds && !entry.withAudio) ?? null)
    : model
    ? resolveVideoChoice(model.videoOptions, {
        seconds: chosen.durationSeconds ?? BORN_CLIP.seconds,
        resolution: chosen.resolution ?? undefined,
        // A voice and a music need sound, and a picture with a role always has it: the price moves at once.
        withAudio: roled || data.voice === true || music !== "" || (data.withAudio ?? BORN_CLIP.withAudio),
      })
    : null;
  // The bar exists before the trecho does, showing what the model sells; the button has no price yet.
  const barOption = option ?? (copying && model ? resolveVideoChoice(model.videoOptions) : null);
  const textRatios = model?.textAspectRatios ?? null;
  const needsImage = fromText && model !== null && textRatios === null;
  /** With roles the ratio is asked for by name: a picture's own would be the video's otherwise. */
  const boardRatios = roled ? (model?.referenceAspectRatios ?? null) : null;
  const aspectRatio = !model
    ? null
    : boardRatios
      ? textRatio(boardRatios, (sheet ? data.board?.aspectRatio : null) ?? data.aspectRatio ?? null)
      : fromText
      ? textRatios && textRatio(textRatios, data.aspectRatio ?? null)
      : data.aspectRatio && ratiosOf(model).includes(data.aspectRatio)
        ? data.aspectRatio
        : null;
  const price = option?.sparks ?? 0;
  /** The server cuts the first scene to the chosen format when other pictures go with it: its own rule. */
  const firstShape = usePictureShape(roled ? (first?.assetId ?? null) : null);
  const cropNumber = roled ? first?.number : pictures[0]?.number;
  /** The smallest side the model takes, and the picture the server would cut to fit the format. */
  const minSide = model ? (pictureLimits(model.slug)?.minImageSide ?? 0) : 0;
  const cropSource = minSide > 0 && !copying && aspectRatio && picture && (roled || model!.aspectRatios.length === 0) ? picture : null;
  /** Only when the cut is what makes it small: one that was already small is refused as before. */
  const cutsSmall = (size: { width: number; height: number } | null) => {
    const cut = size && !sameRatio(size.width, size.height, aspectRatio!) ? cropSize(size.width, size.height, aspectRatio!) : null;

    return cut !== null && Math.min(size!.width, size!.height) >= minSide && Math.min(cut.width, cut.height) < minSide;
  };
  // The size kept with the asset only releases. When it would stop the button, or there is none, the original is
  // measured: the thumbnail is 512 px at most, and would make any cut look small.
  const asset = useSignedAsset(cropSource);
  const kept = asset?.width && asset.height ? { width: asset.width, height: asset.height } : null;
  const cropSmall = cutsSmall(useImageShape(asset && (!kept || cutsSmall(kept)) ? asset.full : null));
  // While the photo is not measured the button may already be on: the cut must not come as a surprise.
  const firstCut = !(roled && first && aspectRatio) ? null : !firstShape ? "maybe" : sameRatio(firstShape.width, firstShape.height, aspectRatio) ? null : "sure";
  // ── More pictures than the model takes: nothing is dropped and nothing changes by itself ──
  const limit = canRole ? (model?.referenceImages ?? 1) : 1;
  const hasScenery = cards.some((card) => card.type === "input-scene");
  // A product or a scenery on a model that takes no reference: the model is what is wrong, not the count.
  const over = roled && model !== null && photos > limit && (Boolean(model.referenceAspectRatios) || !(hasProduct || hasScenery));
  const clash = roled && model !== null && first !== undefined && photos > 1 && !model.referenceFirstScene;
  /** A model with no reference route takes no picture as a guide, not even one. */
  const noRefs = roled && model !== null && !over && !model.referenceAspectRatios;
  const fits = over || clash || noRefs
    ? models.filter((entry) => entry.id !== model!.id && Boolean(entry.referenceAspectRatios) && (entry.referenceImages ?? 0) >= photos && (!(first && photos > 1) || entry.referenceFirstScene))
    : [];
  const swap = fits.find((entry) => entry.slug === BOARD_SLUG) ?? fits[0];
  /** The price of the same choices on the model offered. */
  const swapPrice = swap
    ? resolveVideoChoice(swap.videoOptions, {
        seconds: chosen.durationSeconds ?? BORN_CLIP.seconds,
        resolution: chosen.resolution ?? undefined,
        withAudio: true,
      })?.sparks
    : undefined;
  const pickModel = (modelId: string) =>
    updateNodeData(id, copying ? { motionModelId: modelId } : sheet ? { board: { ...data.board, modelId } } : { modelId });
  // ── «Voz e fala» and «Ajustes» ──
  const [dialog, setDialog] = useState<"voice" | "adjust" | null>(null);
  // A movement leaves the voice and the adjustments out; what was chosen stays for when the wire goes.
  const speechOn = data.voice === true && !copying;
  const speechText = (data.speechText ?? "").trim();
  // No letter and no digit is an empty field: there is nothing to say (the server's rule too).
  const spoken = /[\p{L}\p{N}]/u.test(speechText);
  const speaker = data.speaker ?? "on_camera";
  const owns = model !== null && ownsItsSound(model.slug);
  const sells = model !== null && option !== null && soundAvailable(model.videoOptions, option.resolution);
  const canSound = owns || sells;
  /** Why the sound switch is on and does not move. */
  const lockedSound = copying
    ? undefined
    : owns
      ? own.lockedSound
      : roled
        ? sheet ? own.board.sound : own.roles.sound
        : speechOn && sells
          ? own.soundForVoice
          : music && sells
            ? own.music.sound
            : undefined;
  /** The same reason, or why it is off, written in the block. Without sound, a chosen voice has its own line. */
  const soundNote = copying
    ? copy.config.motionSoundTip
    // Over the limit, the line about the pictures would contradict the warning.
    : noRefs || (over && lockedSound === own.roles.sound)
      ? null
      : (lockedSound ?? (option && !canSound && !speechOn ? copy.config.soundUnavailable : null));
  const directions: ClipDirections = {
    camera: data.camera ?? undefined,
    pace: data.pace ?? undefined,
    look: textOnly ? (data.look ?? undefined) : undefined,
  };
  const adjustments = copying ? 0 : Object.values(directions).filter(Boolean).length;
  // A model that reads no words gets none, and the block says so.
  const readsText = !copying || motionModel(model?.slug)?.readsText !== false;
  const sentPrompt = readsText ? prompt : "";
  /** The cards of the photo that opens the video: their instructions go as the first frame's. A movement takes none. */
  const openers = copying || !picture ? [] : roled ? [first!] : sent.filter((entry) => entry.assetId === picture);
  const sourceNotes = openers.flatMap((entry) => entry.note || []);
  /** The number the first scene travels with. */
  const opener = (first ?? openers[0])?.number;
  /** The server takes so many cards in one request, repeated photos included, and so many notes of one photo. */
  const tooManyCards = (roled ? pictures.length : sourceNotes.length) > CLIP_CARDS_LIMIT;
  /** What the request says of the pictures. The button is off while any of them is empty. */
  const pictured = {
    ...(roled
      ? {
          references: others.map((entry) => ({
            assetId: entry.assetId!,
            number: entry.number,
            ...(entry.product
              ? { product: productRequest(entry.product) }
              : {
                  ...(entry.role && entry.role !== "first" ? { role: entry.role } : {}),
                  ...(entry.note ? { note: entry.note } : {}),
                }),
          })),
        }
      : {}),
    ...((roled && first) || sourceNotes.length > 0 ? { sourceNumber: opener! } : {}),
    ...(sourceNotes.length > 0 ? { sourceNotes } : {}),
  };
  /** The cards whose instruction goes. */
  const noted = copying ? [] : (roled ? sent : openers).filter((entry) => entry.note);
  /** What the server would refuse in each. With no reference it knows the first scene by one number only. */
  const badNotes = noted.flatMap(({ number, source, note }) => {
    const say = findMentions(note).length > 0
      ? own.note.mention(number)
      : holdQuoted(note) === null
        ? own.note.quotes(number)
        : citedImageNumbers(note).some((n) => n !== opener && openers.some((entry) => entry.number === n))
          ? own.note.samePhoto(openers.map((entry) => entry.number), opener!)
          : null;

    return say ? [{ number, source, say }] : [];
  });
  // The photo of the first scene whose note cites the other card: its line already says it is one.
  const samePhoto = own.note.samePhoto(openers.map((entry) => entry.number), opener!);
  const repeatedSaid = repeatedPhotos.filter((asset) => asset !== picture || !((tooManyCards && !roled) || badNotes.some((entry) => entry.say === samePhoto)
    // A product's photo that opens the video: a Storyboard card has its own line, and any other needs this one.
    || (roled && owned.has(asset) && pictures.every((entry) => entry.assetId !== asset || entry.product || entry.role === "first" || entry.role === "storyboard"))));
  /** The request's pictures as the server will seat them: whose photo is whose, and which text goes. */
  const gathered = gatherPictures(pictured.references ?? [], picture ? { assetId: picture, number: opener, notes: sourceNotes } : null);
  const described = gathered.products.map((product) => product.description || product.name || "");
  /** The words as written, in Portuguese: past the limit already, the server would only refuse them later. */
  const letters = [sentPrompt, speechOn ? speechText : "", music, ...gathered.notes.map((note) => note.pt), ...described]
    .reduce((total, words) => total + words.length, 0);
  /** A card whose photo a product also shows, and a product that cannot say its text. Never blocks. */
  const productNotes = !roled ? [] : pictures.flatMap((entry) => {
    const ownerOf = (photo: string) => pictures.find((other) => other.product && shots(other).includes(photo))!.number;

    if (!entry.product) {
      if (!entry.assetId || !owned.has(entry.assetId)) return [];
      if (entry.assetId !== first?.assetId) return [{ source: entry.source, say: own.product.shared(entry.number, ownerOf(entry.assetId), entry.role === "storyboard") }];

      return entry.role === "storyboard" ? [{ source: entry.source, say: own.product.opens(entry.number, first.number) }] : [];
    }
    const text = entry.product.description || entry.product.name;

    if (!text || !entry.assetId || gathered.products.some((product) => product.number === entry.number)) return [];
    const twin = pictures.find((other) => other.product && other.number < entry.number && gathered.products.some((product) => product.number === other.number && (product.description || product.name)) && shots(other).length === shots(entry).length && shots(entry).every((photo) => shots(other).includes(photo)));

    if (twin) {
      return (twin.product!.description || twin.product!.name) === text ? [] : [{ source: entry.source, say: own.product.twins(twin.number, entry.number) }];
    }

    return [{ source: entry.source, say: own.product.lost(entry.number, [...new Set(shots(entry).map(ownerOf))].sort((a, b) => a - b), Boolean(entry.product.description)) }];
  });
  /** The products whose text the server will clean of marks and `@`, and what of that each one has. */
  const cleaned = gathered.products.flatMap(({ number, description, name }) => {
    const text = description || name || "";
    const sent = withoutQuotes(text);
    if (sent === text.replace(/ {2,}/g, " ")) return [];
    const inches = sent.split("polegadas").length - text.split("polegadas").length;

    return [{ number, named: !description, at: text.includes("@"), inches: inches > 0, quotes: (text.match(/["“”«»″]/g)?.length ?? 0) > inches }];
  });
  const tooLong = letters > (roled ? CLIP_REFERENCES_PROMPT_LIMIT : VIDEO_PROMPT_LIMIT);
  /** A movement takes no instruction of the picture's card, and the block says which one stays out. */
  const unsaid = copying ? sent.filter((entry) => entry.note).map((entry) => entry.number) : [];
  /** Numbers with no picture. Alone, a sheet numbers its own frames; any other card is one picture. */
  const missing = pictures.length > 1 || (pictures.length === 1 && sent[0]!.role !== "storyboard")
    ? [...new Set([sentPrompt, ...noted.map((entry) => entry.note)].flatMap(citedImageNumbers))].filter((n) => !numbers.includes(n)).sort((a, b) => a - b)
    : [];
  const cited = missing.length > 0 ? missing : undefined;
  /** The pictures the text names, shown so a number that means something else is seen. Never blocks. */
  const citing = roled && pictures.length > 1 && cited === undefined ? citedImageNumbers(prompt).sort((a, b) => a - b) : [];

  /** The sentence of the header (imagem.md): what the block has in hand. */
  const stateLine = (marked || hasProduct) && copying
    ? hasProduct ? own.product.motionState : own.motion.clash
    : copying
    ? !motionClip
      ? own.motion.waiting
      : picture === null || picture === undefined
        ? own.motion.noPicture
        : imageGone
          ? own.imageGone
          : own.motion.ready
    : speechOn && !spoken
      ? own.needSpeech
      : waiting
      ? own.waitingImage
      : imageGone
        ? own.imageGone
        : sheet
        ? prompt === "" ? own.board.ready : own.board.readyWithText
        : roled
        ? prompt === "" ? own.roles.needText : own.roles.ready
        : textOnly
        ? prompt === "" ? own.needInput : own.ready
        : prompt === "" ? own.animateImage : own.imageAndText;

  const waitingReply = pending && !submitting;

  // ── The jobs, read from the database ──
  const reload = useCallback(() => {
    if (!projectId) return;

    void listNodeVideos({ projectId, nodeId: id }).then(setJobs);
  }, [projectId, id]);

  useEffect(() => {
    if (tick > 0) {
      reload();
      refreshGenerationTimes();
      return;
    }

    let cancelled = false;

    void openingVideos(id).then((opened) => {
      if (cancelled) return;

      if (opened) setJobs(opened);
      else reload();
    });

    return () => {
      cancelled = true;
    };
  }, [reload, tick, id]);

  // The finished video comes to the column beside the block.
  const placed = data.placedResults;

  useEffect(() => {
    const done = new Set(placed ?? []);
    const fresh = jobs.filter(
      (job) => job.status === "succeeded" && job.assetId !== null && !done.has(job.generationId),
    );

    if (fresh.length === 0) return;

    updateNodeData(id, {
      placedResults: [...done, ...fresh.map((job) => job.generationId)].slice(-PLACED_KEPT),
    });

    for (const job of fresh) {
      void placeResult({ assetId: job.assetId as string, generationId: job.generationId, kind: "video", byClick: false });
    }
  }, [jobs, placed, id, updateNodeData, placeResult]);

  // ── What the button knows before the click ──
  const live = jobs.filter(isLive);
  const timed = useGenerationTimes((state) => state.timed);
  const now = useNow(live.length > 0);
  const frameState = videoFrameState(
    jobs,
    now,
    model && option ? estimateFor(timed, videoTimeKey(model.id, option.seconds, option.resolution)) : null,
  );
  const setBusy = useBusyNodes((state) => state.setBusy);

  useEffect(() => {
    setBusy(id, frameState.busy);
  }, [id, frameState.busy, setBusy]);

  useEffect(() => () => setBusy(id, false), [id, setBusy]);

  const hasMention = [sentPrompt, speechOn ? speechText : "", music].some((text) => findMentions(text).length > 0);
  /** `null`: the quotation marks cannot be read, and the server would refuse the text. */
  const held = holdQuoted(sentPrompt);
  const speech =
    !copying && held && model && option
      ? speechWarning({
          quoted: held.quoted,
          slug: model.slug,
          seconds: option.seconds,
          withAudio: option.withAudio,
          canHaveAudio: sells,
        })
      : null;
  // The model or the length, one of them; that both lines go is said beside it, never instead.
  const voiced = speechOn && spoken && canSound && model && option;
  const lineNote = !voiced
    ? null
    : translatesSpeech(model.slug)
      ? own.line.translated
      : speechText.split(/\s+/).length > option.seconds * 2
        ? own.line.long
        : null;
  const bothNote =
    voiced && held && held.quoted.length > 0
      ? [speechText, ...held.quoted].join(" ").split(/\s+/).length > option.seconds * 2 && lineNote !== own.line.long
        ? own.line.bothLong
        : own.line.both
      : null;
  /** What keeps a chosen voice from being sent, said before the click. */
  // The server refuses a null or a cut emoji, and its answer asks for a reload, which fixes nothing.
  const broken = [sentPrompt, speechOn ? speechText : "", music].some((text) => text.isWellFormed?.() === false || text.includes("\0"));
  const musicBlock = !music ? null : !canSound ? own.music.noSound : music.length > CLIP_MUSIC_LIMIT ? own.music.tooLong : holdQuoted(music) === null ? own.music.quotes : null;
  const speechBlock = !speechOn
    ? null
    : !canSound
      ? own.line.noSound
      : !spoken
        ? own.line.empty
        : speechText.length > CLIP_SPEECH_LIMIT
          ? own.voice.tooLong
          : ['“”', '""', "«»"].every((pair) => [...pair].some((mark) => speechText.includes(mark)))
            ? own.line.quotes
            : null;
  const lineBlock = broken ? own.line.broken : (speechBlock ?? musicBlock);
  /** With a picture: a ratio the model does not take is dropped; on «Da imagem», a model with its own says which. */
  // A picture with a role goes whole: nothing is cut, and there is nothing to warn about.
  const offered = model && !textOnly && !roled ? ratiosOf(model) : null;
  const ratioWarning = !offered
    ? null
    : data.aspectRatio && !offered.includes(data.aspectRatio)
      ? model!.aspectRatios.length > 0
        ? `${own.ratioUnavailable(data.aspectRatio)} ${own.ownRatios(offered)}`
        : own.ratioDropped(data.aspectRatio)
      : model!.aspectRatios.length > 0
        ? aspectRatio ? null : own.ownRatios(offered)
        : aspectRatio && !cropSmall
          ? own.cropWarning(aspectRatio)
          : null;
  const noBalance = price > 0 && balance !== null && balance < price;
  const motionIssue = !copying
    ? null
    : wiredMotion === "multiple"
      ? copy.copyMotion.multiple
      : !motionClip
        ? copy.copyMotion.empty
        : model && !option
          ? copy.copyMotion.unavailable
          : picture === undefined
            ? copy.errors.no_source_image
            : null;
  // Every price the server refused, by choice, with whether its number had been used before: the same
  // choice at the same price stays off, with no number on it.
  const [refused, setRefused] = useState<ReadonlyMap<string, boolean>>(new Map());
  const choiceKey = model && option ? [model.id, option.seconds, option.resolution, option.withAudio, price].join("|") : "";
  const priceStale = refused.has(choiceKey);
  const why = sheetMarked ? own.board : own.roles;
  const boardBlock = copying && hasProduct ? own.product.noMotion : !marked || roled ? null : copying ? (pictures.length > 1 ? own.roles.noMotionMany : why.noMotion) : sold.length > 0 ? why.unavailable : null;
  const blocked = boardBlock
    ? "board"
    : motionIssue
    ? "motion"
    : !model || !option
      ? "no_model"
      : waiting
        ? "waiting"
        : imageGone
          ? "gone"
          : onlyFirst
          ? "only_first"
          : over || tooManyCards
          ? "over"
          : clash
          ? "clash"
          : noRefs
          ? "no_refs"
          : cited !== undefined
          ? "cited"
          // Without a sheet to tell the story, the scene has to be written.
          : (fromText || (roled && !sheet)) && prompt === ""
          ? "no_input"
          : needsImage
            ? "needs_image"
            : hasMention
              ? "mention"
              : held === null
                ? "quotes"
                : lineBlock
                  ? "line"
              : badNotes.length > 0
                ? "note"
              : sentPrompt.length > PROMPT_MAX_LENGTH
                ? "too_long"
                : tooLong
                  ? "long"
                : cropSmall
                  ? "crop"
                : live.length >= MAX_LIVE_VIDEOS
                  ? "queue_full"
                  : noBalance
                    ? "balance"
                    : priceStale
                      ? "price"
                      : null;
  /** The amber header. Over a missing input it would hide the only reason the button is off. */
  const unanswered = waitingReply && blocked === null;
  /** What the header says in amber, over the sentence of what the block has. */
  const notice = unanswered ? own.unansweredState : blocked === "price" ? own.priceState : null;
  /** What keeps the pictures from going, named in the header instead of «Falta algo». */
  const pictureTitle =
    blocked === "over" ? (tooManyCards && !roled ? own.roles.notesState : own.roles.overState) : blocked === "clash" ? own.roles.clashState : blocked === "no_refs" ? own.roles.unfitState : blocked === "cited" ? own.roles.citedState(cited!)
      : blocked === "note" ? own.note.check(badNotes[0]!.number) : blocked === "long" ? own.note.longState
      : blocked === "only_first" ? own.product.onlyFirstState : blocked === "crop" ? own.product.cropState : null;
  /** A model that cannot take these pictures: the swap shows its price, the button none. */
  const unfit = blocked === "over" || blocked === "clash" || blocked === "no_refs";
  const picturesStopped = Boolean(over || clash || noRefs || tooManyCards || empty || onlyFirst || ((marked || hasProduct) && copying)) || cited !== undefined;
  const manyMotion = blocked === "board" && copying && pictures.length > 1;

  /** `null` is «Primeira cena»: that card alone counts, and the roles of the others are kept. */
  function setRole(card: string, role: ClipPictureRole) {
    // There is one sheet: marking another takes the mark from the first.
    const rest = (data.references ?? []).filter((entry) => entry.source !== card && !(role === "storyboard" && entry.role === role));

    if (role === "first") return updateNodeData(id, { firstScene: card, references: rest });
    updateNodeData(id, {
      ...(data.firstScene === card ? { firstScene: null } : {}),
      references: [...rest, { source: card, role }],
    });
  }

  async function generate() {
    const workflowId = useCanvasStore.getState().workflowId;

    if (sending.current || blocked || !projectId || !workflowId || !model || !option) return;
    // Read again at the tap: a movement wired since the paint must not take the sheet with it.
    if (marked && movementWires(useCanvasStore.getState()).length > 0) return;

    sending.current = true;
    setMessage(null);

    // The place of this click, fixed now: the answer may arrive with another flow on screen.
    const slot = clickSlot(workflowId, id);
    const click = takeClick(slot);

    if (!click) {
      sending.current = false;
      setMessage(own.noStorage);
      return;
    }

    setSubmitting(true);

    const result = await requestVideoGeneration({
      projectId,
      workflowId,
      nodeId: id,
      prompt: sentPrompt,
      modelId: model.id,
      durationSeconds: option.seconds,
      resolution: option.resolution,
      withAudio: option.withAudio,
      aspectRatio,
      clip: {
        clickId: click.clickId,
        expectedSparks: price,
        sourceAssetId: picture ?? null,
        ...pictured,
        ...(motionClip ? { motionClip: { id: motionClip.clipId } } : {}),
        ...(adjustments > 0 ? { directions } : {}),
        ...(speechOn ? { speech: { text: speechText, speaker } } : {}),
        ...(music ? { music } : {}),
      },
    });

    // Before any state: the block may be gone (another flow) and the number must still be settled.
    settleClick(slot, click, result.ok ? null : result.reason);
    sending.current = false;
    setSubmitting(false);

    // Unanswered: the pending line says it, and nobody knows that it failed.
    const unanswered = !result.ok && (result.reason === "error" || result.reason === "maybe_sent") && hasPendingClick(slot);

    if (unanswered) setMessage(null);
    else if (!result.ok) {
      const reason = result.reason as VideoGenerationFailure;
      // Some refusals name this block's own fields.
      const mine =
        reason === "prompt_too_long" || reason === "mention_not_supported" || (reason === "missing_reference" && copying) || (reason === "motion_image_size" && roled)
          ? own.errors[reason]
          : reason === "crop_too_small" && aspectRatio && cropNumber !== undefined
            ? own.product.crop(aspectRatio, cropNumber, true)
            : null;
      if (reason === "price_changed") {
        setRefused((all) => new Map(all).set(choiceKey, click.use > 1));
        setMessage(null);
      } else {
        // `error` only gets here when another request with this number was answered: that video may be on its way.
        const said = mine ?? copy.errors[reason === "error" ? "maybe_sent" : reason] ?? copy.errors.error;
        // A number used before may already be a charged send, settled or not: nothing is said about the charge.
        setMessage(
          click.use > 1 && reason !== "too_slow" && reason !== "error" && reason !== "maybe_sent"
            ? own.retryRefused(said.replace(/[\s—]*nada foi[^.!?]*cobrado[^.!?]*[.!?]/i, "").replace(/([^.!?])$/, "$1."))
            : said,
        );
      }
    }
    else if ("alreadySent" in result) setMessage(own.alreadySent);

    // Also after a refusal: `maybe_sent` is answered by the list.
    reload();
  }

  /** «Continuar deste vídeo»: the last frame becomes the start of another clip. Nothing here is paid. */
  async function continueFromVideo() {
    if (!featured?.assetId || continuing) return;

    setContinuing(true);
    setContinueNote(null);

    const quadro = await garantirQuadroDerivado(featured.assetId, {
      abaVisivel: document.visibilityState === "visible",
    });

    setContinuing(false);

    if (!quadro.ok) {
      const reason: LastFrameFailure | "upload" | "not_a_video" | "aba_escondida" = quadro.reason;
      setContinueNote(copy.continueErrors[reason] ?? copy.continueErrors.error);
      return;
    }

    const chain = addContinuation({ videoNodeId: id, assetId: quadro.assetId });

    if (!chain) return;
    if (chain.created === "none") setContinueNote(copy.continueExisting);

    const nodes = useCanvasStore.getState().nodes;
    const card = nodes.find((entry) => entry.id === chain.inputId);
    const chapter = nodes.find((entry) => entry.id === chain.videoId);

    if (card && chapter) {
      const right = chapter.position.x + (chapter.measured?.width ?? CLIP_NODE_WIDTH);

      void setCenter((card.position.x + right) / 2, card.position.y + (card.measured?.height ?? INPUT_CARD_WIDTH) / 2, {
        zoom: Math.min(getZoom(), 0.55),
        duration: 400,
      });
    }
  }

  async function check(generationId: string) {
    setChecking(generationId);
    setMessage(null);

    const result = await reconcileVideo(generationId);

    setChecking(null);

    if (result.ok && result.status === "pending") setMessage(copy.stillPending);

    reload();
  }

  const featured = jobs.find((job) => job.status === "succeeded" && job.url);
  const newest = jobs[0];
  const shownJobs = [
    ...live,
    ...(newest && (newest.status === "failed" || newest.status === "canceled") ? [newest] : []),
  ];

  return (
    <div
      className={`group/node relative w-[25rem] rounded-xl border bg-surface-raised shadow-lg shadow-black/30
                  transition-colors ${selected ? "border-accent" : "border-line"} ${frameState.busy ? "node-busy" : ""}`}
    >
      <NodeHeader
        nodeId={id}
        kind="clip-generator"
        title={own.title}
        removeHint={own.remove}
        meta={
          <span className="flex items-center gap-1.5">
            {frameState.busy || noBalance || !(pictureTitle !== null || blocked === null || blocked === "no_input" || blocked === "waiting" || blocked === "gone" || (blocked === "board" && copying) || (blocked === "motion" && wiredMotion !== "multiple") || (blocked === "line" && speechOn && !spoken) || blocked === "price") ? (
              <StatusPill state={frameState.busy ? "busy" : noBalance ? "balance" : "blocked"} />
            ) : (
              <span className={`flex items-center gap-1 text-[10px] font-medium ${notice ? "text-warning" : "text-ink-muted"}`} data-status={unanswered ? "pending" : blocked ? "blocked" : "ready"}>
                <span className={`size-1.5 rounded-full ${notice ? "bg-warning" : blocked ? "bg-ink-faint" : "bg-positive"}`} aria-hidden />
                <span data-state-line>{notice ?? pictureTitle ?? stateLine}</span>
              </span>
            )}
            {featured && !frameState.busy ? (
              <>
                {featured.tookMs !== null ? (
                  <span className="text-[11px] text-ink-faint" title={copy.tookTip} data-took>
                    · {t.generation.timing.took(durationLabel(featured.tookMs))}
                  </span>
                ) : null}
                <HoverTip tip={copy.costTip(featured.sparksCharged)}>
                  <span
                    tabIndex={0}
                    aria-label={copy.costTip(featured.sparksCharged)}
                    className="nodrag cursor-default text-[11px] leading-none"
                    data-cost={featured.sparksCharged}
                  >
                    ⚡
                  </span>
                </HoverTip>
              </>
            ) : null}
          </span>
        }
      />

      <div className="space-y-3 p-3">
        {/* The result, at the top. */}
        <div className="space-y-2">
          {frameState.generating ? (
            <GeneratingFrame ratio={aspectRatio} view={frameState.generating} />
          ) : (
            <div className="group/pic relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-line bg-canvas">
              <DownloadButton assetId={featured?.url ? featured.assetId : null} className="right-1.5 top-1.5" label />
              {frameState.moreRunning > 0 ? (
                <span
                  className="pointer-events-none absolute left-1.5 top-1.5 z-10 flex items-center gap-1 rounded-md border border-accent/40 bg-canvas/85 px-1.5 py-0.5 text-[10px] text-ink backdrop-blur-sm"
                  data-more-running
                >
                  <span className="size-1.5 animate-pulse rounded-full bg-accent-hover" aria-hidden />
                  {t.generation.progress.moreRunning(frameState.moreRunning)}
                </span>
              ) : null}
              {featured?.url ? (
                <video
                  key={featured.generationId}
                  src={featured.url}
                  controls
                  preload="metadata"
                  className="nodrag animate-result-in size-full object-contain"
                />
              ) : (
                <p className="px-3 text-center text-[11px] text-ink-faint">{own.emptyResult}</p>
              )}
            </div>
          )}

          {shownJobs.length > 0 ? (
            <ul className="space-y-1" data-jobs>
              {shownJobs.map((job) => (
                <li key={job.generationId} className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2 py-1.5">
                  <span
                    aria-hidden
                    className={`size-1.5 shrink-0 rounded-full ${
                      job.status === "failed" || job.status === "canceled"
                        ? "bg-negative"
                        : job.status === "running"
                          ? "animate-pulse bg-warning"
                          : "bg-ink-faint"
                    }`}
                  />
                  <span className="min-w-0 flex-1 text-xs leading-snug text-ink-muted">
                    {job.status === "failed" || job.status === "canceled"
                      ? (job.errorMessage ?? copy.statusFailed)
                      : job.status === "queued"
                        ? copy.statusQueued
                        : copy.statusRunning}
                  </span>
                  {isLive(job) && job.ageSeconds > RECONCILE_AFTER_SECONDS ? (
                    <button
                      type="button"
                      onClick={() => check(job.generationId)}
                      disabled={checking === job.generationId}
                      title={copy.checkNowHint}
                      className="nodrag shrink-0 rounded border border-line px-1.5 py-0.5 text-[11px] text-ink-muted hover:border-accent hover:text-ink disabled:opacity-50"
                    >
                      {checking === job.generationId ? copy.checking : copy.checkNow}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}

          {live.length > 0 ? <p className="text-[11px] leading-snug text-ink-faint">{own.generatingHint}</p> : null}
        </div>

        <WiredPromptNote text={prompt} total={sentPrompt.length} limit={PROMPT_MAX_LENGTH} label={readsText ? undefined : own.textOut}>
          {!readsText && model ? <p className="mt-1 text-[11px] leading-snug text-warning" data-text-out>{copy.copyMotion.textIgnored(model.displayName)}</p> : null}
        </WiredPromptNote>

        {/* The yellow line. Only what changes the decision before the click, one at a time. */}
        <div className="space-y-1.5 empty:hidden" data-warning-line>
          {citing.length > 0 ? <p className="text-[11px] leading-snug text-ink-muted" data-citing>{own.roles.citing(citing)}</p> : null}
          {cited !== undefined ? <p role="alert" className="text-[11px] leading-snug text-warning" data-cited>{own.roles.cited(cited)}</p> : null}
          <PortRefusalLine nodeId={id} />
          {waitingReply ? (
            <p role="status" className="text-[11px] leading-snug text-warning" data-pending-click>{unanswered ? own.pendingClick : own.pendingOnly}</p>
          ) : null}
          {/* A refusal stays on screen; what holds for the choice of now is still said under it. */}
          {message && blocked !== "line" && blocked !== "motion" ? (
            <p role="alert" className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink">{message}</p>
          ) : null}
          {/* Said beside the «@» warning, never hidden by it. */}
          {blocked === "board" && !manyMotion ? <p role="alert" className="text-[11px] leading-snug text-warning" data-board-block>{boardBlock}</p> : null}
          {hasMention ? (
            <p className="rounded-lg border border-warning/40 bg-warning/10 px-2 py-1.5 text-[11px] text-ink">{own.mentionRefused}</p>
          ) : blocked === "price" ? (
            <p role="alert" className="text-[11px] leading-snug text-warning" data-price-changed>{refused.get(choiceKey) ? own.retryRefused(own.priceStale) : own.priceStale}</p>
          ) : blocked === "board" ? null : blocked === "motion" ? (
            <p role="alert" className="text-[11px] leading-snug text-warning" data-motion-block>{motionIssue}</p>
          ) : blocked === "quotes" ? (
            <p role="alert" className="text-[11px] leading-snug text-warning" data-bad-quotes>{own.badQuotes}</p>
          ) : blocked === "line" ? (
            <p role="alert" className="text-[11px] leading-snug text-warning" data-line-block>{lineBlock}</p>
          ) : blocked === "note" ? null : blocked === "long" ? (
            <p role="alert" className="text-[11px] leading-snug text-warning" data-long>{described.some(Boolean) ? own.product.tooLong : own.note.tooLong}</p>
          ) : blocked === "needs_image" ? (
            <p className="text-[11px] leading-snug text-warning" data-needs-image>{own.needsImage}</p>
          ) : blocked === "queue_full" ? (
            <p className="text-center text-[11px] text-ink-muted">{own.queueFull(MAX_LIVE_VIDEOS)}</p>
          ) : blocked === "balance" ? (
            <VideoBalanceNotice balance={balance} price={price} />
          ) : speechOn ? (
            <>
              {lineNote ? <p role="status" className="text-[11px] leading-snug text-warning" data-line-note>{lineNote}</p> : null}
              {bothNote ? <p role="status" className="text-[11px] leading-snug text-warning" data-both-note>{bothNote}</p> : null}
            </>
          ) : speech ? (
            <p role="alert" className="text-[11px] leading-snug text-warning" data-speech={speech}>{own.speech[speech]}</p>
          ) : null}
          {ratioWarning ? <p role="status" className="text-[11px] leading-snug text-warning" data-ratio-warning>{ratioWarning}</p> : null}
          {continueNote ? (
            <p className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink" data-continue-note>{continueNote}</p>
          ) : null}
        </div>

        {/* The engine bar, the one of Gerar Vídeo. The key closes any open menu when the wire changes. */}
        <div data-engine-bar>
          <VideoConfig
            key={copying ? "motion" : textOnly ? "text" : sheet ? "board" : roled ? "refs" : "image"}
            models={models}
            model={model}
            option={barOption}
            motion={copying ? { seconds: motionClip?.seconds ?? null } : null}
            aspectRatio={aspectRatio}
            aspects={model ? ratiosOf(model) : undefined}
            alwaysSound={(entry) => (roled && Boolean(entry.referenceAspectRatios)) || ownsItsSound(entry.slug)}
            imageTag={(entry) => (copying ? null : entry.referenceImages ? own.roles.upTo(entry.referenceImages) : own.roles.one)}
            hideSecondView
            // A list of ratios with no «Da imagem» and no crop: words alone, and «Storyboard».
            textAspects={boardRatios ?? (fromText ? (textRatios ?? undefined) : undefined)}
            unavailable={fromText ? (entry) => (entry.textAspectRatios === null ? own.modelNeedsImage : null) : undefined}
            lockedSound={lockedSound}
            onModel={pickModel}
            onChoice={(patch) => {
              const picked = {
                ...(patch.seconds !== undefined ? { durationSeconds: patch.seconds } : {}),
                ...(patch.resolution !== undefined ? { resolution: patch.resolution } : {}),
              };

              updateNodeData(id, sheet
                ? { board: { ...data.board, ...picked } }
                : { ...picked, ...(patch.withAudio !== undefined ? { withAudio: patch.withAudio } : {}) });
            }}
            onAspectRatio={(value) =>
              updateNodeData(id, sheet && value ? { board: { ...data.board, aspectRatio: value } } : { aspectRatio: value })
            }
            trailing={
              <>
                <BarButton mark="voice" label={own.voice.title} value={speechOn ? own.voice.chosen : music ? own.music.chosen : null} off={copying} onClick={() => setDialog("voice")} />
                <BarButton
                  mark="adjust"
                  off={copying}
                  label={t.generation.block.adjustments}
                  value={adjustments > 0 ? String(adjustments) : null}
                  onClick={() => setDialog("adjust")}
                />
              </>
            }
          />
          {/* Said in the block too: a tooltip needs a mouse, and falls behind the card at its left. */}
          {soundNote ? <p className="mt-1.5 text-[11px] leading-snug text-ink-muted" data-sound-note>{soundNote}</p> : null}
          {/* The movement, in words: a disabled button explains nothing on a phone. */}
          {copying ? (
            <div className="mt-1.5 space-y-1 text-[11px] leading-snug text-ink-muted" data-copy-motion>
              {motionClip ? (
                <p>
                  <strong className="text-ink">{marked ? own.motion.wired : copy.copyMotion.label}</strong> · {copy.copyMotion.clip(motionClip.name, motionClip.seconds)}
                </p>
              ) : null}
              <p>{own.motion.paused}</p>
            </div>
          ) : null}
        </div>

        {dialog === "voice" && !copying ? (
          <VoiceDialog
            on={speechOn}
            canSound={canSound}
            addsSound={!owns && !roled}
            music={data.music ?? ""}
            boarding={roled}
            soundExtra={model && option && !(data.withAudio ?? BORN_CLIP.withAudio) ? soundExtraOf(model.videoOptions, option) : 0}
            text={data.speechText ?? ""}
            speaker={speaker}
            note={[lineNote, bothNote].filter(Boolean).join(" ") || null}
            quoted={Boolean(held?.quoted.length)}
            onChange={(patch) => updateNodeData(id, patch)}
            onClose={() => setDialog(null)}
          />
        ) : null}
        {dialog === "adjust" && !copying ? (
          <AdjustDialog
            directions={directions}
            hasPicture={!textOnly}
            onChange={(patch) => updateNodeData(id, patch)}
            onClose={() => setDialog(null)}
          />
        ) : null}

        <section className="space-y-1.5">
          <p className={`text-[10px] font-medium uppercase tracking-wide ${pictures.length > 1 ? "text-ink-muted" : "text-ink-faint"}`}>
            {hasProduct && !onlyFirst ? (blocked === "no_refs" || copying ? own.product.cards(pictures.length, photos) : own.product.count(pictures.length, photos, limit)) : pictures.length > 1 ? own.roles.title(photos, limit) : sheetMarked ? own.board.storyboard : own.stillTitle}
          </p>
          {pictures.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line px-2 py-3 text-center text-[11px] text-ink-faint">
              {fromText ? own.stillOptional : copying ? own.motion.stillNeeded : own.waitingImage}
            </p>
          ) : null}
          {(pictures.length > 1 || hasProduct) && !picturesStopped && pictures.some((entry) => !entry.product) ? (
            <p className="text-[11px] leading-snug text-ink-muted" data-all-go>{hasProduct ? own.product.hint : pictures.length === 2 && !first ? own.roles.twoGo : own.roles.allGo}</p>
          ) : null}
          {pictures.length > 0 ? (
            <ClipPictures
              pictures={pictures.map((entry) => ({ ...entry, shots: entry.product?.photos.length, menu: entry.product ? [] : entry.type === "input-scene" ? SCENE_MENU : undefined }))}
              choose={canRole || marked}
              flagged={new Set([...repeated, ...productNotes, ...(onlyFirst ? pictures : []), ...(over && hasProduct ? pictures.filter((entry) => entry.product) : []), ...(blocked === "note" ? badNotes : [])].map((entry) => entry.source))}
              newest={pictures.find((entry) => entry.source === cards.at(-1)!.source)!.number}
              problem={empty?.number ?? (blocked === "note" ? badNotes[0]!.number : undefined)}
              onRole={setRole}
            />
          ) : null}
          {/* Under the thumbnails: beside the scene's text they would seem to be about the Prompt card. */}
          {blocked === "note" ? [...new Set(badNotes.map((entry) => entry.say))].map((say) => <p key={say} role="alert" className="text-[11px] leading-snug text-warning" data-note-block>{say}</p>) : null}
          {firstCut && !cropSmall && !picturesStopped && !imageGone ? (
            <p role="status" className="text-[11px] leading-snug text-warning" data-first-cut>
              {(firstCut === "sure" ? own.roles.firstCut : own.roles.firstMaybeCut)(first!.number, aspectRatio!)}
            </p>
          ) : null}
          {manyMotion ? <p role="alert" className="text-[11px] leading-snug text-warning" data-board-block>{boardBlock}</p> : null}
          {unsaid.length > 0 ? <p className="text-[11px] leading-snug text-ink-muted" data-unsaid-note>{(readsText ? own.note.movement : own.note.model)(unsaid)}</p> : null}
          {sheet ? (
            <p className="text-[11px] leading-snug text-ink-muted" data-board-hint>{own.board.hint}</p>
          ) : pictures.length === 1 && canRole && !hasProduct && cards[0]!.type !== "input-scene" ? (
            <p className="text-[11px] leading-snug text-ink-muted" data-first-hint={marked ? undefined : true}>{marked ? own.roles.hint : own.board.firstHint}</p>
          ) : null}
          {empty ? <p role="alert" className="text-[11px] leading-snug text-warning" data-missing>{own.roles.missing(empty.number)}</p> : null}
          {over || clash || noRefs ? (
            <div role="alert" className="space-y-1 text-[11px] leading-snug text-warning" data-over>
              <p>{over
                ? hasProduct
                  ? own.product.over(photos, owned.size, pictures.filter((entry) => entry.product).map((entry) => entry.number), limit, model!.displayName, Boolean(swap))
                  : own.roles.over(photos, limit, model!.displayName, Boolean(swap))
                : clash
                  ? own.roles.firstClash(first!.number, model!.displayName, Boolean(swap))
                  : hasProduct || hasScenery
                    ? own.product.noRefs(model!.displayName, hasProduct, hasScenery, Boolean(swap))
                    : own.roles.noRefs(model!.displayName, Boolean(swap))}</p>
              {swap && swapPrice !== undefined ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-ink">{own.roles.offer(swap.displayName, swapPrice)}</span>
                  <button type="button" onClick={() => pickModel(swap.id)} className="nodrag min-h-[50px] rounded-lg border border-accent px-3 font-medium text-ink hover:bg-accent/10" data-swap>
                    {own.roles.use(swap.displayName)}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
          {tooManyCards && !over ? <p role="alert" className="text-[11px] leading-snug text-warning" data-too-many-cards>{roled ? own.roles.tooManyCards(pictures.length, CLIP_CARDS_LIMIT) : own.roles.tooManyNotes(sourceNotes.length, CLIP_CARDS_LIMIT)}</p> : null}
          {roled && prompt === "" && (hasProduct || hasScenery) && !picturesStopped ? <p className="text-[11px] leading-snug text-ink-muted" data-reference-text>{own.product.noText}</p> : null}
          {onlyFirst && !copying ? <p role="alert" className="text-[11px] leading-snug text-warning" data-only-first>{own.product.onlyFirst}</p> : null}
          {cropSmall && !picturesStopped ? <p role="alert" className="text-[11px] leading-snug text-warning" data-crop>{own.product.crop(aspectRatio!, cropNumber!)}</p> : null}
          {[...new Set(productNotes.map((entry) => entry.say))].map((say) => <p key={say} role="status" className="text-[11px] leading-snug text-warning" data-product-note>{say}</p>)}
          {cleaned.map((entry) => <p key={entry.number} className="text-[11px] leading-snug text-ink-muted" data-cleaned>{own.product.cleaned(entry)}</p>)}
          {repeatedSaid.length > 0 ? (
            <div role="status" className="text-[11px] leading-snug text-warning" data-repeated>
              {repeatedSaid.map((asset) => {
                const copies = pictures.filter((entry) => !entry.product && entry.assetId === asset);
                const role = own.roles.short[sent.find((entry) => entry.assetId === asset)!.role ?? "none"];
                const marked = copies.some((entry) => entry.chosen || entry.role !== null);

                return <p key={asset}>{own.roles.same(copies.map((entry) => entry.number), role, marked)}</p>;
              })}
            </div>
          ) : null}
        </section>

        <div>
          {speechOn && spoken ? (
            <details className="mb-1.5 text-[11px] leading-snug text-ink-muted [&[open]>summary]:whitespace-normal [&[open]>summary]:break-words" data-spoken>
              <summary className="nodrag cursor-pointer truncate">{own.voice.speakers[speaker]} · {speechText}</summary>
            </details>
          ) : null}
          <button
            type="button"
            // A double tap and a held Enter are one intention: neither sends twice.
            onClick={(event) => {
              if (event.detail <= 1) void generate();
            }}
            onKeyDown={(event) => {
              if (event.repeat) event.preventDefault();
            }}
            disabled={blocked !== null || submitting}
            className="nodrag h-10 w-full rounded-lg bg-accent text-sm font-medium text-canvas transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-surface disabled:text-ink-faint"
          >
            {copy.generate}
            {option && !priceStale && !unfit ? ` · ${price.toLocaleString("pt-BR")} ⚡` : ""}
          </button>
          <TimeEstimate timeKey={model && option ? videoTimeKey(model.id, option.seconds, option.resolution) : null} />
        </div>
      </div>

      {featured?.assetId ? (
        <div
          className="group/out absolute left-full z-10 -ml-3.5 flex -translate-y-1/2 items-center gap-1.5"
          style={{ top: CONTINUE_PORT_TOP }}
          data-continue-port
        >
          <button
            type="button"
            onClick={continueFromVideo}
            disabled={continuing}
            aria-label={copy.continueTitle}
            className={`nodrag flex size-7 items-center justify-center rounded-full border-2 border-canvas bg-accent text-canvas transition-transform hover:scale-110 disabled:cursor-wait ${continuing ? "animate-pulse" : ""}`}
          >
            <svg viewBox="0 0 12 12" className="size-3.5" aria-hidden>
              <path d="M2.5 2.5L6 6l-3.5 3.5M6.5 2.5L10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute left-full top-1/2 z-30 ml-2 hidden w-72 -translate-y-1/2 rounded-lg border border-line-strong bg-canvas px-3 py-2 text-sm leading-snug text-ink shadow-xl shadow-black/40 group-focus-within/out:block group-hover/out:block"
          >
            <span className="block font-medium">{continuing ? copy.continueWorking : copy.continueTitle}</span>
            <span className="mt-1 block text-xs text-ink-muted">{copy.continueHint}</span>
          </span>
        </div>
      ) : null}

      <BlockPorts nodeId={id} blockType="clip-generator" />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={false}
        style={{ top: CONTINUE_PORT_TOP }}
        className="!size-2.5 !border-2 !border-canvas !bg-accent"
      />
    </div>
  );
}

/** A file the card still points at and nobody can open — the same trip the thumbnail already makes. */
function useMissingPicture(assetIds: string): boolean {
  const [gone, setGone] = useState<string | null>(null);

  useEffect(() => {
    if (!assetIds) return;

    let cancelled = false;
    const wanted = assetIds.split(",");

    void signAssets(wanted).then((urls) => {
      if (!cancelled) setGone(wanted.every((asset) => urls[asset]) ? null : assetIds);
    });

    return () => {
      cancelled = true;
    };
  }, [assetIds]);

  return assetIds !== "" && gone === assetIds;
}

/** A button of the bar that opens a window, with what is chosen beside it. */
function BarButton({ mark, label, value, off, onClick }: { mark: string; label: string; value: string | null; off: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      disabled={off}
      data-config={mark}
      className="nodrag flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2 text-xs
                 text-ink-muted transition-colors hover:border-accent hover:text-ink disabled:cursor-not-allowed
                 disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink-muted"
    >
      {label}
      {value ? <span className="rounded-full bg-accent/20 px-1.5 text-[11px] tabular-nums text-ink">{value}</span> : null}
    </button>
  );
}

/** Width and height of a wired picture, read off its miniature, which keeps the proportion. */
function usePictureShape(assetId: string | null) {
  return useImageShape(useInputPicture(assetId));
}

/** The addresses of a picture and, when the row has it, the size of the original. */
function useSignedAsset(assetId: string | null) {
  const [signed, setSigned] = useState<{ assetId: string; asset: SignedAssetUrls[string] } | null>(null);

  useEffect(() => {
    if (!assetId) return;
    let cancelled = false;
    void signAssets([assetId]).then((urls) => {
      if (!cancelled && urls[assetId]) setSigned({ assetId, asset: urls[assetId] });
    });
    return () => {
      cancelled = true;
    };
  }, [assetId]);

  return signed?.assetId === assetId ? signed.asset : null;
}

/** Null until the picture loads, and for good when it does not. */
function useImageShape(url: string | null | undefined) {
  const [shape, setShape] = useState<{ url: string; width: number; height: number } | null>(null);

  useEffect(() => {
    if (!url) return;
    const image = new window.Image();
    image.onload = () => setShape({ url, width: image.naturalWidth, height: image.naturalHeight });
    image.src = url;

    return () => {
      image.onload = null;
    };
  }, [url]);

  return shape && shape.url === url ? shape : null;
}
