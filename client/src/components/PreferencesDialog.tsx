import React, { useState, useEffect } from 'react';

interface UserPreferences {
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

interface PreferencesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (preferences: UserPreferences) => void;
  initialPreferences?: UserPreferences;
}

const PreferencesDialog: React.FC<PreferencesDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  initialPreferences
}) => {
  const [preferences, setPreferences] = useState<UserPreferences>({
    theme: 'auto',
    defaultSubject: 'Programming',
    favoriteSubjects: [],
    defaultColumns: ['name', 'ext', 'subject', 'dueDate', 'createdAt', 'actions'],
    notifications: {
      email: true,
      push: true,
      newMaterials: true,
      dueDateReminders: true
    },
    language: 'en',
    timezone: 'UTC'
  });

  const availableSubjects = ['Math', 'Programming', 'Economics', 'Other'];
  const availableColumns = [
    { key: 'name', label: '📄 Name' },
    { key: 'ext', label: '📁 Type' },
    { key: 'subject', label: '📖 Subject' },
    { key: 'dueDate', label: '📅 Due Date' },
    { key: 'createdAt', label: '🕒 Created' },
    { key: 'modifiedAt', label: '✏️ Modified' },
    { key: 'uploadedBy', label: '👤 Uploaded By' },
    { key: 'editedBy', label: '✏️ Edited By' },
    { key: 'size', label: '💾 Size' },
    { key: 'tags', label: '🏷️ Tags' },
    { key: 'actions', label: '⚙️ Actions' }
  ];

  useEffect(() => {
    if (initialPreferences) {
      setPreferences(initialPreferences);
    }
  }, [initialPreferences]);

  const handleSubjectToggle = (subject: string) => {
    setPreferences(prev => ({
      ...prev,
      favoriteSubjects: prev.favoriteSubjects.includes(subject)
        ? prev.favoriteSubjects.filter(s => s !== subject)
        : [...prev.favoriteSubjects, subject]
    }));
  };

  const handleColumnToggle = (columnKey: string) => {
    setPreferences(prev => ({
      ...prev,
      defaultColumns: prev.defaultColumns.includes(columnKey)
        ? prev.defaultColumns.filter(c => c !== columnKey)
        : [...prev.defaultColumns, columnKey]
    }));
  };

  const handleNotificationChange = (key: keyof UserPreferences['notifications'], value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value
      }
    }));
  };

  const handleSave = () => {
    onSave(preferences);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="preferences-dialog-overlay">
      <div className="preferences-dialog">
        <div className="preferences-header">
          <h2>⚙️ User Preferences</h2>
          <button onClick={onClose} className="close-button" title="Close">×</button>
        </div>

        <div className="preferences-content">
          {/* Theme Selection */}
          <div className="preference-section">
            <h3>🎨 Theme</h3>
            <div className="preference-options">
              {[
                { value: 'light', label: '☀️ Light', icon: '☀️' },
                { value: 'dark', label: '🌙 Dark', icon: '🌙' },
                { value: 'auto', label: '🔄 Auto', icon: '🔄' }
              ].map(option => (
                <label key={option.value} className="preference-option">
                  <input
                    type="radio"
                    name="theme"
                    value={option.value}
                    checked={preferences.theme === option.value}
                    onChange={(e) => setPreferences(prev => ({ ...prev, theme: e.target.value as 'light' | 'dark' | 'auto' }))}
                  />
                  <span className="option-icon">{option.icon}</span>
                  <span className="option-label">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Default Subject */}
          <div className="preference-section">
            <h3>📚 Default Subject</h3>
            <select
              value={preferences.defaultSubject}
              onChange={(e) => setPreferences(prev => ({ ...prev, defaultSubject: e.target.value }))}
              className="preference-select"
            >
              {availableSubjects.map(subject => (
                <option key={subject} value={subject}>
                  {subject === 'Math' && '🧮'} 
                  {subject === 'Programming' && '💻'} 
                  {subject === 'Economics' && '💰'} 
                  {subject === 'Other' && '📄'} 
                  {subject}
                </option>
              ))}
            </select>
          </div>

          {/* Favorite Subjects */}
          <div className="preference-section">
            <h3>⭐ Favorite Subjects</h3>
            <div className="preference-chips">
              {availableSubjects.map(subject => (
                <button
                  key={subject}
                  className={`preference-chip ${preferences.favoriteSubjects.includes(subject) ? 'active' : ''}`}
                  onClick={() => handleSubjectToggle(subject)}
                >
                  {subject === 'Math' && '🧮'} 
                  {subject === 'Programming' && '💻'} 
                  {subject === 'Economics' && '💰'} 
                  {subject === 'Other' && '📄'} 
                  {subject}
                </button>
              ))}
            </div>
          </div>

          {/* Default Columns */}
          <div className="preference-section">
            <h3>📊 Default Columns</h3>
            <div className="preference-grid">
              {availableColumns.map(column => (
                <label key={column.key} className="preference-checkbox">
                  <input
                    type="checkbox"
                    checked={preferences.defaultColumns.includes(column.key)}
                    onChange={() => handleColumnToggle(column.key)}
                  />
                  <span className="checkbox-label">{column.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="preference-section">
            <h3>🔔 Notifications</h3>
            <div className="preference-grid">
              {Object.entries(preferences.notifications).map(([key, value]) => (
                <label key={key} className="preference-checkbox">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => handleNotificationChange(key as keyof UserPreferences['notifications'], e.target.checked)}
                  />
                  <span className="checkbox-label">
                    {key === 'email' && '📧 Email notifications'}
                    {key === 'push' && '🔔 Push notifications'}
                    {key === 'newMaterials' && '📄 New materials'}
                    {key === 'dueDateReminders' && '⏰ Due date reminders'}
                  </span>
                </label>
              ))}
            </div>
          </div>

        </div>

        <div className="preferences-actions">
          <button onClick={onClose} className="cancel-button">
            ❌ Cancel
          </button>
          <button onClick={handleSave} className="save-button">
            💾 Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default PreferencesDialog;
