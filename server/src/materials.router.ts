import { Router, Request, Response } from 'express';
import multer from 'multer';
import { MetaRepository } from './storage/meta.repo';
import { FileSystemRepository } from './storage/fs.repo';
import { PreviewService } from './preview.service';
import { SyncService } from './sync.service';
import { Material, MaterialsQuery, PreviewResponse, SyncRequest } from './types';
import { generateId, getFileExtension, isValidExtension, sortMaterials, filterMaterials } from './utils';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();
const metaRepo = new MetaRepository();
const fsRepo = new FileSystemRepository();
const previewService = new PreviewService();
const syncService = new SyncService();

// Function to determine file type from extension
const getFileTypeFromExtension = (ext: string): string => {
  const catalogsFile = path.join(__dirname, '../data/catalogs.json');
  if (!fs.existsSync(catalogsFile)) return 'other';
  
  try {
    const catalogs = JSON.parse(fs.readFileSync(catalogsFile, 'utf-8'));
    for (const fileType of catalogs.fileTypes || []) {
      if (fileType.extensions && fileType.extensions.includes(ext.toLowerCase())) {
        return fileType.id;
      }
    }
  } catch (error) {
    console.error('Error reading catalogs:', error);
  }
  
  return 'other';
};

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// GET /materials - List materials with sorting and filtering
router.get('/', (req: Request, res: Response) => {
  try {
    const query: MaterialsQuery = req.query as any;
    let materials = metaRepo.getAll();

    // Apply filters
    const filters: any = {};
    if (query.subject) filters.subject = query.subject;
    if (query.ext && query.ext.toLowerCase() !== 'all') {
      filters.ext = query.ext
        .split(',')
        .map(ext => ext.trim().toLowerCase())
        .filter(Boolean);
    }
    if (query.tag) filters.tag = query.tag;

    materials = filterMaterials(materials, filters);

    // Apply sorting
    if (query.sort) {
      materials = sortMaterials(materials, query.sort, query.order || 'asc');
    }

    res.json(materials);
  } catch (error) {
    console.error('Error getting materials:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /materials/upload - Upload new material
router.post('/upload', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { subject, tags, dueDate, uploadedBy } = req.body;
    const ext = getFileExtension(req.file.originalname);
    
    if (!isValidExtension(ext)) {
      return res.status(400).json({ error: 'Invalid file type' });
    }

    const id = generateId();
    const now = new Date().toISOString();
    const fileType = getFileTypeFromExtension(ext);
    
    const material: Material = {
      id,
      name: req.file.originalname,
      ext: ext as any,
      subject: subject || 'Other',
      fileType: fileType,
      createdAt: now,
      modifiedAt: now,
      uploadedBy: uploadedBy || 'Unknown',
      editedBy: uploadedBy || 'Unknown',
      dueDate: dueDate || undefined,
      tags: tags ? tags.split(',').map((tag: string) => tag.trim()) : [],
      size: req.file.size
    };

    // Save file and generate thumbnail
    fsRepo.saveFile(id, ext, req.file.buffer);
    if (['jpg', 'png'].includes(ext)) {
      await fsRepo.generateThumbnail(id, ext, req.file.buffer);
    }

    // Save metadata
    metaRepo.add(material);

    res.json(material);
  } catch (error) {
    console.error('Error uploading material:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /materials/:id/preview - Get preview of material
router.get('/:id/preview', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const material = metaRepo.getById(id);
    
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    // For demo purposes, return a simple text preview
    const preview: PreviewResponse = {
      kind: 'text',
      text: `Preview of ${material.name}\n\nFile type: ${material.ext}\nSize: ${material.size || 'Unknown'}\nUploaded by: ${material.uploadedBy}\nCreated: ${material.createdAt}\n\nThis is a demo preview. In a real application, this would show the actual file content.`
    };

    res.json(preview);
  } catch (error) {
    console.error('Error getting preview:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /materials/:id/download - Download material
router.get('/:id/download', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const material = metaRepo.getById(id);
    
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    const buffer = fsRepo.getFile(id, material.ext);
    if (!buffer) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.setHeader('Content-Disposition', `attachment; filename="${material.name}"`);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.send(buffer);
  } catch (error) {
    console.error('Error downloading material:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /materials/:id - Update material metadata
router.patch('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const success = metaRepo.update(id, updates);
    if (!success) {
      return res.status(404).json({ error: 'Material not found' });
    }

    const updatedMaterial = metaRepo.getById(id);
    res.json(updatedMaterial);
  } catch (error) {
    console.error('Error updating material:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /materials/:id - Delete material
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const material = metaRepo.getById(id);
    
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    // Check if user can delete this material
    if (req.user?.role !== 'admin' && 
        material.uploadedBy !== req.user?.username) {
      console.log('Access denied for user:', req.user?.username, 'to delete material:', id);
      return res.status(403).json({ error: 'Access denied. You can only delete your own materials.' });
    }

    // Delete file and thumbnail
    fsRepo.deleteFile(id, material.ext);
    fsRepo.deleteThumbnail(id);

    // Delete metadata
    const success = metaRepo.delete(id);
    if (!success) {
      return res.status(500).json({ error: 'Failed to delete material' });
    }

    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    console.error('Error deleting material:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /materials/sync - Sync materials with local folder
router.post('/sync', (req: Request, res: Response) => {
  try {
    const syncRequest: SyncRequest = req.body;
    const syncResponse = syncService.compareFiles(syncRequest.local);
    res.json(syncResponse);
  } catch (error) {
    console.error('Error syncing materials:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /materials/sync/status - Get sync status
router.get('/sync/status', (req: Request, res: Response) => {
  try {
    const status = syncService.getSyncStatus();
    res.json(status);
  } catch (error) {
    console.error('Error getting sync status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /materials/sync/file - Sync specific file
router.post('/sync/file', (req: Request, res: Response) => {
  try {
    const { fileName, action } = req.body;
    
    if (!fileName || !action || !['upload', 'download'].includes(action)) {
      return res.status(400).json({ error: 'Invalid request parameters' });
    }

    syncService.syncFile(fileName, action).then(success => {
      if (success) {
        res.json({ message: `File ${fileName} synced successfully` });
      } else {
        res.status(500).json({ error: 'Failed to sync file' });
      }
    });
  } catch (error) {
    console.error('Error syncing file:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /materials/:id - Update material metadata
router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, subject, tags, dueDate } = req.body;

    console.log('Updating material:', id, 'with data:', { name, subject, tags, dueDate });

    const material = metaRepo.getById(id);
    if (!material) {
      console.log('Material not found:', id);
      return res.status(404).json({ error: 'Material not found' });
    }

    // Check if user can modify this material
    console.log('PUT /materials/:id - User check:', {
      userRole: req.user?.role,
      userUsername: req.user?.username,
      materialUploadedBy: material.uploadedBy,
      isAdmin: req.user?.role === 'admin',
      canEdit: req.user?.role === 'admin' || material.uploadedBy === req.user?.username || material.uploadedBy === 'Unknown' || material.uploadedBy === 'Guest'
    });
    
    // Allow editing for admin, own materials, or materials uploaded by Unknown/Guest
    if (req.user?.role !== 'admin' && 
        material.uploadedBy !== req.user?.username && 
        material.uploadedBy !== 'Unknown' && 
        material.uploadedBy !== 'Guest') {
      console.log('Access denied for user:', req.user?.username, 'to material:', id);
      return res.status(403).json({ error: 'Access denied. You can only edit your own materials.' });
    }

    // Update material properties
    const updatedMaterial: Material = {
      ...material,
      name: name || material.name,
      subject: subject || material.subject,
      tags: tags || material.tags,
      dueDate: dueDate || material.dueDate,
      modifiedAt: new Date().toISOString(),
      editedBy: req.user?.username || 'Unknown'
    };

    console.log('Updated material:', updatedMaterial);
    metaRepo.update(id, updatedMaterial);
    res.json(updatedMaterial);
  } catch (error) {
    console.error('Error updating material:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
