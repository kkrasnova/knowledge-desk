import React, { useState, useEffect } from 'react';
import { useCatalogs } from '../contexts/CatalogsContext';
import { catalogsApi } from '../lib/api';
import './CatalogsManager.css';

interface CatalogsManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: {
    username: string;
    role: 'student' | 'teacher' | 'admin';
    permissions?: string[];
  } | null;
  onSortingSettingsChange?: (settings: any) => void;
}

const CatalogsManager: React.FC<CatalogsManagerProps> = ({ isOpen, onClose, currentUser, onSortingSettingsChange }) => {
  const { catalogs, loading, error, addSubject, addTag, addFileType, updateSubject, deleteSubject, deleteTag, deleteFileType } = useCatalogs();
  const [activeTab, setActiveTab] = useState<'subjects' | 'tags' | 'fileTypes' | 'sorting'>('subjects');
  const [success, setSuccess] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<{id: string, name: string, color?: string, extensions?: string} | null>(null);
  
  // Form states
  const [newItem, setNewItem] = useState({
    name: '',
    color: '#6B7280',
    extensions: ''
  });

  // Sorting settings state
  const [sortingSettings, setSortingSettings] = useState({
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
    order: 'asc' as 'asc' | 'desc',
    options: {
      showSize: true,
      showTags: true,
      groupBySubject: false
    }
  });

  // Custom sorting fields state
  const [customFields, setCustomFields] = useState<Array<{id: string, name: string, enabled: boolean}>>([]);
  const [newFieldName, setNewFieldName] = useState('');
  
  // Available standard fields for rendering
  const [availableStandardFields, setAvailableStandardFields] = useState([
    { key: 'name', label: '📝 Назва' },
    { key: 'subject', label: '📚 Предмет' },
    { key: 'dueDate', label: '📅 Термін здачі' },
    { key: 'createdAt', label: '🕒 Створено' },
    { key: 'modifiedAt', label: '✏️ Змінено' },
    { key: 'uploadedBy', label: '👤 Завантажив' },
    { key: 'editedBy', label: '✏️ Редагував' },
    { key: 'fileType', label: '📄 Тип файлу' }
  ]);


  // Sorting settings handlers
  const handleSortingFieldChange = (field: keyof typeof sortingSettings.fields) => {
    setSortingSettings(prev => ({
      ...prev,
      fields: {
        ...prev.fields,
        [field]: !prev.fields[field]
      }
    }));
  };

  const handleSortingOrderChange = (order: 'asc' | 'desc') => {
    setSortingSettings(prev => ({
      ...prev,
      order
    }));
  };

  const handleSortingOptionChange = (option: keyof typeof sortingSettings.options) => {
    setSortingSettings(prev => ({
      ...prev,
      options: {
        ...prev.options,
        [option]: !prev.options[option]
      }
    }));
  };

  // Custom fields handlers
  const handleAddCustomField = () => {
    if (!newFieldName.trim()) return;
    
    const newField = {
      id: `custom_${Date.now()}`,
      name: newFieldName.trim(),
      enabled: true
    };
    
    setCustomFields(prev => [...prev, newField]);
    setNewFieldName('');
    setSuccess('Нове поле додано!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleDeleteCustomField = (fieldId: string) => {
    setCustomFields(prev => prev.filter(field => field.id !== fieldId));
    setSuccess('Поле видалено!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleToggleCustomField = (fieldId: string) => {
    setCustomFields(prev => prev.map(field => 
      field.id === fieldId ? { ...field, enabled: !field.enabled } : field
    ));
  };

  // Standard fields handlers
  const handleDeleteStandardField = (fieldKey: string) => {
    // Удаляем поле из списка доступных полей
    setAvailableStandardFields(prev => prev.filter(field => field.key !== fieldKey));
    
    // Также удаляем из настроек сортировки
    setSortingSettings(prev => {
      const newFields = { ...prev.fields };
      delete newFields[fieldKey as keyof typeof prev.fields];
      return {
        ...prev,
        fields: newFields
      };
    });
    
    setSuccess(`Поле "${getFieldDisplayName(fieldKey)}" видалено назавжди!`);
    setTimeout(() => setSuccess(null), 3000);
  };


  const getFieldDisplayName = (field: string): string => {
    const fieldNames: { [key: string]: string } = {
      name: 'Назва',
      subject: 'Предмет',
      dueDate: 'Термін здачі',
      createdAt: 'Створено',
      modifiedAt: 'Змінено',
      uploadedBy: 'Завантажив',
      editedBy: 'Редагував',
      fileType: 'Тип файлу'
    };
    return fieldNames[field] || field;
  };

  const handleSaveSortingSettings = async () => {
    try {
      // Включаем пользовательские поля и доступные стандартные поля в настройки
      const settingsWithCustomFields = {
        ...sortingSettings,
        customFields: customFields,
        availableStandardFields: availableStandardFields
      };
      
      // Сохраняем настройки на сервере
      await catalogsApi.saveSortingSettings(settingsWithCustomFields);
      // Также сохраняем в localStorage для быстрого доступа
      localStorage.setItem('sortingSettings', JSON.stringify(settingsWithCustomFields));
      localStorage.setItem('customSortingFields', JSON.stringify(customFields));
      localStorage.setItem('availableStandardFields', JSON.stringify(availableStandardFields));
      // Уведомляем родительский компонент об изменении
      if (onSortingSettingsChange) {
        onSortingSettingsChange(settingsWithCustomFields);
      }
      setSuccess('Налаштування сортировки збережено та синхронізовано!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error saving sorting settings:', err);
      // Fallback to localStorage if server fails
      const settingsWithCustomFields = {
        ...sortingSettings,
        customFields: customFields,
        availableStandardFields: availableStandardFields
      };
      localStorage.setItem('sortingSettings', JSON.stringify(settingsWithCustomFields));
      localStorage.setItem('customSortingFields', JSON.stringify(customFields));
      localStorage.setItem('availableStandardFields', JSON.stringify(availableStandardFields));
      // Уведомляем родительский компонент об изменении
      if (onSortingSettingsChange) {
        onSortingSettingsChange(settingsWithCustomFields);
      }
      setSuccess('Налаштування збережено локально (сервер недоступний)');
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  const handleResetSortingSettings = async () => {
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
      order: 'asc' as 'asc' | 'desc',
      options: {
        showSize: true,
        showTags: true,
        groupBySubject: false
      }
    };
    
    try {
      // Синхронизируем с сервером
      await catalogsApi.saveSortingSettings(defaultSettings);
      setSortingSettings(defaultSettings);
      localStorage.setItem('sortingSettings', JSON.stringify(defaultSettings));
      // Уведомляем родительский компонент об изменении
      if (onSortingSettingsChange) {
        onSortingSettingsChange(defaultSettings);
      }
      setSuccess('Налаштування скинуто до стандартних та синхронізовано!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error resetting sorting settings:', err);
      // Fallback to localStorage
      setSortingSettings(defaultSettings);
      localStorage.setItem('sortingSettings', JSON.stringify(defaultSettings));
      // Уведомляем родительский компонент об изменении
      if (onSortingSettingsChange) {
        onSortingSettingsChange(defaultSettings);
      }
      setSuccess('Налаштування скинуто локально (сервер недоступний)');
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  // Load sorting settings on component mount
  useEffect(() => {
    const loadSortingSettings = async () => {
      try {
        // Сначала пытаемся загрузить с сервера
        const serverSettings = await catalogsApi.getSortingSettings();
        setSortingSettings(serverSettings);
        // Загружаем пользовательские поля
        if (serverSettings.customFields) {
          setCustomFields(serverSettings.customFields);
        }
        // Загружаем доступные стандартные поля
        if (serverSettings.availableStandardFields) {
          setAvailableStandardFields(serverSettings.availableStandardFields);
        }
        // Синхронизируем с localStorage
        localStorage.setItem('sortingSettings', JSON.stringify(serverSettings));
      } catch (err) {
        console.error('Error loading from server, using localStorage:', err);
        // Fallback to localStorage
        const savedSettings = localStorage.getItem('sortingSettings');
        const savedCustomFields = localStorage.getItem('customSortingFields');
        const savedAvailableFields = localStorage.getItem('availableStandardFields');
        if (savedSettings) {
          try {
            const parsed = JSON.parse(savedSettings);
            setSortingSettings(parsed);
          } catch (parseErr) {
            console.error('Error parsing localStorage settings:', parseErr);
          }
        }
        if (savedCustomFields) {
          try {
            const parsedCustomFields = JSON.parse(savedCustomFields);
            setCustomFields(parsedCustomFields);
          } catch (parseErr) {
            console.error('Error parsing custom fields:', parseErr);
          }
        }
        if (savedAvailableFields) {
          try {
            const parsedAvailableFields = JSON.parse(savedAvailableFields);
            setAvailableStandardFields(parsedAvailableFields);
          } catch (parseErr) {
            console.error('Error parsing available fields:', parseErr);
          }
        }
      }
    };

    loadSortingSettings();
  }, []);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    
    try {
      if (editingItem) {
        // Редактирование существующего предмета
        await updateSubject(editingItem.id, newItem.name, newItem.color);
        setSuccess('Предмет оновлено успішно!');
        setEditingItem(null);
      } else {
        // Добавление нового предмета
      await addSubject(newItem.name, newItem.color);
        setSuccess('Предмет додано успішно!');
      }
      setNewItem({ name: '', color: '#6B7280', extensions: '' });
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error adding subject:', err);
    }
  };

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    
    try {
      await addTag(newItem.name, newItem.color);
      setNewItem({ name: '', color: '#6B7280', extensions: '' });
      setSuccess('Тег додано успішно!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error adding tag:', err);
    }
  };

  const handleAddFileType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim() || !newItem.extensions.trim()) return;
    
    const extensions = newItem.extensions.split(',').map(ext => ext.trim()).filter(ext => ext);
    if (extensions.length === 0) return;
    
    try {
      await addFileType(newItem.name, extensions, newItem.color);
      setNewItem({ name: '', color: '#6B7280', extensions: '' });
      setSuccess('Тип файлу додано успішно!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error adding file type:', err);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цей предмет?')) return;
    
    try {
      await deleteSubject(id);
      setSuccess('Предмет видалено успішно!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error deleting subject:', err);
    }
  };

  const handleDeleteTag = async (id: string) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цей тег?')) return;
    
    try {
      await deleteTag(id);
      setSuccess('Тег видалено успішно!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error deleting tag:', err);
    }
  };

  const handleDeleteFileType = async (id: string) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цей тип файлу?')) return;
    
    try {
      await deleteFileType(id);
      setSuccess('Тип файлу видалено успішно!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error deleting file type:', err);
    }
  };

  if (!isOpen) return null;

  if (currentUser?.role !== 'admin') {
    return (
      <div className="catalogs-manager-overlay" onClick={onClose}>
        <div className="catalogs-manager" onClick={(e) => e.stopPropagation()}>
          <div className="catalogs-header">
            <h2>📚 Керування каталогами</h2>
            <button className="close-button" onClick={onClose} title="Закрити">
              ✕
            </button>
          </div>
          <div className="permission-denied">
            У вас немає дозволу на керування каталогами. Тільки адміністратори можуть це робити.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="catalogs-manager-overlay" onClick={onClose}>
      <div className="catalogs-manager" onClick={(e) => e.stopPropagation()}>
        <div className="catalogs-header">
          <h2>📚 Керування каталогами</h2>
          <button className="close-button" onClick={onClose} title="Закрити">
            ✕
          </button>
        </div>

        <div className="catalogs-tabs">
          <button
            className={`tab-button ${activeTab === 'subjects' ? 'active' : ''}`}
            onClick={() => setActiveTab('subjects')}
          >
            📚 Предмети
          </button>
          <button
            className={`tab-button ${activeTab === 'tags' ? 'active' : ''}`}
            onClick={() => setActiveTab('tags')}
          >
            🏷️ Теги
          </button>
          <button
            className={`tab-button ${activeTab === 'fileTypes' ? 'active' : ''}`}
            onClick={() => setActiveTab('fileTypes')}
          >
            📄 Типи файлів
          </button>
          <button
            className={`tab-button ${activeTab === 'sorting' ? 'active' : ''}`}
            onClick={() => setActiveTab('sorting')}
          >
            🔄 Сортировка
          </button>
        </div>

        <div className="catalogs-content">
          {loading && <div className="loading-message">Завантаження каталогів...</div>}
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          {activeTab === 'subjects' && (
            <div className="catalogs-section">
              <div className="add-item-form">
                <h3>➕ Додати новий предмет</h3>
                <form onSubmit={handleAddSubject}>
                  <div className="form-group">
                    <label>Назва предмету</label>
                <input
                  type="text"
                      placeholder="Наприклад: Математика"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  required
                />
                  </div>
                  <div className="form-group">
                    <label>Колір</label>
                <input
                  type="color"
                  value={newItem.color}
                  onChange={(e) => setNewItem({ ...newItem, color: e.target.value })}
                />
                  </div>
                  <button type="submit" className="add-button">
                    ✨ Додати предмет
                  </button>
              </form>
              </div>
              <div className="items-list">
                <h3>📚 Існуючі предмети ({catalogs.subjects.length})</h3>
                <div className="items-grid">
                {catalogs.subjects.map((item) => (
                    <div key={item.id} className="item-card">
                      <div className="item-header">
                        <div className="item-color" style={{ backgroundColor: item.color }}></div>
                        <div className="item-name">{item.name}</div>
                      </div>
                    <button onClick={() => handleDeleteSubject(item.id)} className="delete-button">✕</button>
                    </div>
                ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tags' && (
            <div className="catalogs-section">
              <div className="add-item-form">
                <h3>🏷️ Додати новий тег</h3>
                <form onSubmit={handleAddTag}>
                  <div className="form-group">
                    <label>Назва тегу</label>
                <input
                  type="text"
                      placeholder="Наприклад: Важливий"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  required
                />
                  </div>
                  <div className="form-group">
                    <label>Колір</label>
                <input
                  type="color"
                  value={newItem.color}
                  onChange={(e) => setNewItem({ ...newItem, color: e.target.value })}
                />
                  </div>
                  <button type="submit" className="add-button">
                    ✨ Додати тег
                  </button>
              </form>
              </div>
              <div className="items-list">
                <h3>🏷️ Існуючі теги ({catalogs.tags.length})</h3>
                <div className="items-grid">
                {catalogs.tags.map((item) => (
                    <div key={item.id} className="item-card">
                      <div className="item-header">
                        <div className="item-color" style={{ backgroundColor: item.color }}></div>
                        <div className="item-name">{item.name}</div>
                      </div>
                    <button onClick={() => handleDeleteTag(item.id)} className="delete-button">✕</button>
                    </div>
                ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'fileTypes' && (
            <div className="catalogs-section">
              <div className="add-item-form">
                <h3>📄 Додати новий тип файлу</h3>
                <form onSubmit={handleAddFileType}>
                  <div className="form-group">
                    <label>Назва типу</label>
                <input
                  type="text"
                      placeholder="Наприклад: Зображення"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  required
                />
                  </div>
                  <div className="form-group">
                    <label>Розширення файлів</label>
                <input
                  type="text"
                      placeholder="jpg, png, gif (через кому)"
                  value={newItem.extensions}
                  onChange={(e) => setNewItem({ ...newItem, extensions: e.target.value })}
                  required
                />
                  </div>
                  <div className="form-group">
                    <label>Колір</label>
                <input
                  type="color"
                  value={newItem.color}
                  onChange={(e) => setNewItem({ ...newItem, color: e.target.value })}
                />
                  </div>
                  <button type="submit" className="add-button">
                    ✨ Додати тип файлу
                  </button>
              </form>
              </div>
              <div className="items-list">
                <h3>📄 Існуючі типи файлів ({catalogs.fileTypes.length})</h3>
                <div className="items-grid">
                {catalogs.fileTypes.map((item) => (
                    <div key={item.id} className="item-card">
                      <div className="item-header">
                        <div className="item-color" style={{ backgroundColor: item.color }}></div>
                        <div className="item-name">{item.name}</div>
                      </div>
                      <div className="item-extensions">
                        {item.extensions?.join(', ')}
                      </div>
                      <button onClick={() => handleDeleteFileType(item.id)} className="delete-button">✕</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sorting' && (
            <div className="catalogs-section">
              <div className="sorting-settings">
                <h3>🔄 Налаштування сортировки</h3>
                <div className="sorting-options">
                  <div className="sorting-group">
                    <h4>📊 Поля для сортировки</h4>
                    <div className="sorting-fields">
                      {availableStandardFields.map(field => (
                        <div key={field.key} className="sorting-field-item">
                          <label className="sorting-field">
                            <input 
                              type="checkbox" 
                              checked={sortingSettings.fields[field.key as keyof typeof sortingSettings.fields] || false}
                              onChange={() => handleSortingFieldChange(field.key as keyof typeof sortingSettings.fields)}
                            />
                            <span>{field.label}</span>
                          </label>
                          <button 
                            onClick={() => handleDeleteStandardField(field.key)}
                            className="delete-standard-field-button"
                            title="Видалити поле назавжди"
                          >
                            🗑️
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Пользовательские поля */}
                  <div className="sorting-group">
                    <h4>➕ Користувацькі поля</h4>
                    <div className="custom-fields-section">
                      <div className="add-field-form">
                        <input
                          type="text"
                          placeholder="Назва нового поля"
                          value={newFieldName}
                          onChange={(e) => setNewFieldName(e.target.value)}
                          className="field-input"
                        />
                        <button 
                          onClick={handleAddCustomField}
                          className="add-field-button"
                          disabled={!newFieldName.trim()}
                        >
                          ➕ Додати поле
                        </button>
                      </div>
                      
                      {customFields.length > 0 && (
                        <div className="custom-fields-list">
                          <h5>Ваші поля:</h5>
                          {customFields.map(field => (
                            <div key={field.id} className="custom-field-item">
                              <label className="sorting-field">
                                <input 
                                  type="checkbox" 
                                  checked={field.enabled}
                                  onChange={() => handleToggleCustomField(field.id)}
                                />
                                <span>📝 {field.name}</span>
                              </label>
                              <button 
                                onClick={() => handleDeleteCustomField(field.id)}
                                className="delete-field-button"
                                title="Видалити поле назавжди"
                              >
                                🗑️
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="sorting-group">
                    <h4>🔢 Порядок сортировки</h4>
                    <div className="sorting-order">
                      <label className="sorting-option">
                        <input 
                          type="radio" 
                          name="sortOrder" 
                          value="asc" 
                          checked={sortingSettings.order === 'asc'}
                          onChange={() => handleSortingOrderChange('asc')}
                        />
                        <span>⬆️ За зростанням (A-Z, 1-9)</span>
                      </label>
                      <label className="sorting-option">
                        <input 
                          type="radio" 
                          name="sortOrder" 
                          value="desc" 
                          checked={sortingSettings.order === 'desc'}
                          onChange={() => handleSortingOrderChange('desc')}
                        />
                        <span>⬇️ За спаданням (Z-A, 9-1)</span>
                      </label>
                    </div>
                  </div>

                  <div className="sorting-group">
                    <h4>🎯 Додаткові опції</h4>
                    <div className="sorting-options">
                      <label className="sorting-option">
                        <input 
                          type="checkbox" 
                          checked={sortingSettings.options.showSize}
                          onChange={() => handleSortingOptionChange('showSize')}
                        />
                        <span>📏 Показувати розмір файлу</span>
                      </label>
                      <label className="sorting-option">
                        <input 
                          type="checkbox" 
                          checked={sortingSettings.options.showTags}
                          onChange={() => handleSortingOptionChange('showTags')}
                        />
                        <span>🏷️ Показувати теги</span>
                      </label>
                      <label className="sorting-option">
                        <input 
                          type="checkbox" 
                          checked={sortingSettings.options.groupBySubject}
                          onChange={() => handleSortingOptionChange('groupBySubject')}
                        />
                        <span>🔢 Групувати за предметом</span>
                      </label>
                    </div>
                  </div>
                </div>
                
                <div className="sorting-actions">
                  <button 
                    className="save-sorting-button"
                    onClick={handleSaveSortingSettings}
                  >
                    💾 Зберегти налаштування
                  </button>
                  <button 
                    className="reset-sorting-button"
                    onClick={handleResetSortingSettings}
                  >
                    🔄 Скинути до стандартних
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CatalogsManager;