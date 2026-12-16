/**
 * Quem opera o Creator TKS Labs — a frase que os Termos e a Política de
 * Privacidade citam, e que o TikTok pede para ver no site público.
 *
 * Os campos nascem nulos de propósito (16/12/2026): a empresa é um MEI, e os
 * dados (razão social como está no CCMEI, CNPJ e o e-mail de contato) são do
 * dono — ninguém os inventa nem os copia de outro lugar. Enquanto faltarem, as
 * páginas dizem que estão em atualização, em vez de mostrar um colchete.
 */
export type SiteOperator = {
  legalName: string | null;
  cnpj: string | null;
  contactEmail: string | null;
};

export const SITE_OPERATOR: SiteOperator = {
  legalName: null,
  cnpj: null,
  contactEmail: null,
};

/** A data em que os textos legais mudaram por último, como aparece na página. */
export const LEGAL_UPDATED_AT = "16 de dezembro de 2026";
