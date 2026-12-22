/* global importScripts, createFFmpegCore */
// One isolated worker per file. Only the decoder assets are fetched.
importScripts("/inicio/motor-video-local.js");
self.onmessage = async ({ data: file }) => {
  try {
    const wasmURL = new URL("/inicio/motor-video-local.wasm", self.location.href).href;
    const engine = await createFFmpegCore({ mainScriptUrlOrBlob: "#" + btoa(JSON.stringify({ wasmURL })) });
    engine.setProgress(({ progress }) => {
      if (progress > 0 && progress <= 1) self.postMessage({ progress });
    });
    engine.FS.writeFile("input", new Uint8Array(await file.arrayBuffer()));
    const code = engine.exec(
      "-protocol_whitelist",
      "file",
      "-i",
      "input",
      "-map",
      "0:V:0",
      "-an",
      "-sn",
      "-dn",
      "-map_metadata",
      "-1",
      "-vf",
      "scale=w='min(1280,iw)':h='min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
      "-c:v",
      "libx264",
      "-preset",
      "ultrafast",
      "-crf",
      "20",
      "-pix_fmt",
      "yuv420p",
      "-threads",
      "1",
      "out.mp4",
    );
    if (code !== 0) throw Error();
    const bytes = engine.FS.readFile("out.mp4");
    self.postMessage({ bytes }, [bytes.buffer]);
  } catch {
    self.postMessage({ error: true });
  }
};
