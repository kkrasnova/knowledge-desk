import { Router, Request, Response } from 'express';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { googleConfig } from '../config/google.config';
import { GoogleAuthService } from '../services/google-auth.service';
import { User } from '../types';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const router = Router();
const USERS_FILE = join(__dirname, '../../data/users.json');

// Load users from file
const loadUsers = (): User[] => {
  try {
    if (existsSync(USERS_FILE)) {
      const data = readFileSync(USERS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading users:', error);
  }
  return [];
};

// Save users to file
const saveUsers = (users: User[]): void => {
  try {
    writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error saving users:', error);
  }
};

// Configure Google OAuth strategy
passport.use(new GoogleStrategy(googleConfig, async (accessToken, refreshToken, profile, done) => {
  try {
    const users = loadUsers();
    
    // Check if user exists by Google ID
    let user = GoogleAuthService.findUserByGoogleId(profile.id, users);
    
    if (user) {
      // Update last login
      user = GoogleAuthService.updateLastLogin(user);
      const userIndex = users.findIndex(u => u.id === user!.id);
      if (userIndex !== -1) {
        users[userIndex] = user;
        saveUsers(users);
      }
    } else {
      // Check if user exists by email
      const existingUser = GoogleAuthService.findUserByEmail(profile.emails?.[0]?.value || '', users);
      
      if (existingUser) {
        // Link Google account to existing user
        existingUser.googleId = profile.id;
        existingUser.avatar = profile.photos?.[0]?.value || existingUser.avatar;
        existingUser.lastLogin = new Date().toISOString();
        
        const userIndex = users.findIndex(u => u.id === existingUser.id);
        if (userIndex !== -1) {
          users[userIndex] = existingUser;
          saveUsers(users);
        }
        user = existingUser;
      } else {
        // Create new user
        user = GoogleAuthService.createUserFromGoogleProfile(profile);
        users.push(user);
        saveUsers(users);
      }
    }
    
    return done(null, user);
  } catch (error) {
    console.error('Google OAuth error:', error);
    return done(error, false);
  }
}));

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser((id: string, done) => {
  try {
    const users = loadUsers();
    const user = users.find(u => u.id === id);
    done(null, user || null);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth routes
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req: Request, res: Response) => {
    // Successful authentication, redirect to frontend
    const user = req.user as any;
    const token = 'google-jwt-token-' + Date.now();
    
    // Redirect to frontend with token
    res.redirect(`http://localhost:5177/?token=${token}&user=${encodeURIComponent(JSON.stringify({
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      provider: user.provider
    }))}`);
  }
);

// Get current user info
router.get('/me', (req: Request, res: Response) => {
  if (req.user) {
    res.json(req.user);
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
});

// Logout
router.post('/logout', (req: Request, res: Response) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logged out successfully' });
  });
});

export default router;
