import React, { useEffect, useState } from 'react';
import type { UploadedFile } from '../types';
import { fetchFiles } from '../api';
import { FileSpreadsheet, Clock, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

interface HistoryScreenProps {
  onSelectFile: (file: UploadedFile) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ onSelectFile }) => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    try {
      setLoading(true);
      const data = await fetchFiles();
      setFiles(data);
    } catch (err: any) {
      setError(err.message || 'Tarixni yuklab bo\'lmadi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="history-screen">
      <div className="history-header">
        <div>
          <h2>Yuklangan fayllar tarixi</h2>
          <p>Avval yuklangan va qayta ishlangan barcha fayllaringiz ro'yxati</p>
        </div>
      </div>

      {loading ? (
        <div className="history-loading">
          <Loader2 className="spinner" size={32} />
          <span>Yuklanmoqda...</span>
        </div>
      ) : error ? (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      ) : files.length === 0 ? (
        <div className="empty-history">
          <Clock size={48} />
          <h3>Hozircha tarix bo'sh</h3>
          <p>Yangi fayl yuklang va u shu yerda saqlanadi.</p>
        </div>
      ) : (
        <div className="history-list">
          {files.map(f => (
            <div key={f.id} className="history-card" onClick={() => onSelectFile(f)}>
              <div className="history-card-left">
                <div className="history-icon">
                  <FileSpreadsheet size={24} />
                </div>
                <div>
                  <h4>{f.original_name}</h4>
                  <span className="history-date">
                    <Clock size={14} />
                    {new Date(f.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="history-card-right">
                <span className={`status-badge ${f.status}`}>
                  {f.status === 'done' ? 'Tayyor' : f.status === 'processing' ? 'Jarayonda' : f.status === 'error' ? 'Xato' : 'Kutilmoqda'}
                </span>
                <button className="open-btn" aria-label="Ochish">
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
