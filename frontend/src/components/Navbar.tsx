import React from 'react';
import { FileSpreadsheet, UploadCloud, History, LogIn, Moon, Sun } from 'lucide-react';

interface NavbarProps {
  currentTab: 'upload' | 'result' | 'history';
  onTabChange: (tab: 'upload' | 'history') => void;
  hasActiveFile: boolean;
  onViewCurrent: () => void;
  onOpenAuth: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  hasActiveFile,
  onViewCurrent,
  onOpenAuth,
  darkMode,
  onToggleDarkMode,
}) => {
  return (
    <header className="navbar">
      <div className="navbar-brand" onClick={() => onTabChange('upload')}>
        <div className="brand-logo">
          <FileSpreadsheet size={24} />
        </div>
        <span className="brand-title">Tartib</span>
        <span className="brand-badge">AI Jadvallar</span>
      </div>

      <nav className="navbar-nav">
        <button
          className={`nav-btn ${currentTab === 'upload' ? 'active' : ''}`}
          onClick={() => onTabChange('upload')}
        >
          <UploadCloud size={18} />
          <span>Fayl yuklash</span>
        </button>

        {hasActiveFile && (
          <button
            className={`nav-btn ${currentTab === 'result' ? 'active' : ''}`}
            onClick={onViewCurrent}
          >
            <FileSpreadsheet size={18} />
            <span>Natija</span>
          </button>
        )}

        <button
          className={`nav-btn ${currentTab === 'history' ? 'active' : ''}`}
          onClick={() => onTabChange('history')}
        >
          <History size={18} />
          <span>Tarix</span>
        </button>
      </nav>

      <div className="navbar-actions">
        <button
          className="icon-btn"
          onClick={onToggleDarkMode}
          title={darkMode  ? "Kunduzgi rejim" : "Tungi rejim"}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="auth-btn" onClick={onOpenAuth}>
          <LogIn size={16} />
          <span>Kirish</span>
        </button>
      </div>
    </header>
  );
};
