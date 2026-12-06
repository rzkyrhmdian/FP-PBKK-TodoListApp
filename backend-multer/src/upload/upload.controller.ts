import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UploadService } from './upload.service';

@ApiTags('Upload')
@ApiBearerAuth()
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Unggah lampiran gambar (JPG, JPEG, PNG, GIF, WEBP, maks 5 MB)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['image'],
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Berkas gambar lampiran tugas',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Gambar berhasil diunggah' })
  @ApiResponse({ status: 400, description: 'Format file tidak didukung atau kosong' })
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is not valid or missing');
    }

    return {
      imagePath: `uploads/${file.filename}`,
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  @Delete(':filename')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Hapus berkas gambar dari penyimpanan lokal berdasarkan nama file' })
  @ApiParam({ name: 'filename', example: 'image-1700000000000-123456.png' })
  async deleteFile(@Param('filename') filename: string) {
    if (!filename) {
      throw new BadRequestException('Nama berkas wajib diisi');
    }

    const deleted = await this.uploadService.deleteFile(filename);
    if (!deleted) {
      throw new NotFoundException(
        `Berkas ${filename} tidak ditemukan pada penyimpanan`,
      );
    }

    return {
      message: 'Berkas berhasil dihapus',
      filename,
    };
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Lihat statistik jumlah & total ukuran berkas di folder uploads' })
  async getStats() {
    return await this.uploadService.getStorageStats();
  }

  @Post('cleanup')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Jalankan pembersihan manual berkas orphan yang tidak tertaut di database' })
  async cleanupOrphanFiles() {
    return await this.uploadService.cleanOrphanFiles(0);
  }
}
