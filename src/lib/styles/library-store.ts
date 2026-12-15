import { create } from "zustand";

/**
 * Quem abriu a biblioteca de estilos, e portanto o que o «Usar» faz (E4).
 *
 * De um bloco: marca o estilo nele. Do menu: põe o fluxo pronto no canvas. Uma
 * janela só, montada uma vez acima do canvas — um modal dentro de um node do
 * React Flow viveria dentro de um `transform` e escalaria com o zoom.
 */
export type StyleLibraryTarget = { mode: "block"; nodeId: string } | { mode: "flow" };

type StyleLibraryState = {
  target: StyleLibraryTarget | null;
  open: (target: StyleLibraryTarget) => void;
  close: () => void;
};

export const useStyleLibrary = create<StyleLibraryState>((set) => ({
  target: null,
  open: (target) => set({ target }),
  close: () => set({ target: null }),
}));
