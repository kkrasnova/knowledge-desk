import React, { useState } from 'react';
import { UploadData } from '../types';
import { useCatalogs } from '../contexts/CatalogsContext';

interface UploadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (data: UploadData) => void;
  currentUser: string;
}

const UploadDialog: React.FC<UploadDialogProps> = ({
  isOpen,
  onClose,
  onUpload,
  currentUser,
}) => {
  const { catalogs } = useCatalogs();
  const [file, setFile] = useState<File | null>(null);
  const [subject, setSubject] = useState<string>('Other');
  const [customSubject, setCustomSubject] = useState<string>('');
  const [isCustomSubject, setIsCustomSubject] = useState<boolean>(false);
  const [tags, setTags] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    const finalSubject = isCustomSubject ? customSubject.trim() : subject;
    if (!finalSubject) return;

    const uploadData: UploadData = {
      file,
      subject: finalSubject as any,
      tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      dueDate: dueDate || undefined,
      uploadedBy: currentUser,
    };

    onUpload(uploadData);
    handleClose();
  };

  const handleClose = () => {
    setFile(null);
    setSubject('Other');
    setCustomSubject('');
    setIsCustomSubject(false);
    setTags('');
    setDueDate('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="upload-dialog-overlay">
      <div className="upload-dialog">
        <h2>📤 Завантажити новий матеріал</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>📁 Файл:</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              required
            />
          </div>

          <div className="form-group">
            <label>📖 Предмет:</label>
            <div className="subject-input-container">
              <select
                value={isCustomSubject ? 'custom' : subject}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setIsCustomSubject(true);
                  } else {
                    setIsCustomSubject(false);
                    setSubject(e.target.value);
                  }
                }}
              >
                {catalogs.subjects.map(subjectItem => (
                  <option key={subjectItem.id} value={subjectItem.name}>
                    {subjectItem.name}
                  </option>
                ))}
                <option value="custom">➕ Додати новий предмет</option>
              </select>
              {isCustomSubject && (
                <input
                  type="text"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Enter new subject name"
                  className="custom-subject-input"
                  required
                />
              )}
            </div>
          </div>

          <div className="form-group">
            <label>🏷️ Теги (через кому):</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g., exam, homework, lecture"
            />
          </div>

          <div className="form-group">
            <label>📅 Термін здачі (необов'язково):</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={handleClose} className="cancel-button">
              ❌ Скасувати
            </button>
            <button type="submit" className="upload-button" disabled={!file}>
              📤 Завантажити
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadDialog;
