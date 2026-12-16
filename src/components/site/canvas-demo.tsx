"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { t } from "@/lib/i18n/pt-BR";

/**
 * O canvas da página inicial — o desenho v02 dos blocos enxutos, em movimento.
 *
 * É ilustração, não produto: nada aqui chama servidor, gera ou cobra. Um laço
 * de estados mostra o que o canvas novo faz — portas com nome e cor, o fio
 * correndo enquanto gera, a etapa por extenso, e o resultado descendo numa
 * coluna que se arruma sozinha.
 */

type Phase = "ready" | "queued" | "generating" | "fetching" | "done";

const SEQUENCE: { phase: Phase; ms: number }[] = [
  { phase: "ready", ms: 1800 },
  { phase: "queued", ms: 1200 },
  { phase: "generating", ms: 2600 },
  { phase: "fetching", ms: 1100 },
  { phase: "done", ms: 2400 },
];

const MAX_RESULTS = 3;

/** Which output port feeds which input port — the wires the demo draws. */
const WIRES: { from: string; to: string; color: string; flows: boolean }[] = [
  { from: "person-out", to: "gen-person", color: "var(--p-person)", flows: true },
  { from: "product-out", to: "gen-product", color: "var(--p-product)", flows: true },
  { from: "scene-out", to: "gen-scene", color: "var(--p-scene)", flows: true },
];

type Drawn = { d: string; color: string; flows: boolean; out: boolean };

function curve(ax: number, ay: number, bx: number, by: number) {
  const dx = Math.max(24, (bx - ax) / 2);
  return `M${ax},${ay} C${ax + dx},${ay} ${bx - dx},${by} ${bx},${by}`;
}

export function CanvasDemo() {
  const copy = t.site.demo;
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<number[]>([2, 1]);

  const phase = SEQUENCE[step]?.phase ?? "ready";
  const box = useRef<HTMLDivElement>(null);
  const [wires, setWires] = useState<{ w: number; h: number; paths: Drawn[] }>({ w: 1, h: 1, paths: [] });

  // The wires are measured, never guessed: each one runs between the centres of
  // two ports as the browser laid them out, so they stay on the ports at any
  // width — and are measured again whenever the column of results changes.
  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const measure = () => {
      const frame = root.getBoundingClientRect();
      const centre = (id: string) => {
        const el = root.querySelector<HTMLElement>(`[data-port="${id}"]`);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - frame.left, y: r.top + r.height / 2 - frame.top };
      };
      const paths: Drawn[] = [];
      for (const wire of WIRES) {
        const a = centre(wire.from);
        const b = centre(wire.to);
        if (a && b) paths.push({ d: curve(a.x, a.y, b.x, b.y), color: wire.color, flows: wire.flows, out: false });
      }
      const out = centre("gen-out");
      root.querySelectorAll<HTMLElement>("[data-port^='result-']").forEach((el) => {
        const id = el.dataset.port;
        const b = id ? centre(id) : null;
        if (out && b) paths.push({ d: curve(out.x, out.y, b.x, b.y), color: "var(--p-image)", flows: false, out: true });
      });
      setWires({ w: frame.width, h: frame.height, paths });
    };
    measure();
    const late = window.setTimeout(measure, 650);
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => {
      observer.disconnect();
      window.clearTimeout(late);
    };
  }, [results]);

  useEffect(() => {
    const current = SEQUENCE[step];
    if (!current) return;
    const timer = window.setTimeout(() => {
      const next = (step + 1) % SEQUENCE.length;
      if (SEQUENCE[next]?.phase === "done") {
        setResults((list) => [((list[0] ?? 0) % 9) + 1, ...list].slice(0, MAX_RESULTS));
      }
      setStep(next);
    }, current.ms);
    return () => window.clearTimeout(timer);
  }, [step]);

  const busy = phase === "queued" || phase === "generating" || phase === "fetching";
  const stageIndex = phase === "queued" ? 0 : phase === "generating" ? 1 : phase === "fetching" ? 2 : -1;
  const pill =
    phase === "ready" ? copy.ready : phase === "done" ? copy.done : copy[phase];

  return (
    <div ref={box} className="demo" role="img" aria-label={copy.label}>
      <svg className="demo-wires" viewBox={`0 0 ${wires.w} ${wires.h}`} aria-hidden>
        {wires.paths.map((wire, index) => (
          <path
            key={index}
            className={wire.out ? "wire out" : busy && wire.flows ? "wire flow" : "wire"}
            style={wire.out ? undefined : { stroke: wire.color }}
            d={wire.d}
          />
        ))}
      </svg>

      {/* os três cards que entram */}
      <div className="d-node d-card" style={{ left: "2%", top: "4%" }}>
        <div className="d-head"><span className="d-icon">@</span>{copy.person}</div>
        <div className="d-thumb d-face" />
        <p className="d-meta">{copy.personMeta}</p>
        <span data-port="person-out" className="d-port out" style={{ top: "50%", background: "var(--p-person)" }} />
      </div>
      <div className="d-node d-card" style={{ left: "2%", top: "37%" }}>
        <div className="d-head"><span className="d-icon">▣</span>{copy.product}</div>
        <div className="d-thumb d-product">
          <span className="d-shirt" />
          <span className="d-sides"><b className="on">Frente</b><b className="on">Costas</b><b>Lado</b></span>
        </div>
        <p className="d-meta">{copy.productMeta}</p>
        <span data-port="product-out" className="d-port out" style={{ top: "50%", background: "var(--p-product)" }} />
      </div>
      <div className="d-node d-card" style={{ left: "2%", top: "70%" }}>
        <div className="d-head"><span className="d-icon">⌂</span>{copy.scene}</div>
        <div className="d-thumb d-room" />
        <p className="d-meta">{copy.sceneMeta}</p>
        <span data-port="scene-out" className="d-port out" style={{ top: "50%", background: "var(--p-scene)" }} />
      </div>

      {/* o bloco Gerar Vídeo */}
      <div className={busy ? "d-node d-gen busy" : "d-node d-gen"} style={{ left: "40.4%", top: "4%" }}>
        <div className="d-head">
          <span className="d-icon">▶</span>
          <span className="d-grow">{copy.generator}</span>
          <span className={busy ? "d-pill busy" : "d-pill"}><i />{pill}</span>
        </div>

        <span className="d-port in empty" style={{ top: "14%", color: "var(--p-image)" }}><em>{copy.ports.start}</em></span>
        <span data-port="gen-person" className="d-port in" style={{ top: "33.6%", background: "var(--p-person)" }}><em>{copy.ports.person}</em></span>
        <span data-port="gen-product" className="d-port in" style={{ top: "43%", background: "var(--p-product)" }}><em>{copy.ports.product}</em></span>
        <span data-port="gen-scene" className="d-port in" style={{ top: "52.4%", background: "var(--p-scene)" }}><em>{copy.ports.scene}</em></span>
        <span className="d-port in empty" style={{ top: "62%", color: "var(--p-text)" }}><em>{copy.ports.text}</em></span>
        <span data-port="gen-out" className="d-port out" style={{ top: "25%", background: "var(--p-image)" }} />

        <div className="d-frame">
          {busy ? (
            <div className="d-clip generating">
              <div className="d-gen-text">
                <strong>{pill}…</strong>
                <span className="d-steps">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i <= stageIndex ? "on" : ""} />
                  ))}
                </span>
              </div>
            </div>
          ) : (
            <div key={results[0]} className="d-clip done" />
          )}
        </div>

        <div className="d-prompt">{copy.prompt}</div>
        <div className="d-bar">
          <span className="d-chip">{copy.model} ▾</span>
          <span className="d-chip soft">720p</span>
          <span className="d-chip soft">5 s</span>
          <span className="d-chip soft">9:16</span>
          <span className="d-chip soft">🔊</span>
        </div>
        <div className={busy ? "d-button busy" : "d-button"}>{busy ? `${pill}…` : copy.button}</div>
      </div>

      {/* a coluna de resultados, que se arruma sozinha */}
      <div className="d-column" style={{ left: "77.2%", top: "4%" }}>
        {results.map((n, i) => (
          <div key={n} className={i === 0 && phase === "done" ? "d-node d-result fresh" : "d-node d-result"}>
            <div className="d-head small">{copy.result} {n}</div>
            <div className="d-pic" />
            <span data-port={`result-${n}`} className="d-port in" style={{ top: "50%", background: "var(--p-image)" }} />
          </div>
        ))}
      </div>
    </div>
  );
}
