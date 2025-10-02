import React, { useState, useEffect } from 'react';
import { Material } from '../types';
import { useCatalogs } from '../contexts/CatalogsContext';
import './EditDialog.css';

interface EditDialogProps {
  isOpen: boolean;
  onClose: () => void;
  material: Material | null;
  onSave: (updatedMaterial: Partial<Material>) => void;
}

const EditDialog: React.FC<EditDialogProps> = ({ isOpen, onClose, material, onSave }) => {
  const { catalogs } = useCatalogs();
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    tags: '',
    dueDate: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [charInvlValidation, setCharInvlValidation] = useState<{
    isValid: boolean;
    message: string;
    length: number;
  }>({ isValid: true, message: '', length: 0 });

  useEffect(() => {
    if (material && isOpen) {
      console.log('Initializing form with material:', material);
      console.log('Material dueDate:', material.dueDate);
      
      let formattedDate = '';
      if (material.dueDate) {
        try {
          const date = new Date(material.dueDate);
          formattedDate = date.toISOString().split('T')[0];
          console.log('Formatted date:', formattedDate);
        } catch (error) {
          console.error('Error formatting date:', error);
          formattedDate = '';
        }
      }
      
      setFormData({
        name: material.name || '',
        subject: material.subject || '',
        tags: material.tags ? material.tags.join(', ') : '',
        dueDate: formattedDate
      });
      
      // Инициализируем charInvl валидацию для текущего имени файла
      if (material.name) {
        const validation = validateCharInvl(material.name);
        setCharInvlValidation(validation);
      }
      setError(null);
      setSuccess(null);
    }
  }, [material, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!material) return;

    setError(null);
    setIsLoading(true);

    // Validate form data
    if (!formData.subject.trim()) {
      setError('Предмет не може бути порожнім');
      setIsLoading(false);
      return;
    }

    try {
      console.log('Form data before processing:', formData);
      
      const updatedMaterial: Partial<Material> = {
        subject: formData.subject as any,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : [],
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined,
        modifiedAt: new Date().toISOString(),
        editedBy: 'current_user' // This should come from current user context
      };

      console.log('Saving material with data:', updatedMaterial);
      console.log('Due date processing:', {
        original: formData.dueDate,
        processed: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined
      });
      
      onSave(updatedMaterial);
      
      // Show success message
      setSuccess('Зміни збережено успішно!');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Невідома помилка';
      setError(`Помилка при збереженні змін: ${errorMessage}`);
      console.error('Edit error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const validateCharInvl = (value: string): { isValid: boolean; message: string; length: number } => {
    const length = value.length;
    const minLength = 1;
    const maxLength = 255;
        const pattern = /^[A-Za-z0-9_\-\.\s]+$/;
    
    if (length < minLength) {
      return {
        isValid: false,
        message: `Мінімальна довжина: ${minLength} символ`,
        length
      };
    }
    
    if (length > maxLength) {
      return {
        isValid: false,
        message: `Максимальна довжина: ${maxLength} символів`,
        length
      };
    }
    
        if (!pattern.test(value)) {
          return {
            isValid: false,
            message: 'Дозволені тільки літери, цифри, підкреслення, дефіси, крапки та пробіли',
            length
          };
        }
    
    return {
      isValid: true,
      message: `✅ Валідний charInvl (${length}/${maxLength} символів)`,
      length
    };
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    
    // Валидация charInvl для поля name
    if (name === 'name') {
      const validation = validateCharInvl(value);
      setCharInvlValidation(validation);
    }
    
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  if (!isOpen || !material) return null;

  return (
    <div className="edit-dialog-overlay" onClick={onClose}>
      <div className="edit-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="edit-header">
          <h2>✏️ Редагувати матеріал</h2>
          <button className="close-button" onClick={onClose} title="Закрити">
            ✕
          </button>
        </div>

        <form className="edit-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">📄 Назва файлу (charInvl)</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Введіть назву файлу"
              required
              disabled
              className={`charInvl-input ${charInvlValidation.isValid ? 'charInvl-success' : 'charInvl-error'}`}
            />
            <div className="charInvl-validation">
              {charInvlValidation.message}
            </div>
            <small>Назва файлу не може бути змінена (charInvl: 1-255 символів)</small>
          </div>

          <div className="form-group">
            <label htmlFor="subject">📚 Предмет</label>
            <select
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleInputChange}
              required
            >
              <option value="">Оберіть предмет</option>
              {catalogs.subjects.map(subjectItem => (
                <option key={subjectItem.id} value={subjectItem.name}>
                  {subjectItem.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tags">🏷️ Теги</label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleInputChange}
              placeholder="Введіть теги через кому"
            />
            <small>Розділіть теги комами (наприклад: важливий, проект, домашнє завдання)</small>
          </div>

          <div className="form-group">
            <label htmlFor="dueDate">📅 Термін здачі</label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleInputChange}
            />
            <small>Оберіть дату здачі (необов'язково)</small>
            <small style={{color: '#666', display: 'block', marginTop: '4px'}}>
              Поточна дата: {formData.dueDate || 'не встановлена'}
            </small>
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <div className="form-actions">
            <button type="submit" className="save-button" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="loading-spinner">⏳</span>
                  Збереження...
                </>
              ) : (
                <>
                  💾 Зберегти зміни
                </>
              )}
            </button>
            <button type="button" className="cancel-button" onClick={onClose}>
              ❌ Скасувати
            </button>
          </div>
        </form>

        <div className="edit-info">
          <h4>ℹ️ Інформація про файл</h4>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Тип файлу:</span>
              <span className="info-value">{material.ext?.toUpperCase()}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Розмір:</span>
              <span className="info-value">{material.size ? `${(material.size / 1024).toFixed(1)} KB` : 'Невідомо'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Завантажив:</span>
              <span className="info-value">{material.uploadedBy}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Створено:</span>
              <span className="info-value">{new Date(material.createdAt).toLocaleString('uk-UA')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditDialog;

// CSS Styles for charInvl validation
const charInvlStyles = `
.charInvl-input {
  border: 2px solid #f59e0b !important;
  border-radius: 6px;
  padding: 8px 12px;
  font-family: 'Courier New', monospace;
  transition: all 0.3s ease;
}

.charInvl-input:focus {
  outline: none;
  border-color: #d97706 !important;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
}

.charInvl-validation {
  font-size: 0.8rem;
  color: #d97706;
  margin-top: 4px;
  font-weight: 500;
}

.charInvl-error {
  color: #dc2626 !important;
  border-color: #dc2626 !important;
}

.charInvl-success {
  color: #059669 !important;
  border-color: #059669 !important;
}
`;

// Inject charInvl styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = charInvlStyles;
  document.head.appendChild(styleSheet);
}
