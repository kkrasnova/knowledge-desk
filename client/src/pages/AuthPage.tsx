import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthDialog from '../components/AuthDialog';

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'admin' | 'student' | 'teacher';
  createdAt: string;
  lastLogin?: string;
  preferences?: UserPreferences;
}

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

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [, setCurrentUser] = useState<User | null>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      navigate('/materials');
    }

    // Check for saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
    }
  }, [navigate]);

  useEffect(() => {
    // Apply theme
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    navigate('/materials');
  };

  const handleRegister = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    navigate('/materials');
  };

  const openAuthDialog = () => {
    setShowAuthDialog(true);
  };

  const closeAuthDialog = () => {
    setShowAuthDialog(false);
  };

  // const switchMode = () => {
  //   setIsLoginMode(!isLoginMode);
  // };

  return (
    <div className="auth-page">
      {/* Background Elements */}
      <div className="auth-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
        </div>
      </div>

      {/* Header */}
      <header className="auth-header">
        <div className="auth-header-content">
          <div className="logo">
            <h1>📚 Knowledge Desk</h1>
            <p>Your Personal Learning Hub</p>
          </div>
          <button onClick={toggleTheme} className="theme-toggle">
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="auth-main">
        <div className="auth-container">
          {/* Left Side - Welcome */}
          <div className="auth-welcome">
            <div className="welcome-content">
              <h2 className="welcome-title">
                {isLoginMode ? 'Welcome Back!' : 'Join Our Community!'}
              </h2>
              <p className="welcome-description">
                {isLoginMode 
                  ? 'Sign in to access your materials and continue learning'
                  : 'Create your account and start organizing your study materials'
                }
              </p>
              
              <div className="features">
                <div className="feature">
                  <span className="feature-icon">📁</span>
                  <span>Organize Materials</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">🔍</span>
                  <span>Smart Search</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">📊</span>
                  <span>Progress Tracking</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">⚙️</span>
                  <span>Custom Preferences</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Auth Form */}
          <div className="auth-form-container">
            <div className="auth-form-card">
              <div className="form-header">
                <h3>{isLoginMode ? '🔐 Sign In' : '📝 Sign Up'}</h3>
                <p>
                  {isLoginMode 
                    ? 'Enter your credentials to access your account'
                    : 'Fill in your details to create a new account'
                  }
                </p>
              </div>

              <div className="form-content">
                {/* Google OAuth Button */}
                <button className="google-auth-btn" onClick={openAuthDialog}>
                  <div className="google-icon"></div>
                  Continue with Google
                </button>

                <div className="divider">
                  <span>or</span>
                </div>

                {/* Mode Toggle */}
                <div className="mode-toggle">
                  <button 
                    className={`mode-btn ${isLoginMode ? 'active' : ''}`}
                    onClick={() => setIsLoginMode(true)}
                  >
                    Sign In
                  </button>
                  <button 
                    className={`mode-btn ${!isLoginMode ? 'active' : ''}`}
                    onClick={() => setIsLoginMode(false)}
                  >
                    Sign Up
                  </button>
                </div>

                {/* Auth Buttons */}
                <div className="auth-buttons">
                  <button 
                    className="primary-btn"
                    onClick={openAuthDialog}
                  >
                    {isLoginMode ? '🔐 Sign In' : '📝 Sign Up'}
                  </button>
                  
                  <button 
                    className="secondary-btn"
                    onClick={openAuthDialog}
                  >
                    ⚙️ Set Preferences
                  </button>
                </div>

                {/* Demo Account */}
                <div className="demo-section">
                  <p>Try with demo account:</p>
                  <div className="demo-buttons">
                    <button 
                      className="demo-btn"
                      onClick={() => {
                        const demoUser: User = {
                          id: 'demo',
                          username: 'demo',
                          email: 'demo@knowledge-desk.com',
                          fullName: 'Demo User',
                          role: 'student',
                          createdAt: new Date().toISOString(),
                          preferences: {
                            theme: isDarkMode ? 'dark' : 'light',
                            defaultSubject: 'Programming',
                            favoriteSubjects: ['Programming', 'Math'],
                            defaultColumns: ['name', 'ext', 'subject', 'dueDate', 'createdAt', 'actions'],
                            notifications: {
                              email: true,
                              push: true,
                              newMaterials: true,
                              dueDateReminders: true
                            },
                            language: 'en',
                            timezone: 'UTC'
                          }
                        };
                        handleLogin(demoUser);
                      }}
                    >
                      👤 Demo User
                    </button>
                    <button 
                      className="demo-btn"
                      onClick={() => {
                        const adminUser: User = {
                          id: 'admin',
                          username: 'admin',
                          email: 'admin@knowledge-desk.com',
                          fullName: 'Administrator',
                          role: 'admin',
                          createdAt: new Date().toISOString(),
                          preferences: {
                            theme: isDarkMode ? 'dark' : 'light',
                            defaultSubject: 'Programming',
                            favoriteSubjects: ['Programming', 'Math', 'Economics'],
                            defaultColumns: ['name', 'ext', 'subject', 'dueDate', 'createdAt', 'modifiedAt', 'uploadedBy', 'editedBy', 'actions'],
                            notifications: {
                              email: true,
                              push: true,
                              newMaterials: true,
                              dueDateReminders: true
                            },
                            language: 'en',
                            timezone: 'UTC'
                          }
                        };
                        handleLogin(adminUser);
                      }}
                    >
                      👑 Admin
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="auth-footer">
        <p>&copy; 2025 Knowledge Desk. All rights reserved.</p>
        <div className="footer-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#support">Support</a>
        </div>
      </footer>

      {/* Auth Dialog */}
      <AuthDialog
        isOpen={showAuthDialog}
        onClose={closeAuthDialog}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    </div>
  );
};

export default AuthPage;
