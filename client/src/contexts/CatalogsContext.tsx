import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { catalogsApi } from '../lib/api';

interface CatalogItem {
  id: string;
  name: string;
  color?: string;
  extensions?: string[];
}

interface CatalogsData {
  subjects: CatalogItem[];
  tags: CatalogItem[];
  fileTypes: CatalogItem[];
}

interface CatalogsContextType {
  catalogs: CatalogsData;
  loading: boolean;
  error: string | null;
  refreshCatalogs: () => Promise<void>;
  addSubject: (name: string, color: string) => Promise<void>;
  addTag: (name: string, color: string) => Promise<void>;
  addFileType: (name: string, extensions: string[], color: string) => Promise<void>;
  updateSubject: (id: string, name: string, color: string) => Promise<void>;
  updateTag: (id: string, name: string, color: string) => Promise<void>;
  updateFileType: (id: string, name: string, extensions: string[], color: string) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;
  deleteFileType: (id: string) => Promise<void>;
}

const CatalogsContext = createContext<CatalogsContextType | undefined>(undefined);

interface CatalogsProviderProps {
  children: ReactNode;
}

export const CatalogsProvider: React.FC<CatalogsProviderProps> = ({ children }) => {
  const [catalogs, setCatalogs] = useState<CatalogsData>({
    subjects: [],
    tags: [],
    fileTypes: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCatalogs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [subjects, tags, fileTypes] = await Promise.all([
        catalogsApi.getSubjects(),
        catalogsApi.getTags(),
        catalogsApi.getFileTypes()
      ]);

      setCatalogs({
        subjects,
        tags,
        fileTypes
      });
    } catch (err) {
      setError('Failed to load catalogs');
      console.error('Error loading catalogs:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshCatalogs = async () => {
    await loadCatalogs();
  };

  const addSubject = async (name: string, color: string) => {
    try {
      await catalogsApi.addSubject(name, color);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  const addTag = async (name: string, color: string) => {
    try {
      await catalogsApi.addTag(name, color);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  const addFileType = async (name: string, extensions: string[], color: string) => {
    try {
      await catalogsApi.addFileType(name, extensions, color);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  const updateSubject = async (id: string, name: string, color: string) => {
    try {
      await catalogsApi.updateSubject(id, name, color);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  const updateTag = async (id: string, name: string, color: string) => {
    try {
      await catalogsApi.updateTag(id, name, color);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  const updateFileType = async (id: string, name: string, extensions: string[], color: string) => {
    try {
      await catalogsApi.updateFileType(id, name, extensions, color);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  const deleteSubject = async (id: string) => {
    try {
      await catalogsApi.deleteSubject(id);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  const deleteTag = async (id: string) => {
    try {
      await catalogsApi.deleteTag(id);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  const deleteFileType = async (id: string) => {
    try {
      await catalogsApi.deleteFileType(id);
      await loadCatalogs();
    } catch (err) {
      throw err;
    }
  };

  useEffect(() => {
    loadCatalogs();
  }, []);

  const value: CatalogsContextType = {
    catalogs,
    loading,
    error,
    refreshCatalogs,
    addSubject,
    addTag,
    addFileType,
    updateSubject,
    updateTag,
    updateFileType,
    deleteSubject,
    deleteTag,
    deleteFileType
  };

  return (
    <CatalogsContext.Provider value={value}>
      {children}
    </CatalogsContext.Provider>
  );
};

export const useCatalogs = (): CatalogsContextType => {
  const context = useContext(CatalogsContext);
  if (context === undefined) {
    throw new Error('useCatalogs must be used within a CatalogsProvider');
  }
  return context;
};
