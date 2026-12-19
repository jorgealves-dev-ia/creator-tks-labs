import "server-only";
import { motionPreview, fittingMotionIssue, type FittingAction } from "@/lib/styles/fitting-motion";
import { secondViewSentence, VIDEO_PROMPT_LIMIT } from "@/lib/styles/compose-video";

const beats: Record<ReturnType<typeof motionPreview>, string> = {
  auto: "Shift weight gently to one side to show the drape, then settle back into the original stance.",
  texto: "Follow the movement direction below at a natural pace.",
  lado: "Take small pivot steps through a quarter turn. Hold a side profile at the end.",
  costas: "Turn in place through a side profile with small steps, ending in a steady rear view after one half turn.",
  ajuste: "Use one free hand to lightly straighten a visible edge of the garment, release it and resume the initial pose.",
  giro: "Turn once in place with small steps, passing through profile, rear view, opposite profile and back to the starting front view. Settle before the end.",
};

export function composeFittingMotion(action: FittingAction, seconds: number, extraEn: string, secondView: string | null) {
  if (fittingMotionIssue(action, !!secondView)) return { ok: false, reason: "invalid" } as const;
  const extra = extraEn.trim();
  const beat = motionPreview(action, !!extra);
  const text = [
    `One continuous ${seconds}-second shot. Begin exactly as in the starting frame.`,
    beats[beat],
    "Keep the same person, clothes, setting, lighting and framing. Use natural foot contact and fabric motion. If a phone is present keep it in the same hand, allowing natural occlusion. No dialogue or cuts.",
    secondView ? secondViewSentence(secondView).replace(/[.!?]*$/, ".") : "",
    extra,
  ].filter(Boolean).join(" ");
  if (text.length > VIDEO_PROMPT_LIMIT) return { ok: false, reason: "prompt_too_long" } as const;
  return { ok: true, text, audit: { versao: "provador-video-1", acao: action, gesto: beat } } as const;
}
