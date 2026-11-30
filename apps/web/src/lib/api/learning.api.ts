// apps/web/src/lib/api/learning.api.ts
import { api } from "./client";

export const LEARNING_CATEGORIES = [
  "Composting",
  "Reforestation",
  "Waste & recycling",
  "Water",
  "Climate action",
  "General",
] as const;
export type LearningCategory = (typeof LEARNING_CATEGORIES)[number];

export type LearningResource = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  durationMin: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  body?: string;
};

export type ResourceInput = {
  title: string;
  excerpt: string;
  body: string;
  category: LearningCategory;
  durationMin: number;
  published: boolean;
};

export const learningApi = {
  list: () => api.get<{ items: LearningResource[] }>("/learning"),
  get: (slug: string) =>
    api.get<{ resource: LearningResource }>(`/learning/${encodeURIComponent(slug)}`),
  create: (input: ResourceInput) =>
    api.post<{ resource: LearningResource }>("/learning", input),
  update: (id: string, input: Partial<ResourceInput>) =>
    api.patch<{ resource: LearningResource }>(`/learning/${id}`, input),
  remove: (id: string) => api.delete<{ ok: true }>(`/learning/${id}`),
};
