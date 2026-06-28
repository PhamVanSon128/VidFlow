import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Play, 
  AlertCircle, 
  CheckCircle2, 
  Terminal, 
  Calendar,
  Zap
} from 'lucide-react';
import { Project, Character } from '../types';

interface SchedulerProps {
  projects: Project[];
  characters: Character[];
  onTriggerAutoRun: (projectId: string) => Promise<void>;
  isTriggering: boolean;
}

interface LogEntry {
  timestamp: string;
  projectName: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export const Scheduler: React.FC<SchedulerProps> = ({
  projects,
  characters,
  onTriggerAutoRun,
  isTriggering
}) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scheduledProjects = projects.filter(p => p.schedulerActive);

  // Generate some initial mock logs
  useEffect(() => {
    if (logs.length === 0 && scheduledProjects.length > 0) {
      const initialLogs: LogEntry[] = [];
      scheduledProjects.forEach((proj, idx) => {
        const timeAgo = new Date(Date.now() - (idx + 1) * 12 * 60 * 60 * 1000);
        initialLogs.push(
          {
            timestamp: new Date(timeAgo.getTime() - 15000).toLocaleTimeString('vi-VN') + ' ' + timeAgo.toLocaleDateString('vi-VN'),
            projectName: proj.name,
            message: `Hệ thống kiểm tra lịch hẹn tự động (Giờ cài đặt: ${proj.schedulerTime}). Kích hoạt thành công.`,
            type: 'info'
          },
          {
            timestamp: new Date(timeAgo.getTime() - 10000).toLocaleTimeString('vi-VN') + ' ' + timeAgo.toLocaleDateString('vi-VN'),
            projectName: proj.name,
            message: `Tải thông tin nhân vật liên kết và mô tả dự án để bắt đầu luồng sinh tự động kịch bản.`,
            type: 'info'
          },
          {
            timestamp: new Date(timeAgo.getTime() - 2000).toLocaleTimeString('vi-VN') + ' ' + timeAgo.toLocaleDateString('vi-VN'),
            projectName: proj.name,
            message: `Gemini API đã hoàn tất phân tích mô tả. Đã tạo thành công kịch bản bảng phân cảnh 3 cảnh.`,
            type: 'success'
          }
        );
      });
      setLogs(initialLogs.reverse());
    }
  }, [scheduledProjects, logs]);

  const handleRunNow = async (project: Project) => {
    const timeStr = new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN');
    
    // Add start log
    const startLog: LogEntry = {
      timestamp: timeStr,
      projectName: project.name,
      message: `Khởi chạy thủ công luồng tự động từ cấu hình lịch...`,
      type: 'info'
    };
    setLogs(prev => [startLog, ...prev]);

    try {
      await onTriggerAutoRun(project.id);
      
      const successLog: LogEntry = {
        timestamp: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN'),
        projectName: project.name,
        message: `Hoàn tất luồng sinh tự động! Kịch bản mới đã được đẩy lên Dashboard. Vui lòng kiểm tra Bảng làm việc.`,
        type: 'success'
      };
      setLogs(prev => [successLog, ...prev]);
    } catch (error: any) {
      const errorLog: LogEntry = {
        timestamp: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN'),
        projectName: project.name,
        message: `Lỗi khi chạy luồng tự động: ${error?.message || 'Lỗi không xác định'}`,
        type: 'error'
      };
      setLogs(prev => [errorLog, ...prev]);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }} className="gradient-text">
          Lập lịch & Tự động chạy
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
          Khi chạy theo lịch, hệ thống sẽ tự động gọi Gemini tạo kịch bản dựa trên mô tả dự án của bạn mà không cần nhập chủ đề.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '24px' }}>
        
        {/* Left side: Scheduled projects list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} color="var(--primary)" />
            Danh sách lịch hẹn hoạt động ({scheduledProjects.length})
          </h3>

          {scheduledProjects.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <Calendar size={36} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <p>Chưa có dự án nào kích hoạt chế độ Lập lịch tự chạy.</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Vào phần <strong>Quản lý dự án</strong>, chỉnh sửa một dự án và bật <strong>"Cấu hình lịch tự động chạy"</strong>.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {scheduledProjects.map(proj => {
                const char = characters.find(c => c.id === proj.characterId);
                return (
                  <div key={proj.id} className="glass-panel" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>{proj.name}</h4>
                      <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={12} color="var(--secondary)" />
                          Giờ chạy: <strong>{proj.schedulerTime}</strong>
                        </span>
                        <span>•</span>
                        <span>Ngày chạy: <strong>{proj.schedulerDays.join(', ')}</strong></span>
                        {char && (
                          <>
                            <span>•</span>
                            <span>Nhân vật: <strong>{char.name}</strong></span>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRunNow(proj)}
                      className="glow-button"
                      disabled={isTriggering}
                      style={{ padding: '8px 14px', fontSize: '0.8rem' }}
                    >
                      <Play size={12} fill="currentColor" />
                      {isTriggering ? 'Đang chạy...' : 'Chạy thử ngay'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right side: Runner Simulator Logs */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '450px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Terminal size={16} color="var(--primary)" />
              Nhật ký chạy tự động (Runner Console)
            </h3>
            {logs.length > 0 && (
              <button 
                onClick={clearLogs}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  textDecoration: 'underline'
                }}
              >
                Xoá nhật ký
              </button>
            )}
          </div>

          <div style={{ 
            flex: 1, 
            background: 'rgba(0, 0, 0, 0.3)', 
            borderRadius: '8px', 
            padding: '12px', 
            fontFamily: 'monospace', 
            fontSize: '0.75rem', 
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            border: '1px solid var(--border-color)'
          }}>
            {logs.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '140px' }}>
                <Zap size={24} style={{ marginBottom: '8px', opacity: 0.3 }} />
                [Không có nhật ký hoạt động]
              </div>
            ) : (
              logs.map((log, idx) => {
                let color = '#fff';
                let icon = '•';

                if (log.type === 'success') {
                  color = '#10b981';
                  icon = '✓';
                } else if (log.type === 'error') {
                  color = '#ef4444';
                  icon = '✗';
                } else if (log.type === 'warning') {
                  color = '#f59e0b';
                  icon = '⚠';
                }

                return (
                  <div key={idx} style={{ color, borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>[{log.timestamp}]</span>{' '}
                    <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>[{log.projectName}]</span>{' '}
                    <span>{icon} {log.message}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
