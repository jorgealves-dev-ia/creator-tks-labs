import { z } from "zod";

export function selfieDirection(text: string) {
  const direction =
    "Keep the same phone in the same hand throughout the mirror selfie. Keep the eyes naturally focused on its screen, without looking away. Preserve any occlusion of the face by the phone.";
  return [text, direction].filter(Boolean).join(" ");
}

export const categories = [
  "Provador",
  "Moda",
  "Selfie",
  "UGC",
  "TikTok Shop",
  "Fitness",
  "Lifestyle",
  "Dança",
  "Unboxing",
  "POV",
  "No Face",
] as const;
export const motionSeconds = z.number().int().min(4).max(30);
export const clipSchema = z.object({
  clipId: z.uuid(),
  seconds: motionSeconds,
  name: z.string().trim().min(1).max(80),
  category: z.enum(categories),
  angle: z.string().max(100),
  hook: z.string().max(240),
  sequence: z.string().max(1200),
});
export const savedSchema = clipSchema.extend({ id: z.uuid(), favorite: z.boolean() });
export type MotionClip = z.infer<typeof clipSchema>;
export type SavedMotion = z.infer<typeof savedSchema>;
export const clipPath = (uid: string, id: string) => uid + "/movimentos/" + z.uuid().parse(id) + ".mp4";
export const maxClipBytes = 50 * 1024 * 1024;

export async function inspectMotion(blob: Blob, seconds: number) {
  if (!motionSeconds.safeParse(seconds).success || blob.size > maxClipBytes) return false;
  const { Input, MP4, BlobSource } = await import("mediabunny");
  const input = new Input({ formats: [MP4], source: new BlobSource(blob) });
  try {
    const tracks = await input.getTracks();
    const video = await input.getPrimaryVideoTrack();
    if (!video || tracks.length !== 1 || (await video.getCodec()) !== "avc") return false;
    const duration = await video.computeDuration();
    // Some routes bill by frame. Every clip we cut has 30 per second, and the
    // catalogue price assumes it: a denser file would cost more than it says.
    if ((await video.computePacketStats()).averagePacketRate > 30.5) return false;
    return (
      (await video.getDisplayWidth()) >= 340 &&
      (await video.getDisplayHeight()) >= 340 &&
      Math.abs(await video.getFirstTimestamp()) < 0.001 &&
      duration <= seconds + 0.0001 &&
      duration >= seconds - 0.05
    );
  } finally {
    input.dispose();
  }
}
