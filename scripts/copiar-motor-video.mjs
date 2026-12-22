import { copyFileSync } from "node:fs";
for (const ext of ["js", "wasm"]) {
  copyFileSync("node_modules/@ffmpeg/core/dist/umd/ffmpeg-core." + ext, "public/inicio/motor-video-local." + ext);
}
