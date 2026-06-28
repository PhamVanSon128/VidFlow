import React from 'react';
import { 
  Film, 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Settings, 
  Plus, 
  Sparkles,
  Layers,
  LogOut,
  User
} from 'lucide-react';
import { Project } from '../types';

interface SidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onCreateProjectClick: () => void;
  isApiKeyConfigured: boolean;
  currentUser: { name: string; username: string } | null;
  onLogout: () => void;
  googleLinked?: boolean;
  googleEmail?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  projects,
  activeProjectId,
  setActiveProjectId,
  activeTab,
  setActiveTab,
  onCreateProjectClick,
  isApiKeyConfigured,
  currentUser,
  onLogout,
  googleLinked,
  googleEmail
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Bảng làm việc', icon: LayoutDashboard },
    { id: 'characters', label: 'Quản lý nhân vật', icon: Users },
    { id: 'scheduler', label: 'Lịch tự động chạy', icon: Calendar },
    { id: 'settings', label: 'Cấu hình hệ thống', icon: Settings },
  ];

  const activeProject = projects.find(p => p.id === activeProjectId);

  return (
    <div className="glass-panel" style={{
      width: '280px',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: '0',
      borderTop: 'none',
      borderBottom: 'none',
      borderLeft: 'none',
      zIndex: 10
    }}>
      {/* Branding */}
      <div style={{
        padding: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div style={{
          background: 'var(--accent-gradient)',
          padding: '8px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
        }}>
          <Film size={22} color="#fff" />
        </div>
        <div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.5px' }} className="gradient-text">
            VidFlow
          </span>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            AI Shorts Studio
          </div>
        </div>
      </div>

      {/* Project Selector */}
      <div style={{ padding: '20px 16px 12px 16px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '8px',
          padding: '0 4px'
        }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Dự án hoạt động
          </span>
          <button 
            onClick={onCreateProjectClick}
            style={{
              background: 'rgba(99, 102, 241, 0.1)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              padding: '2px',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all var(--transition-fast)'
            }}
            title="Tạo dự án mới"
          >
            <Plus size={16} />
          </button>
        </div>

        {projects.length === 0 ? (
          <button
            onClick={onCreateProjectClick}
            style={{
              width: '100%',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px dashed var(--border-color)',
              borderRadius: '8px',
              padding: '12px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all var(--transition-fast)'
            }}
          >
            <Layers size={16} />
            Chưa có dự án nào
          </button>
        ) : (
          <select
            value={activeProjectId || ''}
            onChange={(e) => setActiveProjectId(e.target.value || null)}
            style={{
              width: '100%',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            {projects.map((proj) => (
              <option key={proj.id} value={proj.id}>
                {proj.name} ({proj.destination})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Main Navigation */}
      <div style={{ flex: 1, padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              disabled={!activeProjectId && item.id === 'dashboard'}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                border: 'none',
                borderRadius: '8px',
                background: isActive ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                color: isActive ? '#fff' : 'var(--text-secondary)',
                fontFamily: 'var(--font-main)',
                fontSize: '0.925rem',
                fontWeight: isActive ? 600 : 500,
                cursor: activeProjectId || item.id !== 'dashboard' ? 'pointer' : 'not-allowed',
                textAlign: 'left',
                opacity: !activeProjectId && item.id === 'dashboard' ? 0.4 : 1,
                borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                paddingLeft: isActive ? '13px' : '16px', // adjust padding for border
                transition: 'all var(--transition-fast)'
              }}
            >
              <Icon size={18} color={isActive ? 'var(--primary)' : 'currentColor'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* API Key Status & Footer */}
      <div style={{
        padding: '20px 16px',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255, 255, 255, 0.02)',
          padding: '10px 12px',
          borderRadius: '8px',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={14} color={isApiKeyConfigured ? '#10b981' : '#f59e0b'} />
            <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Gemini API
            </span>
          </div>
          <span className={`badge ${isApiKeyConfigured ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>
            {isApiKeyConfigured ? 'Đang bật' : 'Chưa nhập'}
          </span>
        </div>

        {googleLinked && googleEmail && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.02)',
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
            marginTop: '-4px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
              <svg viewBox="0 0 24 24" width="12" height="12" style={{ flexShrink: 0 }}>
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }} title={googleEmail}>
                {googleEmail}
              </span>
            </div>
            <span className="badge badge-success" style={{ fontSize: '0.6rem', padding: '2px 4px', height: 'auto' }}>
              Linked
            </span>
          </div>
        )}

        {activeProject && (
          <div style={{
            fontSize: '0.7rem',
            color: 'var(--text-muted)',
            textAlign: 'center',
            background: 'rgba(99, 102, 241, 0.03)',
            padding: '6px',
            borderRadius: '4px',
            border: '1px dashed rgba(99, 102, 241, 0.15)',
            marginBottom: '4px'
          }}>
            Nhân vật: <strong>{activeProject.characterId ? 'Đã liên kết' : 'Chưa chọn'}</strong>
          </div>
        )}

        {/* User Account Session Info */}
        {currentUser && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(99, 102, 241, 0.05)',
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid rgba(99, 102, 241, 0.15)',
            marginTop: '4px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                padding: '6px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <User size={14} color="var(--primary)" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {currentUser.name}
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {currentUser.username}
                </span>
              </div>
            </div>
            <button
              onClick={onLogout}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                borderRadius: '4px',
                transition: 'all var(--transition-fast)'
              }}
              title="Đăng xuất tài khoản"
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
            >
              <LogOut size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
