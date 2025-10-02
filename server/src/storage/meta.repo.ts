import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { Material } from '../types';

const META_FILE = join(__dirname, '../../data/meta.json');

export class MetaRepository {
  private materials: Material[] = [];

  constructor() {
    this.loadMaterials();
  }

  private loadMaterials(): void {
    if (existsSync(META_FILE)) {
      try {
        const data = readFileSync(META_FILE, 'utf-8');
        this.materials = JSON.parse(data);
      } catch (error) {
        console.error('Error loading materials:', error);
        this.materials = [];
      }
    }
  }

  private saveMaterials(): void {
    try {
      writeFileSync(META_FILE, JSON.stringify(this.materials, null, 2));
    } catch (error) {
      console.error('Error saving materials:', error);
      throw new Error('Failed to save materials');
    }
  }

  getAll(): Material[] {
    return [...this.materials];
  }

  getById(id: string): Material | undefined {
    return this.materials.find(m => m.id === id);
  }

  add(material: Material): void {
    this.materials.push(material);
    this.saveMaterials();
  }

  update(id: string, updates: Partial<Material>): boolean {
    const index = this.materials.findIndex(m => m.id === id);
    if (index === -1) return false;
    
    this.materials[index] = { ...this.materials[index], ...updates, modifiedAt: new Date().toISOString() };
    this.saveMaterials();
    return true;
  }

  delete(id: string): boolean {
    const index = this.materials.findIndex(m => m.id === id);
    if (index === -1) return false;
    
    this.materials.splice(index, 1);
    this.saveMaterials();
    return true;
  }
}
