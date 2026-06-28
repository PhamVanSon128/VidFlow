import React, { useState, useEffect } from 'react';
import {
  Key,
  Eye,
  EyeOff,
  HelpCircle,
  CheckCircle,
  Volume2,
  Sliders,
  Sparkles,
  Film
} from 'lucide-react';
import { AppSettings } from '../types';
import { getAvailableVoices } from '../services/tts';
import { testGeminiApiKey } from '../services/gemini';

interface SettingsProps {
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  onSaveSettings
}) => {
  const [apiKey, setApiKey] = useState(settings.geminiApiKey);
  const isMockMode = false; // Mock Mode is permanently disabled
  const [defaultVoice, setDefaultVoice] = useState(settings.defaultVoice);
  const [gcpProjectId, setGcpProjectId] = useState(settings.gcpProjectId || '');
  const [gcpAccessToken, setGcpAccessToken] = useState(settings.gcpAccessToken || '');
  const [imageModel, setImageModel] = useState(settings.imageModel || 'gemini-3.1-flash-image');
  const [textModel, setTextModel] = useState(settings.textModel || 'gemini-3.5-flash');
  const [videoModel, setVideoModel] = useState(settings.videoModel || 'veo-2.0-generate-001');

  // Google account link states
  const [googleLinked, setGoogleLinked] = useState(settings.googleLinked || false);
  const [googleEmail, setGoogleEmail] = useState(settings.googleEmail || '');
  const [googleName, setGoogleName] = useState(settings.googleName || '');
  const [googleAvatar, setGoogleAvatar] = useState(settings.googleAvatar || '');

  // Modal toggle state
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [tempGoogleEmail, setTempGoogleEmail] = useState('');
  const [tempGoogleName, setTempGoogleName] = useState('');
  const [tempApiKey, setTempApiKey] = useState('');

  // Connection testing states
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const [showKey, setShowKey] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSaved, setIsSaved] = useState(false);

  // Sync settings when switching accounts
  useEffect(() => {
    setApiKey(settings.geminiApiKey);
    setDefaultVoice(settings.defaultVoice);
    setGcpProjectId(settings.gcpProjectId || '');
    setGcpAccessToken(settings.gcpAccessToken || '');
    setImageModel(settings.imageModel || 'gemini-3.1-flash-image');
    setTextModel(settings.textModel || 'gemini-3.5-flash');
    setVideoModel(settings.videoModel || 'veo-2.0-generate-001');
    setGoogleLinked(settings.googleLinked || false);
    setGoogleEmail(settings.googleEmail || '');
    setGoogleName(settings.googleName || '');
    setGoogleAvatar(settings.googleAvatar || '');
  }, [settings]);

  useEffect(() => {
    // Load voices
    getAvailableVoices().then(availableVoices => {
      setVoices(availableVoices);
      if (!defaultVoice && availableVoices.length > 0) {
        // Fallback to first Vietnamese voice, else first voice
        const viVoice = availableVoices.find(v => v.lang.startsWith('vi'));
        setDefaultVoice(viVoice ? viVoice.name : availableVoices[0].name);
      }
    });
  }, [defaultVoice]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      geminiApiKey: apiKey,
      isMockMode,
      defaultVoice,
      gcpProjectId,
      gcpAccessToken,
      imageModel,
      textModel,
      videoModel,
      googleLinked,
      googleEmail,
      googleName,
      googleAvatar
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleTestConnection = async () => {
    if (!tempApiKey.trim()) {
      setTestResult({ success: false, message: 'Vui lòng nhập API Key Google AI Studio.' });
      return;
    }

    setIsTestingConnection(true);
    setTestResult(null);

    try {
      const success = await testGeminiApiKey(tempApiKey);
      if (success) {
        setTestResult({
          success: true,
          message: '✓ Kết nối thành công! Khóa API của bạn hoạt động chính xác.'
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `✗ Kết nối thất bại: ${err.message}`
      });
    } finally {
      setIsTestingConnection(false);
    }
  };



  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px' }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }} className="gradient-text">
          Cấu hình hệ thống
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
          Quản lý kết nối tới Google Gemini API, GCP và các cấu hình trình xuất video.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* API Credentials */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Key size={18} color="var(--primary)" />
            Cài đặt Google Gemini API (AI Studio)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Mock Mode Switch */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(255,255,255,0.02)',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)'
            }}>
              <div>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block' }}>Chế độ giả lập (Mock Mode)</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Cho phép trải nghiệm toàn bộ tính năng ứng dụng bằng kịch bản mẫu và ảnh giả lập mà không cần nhập API Key thật.
                </span>
              </div>
              <label className="switch" style={{ opacity: 0.6, cursor: 'not-allowed' }}>
                <input
                  type="checkbox"
                  checked={isMockMode}
                  disabled
                  onChange={() => { }}
                />
                <span className="slider"></span>
              </label>
            </div>

            {/* Google Account Connection */}
            <div style={{
              opacity: isMockMode ? 0.6 : 1,
              transition: 'opacity var(--transition-fast)',
              background: 'rgba(255, 255, 255, 0.02)',
              padding: '16px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg viewBox="0 0 24 24" width="18" height="18" style={{ flexShrink: 0 }}>
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Liên kết tài khoản Google</span>
              </div>

              {googleLinked ? (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(16, 185, 129, 0.05)',
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                      src={googleAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"}
                      alt="Google avatar"
                      style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--border-color)' }}
                    />
                    <div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff', display: 'block' }}>{googleName}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{googleEmail}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Đã liên kết</span>
                    <button
                      type="button"
                      disabled={isMockMode}
                      onClick={() => {
                        setGoogleLinked(false);
                        setGoogleEmail('');
                        setGoogleName('');
                        setGoogleAvatar('');
                        setApiKey('');
                        onSaveSettings({
                          geminiApiKey: '',
                          isMockMode,
                          defaultVoice,
                          gcpProjectId,
                          gcpAccessToken,
                          imageModel,
                          textModel,
                          videoModel,
                          googleLinked: false,
                          googleEmail: '',
                          googleName: '',
                          googleAvatar: ''
                        });
                      }}
                      className="secondary-button"
                      style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: '#ef4444', color: '#fca5a5', cursor: isMockMode ? 'not-allowed' : 'pointer' }}
                    >
                      Huỷ liên kết
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
                    Liên kết tài khoản Google của bạn để có thể gửi prompt sinh ảnh thực tế qua Gemini & Imagen.
                  </p>
                  <button
                    type="button"
                    disabled={isMockMode}
                    onClick={() => {
                      setTempGoogleEmail(googleEmail || '');
                      setTempGoogleName(googleName || '');
                      setTempApiKey(apiKey || '');
                      setTestResult(null);
                      setShowGoogleModal(true);
                    }}
                    className="glow-button"
                    style={{
                      background: isMockMode ? 'rgba(255,255,255,0.1)' : '#fff',
                      color: isMockMode ? 'var(--text-muted)' : '#1f2937',
                      borderColor: isMockMode ? 'var(--border-color)' : '#fff',
                      width: 'fit-content',
                      padding: '8px 16px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: isMockMode ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: '6px', verticalAlign: 'middle', display: 'inline-block' }}>
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    Liên kết Google Account
                  </button>
                </div>
              )}
            </div>

            {/* API Key Input */}
            <div style={{ opacity: isMockMode ? 0.6 : 1, transition: 'opacity var(--transition-fast)' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Google AI Studio API Key (Gemini API Key)
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={isMockMode ? "Đang chạy chế độ giả lập (không yêu cầu API Key)" : "Nhập API Key của bạn (AIzaSy...) hoặc liên kết ở trên"}
                  disabled={isMockMode}
                  style={{ paddingRight: '45px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  disabled={isMockMode}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: isMockMode ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Text Generation Model Selector */}
            <div style={{ opacity: isMockMode ? 0.6 : 1, transition: 'opacity var(--transition-fast)' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Dòng mô hình kịch bản (Google Text Model)
              </label>
              <select
                value={textModel}
                onChange={(e) => setTextModel(e.target.value)}
                disabled={isMockMode}
                style={{ cursor: 'pointer' }}
              >
                <option value="gemini-3.5-flash">Gemini 3.5 Flash (Nhanh & Tốt nhất)</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (Thông minh nhất)</option>
                <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash Lite</option>
                <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                <option value="gemini-2.0-flash-lite">Gemini 2.0 Flash Lite</option>
              </select>
            </div>

            {/* Image Generation Model Selector */}
            <div style={{ opacity: isMockMode ? 0.6 : 1, transition: 'opacity var(--transition-fast)' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Dòng mô hình tạo ảnh AI (Google Image Model)
              </label>
              <select
                value={imageModel}
                onChange={(e) => setImageModel(e.target.value)}
                disabled={isMockMode}
                style={{ cursor: 'pointer' }}
              >
                <option value="gemini-3.1-flash-image">Gemini 3.1 Flash Image (Tạo ảnh miễn phí)</option>
                <option value="gemini-2.5-flash-image">Gemini 2.5 Flash Image (Tạo ảnh miễn phí)</option>
                <option value="imagen-4.0-ultra-generate-001">Imagen 4.0 Ultra (Ảnh đẹp nhất)</option>
                <option value="imagen-4.0-fast-generate-001">Imagen 4.0 Fast (Tốc độ cao)</option>
                <option value="imagen-4.0-generate-001">Imagen 4.0 Standard</option>
              </select>
            </div>


            {/* Instructions info box */}
            <div style={{
              display: 'flex',
              gap: '10px',
              background: 'rgba(99, 102, 241, 0.05)',
              padding: '14px',
              borderRadius: '8px',
              border: '1px solid rgba(99, 102, 241, 0.15)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              lineHeight: '1.4'
            }}>
              <HelpCircle size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>Cách lấy Gemini API Key miễn phí:</strong>
                1. Truy cập cổng thông tin nhà phát triển Google AI Studio.<br />
                2. Bấm vào nút <strong>"Get API Key"</strong> để tạo khóa mới.<br />
                3. Sao chép và dán khóa vào đây, sau đó tắt "Chế độ giả lập" để gọi AI tạo kịch bản thực tế và tạo hình ảnh bằng Imagen 3.
              </div>
            </div>
          </div>
        </div>

        {/* GCP Vertex AI settings */}
        <div className="glass-panel" style={{ padding: '24px', opacity: isMockMode ? 0.6 : 1, transition: 'opacity var(--transition-fast)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Film size={18} color="var(--secondary)" />
            Cấu hình Google Cloud Platform (Vertex AI Veo)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                GCP Project ID
              </label>
              <input
                type="text"
                value={gcpProjectId}
                onChange={(e) => setGcpProjectId(e.target.value)}
                placeholder="Ví dụ: my-cloud-project-123"
                disabled={isMockMode}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                GCP OAuth Access Token
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showToken ? 'text' : 'password'}
                  value={gcpAccessToken}
                  onChange={(e) => setGcpAccessToken(e.target.value)}
                  placeholder="Nhập Access Token OAuth2..."
                  disabled={isMockMode}
                  style={{ paddingRight: '45px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  disabled={isMockMode}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: isMockMode ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* GCP Video Model Selector */}
            <div style={{ opacity: isMockMode ? 0.6 : 1, transition: 'opacity var(--transition-fast)' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Dòng mô hình tạo video AI (Google Video Model)
              </label>
              <select
                value={videoModel}
                onChange={(e) => setVideoModel(e.target.value)}
                disabled={isMockMode}
                style={{ cursor: 'pointer' }}
              >
                <option value="veo-2.0-generate-001">Veo 2.0 (Ổn định)</option>
                <option value="veo-3.0-generate-001">Veo 3.0 (Chất lượng cao)</option>
                <option value="veo-3.0-fast-generate-001">Veo 3.0 Fast (Nhanh)</option>
              </select>
            </div>

            {/* GCP Instructions */}
            <div style={{
              display: 'flex',
              gap: '10px',
              background: 'rgba(168, 85, 247, 0.05)',
              padding: '14px',
              borderRadius: '8px',
              border: '1px solid rgba(168, 85, 247, 0.15)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              lineHeight: '1.4'
            }}>
              <HelpCircle size={18} color="var(--secondary)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>Cách cấu hình sinh video bằng Google Veo:</strong>
                1. Kích hoạt Vertex AI API trong Google Cloud Console.<br />
                2. Chạy lệnh sau trong Terminal máy của bạn để lấy Access Token tạm thời:<br />
                <code style={{ background: '#000', padding: '2px 6px', borderRadius: '4px', display: 'inline-block', marginTop: '4px', fontFamily: 'monospace' }}>
                  gcloud auth print-access-token
                </code><br />
                3. Dán Access Token vừa tạo vào ô bên trên để sử dụng (Lưu ý: token có hạn dùng 60 phút).<br />
                *Nếu bỏ trống, hệ thống sẽ tự động chuyển sang sử dụng bộ công cụ Canvas Renderer để xuất video cục bộ.
              </div>
            </div>
          </div>
        </div>

        {/* Video & Voiceover Settings */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Volume2 size={18} color="var(--secondary)" />
            Cấu hình giọng đọc mặc định (TTS Settings)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Giọng nói thuyết minh hệ thống (Hỗ trợ từ trình duyệt của bạn)
              </label>
              {voices.length === 0 ? (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Đang tải giọng đọc hệ thống...
                </div>
              ) : (
                <select
                  value={defaultVoice}
                  onChange={(e) => setDefaultVoice(e.target.value)}
                >
                  {voices.map(voice => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} ({voice.lang}) {voice.localService ? '• Local' : ''}
                    </option>
                  ))}
                </select>
              )}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px', display: 'block' }}>
                Giọng nói thuyết minh được đồng bộ để tự động đọc lời dẫn kịch bản khi render phát đoạn trích 10 giây.
              </span>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px' }}>
          {isSaved && (
            <span style={{ color: '#10b981', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }} className="animate-fade-in">
              <CheckCircle size={16} /> Cấu hình đã được lưu thành công!
            </span>
          )}
          <button type="submit" className="glow-button" style={{ padding: '12px 24px' }}>
            <Sliders size={16} />
            Lưu cài đặt
          </button>
        </div>

      </form>

      {/* Google Sign-In Modal */}
      {showGoogleModal && (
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
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            color: '#1f2937',
            borderRadius: '12px',
            padding: '40px 32px',
            width: '100%',
            maxWidth: '450px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
          }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <svg viewBox="0 0 24 24" width="36" height="36">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 600, color: '#202124', margin: '8px 0 0 0' }}>Đăng nhập bằng Google</h3>
              <p style={{ fontSize: '0.85rem', color: '#5f6368', margin: 0 }}>để kết nối tài khoản Gemini & Imagen với VidFlow</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              {/* Google Profile Name */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#3c4043', marginBottom: '6px' }}>
                  Họ và tên hiển thị Google *
                </label>
                <input
                  type="text"
                  value={tempGoogleName}
                  onChange={(e) => setTempGoogleName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  style={{
                    background: '#f1f3f4',
                    border: '1px solid #dadce0',
                    color: '#202124',
                    borderRadius: '6px',
                    padding: '10px 12px',
                    fontSize: '0.85rem',
                    width: '100%',
                    outline: 'none'
                  }}
                  required
                />
              </div>

              {/* Gmail address */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#3c4043', marginBottom: '6px' }}>
                  Địa chỉ Gmail chính thức *
                </label>
                <input
                  type="email"
                  value={tempGoogleEmail}
                  onChange={(e) => setTempGoogleEmail(e.target.value)}
                  placeholder="ten_cua_ban@gmail.com"
                  style={{
                    background: '#f1f3f4',
                    border: '1px solid #dadce0',
                    color: '#202124',
                    borderRadius: '6px',
                    padding: '10px 12px',
                    fontSize: '0.85rem',
                    width: '100%',
                    outline: 'none'
                  }}
                  required
                />
              </div>

              {/* Custom API Key request */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#3c4043', marginBottom: '6px' }}>
                  Nhập API Key Google AI Studio (cho tài khoản này) *
                </label>
                <input
                  type="password"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="Nhập khóa API Key (AIzaSy...)"
                  style={{
                    background: '#f1f3f4',
                    border: '1px solid #dadce0',
                    color: '#202124',
                    borderRadius: '6px',
                    padding: '10px 12px',
                    fontSize: '0.85rem',
                    width: '100%',
                    outline: 'none'
                  }}
                />
                <span style={{ fontSize: '0.7rem', color: '#5f6368', marginTop: '4px', display: 'block' }}>
                  VidFlow sẽ lưu trữ cục bộ khóa API này để gọi thực tế tới Gemini/Imagen.
                </span>
              </div>

              {/* API Connection Tester */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTestingConnection}
                  style={{
                    background: 'rgba(26, 115, 232, 0.1)',
                    color: '#1a73e8',
                    border: '1px solid #1a73e8',
                    borderRadius: '6px',
                    padding: '10px 16px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: isTestingConnection ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  {isTestingConnection ? 'Đang kết nối thử...' : 'Kiểm tra kết nối API'}
                </button>

                {testResult && (
                  <div style={{
                    padding: '8px 12px',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    background: testResult.success ? '#e6f4ea' : '#fce8e6',
                    color: testResult.success ? '#137333' : '#c5221f',
                    border: '1px solid',
                    borderColor: testResult.success ? '#34a853' : '#ea4335'
                  }}>
                    {testResult.message}
                  </div>
                )}
              </div>
            </div>

            <p style={{ fontSize: '0.7rem', color: '#5f6368', lineHeight: '1.4', margin: 0 }}>
              Bằng việc đồng ý, bạn cho phép VidFlow kết nối với tài khoản Google đã nhập để kéo ảnh và kịch bản Gemini/Imagen trả về thực tế.
            </p>

            {/* Modal Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#1a73e8',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  padding: '8px 16px'
                }}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!tempGoogleName.trim()) {
                    alert('Vui lòng nhập họ tên hiển thị.');
                    return;
                  }
                  if (!tempGoogleEmail.trim()) {
                    alert('Vui lòng nhập địa chỉ Gmail chính thức.');
                    return;
                  }
                  if (!tempApiKey.trim()) {
                    alert('Vui lòng điền API Key Google AI Studio để hoàn tất liên kết.');
                    return;
                  }
                  setGoogleLinked(true);
                  setGoogleEmail(tempGoogleEmail);
                  setGoogleName(tempGoogleName);
                  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(tempGoogleName)}&background=6366f1&color=fff&bold=true`;
                  setGoogleAvatar(avatarUrl);
                  setApiKey(tempApiKey);
                  setShowGoogleModal(false);
                  onSaveSettings({
                    geminiApiKey: tempApiKey,
                    isMockMode,
                    defaultVoice,
                    gcpProjectId,
                    gcpAccessToken,
                    imageModel,
                    textModel,
                    videoModel,
                    googleLinked: true,
                    googleEmail: tempGoogleEmail,
                    googleName: tempGoogleName,
                    googleAvatar: avatarUrl
                  });
                }}
                style={{
                  background: '#1a73e8',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  padding: '8px 20px',
                  boxShadow: '0 1px 2px rgba(60,64,67,0.3)'
                }}
              >
                Đồng ý & Kết nối
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

