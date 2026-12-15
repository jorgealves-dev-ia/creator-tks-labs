"use client";

import { useState, type ReactNode } from "react";

/**
 * The small controls every block's configuration is built from.
 *
 * Born inside video-config.tsx (14/12/2026) and moved here when the style
 * adjustments needed the same three pieces: two copies of a chip are two chips
 * that drift apart.
 */

export function Field({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 flex items-baseline justify-between text-[11px] text-ink-muted">
        <span>{label}</span>
        {value ? <span className="tabular-nums text-ink">{value}</span> : null}
      </p>
      {children}
    </div>
  );
}

export function Chip({
  active,
  quiet = false,
  title,
  onClick,
  children,
}: {
  active: boolean;
  /** A segunda fileira (as versões): mesma forma, um degrau mais discreta. */
  quiet?: boolean;
  title?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      title={title}
      onClick={onClick}
      className={`nodrag rounded-md border px-2 py-1 text-[11px] leading-none transition-colors
                  ${
                    active
                      ? "border-accent bg-accent/10 font-medium text-ink"
                      : `border-line text-ink-muted hover:border-ink-faint hover:text-ink
                         ${quiet ? "bg-transparent" : "bg-surface"}`
                  }`}
    >
      {children}
    </button>
  );
}

/**
 * One question with its answers as chips, and the first one is always the
 * engine's: null is a choice that was made, not a field left blank.
 */
export function ChoiceRow<T extends string>({
  label,
  auto,
  options,
  labels,
  value,
  onChange,
}: {
  label: string;
  auto: string;
  options: readonly T[];
  labels: Readonly<Record<T, string>>;
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={label}>
        <Chip active={value === null} onClick={() => onChange(null)}>
          {auto}
        </Chip>
        {options.map((option) => (
          <Chip key={option} active={value === option} onClick={() => onChange(option)}>
            {labels[option]}
          </Chip>
        ))}
      </div>
    </Field>
  );
}

/** A section that is closed until somebody wants it. */
export function Collapsible({
  title,
  note,
  startOpen = false,
  children,
}: {
  title: string;
  note?: string;
  startOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="nodrag flex items-center gap-1.5 text-[11px] font-medium text-ink-muted
                   transition-colors hover:text-ink"
      >
        <svg
          viewBox="0 0 10 10"
          className={`size-2.5 transition-transform ${open ? "rotate-90" : ""}`}
          aria-hidden
        >
          <path d="M3 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        {title}
        {note ? <span className="font-normal text-ink-faint"> · {note}</span> : null}
      </button>

      {open ? <div className="mt-2 space-y-2.5">{children}</div> : null}
    </div>
  );
}
