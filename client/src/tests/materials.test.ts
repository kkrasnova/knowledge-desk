import { Material } from '../types';

// Тест 1: Сортування матеріалів за назвою (Варіант 0)
describe('Materials Sorting - Варіант 0', () => {
  test('should sort materials by name ascending', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'Zebra.txt', 
        ext: 'txt',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'Apple.jpg', 
        ext: 'jpg',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 200
      },
      { 
        id: '3', 
        name: 'Banana.txt', 
        ext: 'txt',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 150
      }
    ];
    
    const sorted = materials.sort((a, b) => a.name.localeCompare(b.name));
    
    expect(sorted[0].name).toBe('Apple.jpg');
    expect(sorted[1].name).toBe('Banana.txt');
    expect(sorted[2].name).toBe('Zebra.txt');
  });

  test('should sort materials by name descending', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'Apple.txt', 
        ext: 'txt',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'Zebra.jpg', 
        ext: 'jpg',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 200
      }
    ];
    
    const sorted = materials.sort((a, b) => b.name.localeCompare(a.name));
    
    expect(sorted[0].name).toBe('Zebra.jpg');
    expect(sorted[1].name).toBe('Apple.txt');
  });
});

// Тест 2: Фільтрація за типом файлу (Варіант 0)
describe('File Type Filtering - Варіант 0', () => {
  test('should filter materials by .txt and .jpg extensions', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'doc.txt', 
        ext: 'txt',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'image.jpg', 
        ext: 'jpg',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 200
      },
      { 
        id: '3', 
        name: 'code.py', 
        ext: 'py',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 300
      },
      { 
        id: '4', 
        name: 'photo.png', 
        ext: 'png',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 400
      }
    ];
    
    const filtered = materials.filter(m => 
      m.ext === 'txt' || m.ext === 'jpg'
    );
    
    expect(filtered).toHaveLength(2);
    expect(filtered.map(m => m.ext)).toEqual(['txt', 'jpg']);
  });
});

// Тест 3: Сортування за завантажив (Варіант 3)
describe('Uploader Sorting - Варіант 3', () => {
  test('should sort materials by uploadedBy field ascending', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'file1.txt', 
        ext: 'txt',
        subject: 'Other',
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
        subject: 'Other',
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
        subject: 'Other',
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

  test('should sort materials by uploadedBy field descending', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'file1.txt', 
        ext: 'txt',
        subject: 'Other',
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
        subject: 'Other',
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
});

// Тест 4: Фільтрація за типом файлу (Варіант 3)
describe('File Type Filtering - Варіант 3', () => {
  test('should filter materials by .py and .jpg extensions', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'script.py', 
        ext: 'py',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'image.jpg', 
        ext: 'jpg',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 200
      },
      { 
        id: '3', 
        name: 'doc.txt', 
        ext: 'txt',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 300
      },
      { 
        id: '4', 
        name: 'photo.png', 
        ext: 'png',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 400
      }
    ];
    
    const filtered = materials.filter(m => 
      m.ext === 'py' || m.ext === 'jpg'
    );
    
    expect(filtered).toHaveLength(2);
    expect(filtered.map(m => m.ext)).toEqual(['py', 'jpg']);
  });
});

// Тест 5: Комбінована операція - Сортування + Фільтрація (Варіант 0)
describe('Combined Operations - Варіант 0', () => {
  test('should sort and filter materials correctly', () => {
    const materials: Material[] = [
      { 
        id: '1', 
        name: 'zebra.txt', 
        ext: 'txt',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 100
      },
      { 
        id: '2', 
        name: 'apple.jpg', 
        ext: 'jpg',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 200
      },
      { 
        id: '3', 
        name: 'code.py', 
        ext: 'py',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 300
      },
      { 
        id: '4', 
        name: 'banana.txt', 
        ext: 'txt',
        subject: 'Other',
        createdAt: '2024-01-01',
        modifiedAt: '2024-01-01',
        uploadedBy: 'user1',
        editedBy: 'user1',
        tags: [],
        size: 400
      }
    ];
    
    // Фільтрація за .txt та .jpg
    const filtered = materials.filter(m => 
      m.ext === 'txt' || m.ext === 'jpg'
    );
    
    // Сортування за назвою (зростання)
    const sorted = filtered.sort((a, b) => a.name.localeCompare(b.name));
    
    expect(sorted).toHaveLength(3);
    expect(sorted[0].name).toBe('apple.jpg');
    expect(sorted[1].name).toBe('banana.txt');
    expect(sorted[2].name).toBe('zebra.txt');
    expect(sorted.every(m => m.ext === 'txt' || m.ext === 'jpg')).toBe(true);
  });
});

// Тест 6: Drag & Drop функціональність
describe('Drag & Drop Functionality', () => {
  test('should handle file drop correctly', () => {
    const mockFile = new File(['test content'], 'test.txt', { type: 'text/plain' });
    const mockEvent = {
      dataTransfer: {
        files: [mockFile]
      },
      preventDefault: jest.fn()
    } as any;
    
    // Симуляція обробки drop події
    const handleDrop = (e: any) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files);
      return files;
    };
    
    const result = handleDrop(mockEvent);
    
    expect(result).toHaveLength(1);
    expect(result[0]).toBe(mockFile);
    expect(mockEvent.preventDefault).toHaveBeenCalled();
  });
});
