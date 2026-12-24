/**
 * Quem opera o Creator TKS Labs — a frase que os Termos e a Política de
 * Privacidade citam, e que o TikTok pede para ver no site público.
 *
 * Os dados são do dono, mandados por ele em 16/12/2026: a empresa é um MEI, e a
 * razão social está **exatamente como no cartão do CNPJ** — é ela que o TikTok
 * confere. O e-mail de contato é o profissional dele, que recebe. Se um campo
 * voltar a ser nulo, as páginas dizem que está em atualização, em vez de
 * mostrar um colchete.
 */
export type SiteOperator = {
  legalName: string | null;
  cnpj: string | null;
  contactEmail: string | null;
};

export const SITE_OPERATOR: SiteOperator = {
  legalName: "48.515.172 JORGE ADRIANO FIGUEIREDO ALVES",
  cnpj: "48.515.172/0001-24",
  contactEmail: "contato@jorgealvesdevia.com.br",
};

/** A data em que os textos legais mudaram por último, como aparece na página. */
export const LEGAL_UPDATED_AT = "24 de dezembro de 2026";
