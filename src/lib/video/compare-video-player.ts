// Shared by the Canvas dialog and the local two-video review.
export type ComparisonSources = { result: string; previous: string | null; reference: string | null };

export function cropBox(width: number, height: number, zoom: number, vertical: number) {
  const even = (x: number) => Math.floor(x / 2) * 2;
  const w = even((width * 100) / zoom),
    h = even((height * 100) / zoom);
  return { width: w, height: h, left: even((width - w) / 2), top: even(((height - h) * vertical) / 100) };
}

export function mountComparison(host: HTMLElement, sources: ComparisonSources) {
  host.tabIndex = -1;
  host.focus({ preventScroll: true });
  const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
 :host{display:block;color:#efeef7;font:13px system-ui;font-variant-numeric:tabular-nums;--violet:#a590ff}
 *{box-sizing:border-box} button,select{background:#25252f;color:inherit;border:1px solid #41414e;border-radius:7px;padding:7px 11px;cursor:pointer;font:inherit}
 button:disabled{opacity:.46;cursor:default}button:hover:not(:disabled),select:focus-visible{border-color:var(--violet)}
 [hidden]{display:none!important}.panes,.row,header,footer{display:flex;gap:8px;align-items:center}.row,header,footer{flex-wrap:wrap;margin:9px 0}header,footer{justify-content:space-between}
 figure{margin:0;flex:1;min-width:0}figcaption{text-align:center;color:#ccc8dc;margin-bottom:6px}
 .stage{height:clamp(180px,45dvh,540px);display:flex;align-items:center;justify-content:center;background:#09090e;border-radius:10px;overflow:hidden}
 video{width:100%;height:100%;object-fit:contain}#box{overflow:hidden;max-width:100%;max-height:100%}
 #result{display:block;transform-origin:0 0}.accent{background:#714ee5;color:white;border-color:#9576ff}input{accent-color:var(--violet);margin:0;cursor:pointer;min-width:40px}
 #timeline{position:relative;height:49px;border-radius:7px;overflow:hidden;background:#303039;cursor:pointer;touch-action:none}
 #images{display:flex;width:100%;height:100%}#images canvas{width:8.333%;height:100%;object-fit:cover}
 #position,#range{position:absolute;inset:0;pointer-events:none}#range{border:2px solid #a893ff;box-shadow:0 0 0 1200px #080811b8}#position{width:2px;background:white;box-shadow:0 0 4px black}
 #seek{width:100%;margin:5px 0}#time{margin-left:auto;color:#ccbfff}#hint,#note,#trim{color:#bab7cc;font-size:12px}#note{color:#ffcf91}label{display:flex;gap:6px;align-items:center}#edits{border-top:1px solid #393847;padding-top:6px}p{margin:6px 0}
 @media(max-width:650px){.stage{height:32dvh}button,select{font-size:12px;padding:6px}#time{margin:0}}
 </style>
 <header><label id="pick">Comparar com <select id="side"><option value="previous">Geração anterior</option><option value="reference">Movimento original</option></select></label>
 <label>Velocidade <select id="rate"><option value=".25">0,25×</option><option value=".5">0,5×</option><option value="1" selected>1×</option></select></label></header>
 <div class="panes">
 <figure id="left"><figcaption id="otherTitle"></figcaption><div class="stage"><video id="other" muted playsinline preload="auto"></video></div></figure>
 <figure><figcaption>Resultado atual</figcaption><div class="stage" id="stage"><div id="box"><video id="result" muted playsinline preload="auto"></video></div></div></figure>
 </div>
 <div class="row"><button id="prev" aria-label="Quadro anterior">←</button><button id="play" class="accent">Reproduzir</button><button id="next" aria-label="Próximo quadro">→</button><label><input type="checkbox" id="loop" checked> Repetir</label><span id="time">Preparando…</span></div>
 <div id="timeline"><div id="images"></div><div id="range"></div><div id="position"></div></div>
 <input id="seek" type="range" aria-label="Quadro do resultado" min="0" max="0" value="0">
 <div class="row"><button id="markIn">Marcar início</button><button id="markOut">Marcar fim</button><button id="reset">Restaurar</button><span id="trim"></span></div>
 <div id="edits" class="row"><label>Zoom <input id="zoom" type="range" min="100" max="160" value="100"><span id="pct">100%</span></label>
 <label>Enquadramento <span>Topo</span><input id="vertical" type="range" min="0" max="100" value="100"><span>Base</span></label><button id="selfie">Corte de selfie</button></div>
 <footer><span id="hint">Ajustes só no resultado atual. O original fica salvo.</span><button class="accent" id="save">Baixar cópia MP4</button></footer>
 <p id="note" role="status"></p>`;
  const el = <T extends HTMLElement = HTMLElement>(id: string) => root.getElementById(id) as T;
  const button = (id: string) => el<HTMLButtonElement>(id);
  const field = (id: string) => el<HTMLInputElement>(id);
  const main = el<HTMLVideoElement>("result"),
    other = el<HTMLVideoElement>("other"),
    side = el<HTMLSelectElement>("side");
  const note = el("note"),
    seek = field("seek"),
    rate = el<HTMLSelectElement>("rate");
  const controller = new AbortController();
  let disposed = false,
    playing = false,
    frame = 0,
    index = 0,
    first = 0,
    last = 0,
    ready = false;
  let times: number[] = [],
    duration = 0;
  let input: import("mediabunny").Input | undefined;
  let conversion: import("mediabunny").Conversion | undefined;
  const fmt = (n: number) => n.toFixed(3).replace(".", ",") + " s";
  const end = () => times[last + 1] ?? duration;
  const setButtons = (disabled: boolean) => {
    root.querySelectorAll("button,input").forEach((b) => {
      (b as HTMLButtonElement).disabled = disabled;
    });
    side.disabled = disabled;
    rate.disabled = disabled;
  };
  setButtons(true);
  const layout = () => {
    if (!main.videoWidth) return;
    const stage = el("stage"),
      box = el("box");
    const scale = Math.min(stage.clientWidth / main.videoWidth, stage.clientHeight / main.videoHeight);
    box.style.width = main.videoWidth * scale + "px";
    box.style.height = main.videoHeight * scale + "px";
    const zoom = +field("zoom").value,
      y = +field("vertical").value;
    field("vertical").disabled = zoom === 100;
    el("pct").textContent = zoom + "%";
    main.style.transform =
      "translate(" + (100 - zoom) / 2 + "%," + ((100 - zoom) * y) / 100 + "%) scale(" + zoom / 100 + ")";
  };
  const observer = new ResizeObserver(layout);
  observer.observe(el("stage"));
  field("zoom").oninput = field("vertical").oninput = layout;
  button("selfie").onclick = () => {
    field("zoom").value = "114";
    field("vertical").value = "100";
    layout();
  };
  function draw() {
    if (!ready) return;
    seek.value = String(index);
    el("time").textContent = "Quadro " + (index + 1) + " / " + times.length + " · " + fmt(times[index]);
    el("position").style.left = (100 * times[index]) / duration + "%";
    el("range").style.left = (100 * times[first]) / duration + "%";
    el("range").style.right = 100 * (1 - end() / duration) + "%";
    el("trim").textContent = fmt(times[first]) + " → " + fmt(end()) + " · " + fmt(end() - times[first]);
  }
  function pause() {
    playing = false;
    main.pause();
    other.pause();
    cancelAnimationFrame(frame);
    button("play").textContent = "Reproduzir";
  }
  function sync(time: number, force = false) {
    if (!other.src || other.readyState < 1) return;
    if (time >= other.duration) {
      other.pause();
      const stop = Math.max(0, other.duration - 0.001);
      if (Math.abs(other.currentTime - stop) > 0.01) other.currentTime = stop;
      return;
    }
    if (force || Math.abs(other.currentTime - time) > 0.065) other.currentTime = time;
    if (playing && other.paused) void other.play().catch(() => {});
  }
  function jump(i: number) {
    if (!ready) return;
    pause();
    index = Math.max(0, Math.min(times.length - 1, i));
    main.currentTime = times[index] + 0.00001;
    sync(times[index] + 0.00001, true);
    draw();
  }
  function tick() {
    if (!playing || disposed) return;
    const t = main.currentTime;
    if (t >= end() || main.ended) {
      if (!field("loop").checked) {
        jump(last);
        return;
      }
      jump(first);
      start();
      return;
    }
    while (index < last && times[index + 1] <= t) index++;
    sync(t);
    draw();
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (!ready) return;
    if (index < first || index >= last) jump(first);
    playing = true;
    button("play").textContent = "Pausar";
    void main.play().catch(() => {
      if (playing && main.paused) pause();
    });
    sync(main.currentTime, true);
    tick();
  }
  function setOther() {
    pause();
    const previous = side.querySelector<HTMLOptionElement>('[value="previous"]')!;
    const reference = side.querySelector<HTMLOptionElement>('[value="reference"]')!;
    previous.disabled = !sources.previous;
    reference.disabled = !sources.reference;
    if (!sources.previous) side.value = "reference";
    const src = side.value === "previous" ? sources.previous : sources.reference;
    el("pick").hidden = el("left").hidden = !src;
    if (!src) {
      note.textContent = "Sem comparação disponível neste fluxo. Você pode editar o resultado.";
      return;
    }
    el("otherTitle").textContent = side.selectedOptions[0].textContent;
    other.src = src;
    other.defaultPlaybackRate = other.playbackRate = +rate.value;
    other.onloadedmetadata = () => {
      sync(main.currentTime, true);
      note.textContent =
        duration && Math.abs(other.duration - duration) > 0.05
          ? "Durações diferentes. Ao terminar, o vídeo mais curto mantém o último quadro."
          : "";
    };
    other.onerror = () => {
      note.textContent = "Não foi possível abrir a comparação. Escolha outra fonte ou reabra a janela.";
    };
  }
  side.onchange = setOther;
  rate.onchange = () => {
    main.playbackRate = other.playbackRate = +rate.value;
  };
  button("play").onclick = () => (playing ? pause() : start());
  button("prev").onclick = () => jump(index - 1);
  button("next").onclick = () => jump(index + 1);
  seek.oninput = () => jump(+seek.value);
  host.onkeydown = (e) => {
    if (!ready || button("save").disabled || e.composedPath()[0] instanceof HTMLSelectElement) return;
    const control = e.composedPath()[0];
    if (control instanceof HTMLInputElement && control !== seek) return;
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      jump(index + (e.key === "ArrowRight" ? 1 : -1));
    }
  };
  const timeline = el("timeline");
  const scrub = (e: PointerEvent) => {
    const rect = timeline.getBoundingClientRect();
    const t = ((e.clientX - rect.left) / rect.width) * duration;
    const i = times.findIndex((v) => v > t);
    jump(i < 0 ? times.length - 1 : i - 1);
  };
  timeline.onpointerdown = (e) => {
    if (!ready || button("save").disabled) return;
    timeline.setPointerCapture(e.pointerId);
    scrub(e);
  };
  timeline.onpointermove = (e) => {
    if (timeline.hasPointerCapture(e.pointerId)) scrub(e);
  };
  button("markIn").onclick = () => {
    pause();
    if (index >= last) {
      note.textContent = "Escolha um início antes do fim.";
      return;
    }
    first = index;
    note.textContent = "";
    draw();
  };
  button("markOut").onclick = () => {
    pause();
    if (index <= first) {
      note.textContent = "Escolha um fim depois do início.";
      return;
    }
    last = index;
    note.textContent = "";
    draw();
  };
  button("reset").onclick = () => {
    first = 0;
    last = times.length - 1;
    field("zoom").value = "100";
    field("vertical").value = "100";
    layout();
    jump(0);
    note.textContent = "";
  };
  main.onloadedmetadata = layout;
  main.onerror = () => {
    note.textContent = "Vídeo indisponível. Feche e tente de novo.";
  };
  async function load() {
    const media = await import("mediabunny");
    const response = await fetch(sources.result, { signal: controller.signal });
    if (!response.ok) throw Error();
    const blob = await response.blob();
    if (disposed) return;
    main.src = URL.createObjectURL(blob);
    if (main.readyState < 1) {
      await new Promise<void>((resolve, reject) => {
        main.addEventListener("loadedmetadata", () => resolve(), { once: true, signal: controller.signal });
        main.addEventListener("error", reject, { once: true, signal: controller.signal });
        controller.signal.addEventListener("abort", reject, { once: true });
      });
    }
    if (disposed) return;
    input = new media.Input({ formats: media.ALL_FORMATS, source: new media.BlobSource(blob) });
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw Error();
    const packets = new media.EncodedPacketSink(track);
    for await (const p of packets.packets(undefined, undefined, { metadataOnly: true })) {
      if (p.timestamp >= 0) times.push(p.timestamp);
    }
    duration = await track.computeDuration();
    if (disposed) return;
    times = times.filter((t) => t < duration).sort((a, b) => a - b);
    if (!times.length) throw Error();
    last = times.length - 1;
    seek.max = String(last);
    ready = true;
    setButtons(false);
    setOther();
    layout();
    draw();
    const sink = new media.CanvasSink(track, { width: 96 });
    for (let i = 0; i < 12 && !disposed; i++) {
      const shot = await sink.getCanvas((duration * (i + 0.5)) / 12).catch(() => null);
      if (!shot || disposed) break;
      const thumb = document.createElement("canvas");
      thumb.width = shot.canvas.width;
      thumb.height = shot.canvas.height;
      thumb.getContext("2d")?.drawImage(shot.canvas, 0, 0);
      el("images").append(thumb);
    }
  }
  void load().catch(() => {
    if (!disposed && !ready) note.textContent = "Não foi possível ler o vídeo. Reabra o comparador.";
  });
  button("save").onclick = async () => {
    if (!input || !ready || conversion) return;
    pause();
    setButtons(true);
    note.textContent = "Preparando cópia…";
    try {
      const media = await import("mediabunny");
      const output = new media.Output({
        format: new media.Mp4OutputFormat({ fastStart: "in-memory" }),
        target: new media.BufferTarget(),
      });
      const width = main.videoWidth,
        height = main.videoHeight;
      const crop = cropBox(width, height, +field("zoom").value, +field("vertical").value);
      const length = end() - times[first];
      conversion = await media.Conversion.init({
        input,
        output,
        trim: { start: times[first], end: end() },
        video: {
          crop,
          width,
          height,
          fit: "fill",
          forceTranscode: true,
          codec: "avc",
          bitrate: media.QUALITY_HIGH,
          process: (s) => (s.timestamp >= length - 0.00001 ? null : s),
        },
      });
      if (disposed) {
        await conversion.cancel();
        return;
      }
      if (!conversion.isValid || conversion.discardedTracks.length) throw Error();
      conversion.onProgress = (p) => {
        note.textContent = "Exportando · " + Math.round(p * 100) + "%";
      };
      await conversion.execute();
      if (disposed) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([output.target.buffer!], { type: "video/mp4" }));
      a.download = "video-ajustado-canvas.mp4";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      note.textContent = "Cópia exportada. O vídeo do Canvas continua intacto.";
    } catch {
      note.textContent = "Falha na exportação. Tente no Chrome com suporte à codificação MP4.";
    } finally {
      conversion = undefined;
      if (!disposed) {
        setButtons(false);
        layout();
      }
    }
  };
  return () => {
    disposed = true;
    controller.abort();
    pause();
    observer.disconnect();
    host.onkeydown = null;
    void conversion?.cancel().catch(() => {});
    input?.dispose();
    if (main.src.startsWith("blob:")) URL.revokeObjectURL(main.src);
    for (const v of [main, other]) {
      v.removeAttribute("src");
      v.load();
    }
    root.replaceChildren();
  };
}
