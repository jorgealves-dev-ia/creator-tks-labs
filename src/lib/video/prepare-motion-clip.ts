import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { clipPath, inspectMotion, motionSeconds } from "./motion-control-model";

export async function prepareMotion(file: File, start: number, seconds: number, progress: (v: number) => void) {
  motionSeconds.parse(seconds);
  const { Input, ALL_FORMATS, BlobSource, Output, Mp4OutputFormat, BufferTarget, Conversion } =
    await import("mediabunny");
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !Number.isFinite(start) || start < 0 || start + seconds > (await track.computeDuration()) + 0.04)
      throw Error("Escolha um trecho válido de 4 a 30 s.");
    const width = await track.getDisplayWidth(),
      height = await track.getDisplayHeight();
    if (Math.min(width, height) < 340) throw Error("O vídeo precisa de pelo menos 340 px em cada lado.");
    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: "in-memory" }),
      target: new BufferTarget(),
    });
    const conversion = await Conversion.init({
      input,
      output,
      trim: { start, end: start + seconds },
      audio: { discard: true },
      video: {
        codec: "avc",
        forceTranscode: true,
        frameRate: 30,
        bitrate: 5_000_000,
        // A última amostra do arquivo pode atravessar o corte. Nunca faturar esse quadro extra.
        process: (sample) => (sample.timestamp >= seconds - 0.0001 ? null : sample),
        width: Math.round(Math.min(width, 1920, (1920 * width) / height) / 2) * 2,
      },
    });
    if (!conversion.isValid) throw Error("Este navegador não consegue converter o vídeo em MP4. Tente no Chrome.");
    conversion.onProgress = progress;
    await conversion.execute();
    const blob = new Blob([output.target.buffer!], { type: "video/mp4" });
    if (!(await inspectMotion(blob, seconds)))
      throw Error("Confira duração, dimensões e limite de 50 MB do trecho.");
    const client = createSupabaseBrowserClient();
    const uid = (await client.auth.getClaims()).data?.claims.sub;
    if (!uid) throw Error("Entre novamente para enviar o trecho.");
    const clipId = crypto.randomUUID();
    const { error } = await client.storage
      .from("assets")
      .upload(clipPath(uid, clipId), blob, { contentType: "video/mp4" });
    if (error) throw Error("Falha ao enviar o trecho. Confira a conexão e tente novamente.");
    return clipId;
  } finally {
    input.dispose();
  }
}
