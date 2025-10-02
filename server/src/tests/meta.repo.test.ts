import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { MetaRepository } from '../storage/meta.repo';
import { Material } from '../types';
import { writeFileSync, unlinkSync, existsSync } from 'fs';
import { join } from 'path';

describe('MetaRepository', () => {
  let metaRepo: MetaRepository;
  const testMetaFile = join(__dirname, '../../data/test-meta.json');

  beforeEach(() => {
    // Create a test meta file
    const testMaterials: Material[] = [
      {
        id: '1',
        name: 'Test File 1',
        ext: 'txt',
        subject: 'Math',
        createdAt: '2024-01-01T10:00:00Z',
        modifiedAt: '2024-01-01T10:00:00Z',
        uploadedBy: 'Student1',
        editedBy: 'Student1',
        dueDate: '2024-01-15T23:59:59Z',
        tags: ['test'],
        size: 1024
      }
    ];
    writeFileSync(testMetaFile, JSON.stringify(testMaterials, null, 2));
    
    // Mock the meta file path
    (MetaRepository as any).prototype.loadMaterials = function() {
      if (existsSync(testMetaFile)) {
        try {
          const data = require('fs').readFileSync(testMetaFile, 'utf-8');
          this.materials = JSON.parse(data);
        } catch (error) {
          this.materials = [];
        }
      }
    };
    
    (MetaRepository as any).prototype.saveMaterials = function() {
      require('fs').writeFileSync(testMetaFile, JSON.stringify(this.materials, null, 2));
    };
    
    metaRepo = new MetaRepository();
  });

  afterEach(() => {
    // Clean up test file
    if (existsSync(testMetaFile)) {
      unlinkSync(testMetaFile);
    }
  });

  describe('getAll', () => {
    it('should return all materials', () => {
      const materials = metaRepo.getAll();
      expect(materials).toHaveLength(1);
      expect(materials[0].id).toBe('1');
    });
  });

  describe('getById', () => {
    it('should return material by id', () => {
      const material = metaRepo.getById('1');
      expect(material).toBeDefined();
      expect(material?.name).toBe('Test File 1');
    });

    it('should return undefined for non-existent id', () => {
      const material = metaRepo.getById('999');
      expect(material).toBeUndefined();
    });
  });

  describe('add', () => {
    it('should add new material', () => {
      const newMaterial: Material = {
        id: '2',
        name: 'Test File 2',
        ext: 'py',
        subject: 'Programming',
        createdAt: '2024-01-02T10:00:00Z',
        modifiedAt: '2024-01-02T10:00:00Z',
        uploadedBy: 'Student2',
        editedBy: 'Student2',
        dueDate: undefined,
        tags: ['test', 'programming'],
        size: 2048
      };

      metaRepo.add(newMaterial);
      const materials = metaRepo.getAll();
      expect(materials).toHaveLength(2);
      expect(materials.find(m => m.id === '2')).toBeDefined();
    });
  });

  describe('update', () => {
    it('should update existing material', () => {
      const updates = {
        name: 'Updated Test File 1',
        tags: ['test', 'updated']
      };

      const result = metaRepo.update('1', updates);
      expect(result).toBe(true);

      const material = metaRepo.getById('1');
      expect(material?.name).toBe('Updated Test File 1');
      expect(material?.tags).toEqual(['test', 'updated']);
      expect(material?.modifiedAt).not.toBe('2024-01-01T10:00:00Z');
    });

    it('should return false for non-existent material', () => {
      const result = metaRepo.update('999', { name: 'Updated' });
      expect(result).toBe(false);
    });
  });

  describe('delete', () => {
    it('should delete existing material', () => {
      const result = metaRepo.delete('1');
      expect(result).toBe(true);

      const materials = metaRepo.getAll();
      expect(materials).toHaveLength(0);
    });

    it('should return false for non-existent material', () => {
      const result = metaRepo.delete('999');
      expect(result).toBe(false);
    });
  });
});
