import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Mock file operations
const mockStoragePath = path.join(__dirname, '../../storage');

// Helper function to calculate file checksum
function calculateChecksum(filePath: string): string {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

// Helper function to create mock file
function createMockFile(filename: string, content: string): string {
  const filePath = path.join(mockStoragePath, filename);
  fs.writeFileSync(filePath, content);
  return filePath;
}

// Helper function to clean up mock files
function cleanupMockFiles() {
  if (fs.existsSync(mockStoragePath)) {
    const files = fs.readdirSync(mockStoragePath);
    files.forEach(file => {
      const filePath = path.join(mockStoragePath, file);
      if (fs.statSync(filePath).isFile()) {
        try {
          fs.unlinkSync(filePath);
        } catch (error) {
          // Ignore cleanup errors
        }
      }
    });
  }
}

describe('File Operations Tests', () => {
  beforeEach(() => {
    // Ensure storage directory exists
    if (!fs.existsSync(mockStoragePath)) {
      fs.mkdirSync(mockStoragePath, { recursive: true });
    }
  });

  afterEach(() => {
    cleanupMockFiles();
  });

  describe('File Creation and Checksum', () => {
    it('should create HTML file and calculate correct checksum', () => {
      const content = '<html><body><h1>Test HTML</h1></body></html>';
      const filename = 'test.html';
      
      const filePath = createMockFile(filename, content);
      const checksum = calculateChecksum(filePath);
      
      expect(fs.existsSync(filePath)).toBe(true);
      expect(checksum).toMatch(/^[a-f0-9]{64}$/); // SHA256 format
    });

    it('should create PNG file and calculate checksum', () => {
      // Mock PNG content (simplified)
      const content = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]); // PNG header
      const filename = 'test.png';
      
      const filePath = path.join(mockStoragePath, filename);
      fs.writeFileSync(filePath, content);
      const checksum = calculateChecksum(filePath);
      
      expect(fs.existsSync(filePath)).toBe(true);
      expect(checksum).toMatch(/^[a-f0-9]{64}$/);
    });

    it('should detect file type by extension', () => {
      const htmlFile = createMockFile('document.html', '<html></html>');
      const pngFile = createMockFile('image.png', 'mock png content');
      
      const htmlExt = path.extname(htmlFile).toLowerCase();
      const pngExt = path.extname(pngFile).toLowerCase();
      
      expect(htmlExt).toBe('.html');
      expect(pngExt).toBe('.png');
    });
  });

  describe('File Synchronization', () => {
    it('should detect file changes by checksum', () => {
      const content1 = 'original content';
      const content2 = 'modified content';
      
      const filePath = createMockFile('sync-test.html', content1);
      const checksum1 = calculateChecksum(filePath);
      
      // Modify file
      fs.writeFileSync(filePath, content2);
      const checksum2 = calculateChecksum(filePath);
      
      expect(checksum1).not.toBe(checksum2);
    });

    it('should handle file deletion', () => {
      const filePath = createMockFile('delete-test.html', 'content');
      expect(fs.existsSync(filePath)).toBe(true);
      
      fs.unlinkSync(filePath);
      expect(fs.existsSync(filePath)).toBe(false);
    });
  });

  describe('File Validation', () => {
    it('should validate HTML file content', () => {
      const validHtml = '<html><head><title>Test</title></head><body><p>Content</p></body></html>';
      const invalidHtml = 'not html content';
      
      const validFile = createMockFile('valid.html', validHtml);
      const invalidFile = createMockFile('invalid.html', invalidHtml);
      
      // Check if files exist and have content
      expect(fs.existsSync(validFile)).toBe(true);
      expect(fs.existsSync(invalidFile)).toBe(true);
      
      const validContent = fs.readFileSync(validFile, 'utf8');
      const invalidContent = fs.readFileSync(invalidFile, 'utf8');
      
      expect(validContent).toContain('<html>');
      expect(invalidContent).not.toContain('<html>');
    });
  });
});
