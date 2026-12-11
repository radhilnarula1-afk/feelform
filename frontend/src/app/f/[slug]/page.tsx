"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { ApiError, apiFetch } from "@/shared/lib/api";
import type { PublicForm } from "@/shared/types/api";
import { FormRunner } from "@/features/respondent/FormRunner";

function PublicFormInner() {
  const { slug } = useParams<{ slug: string }>();
  const [form, setForm] = useState<PublicForm | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    apiFetch<PublicForm>(`/public/forms/${slug}`)
      .then((data) => {
        if (!cancelled) setForm(data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError("Unable to load this form right now.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (notFound) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--resp-bg)] px-6 text-center text-[var(--resp-ink)]">
        <h1 className="text-2xl font-semibold">This form isn&apos;t available</h1>
        <p className="mt-2 max-w-md text-sm text-[var(--resp-muted)]">
          It may have been unpublished, deleted, or the link might be incorrect.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-md bg-white px-4 py-2 text-sm font-medium text-[#191919] hover:bg-white/90"
        >
          Go to Feelform
        </Link>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--resp-bg)] px-6 text-center text-[var(--resp-ink)]">
        <p className="text-base text-rose-300">{error}</p>
      </main>
    );
  }

  if (!form) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--resp-bg)] text-[var(--resp-ink)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--resp-muted)]" />
      </main>
    );
  }

  return <FormRunner form={form} mode="live" />;
}

export default function PublicFormPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[var(--resp-bg)] text-[var(--resp-ink)]">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--resp-muted)]" />
        </main>
      }
    >
      <PublicFormInner />
    </Suspense>
  );
}
