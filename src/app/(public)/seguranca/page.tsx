import type { Metadata } from "next";

import { LegalPage } from "@/components/site/legal-page";
import { SECURITY } from "@/lib/site/legal";

export const metadata: Metadata = { title: SECURITY.title };

export default function SecurityPage() {
  return <LegalPage document={SECURITY} />;
}
