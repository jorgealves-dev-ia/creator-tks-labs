"use client";

import { useState } from "react";

import { previewCommercialPrompt } from "@/app/studio/preview-commercial-prompt";
import { usePromptInspector } from "@/lib/canvas/prompt-inspector-store";
import type { CanvasGenerationRequest } from "@/lib/generation/canvas-contract";
import { t } from "@/lib/i18n/pt-BR";
import type { commercialPlan, CommercialMode } from "@/lib/styles/commercial-mode";

const copy = t.styles.commercial;

/**
 * This summary is local and describes the active wires in the same order as the
 * compiler. The recipe itself never ships in a client bundle. Only the owner's
 * explicit click can ask the server for it, outside the generation queue.
 */
export function CommercialPreview({
  mode,
  plan,
  prompt,
  warning,
  onUnmute,
  request,
  versionId,
}: {
  mode: CommercialMode;
  plan: ReturnType<typeof commercialPlan>;
  prompt: string;
  warning: string | null;
  onUnmute: (() => void) | null;
  request: CanvasGenerationRequest | null;
  versionId: string | null;
}) {
  const allowed = usePromptInspector((state) => state.allowed);
  const groups = ["products", "identities", "scenes", "poses"] as const;

  return (
    <section
      className="space-y-2 rounded-xl border border-line bg-canvas/60 p-3 text-xs leading-relaxed"
      aria-label={copy.summary}
      data-commercial-preview={mode}
    >
      <h3 className="font-medium text-ink">{copy.summary}</h3>
      {warning ? (
        <p className="text-warning" role="status">
          {warning}{" "}
          {onUnmute ? (
            <button
              type="button"
              onClick={onUnmute}
              className="nodrag font-medium underline underline-offset-2 hover:text-ink"
            >
              {t.styles.productUnmute}
            </button>
          ) : null}
        </p>
      ) : (
        <>
          <p className="text-ink-muted">{copy.directions[mode]}</p>
          <dl className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
            {groups.map((key) =>
              plan[key].length ? (
                <div key={key} className="inline-flex items-baseline gap-1">
                  <dt className="text-ink-muted">{copy[key]}</dt>
                  <dd className="font-medium tabular-nums text-ink">{plan[key].join(", ")}</dd>
                </div>
              ) : null,
            )}
          </dl>
          {prompt.trim() ? (
            <p className="max-h-28 overflow-y-auto whitespace-pre-wrap wrap-anywhere border-l-2 border-accent/60 pl-2 text-ink">
              {prompt}
            </p>
          ) : null}
          {allowed && request ? (
            <OwnerPreview
              // Editing a source while a preview is in flight discards that
              // result. The active version never travels with the request.
              key={JSON.stringify([versionId, request])}
              request={request}
            />
          ) : null}
        </>
      )}
    </section>
  );
}

function OwnerPreview({ request }: { request: CanvasGenerationRequest }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof previewCommercialPrompt>> | null>(null);

  async function inspect() {
    setLoading(true);
    try {
      setResult(await previewCommercialPrompt(request));
    } catch {
      setResult({ ok: false });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border-t border-line pt-2" aria-live="polite">
      {result?.ok ? (
        <>
          {result.pending ? <p className="mb-1 text-warning">{copy.pending}</p> : null}
          <pre className="nowheel max-h-48 select-text overflow-y-auto whitespace-pre-wrap wrap-anywhere text-[11px] leading-relaxed text-ink-muted">
            {result.text}
          </pre>
        </>
      ) : (
        <>
          {result ? <p className="text-warning">{copy.failed}</p> : null}
          <button
            type="button"
            onClick={inspect}
            disabled={loading}
            className="nodrag py-1 text-left font-medium text-accent hover:underline disabled:opacity-60"
            data-commercial-inspect
          >
            {loading ? copy.loading : copy.preview}
          </button>
        </>
      )}
    </div>
  );
}
