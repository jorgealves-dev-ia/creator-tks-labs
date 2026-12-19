/** Optional video action. Missing on older canvases and in the normal style flow. */
export const FITTING_ACTIONS = ["auto", "lado", "costas", "ajuste", "giro"] as const;
export type FittingAction = (typeof FITTING_ACTIONS)[number];

export function readFittingAction(value: unknown): FittingAction | null {
  return FITTING_ACTIONS.find(key => key === value) ?? null;
}

export function fittingMotionIssue(action: FittingAction | null, usesBack: boolean) {
  return (action === "costas" || action === "giro") && !usesBack ? "needsBack" : null;
}

export function motionPreview(action: FittingAction, hasText: boolean) {
  return action === "auto" && hasText ? "texto" : action;
}
