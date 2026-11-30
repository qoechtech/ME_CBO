import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { LearningService } from "./learning.service";
import { CreateResourceDto, UpdateResourceDto } from "./dto/learning.dto";
import { RequirePermissions } from "../auth/decorators/permissions.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import type { AccessClaims } from "../auth/token.service";
import { permissionsFor } from "../auth/permissions";

const canManage = (claims: AccessClaims) =>
  permissionsFor(claims.role).includes("learning:manage");

@ApiTags("learning")
@ApiCookieAuth("me_access")
@Controller("learning")
export class LearningController {
  constructor(private readonly learning: LearningService) {}

  /** Members see published guides; managers also see drafts. */
  @Get()
  @RequirePermissions("learning:read")
  async list(@CurrentUser() claims: AccessClaims) {
    return { items: await this.learning.list(canManage(claims)) };
  }

  @Post()
  @HttpCode(201)
  @RequirePermissions("learning:manage")
  async create(@Body() dto: CreateResourceDto, @CurrentUser() claims: AccessClaims) {
    return { resource: await this.learning.create(dto, claims.sub) };
  }

  @Patch(":id")
  @RequirePermissions("learning:manage")
  async update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateResourceDto,
    @CurrentUser() claims: AccessClaims,
  ) {
    return { resource: await this.learning.update(id, dto, claims.sub) };
  }

  @Delete(":id")
  @RequirePermissions("learning:manage")
  async remove(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() claims: AccessClaims,
  ) {
    return this.learning.remove(id, claims.sub);
  }

  /** Declared last so it never captures the routes above. */
  @Get(":slug")
  @RequirePermissions("learning:read")
  async get(@Param("slug") slug: string, @CurrentUser() claims: AccessClaims) {
    return { resource: await this.learning.getBySlug(slug, canManage(claims)) };
  }
}
