import React, { useState } from 'react';
import { 
  FolderPlus, 
  Trash2, 
  Edit3, 
  Video, 
  Calendar, 
  User, 
  TrendingUp, 
  FileText,
  Clock
} from 'lucide-react';
import { Project, Character } from '../types';

interface ProjectManagerProps {
  projects: Project[];
  characters: Character[];
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  onCreateProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
  showCreateForm: boolean;
  setShowCreateForm: (show: boolean) => void;
  setActiveTab: (tab: string) => void;
}

export const ProjectManager: React.FC<ProjectManagerProps> = ({
  projects,
  characters,
  activeProjectId,
  setActiveProjectId,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  showCreateForm,
  setShowCreateForm,
  setActiveTab
}) => {
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  
  // Form states
  const [name, setName] = useState('');
  const [destination, setDestination] = useState<'Reel' | 'Tiktok' | 'Youtube'>('Tiktok');
  const [description, setDescription] = useState('');
  const [characterId, setCharacterId] = useState('');
  const [schedulerActive, setSchedulerActive] = useState(false);
  const [schedulerTime, setSchedulerTime] = useState('09:00');
  const [schedulerDays, setSchedulerDays] = useState<string[]>(['T2', 'T4', 'T6']);

  const availableDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  const resetForm = () => {
    setName('');
    setDestination('Tiktok');
    setDescription('');
    setCharacterId(characters[0]?.id || '');
    setSchedulerActive(false);
    setSchedulerTime('09:00');
    setSchedulerDays(['T2', 'T4', 'T6']);
    setEditingProject(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const projectData = {
      name,
      destination,
      description,
      characterId: characterId || (characters[0]?.id || ''),
      schedulerActive,
      schedulerTime,
      schedulerDays
    };

    if (editingProject) {
      onUpdateProject({
        ...editingProject,
        ...projectData
      });
    } else {
      onCreateProject(projectData);
    }
    
    resetForm();
    setShowCreateForm(false);
  };

  const handleEditClick = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingProject(project);
    setName(project.name);
    setDestination(project.destination);
    setDescription(project.description);
    setCharacterId(project.characterId);
    setSchedulerActive(project.schedulerActive);
    setSchedulerTime(project.schedulerTime);
    setSchedulerDays(project.schedulerDays);
    setShowCreateForm(true);
  };

  const handleDeleteClick = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Bạn có chắc chắn muốn xoá dự án "${name}" không?`)) {
      onDeleteProject(id);
    }
  };

  const toggleDay = (day: string) => {
    if (schedulerDays.includes(day)) {
      setSchedulerDays(schedulerDays.filter(d => d !== day));
    } else {
      setSchedulerDays([...schedulerDays, day]);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }} className="gradient-text">
            Quản lý dự án VidFlow
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Thêm mới và định cấu hình các luồng video tự động từ AI.
          </p>
        </div>
        {!showCreateForm && (
          <button 
            className="glow-button"
            onClick={() => { resetForm(); setShowCreateForm(true); }}
          >
            <FolderPlus size={18} />
            Dự án mới
          </button>
        )}
      </div>

      {/* Create / Edit Project Form */}
      {showCreateForm && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', fontWeight: 600 }}>
            {editingProject ? 'Chỉnh sửa dự án' : 'Tạo dự án mới'}
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Tên dự án *
                </label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Ví dụ: Lịch sử hào hùng Việt Nam"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Định dạng kênh đích
                </label>
                <select 
                  value={destination} 
                  onChange={(e) => setDestination(e.target.value as any)}
                >
                  <option value="Tiktok">TikTok Shorts (9:16)</option>
                  <option value="Reel">Facebook / Instagram Reels (9:16)</option>
                  <option value="Youtube">YouTube Shorts (9:16)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Nhân vật đại diện phát ngôn
                </label>
                {characters.length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: '#fbbf24', background: 'rgba(245, 158, 11, 0.05)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.15)' }}>
                    Chưa có nhân vật nào! Hãy tạo nhân vật trước ở tab "Quản lý nhân vật".
                  </div>
                ) : (
                  <select 
                    value={characterId} 
                    onChange={(e) => setCharacterId(e.target.value)}
                  >
                    {characters.map(char => (
                      <option key={char.id} value={char.id}>
                        {char.name} ({char.visualStyle})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Mô tả mục tiêu kênh (AI Prompt Context)
                </label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Mô tả phong cách, chủ đề cốt lõi của kênh. Đây sẽ là chỉ dẫn cho AI để tự động tạo kịch bản khi không có chủ đề cụ thể. Ví dụ: 'Kênh chuyên giải thích ngắn gọn, hài hước các sự kiện lịch sử chống ngoại xâm, sử dụng phong cách hoạt hình Pixar thân thiện.'"
                  style={{ height: '110px', resize: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingLeft: '20px', borderLeft: '1px solid var(--border-color)' }}>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={16} color="var(--primary)" />
                  Cấu hình lịch tự động chạy (Scheduler)
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Kích hoạt lịch chạy tự động:</span>
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={schedulerActive} 
                      onChange={(e) => setSchedulerActive(e.target.checked)} 
                    />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>

              {schedulerActive && (
                <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                      Thời gian kích hoạt hàng ngày
                    </label>
                    <input 
                      type="time" 
                      value={schedulerTime} 
                      onChange={(e) => setSchedulerTime(e.target.value)} 
                      style={{ maxWidth: '120px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      Các ngày trong tuần tự động sản xuất
                    </label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {availableDays.map(day => {
                        const isSelected = schedulerDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleDay(day)}
                            style={{
                              padding: '8px 12px',
                              borderRadius: '6px',
                              border: '1px solid',
                              borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)',
                              background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                              color: isSelected ? '#fff' : 'var(--text-secondary)',
                              cursor: 'pointer',
                              fontWeight: isSelected ? 600 : 500,
                              fontSize: '0.8rem',
                              transition: 'all var(--transition-fast)'
                            }}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button 
                  type="button" 
                  className="secondary-button"
                  onClick={() => { resetForm(); setShowCreateForm(false); }}
                >
                  Huỷ bỏ
                </button>
                <button 
                  type="submit" 
                  className="glow-button"
                  disabled={!name.trim()}
                >
                  {editingProject ? 'Lưu thay đổi' : 'Tạo dự án'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Projects List */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', 
        gap: '20px' 
      }}>
        {projects.map((project) => {
          const char = characters.find(c => c.id === project.characterId);
          const isSelected = activeProjectId === project.id;

          return (
            <div 
              key={project.id}
              onClick={() => setActiveProjectId(project.id)}
              className={`glass-panel ${isSelected ? 'glass-panel-glow' : ''}`}
              style={{ 
                padding: '20px', 
                cursor: 'pointer',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                transform: isSelected ? 'scale(1.01)' : 'none',
                borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)',
                background: isSelected ? 'rgba(99, 102, 241, 0.03)' : 'var(--bg-card)'
              }}
            >
              {/* Top Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {project.name}
                  </h4>
                  <span className="badge badge-primary" style={{ marginTop: '6px' }}>
                    {project.destination}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }} onClick={e => e.stopPropagation()}>
                  <button 
                    onClick={(e) => handleEditClick(project, e)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
                    title="Chỉnh sửa dự án"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button 
                    onClick={(e) => handleDeleteClick(project.id, project.name, e)}
                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                    title="Xoá dự án"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Description */}
              <p style={{ 
                fontSize: '0.85rem', 
                color: 'var(--text-secondary)', 
                lineHeight: '1.4',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                minHeight: '3.6em'
              }}>
                {project.description || 'Chưa có mô tả chi tiết cho dự án này.'}
              </p>

              {/* Details grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '12px',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '12px',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={14} color="var(--primary)" />
                  <span>Nhân vật: <strong>{char ? char.name : 'Chưa liên kết'}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} color="var(--secondary)" />
                  {project.schedulerActive ? (
                    <span>Lịch: <strong>{project.schedulerTime} ({project.schedulerDays.join(', ')})</strong></span>
                  ) : (
                    <span>Lịch tự chạy: <strong>Tắt</strong></span>
                  )}
                </div>
              </div>

              {/* Footer Action */}
              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Khởi tạo: {new Date(project.createdAt).toLocaleDateString('vi-VN')}
                </span>
                
                {isSelected ? (
                  <button 
                    className="glow-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('dashboard');
                    }}
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  >
                    <Video size={14} />
                    Mở Dashboard
                  </button>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    Click để chọn dự án này
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
    </div>
  );
};
