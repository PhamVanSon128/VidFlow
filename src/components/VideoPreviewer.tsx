import React, { useRef, useEffect, useState } from 'react';
import { 
  Play, 
  Pause, 
  Download, 
  RotateCcw, 
  Sparkles, 
  Volume2, 
  FileVideo,
  Loader
} from 'lucide-react';
import { Scene, Character, AppSettings } from '../types';
import { speakText, stopSpeaking } from '../services/tts';

interface VideoPreviewerProps {
  scenes: Scene[];
  character: Character;
  settings: AppSettings;
  mode: 'single' | 'full'; // single scene preview or full video compilation
  singleSceneIndex?: number;
  onCompileComplete?: (videoUrl: string) => void;
}

export const VideoPreviewer: React.FC<VideoPreviewerProps> = ({
  scenes,
  character,
  settings,
  mode,
  singleSceneIndex = 0,
  onCompileComplete
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const bgMusicNodeRef = useRef<OscillatorNode | null>(null); // Synth sound for bg music
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isCompiling, setIsCompiling] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [compiledVideoUrl, setCompiledVideoUrl] = useState<string | null>(null);
  
  const animationFrameIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(0);

  const activeScenes = mode === 'single' ? [scenes[singleSceneIndex]] : scenes;

  useEffect(() => {
    if (mode === 'single') {
      setCurrentSceneIdx(0);
    }
  }, [singleSceneIndex, mode]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const stopPlayback = () => {
    setIsPlaying(false);
    stopSpeaking();
    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
    }
    stopBackgroundMusic();
  };

  const startBackgroundMusic = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Generate a soft ambient background chord using oscillators
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, ctx.currentTime); // Low A note
      
      // Volume fade in and soft play
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 1.5);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      bgMusicNodeRef.current = osc;
    } catch (e) {
      console.warn('Web Audio API not supported or blocked by browser policies.', e);
    }
  };

  const stopBackgroundMusic = () => {
    if (bgMusicNodeRef.current) {
      try {
        bgMusicNodeRef.current.stop();
      } catch (e) {}
      bgMusicNodeRef.current = null;
    }
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    if (activeScenes.length === 0) {
      alert('Không có phân cảnh nào được chọn hoặc phê duyệt để phát.');
      return;
    }

    setIsPlaying(true);
    startBackgroundMusic();
    
    // Reset play parameters
    let startFrom = 0;
    if (mode === 'single') {
      startFrom = 0;
    } else {
      // If we are at the end, reset to start
      startFrom = currentSceneIdx >= activeScenes.length ? 0 : currentSceneIdx;
    }

    playSequence(startFrom);
  };

  const playSequence = async (index: number) => {
    if (index >= activeScenes.length) {
      // Completed full playback
      stopPlayback();
      setCurrentSceneIdx(activeScenes.length);
      setProgress(100);
      return;
    }

    setCurrentSceneIdx(index);
    const scene = activeScenes[index];
    setSubtitle(scene.dialogue);
    
    // Draw and animate scene image on Canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Load Image
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = scene.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600';
        
        await new Promise((resolveImg) => {
          img.onload = resolveImg;
          img.onerror = resolveImg; // proceed even if image fails
        });

        // Start Speech Synthesis for narration
        let speechPromise = speakText({
          text: scene.dialogue,
          voiceName: character.voiceType || settings.defaultVoice,
          rate: 0.95
        });

        // Run Canvas animation loop (Ken Burns effect) for scene duration
        const sceneDurationMs = (scene.duration || 5) * 1000;
        const sceneStartTime = performance.now();
        
        const animate = (timestamp: number) => {
          if (!isPlaying) return;
          
          const elapsed = timestamp - sceneStartTime;
          const ratio = Math.min(elapsed / sceneDurationMs, 1);
          
          // Calculate progress percentage
          if (mode === 'full') {
            const totalDuration = activeScenes.reduce((acc, s) => acc + (s.duration || 5), 0);
            const priorDuration = activeScenes.slice(0, index).reduce((acc, s) => acc + (s.duration || 5), 0);
            const currentProgress = ((priorDuration + (ratio * (scene.duration || 5))) / totalDuration) * 100;
            setProgress(currentProgress);
          } else {
            setProgress(ratio * 100);
          }

          // Clear canvas
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Ken Burns effect calculations (Zoom in and Pan)
          // 9:16 aspect ratio frame
          const scaleStart = 1.0;
          const scaleEnd = 1.15;
          const currentScale = scaleStart + (scaleEnd - scaleStart) * ratio;

          let panX = 0;
          let panY = 0;
          if (scene.transition.toLowerCase().includes('left')) {
            panX = -30 * ratio;
          } else if (scene.transition.toLowerCase().includes('right')) {
            panX = 30 * ratio;
          } else if (scene.transition.toLowerCase().includes('up')) {
            panY = -30 * ratio;
          } else if (scene.transition.toLowerCase().includes('down')) {
            panY = 30 * ratio;
          } else {
            // Default gentle zoom and center pan
            panX = -10 * ratio;
            panY = -10 * ratio;
          }

          const w = canvas.width;
          const h = canvas.height;
          
          ctx.save();
          // Apply zoom scale from center
          ctx.translate(w / 2, h / 2);
          ctx.scale(currentScale, currentScale);
          ctx.translate(-w / 2 + panX, -h / 2 + panY);
          
          // Draw Image stretched to fill 9:16
          // To cover properly:
          const imgRatio = img.width / img.height;
          const canvasRatio = w / h;
          let dx = 0, dy = 0, dw = w, dh = h;
          
          if (imgRatio > canvasRatio) {
            dw = h * imgRatio;
            dx = (w - dw) / 2;
          } else {
            dh = w / imgRatio;
            dy = (h - dh) / 2;
          }

          ctx.drawImage(img, dx, dy, dw, dh);
          ctx.restore();

          // Subtitles backdrop box
          const subText = scene.dialogue;
          ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // Wrap lines helper
          const words = subText.split(' ');
          const lines: string[] = [];
          let currentLine = '';
          const maxWidth = w * 0.85;

          for (let n = 0; n < words.length; n++) {
            const testLine = currentLine + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && n > 0) {
              lines.push(currentLine.trim());
              currentLine = words[n] + ' ';
            } else {
              currentLine = testLine;
            }
          }
          lines.push(currentLine.trim());

          // Draw subtitle box background
          const paddingY = 16;
          const lineHeight = 46;
          const boxHeight = lines.length * lineHeight + paddingY * 2;
          const boxY = h * 0.85 - boxHeight / 2;

          ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
          ctx.beginPath();
          ctx.roundRect(w * 0.05, boxY, w * 0.9, boxHeight, 16);
          ctx.fill();

          // Draw subtitle text
          ctx.fillStyle = '#facc15'; // Yellow active text
          lines.forEach((line, lineIdx) => {
            const textY = boxY + paddingY + lineIdx * lineHeight + lineHeight / 2;
            ctx.fillText(line, w / 2, textY);
          });

          // Draw watermarked branding logo
          ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.fillText('VidFlow AI Studio', w / 2, 40);

          if (elapsed < sceneDurationMs) {
            animationFrameIdRef.current = requestAnimationFrame(animate);
          } else {
            // Scene finished, trigger next scene
            playSequence(index + 1);
          }
        };

        animationFrameIdRef.current = requestAnimationFrame(animate);
        // Wait for Speech synthesis to finish
        try {
          await speechPromise;
        } catch(e) {}
      }
    }
  };

  // Compile Video feature - Renders the Canvas to a video recording using MediaRecorder API!
  const handleCompileVideo = async () => {
    if (activeScenes.length === 0) {
      alert('Hãy phê duyệt ít nhất một phân cảnh trước khi xuất video.');
      return;
    }

    setIsCompiling(true);
    setCompiledVideoUrl(null);
    stopPlayback();

    const canvas = canvasRef.current;
    if (!canvas) {
      setIsCompiling(false);
      return;
    }

    try {
      // Grab stream from canvas at 30 fps
      const stream = canvas.captureStream(30);
      
      // Setup MediaRecorder to record the canvas stream
      const options = { mimeType: 'video/webm;codecs=vp9' };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch (e) {
        recorder = new MediaRecorder(stream);
      }

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const videoURL = URL.createObjectURL(blob);
        setCompiledVideoUrl(videoURL);
        setIsCompiling(false);
        if (onCompileComplete) {
          onCompileComplete(videoURL);
        }
      };

      // Start recording
      recorder.start();

      setIsPlaying(true);
      startBackgroundMusic();
      
      // Play through all scenes
      await playSequenceThroughForCompilation();

      // Stop recorder
      recorder.stop();
      stopPlayback();
      
    } catch (err) {
      console.error('Error generating webm recording:', err);
      setIsCompiling(false);
      alert('Đã xảy ra lỗi trong quá trình xuất video. Hãy thử lại.');
    }
  };

  // Helper promise-based sequence player that blocks until completion for clean recording
  const playSequenceThroughForCompilation = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    for (let i = 0; i < activeScenes.length; i++) {
      setCurrentSceneIdx(i);
      const scene = activeScenes[i];
      setSubtitle(scene.dialogue);

      // Load Image
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = scene.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600';
      
      await new Promise((resolveImg) => {
        img.onload = resolveImg;
        img.onerror = resolveImg;
      });

      // TTS Speech triggers in background
      speakText({
        text: scene.dialogue,
        voiceName: character.voiceType || settings.defaultVoice,
        rate: 0.95
      }).catch(() => {});

      const sceneDurationMs = (scene.duration || 5) * 1000;
      const sceneStartTime = performance.now();

      await new Promise<void>((resolveScene) => {
        const renderFrame = (timestamp: number) => {
          const elapsed = timestamp - sceneStartTime;
          const ratio = Math.min(elapsed / sceneDurationMs, 1);
          
          // Clear and Redraw
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Pan & Zoom
          const scaleStart = 1.0;
          const scaleEnd = 1.15;
          const currentScale = scaleStart + (scaleEnd - scaleStart) * ratio;

          let panX = 0;
          let panY = 0;
          if (scene.transition.toLowerCase().includes('left')) {
            panX = -30 * ratio;
          } else if (scene.transition.toLowerCase().includes('right')) {
            panX = 30 * ratio;
          } else if (scene.transition.toLowerCase().includes('up')) {
            panY = -30 * ratio;
          } else if (scene.transition.toLowerCase().includes('down')) {
            panY = 30 * ratio;
          } else {
            panX = -10 * ratio;
            panY = -10 * ratio;
          }

          const w = canvas.width;
          const h = canvas.height;
          
          ctx.save();
          ctx.translate(w / 2, h / 2);
          ctx.scale(currentScale, currentScale);
          ctx.translate(-w / 2 + panX, -h / 2 + panY);
          
          const imgRatio = img.width / img.height;
          const canvasRatio = w / h;
          let dx = 0, dy = 0, dw = w, dh = h;
          
          if (imgRatio > canvasRatio) {
            dw = h * imgRatio;
            dx = (w - dw) / 2;
          } else {
            dh = w / imgRatio;
            dy = (h - dh) / 2;
          }
          ctx.drawImage(img, dx, dy, dw, dh);
          ctx.restore();

          // Draw subtitles
          ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const words = scene.dialogue.split(' ');
          const lines: string[] = [];
          let currentLine = '';
          const maxWidth = w * 0.85;

          for (let n = 0; n < words.length; n++) {
            const testLine = currentLine + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && n > 0) {
              lines.push(currentLine.trim());
              currentLine = words[n] + ' ';
            } else {
              currentLine = testLine;
            }
          }
          lines.push(currentLine.trim());

          const paddingY = 16;
          const lineHeight = 46;
          const boxHeight = lines.length * lineHeight + paddingY * 2;
          const boxY = h * 0.85 - boxHeight / 2;

          ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
          ctx.beginPath();
          ctx.roundRect(w * 0.05, boxY, w * 0.9, boxHeight, 16);
          ctx.fill();

          ctx.fillStyle = '#facc15';
          lines.forEach((line, lineIdx) => {
            const textY = boxY + paddingY + lineIdx * lineHeight + lineHeight / 2;
            ctx.fillText(line, w / 2, textY);
          });

          // Branding watermark
          ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.fillText('VidFlow AI Studio', w / 2, 40);

          if (elapsed < sceneDurationMs) {
            requestAnimationFrame(renderFrame);
          } else {
            resolveScene();
          }
        };

        requestAnimationFrame(renderFrame);
      });
      
      // Ensure Speech Synthesis is fully done
      stopSpeaking();
    }
  };

  const handleReset = () => {
    stopPlayback();
    setCurrentSceneIdx(0);
    setProgress(0);
    setSubtitle('');
    
    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const totalDuration = activeScenes.reduce((acc, s) => acc + (s.duration || 5), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', width: '100%' }}>
      
      {/* Player Canvas Area */}
      <div 
        className="glass-panel"
        style={{
          width: '320px',
          height: '568px', // Scaled 9:16 aspect ratio
          position: 'relative',
          borderRadius: '16px',
          overflow: 'hidden',
          background: '#030712',
          border: '2px solid rgba(99, 102, 241, 0.2)',
          boxShadow: '0 12px 30px rgba(0,0,0,0.6)'
        }}
      >
        <canvas
          ref={canvasRef}
          width={1080}
          height={1920}
          style={{
            width: '100%',
            height: '100%',
            display: 'block'
          }}
        />

        {/* Loading overlay when compiling */}
        {isCompiling && (
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(3, 7, 18, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            color: '#fff',
            zIndex: 5
          }}>
            <Loader size={40} className="animate-spin-slow" color="var(--primary)" />
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: '1rem', display: 'block' }}>Đang kết xuất video ngắn...</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Vui lòng đợi trong giây lát</span>
            </div>
          </div>
        )}

        {/* Info Overlay (when paused and empty) */}
        {!isPlaying && !isCompiling && progress === 0 && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            background: 'rgba(0,0,0,0.6)',
            padding: '24px',
            textAlign: 'center',
            pointerEvents: 'none'
          }}>
            <FileVideo size={36} color="var(--primary)" style={{ opacity: 0.8 }} />
            <div>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block' }}>Trình phát VidFlow</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {mode === 'single' 
                  ? 'Xem trước phân cảnh đơn' 
                  : `Ghép ${activeScenes.length} cảnh đã duyệt (${totalDuration} giây)`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div style={{ width: '100%', maxWidth: '320px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
          <span>{mode === 'single' ? 'Đoạn trích' : `Cảnh ${Math.min(currentSceneIdx + 1, activeScenes.length)}/${activeScenes.length}`}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
          <div 
            style={{ 
              height: '100%', 
              background: 'var(--accent-gradient)', 
              width: `${progress}%`,
              transition: isPlaying ? 'none' : 'width var(--transition-fast)'
            }} 
          />
        </div>
      </div>

      {/* Subtitles Preview (Outside canvas for easy reading if needed) */}
      {isPlaying && subtitle && (
        <div 
          className="glass-panel animate-fade-in"
          style={{
            maxWidth: '320px',
            width: '100%',
            padding: '10px 14px',
            fontSize: '0.85rem',
            textAlign: 'center',
            background: 'rgba(0, 0, 0, 0.4)',
            borderLeft: '3px solid var(--primary)',
            color: '#facc15',
            fontWeight: 500
          }}
        >
          {subtitle}
        </div>
      )}

      {/* Play Controls */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button
          onClick={handlePlayPause}
          className="secondary-button"
          disabled={isCompiling}
          style={{
            background: isPlaying ? 'rgba(239, 68, 68, 0.15)' : 'rgba(99, 102, 241, 0.15)',
            borderColor: isPlaying ? '#ef4444' : 'var(--primary)',
            color: isPlaying ? '#fca5a5' : '#818cf8',
            minWidth: '120px'
          }}
        >
          {isPlaying ? (
            <>
              <Pause size={16} fill="currentColor" /> Tạm dừng
            </>
          ) : (
            <>
              <Play size={16} fill="currentColor" /> Phát thử
            </>
          )}
        </button>

        <button 
          onClick={handleReset}
          className="secondary-button"
          disabled={isCompiling}
          title="Reset trình phát"
          style={{ padding: '10px' }}
        >
          <RotateCcw size={16} />
        </button>

        {mode === 'full' && (
          <button
            onClick={handleCompileVideo}
            className="glow-button"
            disabled={isCompiling || activeScenes.length === 0}
          >
            <Sparkles size={16} />
            {isCompiling ? 'Đang xuất...' : 'Xuất Video'}
          </button>
        )}
      </div>

      {/* Compiled Download Area */}
      {compiledVideoUrl && (
        <div 
          className="glass-panel animate-fade-in"
          style={{
            width: '100%',
            maxWidth: '320px',
            padding: '16px',
            textAlign: 'center',
            background: 'rgba(16, 185, 129, 0.05)',
            borderColor: 'rgba(16, 185, 129, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <span style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 600 }}>
            Video của bạn đã sẵn sàng!
          </span>
          <a
            href={compiledVideoUrl}
            download={`vidflow-${Date.now()}.webm`}
            className="glow-button"
            style={{
              background: 'var(--success-gradient)',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
              textDecoration: 'none',
              justifyContent: 'center',
              display: 'flex'
            }}
          >
            <Download size={16} />
            Tải Video (.webm)
          </a>
        </div>
      )}

    </div>
  );
};
