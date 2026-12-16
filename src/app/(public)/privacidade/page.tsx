import type { Metadata } from "next";

import { LegalPage } from "@/components/site/legal-page";
import { PRIVACY } from "@/lib/site/legal";

export const metadata: Metadata = { title: PRIVACY.title };

export default function PrivacyPage() {
  return <LegalPage document={PRIVACY} />;
}
