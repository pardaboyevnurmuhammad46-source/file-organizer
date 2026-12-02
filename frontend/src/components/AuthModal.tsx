import React, { useState } from 'react';
import { X, LogIn, UserPlus } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Yopish">
          <X size={20} />
        </button>

        <div className="modal-header">
          <div className="modal-icon-circle">
            {isLogin ? <LogIn size={24} /> : <UserPlus size={24} />}
          </div>
          <h2>{isLogin ? 'Tizimga kirish' : 'Ro\'yxatdan o\'tish'}</h2>
          <p>{isLogin ? 'Hisobingizga kiring va fayllaringizni boshqaring' : 'Yangi hisob yarating va boshlang'}</p>
        </div>

        {success ? (
          <div className="auth-success-msg">
            <p>Muvaffaqiyatli bajarildi!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email manzil</label>
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Parol</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="primary-btn full">
              {isLogin ? 'Kirish' : 'Ro\'yxatdan o\'tish'}
            </button>
          </form>
        )}

        <div className="modal-switch">
          <span>{isLogin ? 'Hisobingiz yo\'qmi?' : 'Hisobingiz bormi?'}</span>
          <button type="button" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Ro\'yxatdan o\'tish' : 'Kirish'}
          </button>
        </div>
      </div>
    </div>
  );
};
