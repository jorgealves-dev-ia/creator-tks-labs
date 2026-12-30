"use client";

import { useEffect, useRef, useState, type FormEvent, type UIEvent } from "react";

import { OPEN_ACCOUNTS } from "@/components/social/tiktok-accounts";
import { BlockDialog } from "@/components/nodes/pop-menu";
import { Button } from "@/components/ui/button";
import { readAffiliateAccounts, searchShopProducts } from "@/lib/affiliate/actions";
import { useShop, type ShopPick } from "@/lib/affiliate/window-store";
import { useCanvasStore } from "@/lib/canvas/store";
import { formatDayAndTime } from "@/lib/format/date";
import { t } from "@/lib/i18n/pt-BR";
import { readTikTokAccounts } from "@/lib/social/actions";
import type { AffiliateAccount, ProductSearchResult, ShopProduct } from "@/lib/social/types";
import { formatBRL } from "@/lib/sparks";

const copy = t.shop;
const SORTS = ["best-sellers", "highest-commission", "lowest-price"] as const;
type Sort = (typeof SORTS)[number];
type Failure = Extract<ProductSearchResult, { ok: false }>;

/** One search: what was asked, and where to go on from. */
type Ask = { account: string; query: string; sort: Sort; page?: string };

/** The one «Produtos do TikTok» window, mounted once above the canvas. */
export function ShopWindow() {
  const onPick = useShop((state) => state.onPick);

  // The doors to the window (card and Arsenal) are only drawn where it exists.
  useEffect(() => {
    useShop.setState({ enabled: true });
    return () => useShop.setState({ enabled: false, onPick: null });
  }, []);
  if (!onPick) return null;

  const close = () => useShop.setState({ onPick: null });

  return (
    <BlockDialog title={copy.title} width="76rem" full onClose={close}>
      <Products
        onPick={(pick) => {
          close();
          onPick(pick);
        }}
        onClose={close}
      />
    </BlockDialog>
  );
}

function Products({ onPick, onClose }: { onPick: (pick: ShopPick) => void; onClose: () => void }) {
  const [accounts, setAccounts] = useState<AffiliateAccount[] | null>(null);
  const [shown, setShown] = useState<Ask & { products: ShopProduct[]; next: string | null }>();
  const [typed, setTyped] = useState("");
  const [asking, setAsking] = useState<Ask | null>(null);
  const [failure, setFailure] = useState<{ result: Failure; ask: Ask | null }>();
  // One search at a time. An Enter while one is out waits, and the older answer is dropped.
  const busy = useRef(false);
  const queued = useRef<Ask | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const [phone] = useState(() => window.matchMedia("(max-width: 639px)").matches);

  async function search(ask: Ask) {
    if (busy.current) {
      if (!ask.page) queued.current = ask;
      return;
    }
    busy.current = true;
    setAsking(ask);
    setFailure(undefined);

    const { account, query, sort, page } = ask;
    const result = await searchShopProducts({ accountId: account, query, sort, page }).catch(
      (): ProductSearchResult => ({ ok: false, reason: "failed" }),
    );

    busy.current = false;
    const newer = queued.current;
    queued.current = null;
    if (newer) return search(newer);
    setAsking(null);

    // What is on screen stays: the line above it says what happened.
    if (!result.ok) return setFailure({ result, ask });

    setShown((before) => ({
      ...ask,
      // The ranking moves between pages: what was already shown is not shown again.
      products:
        page && before
          ? [...before.products, ...result.products.filter(({ id }) => !before.products.some((old) => old.id === id))]
          : result.products,
      next: result.nextPage,
    }));
    if (!page) list.current?.scrollTo(0, 0);
  }

  async function open() {
    setFailure(undefined);
    const [shop, tiktok] = await Promise.all([
      readAffiliateAccounts().catch(() => ({ ok: false, reason: "failed" }) as const),
      readTikTokAccounts().catch(() => null),
    ]);
    if (!shop.ok) return setFailure({ result: shop, ask: null });

    setAccounts(shop.accounts);
    // The one tied to the account this project publishes with; without it, the newest, named.
    const project = useCanvasStore.getState().projectId;
    const publishing = tiktok?.ok
      ? tiktok.accounts.find((account) => account.projects.some((used) => used.id === project))
      : undefined;
    const mine =
      shop.accounts.find((account) => publishing && account.publishingAccountId === publishing.id) ??
      [...shop.accounts].sort((a, b) => b.linkedAt.localeCompare(a.linkedAt))[0];

    if (mine) await search({ account: mine.id, query: "", sort: "best-sellers" });
  }

  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    void open();
  });

  function manageAccounts() {
    onClose();
    window.dispatchEvent(new Event(OPEN_ACCOUNTS));
  }

  if (accounts?.length === 0) {
    return (
      <Empty title={copy.noAccount.title} text={copy.noAccount.text}>
        <Button className="px-4 py-2 text-xs max-sm:min-h-11" onClick={manageAccounts}>
          {copy.openAccounts}
        </Button>
      </Empty>
    );
  }

  // These leave nothing to search with: the account has to be dealt with first.
  const relink = failure && copy.relink[failure.result.reason as keyof typeof copy.relink];
  // Such a refusal is about the account that was asked, not the one whose list is still held.
  const chosen = asking ?? (relink ? failure.ask : shown) ?? failure?.ask ?? null;
  const mine = accounts?.find((account) => account.id === chosen?.account);
  const name = (account: AffiliateAccount) =>
    account.username ? `@${account.username}` : copy.since(formatDayAndTime(account.linkedAt));
  const several = (accounts?.length ?? 0) > 1;
  const accountLine = mine ? (
    <div className="text-xs text-ink-muted" data-shop-account>
      {copy.account}{" "}
      {several ? (
        <select
          aria-label={copy.account}
          value={mine.id}
          disabled={asking !== null}
          onChange={(event) => void search({ account: event.target.value, query: typed.trim(), sort: chosen!.sort })}
          className="rounded-md border border-line bg-surface-raised px-2 py-1 text-ink max-sm:min-h-11"
        >
          {accounts!.map((account) => (
            <option key={account.id} value={account.id}>
              {name(account)}
            </option>
          ))}
        </select>
      ) : (
        name(mine)
      )}
    </div>
  ) : null;

  if (relink) {
    return (
      <>
        {/* With another account to go to, the way out is here too. */}
        {several ? accountLine : null}
        <Empty above={!several && mine ? `${copy.account} ${name(mine)}` : undefined} title={relink.title} text={relink.text}>
          <Button className="px-4 py-2 text-xs max-sm:min-h-11" onClick={manageAccounts}>
            {copy.openAccounts}
          </Button>
        </Empty>
      </>
    );
  }

  const notice = failure
    ? failure.result.reason === "slow-down"
      ? copy.slowDown(failure.result.seconds, Boolean(shown) && !failure.ask?.page)
      : (copy.failures[failure.result.reason as keyof typeof copy.failures] ??
        t.tiktokAccounts.refusals[failure.result.reason as keyof typeof t.tiktokAccounts.refusals])
    : null;
  const retry = failure ? () => void (failure.ask ? search(failure.ask) : open()) : undefined;
  const more = () => shown?.next && !failure && void search({ ...shown, page: shown.next });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (mine) void search({ account: mine.id, query: typed.trim(), sort: chosen?.sort ?? "best-sellers" });
  }

  function scrolled(event: UIEvent<HTMLDivElement>) {
    const box = event.currentTarget;
    if (box.scrollHeight - box.scrollTop - box.clientHeight < 300) more();
  }

  return (
    <div className="flex h-[68vh] flex-col gap-2.5 max-sm:h-full" data-shop-window>
      {mine ? (
        <>
          {accountLine}

          <form onSubmit={submit} className="flex shrink-0 items-center rounded-lg border border-line bg-surface-raised pl-3 focus-within:border-accent">
            <input
              type="search"
              enterKeyHint="search"
              value={typed}
              maxLength={200}
              autoFocus={!phone}
              aria-label={copy.field}
              placeholder={copy.field}
              onChange={(event) => setTyped(event.target.value)}
              className="h-10 min-w-0 flex-1 bg-transparent text-[13px] text-ink placeholder:text-ink-faint !outline-none max-sm:h-11 max-sm:text-base"
            />
            <button
              type="submit"
              aria-label={copy.search}
              title={copy.search}
              className="flex size-10 shrink-0 items-center justify-center text-ink-muted max-sm:size-11"
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </form>

          <div className="flex shrink-0 gap-2 overflow-x-auto [scrollbar-width:none]">
            {SORTS.map((sort) => (
              <button
                key={sort}
                type="button"
                aria-pressed={chosen?.sort === sort}
                disabled={asking !== null}
                onClick={() => void search({ account: mine.id, query: typed.trim(), sort })}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs max-sm:min-h-11 max-sm:px-2.5 ${
                  chosen?.sort === sort ? "border-accent bg-accent-soft text-ink" : "border-line text-ink-muted"
                }`}
              >
                {copy.sorts[sort]}
              </button>
            ))}
          </div>
          {chosen?.sort === "lowest-price" ? <p className="text-xs text-ink-faint">{copy.priceOrder}</p> : null}
        </>
      ) : null}

      <div ref={list} onScroll={scrolled} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]" data-shop-list>
        {notice && shown ? (
          <p role="status" className="mb-2.5 rounded-lg border border-line px-3 py-2 text-xs text-ink-muted">
            {notice}{" "}
            <button type="button" onClick={retry} className="text-accent max-sm:min-h-11">
              {copy.retry}
            </button>
          </p>
        ) : null}

        {notice && !shown ? (
          <Empty title={notice}>
            <Button className="px-4 py-2 text-xs max-sm:min-h-11" onClick={retry}>
              {copy.retry}
            </Button>
          </Empty>
        ) : !shown || (asking && !asking.page) ? (
          notice ? null : <Empty title={copy.loading} />
        ) : shown.products.length === 0 && !shown.next ? (
          <Empty title={shown.query ? copy.nothing.title : copy.nothing.empty} text={shown.query ? copy.nothing.text : undefined} />
        ) : (
          <>
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {shown.products.map((product, index) => (
                <Card
                  key={`${product.id}-${index}`}
                  product={product}
                  onUse={() => onPick({ accountId: shown.account, ticket: product.ticket })}
                />
              ))}
            </ul>
            <p className="py-4 text-center text-xs text-ink-muted">
              {asking?.page ? (
                copy.loading
              ) : shown.next ? (
                // For a list too short to scroll.
                <button type="button" onClick={more} className="text-accent max-sm:min-h-11">
                  {copy.more}
                </button>
              ) : (
                copy.end
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * The listing on TikTok, built from its number. Not proved outside a browser: to
 * change it, or to hide it on the computer, this is the only place.
 */
const listingUrl = (id: string) => (/^\d+$/.test(id) ? `https://www.tiktok.com/view/product/${id}` : null);

function Card({ product, onUse }: { product: ShopProduct; onUse: () => void }) {
  const [broken, setBroken] = useState(false);
  const listing = listingUrl(product.id);
  const { title, price, commissionCents, commissionBps, unitsSold, shopName, imageUrl } = product;
  const rate = commissionBps === null ? null : `${(commissionBps / 100).toLocaleString("pt-BR")}%`;
  const range =
    price === null
      ? null
      : price.minCents === price.maxCents
        ? formatBRL(price.minCents)
        : copy.priceRange(formatBRL(price.minCents), formatBRL(price.maxCents));
  const facts = [range, unitsSold === null ? null : copy.sold(unitsSold)].filter(Boolean).join(" · ");

  return (
    <li className="flex overflow-hidden rounded-xl border border-line bg-surface-raised sm:flex-col" data-shop-product={product.id}>
      {/* The photo is a second way in; the named button is the one the keyboard and the reader meet. */}
      <button type="button" tabIndex={-1} aria-hidden disabled={imageUrl === null} onClick={onUse} className="block size-28 shrink-0 bg-canvas sm:aspect-square sm:size-auto sm:w-full">
        {imageUrl === null || broken ? (
          <span className="flex size-full items-center justify-center p-2 text-center text-[11px] text-ink-faint">
            {imageUrl === null ? copy.noListingPhoto : copy.noPhoto}
          </span>
        ) : (
          // Shown from TikTok and never kept: the card gets the server's own copy.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="size-full object-contain" />
        )}
      </button>
      <div className="flex min-w-0 flex-1 flex-col p-2.5">
        <p className="line-clamp-2 text-[13px] leading-snug text-ink">{title}</p>
        {commissionCents !== null ? (
          <p className="mt-1 text-sm font-semibold text-positive">
            {copy.earn(formatBRL(commissionCents))}
            {rate ? <span className="text-xs font-normal text-ink-muted"> · {rate}</span> : null}
          </p>
        ) : rate ? (
          <p className="mt-1 text-sm font-semibold text-positive">{copy.rate(rate)}</p>
        ) : null}
        {facts ? <p className="mt-0.5 text-xs text-ink-muted">{facts}</p> : null}
        {shopName ? <p className="mt-0.5 truncate text-xs text-ink-faint">{shopName}</p> : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          {imageUrl === null ? (
            <span />
          ) : (
            <Button onClick={onUse} aria-label={`${copy.use}: ${title}`} className="min-h-9 shrink-0 px-3 py-1 text-xs max-sm:min-h-11">
              {copy.use}
            </Button>
          )}
          {/* The search brings no rating: the listing is where the person checks. */}
          {listing ? (
            <a
              href={listing}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${copy.listing}: ${title}`}
              className="inline-flex min-h-9 shrink-0 items-center gap-1 text-xs text-ink-muted underline underline-offset-2 hover:text-ink max-sm:min-h-11"
            >
              {copy.listing} <span aria-hidden>↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function Empty({ above, title, text, children }: { above?: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center" role="status">
      {above ? <p className="text-xs text-ink-faint">{above}</p> : null}
      <p className="text-sm font-medium text-ink">{title}</p>
      {text ? <p className="text-xs leading-relaxed text-ink-muted">{text}</p> : null}
      {children}
    </div>
  );
}
