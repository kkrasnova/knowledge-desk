import axios from 'axios';
import { Material, PreviewResponse, MaterialsQuery, UploadData } from '../types';

const API_BASE_URL = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Function to set user headers
export const setUserHeaders = (user: any) => {
  if (user) {
    console.log('Setting user headers:', user);
    api.defaults.headers['x-user'] = user.username;
    api.defaults.headers['x-role'] = user.role;
    console.log('Headers set:', {
      'x-user': api.defaults.headers['x-user'],
      'x-role': api.defaults.headers['x-role']
    });
  }
};

export const authApi = {
  login: async (username: string) => {
    const response = await api.post('/auth/login', { username });
    return response.data;
  },
};

export const materialsApi = {
  getAll: async (query?: MaterialsQuery): Promise<Material[]> => {
    const params = new URLSearchParams();
    if (query?.sort) params.append('sort', query.sort);
    if (query?.order) params.append('order', query.order);
    if (query?.subject) params.append('subject', query.subject);
    if (query?.ext) params.append('ext', query.ext);
    if (query?.tag) params.append('tag', query.tag);

    const response = await api.get(`/materials?${params.toString()}`);
    return response.data;
  },

  upload: async (data: UploadData): Promise<Material> => {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('subject', data.subject);
    formData.append('tags', data.tags.join(','));
    formData.append('uploadedBy', data.uploadedBy);
    if (data.dueDate) formData.append('dueDate', data.dueDate);

    const response = await api.post('/materials/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getPreview: async (id: string): Promise<PreviewResponse> => {
    const response = await api.get(`/materials/${id}/preview`);
    return response.data;
  },

  download: async (id: string): Promise<Blob> => {
    const response = await api.get(`/materials/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  update: async (id: string, updates: Partial<Material>): Promise<Material> => {
    const response = await api.put(`/materials/${id}`, updates);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/materials/${id}`);
  },

  // Sync API methods
  sync: async (localFiles: Array<{ name: string; checksum: string }>) => {
    const response = await api.post('/materials/sync', { local: localFiles });
    return response.data;
  },

  getSyncStatus: async () => {
    const response = await api.get('/materials/sync/status');
    return response.data;
  },

  syncFile: async (fileName: string, action: 'upload' | 'download') => {
    const response = await api.post('/materials/sync/file', { fileName, action });
    return response.data;
  },

  // Sorting settings API
  getSortingSettings: async () => {
    const response = await api.get('/settings/sorting');
    return response.data;
  },

  saveSortingSettings: async (settings: any) => {
    const response = await api.post('/settings/sorting', settings);
    return response.data;
  },
};

export const catalogsApi = {
  getSubjects: async () => {
    const response = await api.get('/catalogs/subjects');
    return response.data;
  },

  getTags: async () => {
    const response = await api.get('/catalogs/tags');
    return response.data;
  },

  getFileTypes: async () => {
    const response = await api.get('/catalogs/file-types');
    return response.data;
  },

  addSubject: async (name: string, color: string) => {
    const response = await api.post('/catalogs/subjects', { name, color });
    return response.data;
  },

  addTag: async (name: string, color: string) => {
    const response = await api.post('/catalogs/tags', { name, color });
    return response.data;
  },

  addFileType: async (name: string, extensions: string[], color: string) => {
    const response = await api.post('/catalogs/file-types', { name, extensions, color });
    return response.data;
  },

  updateSubject: async (id: string, name: string, color: string) => {
    const response = await api.put(`/catalogs/subjects/${id}`, { name, color });
    return response.data;
  },

  updateTag: async (id: string, name: string, color: string) => {
    const response = await api.put(`/catalogs/tags/${id}`, { name, color });
    return response.data;
  },

  updateFileType: async (id: string, name: string, extensions: string[], color: string) => {
    const response = await api.put(`/catalogs/file-types/${id}`, { name, extensions, color });
    return response.data;
  },

  deleteSubject: async (id: string) => {
    await api.delete(`/catalogs/subjects/${id}`);
  },

  deleteTag: async (id: string) => {
    await api.delete(`/catalogs/tags/${id}`);
  },

  deleteFileType: async (id: string) => {
    await api.delete(`/catalogs/file-types/${id}`);
  },

  // Sorting settings API
  getSortingSettings: async () => {
    const response = await api.get('/settings/sorting');
    return response.data;
  },

  saveSortingSettings: async (settings: any) => {
    const response = await api.post('/settings/sorting', settings);
    return response.data;
  },
};
