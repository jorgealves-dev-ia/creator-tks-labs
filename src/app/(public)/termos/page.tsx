import type { Metadata } from "next";

import { LegalPage } from "@/components/site/legal-page";
import { TERMS } from "@/lib/site/legal";

export const metadata: Metadata = { title: TERMS.title };

export default function TermsPage() {
  return <LegalPage document={TERMS} />;
}
