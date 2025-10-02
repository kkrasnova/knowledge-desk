import { describe, it, expect, beforeEach } from '@jest/globals';
import { PreviewService } from '../preview.service';
import { FileSystemRepository } from '../storage/fs.repo';

// Mock the FileSystemRepository
jest.mock('../storage/fs.repo');

describe('PreviewService', () => {
  let previewService: PreviewService;
  let mockFsRepo: jest.Mocked<FileSystemRepository>;

  beforeEach(() => {
    mockFsRepo = new FileSystemRepository() as jest.Mocked<FileSystemRepository>;
    previewService = new PreviewService();
    (previewService as any).fsRepo = mockFsRepo;
  });

  describe('getPreview', () => {
    it('should return text preview for .txt files', async () => {
      const mockBuffer = Buffer.from('Hello, World!\nThis is a test file.');
      mockFsRepo.getFile.mockReturnValue(mockBuffer);

      const result = await previewService.getPreview('test-id', 'txt');

      expect(result).toEqual({
        kind: 'text',
        text: 'Hello, World!\nThis is a test file.'
      });
    });

    it('should return text preview for .py files', async () => {
      const mockBuffer = Buffer.from('def hello():\n    print("Hello, World!")');
      mockFsRepo.getFile.mockReturnValue(mockBuffer);

      const result = await previewService.getPreview('test-id', 'py');

      expect(result).toEqual({
        kind: 'text',
        text: 'def hello():\n    print("Hello, World!")'
      });
    });

    it('should return text preview for .java files', async () => {
      const mockBuffer = Buffer.from('public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}');
      mockFsRepo.getFile.mockReturnValue(mockBuffer);

      const result = await previewService.getPreview('test-id', 'java');

      expect(result).toEqual({
        kind: 'text',
        text: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}'
      });
    });

    it('should return image preview for .jpg files', async () => {
      const mockBuffer = Buffer.from('fake-jpg-data');
      const mockThumbnail = Buffer.from('fake-thumbnail-data');
      mockFsRepo.getFile.mockReturnValue(mockBuffer);
      mockFsRepo.getThumbnail.mockReturnValue(mockThumbnail);

      const result = await previewService.getPreview('test-id', 'jpg');

      expect(result).toEqual({
        kind: 'image',
        base64: mockThumbnail.toString('base64'),
        mime: 'image/jpeg'
      });
    });

    it('should return image preview for .png files', async () => {
      const mockBuffer = Buffer.from('fake-png-data');
      mockFsRepo.getFile.mockReturnValue(mockBuffer);
      mockFsRepo.getThumbnail.mockReturnValue(null);

      const result = await previewService.getPreview('test-id', 'png');

      expect(result).toEqual({
        kind: 'image',
        base64: mockBuffer.toString('base64'),
        mime: 'image/png'
      });
    });

    it('should return pdf preview for .pdf files', async () => {
      const mockBuffer = Buffer.from('fake-pdf-data');
      mockFsRepo.getFile.mockReturnValue(mockBuffer);

      const result = await previewService.getPreview('test-id', 'pdf');

      expect(result).toEqual({
        kind: 'pdf',
        base64: mockBuffer.toString('base64')
      });
    });

    it('should return null for unsupported file types', async () => {
      const result = await previewService.getPreview('test-id', 'unknown' as any);

      expect(result).toBeNull();
    });

    it('should return null when file not found', async () => {
      mockFsRepo.getFile.mockReturnValue(null);

      const result = await previewService.getPreview('test-id', 'txt');

      expect(result).toBeNull();
    });

    it('should limit text preview to 10KB', async () => {
      const largeText = 'A'.repeat(15 * 1024); // 15KB
      const mockBuffer = Buffer.from(largeText);
      mockFsRepo.getFile.mockReturnValue(mockBuffer);

      const result = await previewService.getPreview('test-id', 'txt');

      expect(result?.text?.length).toBeLessThanOrEqual(10 * 1024);
    });
  });
});
