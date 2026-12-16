/**
 * What the frame says while something is being generated — T1b, 16/12/2026
 * (docs/plano-tiktok-shop.md).
 *
 * Pure: a stage, the time so far and what this account measured go in; two
 * sentences come out. No clock, no store, no network — the caller passes `now`.
 *
 * **Only stages that really happen.** The queue knows two: waiting for a free
 * place («na fila») and with the provider («gerando»). The design had a third —
 * «trazendo o arquivo» — but nothing on our side can see it: the image request
 * comes back with the file already stored, and the video webhook stores it
 * before it changes the status. A stage we cannot observe would be a sentence
 * the screen makes up, so the third step is «pronto», which we do see.
 *
 * **The time is the median this account measured, said as an estimate.** No
 * progress bar: the provider reports no progress, and a bar that fills by the
 * clock is the «barra parada em 90%» this project already refused (13/08/2026).
 * Past the median it says so plainly instead of counting into negative numbers.
 */

import { t } from "@/lib/i18n/pt-BR";
import { durationLabel } from "@/lib/generation/timing";

export type ProgressStage = "queued" | "running";

export type ProgressInput = {
  stage: ProgressStage;
  /** Since the job started (running) or was asked for (queued). Null when unknown. */
  elapsedMs: number | null;
  /** The median this account measured for the same choice. Null when nothing was measured. */
  typicalMs: number | null;
  /** How many were measured — «pela média de N». */
  measured: number;
  /** How many items this click asked for (image quantity). */
  count: number;
};

export type ProgressView = {
  title: string;
  detail: string;
  /** 0 = na fila · 1 = gerando. «Pronto» is the frame showing the result. */
  step: 0 | 1;
  /** Past the measured median. */
  overdue: boolean;
};

const copy = t.generation.progress;

/** Under this it is «quase lá»; a countdown of «faltam 2 s» flickers more than it informs. */
const ALMOST_MS = 5_000;

/**
 * Rounds up, so the countdown never says «faltam 0 s» while it is still
 * running: to 5 s under a minute, to 10 s above.
 */
export function roundRemaining(ms: number): number {
  const step = ms < 60_000 ? 5_000 : 10_000;

  return Math.ceil(ms / step) * step;
}

export function progressView(input: ProgressInput): ProgressView {
  const many = input.count > 1 ? copy.many(input.count) : "";

  if (input.stage === "queued") {
    return { title: `${copy.queued}${many}`, detail: copy.queuedDetail, step: 0, overdue: false };
  }

  const title = `${copy.running}${many}`;
  const elapsed = input.elapsedMs === null ? null : Math.max(0, input.elapsedMs);

  if (input.typicalMs === null || elapsed === null) {
    return {
      title,
      detail: elapsed === null ? copy.runningDetail : copy.elapsed(durationLabel(elapsed)),
      step: 1,
      overdue: false,
    };
  }

  const remaining = input.typicalMs - elapsed;

  if (remaining <= 0) {
    return {
      title,
      detail: copy.overdue(durationLabel(input.typicalMs)),
      step: 1,
      overdue: true,
    };
  }

  if (remaining <= ALMOST_MS) {
    return { title, detail: copy.almost, step: 1, overdue: false };
  }

  return {
    title,
    detail: copy.remaining(durationLabel(roundRemaining(remaining)), input.measured),
    step: 1,
    overdue: false,
  };
}

/** What `imageFrameState` needs from a queue slot — the queue's own type, narrowed. */
export type ProgressSlot = {
  status: "queued" | "running" | "ready" | "failed";
  batch?: number;
  startedAt?: number;
  request: { modelId: string; imageSize: string; presetId: string };
};

export type ImageFrameState = {
  /** Something of this block is queued or running: the block glows, its wires run. */
  busy: boolean;
  /** Nothing of the latest click arrived yet: the frame shows the animation. */
  generating: { presetId: string; view: ProgressView } | null;
  /** One of the latest click is in the frame and these are still on their way. */
  moreRunning: number;
};

/**
 * The image block's frame, from its queue — T1b.
 *
 * **The latest click decides.** The animation stays until an image of THIS
 * click arrives; an image from the click before would otherwise cover it. Once
 * one arrives it takes the frame (it is what the person is waiting to judge), and
 * a small «+N gerando» says the rest are still coming.
 *
 * The clock is the earliest start among the click's running slots — the one
 * closest to finishing — and the estimate is the one for the model and size that
 * click froze, not whatever the block shows now.
 */
export function imageFrameState(
  slots: readonly ProgressSlot[] | undefined,
  now: number,
  estimate: (modelId: string, imageSize: string) => { typicalMs: number; count: number } | null,
): ImageFrameState {
  const all = slots ?? [];
  const live = all.filter((slot) => slot.status === "queued" || slot.status === "running");

  if (live.length === 0) return { busy: false, generating: null, moreRunning: 0 };

  const latest = Math.max(...live.map((slot) => slot.batch ?? 0));
  const click = all.filter((slot) => (slot.batch ?? 0) === latest);
  const clickLive = click.filter((slot) => slot.status === "queued" || slot.status === "running");
  const arrived = click.some((slot) => slot.status === "ready");

  if (arrived) return { busy: true, generating: null, moreRunning: clickLive.length };

  const running = clickLive.filter((slot) => slot.status === "running");
  const starts = running.flatMap((slot) => (slot.startedAt === undefined ? [] : [slot.startedAt]));
  const request = click[0].request;
  const measured = estimate(request.modelId, request.imageSize);

  return {
    busy: true,
    generating: {
      presetId: request.presetId,
      view: progressView({
        stage: running.length > 0 ? "running" : "queued",
        elapsedMs: starts.length > 0 ? now - Math.min(...starts) : null,
        typicalMs: measured?.typicalMs ?? null,
        measured: measured?.count ?? 0,
        count: click.length,
      }),
    },
    moreRunning: 0,
  };
}

/** What `videoFrameState` needs from a video job row. */
export type ProgressJob = {
  status: "queued" | "running" | "succeeded" | "failed" | "canceled";
  createdAt: string;
  url: string | null;
};

/**
 * The video block's frame, from its jobs — T1b. The same rule as the image
 * block's: the animation shows until the latest job asked for has a video, and
 * a finished video from before never covers a job that is still running.
 *
 * The clock starts at the row's `createdAt` — the click — which is also where
 * the measured median starts (timing.ts, `generationMs`).
 */
export function videoFrameState(
  jobs: readonly ProgressJob[],
  now: number,
  measured: { typicalMs: number; count: number } | null,
): { busy: boolean; generating: ProgressView | null; moreRunning: number } {
  const live = jobs.filter((job) => job.status === "queued" || job.status === "running");

  if (live.length === 0) return { busy: false, generating: null, moreRunning: 0 };

  const at = (job: ProgressJob) => Date.parse(job.createdAt);
  const newestLive = live.reduce((a, b) => (at(b) > at(a) ? b : a));
  const done = jobs.filter((job) => job.status === "succeeded" && job.url !== null);
  const newestDone = done.length > 0 ? done.reduce((a, b) => (at(b) > at(a) ? b : a)) : null;

  if (newestDone && at(newestDone) > at(newestLive)) {
    return { busy: true, generating: null, moreRunning: live.length };
  }

  const started = at(newestLive);

  return {
    busy: true,
    generating: progressView({
      stage: newestLive.status === "running" ? "running" : "queued",
      elapsedMs: Number.isFinite(started) ? now - started : null,
      typicalMs: measured?.typicalMs ?? null,
      measured: measured?.count ?? 0,
      count: 1,
    }),
    moreRunning: 0,
  };
}
