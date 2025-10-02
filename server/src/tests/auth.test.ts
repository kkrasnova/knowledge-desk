import request from 'supertest';
import express from 'express';

// Create test app for auth
const app = express();
app.use(express.json());

// Mock auth endpoint
app.post('/auth/login', (req, res) => {
  const { username, role } = req.body;

  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  const userRole = role || (username === 'admin' ? 'admin' : 'student');
  
  const permissions = getPermissions(userRole);

  const response = {
    token: 'mock-jwt-token-' + Date.now(),
    user: username,
    role: userRole,
    permissions: permissions
  };

  res.json(response);
});

function getPermissions(role: string): string[] {
  switch (role) {
    case 'admin':
      return [
        'materials:read', 'materials:write', 'materials:delete', 'materials:manage',
        'users:read', 'users:write', 'users:delete', 'sync:manage', 'system:admin',
        'groups:read', 'groups:write', 'groups:delete', 'subjects:read', 'subjects:write', 'subjects:delete'
      ];
    case 'teacher':
      return [
        'materials:read', 'materials:write', 'materials:delete', 'users:read', 'sync:read',
        'groups:read', 'subjects:read'
      ];
    case 'student':
    default:
      return [
        'materials:read', 'materials:write', 'sync:read',
        'groups:read', 'subjects:read'
      ];
  }
}

describe('Authentication Tests', () => {
  describe('POST /auth/login', () => {
    it('should login admin user with correct permissions', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({ username: 'admin', role: 'admin' })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user', 'admin');
      expect(response.body).toHaveProperty('role', 'admin');
      expect(response.body.permissions).toContain('system:admin');
      expect(response.body.permissions).toContain('materials:manage');
    });

    it('should login student user with limited permissions', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({ username: 'student', role: 'student' })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user', 'student');
      expect(response.body).toHaveProperty('role', 'student');
      expect(response.body.permissions).toContain('materials:read');
      expect(response.body.permissions).toContain('materials:write');
      expect(response.body.permissions).not.toContain('system:admin');
    });

    it('should login teacher user with teacher permissions', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({ username: 'teacher', role: 'teacher' })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user', 'teacher');
      expect(response.body).toHaveProperty('role', 'teacher');
      expect(response.body.permissions).toContain('materials:delete');
      expect(response.body.permissions).toContain('users:read');
      expect(response.body.permissions).not.toContain('system:admin');
    });

    it('should return error for missing username', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({ role: 'student' })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Username is required');
    });

    it('should default to student role when no role provided', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({ username: 'testuser' })
        .expect(200);

      expect(response.body).toHaveProperty('role', 'student');
      expect(response.body.permissions).toEqual([
        'materials:read', 'materials:write', 'sync:read',
        'groups:read', 'subjects:read'
      ]);
    });
  });
});
