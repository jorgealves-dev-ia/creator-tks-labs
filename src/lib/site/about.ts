import type { LegalDocument } from "@/lib/site/legal";
import { SITE_OPERATOR } from "@/lib/site/operator";

const { legalName, cnpj, contactEmail } = SITE_OPERATOR;

/**
 * A página «Sobre» (16/12/2026). Nasceu da checagem automática do TikTok Shop
 * Partner Center, que pede a razão social registrada «na página principal ou
 * na página Sobre» do site — e não a achou no rodapé. Aqui ela vem na primeira
 * frase.
 */
export const ABOUT: LegalDocument = {
  title: "Sobre o Creator TKS Labs",
  intro: `O Creator TKS Labs é um produto de ${legalName ?? "—"}, inscrita no CNPJ ${cnpj ?? "—"}, empresa brasileira aberta em 4 de novembro de 2022.`,
  sections: [
    {
      title: "O que é",
      paragraphs: [
        "Um estúdio de criação de imagens e vídeos com inteligência artificial para vendedores e afiliados do TikTok Shop. A pessoa liga a personagem, o produto e o cenário num canvas, aprova o resultado e publica no próprio perfil.",
        "O serviço está em fase de testes, com acesso por convite.",
      ],
    },
    {
      title: "Quem somos",
      paragraphs: [
        `Razão social: ${legalName ?? "—"}. CNPJ: ${cnpj ?? "—"}. Nome de trabalho: Jorge Alves DevIA, que desenvolve sites, sistemas web e automações com inteligência artificial.`,
        contactEmail ? `Contato: ${contactEmail}.` : "Contato: em atualização.",
      ],
    },
    {
      title: "About (English)",
      paragraphs: [
        `Creator TKS Labs is a product of ${legalName ?? "—"} (Brazilian company, CNPJ ${cnpj ?? "—"}, registered on 4 November 2022), operating as Jorge Alves DevIA. It is an AI image and video studio for TikTok Shop sellers and affiliates.`,
      ],
    },
  ],
};
