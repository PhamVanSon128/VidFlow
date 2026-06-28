import React, { useState } from 'react';
import { 
  UserPlus, 
  Trash2, 
  Edit3, 
  Sparkles, 
  Smile, 
  Eye, 
  Image as ImageIcon,
  MessageSquare
} from 'lucide-react';
import { Character } from '../types';

interface CharacterManagerProps {
  characters: Character[];
  onCreateCharacter: (character: Omit<Character, 'id'>) => void;
  onUpdateCharacter: (character: Character) => void;
  onDeleteCharacter: (id: string) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
];

export const CharacterManager: React.FC<CharacterManagerProps> = ({
  characters,
  onCreateCharacter,
  onUpdateCharacter,
  onDeleteCharacter
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingChar, setEditingChar] = useState<Character | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(PRESET_AVATARS[0]);
  const [personality, setPersonality] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [visualStyle, setVisualStyle] = useState('3D Pixar Animation');
  const [voiceType, setVoiceType] = useState('vi-VN-Standard-B');
  const [description, setDescription] = useState('');

  const resetForm = () => {
    setName('');
    setAvatar(PRESET_AVATARS[0]);
    setPersonality('');
    setGender('Male');
    setVisualStyle('3D Pixar Animation');
    setVoiceType('vi-VN-Standard-B');
    setDescription('');
    setEditingChar(null);
  };

  const handleEditClick = (char: Character) => {
    setEditingChar(char);
    setName(char.name);
    setAvatar(char.avatar);
    setPersonality(char.personality);
    setGender(char.gender);
    setVisualStyle(char.visualStyle);
    setVoiceType(char.voiceType);
    setDescription(char.description || '');
    setShowForm(true);
  };

  const handleDeleteClick = (id: string, name: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xoá nhân vật "${name}" không?`)) {
      onDeleteCharacter(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const charData = {
      name,
      avatar,
      personality,
      gender,
      visualStyle,
      voiceType,
      description
    };

    if (editingChar) {
      onUpdateCharacter({
        ...editingChar,
        ...charData
      });
    } else {
      onCreateCharacter(charData);
    }

    resetForm();
    setShowForm(false);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }} className="gradient-text">
            Quản lý nhân vật ảo
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Thiết lập phong cách hình ảnh và giọng nói đồng bộ cho các kịch bản AI.
          </p>
        </div>
        {!showForm && (
          <button 
            className="glow-button"
            onClick={() => { resetForm(); setShowForm(true); }}
          >
            <UserPlus size={18} />
            Tạo nhân vật mới
          </button>
        )}
      </div>

      {/* Form panel */}
      {showForm && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', fontWeight: 600 }}>
            {editingChar ? `Chỉnh sửa nhân vật: ${editingChar.name}` : 'Thiết lập nhân vật mới'}
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Tên nhân vật *
                </label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Ví dụ: Minh Trí, Thầy Giáo Sơn..."
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    Giới tính
                  </label>
                  <select value={gender} onChange={(e) => setGender(e.target.value as any)}>
                    <option value="Male">Nam</option>
                    <option value="Female">Nữ</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    Mẫu giọng thuyết minh
                  </label>
                  <select value={voiceType} onChange={(e) => setVoiceType(e.target.value)}>
                    <option value="vi-VN-Standard-B">Nam - Miền Bắc (Trầm ấm)</option>
                    <option value="vi-VN-Standard-A">Nữ - Miền Nam (Tươi trẻ)</option>
                    <option value="vi-VN-Standard-C">Nam - Miền Trung (Dí dỏm)</option>
                    <option value="en-US-Standard-C">Nam - Tiếng Anh (Alex)</option>
                    <option value="en-US-Standard-F">Nữ - Tiếng Anh (Sarah)</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Cá tính, biểu cảm giọng nói (Personality Traits)
                </label>
                <input 
                  type="text" 
                  value={personality} 
                  onChange={(e) => setPersonality(e.target.value)} 
                  placeholder="Ví dụ: Lịch thiệp, uyên bác, nói chậm rãi, cuốn hút..."
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Mô tả phong cách vẽ hình ảnh (Visual Style Prompt)
                </label>
                <input 
                  type="text" 
                  value={visualStyle} 
                  onChange={(e) => setVisualStyle(e.target.value)} 
                  placeholder="Ví dụ: 3D Disney Render, mặc vest lịch sự, phong cách hiện đại..."
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingLeft: '20px', borderLeft: '1px solid var(--border-color)' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  <ImageIcon size={14} color="var(--primary)" />
                  Chọn ảnh đại diện nhân vật
                </label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(4, 1fr)', 
                  gap: '8px',
                  marginBottom: '16px'
                }}>
                  {PRESET_AVATARS.map((url, i) => {
                    const isSelected = avatar === url;
                    return (
                      <div 
                        key={i}
                        onClick={() => setAvatar(url)}
                        style={{
                          aspectRatio: '1',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          cursor: 'pointer',
                          border: isSelected ? '3px solid var(--primary)' : '1px solid var(--border-color)',
                          transform: isSelected ? 'scale(1.05)' : 'none',
                          transition: 'all var(--transition-fast)'
                        }}
                      >
                        <img src={url} alt={`avatar-${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    );
                  })}
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    Hoặc nhập URL ảnh tùy chọn
                  </label>
                  <input 
                    type="text" 
                    value={avatar} 
                    onChange={(e) => setAvatar(e.target.value)} 
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Mô tả chung về nhân vật
                </label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Thông tin giới thiệu phụ trợ cho nhân vật..."
                  style={{ height: '70px', resize: 'none' }}
                />
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button 
                  type="button" 
                  className="secondary-button"
                  onClick={() => { resetForm(); setShowForm(false); }}
                >
                  Huỷ bỏ
                </button>
                <button 
                  type="submit" 
                  className="glow-button"
                  disabled={!name.trim()}
                >
                  {editingChar ? 'Lưu cập nhật' : 'Tạo nhân vật'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Grid List */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
        gap: '20px' 
      }}>
        {characters.map((char) => (
          <div 
            key={char.id}
            className="glass-panel"
            style={{ 
              padding: '20px', 
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '16px',
              position: 'relative'
            }}
          >
            {/* Action buttons */}
            <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => handleEditClick(char)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '2px' }}
                title="Sửa nhân vật"
              >
                <Edit3 size={14} />
              </button>
              <button 
                onClick={() => handleDeleteClick(char.id, char.name)}
                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                title="Xoá nhân vật"
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* Avatar */}
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '2px solid var(--border-color)',
              boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
              background: 'rgba(255,255,255,0.05)'
            }}>
              <img 
                src={char.avatar} 
                alt={char.name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150';
                }}
              />
            </div>

            <div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0' }}>{char.name}</h4>
              <span className="badge badge-primary" style={{ marginTop: '4px', fontSize: '0.65rem' }}>
                {char.gender === 'Male' ? 'Nam' : 'Nữ'} • {char.voiceType.includes('vi') ? 'Giọng Việt' : 'Giọng Anh'}
              </span>
            </div>

            {/* Character metadata */}
            <div style={{ 
              width: '100%', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '10px',
              textAlign: 'left',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                <Smile size={14} style={{ marginTop: '2px', flexShrink: 0 }} color="var(--primary)" />
                <span>Cá tính: <strong>{char.personality || 'Chưa định nghĩa'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                <Eye size={14} style={{ marginTop: '2px', flexShrink: 0 }} color="var(--secondary)" />
                <span>Nét vẽ: <strong>{char.visualStyle || 'Chung'}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                <MessageSquare size={14} style={{ marginTop: '2px', flexShrink: 0 }} color="var(--text-muted)" />
                <span>Giọng: <strong>{char.voiceType}</strong></span>
              </div>
            </div>
            
            {char.description && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 'auto', textAlign: 'left', width: '100%' }}>
                {char.description}
              </p>
            )}
          </div>
        ))}
      </div>

    </div>
  );
};
