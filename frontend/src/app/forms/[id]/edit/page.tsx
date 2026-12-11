"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { BuilderShell } from "@/features/builder/BuilderShell";

function EditFormInner() {
  const { id } = useParams<{ id: string }>();
  return <BuilderShell formId={id} />;
}

export default function EditFormPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[var(--bg-canvas)]">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--ink-muted)]" />
        </div>
      }
    >
      <EditFormInner />
    </Suspense>
  );
}
