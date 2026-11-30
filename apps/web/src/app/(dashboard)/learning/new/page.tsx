"use client";

import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { usePermissions } from "@/hooks/usePermissions";
import { ResourceForm } from "@/components/learning/ResourceForm";

export default function NewGuidePage() {
  const { can } = usePermissions();

  if (!can("learning:manage")) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[var(--fg-subtle)]" aria-hidden />
        <h1 className="mt-3 text-xl font-semibold">Not allowed</h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">Only administrators can add guides.</p>
        <Link href="/learning" className="mt-4 inline-block text-sm font-medium underline">
          Back to Learning hub
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-6">
      <Link
        href="/learning"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Learning hub
      </Link>
      <h1 className="mb-6 mt-3 text-2xl font-bold">Add a guide</h1>
      <ResourceForm />
    </div>
  );
}
