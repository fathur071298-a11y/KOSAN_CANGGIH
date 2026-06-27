import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { v4 as uuid } from 'uuid';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        storage: diskStorage({
          destination: config.get('UPLOAD_DIR') || './uploads',
          filename: (_req, file, cb) => {
            const name = uuid();
            const ext = extname(file.originalname);
            cb(null, `${name}${ext}`);
          },
        }),
        fileFilter: (_req, file, cb) => {
          const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'];
          const ext = extname(file.originalname).toLowerCase();
          cb(null, allowed.includes(ext));
        },
        limits: {
          fileSize: parseInt(config.get('MAX_FILE_SIZE') || '5242880', 10),
        },
      }),
    }),
    PrismaModule,
  ],
  controllers: [UploadController],
  providers: [UploadService],
  exports: [UploadService, MulterModule],
})
export class UploadModule {}
