"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { Portrait, VersionBadge } from "@/components/character-sheet/identity";
import { ToolButton } from "@/components/nodes/block-parts";
import { PROMPT_MAX_LENGTH } from "@/lib/generation/capacity";
import {
  activeMentionQuery,
  applyMention,
  findMentions,
  type MentionQuery,
} from "@/lib/generation/mentions";
import { useEntitiesStore } from "@/lib/entities/store";
import { useCharacterPortraits } from "@/lib/entities/use-portraits";
import { t } from "@/lib/i18n/pt-BR";

/**
 * The scene, in Portuguese, with `@` in it.
 *
 * Three things happen in one control, and the way they are layered is the whole
 * design:
 *
 *   a real textarea      — not a contenteditable. Undo, selection, accents and
 *                          IME all work because the browser is still doing them.
 *   a mirror behind it   — the same text, same font, same padding, painted
 *                          transparent except for a pill behind each mention.
 *                          That is the chip: it moves and wraps with the text
 *                          because it *is* the text, drawn twice.
 *   a suggestion list    — opened by `@`, closed by a space.
 *
 * The list offers characters that have a saved version, and shows the ones that
 * do not — greyed, with the sentence that fixes them. A character missing from a
 * list is a mystery; a character present and explained is an instruction (§5.2:
 * a mention never resolves to a draft).
 */

const copy = t.generation;

/**
 * Shared by the textarea and its mirror. Any difference in font, padding or line
 * height would show up as a pill sliding away from its word.
 */
const TEXT_LAYOUT =
  "w-full px-2.5 py-2 text-xs leading-relaxed font-sans whitespace-pre-wrap break-words";

type PromptFieldProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /**
   * Somente leitura — o campo tem dono, e não é quem está olhando.
   *
   * Diferente de `disabled`, e a diferença é o ponto: um campo desabilitado não
   * se lê direito, não se seleciona e não se copia. Aqui o texto continua sendo
   * texto — dá para ler a cena inteira e copiar um pedaço dela —, só não dá para
   * escrever por cima. É o estado de um prompt regido por uma ficha do Roteiro,
   * onde o gesto de tomar a caneta existe e fica ao lado ("Assumir o prompt").
   */
  readOnly?: boolean;
  /**
   * T1c (16/12/2026): a caixa compacta do bloco de uma coluna — 4 linhas, com
   * Colar, Copiar e Ampliar no alto e o rótulo junto. Sem ela, o campo é o de
   * sempre (6 linhas), e os outros cards que o usam não mudam.
   */
  toolbar?: { label: string };
};

export function PromptField({
  id,
  value,
  onChange,
  disabled,
  readOnly,
  toolbar,
}: PromptFieldProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const characters = useEntitiesStore((state) => state.characters);
  const order = useEntitiesStore((state) => state.order);
  const linkedIds = useEntitiesStore((state) => state.linkedIds);
  const portraits = useCharacterPortraits();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState<MentionQuery | null>(null);
  /**
   * The keyboard selection, remembered together with the term it belongs to.
   *
   * Stored as a pair rather than reset by an effect: a highlight that survived a
   * change of term would point at a different character than the one under the
   * cursor, and deriving the answer makes that state unrepresentable instead of
   * merely corrected one render later.
   */
  const [highlight, setHighlight] = useState<{ term: string; index: number }>({
    term: "",
    index: 0,
  });
  /** Where to put the caret after a suggestion is accepted — see below. */
  const pendingCaret = useRef<number | null>(null);

  const suggestions = order
    .map((id) => characters[id])
    .filter((character) => character !== undefined)
    // Só quem trabalha neste projeto (Etapa D2, item 2.1). Oferecer as outras
    // seria oferecer uma menção que o servidor recusa — e o lugar de dizer
    // "ela não está aqui" é antes de a pessoa escrever a cena, não depois de
    // clicar em Gerar. O servidor recusa de novo, porque esta lista é
    // conveniência e nunca fronteira: ver resolveCharacter.
    .filter((character) => linkedIds.has(character.id))
    .filter((character) =>
      query === null ? true : character.handle.startsWith(query.term),
    )
    // Mentionable first: the ones that work are what the list is for, and the
    // rest are there to explain themselves.
    .sort((a, b) => Number(Boolean(b.activeVersion)) - Number(Boolean(a.activeVersion)))
    .slice(0, 6);

  const term = query?.term ?? "";
  const highlighted = highlight.term === term ? highlight.index : 0;

  /**
   * The caret has to be placed *after* the new text has rendered — setting it in
   * the handler would move it inside the old value, and React would then paint
   * over it. A ref rather than state because nothing here needs a re-render: the
   * DOM is being told something, not the interface.
   */
  useLayoutEffect(() => {
    const caret = pendingCaret.current;

    if (caret === null) return;

    pendingCaret.current = null;
    textareaRef.current?.setSelectionRange(caret, caret);
  });

  function syncQuery(element: HTMLTextAreaElement) {
    // Campo com dono não sugere. A lista existe para *escrever* uma menção, e
    // aceitar uma sugestão aqui escreveria no texto que o `readOnly` acabou de
    // dizer que ninguém escreve — a única porta pela qual o campo travado ainda
    // podia ser alterado.
    setQuery(readOnly ? null : activeMentionQuery(element.value, element.selectionStart ?? 0));
  }

  function moveHighlight(index: number) {
    setHighlight({ term, index });
  }

  function accept(handle: string) {
    if (!query) return;

    const next = applyMention(value, query, handle);

    onChange(next.text);
    setQuery(null);
    pendingCaret.current = next.caret;
    textareaRef.current?.focus();
  }

  const open = query !== null && suggestions.length > 0;

  /** Colar onde está o cursor — ou no fim, se o campo não tem foco. */
  async function pasteFromClipboard() {
    if (readOnly || disabled) return;

    let pasted = "";

    try {
      pasted = await navigator.clipboard.readText();
    } catch {
      // O navegador recusou ler a área de transferência: Ctrl+V continua valendo.
      return;
    }

    if (pasted === "") return;

    const element = textareaRef.current;
    const start = element?.selectionStart ?? value.length;
    const end = element?.selectionEnd ?? value.length;
    const next = (value.slice(0, start) + pasted + value.slice(end)).slice(0, PROMPT_MAX_LENGTH);

    onChange(next);
    pendingCaret.current = Math.min(start + pasted.length, next.length);
    element?.focus();
  }

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Sem permissão: o texto continua selecionável à mão.
    }
  }

  const rows = toolbar ? (expanded ? 12 : 4) : 6;

  return (
    <div className="relative">
      {toolbar ? (
        <div className="mb-1 flex items-center gap-1">
          <label
            htmlFor={id}
            className="flex-1 text-[11px] font-medium text-ink-muted"
          >
            {toolbar.label}
          </label>
          <ToolButton
            label={copy.node.promptPaste}
            disabled={readOnly || disabled}
            onClick={() => void pasteFromClipboard()}
          />
          <ToolButton
            label={copied ? copy.node.promptCopied : copy.node.promptCopy}
            disabled={value === ""}
            onClick={() => void copyToClipboard()}
          />
          <ToolButton
            label={expanded ? copy.node.promptShrink : copy.node.promptExpand}
            onClick={() => setExpanded((current) => !current)}
          />
        </div>
      ) : null}

      {/*
        The frame — border and background live here, not on the textarea.
        That is not cosmetic: an opaque textarea paints over the mirror behind it
        and the pills simply never appear. Found on screen, not in review.
      */}
      <div
        className="relative rounded-lg border border-line bg-surface transition-colors
                   hover:border-line-strong focus-within:border-accent"
      >
        {/* aria-hidden: the textarea already announces the text. This copy exists
            only to paint the pills, and a screen reader reading it would hear
            everything twice. */}
        <div
          ref={mirrorRef}
          aria-hidden
          className={`${TEXT_LAYOUT} pointer-events-none absolute inset-0 overflow-hidden
                      text-transparent`}
        >
          {highlightedSegments(value)}
          {/* A trailing newline is not rendered by a div; without this the mirror
              is one line shorter than the textarea and the two stop lining up. */}
          {"\n"}
        </div>

        <textarea
          ref={textareaRef}
          id={id}
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          // Six lines, not three. The prompt is the one field in the block where
          // the user does the actual writing, and a box that shows three lines of
          // a six-line scene makes them edit through a letterbox.
          rows={rows}
          maxLength={PROMPT_MAX_LENGTH}
          spellCheck
          placeholder={copy.node.promptPlaceholder}
          onChange={(event) => {
            onChange(event.target.value);
            syncQuery(event.target);
          }}
          onKeyUp={(event) => syncQuery(event.currentTarget)}
          onClick={(event) => syncQuery(event.currentTarget)}
          onBlur={() => setQuery(null)}
          onScroll={(event) => {
            if (mirrorRef.current) {
              mirrorRef.current.scrollTop = event.currentTarget.scrollTop;
            }
          }}
          onKeyDown={(event) => {
            if (!open) return;

            if (event.key === "ArrowDown") {
              event.preventDefault();
              moveHighlight((highlighted + 1) % suggestions.length);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              moveHighlight((highlighted - 1 + suggestions.length) % suggestions.length);
            } else if (event.key === "Enter" || event.key === "Tab") {
              const character = suggestions[highlighted];

              // Only a mentionable character can be accepted — pressing Enter on
              // one without a version would insert a mention the server refuses.
              if (character?.activeVersion) {
                event.preventDefault();
                accept(character.handle);
              }
            } else if (event.key === "Escape") {
              event.preventDefault();
              setQuery(null);
            }
          }}
          // nodrag keeps a text selection from panning the canvas; nowheel keeps
          // scrolling the box from zooming it.
          className={`${TEXT_LAYOUT} nodrag nowheel relative resize-none border-0
                      bg-transparent text-ink placeholder:text-ink-faint focus:outline-none
                      disabled:cursor-not-allowed disabled:opacity-60`}
        />

        {/* Inside the frame, which is the positioned ancestor `top-full` measures
            against. Outside it, the list would be pushed down by the counter
            below and stop touching the box it belongs to. */}
        {open ? (
          <ul
            className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg
                       border border-line bg-surface-raised shadow-lg shadow-black/40"
          >
            <li className="px-2.5 pt-1.5 text-[10px] font-medium uppercase tracking-wide text-ink-faint">
              {copy.mention.title}
            </li>

            {suggestions.map((character, index) => {
              const mentionable = character.activeVersion !== null;

              return (
                <li key={character.id}>
                  <button
                    type="button"
                    disabled={!mentionable}
                    title={mentionable ? undefined : copy.mention.noVersionTooltip}
                    // onMouseDown, not onClick: the textarea's blur would close the
                    // list before a click could land.
                    onMouseDown={(event) => {
                      event.preventDefault();
                      if (mentionable) accept(character.handle);
                    }}
                    onMouseEnter={() => moveHighlight(index)}
                    className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left transition-colors
                                ${index === highlighted && mentionable ? "bg-surface-hover" : ""}
                                ${mentionable ? "" : "cursor-not-allowed opacity-50"}`}
                  >
                    {/* O retrato só chegou aqui na Fase 3 da D2 — esta lista
                        mostrava iniciais para todo mundo, inclusive para quem
                        tinha folha. Reconhecer alguém por dois caracteres é
                        pior justamente onde a escolha é rápida. */}
                    <Portrait
                      name={character.displayName}
                      src={portraits[character.id]}
                      className="size-6"
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs text-ink">
                        @{character.handle}
                      </span>
                      <span className="block truncate text-[10px] text-ink-faint">
                        {character.displayName}
                      </span>
                    </span>

                    {mentionable ? (
                      <VersionBadge versionNumber={character.activeVersion?.number ?? null} />
                    ) : (
                      <span className="shrink-0 text-[10px] text-ink-faint">
                        {copy.mention.noVersionSuffix}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {/*
        The budget, under the box.
        It started inside the frame, in the corner, and the text ran underneath
        it — a counter sitting on top of the thing it counts. Outside, it can
        never collide with a word.
        Quiet until it matters: the number turns for the last tenth, which is the
        only stretch where knowing it changes what you write.
      */}
      <p
        aria-hidden
        className={`mt-1 text-right text-[10px] tabular-nums ${
          value.length > PROMPT_MAX_LENGTH * 0.9 ? "text-warning" : "text-ink-faint"
        }`}
      >
        {value.length} / {PROMPT_MAX_LENGTH}
      </p>
    </div>
  );
}

/**
 * The text split into plain runs and mentions, so the mirror can put a pill
 * behind each one. Uses the same parser the server resolves with — the pill and
 * the character that ends up in the image are one reading of the sentence, not
 * two.
 */
function highlightedSegments(text: string) {
  const mentions = findMentions(text);
  const segments: React.ReactNode[] = [];
  let cursor = 0;

  mentions.forEach((mention, index) => {
    if (mention.start > cursor) {
      segments.push(text.slice(cursor, mention.start));
    }

    segments.push(
      <span
        key={`${mention.start}-${index}`}
        className="rounded bg-accent/25 ring-1 ring-inset ring-accent/40"
      >
        {mention.raw}
      </span>,
    );

    cursor = mention.end;
  });

  if (cursor < text.length) {
    segments.push(text.slice(cursor));
  }

  return segments;
}
