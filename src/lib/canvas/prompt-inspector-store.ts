import { create } from "zustand";

/**
 * Which generation, if any, is having its prompt read.
 *
 * Lives outside the node for the same reason the reference picker does: React
 * Flow puts nodes inside a CSS transform, and a modal opened from inside one
 * would be positioned against the canvas and scaled with the zoom.
 */

type PromptInspectorState = {
  /**
   * Whether this account may read compiled requests at all — the platform's owner
   * only (15/12/2026). Seeded by the studio from the server's answer, and false
   * until then. It draws the button; what refuses the reading is `loadGeneration`.
   */
  allowed: boolean;
  setAllowed: (allowed: boolean) => void;
  generationId: string | null;
  open: (generationId: string) => void;
  close: () => void;
};

export const usePromptInspector = create<PromptInspectorState>((set) => ({
  allowed: false,
  setAllowed: (allowed) => set({ allowed }),
  generationId: null,
  open: (generationId) => set({ generationId }),
  close: () => set({ generationId: null }),
}));
