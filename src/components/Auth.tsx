import React, { useState, useEffect } from 'react';
import { Mail, Phone, Lock, Film, AlertCircle, CheckCircle2, User } from 'lucide-react';

interface AuthProps {
  onLoginSuccess: (user: { id: string; name: string; username: string }) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [authType, setAuthType] = useState<'email' | 'phone'>('email');

  // Input states (pre-populated with default account credentials)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('abc@gmail.com');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Automatically register default user if not exists
  useEffect(() => {
    const usersJson = localStorage.getItem('vidflow_users');
    const users = usersJson ? JSON.parse(usersJson) : [];
    const defaultUsername = 'abc@gmail.com';
    const hasDefault = users.some((u: any) => u.username === defaultUsername);
    
    if (!hasDefault) {
      const defaultUser = {
        id: 'user-default',
        name: 'Default User',
        username: defaultUsername,
        password: '123'
      };
      users.push(defaultUser);
      localStorage.setItem('vidflow_users', JSON.stringify(users));
    }
  }, []);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const usersJson = localStorage.getItem('vidflow_users');
    const users = usersJson ? JSON.parse(usersJson) : [];

    const username = authType === 'email' ? email.trim() : phone.trim();

    if (!username || !password) {
      setError('Vui lòng điền đầy đủ các thông tin bắt buộc.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Vui lòng nhập tên hiển thị.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Mật khẩu xác nhận không khớp.');
        return;
      }
      if (password.length < 6) {
        setError('Mật khẩu phải chứa ít nhất 6 ký tự.');
        return;
      }

      // Check duplicates
      const exists = users.find((u: any) => u.username === username);
      if (exists) {
        setError(authType === 'email' ? 'Email này đã được đăng ký tài khoản.' : 'Số điện thoại này đã được đăng ký.');
        return;
      }

      // Register new user
      const newUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        username: username,
        password: password // In real systems we hash, but local persistence uses plain/base64
      };

      users.push(newUser);
      localStorage.setItem('vidflow_users', JSON.stringify(users));
      
      setSuccess('Đăng ký thành công! Đang tự động đăng nhập...');
      setTimeout(() => {
        localStorage.setItem('vidflow_current_user', JSON.stringify({ id: newUser.id, name: newUser.name, username: newUser.username }));
        onLoginSuccess({ id: newUser.id, name: newUser.name, username: newUser.username });
      }, 1500);

    } else {
      // Login
      const user = users.find((u: any) => u.username === username && u.password === password);
      
      if (user) {
        setSuccess('Đăng nhập thành công!');
        setTimeout(() => {
          localStorage.setItem('vidflow_current_user', JSON.stringify({ id: user.id, name: user.name, username: user.username }));
          onLoginSuccess({ id: user.id, name: user.name, username: user.username });
        }, 1000);
      } else {
        setError('Tài khoản hoặc mật khẩu không chính xác.');
      }
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.12) 0%, #030712 100%)',
      padding: '20px',
      fontFamily: 'var(--font-main)'
    }}>
      
      {/* Decorative cosmic lights */}
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'var(--primary)',
        filter: 'blur(120px)',
        opacity: 0.15,
        top: '20%',
        left: '20%',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'var(--secondary)',
        filter: 'blur(120px)',
        opacity: 0.15,
        bottom: '20%',
        right: '20%',
        pointerEvents: 'none'
      }} />

      {/* Main card */}
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '450px',
        padding: '40px 32px',
        borderRadius: '24px',
        borderColor: 'rgba(99, 102, 241, 0.25)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6), 0 0 40px rgba(99, 102, 241, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        zIndex: 5
      }}>
        
        {/* Branding */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'var(--accent-gradient)',
            padding: '12px',
            borderRadius: '16px',
            display: 'flex',
            boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)'
          }}>
            <Film size={28} color="#fff" />
          </div>
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 800 }} className="gradient-text">
              VidFlow AI Studio
            </span>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Hệ thống dựng phim ngắn chuyên nghiệp tự động bằng AI
            </p>
          </div>
        </div>

        {/* Toggle Login/Signup Tabs */}
        <div style={{
          display: 'flex',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid var(--border-color)',
          borderRadius: '10px',
          padding: '4px'
        }}>
          <button
            onClick={() => { setMode('login'); setError(''); }}
            style={{
              flex: 1,
              padding: '8px',
              border: 'none',
              borderRadius: '8px',
              background: mode === 'login' ? 'var(--primary)' : 'transparent',
              color: mode === 'login' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            Đăng nhập
          </button>
          <button
            onClick={() => { setMode('signup'); setError(''); }}
            style={{
              flex: 1,
              padding: '8px',
              border: 'none',
              borderRadius: '8px',
              background: mode === 'signup' ? 'var(--primary)' : 'transparent',
              color: mode === 'signup' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            Đăng ký
          </button>
        </div>

        {/* Auth Type selection (Email vs Phone) */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => setAuthType('email')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'none',
              border: 'none',
              color: authType === 'email' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: authType === 'email' ? 600 : 500,
              cursor: 'pointer',
              borderBottom: authType === 'email' ? '2px solid var(--primary)' : '2px solid transparent',
              paddingBottom: '4px'
            }}
          >
            <Mail size={14} /> Email
          </button>
          <button
            type="button"
            onClick={() => setAuthType('phone')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'none',
              border: 'none',
              color: authType === 'phone' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: authType === 'phone' ? 600 : 500,
              cursor: 'pointer',
              borderBottom: authType === 'phone' ? '2px solid var(--primary)' : '2px solid transparent',
              paddingBottom: '4px'
            }}
          >
            <Phone size={14} /> Số điện thoại
          </button>
        </div>

        {/* Notification messages */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            borderRadius: '8px',
            padding: '10px 12px',
            color: '#fca5a5',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }} className="animate-fade-in">
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: '8px',
            padding: '10px 12px',
            color: '#a7f3d0',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }} className="animate-fade-in">
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {mode === 'signup' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Họ và tên *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
              </div>
            </div>
          )}

          {authType === 'email' ? (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Địa chỉ Email *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
              </div>
            </div>
          ) : (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Số điện thoại *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ví dụ: 0901234567"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Phone size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Mật khẩu *
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                style={{ paddingLeft: '38px' }}
                required
              />
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Xác nhận mật khẩu *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu..."
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="glow-button"
            style={{ width: '100%', justifyContent: 'center', marginTop: '8px', padding: '12px' }}
          >
            {mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
          </button>
        </form>

        {/* Footer */}
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Bảo mật thông tin • VidFlow Studio v1.2
        </div>
      </div>
    </div>
  );
};
