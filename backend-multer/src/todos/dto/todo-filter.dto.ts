import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { TodoPriority } from './create-todo.dto';

export class TodoFilterDto {
  @ApiPropertyOptional({
    example: 'PBKK',
    description: 'Kata kunci pencarian judul atau deskripsi tugas',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: TodoPriority,
    description: 'Filter berdasarkan tingkat prioritas',
  })
  @IsOptional()
  @IsEnum(TodoPriority)
  priority?: TodoPriority;

  @ApiPropertyOptional({
    example: 'Kuliah',
    description: 'Filter berdasarkan kategori',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Filter berdasarkan status penyelesaian (true/false)',
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isCompleted?: boolean;

  @ApiPropertyOptional({
    example: true,
    description: 'Filter berdasarkan visibilitas publik/pribadi (true/false)',
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isPublic?: boolean;

  @ApiPropertyOptional({
    example: '2026-12-10',
    description: 'Filter tenggat pada tanggal tertentu (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsString()
  dueDate?: string;

  @ApiPropertyOptional({
    example: '2026-12-01',
    description: 'Batas awal rentang tanggal kalender (YYYY-MM-DD atau ISO)',
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({
    example: '2026-12-31',
    description: 'Batas akhir rentang tanggal kalender (YYYY-MM-DD atau ISO)',
  })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({
    example: 'dueDate',
    enum: ['dueDate', 'createdAt', 'updatedAt', 'title', 'priority'],
    description: 'Kolom pengurutan hasil query',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    example: 'asc',
    enum: ['asc', 'desc'],
    description: 'Arah pengurutan (asc atau desc)',
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc';

  @ApiPropertyOptional({ example: 1, default: 1, minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, default: 10, minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number = 10;
}
