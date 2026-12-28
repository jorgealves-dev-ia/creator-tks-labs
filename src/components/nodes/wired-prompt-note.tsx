import type { ReactNode } from "react";

import { t } from "@/lib/i18n/pt-BR";

/**
 * What the wired Prompt cards add to this block — a mirror, never a second field:
 * it is edited on the card. And the ceiling of the two texts together, said before
 * the click, because neither box alone knows it was passed.
 */
export function WiredPromptNote({
  text,
  total,
  limit,
  label,
  children,
}: {
  text: string;
  total: number;
  limit: number;
  /** Another heading, and what goes with the text in the same box. */
  label?: string;
  children?: ReactNode;
}) {
  if (text === "") return null;

  return (
    <div className="mt-3 rounded-lg border border-line bg-surface px-2 py-1.5" data-wired-prompt>
      <p className="text-[10px] text-ink-faint">{label ?? t.inputs.prompt.fromCard}</p>
      <p className="nowheel mt-0.5 max-h-20 overflow-y-auto whitespace-pre-wrap break-words text-[11px] leading-relaxed text-ink-muted">
        {text}
      </p>
      {total > limit ? (
        <p className="mt-1 text-[10px] leading-relaxed text-warning">
          {t.inputs.prompt.tooLong(total, limit)}
        </p>
      ) : null}
      {children}
    </div>
  );
}
