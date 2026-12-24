import "server-only";

import { openImage } from "@/lib/assets/open-image";
import type { ImagePayload } from "@/lib/providers/types";
import { cropSize, sameRatio } from "@/lib/video/framing";

/**
 * Recorta a imagem de partida para a proporção pedida (T1g, 17/12/2026) — para
 * os modelos que seguem a imagem e não têm campo de proporção.
 *
 * O recorte procura **onde está o assunto** (`attention`, do sharp: pele, luz e
 * saturação), e não o centro: numa foto de pé virada para 16:9, o centro seria
 * a barriga. Nada é esticado e nada é preenchido — barra preta o modelo anima.
 *
 * Devolve `cropped: false` e a imagem intacta quando ela já está na proporção.
 * **Uma falha é uma falha:** quem chama recusa o pedido antes de um Spark estar
 * em risco, em vez de mandar a imagem inteira e entregar outra proporção.
 */
export async function reframeToRatio(
  image: ImagePayload,
  ratio: string,
): Promise<{ image: ImagePayload; cropped: boolean; from: string; to: string } | null> {
  try {
    const upright = await openImage(Buffer.from(image.base64, "base64")).rotate().toBuffer();
    const meta = await openImage(upright).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    const from = `${width}x${height}`;

    if (sameRatio(width, height, ratio)) return { image, cropped: false, from, to: from };

    const size = cropSize(width, height, ratio);

    if (!size) return null;

    const bytes = await openImage(upright)
      .resize({ width: size.width, height: size.height, fit: "cover", position: "attention" })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 95 })
      .toBuffer();

    return {
      image: { mimeType: "image/jpeg", base64: bytes.toString("base64") },
      cropped: true,
      from,
      to: `${size.width}x${size.height}`,
    };
  } catch {
    return null;
  }
}
