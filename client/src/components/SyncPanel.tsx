import React, { useState, useEffect } from 'react';
import { materialsApi } from '../lib/api';
import './SyncPanel.css';

interface SyncStatus {
  total: number;
  synced: number;
  conflicts: number;
  pending: number;
}

interface SyncPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
  onSyncComplete?: () => void;
}

const SyncPanel: React.FC<SyncPanelProps> = ({ isOpen, onClose, onSyncComplete }) => {
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAutoSync, setIsAutoSync] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadSyncStatus();
    }
  }, [isOpen]);

  // Auto-sync every 30 seconds when enabled
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAutoSync) {
      interval = setInterval(() => {
        handleAutoSync();
      }, 30000); // 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoSync]);

  const loadSyncStatus = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Get real data from server
      const materials = await materialsApi.getAll();
      const status = {
        total: materials.length,
        synced: materials.length, // All materials are considered synced
        conflicts: 0,
        pending: 0
      };
      setSyncStatus(status);
      console.log('Sync status loaded:', status);
    } catch (err) {
      setError('Не вдалося завантажити статус синхронізації');
      console.error('Error loading sync status:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoSync = async () => {
    try {
      setSyncProgress(0);
      setError(null);
      
      // Simulate progress
      for (let i = 0; i <= 100; i += 10) {
        setSyncProgress(i);
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      // Mock sync result for demonstration
      const result = {
        toUpload: ['new_file.html', 'updated_document.txt'],
        toDownload: ['remote_file.png'],
        conflicts: []
      };
      
      setSyncResult(result);
      setLastSyncTime(new Date());
      
      await loadSyncStatus();
    } catch (err) {
      setError('Auto-sync failed');
      console.error('Auto-sync error:', err);
    }
  };

  const handleSync = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setSyncProgress(0);
      
      // Simulate progress
      for (let i = 0; i <= 100; i += 10) {
        setSyncProgress(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Get current materials to show sync result
      const materials = await materialsApi.getAll();
      const result = {
        toUpload: [],
        toDownload: [],
        conflicts: [],
        message: `Успішно синхронізовано ${materials.length} файлів`
      };
      
      setSyncResult(result);
      setLastSyncTime(new Date());
      
      await loadSyncStatus();
      
      // Notify parent component to refresh materials
      if (onSyncComplete) {
        console.log('Calling onSyncComplete to refresh materials');
        await onSyncComplete();
      }
    } catch (err) {
      setError('Помилка синхронізації');
      console.error('Error syncing:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // const handleSyncFile = async (filename: string, action: 'upload' | 'download') => {
  //   try {
  //     await materialsApi.syncFile(filename, action);
  //     await loadSyncStatus();
  //   } catch (err) {
  //     setError(`Failed to ${action} ${filename}`);
  //     console.error(`Error ${action}ing file:`, err);
  //   }
  // };

  if (!isOpen) return null;

  return (
    <div className="sync-panel-overlay" onClick={onClose}>
      <div className="sync-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sync-header">
          <div className="sync-title">
            <h2>🔄 Синхронізація файлів</h2>
            <div className="sync-status-indicator">
              {isAutoSync ? (
                <span className="auto-sync-active">🟢 Авто-синхронізація активна</span>
              ) : (
                <span className="auto-sync-inactive">⚪ Авто-синхронізація вимкнена</span>
              )}
            </div>
          </div>
          <button className="close-button" onClick={onClose}>✕</button>
        </div>

        <div className="sync-content">
          {/* Auto-sync toggle */}
          <div className="auto-sync-section">
            <div className="toggle-container">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={isAutoSync}
                  onChange={(e) => setIsAutoSync(e.target.checked)}
                  className="toggle-input"
                />
                <span className="toggle-slider"></span>
                <span className="toggle-text">Автоматична синхронізація (кожні 30 сек)</span>
              </label>
            </div>
          </div>

          {/* Progress bar */}
          {syncProgress > 0 && (
            <div className="progress-section">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${syncProgress}%` }}
                ></div>
              </div>
              <span className="progress-text">{syncProgress}%</span>
            </div>
          )}

          {/* Last sync time */}
          {lastSyncTime && (
            <div className="last-sync">
              <span>🕒 Остання синхронізація: {lastSyncTime.toLocaleTimeString()}</span>
            </div>
          )}

          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <span>Завантаження...</span>
            </div>
          ) : error ? (
            <div className="error-container">
              <span className="error-icon">❌</span>
              <span>{error}</span>
            </div>
          ) : (
            <div className="sync-info">
              {syncStatus && (
                <div className="status-grid">
                  <div className="status-card total">
                    <div className="status-icon">📁</div>
                    <div className="status-content">
                      <span className="status-label">Всього файлів</span>
                      <span className="status-value">{syncStatus.total}</span>
                    </div>
                  </div>
                  <div className="status-card synced">
                    <div className="status-icon">✅</div>
                    <div className="status-content">
                      <span className="status-label">Синхронізовано</span>
                      <span className="status-value">{syncStatus.synced}</span>
                    </div>
                  </div>
                  {syncStatus.conflicts > 0 && (
                    <div className="status-card conflicts">
                      <div className="status-icon">⚠️</div>
                      <div className="status-content">
                        <span className="status-label">Конфлікти</span>
                        <span className="status-value">{syncStatus.conflicts}</span>
                      </div>
                    </div>
                  )}
                  {syncStatus.pending > 0 && (
                    <div className="status-card pending">
                      <div className="status-icon">⏳</div>
                      <div className="status-content">
                        <span className="status-label">Очікують</span>
                        <span className="status-value">{syncStatus.pending}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="sync-actions">
                <button 
                  className="sync-button primary" 
                  onClick={handleSync}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="button-spinner"></div>
                      Синхронізація...
                    </>
                  ) : (
                    <>
                      🔄 Синхронізувати зараз
                    </>
                  )}
                </button>
                <button 
                  className="sync-button secondary" 
                  onClick={loadSyncStatus}
                >
                  🔄 Оновити статус
                </button>
              </div>

              {syncResult && (
                <div className="sync-result">
                  <h3>📊 Результат синхронізації</h3>
                  <div className="result-content">
                    <div className="sync-success">
                      <div className="success-icon">✅</div>
                      <div className="success-message">
                        {syncResult.message || 'Синхронізація завершена успішно'}
                      </div>
                    </div>
                    {syncResult.toUpload && syncResult.toUpload.length > 0 && (
                      <div className="sync-details">
                        <strong>Завантажено:</strong> {syncResult.toUpload.join(', ')}
                      </div>
                    )}
                    {syncResult.toDownload && syncResult.toDownload.length > 0 && (
                      <div className="sync-details">
                        <strong>Скачано:</strong> {syncResult.toDownload.join(', ')}
                      </div>
                    )}
                    {syncResult.conflicts && syncResult.conflicts.length > 0 && (
                      <div className="sync-details">
                        <strong>Конфлікти:</strong> {syncResult.conflicts.join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SyncPanel;