import request from 'supertest';
import express from 'express';
import materialsRouter from '../materials.router';
import groupsRouter from '../groups.router';

// Create test app
const app = express();
app.use(express.json());
app.use('/materials', materialsRouter);
app.use('/groups', groupsRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Mock middleware for user context
app.use((req, res, next) => {
  req.user = {
    id: '1',
    username: 'testuser',
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'admin',
    permissions: [
      'materials:read', 'materials:write', 'materials:delete', 'materials:manage',
      'users:read', 'users:write', 'users:delete', 'sync:manage', 'system:admin',
      'groups:read', 'groups:write', 'groups:delete', 'subjects:read', 'subjects:write', 'subjects:delete'
    ]
  };
  next();
});

describe('API Endpoints Tests', () => {
  describe('GET /materials', () => {
    it('should return materials list', async () => {
      const response = await request(app)
        .get('/materials')
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
    });

    it('should filter materials by extension', async () => {
      const response = await request(app)
        .get('/materials?ext=html')
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      // All returned materials should have html extension
      response.body.forEach((material: any) => {
        expect(material.ext).toBe('html');
      });
    });

    it('should handle sorting parameters', async () => {
      const response = await request(app)
        .get('/materials?sortBy=uploadedBy&sortOrder=asc')
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
    });
  });

  describe('POST /materials/upload', () => {
    it('should handle file upload', async () => {
      const response = await request(app)
        .post('/materials/upload')
        .attach('file', Buffer.from('test content'), 'test.html')
        .field('subject', 'Test Subject')
        .field('dueDate', '2025-12-31')
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'test.html');
    });
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
    });
  });
});
