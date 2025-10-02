import React, { useState, useRef } from 'react';
import { Material } from '../types';
import { materialsApi } from '../lib/api';
import EditDialog from './EditDialog';

interface MaterialTableProps {
  materials: Material[];
  onPreview: (material: Material) => void;
  onDownload: (material: Material) => void;
  onDelete: (material: Material) => void;
  onUpdate: (material: Material) => void;
  visibleColumns: string[];
  onToggleColumn: (column: string) => void;
  currentUser?: {
    username: string;
    role: 'student' | 'teacher' | 'admin';
    permissions?: string[];
  } | null;
}

const MaterialTable: React.FC<MaterialTableProps> = ({
  materials,
  onPreview,
  onDownload,
  onDelete,
  onUpdate,
  visibleColumns,
  onToggleColumn,
  currentUser,
}) => {
  const [sortField, setSortField] = useState<keyof Material>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Helper functions for role-based access control
  const canDelete = (material: Material): boolean => {
    console.log('canDelete check:', {
      currentUser: currentUser,
      materialUploadedBy: material.uploadedBy,
      isAdmin: currentUser?.role === 'admin',
      result: currentUser?.role === 'admin' || material.uploadedBy === currentUser?.username
    });
    if (currentUser?.role === 'admin') return true;
    // Преподаватели и студенты могут удалять только свои материалы
    return material.uploadedBy === currentUser?.username;
  };

  const canEdit = (material: Material): boolean => {
    console.log('canEdit check:', {
      currentUser: currentUser,
      materialUploadedBy: material.uploadedBy,
      isAdmin: currentUser?.role === 'admin',
      result: currentUser?.role === 'admin' || material.uploadedBy === currentUser?.username
    });
    if (currentUser?.role === 'admin') return true;
    // Преподаватели и студенты могут редактировать только свои материалы
    return material.uploadedBy === currentUser?.username;
  };

  const handleSort = (field: keyof Material) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleEdit = (material: Material) => {
    setEditingMaterial(material);
    setIsEditOpen(true);
  };


  const handleSaveEdit = async (updatedMaterial: Partial<Material>) => {
    if (!editingMaterial) return;
    
    try {
      console.log('Updating material:', editingMaterial.id, 'with data:', updatedMaterial);
      const updated = await materialsApi.update(editingMaterial.id, updatedMaterial);
      console.log('Material updated successfully:', updated);
      
      console.log('Calling onUpdate with:', updated);
      onUpdate(updated); // Notify parent component
      
      setIsEditOpen(false);
      setEditingMaterial(null);
    } catch (error) {
      console.error('Error updating material:', error);
      alert('Помилка при оновленні матеріалу: ' + (error as Error).message);
    }
  };

  const handleCloseEdit = () => {
    setIsEditOpen(false);
    setEditingMaterial(null);
  };

  const sortedMaterials = [...materials].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    if ((aVal === undefined || aVal === null) && (bVal === undefined || bVal === null)) {
      return 0;
    }
    if (aVal === undefined || aVal === null) {
      return sortOrder === 'asc' ? 1 : -1;
    }
    if (bVal === undefined || bVal === null) {
      return sortOrder === 'asc' ? -1 : 1;
    }

    if (sortField === 'createdAt' || sortField === 'modifiedAt' || sortField === 'dueDate') {
      aVal = new Date(aVal).getTime();
      bVal = new Date(bVal).getTime();
    }

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }

    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (ext: string) => {
    const iconMap: { [key: string]: string } = {
      'txt': '📄',
      'py': '🐍',
      'java': '☕',
      'html': '🌐',
      'xml': '📋',
      'cs': '🔷',
      'js': '📜',
      'cpp': '⚡',
      'c': '⚡',
      'kt': '🟣',
      'jpg': '🖼️',
      'png': '🖼️',
      'pdf': '📕',
    };
    return iconMap[ext.toLowerCase()] || '📄';
  };

  const getSubjectIcon = (subject: string) => {
    const iconMap: { [key: string]: string } = {
      'Math': '🧮',
      'Programming': '💻',
      'Economics': '💰',
      'Other': '📄',
    };
    return iconMap[subject] || '📚';
  };

  const columns = [
    { key: 'name', label: 'Назва', sortable: true },
    { key: 'ext', label: 'Тип', sortable: true },
    { key: 'subject', label: 'Предмет', sortable: true },
    { key: 'dueDate', label: 'Термін здачі', sortable: true },
    { key: 'createdAt', label: 'Створено', sortable: true },
    { key: 'modifiedAt', label: 'Змінено', sortable: true },
    { key: 'uploadedBy', label: 'Завантажив', sortable: true },
    { key: 'editedBy', label: 'Редагував', sortable: true },
    { key: 'size', label: 'Розмір', sortable: true },
    { key: 'tags', label: 'Теги', sortable: false },
    { key: 'actions', label: 'Дії', sortable: false },
  ];

  return (
    <div className="material-table">
      <div className="table-controls">
        <div className="column-toggle">
          <label>Show columns:</label>
          {columns.map(col => (
            <label key={col.key} className="checkbox-label">
              <input
                type="checkbox"
                checked={visibleColumns.includes(col.key)}
                onChange={() => onToggleColumn(col.key)}
              />
              {col.label}
            </label>
          ))}
        </div>
        <div className="sorting-controls">
          <div className="current-sort">
            <span className="sort-info">
              📊 Сортування: <strong>{columns.find(c => c.key === sortField)?.label || 'Немає'}</strong> 
              {sortField && (
                <span className={`sort-direction ${sortOrder}`}>
                  {sortOrder === 'asc' ? '⬆️ Зростання' : '⬇️ Спадання'}
                </span>
              )}
            </span>
          </div>
          <div className="sort-options">
            <select 
              value={sortField} 
              onChange={(e) => handleSort(e.target.value as keyof Material)}
              className="sort-field-select"
              title="Виберіть поле для сортування (Варіант 0)"
            >
              <option value="">-- Виберіть поле --</option>
              {columns.filter(col => col.sortable).map(col => (
                <option key={col.key} value={col.key}>
                  {col.label}
                </option>
              ))}
            </select>
            {sortField && (
              <button 
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="sort-order-toggle"
                title="Змінити напрямок сортування"
              >
                {sortOrder === 'asc' ? '⬇️ Спадання' : '⬆️ Зростання'}
              </button>
            )}
          </div>
        </div>
      </div>

      
      <div className="table-container" ref={tableContainerRef}>
        <table>
        <thead>
          <tr>
            {columns
              .filter(col => visibleColumns.includes(col.key))
              .map(col => (
                <th key={col.key}>
                  {col.sortable ? (
                    <button
                      className={`sort-button ${sortField === col.key ? 'active' : ''}`}
                      onClick={() => handleSort(col.key as keyof Material)}
                      title={`Сортувати за ${col.label} (Варіант 0)`}
                    >
                      <span className="sort-label">{col.label}</span>
                      <span className="sort-indicator">
                        {sortField === col.key ? (
                          sortOrder === 'asc' ? '⬆️' : '⬇️'
                        ) : (
                          '↕️'
                        )}
                      </span>
                    </button>
                  ) : (
                    <span className="non-sortable-header">{col.label}</span>
                  )}
                </th>
              ))}
          </tr>
        </thead>
        <tbody>
          {sortedMaterials.map(material => (
            <tr key={material.id} onClick={() => onPreview(material)}>
              {visibleColumns.includes('name') && (
                <td>{material.name}</td>
              )}
              {visibleColumns.includes('ext') && (
                <td>
                  <span style={{ marginRight: '8px' }}>{getFileIcon(material.ext)}</span>
                  {material.ext.toUpperCase()}
                </td>
              )}
              {visibleColumns.includes('subject') && (
                <td>
                  <span style={{ marginRight: '8px' }}>{getSubjectIcon(material.subject)}</span>
                  {material.subject}
                </td>
              )}
              {visibleColumns.includes('dueDate') && (
                <td>
                  {material.dueDate ? (
                    <>
                      <span style={{ marginRight: '8px' }}>📅</span>
                      {formatDate(material.dueDate)}
                    </>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                  )}
                </td>
              )}
              {visibleColumns.includes('createdAt') && (
                <td>
                  <span style={{ marginRight: '8px' }}>🕒</span>
                  {formatDate(material.createdAt)}
                </td>
              )}
              {visibleColumns.includes('modifiedAt') && (
                <td>
                  <span style={{ marginRight: '8px' }}>✏️</span>
                  {formatDate(material.modifiedAt)}
                </td>
              )}
              {visibleColumns.includes('uploadedBy') && (
                <td>
                  <span style={{ marginRight: '8px' }}>👤</span>
                  {material.uploadedBy}
                </td>
              )}
              {visibleColumns.includes('editedBy') && (
                <td>
                  <span style={{ marginRight: '8px' }}>✏️</span>
                  {material.editedBy}
                </td>
              )}
              {visibleColumns.includes('size') && (
                <td>
                  <span style={{ marginRight: '8px' }}>💾</span>
                  {formatFileSize(material.size)}
                </td>
              )}
              {visibleColumns.includes('tags') && (
                <td>
                  <div className="tags">
                    {material.tags.map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                </td>
              )}
              {visibleColumns.includes('actions') && (
                <td>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDownload(material);
                    }}
                    className="action-button download"
                    title="Завантажити файл"
                  >
                    ⬇️ Завантажити
                  </button>
                  {canDelete(material) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(material);
                      }}
                      className="action-button delete"
                      title={currentUser?.role === 'admin' ? 'Видалити файл (адміністратор)' : 'Видалити свій файл'}
                    >
                      🗑️ Видалити
                    </button>
                  )}
                  {canEdit(material) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(material);
                      }}
                      className="action-button edit"
                      title={currentUser?.role === 'admin' ? 'Редагувати файл (адміністратор)' : 'Редагувати свій файл'}
                    >
                      ✏️ Редагувати
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      <EditDialog
        isOpen={isEditOpen}
        onClose={handleCloseEdit}
        material={editingMaterial}
        onSave={handleSaveEdit}
      />
    </div>
  );
};

export default MaterialTable;

// CSS Styles for Sorting (Variant 0) and charInvl
const styles = `

/* Стили для сортировки (Варіант 0) */
.sorting-controls {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  margin: 10px 0;
  backdrop-filter: blur(10px);
}

.current-sort {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-info {
  color: #374151;
  font-size: 0.9rem;
}

.sort-direction {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
}

.sort-direction.asc {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.sort-direction.desc {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

.sort-options {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-field-select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  color: #374151;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.sort-field-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.sort-order-toggle {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

.sort-order-toggle:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

/* Улучшенные стили для кнопок сортировки */
.sort-button {
  display: flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #374151;
  font-weight: 500;
  width: 100%;
  text-align: left;
}

.sort-button:hover {
  background: rgba(59, 130, 246, 0.1);
  color: #1d4ed8;
}

.sort-button.active {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

.sort-button.active:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.sort-label {
  flex: 1;
}

.sort-indicator {
  font-size: 1.1rem;
  transition: transform 0.3s ease;
}

.sort-button:hover .sort-indicator {
  transform: scale(1.1);
}

.non-sortable-header {
  color: #6b7280;
  font-weight: 500;
  padding: 8px 12px;
  display: block;
}

/* Стили для charInvl валидации */
.charInvl-input {
  border: 2px solid #f59e0b;
  border-radius: 6px;
  padding: 8px 12px;
  font-family: 'Courier New', monospace;
  transition: all 0.3s ease;
}

.charInvl-input:focus {
  outline: none;
  border-color: #d97706;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
}

.charInvl-validation {
  font-size: 0.8rem;
  color: #d97706;
  margin-top: 4px;
}

.charInvl-error {
  color: #dc2626;
  border-color: #dc2626;
}

.charInvl-success {
  color: #059669;
  border-color: #059669;
}

@media (max-width: 768px) {
  .sorting-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .sort-options {
    flex-direction: column;
    align-items: stretch;
  }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}
