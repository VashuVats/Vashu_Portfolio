"use client";

import { CVESection, HallOfFame, PageShell } from "../lib/shared";

export default function DisclosurePage() {
  return (
    <PageShell>
      <CVESection />
      <HallOfFame />
    </PageShell>
  );
}
