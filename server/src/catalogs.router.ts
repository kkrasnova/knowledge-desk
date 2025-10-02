import { Router, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();

// File path for catalogs storage
const CATALOGS_FILE = path.join(__dirname, '../data/catalogs.json');

// Initialize catalogs file if it doesn't exist
const initializeCatalogs = () => {
  if (!fs.existsSync(CATALOGS_FILE)) {
    const defaultCatalogs = {
      subjects: [
        { id: 'programming', name: '💻 Програмування', color: '#3B82F6' },
        { id: 'math', name: '🧮 Математика', color: '#10B981' },
        { id: 'physics', name: '⚛️ Фізика', color: '#F59E0B' },
        { id: 'economics', name: '💰 Економіка', color: '#8B5CF6' },
        { id: 'history', name: '📜 Історія', color: '#EF4444' },
        { id: 'literature', name: '📖 Література', color: '#06B6D4' },
        { id: 'other', name: '📄 Інше', color: '#6B7280' }
      ],
      tags: [
        { id: 'important', name: 'Важливий', color: '#EF4444' },
        { id: 'project', name: 'Проект', color: '#8B5CF6' },
        { id: 'homework', name: 'Домашнє завдання', color: '#10B981' },
        { id: 'exam', name: 'Екзамен', color: '#F59E0B' }
      ],
      fileTypes: [
        { id: 'pdf', name: 'PDF', extensions: ['pdf'], color: '#EF4444' },
        { id: 'image', name: 'Зображення', extensions: ['jpg', 'png', 'jpeg', 'gif'], color: '#10B981' },
        { id: 'document', name: 'Документ', extensions: ['doc', 'docx', 'txt', 'rtf'], color: '#3B82F6' },
        { id: 'code', name: 'Код', extensions: ['js', 'ts', 'py', 'java', 'cpp', 'html', 'css'], color: '#F59E0B' },
        { id: 'archive', name: 'Архів', extensions: ['zip', 'rar', '7z'], color: '#6B7280' }
      ]
    };
    
    // Ensure data directory exists
    const dataDir = path.dirname(CATALOGS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    fs.writeFileSync(CATALOGS_FILE, JSON.stringify(defaultCatalogs, null, 2), 'utf-8');
  }
};

// Load catalogs from file
const loadCatalogs = () => {
  if (fs.existsSync(CATALOGS_FILE)) {
    const data = fs.readFileSync(CATALOGS_FILE, 'utf-8');
    return JSON.parse(data);
  }
  return { subjects: [], tags: [], fileTypes: [] };
};

// Save catalogs to file
const saveCatalogs = (catalogs: any) => {
  fs.writeFileSync(CATALOGS_FILE, JSON.stringify(catalogs, null, 2), 'utf-8');
};

// Initialize on startup
initializeCatalogs();

// GET all subjects
router.get('/subjects', (req, res) => {
  try {
    const catalogs = loadCatalogs();
    res.json(catalogs.subjects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load subjects' });
  }
});

// POST new subject
router.post('/subjects', (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name || !color) {
      return res.status(400).json({ error: 'Name and color are required' });
    }
    
    const catalogs = loadCatalogs();
    const newSubject = { 
      id: name.toLowerCase().replace(/\s/g, '_'), 
      name, 
      color 
    };
    catalogs.subjects.push(newSubject);
    saveCatalogs(catalogs);
    res.status(201).json(newSubject);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add subject' });
  }
});

// DELETE subject by id
router.delete('/subjects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const catalogs = loadCatalogs();
    const initialLength = catalogs.subjects.length;
    catalogs.subjects = catalogs.subjects.filter((s: any) => s.id !== id);
    
    if (catalogs.subjects.length < initialLength) {
      saveCatalogs(catalogs);
      res.json({ message: 'Subject deleted successfully' });
    } else {
      res.status(404).json({ error: 'Subject not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete subject' });
  }
});

// GET all tags
router.get('/tags', (req, res) => {
  try {
    const catalogs = loadCatalogs();
    res.json(catalogs.tags);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load tags' });
  }
});

// POST new tag
router.post('/tags', (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name || !color) {
      return res.status(400).json({ error: 'Name and color are required' });
    }
    
    const catalogs = loadCatalogs();
    const newTag = { 
      id: name.toLowerCase().replace(/\s/g, '_'), 
      name, 
      color 
    };
    catalogs.tags.push(newTag);
    saveCatalogs(catalogs);
    res.status(201).json(newTag);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add tag' });
  }
});

// DELETE tag by id
router.delete('/tags/:id', (req, res) => {
  try {
    const { id } = req.params;
    const catalogs = loadCatalogs();
    const initialLength = catalogs.tags.length;
    catalogs.tags = catalogs.tags.filter((t: any) => t.id !== id);
    
    if (catalogs.tags.length < initialLength) {
      saveCatalogs(catalogs);
      res.json({ message: 'Tag deleted successfully' });
    } else {
      res.status(404).json({ error: 'Tag not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete tag' });
  }
});

// GET all file types
router.get('/file-types', (req, res) => {
  try {
    const catalogs = loadCatalogs();
    res.json(catalogs.fileTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load file types' });
  }
});

// POST new file type
router.post('/file-types', (req, res) => {
  try {
    const { name, extensions, color } = req.body;
    if (!name || !extensions || !Array.isArray(extensions) || !color) {
      return res.status(400).json({ error: 'Name, extensions (array), and color are required' });
    }
    
    const catalogs = loadCatalogs();
    const newFileType = { 
      id: name.toLowerCase().replace(/\s/g, '_'), 
      name, 
      extensions, 
      color 
    };
    catalogs.fileTypes.push(newFileType);
    saveCatalogs(catalogs);
    res.status(201).json(newFileType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add file type' });
  }
});

// PUT endpoints for updating
router.put('/subjects/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, color } = req.body;
    if (!name || !color) {
      return res.status(400).json({ error: 'Name and color are required' });
    }
    
    const catalogs = loadCatalogs();
    const subjectIndex = catalogs.subjects.findIndex((s: any) => s.id === id);
    if (subjectIndex === -1) {
      return res.status(404).json({ error: 'Subject not found' });
    }
    
    catalogs.subjects[subjectIndex] = { id, name, color };
    saveCatalogs(catalogs);
    res.json(catalogs.subjects[subjectIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update subject' });
  }
});

router.put('/tags/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, color } = req.body;
    if (!name || !color) {
      return res.status(400).json({ error: 'Name and color are required' });
    }
    
    const catalogs = loadCatalogs();
    const tagIndex = catalogs.tags.findIndex((t: any) => t.id === id);
    if (tagIndex === -1) {
      return res.status(404).json({ error: 'Tag not found' });
    }
    
    catalogs.tags[tagIndex] = { id, name, color };
    saveCatalogs(catalogs);
    res.json(catalogs.tags[tagIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update tag' });
  }
});

router.put('/file-types/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, extensions, color } = req.body;
    if (!name || !extensions || !Array.isArray(extensions) || !color) {
      return res.status(400).json({ error: 'Name, extensions (array), and color are required' });
    }
    
    const catalogs = loadCatalogs();
    const fileTypeIndex = catalogs.fileTypes.findIndex((ft: any) => ft.id === id);
    if (fileTypeIndex === -1) {
      return res.status(404).json({ error: 'File type not found' });
    }
    
    catalogs.fileTypes[fileTypeIndex] = { id, name, extensions, color };
    saveCatalogs(catalogs);
    res.json(catalogs.fileTypes[fileTypeIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update file type' });
  }
});

// DELETE file type by id
router.delete('/file-types/:id', (req, res) => {
  try {
    const { id } = req.params;
    const catalogs = loadCatalogs();
    const initialLength = catalogs.fileTypes.length;
    catalogs.fileTypes = catalogs.fileTypes.filter((ft: any) => ft.id !== id);
    
    if (catalogs.fileTypes.length < initialLength) {
      saveCatalogs(catalogs);
      res.json({ message: 'File type deleted successfully' });
    } else {
      res.status(404).json({ error: 'File type not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete file type' });
  }
});

export default router;