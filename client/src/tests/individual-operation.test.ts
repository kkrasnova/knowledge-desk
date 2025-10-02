import { Material } from '../types';

// Індивідуальна операція згідно варіанту: Сортування за завантажив (uploadedBy)
describe('Individual Operation - Сортування за завантажив (Варіант 3)', () => {
  
  // Тест 1: Сортування за завантажив (зростання)
  test('should sort materials by uploadedBy field ascending', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'file1.txt', 
        ext: 'txt',
        subject: 'Programming',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'zoe',
        editedBy: 'zoe',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'file2.jpg', 
        ext: 'jpg',
        subject: 'Math',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'alice',
        editedBy: 'alice',
        tags: [],
        size: 200
      },
      { 
        id: '3', 
        name: 'file3.py', 
        ext: 'py',
        subject: 'Physics',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'bob',
        editedBy: 'bob',
        tags: [],
        size: 300
      }
    ];
    
    const sorted = materials.sort((a, b) => 
      a.uploadedBy.localeCompare(b.uploadedBy)
    );
    
    expect(sorted[0].uploadedBy).toBe('alice');
    expect(sorted[1].uploadedBy).toBe('bob');
    expect(sorted[2].uploadedBy).toBe('zoe');
  });

  // Тест 2: Сортування за завантажив (спадання)
  test('should sort materials by uploadedBy field descending', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'file1.txt', 
        ext: 'txt',
        subject: 'Programming',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'alice',
        editedBy: 'alice',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'file2.jpg', 
        ext: 'jpg',
        subject: 'Math',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'bob',
        editedBy: 'bob',
        tags: [],
        size: 200
      }
    ];
    
    const sorted = materials.sort((a, b) => 
      b.uploadedBy.localeCompare(a.uploadedBy)
    );
    
    expect(sorted[0].uploadedBy).toBe('bob');
    expect(sorted[1].uploadedBy).toBe('alice');
  });

  // Тест 3: Сортування з однаковими завантажив
  test('should handle materials with same uploadedBy', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'file1.txt', 
        ext: 'txt',
        subject: 'Programming',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'alice',
        editedBy: 'alice',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'file2.jpg', 
        ext: 'jpg',
        subject: 'Math',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'alice',
        editedBy: 'alice',
        tags: [],
        size: 200
      },
      { 
        id: '3', 
        name: 'file3.py', 
        ext: 'py',
        subject: 'Physics',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'bob',
        editedBy: 'bob',
        tags: [],
        size: 300
      }
    ];
    
    const sorted = materials.sort((a, b) => 
      a.uploadedBy.localeCompare(b.uploadedBy)
    );
    
    // Перевіряємо що всі alice йдуть перед bob
    const aliceFiles = sorted.filter(m => m.uploadedBy === 'alice');
    const bobFiles = sorted.filter(m => m.uploadedBy === 'bob');
    
    expect(aliceFiles).toHaveLength(2);
    expect(bobFiles).toHaveLength(1);
    expect(sorted[0].uploadedBy).toBe('alice');
    expect(sorted[1].uploadedBy).toBe('alice');
    expect(sorted[2].uploadedBy).toBe('bob');
  });

  // Тест 4: Сортування з порожніми значеннями
  test('should handle empty uploadedBy values', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'file1.txt', 
        ext: 'txt',
        subject: 'Programming',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: '',
        editedBy: '',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'file2.jpg', 
        ext: 'jpg',
        subject: 'Math',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'alice',
        editedBy: 'alice',
        tags: [],
        size: 200
      }
    ];
    
    const sorted = materials.sort((a, b) => 
      a.uploadedBy.localeCompare(b.uploadedBy)
    );
    
    expect(sorted[0].uploadedBy).toBe('');
    expect(sorted[1].uploadedBy).toBe('alice');
  });

  // Тест 5: Комбінована операція - Сортування + Фільтрація за типом файлу
  test('should sort by uploadedBy and filter by file type', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'script.py', 
        ext: 'py',
        subject: 'Programming',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'zoe',
        editedBy: 'zoe',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'image.jpg', 
        ext: 'jpg',
        subject: 'Math',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'alice',
        editedBy: 'alice',
        tags: [],
        size: 200
      },
      { 
        id: '3', 
        name: 'doc.txt', 
        ext: 'txt',
        subject: 'Physics',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'bob',
        editedBy: 'bob',
        tags: [],
        size: 300
      },
      { 
        id: '4', 
        name: 'photo.png', 
        ext: 'png',
        subject: 'Chemistry',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'alice',
        editedBy: 'alice',
        tags: [],
        size: 400
      }
    ];
    
    // Фільтрація за .py та .jpg
    const filtered = materials.filter(m => 
      m.ext === 'py' || m.ext === 'jpg'
    );
    
    // Сортування за uploadedBy (зростання)
    const sorted = filtered.sort((a, b) => 
      a.uploadedBy.localeCompare(b.uploadedBy)
    );
    
    expect(sorted).toHaveLength(2);
    expect(sorted[0].uploadedBy).toBe('alice');
    expect(sorted[1].uploadedBy).toBe('zoe');
    expect(sorted.every(m => m.ext === 'py' || m.ext === 'jpg')).toBe(true);
  });
});
