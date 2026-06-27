import { Injectable } from '@nestjs/common';

@Injectable()
export class UploadService {
  async uploadFile(file: Express.Multer.File) {
    return {
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`,
    };
  }

  async uploadMultiple(files: Express.Multer.File[]) {
    return Promise.all(files.map(file => this.uploadFile(file)));
  }

  async deleteFile(filename: string) {
    return { success: true };
  }
}
