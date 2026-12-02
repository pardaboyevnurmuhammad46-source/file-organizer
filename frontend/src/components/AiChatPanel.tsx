import React, { useState } from 'react';
import { Send, Sparkles, Bot, User } from 'lucide-react';
import type { ChatMessage, UploadedFile } from '../types';
import { sendAiInstruction, updateFile } from '../api';

interface AiChatPanelProps {
  file: UploadedFile;
  onUpdateFile: (updated: UploadedFile) => void;
}

export const AiChatPanel: React.FC<AiChatPanelProps> = ({ file, onUpdateFile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Salom! Men "Tartib" sun'iy intellekt yordamchisiman. Bu fayl bo'yicha qanday o'zgartirish yoki tahlil kerak? (Masalan: "Telefon raqamlarni +998... formatiga o'tkaz", "Bo'sh kataklarni 'Noma'lum' deb to'ldir")`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const query = input.trim();
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await sendAiInstruction(file.id, query);
      const updated = await updateFile(file.id, { rows: res.rows });
      onUpdateFile(updated);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: res.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: err.message || 'Xatolik yuz berdi. Qaytadan urinib ko\'ring.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-chat-panel">
      <div className="ai-chat-header">
        <Sparkles size={18} className="sparkle-icon" />
        <span>AI Yordamchi bilan suhbat</span>
      </div>

      <div className="ai-chat-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`chat-message ${msg.sender}`}>
            <div className="message-avatar">
              {msg.sender === 'ai' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div className="message-bubble">
              <p>{msg.text}</p>
              <span className="message-time">{msg.timestamp}</span>
            </div>
          </div>
        ))}
        {loading && (
          <div className="chat-message ai loading">
            <div className="message-avatar">
              <Bot size={16} />
            </div>
            <div className="message-bubble">
              <div className="typing-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="ai-chat-input-form">
        <input
          type="text"
          placeholder="AI ga ko'rsatma bering (masalan: telefonlarni formatla)..."
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <button type="submit" disabled={!input.trim() || loading} aria-label="Yuborish">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};
