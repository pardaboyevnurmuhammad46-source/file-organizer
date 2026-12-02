import React, { useState } from 'react';
import type { UploadedFile } from '../types';
import { AiChatPanel } from './AiChatPanel';
import { FileDown, PlusCircle, Columns, FileText, Check } from 'lucide-react';
import { updateFile, getExportUrl } from '../api';

interface ResultScreenProps {
  file: UploadedFile;
  onUpdateFile: (updated: UploadedFile) => void;
  onNewFile: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ file, onUpdateFile, onNewFile }) => {
  const [showRaw, setShowRaw] = useState(true);
  const [editingCell, setEditingCell] = useState<{ rowIndex: number; colKey: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const handleCellClick = (rowIndex: number, colKey: string, val: any) => {
    setEditingCell({ rowIndex, colKey });
    setEditValue(val ?? '');
  };

  const handleCellBlur = async (rowIndex: number, colKey: string) => {
    if (!editingCell) return;
    const updatedRows = [...file.rows];
    updatedRows[rowIndex] = {
      ...updatedRows[rowIndex],
      [colKey]: editValue
    };

    try {
      const updated = await updateFile(file.id, { rows: updatedRows });
      onUpdateFile(updated);
    } catch {
      onUpdateFile({
        ...file,
        rows: updatedRows
      });
    }
    setEditingCell(null);
  };

  const handleExport = (type: 'csv' | 'excel' | 'json' | 'pdf') => {
    // Try to use backend export URL or client-side download fallback
    const url = getExportUrl(file.id, type);
    
    if (type === 'csv') {
      const headers = file.columns.join(',');
      const rowsCsv = file.rows.map(r => file.columns.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','));
      const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rowsCsv].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `${file.original_name}_tartib.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (type === 'json') {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(file.rows, null, 2));
      const link = document.createElement('a');
      link.setAttribute('href', dataStr);
      link.setAttribute('download', `${file.original_name}_tartib.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Excel / PDF download attempt via url or fallback
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `${file.original_name}_tartib.${type === 'excel' ? 'xlsx' : 'pdf'}`);
      link.setAttribute('target', '_blank');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    setExportSuccess(`${type.toUpperCase()} yuklab olindi!`);
    setTimeout(() => setExportSuccess(null), 3000);
  };

  return (
    <div className="result-screen">
      <div className="result-topbar">
        <div className="file-info-header">
          <h2>{file.original_name}</h2>
          <span className="status-badge done">Tayyor</span>
          <span className="date-info">{new Date(file.created_at).toLocaleString()}</span>
        </div>
        <div className="topbar-actions">
          <button
            className={`toggle-raw-btn ${showRaw ? 'active' : ''}`}
            onClick={() => setShowRaw(!showRaw)}
          >
            <Columns size={16} />
            <span>Asl matnni ko'rsatish</span>
          </button>
          <button className="primary-btn outline" onClick={onNewFile}>
            <PlusCircle size={16} />
            <span>Yangi fayl yuklash</span>
          </button>
        </div>
      </div>

      <div className={`result-content-grid ${showRaw ? 'split' : 'full'}`}>
        {showRaw && (
          <div className="raw-panel">
            <div className="panel-header">
              <FileText size={16} />
              <span>Asl tartibsiz qatorlar</span>
            </div>
            <div className="raw-lines-list">
              {file.raw && file.raw.length > 0 ? (
                file.raw.map((line, idx) => (
                  <div key={idx} className="raw-line-item">
                    <span className="line-num">{idx + 1}</span>
                    <span className="line-text">{line}</span>
                  </div>
                ))
              ) : (
                <p className="empty-text">Asl qatorlar topilmadi</p>
              )}
            </div>
          </div>
        )}

        <div className="table-panel">
          <div className="panel-header">
            <span>Tozalangan jadval (Tahrirlash mumkin)</span>
            <span className="row-count">{file.rows?.length || 0} ta qator</span>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="th-num">#</th>
                  {file.columns?.map((col, idx) => (
                    <th key={idx}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {file.rows && file.rows.length > 0 ? (
                  file.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td className="td-num">{rIdx + 1}</td>
                      {file.columns.map((col, cIdx) => {
                        const val = row[col];
                        const isEmpty = !val || String(val).trim() === '';
                        const isEditing = editingCell?.rowIndex === rIdx && editingCell?.colKey === col;

                        return (
                          <td
                            key={cIdx}
                            className={`${isEmpty ? 'highlight-empty' : ''} ${isEditing ? 'editing' : ''}`}
                            onClick={() => !isEditing && handleCellClick(rIdx, col, val)}
                          >
                            {isEditing ? (
                              <input
                                type="text"
                                autoFocus
                                value={editValue}
                                onChange={e => setEditValue(e.target.value)}
                                onBlur={() => handleCellBlur(rIdx, col)}
                                onKeyDown={e => e.key === 'Enter' && handleCellBlur(rIdx, col)}
                              />
                            ) : (
                              <span>{isEmpty ? '(Bo\'sh)' : String(val)}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={(file.columns?.length || 0) + 1} className="empty-table">
                      Ma'lumotlar topilmadi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="export-bar">
            <div className="export-buttons">
              <button className="export-btn" onClick={() => handleExport('csv')}>
                <FileDown size={16} />
                <span>CSV yuklab olish</span>
              </button>
              <button className="export-btn" onClick={() => handleExport('excel')}>
                <FileDown size={16} />
                <span>Excel yuklab olish</span>
              </button>
              <button className="export-btn" onClick={() => handleExport('json')}>
                <FileDown size={16} />
                <span>JSON yuklab olish</span>
              </button>
              <button className="export-btn" onClick={() => handleExport('pdf')}>
                <FileDown size={16} />
                <span>PDF yuklab olish</span>
              </button>
            </div>
            {exportSuccess && (
              <div className="export-success-toast">
                <Check size={16} />
                <span>{exportSuccess}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bottom-chat-section">
        <AiChatPanel file={file} onUpdateFile={onUpdateFile} />
      </div>
    </div>
  );
};
