"use client";

import { AppFrame } from "@/components/AppFrame";
import { BareHeader } from "@/components/Shell";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <AppFrame>
      <BareHeader />
      <main id="main" className="wrap flex-1 space-y-4 py-16">
        <h1>Something went wrong</h1>
        <p>Please try again. If it keeps happening, tell the front desk.</p>
        <button className="btn" onClick={() => retry()}>Try again</button>
      </main>
    </AppFrame>
  );
}
