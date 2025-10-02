import { FileSystemRepository } from './storage/fs.repo';
import { PreviewResponse } from './types';

export class PreviewService {
  private fsRepo: FileSystemRepository;

  constructor() {
    this.fsRepo = new FileSystemRepository();
  }

  async getPreview(id: string, ext: string): Promise<PreviewResponse | null> {
    const buffer = this.fsRepo.getFile(id, ext);
    if (!buffer) return null;

    switch (ext) {
      case 'txt':
      case 'py':
      case 'java':
      case 'html':
      case 'xml':
      case 'cs':
      case 'js':
      case 'cpp':
      case 'c':
      case 'kt':
        return this.getTextPreview(buffer);
      
      case 'jpg':
      case 'png':
        return this.getImagePreview(id, ext, buffer);
      
      case 'pdf':
        return this.getPdfPreview(buffer);
      
      default:
        return null;
    }
  }

  private getTextPreview(buffer: Buffer): PreviewResponse {
    // Read first 10KB for preview
    const maxSize = 10 * 1024;
    const text = buffer.slice(0, maxSize).toString('utf-8');
    
    return {
      kind: 'text',
      text: text
    };
  }

  private getImagePreview(id: string, ext: string, buffer: Buffer): PreviewResponse {
    // Try to get thumbnail first, fallback to original
    let imageBuffer = this.fsRepo.getThumbnail(id);
    if (!imageBuffer) {
      imageBuffer = buffer;
    }

    const base64 = imageBuffer.toString('base64');
    const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
    
    return {
      kind: 'image',
      base64: base64,
      mime: mime
    };
  }

  private getPdfPreview(buffer: Buffer): PreviewResponse {
    // For PDF, we'll return the buffer as base64
    // In a real implementation, you might want to use a PDF library
    const base64 = buffer.toString('base64');
    
    return {
      kind: 'pdf',
      base64: base64
    };
  }
}
