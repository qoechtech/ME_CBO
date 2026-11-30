import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { Transform } from "class-transformer";

export const LEARNING_CATEGORIES = [
  "Composting",
  "Reforestation",
  "Waste & recycling",
  "Water",
  "Climate action",
  "General",
] as const;

const trim = () =>
  Transform(({ value }) => (typeof value === "string" ? value.trim() : value));

export class CreateResourceDto {
  @trim() @IsString() @MinLength(4) @MaxLength(120)
  title!: string;

  @trim() @IsString() @MinLength(10) @MaxLength(300)
  excerpt!: string;

  @trim() @IsString() @MinLength(30) @MaxLength(20000)
  body!: string;

  @IsIn(LEARNING_CATEGORIES)
  category!: (typeof LEARNING_CATEGORIES)[number];

  @IsInt() @Min(1) @Max(240)
  durationMin!: number;

  @IsOptional() @IsBoolean()
  published?: boolean;
}

export class UpdateResourceDto {
  @IsOptional() @trim() @IsString() @MinLength(4) @MaxLength(120)
  title?: string;

  @IsOptional() @trim() @IsString() @MinLength(10) @MaxLength(300)
  excerpt?: string;

  @IsOptional() @trim() @IsString() @MinLength(30) @MaxLength(20000)
  body?: string;

  @IsOptional() @IsIn(LEARNING_CATEGORIES)
  category?: (typeof LEARNING_CATEGORIES)[number];

  @IsOptional() @IsInt() @Min(1) @Max(240)
  durationMin?: number;

  @IsOptional() @IsBoolean()
  published?: boolean;
}
