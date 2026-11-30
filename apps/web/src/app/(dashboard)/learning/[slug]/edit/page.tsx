"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { learningApi } from "@/lib/api/learning.api";
import { usePermissions } from "@/hooks/usePermissions";
import { ResourceForm } from "@/components/learning/ResourceForm";
import { Skeleton } from "@/components/ui/Skeleton";

export default function EditGuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const { can } = usePermissions();
  const { data, isLoading } = useQuery({
    queryKey: ["learning", "detail", slug],
    queryFn: async () => (await learningApi.get(slug)).resource,
    enabled: can("learning:manage"),
  });

  if (!can("learning:manage")) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[var(--fg-subtle)]" aria-hidden />
        <h1 className="mt-3 text-xl font-semibold">Not allowed</h1>
        <Link href="/learning" className="mt-4 inline-block text-sm font-medium underline">
          Back to Learning hub
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-6">
      <Link
        href={`/learning/${slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to guide
      </Link>
      <h1 className="mb-6 mt-3 text-2xl font-bold">Edit guide</h1>
      {isLoading || !data ? <Skeleton className="h-64" /> : <ResourceForm existing={data} />}
    </div>
  );
}
