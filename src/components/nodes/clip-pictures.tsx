"use client";

import { useRef, useState } from "react";

import { MenuItem, PopMenu } from "@/components/nodes/pop-menu";
import { useInputPicture } from "@/components/nodes/use-input-picture";
import { type ClipPictureRole } from "@/lib/canvas/clip";
import { t } from "@/lib/i18n/pt-BR";

const own = t.clipNode;
const PER_PAGE = 10;
const ROLES: readonly ClipPictureRole[] = ["first", "storyboard", "character", "product", "setting", null];

/** `shots` is a product's number of photos; `menu` is what the card can be, when not everything. */
export type ClipPicture = { source: string; number: number; assetId: string | null; role: ClipPictureRole; shots?: number; menu?: readonly ClipPictureRole[] };

/** The full name of a role, as the menu and the single row say it. */
const roleName = (role: ClipPictureRole): string =>
  role === "first" ? own.board.firstScene : role === "storyboard" ? own.board.storyboard : role === null ? own.roles.none : own.roles[role];

function Thumb({ assetId, size }: { assetId: string | null; size: string }) {
  const url = useInputPicture(assetId);

  return (
    <span className={`${size} shrink-0 overflow-hidden rounded ${assetId ? "bg-canvas" : "border border-dashed border-warning"}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="size-full object-cover" />
      ) : null}
    </span>
  );
}

/**
 * The wired pictures of «Criar um vídeo»: one is a row, more are a grid of
 * numbered tiles, ten a page. A tap opens the menu of its role, which is optional.
 */
export function ClipPictures({
  pictures,
  choose,
  flagged,
  newest,
  problem,
  onRole,
}: {
  pictures: readonly ClipPicture[];
  /** Whether there are roles to choose now. */
  choose: boolean;
  /** The pictures that repeat another one. */
  flagged: ReadonlySet<string>;
  /** The number of the newest wire, and of the picture with a problem: their page is shown when they change. */
  newest: number;
  problem: number | undefined;
  onRole: (source: string, role: ClipPictureRole) => void;
}) {
  const pageOf = (number: number) => Math.max(0, Math.floor(pictures.findIndex((entry) => entry.number === number) / PER_PAGE));
  // Opening a flow shows the first page, or the one with the problem; a new wire brings its own.
  const focus = problem ?? newest;
  const [page, setPage] = useState(() => (problem === undefined ? 0 : pageOf(problem)));
  const [seen, setSeen] = useState(focus);
  const [open, setOpen] = useState<string | null>(null);
  const anchor = useRef<HTMLButtonElement | null>(null);

  if (focus !== seen) {
    setSeen(focus);
    setPage(pageOf(focus));
  }

  const pages = Math.ceil(pictures.length / PER_PAGE);
  const shown = Math.min(page, Math.max(0, pages - 1));
  const chosen = pictures.find((entry) => entry.source === open);
  const repeated = pictures.some((entry) => entry !== chosen && entry.assetId !== null && entry.assetId === chosen?.assetId);

  const tap = (source: string, button: HTMLButtonElement) => {
    anchor.current = button;
    setOpen(source);
  };

  // A product alone is a tile: the row has no place for its photos.
  const single = pictures.length === 1 && pictures[0]!.shots === undefined ? pictures[0]! : null;
  const fixed = (entry: ClipPicture) => !choose || entry.menu?.length === 0;

  return (
    <>
      {single ? (
        <button
          type="button"
          disabled={fixed(single)}
          onClick={(event) => tap(single.source, event.currentTarget)}
          className="nodrag flex min-h-[50px] w-full items-center gap-2 rounded-lg border border-line bg-surface p-1.5 text-left enabled:hover:border-line-strong"
          data-picture={single.number}
        >
          <Thumb assetId={single.assetId} size="size-10" />
          <span className="min-w-0 flex-1 truncate text-[11px] text-ink-muted">{own.roles.name(single.number)}</span>
          {choose ? <span className="shrink-0 text-[12.5px] font-medium text-ink" data-picture-role>{roleName(single.role)} ▾</span> : null}
        </button>
      ) : (
        <div className="grid grid-cols-5 gap-1">
          {pictures.slice(shown * PER_PAGE, (shown + 1) * PER_PAGE).map((entry) => (
            <button
              key={entry.source}
              type="button"
              disabled={fixed(entry)}
              onClick={(event) => tap(entry.source, event.currentTarget)}
              aria-label={`${own.roles.name(entry.number)}: ${roleName(entry.role)}`}
              className={`nodrag flex min-w-0 flex-col items-center gap-0.5 rounded-lg border py-1 enabled:hover:border-line-strong ${
                flagged.has(entry.source) || !entry.assetId ? "border-warning" : "border-line"
              }`}
              data-picture={entry.number}
            >
              <span className="relative">
                <Thumb assetId={entry.assetId} size="block size-10" />
                <span className="absolute left-0 top-0 rounded-br bg-black/80 px-1 text-[10px] font-semibold leading-4 text-white">{entry.number}</span>
                {fixed(entry) ? null : <span className="absolute right-0 top-0 rounded-bl bg-black/80 px-0.5 text-[9px] leading-4 text-white" aria-hidden>▾</span>}
                {entry.shots !== undefined && entry.shots > 1 ? (
                  <span className="absolute inset-x-0 bottom-0 rounded-b bg-black/80 text-center text-[9px] leading-4 text-white" data-shots>{own.product.shots(entry.shots)}</span>
                ) : null}
              </span>
              <span className="line-clamp-2 w-full break-words text-center text-[12.5px] leading-[17px] tracking-tight text-ink" data-picture-role>
                {own.roles.short[entry.role ?? "none"]}
              </span>
            </button>
          ))}
        </div>
      )}

      {pages > 1 ? (
        <div className="flex items-center justify-center gap-2 text-[11px] text-ink-muted" data-picture-pages>
          {[-1, 1].map((step) => (
            <button
              key={step}
              type="button"
              disabled={shown + step < 0 || shown + step >= pages}
              onClick={() => setPage(shown + step)}
              aria-label={step < 0 ? own.roles.previous : own.roles.next}
              className={`nodrag size-[50px] rounded-lg border border-line text-base hover:border-line-strong disabled:opacity-40 ${step > 0 ? "order-last" : ""}`}
            >
              {step < 0 ? "‹" : "›"}
            </button>
          ))}
          <span>{own.roles.page(shown + 1, pages)}</span>
        </div>
      ) : null}

      {chosen ? (
        <PopMenu anchor={anchor} label={own.roles.menuTitle(chosen.number)} sheetOnPhone focusChecked onClose={() => setOpen(null)}>
          <p className="px-2.5 py-1.5 text-xs font-medium text-ink">{own.roles.menuTitle(chosen.number)}</p>
          <div className="[&>button]:min-h-11" data-role-menu>
            {(chosen.menu ?? ROLES).map((role) => (
              <MenuItem
                key={role ?? "none"}
                active={chosen.role === role}
                onClick={() => {
                  // On a repeated photo even the marked item is a choice: it settles which mark the photo goes with.
                  if (role !== chosen.role || repeated) onRole(chosen.source, role);
                  setOpen(null);
                }}
              >
                {roleName(role)}
              </MenuItem>
            ))}
          </div>
        </PopMenu>
      ) : null}
    </>
  );
}
