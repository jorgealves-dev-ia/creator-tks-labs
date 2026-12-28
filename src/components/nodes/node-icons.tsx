/**
 * The glyph of each kind of block, in one place.
 *
 * A canvas where every card looks the same until you read it is a canvas you
 * navigate by reading. The icon is what lets someone find the generating block
 * among six cards at low zoom, before any text is legible — which is also why
 * the same drawing has to appear on the card and in the Arsenal rail that puts
 * it there. Two copies of the same glyph is one copy too many.
 */

export type NodeKind =
  | "character"
  | "product"
  | "generator"
  | "video-generator"
  | "clip-generator"
  | "storyboard"
  | "machine"
  | "result"
  | "input-image"
  | "input-product"
  | "input-pose"
  | "input-scene"
  | "input-motion"
  | "input-prompt"
  | "input-sheet";

export function NodeIcon({ kind, className }: { kind: NodeKind; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      {PATHS[kind]}
    </svg>
  );
}

const STROKE = {
  stroke: "currentColor",
  strokeWidth: 1.3,
  fill: "none",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const PATHS: Record<NodeKind, React.ReactNode> = {
  character: (
    <>
      <circle cx="8" cy="5.5" r="2.75" {...STROKE} />
      <path d="M2.75 14c0-2.9 2.35-5.25 5.25-5.25S13.25 11.1 13.25 14" {...STROKE} />
    </>
  ),

  // A box in three-quarter view: the only one of the four that is an object
  // rather than a picture of one, which is exactly what a product is here.
  product: (
    <>
      <path d="M8 1.75l5.75 2.9v6.7L8 14.25 2.25 11.35v-6.7L8 1.75z" {...STROKE} />
      <path d="M2.25 4.65L8 7.55l5.75-2.9M8 7.55v6.7" {...STROKE} />
    </>
  ),

  generator: (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" {...STROKE} />
      <path d="M1.5 11l3.2-3.2 2.4 2.4 3-3 4.4 4.4" {...STROKE} />
      <circle cx="10.4" cy="6" r="1.1" fill="currentColor" />
    </>
  ),

  // A mesma moldura do gerador de imagem, com um play dentro em vez de uma
  // paisagem: o parentesco é a metade da mensagem — "isto também é um bloco que
  // produz" — e o triângulo é a outra, dita sem uma palavra.
  // A spark: «Criar um clipe», the video born from whatever the person brings.
  "clip-generator": <path fill="currentColor" d="M8 1.5c.6 3.6 2.9 5.9 6.5 6.5-3.6.6-5.9 2.9-6.5 6.5-.6-3.6-2.9-5.9-6.5-6.5C5.1 7.4 7.4 5.1 8 1.5z" />,
  "video-generator": (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" {...STROKE} />
      <path d="M6.6 5.9l4.2 2.1-4.2 2.1V5.9z" {...STROKE} />
    </>
  ),

  /**
   * A ficha de cena, desenhada: a moldura da família, dividida em painel e texto.
   *
   * É deliberadamente a **linha do trilho** vista de longe — um retângulo com a
   * parte da imagem à esquerda e as linhas do que se lê à direita —, e não uma
   * claquete. A claquete é o símbolo óbvio de roteiro e diria a coisa errada
   * aqui: ela promete vídeo, e este bloco não produz arquivo nenhum. Produz
   * **fichas**, que é justamente o que o desenho mostra.
   *
   * Mantém a moldura de 13×11 das outras três para o parentesco continuar
   * legível a baixo zoom: quem procura um bloco que produz procura um retângulo,
   * e o que separa os quatro é a marca de dentro.
   */
  storyboard: (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" {...STROKE} />
      <path d="M6.2 2.5v11" {...STROKE} />
      <path d="M8.2 6.1h4.1M8.2 9.9h4.1" {...STROKE} />
    </>
  ),

  /**
   * A Máquina: horizontal, com soquetes em cima e em baixo.
   *
   * Deliberadamente NÃO é a moldura da família de três (gerador, resultado,
   * input) e nem o trilho do Roteiro — ela não faz uma imagem nem guarda uma
   * ficha, ela **rege**. O que a identifica a baixo zoom é a silhueta deitada
   * com os pinos: é a única coisa no canvas com essa forma, e é a forma do
   * esboço que o Jorge trouxe.
   */
  machine: (
    <>
      <rect x="1" y="5" width="14" height="6" rx="3" {...STROKE} />
      <path d="M4.5 5V3M8 5V3M11.5 5V3" {...STROKE} />
      <path d="M4.5 11v2M8 11v2M11.5 11v2" {...STROKE} />
    </>
  ),

  // The same frame as the generator, with a tick instead of a picture being
  // drawn: the pair reads as "makes an image" and "is a finished image".
  result: (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" {...STROKE} />
      <path d="M5 8.2l2.1 2.1L11 6.4" {...STROKE} strokeWidth={1.5} />
    </>
  ),

  // The picture frame again, with an arrow going into it. The family of three
  // frames is deliberate: a generating block, a finished image and an image
  // being handed in are all the same rectangle, and what separates them is the
  // one mark inside. Reading the canvas at low zoom is reading those marks.
  "input-image": (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" {...STROKE} />
      <path d="M8 10.4V4.6M5.6 7l2.4-2.4L10.4 7" {...STROKE} />
    </>
  ),

  // A camera, because what this input hands over is a point of view and not a
  // person — the one thing the chip and the angle list cannot carry.
  "input-pose": (
    <>
      <path d="M2 5.4h2.6l1-1.6h4.8l1 1.6H14v7.2H2V5.4z" {...STROKE} />
      <circle cx="8" cy="9" r="2.3" {...STROKE} />
    </>
  ),

  // A horizon with its sun: the place, and nobody in it.
  "input-scene": (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" {...STROKE} />
      <path d="M2 11l3.6-3.6 2.6 2.6 2-2L14 11.6" {...STROKE} />
      <circle cx="10.9" cy="5.7" r="1.1" {...STROKE} />
    </>
  ),

  // Lines of text: the one input that hands over words.
  "input-motion": <path d="M1 5h4M2 8h3M1 11h4M7 2.5l8 5.5-8 5.5z" {...STROKE}/>,
  "input-prompt": (
    <>
      <rect x="1.8" y="2.5" width="12.4" height="11" rx="1.6" {...STROKE} />
      <path d="M4.6 5.9h6.8M4.6 8h6.8M4.6 10.1h4" {...STROKE} />
    </>
  ),

  // The grid of the complete sheet, which is exactly what it is: several views
  // of one person, in one image.
  "input-sheet": (
    <>
      <rect x="1.8" y="2.5" width="12.4" height="11" rx="1.6" {...STROKE} />
      <path d="M8 2.5v11M1.8 8h12.4" {...STROKE} />
    </>
  ),

  // The same box the product card always wore. It keeps the glyph rather than
  // joining the frames, because what it hands over is not a picture — it is an
  // object that several pictures happen to describe.
  "input-product": (
    <>
      <path d="M8 2.4l4.9 2.5v5.7L8 13.1 3.1 10.6V4.9L8 2.4z" {...STROKE} />
      <path d="M3.1 4.9L8 7.4l4.9-2.5M8 7.4v5.7" {...STROKE} />
    </>
  ),
};
