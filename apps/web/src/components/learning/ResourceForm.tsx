"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import {
  learningApi,
  LEARNING_CATEGORIES,
  type LearningResource,
} from "@/lib/api/learning.api";
import { ApiError } from "@/lib/api/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  title: z.string().trim().min(4, "At least 4 characters").max(120),
  excerpt: z.string().trim().min(10, "Write a short summary (at least 10 characters)").max(300),
  body: z.string().trim().min(30, "Write the guide (at least 30 characters)").max(20000),
  category: z.enum(LEARNING_CATEGORIES),
  durationMin: z.coerce.number().int().min(1).max(240),
  published: z.boolean(),
});
type FormValues = z.input<typeof schema>;

export function ResourceForm({ existing }: { existing?: LearningResource }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: existing?.title ?? "",
      excerpt: existing?.excerpt ?? "",
      body: existing?.body ?? "",
      category: (existing?.category as FormValues["category"]) ?? "General",
      durationMin: existing?.durationMin ?? 5,
      published: existing?.published ?? true,
    },
  });

  const onSubmit = async (raw: FormValues) => {
    const v = schema.parse(raw);
    setBusy(true);
    try {
      const { resource } = existing
        ? await learningApi.update(existing.id, v)
        : await learningApi.create(v);
      toast.success(existing ? "Guide updated." : "Guide saved.");
      await qc.invalidateQueries({ queryKey: ["learning"] });
      router.push(`/learning/${resource.slug}`);
    } catch (err) {
      console.error("Save guide error:", err);
      toast.error(err instanceof ApiError ? err.message : "Could not save the guide.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input label="Title" error={errors.title?.message} {...register("title")} />

      <label className="block text-sm font-medium">
        Short summary
        <textarea
          rows={2}
          className="mt-1 w-full rounded-lg border bg-transparent px-3 py-2.5 text-base"
          {...register("excerpt")}
        />
        {errors.excerpt && (
          <span className="mt-1 block text-xs text-red-600">{errors.excerpt.message}</span>
        )}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Category
          <select
            className="mt-1 w-full rounded-lg border bg-transparent px-3 py-2.5 text-base"
            {...register("category")}
          >
            {LEARNING_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <Input
          label="Reading time (minutes)"
          type="number"
          error={errors.durationMin?.message}
          {...register("durationMin")}
        />
      </div>

      <label className="block text-sm font-medium">
        Guide
        <textarea
          rows={14}
          className="mt-1 w-full rounded-lg border bg-transparent px-3 py-2.5 text-base"
          {...register("body")}
        />
        <span className="mt-1 block text-xs text-[var(--fg-subtle)]">
          Separate paragraphs with a blank line. Start a line with “## ” to make a heading.
        </span>
        {errors.body && (
          <span className="mt-1 block text-xs text-red-600">{errors.body.message}</span>
        )}
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register("published")} />
        Published (visible to all members)
      </label>

      <Button type="submit" size="lg" fullWidth loading={busy}>
        <Save className="h-4 w-4" aria-hidden /> {existing ? "Save changes" : "Save guide"}
      </Button>
    </form>
  );
}
