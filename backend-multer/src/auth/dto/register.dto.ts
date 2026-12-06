import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'rizky', description: 'Username unik' })
  @IsNotEmpty()
  @IsString()
  username: string;

  @ApiProperty({
    example: 'rizky@student.its.ac.id',
    description: 'Alamat email unik',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    example: 'Rizky Rahmadian',
    description: 'Nama lengkap pengguna',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    example: 'password123',
    minLength: 6,
    description: 'Password minimal 6 karakter',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;
}
