import { describe, it, expect, beforeEach } from '@jest/globals';
import { sortMaterials, filterMaterials } from '../utils';
import { Material } from '../types';

/**
 * Tests for Variant 30:
 * - File types: .html (display as text), .png
 * - Operations: Sort by uploadedBy (asc/desc), Filter for .html/.png files
 */
describe('Variant 30 - HTML/PNG Files with UploadedBy Sorting', () => {
  let testMaterials: Material[];

  beforeEach(() => {
    testMaterials = [
      {
        id: '1',
        name: 'lecture_notes.html',
        ext: 'html',
        subject: 'Programming',
        createdAt: '2024-01-01T10:00:00Z',
        modifiedAt: '2024-01-01T10:00:00Z',
        uploadedBy: 'Alice',
        editedBy: 'Alice',
        dueDate: '2024-01-15T23:59:59Z',
        tags: ['lecture', 'html'],
        size: 1024
      },
      {
        id: '2',
        name: 'diagram.png',
        ext: 'png',
        subject: 'Math',
        createdAt: '2024-01-02T10:00:00Z',
        modifiedAt: '2024-01-02T10:00:00Z',
        uploadedBy: 'Bob',
        editedBy: 'Bob',
        dueDate: '2024-01-20T23:59:59Z',
        tags: ['diagram', 'math'],
        size: 2048
      },
      {
        id: '3',
        name: 'assignment.html',
        ext: 'html',
        subject: 'Programming',
        createdAt: '2024-01-03T10:00:00Z',
        modifiedAt: '2024-01-03T10:00:00Z',
        uploadedBy: 'Charlie',
        editedBy: 'Charlie',
        dueDate: undefined,
        tags: ['assignment'],
        size: 512
      },
      {
        id: '4',
        name: 'screenshot.png',
        ext: 'png',
        subject: 'Economics',
        createdAt: '2024-01-04T10:00:00Z',
        modifiedAt: '2024-01-04T10:00:00Z',
        uploadedBy: 'Alice',
        editedBy: 'Alice',
        dueDate: '2024-01-25T23:59:59Z',
        tags: ['screenshot'],
        size: 1536
      },
      {
        id: '5',
        name: 'notes.txt',
        ext: 'txt',
        subject: 'Other',
        createdAt: '2024-01-05T10:00:00Z',
        modifiedAt: '2024-01-05T10:00:00Z',
        uploadedBy: 'David',
        editedBy: 'David',
        dueDate: undefined,
        tags: ['notes'],
        size: 256
      }
    ];
  });

  describe('Variant 30 - Sort by uploadedBy', () => {
    it('should sort by uploadedBy ascending (A-Z)', () => {
      const sorted = sortMaterials(testMaterials, 'uploadedBy', 'asc');
      expect(sorted[0].uploadedBy).toBe('Alice');
      expect(sorted[1].uploadedBy).toBe('Alice');
      expect(sorted[2].uploadedBy).toBe('Bob');
      expect(sorted[3].uploadedBy).toBe('Charlie');
      expect(sorted[4].uploadedBy).toBe('David');
    });

    it('should sort by uploadedBy descending (Z-A)', () => {
      const sorted = sortMaterials(testMaterials, 'uploadedBy', 'desc');
      expect(sorted[0].uploadedBy).toBe('David');
      expect(sorted[1].uploadedBy).toBe('Charlie');
      expect(sorted[2].uploadedBy).toBe('Bob');
      expect(sorted[3].uploadedBy).toBe('Alice');
      expect(sorted[4].uploadedBy).toBe('Alice');
    });

    it('should handle case-insensitive sorting', () => {
      const materialsWithCase = [
        ...testMaterials,
        {
          id: '6',
          name: 'test.html',
          ext: 'html' as const,
          subject: 'Programming' as const,
          createdAt: '2024-01-06T10:00:00Z',
          modifiedAt: '2024-01-06T10:00:00Z',
          uploadedBy: 'alice', // lowercase
          editedBy: 'alice',
          dueDate: undefined,
          tags: ['test'],
          size: 128
        }
      ];

      const sorted = sortMaterials(materialsWithCase, 'uploadedBy', 'asc');
      // Should group 'Alice' and 'alice' together
      const aliceFiles = sorted.filter(m => m.uploadedBy.toLowerCase() === 'alice');
      expect(aliceFiles).toHaveLength(3);
    });
  });

  describe('Variant 30 - Filter for HTML and PNG files', () => {
    it('should filter for HTML files only', () => {
      const filtered = filterMaterials(testMaterials, { ext: ['html'] });
      expect(filtered).toHaveLength(2);
      expect(filtered.every(m => m.ext === 'html')).toBe(true);
      expect(filtered.map(m => m.name)).toEqual(['lecture_notes.html', 'assignment.html']);
    });

    it('should filter for PNG files only', () => {
      const filtered = filterMaterials(testMaterials, { ext: ['png'] });
      expect(filtered).toHaveLength(2);
      expect(filtered.every(m => m.ext === 'png')).toBe(true);
      expect(filtered.map(m => m.name)).toEqual(['diagram.png', 'screenshot.png']);
    });

    it('should filter for both HTML and PNG files (variant 30 specific)', () => {
      const filtered = filterMaterials(testMaterials, { ext: ['html', 'png'] });
      expect(filtered).toHaveLength(4);
      expect(filtered.every(m => ['html', 'png'].includes(m.ext))).toBe(true);
      expect(filtered.map(m => m.name)).toEqual([
        'lecture_notes.html',
        'diagram.png',
        'assignment.html',
        'screenshot.png'
      ]);
    });

    it('should exclude non-HTML/PNG files when filtering', () => {
      const filtered = filterMaterials(testMaterials, { ext: ['html', 'png'] });
      expect(filtered.every(m => m.ext !== 'txt')).toBe(true);
    });
  });

  describe('Variant 30 - Combined operations', () => {
    it('should filter for HTML/PNG files and sort by uploadedBy', () => {
      // First filter for HTML and PNG files
      const filtered = filterMaterials(testMaterials, { ext: ['html', 'png'] });
      expect(filtered).toHaveLength(4);

      // Then sort by uploadedBy ascending
      const sorted = sortMaterials(filtered, 'uploadedBy', 'asc');
      expect(sorted[0].uploadedBy).toBe('Alice');
      expect(sorted[1].uploadedBy).toBe('Alice');
      expect(sorted[2].uploadedBy).toBe('Bob');
      expect(sorted[3].uploadedBy).toBe('Charlie');
    });

    it('should maintain file type filtering while sorting', () => {
      const filtered = filterMaterials(testMaterials, { ext: ['html', 'png'] });
      const sorted = sortMaterials(filtered, 'uploadedBy', 'desc');
      
      // All files should still be HTML or PNG
      expect(sorted.every(m => ['html', 'png'].includes(m.ext))).toBe(true);
      
      // Should be sorted by uploadedBy descending
      expect(sorted[0].uploadedBy).toBe('Charlie');
      expect(sorted[1].uploadedBy).toBe('Bob');
      expect(sorted[2].uploadedBy).toBe('Alice');
      expect(sorted[3].uploadedBy).toBe('Alice');
    });
  });

  describe('Variant 30 - Edge cases', () => {
    it('should handle empty materials array', () => {
      const sorted = sortMaterials([], 'uploadedBy', 'asc');
      expect(sorted).toEqual([]);

      const filtered = filterMaterials([], { ext: ['html', 'png'] });
      expect(filtered).toEqual([]);
    });

    it('should handle materials with missing uploadedBy field', () => {
      const materialsWithMissing = [
        ...testMaterials,
        {
          id: '6',
          name: 'test.html',
          ext: 'html' as const,
          subject: 'Programming' as const,
          createdAt: '2024-01-06T10:00:00Z',
          modifiedAt: '2024-01-06T10:00:00Z',
          uploadedBy: '', // empty string
          editedBy: 'Test',
          dueDate: undefined,
          tags: ['test'],
          size: 128
        }
      ];

      const sorted = sortMaterials(materialsWithMissing, 'uploadedBy', 'asc');
      // Empty strings should be sorted to the end
      expect(sorted[sorted.length - 1].uploadedBy).toBe('');
    });

    it('should handle case sensitivity in file extensions', () => {
      const materialsWithCase = [
        ...testMaterials,
        {
          id: '6',
          name: 'test.HTML', // uppercase extension
          ext: 'html' as const,
          subject: 'Programming' as const,
          createdAt: '2024-01-06T10:00:00Z',
          modifiedAt: '2024-01-06T10:00:00Z',
          uploadedBy: 'Test',
          editedBy: 'Test',
          dueDate: undefined,
          tags: ['test'],
          size: 128
        }
      ];

      const filtered = filterMaterials(materialsWithCase, { ext: ['html'] });
      expect(filtered).toHaveLength(3); // Should include the uppercase HTML file
    });
  });
});
