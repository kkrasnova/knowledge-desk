import { describe, it, expect, beforeEach } from '@jest/globals';
import { sortMaterials, filterMaterials } from '../utils';
import { Material } from '../types';

describe('Materials Utils', () => {
  let testMaterials: Material[];

  beforeEach(() => {
    testMaterials = [
      {
        id: '1',
        name: 'Lecture 1',
        ext: 'txt',
        subject: 'Math',
        createdAt: '2024-01-01T10:00:00Z',
        modifiedAt: '2024-01-01T10:00:00Z',
        uploadedBy: 'Student1',
        editedBy: 'Student1',
        dueDate: '2024-01-15T23:59:59Z',
        tags: ['lecture', 'math'],
        size: 1024
      },
      {
        id: '2',
        name: 'Assignment 1',
        ext: 'py',
        subject: 'Programming',
        createdAt: '2024-01-02T10:00:00Z',
        modifiedAt: '2024-01-02T10:00:00Z',
        uploadedBy: 'Student2',
        editedBy: 'Student2',
        dueDate: '2024-01-20T23:59:59Z',
        tags: ['assignment', 'programming'],
        size: 2048
      },
      {
        id: '3',
        name: 'Notes',
        ext: 'jpg',
        subject: 'Economics',
        createdAt: '2024-01-03T10:00:00Z',
        modifiedAt: '2024-01-03T10:00:00Z',
        uploadedBy: 'Student1',
        editedBy: 'Student1',
        dueDate: undefined,
        tags: ['notes'],
        size: 512
      }
    ];
  });

  describe('sortMaterials', () => {
    it('should sort by name ascending', () => {
      const sorted = sortMaterials(testMaterials, 'name', 'asc');
      expect(sorted[0].name).toBe('Assignment 1');
      expect(sorted[1].name).toBe('Lecture 1');
      expect(sorted[2].name).toBe('Notes');
    });

    it('should sort by name descending', () => {
      const sorted = sortMaterials(testMaterials, 'name', 'desc');
      expect(sorted[0].name).toBe('Notes');
      expect(sorted[1].name).toBe('Lecture 1');
      expect(sorted[2].name).toBe('Assignment 1');
    });

    it('should sort by createdAt ascending', () => {
      const sorted = sortMaterials(testMaterials, 'createdAt', 'asc');
      expect(sorted[0].id).toBe('1');
      expect(sorted[1].id).toBe('2');
      expect(sorted[2].id).toBe('3');
    });

    it('should sort by uploadedBy ascending', () => {
      const sorted = sortMaterials(testMaterials, 'uploadedBy', 'asc');
      expect(sorted[0].uploadedBy).toBe('Student1');
      expect(sorted[1].uploadedBy).toBe('Student1');
      expect(sorted[2].uploadedBy).toBe('Student2');
    });

    it('should sort by size descending', () => {
      const sorted = sortMaterials(testMaterials, 'size', 'desc');
      expect(sorted[0].size).toBe(2048);
      expect(sorted[1].size).toBe(1024);
      expect(sorted[2].size).toBe(512);
    });
  });

  describe('filterMaterials', () => {
    it('should filter by subject', () => {
      const filtered = filterMaterials(testMaterials, { subject: 'Math' });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].subject).toBe('Math');
    });

    it('should filter by multiple extensions', () => {
      const filtered = filterMaterials(testMaterials, { ext: ['txt', 'py'] });
      expect(filtered).toHaveLength(2);
      expect(filtered.every(m => ['txt', 'py'].includes(m.ext))).toBe(true);
    });

    it('should filter by tag', () => {
      const filtered = filterMaterials(testMaterials, { tag: 'lecture' });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].tags).toContain('lecture');
    });

    it('should filter by multiple criteria', () => {
      const filtered = filterMaterials(testMaterials, { 
        subject: 'Programming',
        ext: ['py'],
        tag: 'assignment'
      });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('2');
    });

    it('should return all materials when no filters applied', () => {
      const filtered = filterMaterials(testMaterials, {});
      expect(filtered).toHaveLength(3);
    });
  });
});
