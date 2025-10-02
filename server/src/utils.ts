import { Material } from './types';

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

export function isValidExtension(ext: string): boolean {
  const validExtensions = ['txt', 'pdf', 'jpg', 'png', 'py', 'java', 'html', 'xml', 'cs', 'js', 'cpp', 'c', 'kt', 'json', 'md', 'css', 'ts', 'tsx', 'jsx'];
  return validExtensions.includes(ext);
}

export function sortMaterials(materials: Material[], field: string, order: 'asc' | 'desc'): Material[] {
  return [...materials].sort((a, b) => {
    let aVal: any = a[field as keyof Material];
    let bVal: any = b[field as keyof Material];

    if (aVal === undefined || aVal === null || aVal === '') return order === 'asc' ? 1 : -1;
    if (bVal === undefined || bVal === null || bVal === '') return order === 'asc' ? -1 : 1;

    // Handle date fields
    if (field === 'createdAt' || field === 'modifiedAt' || field === 'dueDate') {
      aVal = new Date(aVal).getTime();
      bVal = new Date(bVal).getTime();
    }
    
    // Handle string fields
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }
    
    if (aVal < bVal) return order === 'asc' ? -1 : 1;
    if (aVal > bVal) return order === 'asc' ? 1 : -1;
    return 0;
  });
}

export function filterMaterials(materials: Material[], filters: {
  subject?: string;
  ext?: string[];
  tag?: string;
}): Material[] {
  return materials.filter(material => {
    if (filters.subject && material.subject !== filters.subject) return false;
    if (filters.ext && filters.ext.length > 0 && !filters.ext.includes(material.ext)) return false;
    if (filters.tag && !material.tags.includes(filters.tag)) return false;
    return true;
  });
}
