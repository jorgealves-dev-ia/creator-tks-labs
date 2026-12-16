import { t } from "@/lib/i18n/pt-BR";
import type { LegalDocument } from "@/lib/site/legal";
import { LEGAL_UPDATED_AT, SITE_OPERATOR } from "@/lib/site/operator";

/** A página de um documento legal — Termos ou Privacidade. */
export function LegalPage({ document }: { document: LegalDocument }) {
  const copy = t.site.legal;
  const { legalName, cnpj, contactEmail } = SITE_OPERATOR;
  const operatorKnown = legalName !== null && cnpj !== null;

  return (
    <article className="legal">
      <p className="legal-updated">
        {copy.updated} {LEGAL_UPDATED_AT}
      </p>
      <h1>{document.title}</h1>
      <p className="legal-intro">{document.intro}</p>

      {document.sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}

      <section className="legal-operator">
        {operatorKnown ? (
          <p>
            {copy.operator} {legalName}, CNPJ {cnpj}.
            {contactEmail ? (
              <>
                {" "}
                {copy.contact} <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
              </>
            ) : null}
          </p>
        ) : (
          <p>{copy.operatorPending}</p>
        )}
      </section>
    </article>
  );
}
