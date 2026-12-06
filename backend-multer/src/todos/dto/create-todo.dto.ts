import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export enum TodoPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export class CreateTodoDto {
  @ApiProperty({
    example: 'Selesaikan Final Project PPB & PBKK',
    description: 'Judul tugas',
  })
  @IsNotEmpty({ message: 'Title tidak boleh kosong' })
  @IsString()
  title: string;

  @ApiPropertyOptional({
    example: 'Integrasikan NestJS, Next.js, dan React Native beserta Swagger docs',
    description: 'Deskripsi detail tugas',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    enum: TodoPriority,
    default: TodoPriority.MEDIUM,
    description: 'Tingkat prioritas tugas',
  })
  @IsOptional()
  @IsEnum(TodoPriority, {
    message: 'Priority harus berupa low, medium, atau high',
  })
  priority?: TodoPriority;

  @ApiPropertyOptional({
    example: '2026-12-10T17:00:00.000Z',
    description: 'Tanggal tenggat waktu (ISO 8601)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dueDate?: Date;

  @ApiPropertyOptional({
    example: 'Kuliah',
    description: 'Kategori tugas (misal: Kuliah, PBKK, Pribadi)',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    example: false,
    default: false,
    description: 'Apakah tugas dapat dilihat pengguna lain di feed publik',
  })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({
    example: 'uploads/image-1700000000000-123456.png',
    description: 'Path lampiran gambar dari hasil endpoint POST /upload',
  })
  @IsOptional()
  @IsString()
  imagePath?: string;
}
