import Image from "next/image";

import { t } from "@/lib/i18n/pt-BR";

/**
 * A marca oficial do Creator TKS Labs (16/12/2026, desenhada pelo dono).
 *
 * Duas peças, recortadas dos arquivos originais em `public/brand/`:
 * - o **ícone** — o play com o «TKS» e as portas coloridas — onde o espaço é
 *   pouco: cabeçalhos, a aba do navegador, o botão de voltar do canvas;
 * - o **logotipo com o nome**, onde a marca tem lugar para respirar: o rodapé
 *   do site e a tela de entrada.
 *
 * O fundo das duas é o mesmo escuro do canvas, então elas assentam na tela sem
 * moldura. O ícone leva só o canto arredondado.
 */
export function BrandIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/tks-icone.png"
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={`shrink-0 rounded-[22%] ${className}`}
    />
  );
}

/** O logotipo com o nome. A proporção do recorte é 700 × 276. */
export function BrandLogo({ width = 180, className = "" }: { width?: number; className?: string }) {
  return (
    <Image
      src="/brand/tks-logo.webp"
      alt={t.app.name}
      width={width}
      height={Math.round((width * 276) / 700)}
      className={className}
    />
  );
}
