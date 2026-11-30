import { Injectable, NotFoundException } from "@nestjs/common";
import type { LearningResource } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import type { CreateResourceDto, UpdateResourceDto } from "./dto/learning.dto";

export type ResourceResponse = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  durationMin: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  /** Only included by the detail endpoint. */
  body?: string;
};

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "guide"
  );
}

function toResponse(r: LearningResource, withBody: boolean): ResourceResponse {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    category: r.category,
    durationMin: r.durationMin,
    published: r.published,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    ...(withBody ? { body: r.body } : {}),
  };
}

@Injectable()
export class LearningService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(includeDrafts: boolean): Promise<ResourceResponse[]> {
    const rows = await this.prisma.learningResource.findMany({
      where: includeDrafts ? {} : { published: true },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return rows.map((r) => toResponse(r, false));
  }

  async getBySlug(slug: string, includeDrafts: boolean): Promise<ResourceResponse> {
    const row = await this.prisma.learningResource.findUnique({ where: { slug } });
    if (!row || (!row.published && !includeDrafts)) {
      throw new NotFoundException("Guide not found");
    }
    return toResponse(row, true);
  }

  private async uniqueSlug(title: string): Promise<string> {
    const base = slugify(title);
    let slug = base;
    for (let i = 2; await this.prisma.learningResource.findUnique({ where: { slug } }); i++) {
      slug = `${base}-${i}`;
    }
    return slug;
  }

  async create(dto: CreateResourceDto, authorId: string): Promise<ResourceResponse> {
    const row = await this.prisma.learningResource.create({
      data: {
        slug: await this.uniqueSlug(dto.title),
        title: dto.title,
        excerpt: dto.excerpt,
        body: dto.body,
        category: dto.category,
        durationMin: dto.durationMin,
        published: dto.published ?? false,
        authorId,
      },
    });
    void this.audit.record({
      actorId: authorId,
      action: "learning.create",
      target: row.id,
      metadata: { title: row.title },
    });
    return toResponse(row, true);
  }

  async update(id: string, dto: UpdateResourceDto, actorId: string): Promise<ResourceResponse> {
    const existing = await this.prisma.learningResource.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Guide not found");
    const row = await this.prisma.learningResource.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.excerpt !== undefined && { excerpt: dto.excerpt }),
        ...(dto.body !== undefined && { body: dto.body }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.durationMin !== undefined && { durationMin: dto.durationMin }),
        ...(dto.published !== undefined && { published: dto.published }),
      },
    });
    void this.audit.record({
      actorId,
      action: "learning.update",
      target: id,
      metadata: { fields: Object.keys(dto) },
    });
    return toResponse(row, true);
  }

  async remove(id: string, actorId: string): Promise<{ ok: true }> {
    const res = await this.prisma.learningResource.deleteMany({ where: { id } });
    if (res.count === 0) throw new NotFoundException("Guide not found");
    void this.audit.record({ actorId, action: "learning.remove", target: id });
    return { ok: true };
  }
}
