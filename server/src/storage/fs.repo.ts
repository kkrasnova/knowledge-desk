import { readFileSync, writeFileSync, unlinkSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import sharp from 'sharp';

const FILES_DIR = join(__dirname, '../../data/files');
const THUMBS_DIR = join(__dirname, '../../data/thumbs');

export class FileSystemRepository {
  constructor() {
    // Ensure directories exist
    [FILES_DIR, THUMBS_DIR].forEach(dir => {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    });
  }

  saveFile(id: string, ext: string, buffer: Buffer): void {
    const filePath = join(FILES_DIR, `${id}.${ext}`);
    writeFileSync(filePath, buffer);
  }

  getFile(id: string, ext: string): Buffer | null {
    const filePath = join(FILES_DIR, `${id}.${ext}`);
    if (!existsSync(filePath)) return null;
    return readFileSync(filePath);
  }

  deleteFile(id: string, ext: string): boolean {
    const filePath = join(FILES_DIR, `${id}.${ext}`);
    if (!existsSync(filePath)) return false;
    unlinkSync(filePath);
    return true;
  }

  async generateThumbnail(id: string, ext: string, buffer: Buffer): Promise<void> {
    if (!['jpg', 'png'].includes(ext)) return;
    
    try {
      const thumbnailPath = join(THUMBS_DIR, `${id}.jpg`);
      await sharp(buffer)
        .resize(360, 360, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toFile(thumbnailPath);
    } catch (error) {
      console.error('Error generating thumbnail:', error);
    }
  }

  getThumbnail(id: string): Buffer | null {
    const thumbnailPath = join(THUMBS_DIR, `${id}.jpg`);
    if (!existsSync(thumbnailPath)) return null;
    return readFileSync(thumbnailPath);
  }

  deleteThumbnail(id: string): boolean {
    const thumbnailPath = join(THUMBS_DIR, `${id}.jpg`);
    if (!existsSync(thumbnailPath)) return false;
    unlinkSync(thumbnailPath);
    return true;
  }
}
