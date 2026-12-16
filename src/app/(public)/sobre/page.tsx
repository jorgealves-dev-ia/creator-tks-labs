import type { Metadata } from "next";

import { LegalPage } from "@/components/site/legal-page";
import { ABOUT } from "@/lib/site/about";

export const metadata: Metadata = { title: ABOUT.title };

export default function AboutPage() {
  return <LegalPage document={ABOUT} />;
}
