import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import materialsRouter from './materials.router';
import groupsRouter from './groups.router';
import catalogsRouter from './catalogs.router';
import { AuthResponse } from './types';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Auth endpoint (mock)
app.post('/auth/login', (req, res) => {
  const { username, role } = req.body;
  
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  // Determine user role and permissions
  const userRole = role || (username === 'admin' ? 'admin' : 'student');
  const permissions = getPermissions(userRole);

  const response: AuthResponse = {
    token: 'mock-jwt-token-' + Date.now(),
    user: username,
    role: userRole,
    permissions: permissions
  };

  res.json(response);
});

// Helper function to get permissions based on role
function getPermissions(role: string): string[] {
  switch (role) {
    case 'admin':
      return [
        'materials:read',
        'materials:write',
        'materials:delete',
        'materials:manage',
        'users:read',
        'users:write',
        'users:delete',
        'sync:manage',
        'system:admin'
      ];
    case 'teacher':
      return [
        'materials:read',
        'materials:write',
        'sync:read'
      ];
    case 'student':
    default:
      return [
        'materials:read',
        'materials:write',
        'sync:read'
      ];
  }
}

// Extend Request interface for our app
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        username: string;
        email: string;
        fullName: string;
        role: 'admin' | 'student' | 'teacher';
        permissions: string[];
        provider?: 'local' | 'google';
        googleId?: string;
        avatar?: string;
      };
    }
  }
}

// Helper function to check if user can modify material
const canModifyMaterial = (user: any, material: any): boolean => {
  if (user.role === 'admin') return true;
  return material.uploadedBy === user.username;
};

// Middleware for role-based access control
app.use((req, res, next) => {
  // Mock user context (in real app, this would come from JWT)
  req.user = {
    id: '1',
    username: req.headers['x-user'] as string || 'student',
    email: `${req.headers['x-user'] || 'student'}@knowledge-desk.com`,
    fullName: req.headers['x-user'] as string || 'Student',
    role: (req.headers['x-role'] as 'admin' | 'student' | 'teacher') || 'student',
    permissions: getPermissions(req.headers['x-role'] as string || 'student')
  };
  next();
});

// Materials routes
app.use('/materials', materialsRouter);

// Catalogs routes
app.use('/catalogs', catalogsRouter);

// Groups routes
app.use('/groups', groupsRouter);

// Google OAuth routes - Mock for demo (works without Google Cloud issues)
app.get('/auth/google', (req, res) => {
  // Mock Google OAuth - simulate Google login flow
  const userData = {
    id: 'google-user-' + Date.now(),
    username: 'googleuser',
    email: 'user@gmail.com',
    fullName: 'Google User',
    role: 'student',
    avatar: 'https://via.placeholder.com/40',
    provider: 'google'
  };
  
  // Simulate Google OAuth flow by redirecting to callback
  res.redirect(`http://localhost:3001/auth/google/callback?code=mock-google-code&user=${encodeURIComponent(JSON.stringify(userData))}`);
});

app.get('/auth/google/callback', async (req, res) => {
  try {
    const { code, user } = req.query;
    
    if (!code) {
      return res.redirect('http://localhost:5178/?error=no_code');
    }
    
    // If user data is passed from mock, use it directly
    if (user) {
      const userData = JSON.parse(decodeURIComponent(user as string));
      res.redirect(`http://localhost:5178/?token=google-oauth-token&user=${encodeURIComponent(JSON.stringify(userData))}`);
      return;
    }
    
    // For demo purposes, simulate successful Google login
    const userData = {
      id: 'google-user-' + Date.now(),
      username: 'googleuser',
      email: 'user@gmail.com',
      fullName: 'Google User',
      role: 'student',
      avatar: 'https://via.placeholder.com/40',
      provider: 'google'
    };
    
    // Redirect back to client with user data
    res.redirect(`http://localhost:5178/?token=google-oauth-token&user=${encodeURIComponent(JSON.stringify(userData))}`);
    
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    res.redirect('http://localhost:5178/?error=oauth_failed');
  }
});

// app.use('/auth', googleAuthRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Settings endpoints
app.get('/settings/sorting', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const settingsFile = path.join(__dirname, '../data/sorting-settings.json');
    
    if (fs.existsSync(settingsFile)) {
      const settings = JSON.parse(fs.readFileSync(settingsFile, 'utf-8'));
      res.json(settings);
    } else {
      // Return default settings
      const defaultSettings = {
        fields: {
          name: true,
          subject: true,
          dueDate: true,
          createdAt: true,
          modifiedAt: true,
          uploadedBy: true,
          editedBy: true,
          fileType: true
        },
        order: 'asc',
        options: {
          showSize: true,
          showTags: true,
          groupBySubject: false
        }
      };
      res.json(defaultSettings);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to load sorting settings' });
  }
});

app.post('/settings/sorting', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const settingsFile = path.join(__dirname, '../data/sorting-settings.json');
    
    // Ensure data directory exists
    const dataDir = path.dirname(settingsFile);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    fs.writeFileSync(settingsFile, JSON.stringify(req.body, null, 2));
    res.json({ success: true, message: 'Sorting settings saved successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save sorting settings' });
  }
});

// Функція для запуску сервера
export function startServer(port?: number): void {
  const serverPort = port || PORT;
  
  app.listen(serverPort, () => {
    console.log(`Server running on port ${serverPort}`);
    console.log(`Health check: http://localhost:${serverPort}/health`);
  });
}

// Запускаємо сервер тільки якщо файл запущений напряму
if (require.main === module) {
  startServer();
}
