import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import type { UploadedFile } from '../types';
import { uploadFile, fetchFileDetail } from '../api';

interface UploadScreenProps {
  onFileProcessed: (file: UploadedFile) => void;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({ onFileProcessed }) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = async (file: File) => {
    setErrorMsg(null);
    setUploading(true);
    setProgress(20);

    try {
      const res = await uploadFile(file, (p) => setProgress(p));
      setProgress(80);

      // If backend returns status pending/processing, poll or fetch details
      let currentFile = res;
      let attempts = 0;
      while ((currentFile.status === 'pending' || currentFile.status === 'processing') && attempts < 10) {
        await new Promise(r => setTimeout(r, 2000));
        try {
          currentFile = await fetchFileDetail(currentFile.id);
        } catch {
          // ignore poll error
        }
        attempts++;
      }

      setProgress(100);
      setTimeout(() => {
        setUploading(false);
        onFileProcessed(currentFile);
      }, 500);
    } catch (err: any) {
      setUploading(false);
      setErrorMsg(err.message || 'Faylni qayta ishlashda xatolik yuz berdi. Qaytadan urinib ko\'ring.');
    }
  };

  return (
    <div className="upload-screen">
      <div className="upload-hero">
        <h1>Tartibsiz fayllarni toza jadvallarga aylantiring</h1>
        <p>Excel, CSV, PDF, Word yoki matnli fayllaringizni yuklang. AI ularni avtomatik ravishda tartibli ustunlarga ajratib beradi.</p>
      </div>

      <div
        className={`dropzone ${dragOver ? 'drag-over' : ''} ${uploading ? 'uploading' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
          accept=".csv,.xlsx,.xls,.pdf,.docx,.doc,.txt"
        />

        {uploading ? (
          <div className="upload-progress-state">
            <Loader2 className="spinner" size={48} />
            <h3>Fayl tahlil qilinmoqda...</h3>
            <p>AI ma'lumotlarni o'qib, jadval ko'rinishiga keltirmoqda ({progress}%)</p>
            <div className="progress-bar-container">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        ) : (
          <div className="upload-prompt">
            <div className="upload-icon-circle">
              <UploadCloud size={36} />
            </div>
            <h3>Faylni shu yerga tashlang yoki tanlang</h3>
            <p>Qo'llab-quvvatlanadigan formatlar:</p>
            <div className="format-badges">
              <span className="badge">Excel (.xlsx)</span>
              <span className="badge">CSV</span>
              <span className="badge">PDF</span>
              <span className="badge">Word (.docx)</span>
              <span className="badge">TXT</span>
            </div>
            <button className="primary-btn">Fayl tanlash</button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="features-grid">
        <div className="feature-card">
          <FileSpreadsheet size={24} className="feature-icon" />
          <h4>Avtomatik ustunlar</h4>
          <p>Tartibsiz qatorlar va matnlar silliq ustunlarga ajratiladi.</p>
        </div>
        <div className="feature-card">
          <CheckCircle2 size={24} className="feature-icon" />
          <h4>Tahrirlash va tuzatish</h4>
          <p>Jadval katakchalarini bevosita o'zgartiring va moslashtiring.</p>
        </div>
        <div className="feature-card">
          <FileText size={24} className="feature-icon" />
          <h4>Qulay eksport</h4>
          <p>Natijani CSV, Excel, JSON yoki PDF formatida yuklab oling.</p>
        </div>
      </div>
    </div>
  );
};
