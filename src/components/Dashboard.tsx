import React, { useState } from 'react';
import { 
  Sparkles, 
  ImageIcon,
  Upload,
  RefreshCw,
  Video,
  Play,
  Check,
  X,
  FileVideo,
  VideoOff,
  Film,
  CheckSquare,
  Square,
  Volume2
} from 'lucide-react';
import { Project, Character, Scene, AppSettings } from '../types';
import { generateStoryboard, generateImageForScene, generateVideoWithVeo } from '../services/gemini';
import { VideoPreviewer } from './VideoPreviewer';

interface DashboardProps {
  project: Project;
  character: Character | undefined;
  settings: AppSettings;
  scenes: Scene[];
  setScenes: React.Dispatch<React.SetStateAction<Scene[]>>;
}

const CAMERA_ANGLES = [
  'Góc rộng (Wide Shot)',
  'Góc trung (Medium Shot)',
  'Góc cận cảnh (Close-up)',
  'Góc cực cận (Extreme Close-up)',
  'Góc từ trên cao (High Angle)',
  'Góc từ dưới lên (Low Angle)',
  'Góc nghiêng (Dutch Angle)',
  'Góc nhìn thứ nhất (POV)'
];

const TRANSITIONS = [
  'Fade In',
  'Zoom In',
  'Zoom Out',
  'Pan Left',
  'Pan Right',
  'Pan Up',
  'Pan Down',
  'Cross Dissolve'
];

export const Dashboard: React.FC<DashboardProps> = ({
  project,
  character,
  settings,
  scenes,
  setScenes
}) => {
  const [topic, setTopic] = useState('');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  
  // Video and image generation progress states
  const [generatingImageId, setGeneratingImageId] = useState<string | null>(null);
  const [generatingVideoId, setGeneratingVideoId] = useState<string | null>(null);

  // Popup Modal states
  const [editingImageScene, setEditingImageScene] = useState<Scene | null>(null);
  const [modalPrompt, setModalPrompt] = useState('');
  const [modalImageUrl, setModalImageUrl] = useState('');
  const [isGeneratingModalImage, setIsGeneratingModalImage] = useState(false);
  const [modalImageError, setModalImageError] = useState<string | null>(null);

  // Video playback popup state
  const [playbackSceneIndex, setPlaybackSceneIndex] = useState<number | null>(null);
  const [playbackFullVideo, setPlaybackFullVideo] = useState(false);

  const activeProjectScenes = scenes.filter(s => s.projectId === project.id);
  const approvedScenesCount = activeProjectScenes.filter(s => s.status === 'approved').length;

  const handleGenerateScript = async () => {
    if (!character) {
      alert('Vui lòng chọn hoặc cấu hình một nhân vật cho dự án này trước.');
      return;
    }
    
    setIsGeneratingScript(true);
    try {
      const newScenes = await generateStoryboard(
        topic,
        project,
        character,
        settings.geminiApiKey,
        settings.isMockMode,
        settings.textModel
      );
      setScenes(newScenes);
    } catch (err: any) {
      console.error(err);
      alert(`Không thể tạo kịch bản: ${err.message || 'Vui lòng kiểm tra API Key hoặc kết nối mạng.'}`);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleToggleApprove = (sceneId: string) => {
    setScenes(prev => prev.map(scene => {
      if (scene.id === sceneId) {
        return { ...scene, status: scene.status === 'approved' ? 'draft' : 'approved' };
      }
      return scene;
    }));
  };

  const handleApproveAll = () => {
    setScenes(prev => prev.map(scene => {
      if (scene.projectId === project.id) {
        return { ...scene, status: 'approved' };
      }
      return scene;
    }));
  };

  const handleUpdateSceneField = (sceneId: string, field: keyof Scene, value: any) => {
    setScenes(prev => prev.map(scene => {
      if (scene.id === sceneId) {
        return { ...scene, [field]: value };
      }
      return scene;
    }));
  };

  // Image editing popup handlers
  const openImageModal = (scene: Scene) => {
    setEditingImageScene(scene);
    setModalPrompt(scene.visualDescription);
    setModalImageUrl(scene.imageUrl || '');
    setModalImageError(null);
  };

  const handleModalGenerateImage = async () => {
    if (!character || !editingImageScene) return;
    setIsGeneratingModalImage(true);
    setModalImageError(null);
    try {
      const imageUrl = await generateImageForScene(
        modalPrompt,
        character.visualStyle,
        settings.geminiApiKey,
        settings.isMockMode,
        settings.imageModel
      );
      setModalImageUrl(imageUrl);
    } catch (err: any) {
      console.error(err);
      setModalImageError(err.message || 'Vui lòng thử lại.');
    } finally {
      setIsGeneratingModalImage(false);
    }
  };

  const handleModalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      setModalImageUrl(localUrl);
    }
  };

  const saveImageModalChanges = () => {
    if (editingImageScene) {
      setScenes(prev => prev.map(scene => {
        if (scene.id === editingImageScene.id) {
          return { 
            ...scene, 
            visualDescription: modalPrompt, 
            imageUrl: modalImageUrl 
          };
        }
        return scene;
      }));
      setEditingImageScene(null);
    }
  };

  // Single scene video generation (calls Vertex AI Veo or falls back to canvas synthesis)
  const handleGenerateVideo = async (sceneId: string) => {
    const scene = scenes.find(s => s.id === sceneId);
    if (!scene) return;

    setGeneratingVideoId(sceneId);
    try {
      const videoUrl = await generateVideoWithVeo(
        scene.visualDescription,
        settings.gcpProjectId || '',
        settings.gcpAccessToken || '',
        settings.isMockMode,
        settings.videoModel
      );
      
      handleUpdateSceneField(sceneId, 'videoUrl', videoUrl);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Lỗi tạo video phân cảnh. Vui lòng kiểm tra cấu hình GCP trong cài đặt.');
    } finally {
      setGeneratingVideoId(null);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top Banner: Project Settings Summary */}
      <div className="glass-panel" style={{ 
        padding: '20px 24px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(17, 24, 39, 0.8) 100%)',
        borderColor: 'rgba(99, 102, 241, 0.2)'
      }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Bảng làm việc của bạn (Dardboard)
          </span>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginTop: '2px' }}>
            Dự án: {project.name}
          </h2>
          <div style={{ display: 'flex', gap: '16px', marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>Định dạng: <strong>Shorts ({project.destination})</strong></span>
            <span>•</span>
            <span>Nhân vật: <strong>{character ? character.name : 'Chưa liên kết'}</strong></span>
            <span>•</span>
            <span>Lịch tự chạy: <strong>{project.schedulerActive ? `Bật (${project.schedulerTime})` : 'Tắt'}</strong></span>
          </div>
        </div>

        {character && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>{character.name}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{character.visualStyle}</span>
            </div>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <img src={character.avatar} alt={character.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
        )}
      </div>

      {/* Script Generator Input & Global Video Actions */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '8px' }}>
            Nhập chủ đề muốn làm video ngắn
          </h3>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input 
              type="text" 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={project.description ? `Nhập chủ đề mới, hoặc bỏ trống để tự tạo dựa trên: "${project.description.slice(0, 50)}..."` : "Nhập chủ đề video ngắn (Ví dụ: Sự tích trầu cau, Review bàn phím cơ mới...)"}
              disabled={isGeneratingScript}
              style={{ flex: 1 }}
            />
            <button 
              className="glow-button"
              onClick={handleGenerateScript}
              disabled={isGeneratingScript}
              style={{ minWidth: '180px', justifyContent: 'center' }}
            >
              {isGeneratingScript ? (
                <>
                  <RefreshCw size={16} className="animate-spin-slow" />
                  Đang tạo kịch bản...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Tạo kịch bản với AI
                </>
              )}
            </button>
          </div>
        </div>

        {activeProjectScenes.length > 0 && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            borderTop: '1px solid var(--border-color)',
            paddingTop: '12px',
            marginTop: '4px'
          }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Tổng số phân cảnh: <strong>{activeProjectScenes.length} cảnh</strong> ({activeProjectScenes.reduce((acc, s) => acc + s.duration, 0)} giây)
              </span>
              <span style={{ color: 'var(--text-muted)' }}>|</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Đã duyệt hoàn thành: <strong>{approvedScenesCount}/{activeProjectScenes.length}</strong>
              </span>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                className="secondary-button"
                onClick={handleApproveAll}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                Duyệt toàn bộ cảnh
              </button>

              <button
                className="secondary-button"
                onClick={() => setPlaybackFullVideo(true)}
                style={{ 
                  padding: '8px 16px', 
                  fontSize: '0.85rem', 
                  background: 'rgba(168, 85, 247, 0.1)', 
                  borderColor: 'var(--secondary)',
                  color: '#d8b4fe'
                }}
              >
                <Play size={14} fill="currentColor" /> Phát toàn bộ video
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Expanded Storyboard: Takes up 100% width now */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {activeProjectScenes.length === 0 ? (
          <div className="glass-panel" style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Video size={48} style={{ marginBottom: '16px', opacity: 0.4 }} color="var(--primary)" />
            <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>Chưa có kịch bản phân cảnh nào cho dự án này.</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '6px' }}>
              Hãy nhập chủ đề ở bên trên và nhấn <strong>"Tạo kịch bản với AI"</strong> để bắt đầu sản xuất.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeProjectScenes.map((scene, idx) => {
              const isApproved = scene.status === 'approved';
              const isGeneratingVideoThis = generatingVideoId === scene.id;

              return (
                <div 
                  key={scene.id} 
                  className="glass-panel"
                  style={{ 
                    padding: '20px',
                    borderColor: isApproved ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-color)',
                    background: isApproved ? 'rgba(16, 185, 129, 0.02)' : 'var(--bg-card)',
                    transition: 'all var(--transition-normal)'
                  }}
                >
                  {/* Expanded 4-Column Layout */}
                  <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr 180px 180px', gap: '24px', alignItems: 'start' }}>
                    
                    {/* Column 1: Scene Number & Checklist Checkbox & Duration */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                        CẢNH {scene.sceneNumber}
                      </span>
                      
                      {/* Check mark toggle strictly for checklist progress tracking */}
                      <button
                        onClick={() => handleToggleApprove(scene.id)}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          border: '2px solid',
                          borderColor: isApproved ? '#10b981' : 'var(--border-color)',
                          background: isApproved ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                          color: isApproved ? '#10b981' : 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all var(--transition-fast)'
                        }}
                        title={isApproved ? "Đánh dấu chưa hoàn tất" : "Đánh dấu đã duyệt xong"}
                      >
                        {isApproved ? (
                          <CheckSquare size={18} />
                        ) : (
                          <Square size={18} color="var(--text-muted)" />
                        )}
                      </button>

                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                        {scene.duration} giây
                      </span>
                    </div>

                    {/* Column 2: Form Editors (Angles and Transitions are comboboxes now) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {/* Camera Angle & Transition Selection Dropdowns */}
                      <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Góc máy</span>
                          <select
                            value={scene.cameraAngle}
                            onChange={(e) => handleUpdateSceneField(scene.id, 'cameraAngle', e.target.value)}
                            style={{ background: 'rgba(0,0,0,0.3)', cursor: 'pointer' }}
                          >
                            {CAMERA_ANGLES.map(angle => (
                              <option key={angle} value={angle}>{angle}</option>
                            ))}
                          </select>
                        </div>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Hiệu ứng chuyển cảnh</span>
                          <select
                            value={scene.transition}
                            onChange={(e) => handleUpdateSceneField(scene.id, 'transition', e.target.value)}
                            style={{ background: 'rgba(0,0,0,0.3)', cursor: 'pointer' }}
                          >
                            {TRANSITIONS.map(trans => (
                              <option key={trans} value={trans}>{trans}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Dialogue Input */}
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Lời thoại thuyết minh (Dialogue)</span>
                        <textarea 
                          value={scene.dialogue}
                          onChange={(e) => handleUpdateSceneField(scene.id, 'dialogue', e.target.value)}
                          style={{ 
                            background: 'rgba(0,0,0,0.2)', 
                            border: '1px solid var(--border-color)',
                            padding: '8px 12px',
                            fontSize: '0.85rem',
                            height: '52px',
                            resize: 'none',
                            borderRadius: '6px'
                          }}
                        />
                      </div>

                      {/* Visual prompt display */}
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Mô tả hình ảnh tạo prompt</span>
                        <div style={{ 
                          background: 'rgba(0,0,0,0.1)', 
                          border: '1px dashed var(--border-color)',
                          padding: '8px 12px',
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          borderRadius: '6px',
                          minHeight: '34px'
                        }}>
                          {scene.visualDescription}
                        </div>
                      </div>
                    </div>

                    {/* Column 3: Image minh họa Box */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Hình ảnh</span>
                      
                      <div 
                        onClick={() => openImageModal(scene)}
                        style={{ 
                          width: '100%', 
                          height: '100px', 
                          borderRadius: '8px', 
                          overflow: 'hidden', 
                          border: '2px solid var(--border-color)',
                          background: 'rgba(0,0,0,0.3)',
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'border-color var(--transition-fast)'
                        }}
                        className="storyboard-image-box"
                        title="Click để chỉnh sửa / tạo ảnh AI"
                      >
                        {scene.imageUrl ? (
                          <img src={scene.imageUrl} alt={`scene-${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <ImageIcon size={24} style={{ opacity: 0.3 }} />
                        )}

                        {generatingImageId === scene.id && (
                          <div style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(0,0,0,0.7)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <RefreshCw size={20} className="animate-spin-slow" color="var(--primary)" />
                          </div>
                        )}
                        <div className="hover-overlay" style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(0, 0, 0, 0.4)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: 0,
                          transition: 'opacity 0.2s',
                          color: '#fff',
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}>
                          Sửa Hình Ảnh
                        </div>
                      </div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', display: 'block', fontStyle: 'italic' }}>
                        Click ảnh để phóng to/sửa
                      </span>
                    </div>

                    {/* Column 4: Video minh họa Box */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Đoạn Video 10s</span>
                      
                      <div 
                        onClick={() => {
                          if (scene.videoUrl) {
                            setPlaybackSceneIndex(idx);
                          }
                        }}
                        style={{ 
                          width: '100%', 
                          height: '100px', 
                          borderRadius: '8px', 
                          overflow: 'hidden', 
                          border: '2px solid',
                          borderColor: scene.videoUrl ? 'var(--secondary)' : 'var(--border-color)',
                          background: 'rgba(0,0,0,0.3)',
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: scene.videoUrl ? 'pointer' : 'default',
                        }}
                        title={scene.videoUrl ? "Click để phát thử video trong popup" : "Vui lòng bấm nút Tạo Video phía dưới"}
                      >
                        {isGeneratingVideoThis ? (
                          <div style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(0,0,0,0.7)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            color: '#fff',
                            fontSize: '0.75rem'
                          }}>
                            <RefreshCw size={18} className="animate-spin-slow" color="var(--secondary)" />
                            <span>Đang tạo video...</span>
                          </div>
                        ) : scene.videoUrl ? (
                          <>
                            {scene.imageUrl ? (
                              <img src={scene.imageUrl} alt="video thumbnail" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
                            ) : (
                              <div style={{ background: '#1e1b4b', width: '100%', height: '100%' }} />
                            )}
                            <div style={{
                              position: 'absolute',
                              background: 'rgba(168, 85, 247, 0.8)',
                              padding: '8px',
                              borderRadius: '50%',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 4px 10px rgba(168,85,247,0.4)'
                            }}>
                              <Play size={16} fill="currentColor" />
                            </div>
                          </>
                        ) : (
                          <VideoOff size={24} style={{ opacity: 0.2, color: 'var(--text-muted)' }} />
                        )}
                      </div>

                      {/* Video actions */}
                      <button
                        onClick={() => handleGenerateVideo(scene.id)}
                        disabled={isGeneratingVideoThis || !scene.imageUrl}
                        className="secondary-button"
                        style={{ 
                          width: '100%', 
                          padding: '6px 12px', 
                          fontSize: '0.75rem', 
                          justifyContent: 'center',
                          background: scene.videoUrl ? 'transparent' : 'rgba(168, 85, 247, 0.1)',
                          borderColor: scene.videoUrl ? 'var(--border-color)' : 'var(--secondary)',
                          color: scene.videoUrl ? 'var(--text-secondary)' : '#d8b4fe'
                        }}
                      >
                        {isGeneratingVideoThis ? 'Đang tạo...' : scene.videoUrl ? 'Tạo lại Video' : 'Tạo Video'}
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Global CSS for hover effects */}
      <style>{`
        .storyboard-image-box:hover .hover-overlay {
          opacity: 1 !important;
        }
      `}</style>

      {/* --- Popups --- */}

      {/* 1. Image Editor Modal */}
      {editingImageScene && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(3, 7, 18, 0.85)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div style={{
            background: '#0f172a',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            padding: '24px',
            width: '100%',
            maxWidth: '650px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            position: 'relative'
          }}>
            <button 
              onClick={() => setEditingImageScene(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'rgba(255,255,255,0.05)',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '50%',
                display: 'flex'
              }}
            >
              <X size={18} />
            </button>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }} className="gradient-text">
              Chỉnh sửa & Tạo ảnh AI phân cảnh {editingImageScene.sceneNumber}
            </h3>

            {/* Enlarged image preview */}
            <div style={{
              width: '100%',
              height: '240px',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '2px solid var(--border-color)',
              background: '#030712',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {modalImageUrl ? (
                <img src={modalImageUrl} alt="modal-preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <ImageIcon size={48} style={{ opacity: 0.1 }} />
              )}

              {isGeneratingModalImage && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(3, 7, 18, 0.8)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  color: '#fff'
                }}>
                  <RefreshCw size={36} className="animate-spin-slow" color="var(--primary)" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>AI đang vẽ hình ảnh mới...</span>
                </div>
              )}
            </div>

            {/* Error banner */}
            {modalImageError && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#fca5a5',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px'
              }} className="animate-fade-in">
                <span><strong>Lỗi:</strong> {modalImageError}</span>
                <button 
                  type="button" 
                  onClick={() => setModalImageError(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fca5a5',
                    cursor: 'pointer',
                    padding: '2px',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    lineHeight: 1
                  }}
                >
                  ✕
                </button>
              </div>
            )}

            {/* Prompt input */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>
                Mô tả hình ảnh (AI Visual Prompt)
              </label>
              <textarea
                value={modalPrompt}
                onChange={(e) => setModalPrompt(e.target.value)}
                placeholder="Nhập mô tả chi tiết cảnh bằng tiếng Việt..."
                style={{
                  height: '74px',
                  resize: 'none',
                  background: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--border-color)'
                }}
              />
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label 
                className="secondary-button"
                style={{ 
                  padding: '8px 16px', 
                  fontSize: '0.85rem', 
                  cursor: 'pointer',
                  borderRadius: '8px'
                }}
              >
                <Upload size={14} /> Tải ảnh cục bộ lên
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleModalImageUpload}
                  style={{ display: 'none' }}
                />
              </label>

              <button
                onClick={handleModalGenerateImage}
                disabled={isGeneratingModalImage || !modalPrompt.trim()}
                className="secondary-button"
                style={{ 
                  padding: '8px 16px', 
                  fontSize: '0.85rem',
                  borderColor: 'var(--primary)',
                  color: '#818cf8'
                }}
              >
                <Sparkles size={14} /> Tạo lại ảnh AI
              </button>
            </div>

            {/* Actions */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'flex-end', 
              gap: '12px',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '16px',
              marginTop: '8px'
            }}>
              <button 
                className="secondary-button" 
                onClick={() => setEditingImageScene(null)}
              >
                Huỷ bỏ
              </button>
              <button 
                className="glow-button"
                onClick={saveImageModalChanges}
              >
                Xác nhận (OK)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Video Player Modal (For playback of single or full compilation) */}
      {(playbackSceneIndex !== null || playbackFullVideo) && character && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(3, 7, 18, 0.9)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 110,
          padding: '20px'
        }}>
          <div style={{
            background: '#070a13',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            borderRadius: '24px',
            padding: '30px',
            width: '100%',
            maxWidth: '420px', // Fitted for 9:16 layout preview
            boxShadow: '0 25px 50px -12px rgba(168, 85, 247, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative'
          }}>
            {/* Close button */}
            <button 
              onClick={() => {
                setPlaybackSceneIndex(null);
                setPlaybackFullVideo(false);
              }}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'rgba(255,255,255,0.05)',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '8px',
                borderRadius: '50%',
                display: 'flex',
                zIndex: 10
              }}
            >
              <X size={18} />
            </button>

            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', textAlign: 'center', paddingRight: '20px' }} className="gradient-text">
              {playbackFullVideo 
                ? `Trình phát Video: ${project.name}` 
                : `Xem thử phân cảnh ${playbackSceneIndex !== null ? activeProjectScenes[playbackSceneIndex].sceneNumber : ''}`}
            </h3>

            {/* Mount Previewer */}
            <VideoPreviewer 
              scenes={activeProjectScenes}
              character={character}
              settings={settings}
              mode={playbackFullVideo ? 'full' : 'single'}
              singleSceneIndex={playbackSceneIndex || 0}
            />
          </div>
        </div>
      )}

    </div>
  );
};
