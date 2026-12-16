import type { Metadata } from "next";
import Link from "next/link";

import { BrandIcon } from "@/components/brand/brand";
import { CanvasDemo } from "@/components/site/canvas-demo";
import { t } from "@/lib/i18n/pt-BR";
import { SITE_OPERATOR } from "@/lib/site/operator";

export const metadata: Metadata = {
  title: { absolute: `${t.app.name} · ${t.site.hero.title}` },
  description: t.site.hero.lead,
};

/**
 * A página inicial pública. Quem chega sem estar logado em `/` vê esta página
 * (o proxy a serve no lugar, sem redirecionar); quem está logado continua indo
 * direto para os clientes.
 */
export default function SiteHomePage() {
  const copy = t.site;

  return (
    <>
      <section className="hero">
        <div aria-hidden className="hero-glow" />
        <p className="hero-eyebrow reveal">{copy.hero.eyebrow}</p>
        <h1 className="hero-title reveal" style={{ animationDelay: "80ms" }}>
          {copy.hero.title}
        </h1>
        <p className="hero-lead reveal" style={{ animationDelay: "160ms" }}>
          {copy.hero.lead}
        </p>
        <div className="hero-actions reveal" style={{ animationDelay: "240ms" }}>
          <Link href="/login" className="btn-primary">
            {copy.hero.primary}
          </Link>
          <Link href="#como-funciona" className="btn-ghost">
            {copy.hero.secondary}
          </Link>
        </div>
        {SITE_OPERATOR.legalName && SITE_OPERATOR.cnpj ? (
          <p className="hero-operator reveal" style={{ animationDelay: "300ms" }}>
            {copy.hero.operatedBy} {SITE_OPERATOR.legalName} · CNPJ {SITE_OPERATOR.cnpj}
          </p>
        ) : null}
        <div className="hero-demo reveal" style={{ animationDelay: "340ms" }}>
          <CanvasDemo />
        </div>
      </section>

      <section id="como-funciona" className="section">
        <h2 className="section-title">{copy.how.title}</h2>
        <p className="section-lead">{copy.how.lead}</p>
        <ol className="steps">
          {copy.how.steps.map((step, index) => (
            <li key={step.title} className="step">
              <span className="step-number">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <h2 className="section-title">{copy.features.title}</h2>
        <div className="features">
          {copy.features.items.map((item) => (
            <div key={item.title} className="feature">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section cta">
        <div className="cta-mark">
          <BrandIcon size={84} />
        </div>
        <h2>{copy.cta.title}</h2>
        <p>{copy.cta.text}</p>
        <Link href="/login" className="btn-primary">
          {copy.cta.button}
        </Link>
      </section>
    </>
  );
}
