import React, { useState } from 'react';
import './AuthDialog.css';

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'student' | 'teacher' | 'admin';
  createdAt: string;
  lastLogin?: string;
}

interface AuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
}

const AuthDialog: React.FC<AuthDialogProps> = ({ isOpen, onClose, onLogin, onRegister }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    role: 'student' as 'student' | 'teacher' | 'admin'
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFormFilled, setIsFormFilled] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      if (isLoginMode) {
        // API call to server for authentication
        const response = await fetch('http://localhost:3001/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: formData.username,
            role: formData.role
          }),
        });

        if (response.ok) {
          const authData = await response.json();
          const user: User = {
            id: '1',
            username: authData.user,
            email: `${authData.user}@knowledge-desk.com`,
            fullName: authData.user === 'admin' ? 'Administrator' : 'Student',
            role: authData.role,
            createdAt: new Date().toISOString()
          };
          onLogin(user);
          setSuccess('Вхід виконано успішно!');
          setTimeout(() => onClose(), 1000);
        } else if (formData.username === 'student' && formData.password === 'student123') {
          const user: User = {
            id: '2',
            username: 'student',
            email: 'student@university.edu',
            fullName: 'Student User',
            role: 'student',
            createdAt: new Date().toISOString()
          };
          onLogin(user);
          setSuccess('Вхід виконано успішно!');
          setTimeout(() => onClose(), 1000);
        } else {
          setError('Невірне ім\'я користувача або пароль');
        }
      } else {
        // Регистрация
        if (!formData.username || !formData.email || !formData.password || !formData.fullName) {
          setError('Всі поля обов\'язкові для заповнення');
          return;
        }

        const user: User = {
          id: Date.now().toString(),
          username: formData.username,
          email: formData.email,
          fullName: formData.fullName,
          role: formData.role,
          createdAt: new Date().toISOString()
        };
        
        onRegister(user);
        setSuccess('Реєстрація пройшла успішно!');
        setTimeout(() => onClose(), 1000);
      }
    } catch (err) {
      setError('Сталася помилка. Спробуйте ще раз.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleQuickLogin = (username: string, role: string) => {
    // Заповнюємо форму автоматично
    setFormData({
      username: username,
      email: `${username}@knowledge-desk.com`,
      password: `${username}123`, // Стандартний пароль
      fullName: username === 'admin' ? 'Administrator' : username === 'teacher' ? 'Teacher' : 'Student',
      role: role as 'student' | 'teacher' | 'admin'
    });
    
    setIsFormFilled(true);
    setSuccess(`✅ Форму заповнено для ${username}. Введіть пароль і натисніть "Увійти".`);
    setTimeout(() => setSuccess(null), 5000);
  };

  const switchMode = () => {
    setIsLoginMode(!isLoginMode);
    setError(null);
    setSuccess(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      fullName: '',
      role: 'student'
    });
  };

  return (
    <div className="auth-dialog-overlay" onClick={onClose}>
      <div className="auth-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="auth-header">
          <h2>
            {isLoginMode ? (
              <>
                🔐 Вхід в систему
              </>
            ) : (
              <>
                📝 Реєстрація
              </>
            )}
          </h2>
          <button className="close-button" onClick={onClose} title="Закрити">
            ✕
          </button>
        </div>

        <form className={`auth-form ${isFormFilled ? 'form-filled' : ''}`} onSubmit={handleSubmit}>
          <div className="form-group">
            <label>👤 Ім'я користувача</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Введіть ім'я користувача"
              required
            />
          </div>

          {!isLoginMode && (
            <>
              <div className="form-group">
                <label>📧 Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Введіть email"
                  required
                />
              </div>

              <div className="form-group">
                <label>👨‍🎓 Повне ім'я</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Введіть повне ім'я"
                  required
                />
              </div>

              <div className="form-group">
                <label>🎭 Роль</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                >
                  <option value="student">🎓 Студент</option>
                  <option value="teacher">👨‍🏫 Преподаватель</option>
                  <option value="admin">👑 Администратор</option>
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label>🔒 Пароль</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Введіть пароль"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <div className="form-actions">
            <button type="submit" className={`submit-button ${isFormFilled ? 'form-filled-btn' : ''}`} disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="loading-spinner">⏳</span>
                  Завантаження...
                </>
              ) : isLoginMode ? (
                <>
                  {isFormFilled ? '✅' : '🚀'} Увійти
                </>
              ) : (
                <>
                  📝 Зареєструватися
                </>
              )}
            </button>
            <button type="button" className="switch-mode-button" onClick={switchMode}>
              {isLoginMode ? '📝 Немає акаунту? Зареєструватися' : '🔐 Вже є акаунт? Увійти'}
            </button>
          </div>

        </form>

        <div className="demo-credentials">
          <h4>🎯 Демо аккаунти:</h4>
          <p><strong>👑 Адміністратор:</strong> admin / admin123</p>
          <p><strong>🎓 Студент:</strong> student / student123</p>
          <p><strong>👨‍🏫 Викладач:</strong> teacher / teacher123</p>
          
          <div className="quick-login-buttons">
            <h4>⚡ Швидке заповнення:</h4>
            <p>Натисніть кнопку, щоб автоматично заповнити форму, потім введіть пароль і натисніть "Увійти"</p>
            <button 
              type="button" 
              className="quick-login-btn admin"
              onClick={() => handleQuickLogin('admin', 'admin')}
            >
              👑 Заповнити як Адміністратор
            </button>
            <button 
              type="button" 
              className="quick-login-btn student"
              onClick={() => handleQuickLogin('student', 'student')}
            >
              🎓 Заповнити як Студент
            </button>
            <button 
              type="button" 
              className="quick-login-btn teacher"
              onClick={() => handleQuickLogin('teacher', 'teacher')}
            >
              👨‍🏫 Заповнити як Викладач
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthDialog;