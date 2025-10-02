import React, { useState, useEffect } from 'react';
import { Material, MaterialsQuery, PreviewResponse, UploadData } from '../types';
import { materialsApi, setUserHeaders } from '../lib/api';
import axios from 'axios';
import MaterialTable from '../components/MaterialTable';
import FilterBar from '../components/FilterBar';
import UploadDialog from '../components/UploadDialog';
import PreviewPane from '../components/PreviewPane';
import AuthDialog from '../components/AuthDialog';
import SyncPanel from '../components/SyncPanel';
import CatalogsManager from '../components/CatalogsManager';

const Materials: React.FC = () => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [filters, setFilters] = useState<MaterialsQuery>({});
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    'name', 'ext', 'subject', 'dueDate', 'createdAt', 'uploadedBy', 'actions'
  ]);
  const [sortingSettings, setSortingSettings] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    username: string;
    email: string;
    fullName: string;
    role: 'student' | 'teacher' | 'admin';
    permissions?: string[];
  } | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSyncOpen, setIsSyncOpen] = useState(false);
  const [isCatalogsOpen, setIsCatalogsOpen] = useState(false);
  const [successMessage, setSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Helper functions for role-based access control
  const isAdmin = (): boolean => {
    return currentUser?.role === 'admin';
  };

  useEffect(() => {
    // Check for saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
    }
    
    // Check for Google OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const userParam = urlParams.get('user');
    const error = urlParams.get('error');
    
    if (error) {
      console.error('Google OAuth error:', error);
      setErrorMessage('Помилка входу через Google. Спробуйте ще раз.');
      // Auto-hide error message after 5 seconds
      setTimeout(() => setErrorMessage(null), 5000);
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (token && userParam) {
      try {
        const user = JSON.parse(decodeURIComponent(userParam));
        setCurrentUser(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
        setUserHeaders(user); // Set user headers for API calls
        setSuccess('Успішний вхід через Google!');
        // Auto-hide success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (error) {
        console.error('Error parsing Google OAuth user data:', error);
        setErrorMessage('Помилка обробки даних Google.');
      }
    } else {
      // Check for saved user
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        setUserHeaders(user); // Set user headers for API calls
      } else {
        // Auto-login for demo purposes
        const demoUser = {
          id: 'demo',
          username: 'student',
          email: 'student@demo.com',
          fullName: 'Demo Student',
          role: 'student' as const
        };
        setCurrentUser(demoUser);
        setUserHeaders(demoUser);
        console.log('Auto-logged in as demo user');
      }
    }
    
    // Load materials on component mount
    loadMaterials();
  }, []);

  useEffect(() => {
    loadMaterials();
  }, [filters]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // Load sorting settings
  useEffect(() => {
    const loadSortingSettings = async () => {
      try {
        const settings = await materialsApi.getSortingSettings();
        setSortingSettings(settings);
      } catch (err) {
        console.error('Error loading sorting settings:', err);
        // Fallback to localStorage
        const savedSettings = localStorage.getItem('sortingSettings');
        if (savedSettings) {
          try {
            const parsed = JSON.parse(savedSettings);
            setSortingSettings(parsed);
          } catch (parseErr) {
            console.error('Error parsing localStorage settings:', parseErr);
          }
        }
      }
    };

    loadSortingSettings();
  }, []);

  const loadMaterials = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await materialsApi.getAll(filters);
      setMaterials(data);
      
      // Update available subjects from materials
      const subjects = new Set<string>();
      data.forEach(material => {
        subjects.add(material.subject);
      });
    } catch (err) {
      setError('Failed to load materials');
      console.error('Error loading materials:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async (material: Material) => {
    try {
      const previewData = await materialsApi.getPreview(material.id);
      setSelectedMaterial(material);
      setPreview(previewData);
    } catch (err) {
      console.error('Error loading preview:', err);
      alert('Failed to load preview');
    }
  };

  const handleDownload = async (material: Material) => {
    try {
      const blob = await materialsApi.download(material.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = material.name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error downloading file:', err);
      alert('Failed to download file');
    }
  };

  const handleDelete = async (material: Material) => {
    if (!window.confirm(`Are you sure you want to delete "${material.name}"?`)) {
      return;
    }

    try {
      await materialsApi.delete(material.id);
      await loadMaterials();
      if (selectedMaterial?.id === material.id) {
        setSelectedMaterial(null);
        setPreview(null);
      }
    } catch (err) {
      console.error('Error deleting material:', err);
      alert('Failed to delete material');
    }
  };

  const handleUpdate = async (updatedMaterial: Material) => {
    try {
      console.log('handleUpdate called with:', updatedMaterial);
      
      // Update the materials list locally
      setMaterials(prev => {
        const updated = prev.map(m => m.id === updatedMaterial.id ? updatedMaterial : m);
        console.log('Updated materials list:', updated);
        return updated;
      });
      
      // If the updated material is currently selected, update it
      if (selectedMaterial?.id === updatedMaterial.id) {
        setSelectedMaterial(updatedMaterial);
        console.log('Updated selected material:', updatedMaterial);
      }
      
      // Force refresh the materials list from server
      console.log('Refreshing materials list from server...');
      await loadMaterials();
    } catch (err) {
      console.error('Error updating material:', err);
      alert('Failed to update material');
    }
  };

  const handleUpload = async (data: UploadData) => {
    try {
      await materialsApi.upload(data);
      await loadMaterials();
    } catch (err) {
      console.error('Error uploading material:', err);
      alert('Failed to upload material');
    }
  };

  const handleToggleColumn = (column: string) => {
    setVisibleColumns(prev => 
      prev.includes(column) 
        ? prev.filter(c => c !== column)
        : [...prev, column]
    );
  };

  const handleClosePreview = () => {
    setSelectedMaterial(null);
    setPreview(null);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogin = (user: any) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setUserHeaders(user); // Set user headers for API calls
    setIsAuthOpen(false);
  };

  const handleRegister = (user: any) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setUserHeaders(user); // Set user headers for API calls
    setIsAuthOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    // Clear user headers
    delete axios.defaults.headers['x-user'];
    delete axios.defaults.headers['x-role'];
  };

  const openAuth = () => {
    setIsAuthOpen(true);
  };


  // Drag & Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (!currentUser) {
      alert('Please login first');
      return;
    }

    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;

    // Process first file (can be extended for multiple files)
    const file = files[0];
    const uploadData: UploadData = {
      file,
      subject: 'Other',
      tags: ['drag-drop'],
      uploadedBy: currentUser.username,
    };

    try {
      await materialsApi.upload(uploadData);
      await loadMaterials();
      alert(`File "${file.name}" uploaded successfully!`);
    } catch (err) {
      console.error('Error uploading file:', err);
      alert('Failed to upload file');
    }
  };

  return (
      <div className="materials-page">
        {/* Success/Error Messages */}
        {successMessage && (
          <div className="success-message" style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
            color: '#059669',
            padding: '1rem 1.5rem',
            borderRadius: '12px',
            border: '1px solid #6ee7b7',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            zIndex: 1000,
            animation: 'slideInFromRight 0.3s ease-out'
          }}>
            ✅ {successMessage}
          </div>
        )}
        
        {errorMessage && (
          <div className="error-message" style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
            color: '#dc2626',
            padding: '1rem 1.5rem',
            borderRadius: '12px',
            border: '1px solid #fca5a5',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            zIndex: 1000,
            animation: 'slideInFromRight 0.3s ease-out'
          }}>
            ❌ {errorMessage}
          </div>
        )}

        <header className="page-header">
          <h1>📚 Knowledge Desk</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={toggleTheme}
            className="theme-toggle"
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="user-info">
                👋 Привіт, {currentUser.fullName}!
                <span 
                  className={`role-badge role-${currentUser.role}`}
                  style={{ 
                    fontSize: '0.8em', 
                    padding: '2px 8px',
                    borderRadius: '12px',
                    marginLeft: '8px',
                    fontWeight: 'bold'
                  }}
                >
                  {currentUser.role === 'admin' ? '👑 Адміністратор' : 
                   currentUser.role === 'teacher' ? '👨‍🏫 Викладач' : 
                   '🎓 Студент'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="logout-button"
                title="Вийти"
              >
                🚪 Вийти
              </button>
            </div>
          ) : (
            <button
              onClick={openAuth}
              className="login-button"
              title="Увійти або зареєструватися"
            >
              🔐 Увійти
            </button>
          )}
        </div>
      </header>

      <div 
        className={`main-content ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isDragOver && (
          <div className="drag-overlay">
            <div className="drag-message">
              📁 Drop files here to upload
            </div>
          </div>
        )}
        
        <div className="controls">
          <FilterBar 
            filters={filters} 
            onFiltersChange={setFilters}
            materials={materials}
            sortingSettings={sortingSettings}
          />
          <button 
            onClick={() => setIsUploadOpen(true)}
            className="upload-button"
            title="Завантажити новий матеріал"
          >
            📤 Завантажити матеріал
          </button>
          <button 
            onClick={() => setIsSyncOpen(true)}
            className="sync-button"
            title="Синхронізувати з локальною папкою"
          >
            🔄 Синхронізація
          </button>
          {isAdmin() && (
            <button 
              onClick={() => setIsCatalogsOpen(true)}
              className="catalogs-button"
              title="Керування каталогами"
            >
              📚 Каталоги
            </button>
          )}
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading ? (
          <div className="loading">Loading materials...</div>
        ) : (
          <>
            {console.log('Materials.tsx - currentUser:', currentUser)}
            <MaterialTable
              materials={materials}
              onPreview={handlePreview}
              onDownload={handleDownload}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
              visibleColumns={visibleColumns}
              onToggleColumn={handleToggleColumn}
              currentUser={currentUser}
            />
          </>
        )}

        {selectedMaterial && (
          <PreviewPane
            material={selectedMaterial}
            preview={preview}
            onClose={handleClosePreview}
          />
        )}

        <UploadDialog
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onUpload={handleUpload}
          currentUser={currentUser?.username || 'Guest'}
        />

        <AuthDialog
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />

        <SyncPanel
          isOpen={isSyncOpen}
          onClose={() => setIsSyncOpen(false)}
          currentUser={currentUser}
          onSyncComplete={loadMaterials}
        />


        <CatalogsManager
          isOpen={isCatalogsOpen}
          onClose={() => setIsCatalogsOpen(false)}
          currentUser={currentUser}
          onSortingSettingsChange={setSortingSettings}
        />

      </div>
    </div>
  );
};

export default Materials;
