export interface Material {
  id: string;
  name: string;
  ext: 'txt' | 'pdf' | 'jpg' | 'png' | 'py' | 'java' | 'html' | 'xml' | 'cs' | 'js' | 'cpp' | 'c' | 'kt';
  subject: 'Math' | 'Programming' | 'Economics' | 'Other';
  fileType?: string; // ID of file type from catalogs
  createdAt: string; // ISO date
  modifiedAt: string; // ISO date
  uploadedBy: string;
  editedBy: string;
  dueDate?: string; // ISO date
  tags: string[];
  size: number; // bytes
  checksum?: string;
}

export interface PreviewResponse {
  kind: 'text' | 'image' | 'pdf';
  text?: string;
  base64?: string;
  mime?: string;
}

export interface SyncRequest {
  local: Array<{
    name: string;
    checksum: string;
  }>;
}

export interface SyncResponse {
  toUpload: string[];
  toDownload: string[];
  conflicts?: Array<{
    name: string;
    remoteChecksum?: string;
    localChecksum: string;
  }>;
}

export interface AuthResponse {
  token: string;
  user: string;
  role: 'admin' | 'student' | 'teacher';
  permissions: string[];
}

export interface MaterialsQuery {
  sort?: 'name' | 'createdAt' | 'modifiedAt' | 'uploadedBy' | 'editedBy' | 'ext' | 'subject' | 'dueDate';
  order?: 'asc' | 'desc';
  subject?: 'Math' | 'Programming' | 'Economics' | 'Other';
  ext?: string; // comma-separated extensions
  tag?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  fullName: string;
  role: 'admin' | 'student' | 'teacher';
  createdAt: string;
  lastLogin?: string;
  provider: 'local' | 'google';
  googleId?: string;
  avatar?: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  defaultSubject: string;
  favoriteSubjects: string[];
  defaultColumns: string[];
  notifications: {
    email: boolean;
    push: boolean;
    newMaterials: boolean;
    dueDateReminders: boolean;
  };
  language: string;
  timezone: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  adminId: string;
  adminName: string;
  students: string[]; // student usernames
  subjects: string[]; // subject names
  createdAt: string;
  isActive: boolean;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  groupId: string;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}
