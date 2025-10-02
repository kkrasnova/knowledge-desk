import { User } from '../types';
import { generateId } from '../utils';

export class GoogleAuthService {
  /**
   * Create or find user from Google profile
   */
  static createUserFromGoogleProfile(profile: any): User {
    const googleId = profile.id;
    const email = profile.emails?.[0]?.value || '';
    const name = profile.displayName || profile.name?.givenName || 'Google User';
    const avatar = profile.photos?.[0]?.value || '';

    // Generate username from email or use display name
    const username = email.split('@')[0] || name.toLowerCase().replace(/\s+/g, '_');

    return {
      id: generateId(),
      username: username,
      email: email,
      password: undefined, // No password for Google users
      fullName: name,
      role: 'student', // Default role for new Google users
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      provider: 'google',
      googleId: googleId,
      avatar: avatar,
      preferences: {
        theme: 'light',
        defaultSubject: 'Other',
        favoriteSubjects: [],
        defaultColumns: ['name', 'ext', 'subject', 'createdAt', 'uploadedBy'],
        notifications: {
          email: true,
          push: false,
          newMaterials: true,
          dueDateReminders: true
        },
        language: 'uk',
        timezone: 'Europe/Kiev'
      }
    };
  }

  /**
   * Update user's last login time
   */
  static updateLastLogin(user: User): User {
    return {
      ...user,
      lastLogin: new Date().toISOString()
    };
  }

  /**
   * Check if user exists by Google ID
   */
  static findUserByGoogleId(googleId: string, users: User[]): User | null {
    return users.find(user => user.googleId === googleId) || null;
  }

  /**
   * Check if user exists by email
   */
  static findUserByEmail(email: string, users: User[]): User | null {
    return users.find(user => user.email === email) || null;
  }
}
