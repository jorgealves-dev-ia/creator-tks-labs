import Link from "next/link";

import { BrandIcon, BrandLogo } from "@/components/brand/brand";

import { t } from "@/lib/i18n/pt-BR";
import { SITE_OPERATOR } from "@/lib/site/operator";

import "./site.css";

/**
 * As páginas que qualquer pessoa abre sem entrar: a inicial, os Termos e a
 * Privacidade (16/12/2026).
 *
 * Existem porque o TikTok exige, para ligar contas e publicar, um site público
 * de verdade — «não pode ser página de entrada nem de login» — com os links de
 * Termos e Privacidade **à vista, sem abrir menu**. Por isso eles moram no
 * cabeçalho e no rodapé, nunca num menu recolhido.
 */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  const copy = t.site;

  return (
    <div className="site-root">
      <header className="site-header">
        <Link href="/inicio" className="site-brand">
          <BrandIcon size={34} className="site-brand-mark" />
          <span>{t.app.name}</span>
        </Link>
        <nav className="site-nav" aria-label={copy.navLabel}>
          <Link href="/inicio#como-funciona">{copy.nav.howItWorks}</Link>
          <Link href="/termos">{copy.nav.terms}</Link>
          <Link href="/privacidade">{copy.nav.privacy}</Link>
          <Link href="/login" className="site-nav-cta">
            {copy.nav.signIn}
          </Link>
        </nav>
      </header>

      <main className="site-main">{children}</main>

      <footer className="site-footer">
        <div className="site-footer-brand">
          <BrandLogo width={168} />
          <p className="site-footer-tag">{copy.footer.tagline}</p>
          {/* A razão social no rodapé de toda página pública: o verificador do
              TikTok Shop procura o nome registrado da empresa na página do
              site, «no rodapé ou no Sobre» (16/12/2026). */}
          {SITE_OPERATOR.legalName && SITE_OPERATOR.cnpj ? (
            <p className="site-footer-legal">
              {copy.footer.operatedBy} {SITE_OPERATOR.legalName} · CNPJ {SITE_OPERATOR.cnpj}
            </p>
          ) : null}
        </div>
        <nav className="site-footer-links" aria-label={copy.footer.linksLabel}>
          <Link href="/termos">{copy.nav.terms}</Link>
          <Link href="/privacidade">{copy.nav.privacy}</Link>
          <Link href="/seguranca">{copy.nav.security}</Link>
          <Link href="/login">{copy.nav.signIn}</Link>
        </nav>
      </footer>
    </div>
  );
}
