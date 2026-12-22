"use client";

import { useEffect, useRef, useState } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { NodeHeader } from "./node-header";
import { useCanvasStore } from "@/lib/canvas/store";
import { categories, clipSchema, type MotionClip } from "@/lib/video/motion-control-model";
import { prepareMotion } from "@/lib/video/prepare-motion-clip";
import { storeMotion } from "@/lib/video/motion-library-actions";
import { MotionLibrary, MotionPreview } from "@/components/styles/motion-library-dialog";

const field = "w-full rounded-md border border-line bg-surface p-2 text-xs text-ink";
const btn = "flex-1 rounded-md border border-line px-2 py-2 text-xs hover:border-accent disabled:opacity-50";

export function InputMotionNode({ id, data, selected }: NodeProps) {
  const [file, setFile] = useState<File>();
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [seconds, setSeconds] = useState(4);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [format, setFormat] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const worker = useRef<Worker | null>(null);
  const triedConversion = useRef(false);
  useEffect(() => () => worker.current?.terminate(), []);
  function recoverVideo(v: HTMLVideoElement) {
    if (!file || v !== video.current || worker.current) return;
    v.pause();
    setPlaying(false);
    setDuration(0);
    setFormat("");
    if (triedConversion.current) {
      setNote("A imagem continua ilegível após a conversão. Tente outro arquivo MP4 H.264.");
      return;
    }
    triedConversion.current = true;
    if (file.size > 256 * 1024 * 1024) {
      setNote("A conversão local aceita arquivos de até 256 MB. Escolha uma versão menor.");
      return;
    }
    setNote("Preparando a imagem no navegador… Sem custo em Sparks.");
    function fail() {
      worker.current?.terminate();
      worker.current = null;
      setNote("Não foi possível converter a imagem. Confira se o arquivo tem vídeo ou tente MP4 H.264.");
    }
    try {
      const job = new Worker("/inicio/converter-video-local.js");
      worker.current = job;
      job.onerror = fail;
      job.onmessage = ({ data }) => {
        if (worker.current !== job) return;
        if (data.error) return fail();
        if (data.progress) {
          setNote("Convertendo neste navegador · " + Math.floor(data.progress * 100) + "%");
          return;
        }
        const converted = new File([data.bytes], file.name.replace(/\.[^.]+$/, "") + ".mp4", {
          type: "video/mp4",
        });
        worker.current = null;
        job.terminate();
        setNote("Abrindo a prévia…");
        setFile(converted);
        setUrl(URL.createObjectURL(converted));
      };
      job.postMessage(file);
    } catch {
      fail();
    }
  }
  // Draw decoded frames inside the transformed React Flow node. A native
  // video overlay can show only controls on some GPU/zoom combinations.
  function paint(v: HTMLVideoElement) {
    const canvas = preview.current;
    if (!canvas || !v.videoWidth || !v.videoHeight || v.readyState < 2) return;
    const width = Math.min(640, v.videoWidth);
    const height = Math.round((width * v.videoHeight) / v.videoWidth);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    canvas.getContext("2d")?.drawImage(v, 0, 0, width, height);
  }
  useEffect(() => {
    const v = video.current;
    if (!v || !playing) return;
    let frame = 0;
    function next() {
      if (!v) return;
      paint(v);
      frame = requestAnimationFrame(next);
    }
    next();
    return () => cancelAnimationFrame(frame);
  }, [playing, url]);

  const parsed = clipSchema.safeParse(data.motion);
  const clip = parsed.success ? parsed.data : null;
  const update = (motion: MotionClip) => useCanvasStore.getState().updateNodeData(id, { motion });
  const picker = useRef<HTMLInputElement>(null);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  async function apply() {
    if (!file || busy) return;
    setBusy(true);
    setNote("Preparando MP4 sem áudio…");
    try {
      const clipId = await prepareMotion(file, start, seconds, (p) =>
        setNote("Preparando " + Math.round(p * 100) + "%"),
      );
      update({
        clipId,
        seconds,
        name:
          file.name
            .replace(/\.[^.]+$/, "")
            .trim()
            .slice(0, 80) || "Movimento",
        category: "Provador",
        angle: "",
        hook: "",
        sequence: "",
      });
      setFile(undefined);
      setUrl("");
      setNote("Trecho pronto. Salve como modelo para usar em outros projetos.");
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Não foi possível preparar o trecho.");
    } finally {
      setBusy(false);
    }
  }
  async function save(item: MotionClip) {
    setBusy(true);
    const ok = await storeMotion({ ...item, id: crypto.randomUUID(), favorite: false }).catch(() => false);
    setNote(ok ? "Modelo salvo no Arsenal." : "Não foi possível salvar. Tente novamente.");
    setBusy(false);
  }
  return (
    <div
      className={
        "group/node w-80 rounded-xl border bg-surface-raised shadow-lg " +
        (selected ? "border-accent" : "border-line")
      }
    >
      <NodeHeader nodeId={id} kind="input-motion" title="Input de Movimento" removeHint="Remover movimento" />
      <fieldset disabled={busy} className="nodrag nowheel space-y-2 p-3 text-xs text-ink-muted">
        <input
          hidden
          ref={picker}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          onChange={(e) => {
            const next = e.target.files?.[0];
            e.target.value = "";
            if (next) {
              triedConversion.current = false;
              setPlaying(false);
              setFormat("");
              setDuration(0);
              setStart(0);
              setNote("Abrindo a prévia…");
              setUrl(URL.createObjectURL(next));
              setFile(next);
            }
          }}
        />
        {file ? (
          <>
            <video
              key={url}
              src={url || undefined}
              ref={video}
              muted
              preload="auto"
              playsInline
              className="pointer-events-none absolute size-px opacity-0"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onSeeked={(e) => paint(e.currentTarget)}
              onError={(e) => recoverVideo(e.currentTarget)}
              onLoadedData={(e) => {
                const v = e.currentTarget;
                const d = v.duration;
                if (!v.videoWidth || !v.videoHeight) {
                  recoverVideo(v);
                  return;
                }
                setNote("");
                paint(v);
                setFormat(
                  v.videoWidth +
                    " × " +
                    v.videoHeight +
                    " · " +
                    (v.videoHeight > v.videoWidth
                      ? "Vertical"
                      : v.videoHeight === v.videoWidth
                        ? "Quadrado"
                        : "Horizontal"),
                );
                if (!Number.isFinite(d) || d < 4) {
                  setNote("Escolha um vídeo de pelo menos 4 segundos.");
                  return;
                }
                setDuration(d);
                setSeconds(Math.min(30, Math.floor(d)));
              }}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (!v.paused && (v.currentTime >= start + seconds || v.currentTime < start))
                  v.currentTime = start;
              }}
              onEnded={(e) => {
                e.currentTarget.currentTime = start;
                void e.currentTarget.play();
              }}
            />
            <canvas
              ref={preview}
              aria-label="Prévia do trecho"
              hidden={!format}
              className="mx-auto h-auto max-h-[460px] w-auto max-w-full rounded-lg bg-black object-contain"
            />
            {format && <p className="text-center">{format}</p>}
            {duration > 0 && (
              <>
                <div>
                  <button
                    type="button"
                    className={btn + " mb-2 w-full"}
                    onClick={() => {
                      const v = video.current;
                      if (!v) return;
                      if (!v.paused) {
                        v.pause();
                        return;
                      }
                      if (v.currentTime < start || v.currentTime >= start + seconds) v.currentTime = start;
                      void v.play().catch(() => setNote("Não foi possível reproduzir o vídeo."));
                    }}
                  >
                    {playing ? "Pausar" : "▶ Ver trecho"} · {start.toFixed(1)} s → {(start + seconds).toFixed(1)} s
                  </button>
                </div>
                <p>Vídeo original · {duration.toFixed(1)} s. Reduza a duração para escolher outro início.</p>
                <label>
                  Começar em · {start.toFixed(1)} s
                  <input
                    className="w-full accent-violet-500"
                    type="range"
                    min={0}
                    disabled={duration === seconds}
                    max={duration - seconds}
                    step={0.1}
                    value={start}
                    onChange={(e) => {
                      const next = +e.target.value;
                      setStart(next);
                      if (video.current) video.current.currentTime = next;
                    }}
                  />
                </label>
                <label>
                  Usar {seconds} s · até {Math.min(30, Math.floor(duration))} s neste vídeo
                  <input
                    className="w-full accent-violet-500"
                    type="range"
                    min={4}
                    max={Math.min(30, Math.floor(duration))}
                    value={seconds}
                    onChange={(e) => {
                      const s = +e.target.value;
                      setSeconds(s);
                      const next = Math.min(start, duration - s);
                      setStart(next);
                      if (video.current) video.current.currentTime = next;
                    }}
                  />
                </label>
              </>
            )}
            <div className="flex gap-2">
              <button
                className={btn}
                onClick={() => {
                  worker.current?.terminate();
                  worker.current = null;
                  setPlaying(false);
                  setFile(undefined);
                  setUrl("");
                  setNote("");
                }}
              >
                Cancelar
              </button>
              {duration > 0 && (
                <button className={btn} onClick={apply}>
                  Usar trecho · {seconds} s
                </button>
              )}
            </div>
            <p>Use vídeos próprios ou autorizados. Só o trecho confirmado é enviado, sem áudio.</p>
            {clip && <p>O fio atual usa o trecho anterior até confirmar.</p>}
          </>
        ) : (
          <>
            {clip ? (
              <MotionPreview key={`preview-${clip.clipId}`} id={clip.clipId} />
            ) : (
              <button
                className="w-full rounded-lg border border-dashed border-line py-7 hover:border-accent"
                onClick={() => picker.current?.click()}
              >
                ＋ Escolher vídeo
                <br />
                MP4, MOV ou WebM · trecho de 4 a 30 s
              </button>
            )}
            <div className="flex gap-2">
              {clip && (
                <button className={btn} onClick={() => picker.current?.click()}>
                  Trocar vídeo
                </button>
              )}
              <button className={btn} onClick={() => setOpen(true)}>
                Biblioteca de movimentos
              </button>
            </div>
            {clip && <MotionDetails key={`details-${clip.clipId}`} clip={clip} update={update} save={save} />}
          </>
        )}
        {note && <p role="status">{note}</p>}
      </fieldset>
      {open && (
        <MotionLibrary
          close={() => setOpen(false)}
          choose={(item) => {
            update(item);
            setNote("");
          }}
        />
      )}
      <Handle
        type="source"
        position={Position.Right}
        title="Movimento para Gerar Vídeo"
        className="!size-2.5 !bg-accent"
      />
    </div>
  );
}

function MotionDetails({
  clip,
  update,
  save,
}: {
  clip: MotionClip;
  update: (c: MotionClip) => void;
  save: (c: MotionClip) => void;
}) {
  const [name, setName] = useState(clip.name);
  return (
    <>
      <input
        className={field}
        value={name}
        aria-label="Nome do modelo"
        maxLength={80}
        onChange={(e) => {
          setName(e.target.value);
          if (e.target.value.trim()) update({ ...clip, name: e.target.value });
        }}
      />
      <select
        className={field}
        aria-label="Categoria"
        value={clip.category}
        onChange={(e) => update({ ...clip, category: e.target.value as MotionClip["category"] })}
      >
        {categories.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      {["POV", "Unboxing", "No Face"].includes(clip.category) && (
        <p className="text-warning">
          Sem cabeça e tronco visíveis, o Kling pode perder o movimento. Use a ficha para orientar a cena.
        </p>
      )}
      <details>
        <summary className="cursor-pointer py-1">Ficha do modelo · {clip.seconds} s</summary>
        <div className="space-y-2 pt-2">
          <input
            className={field}
            aria-label="Ângulo"
            placeholder="Ângulo e plano"
            value={clip.angle}
            maxLength={100}
            onChange={(e) => update({ ...clip, angle: e.target.value })}
          />
          <textarea
            className={field}
            aria-label="Gancho"
            placeholder="Gancho de abertura"
            maxLength={240}
            value={clip.hook}
            onChange={(e) => update({ ...clip, hook: e.target.value })}
          />
          <textarea
            className={field}
            aria-label="Sequência"
            placeholder="Sequência · abrir, mostrar, experimentar…"
            maxLength={1200}
            value={clip.sequence}
            onChange={(e) => update({ ...clip, sequence: e.target.value })}
          />
          <p>Notas para reutilizar a cena. Só o vídeo orienta o movimento.</p>
        </div>
      </details>
      <button className={btn + " w-full bg-accent text-white"} disabled={!name.trim()} onClick={() => save(clip)}>
        Salvar como modelo · {clip.seconds} s
      </button>
    </>
  );
}
