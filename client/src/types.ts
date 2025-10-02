export interface Material {
  id: string;
  name: string;
  ext: 'txt' | 'pdf' | 'jpg' | 'png' | 'py' | 'java' | 'html' | 'xml' | 'cs' | 'js' | 'cpp' | 'c' | 'kt';
  subject: 'Math' | 'Programming' | 'Economics' | 'Other';
  fileType?: string; // ID of file type from catalogs
  createdAt: string;
  modifiedAt: string;
  uploadedBy: string;
  editedBy: string;
  dueDate?: string;
  tags: string[];
  size: number;
  checksum?: string;
}

export interface PreviewResponse {
  kind: 'text' | 'image' | 'pdf';
  text?: string;
  base64?: string;
  mime?: string;
}

export interface MaterialsQuery {
  sort?: 'name' | 'createdAt' | 'modifiedAt' | 'uploadedBy' | 'editedBy' | 'ext' | 'subject' | 'dueDate';
  order?: 'asc' | 'desc';
  subject?: 'Math' | 'Programming' | 'Economics' | 'Other';
  ext?: string;
  tag?: string;
}

export interface UploadData {
  file: File;
  subject: string;
  tags: string[];
  dueDate?: string;
  uploadedBy: string;
}

export interface AuthResponse {
  token: string;
  user: string;
  role: 'admin' | 'student' | 'teacher';
  permissions: string[];
}

export interface User {
  username: string;
  role: 'admin' | 'student' | 'teacher';
  permissions: string[];
}
