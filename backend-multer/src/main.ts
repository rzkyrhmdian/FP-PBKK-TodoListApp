import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const allowedOrigins = (
    process.env.CORS_ORIGINS ||
    'http://localhost:3001,http://localhost:3000,http://localhost:8081,http://localhost:19006'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2|192\.168\.\d+\.\d+)(:\d+)?$/.test(
          origin,
        )
      ) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} tidak diizinkan oleh kebijakan CORS`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/uploads/',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
      stopAtFirstError: false,
      whitelist: true,
      transform: true,
    }),
  );

  // OpenAPI / Swagger Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('TodoFlow REST API')
    .setDescription(
      'Modular Monolith NestJS REST API untuk aplikasi manajemen tugas multi-client TodoFlow (Next.js Web & React Native Mobile). Mendukung JWT Auth + Refresh Token Rotation, CRUD Todo, Feed Publik, Filter Rentang Tanggal Kalender, Upload Gambar Multer dengan proteksi orphan file, serta Email Reminder Scheduler.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Masukkan JWT Access Token yang diperoleh dari /auth/login',
      },
      'bearer',
    )
    .addTag('Health', 'Status kesehatan layanan API')
    .addTag('Auth', 'Autentikasi pengguna (Register, Login, Refresh Token, Logout)')
    .addTag('Todos', 'Manajemen tugas pribadi, filter kalender, dan feed publik komunitas')
    .addTag('Users', 'Profil akun pengguna, ubah password, dan pencarian pengguna lain')
    .addTag('Upload', 'Unggah & manajemen lampiran gambar menggunakan Multer')
    .addTag('Scheduler', 'Status dan pemicu manual cron pengingat email & pembersihan storage')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
    customSiteTitle: 'TodoFlow API Docs',
  });

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  logger.log(`TodoFlow Backend berjalan di http://localhost:${port}`);
  logger.log(`Swagger API Docs tersedia di http://localhost:${port}/api/docs`);
}
void bootstrap();
