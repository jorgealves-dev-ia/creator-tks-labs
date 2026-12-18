/**
 * O zoom com que o canvas se apresenta — ao abrir um fluxo, ao recarregar a
 * página e no botão de enquadrar (T1h, 17/12/2026).
 *
 * Até aqui o canvas reabria no último zoom que alguém deixou, um fluxo novo
 * nascia em 100% e o botão de enquadrar ia até 200%: um bloco de 700 px de
 * altura não cabia na tela, e o dono precisava afastar à mão toda vez. Agora há
 * um teto — o zoom em que um bloco inteiro cabe com folga numa tela comum — e
 * um piso, abaixo do qual o texto dos blocos deixa de ser lido.
 *
 * Função pura: quem mede a tela e os nodes é o componente.
 */

/** O teto do enquadramento: nada se apresenta mais perto do que isto. */
export const COMFORT_ZOOM = 0.6;

/** O piso da leitura: mais longe que isto, o fluxo vira miniatura. */
export const READABLE_ZOOM = 0.35;

/** A folga em volta do que é enquadrado — a barra de abas e o trilho ficam por cima. */
export const VIEW_PADDING = "80px";

export type SavedView = { x: number; y: number; zoom: number };

export type Opening =
  /** Fluxo vazio: zoom confortável, para o primeiro bloco nascer inteiro na tela. */
  | { kind: "empty"; zoom: number }
  /** Tudo cabe de forma legível: o fluxo inteiro, sem passar do teto. */
  | { kind: "fit"; zoom: number }
  /** Fluxo grande demais para caber: onde a pessoa estava, num zoom que se lê. */
  | { kind: "where_left"; zoom: number }
  /** Fluxo grande e nunca salvo: o meio dele, no piso da leitura. */
  | { kind: "middle"; zoom: number };

/**
 * Como o canvas se apresenta.
 *
 * `fitZoom` é o zoom que mostraria TODOS os blocos, sem teto nem piso.
 */
export function chooseOpening(input: {
  nodeCount: number;
  fitZoom: number;
  saved: SavedView | null;
}): Opening {
  if (input.nodeCount === 0) return { kind: "empty", zoom: COMFORT_ZOOM };

  if (input.fitZoom >= READABLE_ZOOM) {
    return { kind: "fit", zoom: Math.min(input.fitZoom, COMFORT_ZOOM) };
  }

  if (input.saved) {
    return {
      kind: "where_left",
      zoom: Math.min(Math.max(input.saved.zoom, READABLE_ZOOM), COMFORT_ZOOM),
    };
  }

  return { kind: "middle", zoom: READABLE_ZOOM };
}

/**
 * Troca o zoom de uma vista sem tirar do lugar o que estava no meio da tela.
 */
export function rezoomAroundCenter(
  saved: SavedView,
  zoom: number,
  pane: { width: number; height: number },
): SavedView {
  const centerX = (pane.width / 2 - saved.x) / saved.zoom;
  const centerY = (pane.height / 2 - saved.y) / saved.zoom;

  return { x: pane.width / 2 - centerX * zoom, y: pane.height / 2 - centerY * zoom, zoom };
}
