import { useState, useEffect } from 'react';
import type { UploadedFile } from './types';
import { Navbar } from './components/Navbar';
import { UploadScreen } from './components/UploadScreen';
import { ResultScreen } from './components/ResultScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { AuthModal } from './components/AuthModal';
import './App.css';

export function App() {
  const [currentTab, setCurrentTab] = useState<'upload' | 'result' | 'history'>('upload');
  const [activeFile, setActiveFile] = useState<UploadedFile | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [darkMode]);

  const handleFileProcessed = (file: UploadedFile) => {
    setActiveFile(file);
    setCurrentTab('result');
  };

  const handleSelectFile = (file: UploadedFile) => {
    setActiveFile(file);
    setCurrentTab('result');
  };

  return (
    <div className="app-container">
      <Navbar
        currentTab={currentTab}
        onTabChange={(tab) => setCurrentTab(tab)}
        hasActiveFile={activeFile !== null}
        onViewCurrent={() => setCurrentTab('result')}
        onOpenAuth={() => setAuthOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />

      <main className="main-content">
        {currentTab === 'upload' && (
          <UploadScreen onFileProcessed={handleFileProcessed} />
        )}
        {currentTab === 'result' && activeFile && (
          <ResultScreen
            file={activeFile}
            onUpdateFile={(updated) => setActiveFile(updated)}
            onNewFile={() => setCurrentTab('upload')}
          />
        )}
        {currentTab === 'history' && (
          <HistoryScreen onSelectFile={handleSelectFile} />
        )}
      </main>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export default App;
