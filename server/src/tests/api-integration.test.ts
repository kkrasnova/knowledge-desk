import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import cors from 'cors';

// Мок сервера для тестування
const createMockServer = () => {
  const app = express();
  app.use(cors());
  app.use(express.json());
  
  // Мок роути
  app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });
  
  app.post('/auth/login', (req, res) => {
    const { username, role } = req.body;
    
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }
    
    const userRole = role || (username === 'admin' ? 'admin' : 'student');
    const permissions = getPermissions(userRole);
    
    res.json({
      token: 'mock-jwt-token-' + Date.now(),
      user: username,
      role: userRole,
      permissions: permissions
    });
  });
  
  app.get('/materials', (req, res) => {
    const mockMaterials = [
      {
        id: '1',
        name: 'Lecture 1',
        ext: 'txt',
        subject: 'Math',
        createdAt: '2024-01-01T10:00:00Z',
        uploadedBy: 'student1',
        size: 1024
      },
      {
        id: '2',
        name: 'Assignment 1',
        ext: 'py',
        subject: 'Programming',
        createdAt: '2024-01-02T10:00:00Z',
        uploadedBy: 'student2',
        size: 2048
      }
    ];
    res.json(mockMaterials);
  });
  
  app.post('/materials', (req, res) => {
    const { name, ext, subject } = req.body;
    
    if (!name || !ext || !subject) {
      return res.status(400).json({ error: 'Name, ext, and subject are required' });
    }
    
    const newMaterial = {
      id: Date.now().toString(),
      name,
      ext,
      subject,
      createdAt: new Date().toISOString(),
      uploadedBy: 'test-user',
      size: 1024
    };
    
    res.status(201).json(newMaterial);
  });
  
  return app;
};

// Допоміжна функція для отримання дозволів
function getPermissions(role: string): string[] {
  switch (role) {
    case 'admin':
      return ['materials:read', 'materials:write', 'materials:delete', 'materials:manage'];
    case 'teacher':
      return ['materials:read', 'materials:write'];
    case 'student':
    default:
      return ['materials:read', 'materials:write'];
  }
}

describe('API Integration Tests', () => {
  let app: express.Application;
  
  beforeEach(() => {
    app = createMockServer();
  });
  
  afterEach(() => {
    // Очищення після тестів
  });
  
  // Тест 1: Перевірка health check
  it('should return health status', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);
    
    expect(response.body.status).toBe('OK');
    expect(response.body.timestamp).toBeDefined();
  });
  
  // Тест 2: Успішний логін
  it('should login successfully with valid credentials', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ username: 'admin', role: 'admin' })
      .expect(200);
    
    expect(response.body.token).toBeDefined();
    expect(response.body.user).toBe('admin');
    expect(response.body.role).toBe('admin');
    expect(response.body.permissions).toContain('materials:manage');
  });
  
  // Тест 3: Логін студента
  it('should login student with limited permissions', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ username: 'student', role: 'student' })
      .expect(200);
    
    expect(response.body.user).toBe('student');
    expect(response.body.role).toBe('student');
    expect(response.body.permissions).toContain('materials:read');
    expect(response.body.permissions).not.toContain('materials:manage');
  });
  
  // Тест 4: Помилка при відсутності username
  it('should return error for missing username', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({})
      .expect(400);
    
    expect(response.body.error).toBe('Username is required');
  });
  
  // Тест 5: Отримання списку матеріалів
  it('should return materials list', async () => {
    const response = await request(app)
      .get('/materials')
      .expect(200);
    
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(2);
    expect(response.body[0]).toHaveProperty('id');
    expect(response.body[0]).toHaveProperty('name');
    expect(response.body[0]).toHaveProperty('ext');
  });
  
  // Тест 6: Створення нового матеріалу
  it('should create new material', async () => {
    const newMaterial = {
      name: 'Test Document',
      ext: 'txt',
      subject: 'Test Subject'
    };
    
    const response = await request(app)
      .post('/materials')
      .send(newMaterial)
      .expect(201);
    
    expect(response.body.name).toBe('Test Document');
    expect(response.body.ext).toBe('txt');
    expect(response.body.subject).toBe('Test Subject');
    expect(response.body.id).toBeDefined();
    expect(response.body.createdAt).toBeDefined();
  });
  
  // Тест 7: Помилка при створенні матеріалу без обов'язкових полів
  it('should return error for missing required fields', async () => {
    const response = await request(app)
      .post('/materials')
      .send({ name: 'Test' })
      .expect(400);
    
    expect(response.body.error).toBe('Name, ext, and subject are required');
  });
  
  // Тест 8: Перевірка CORS
  it('should handle CORS headers', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);
    
    expect(response.headers['access-control-allow-origin']).toBeDefined();
  });
  
  // Тест 9: Перевірка JSON парсингу
  it('should parse JSON request body', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ username: 'test', role: 'student' })
      .expect(200);
    
    expect(response.body.user).toBe('test');
    expect(response.body.role).toBe('student');
  });
  
  // Тест 10: Перевірка обробки невідомих маршрутів
  it('should handle unknown routes', async () => {
    const response = await request(app)
      .get('/unknown-route')
      .expect(404);
    
    expect(response.status).toBe(404);
  });
});
