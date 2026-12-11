"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ResultsView } from "@/features/results/ResultsView";

function FormResultsInner() {
  const { id } = useParams<{ id: string }>();
  return <ResultsView formId={id} />;
}

export default function FormResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[var(--bg-canvas)]">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--ink-muted)]" />
        </div>
      }
    >
      <FormResultsInner />
    </Suspense>
  );
}
