"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Clock, Pencil, Trash2 } from "lucide-react";
import { learningApi } from "@/lib/api/learning.api";
import { ApiError } from "@/lib/api/client";
import { usePermissions } from "@/hooks/usePermissions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

/** Plain-text guide: blank line = new paragraph, "## " = heading. No HTML is ever injected. */
function GuideBody({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-[var(--fg)]">
      {blocks.map((b, i) =>
        b.startsWith("## ") ? (
          <h2 key={i} className="pt-2 text-lg font-semibold">
            {b.slice(3)}
          </h2>
        ) : (
          <p key={i} className="whitespace-pre-line">
            {b}
          </p>
        ),
      )}
    </div>
  );
}

export default function GuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { can } = usePermissions();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["learning", "detail", slug],
    queryFn: async () => (await learningApi.get(slug)).resource,
  });

  const remove = useMutation({
    mutationFn: (id: string) => learningApi.remove(id),
    onSuccess: async () => {
      toast.success("Guide deleted.");
      await qc.invalidateQueries({ queryKey: ["learning"] });
      router.push("/learning");
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Could not delete the guide."),
  });

  return (
    <div className="container-mobile max-w-2xl py-5 sm:py-8">
      <Link
        href="/learning"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Learning hub
      </Link>

      {isLoading ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-8" />
          <Skeleton className="h-40" />
        </div>
      ) : isError || !data ? (
        <p className="mt-6 text-sm text-[var(--fg-muted)]">This guide could not be found.</p>
      ) : (
        <article className="mt-4">
          <div className="flex items-center gap-2">
            <Badge tone="primary">{data.category}</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--fg-subtle)]">
              <Clock className="h-3 w-3" aria-hidden /> {data.durationMin} min read
            </span>
            {!data.published && <Badge tone="neutral">draft</Badge>}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[var(--fg)]">{data.title}</h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">{data.excerpt}</p>

          {can("learning:manage") && (
            <div className="mt-3 flex gap-2">
              <Link href={`/learning/${data.slug}/edit`}>
                <Button size="sm" variant="secondary">
                  <Pencil className="h-4 w-4" /> Edit
                </Button>
              </Link>
              <Button
                size="sm"
                variant="outline"
                disabled={remove.isPending}
                onClick={() => {
                  if (confirm("Delete this guide permanently?")) remove.mutate(data.id);
                }}
              >
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </div>
          )}

          <div className="mt-6">
            <GuideBody text={data.body ?? ""} />
          </div>
        </article>
      )}
    </div>
  );
}
