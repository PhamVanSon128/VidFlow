import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ProjectManager } from './components/ProjectManager';
import { CharacterManager } from './components/CharacterManager';
import { Scheduler } from './components/Scheduler';
import { Settings } from './components/Settings';
import { Auth } from './components/Auth';
import { Project, Character, Scene, AppSettings } from './types';
import { MOCK_PROJECTS, MOCK_CHARACTERS, generateMockScenes } from './services/mockData';
import { generateStoryboard } from './services/gemini';
import { Layers, Film } from 'lucide-react';

const LOCAL_STORAGE_KEYS = {
  CURRENT_USER: 'vidflow_current_user'
};

const DEFAULT_SETTINGS: AppSettings = {
  geminiApiKey: '',
  isMockMode: false,
  defaultVoice: '',
  gcpProjectId: '',
  gcpAccessToken: '',
  imageModel: 'gemini-3.1-flash-image',
  textModel: 'gemini-3.5-flash',
  videoModel: 'veo-2.0-generate-001'
};

function App() {
  // --- States ---
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; username: string } | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('projects');
  const [showCreateProjectForm, setShowCreateProjectForm] = useState(false);
  const [isTriggeringAutoRun, setIsTriggeringAutoRun] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // --- Load Initial User Session ---
  useEffect(() => {
    const savedUser = localStorage.getItem(LOCAL_STORAGE_KEYS.CURRENT_USER);
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    setIsLoaded(true);
  }, []);

  // --- Load User Isolated Data once logged in ---
  useEffect(() => {
    if (!currentUser) {
      setProjects([]);
      setCharacters([]);
      setScenes([]);
      setSettings(DEFAULT_SETTINGS);
      return;
    }

    const userId = currentUser.id;
    const savedProjects = localStorage.getItem(`vidflow_projects_${userId}`);
    const savedCharacters = localStorage.getItem(`vidflow_characters_${userId}`);
    const savedScenes = localStorage.getItem(`vidflow_scenes_${userId}`);
    const savedSettings = localStorage.getItem(`vidflow_settings_${userId}`);

    // Load Settings
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      let needsSave = false;
      if (parsed.imageModel && parsed.imageModel.includes('imagen-3.0')) {
        parsed.imageModel = 'imagen-4.0-ultra-generate-001';
        needsSave = true;
      }
      if (!parsed.textModel) {
        parsed.textModel = 'gemini-3.5-flash';
        needsSave = true;
      }
      if (!parsed.videoModel) {
        parsed.videoModel = 'veo-2.0-generate-001';
        needsSave = true;
      }
      if (needsSave) {
        localStorage.setItem(`vidflow_settings_${userId}`, JSON.stringify(parsed));
      }
      setSettings(parsed);
    } else {
      setSettings(DEFAULT_SETTINGS);
      localStorage.setItem(`vidflow_settings_${userId}`, JSON.stringify(DEFAULT_SETTINGS));
    }

    // Load Projects
    if (savedProjects) {
      const parsedProjs = JSON.parse(savedProjects);
      setProjects(parsedProjs);
      if (parsedProjs.length > 0) {
        setActiveProjectId(parsedProjs[0].id);
      } else {
        setActiveProjectId(null);
      }
    } else {
      setProjects(MOCK_PROJECTS);
      localStorage.setItem(`vidflow_projects_${userId}`, JSON.stringify(MOCK_PROJECTS));
      if (MOCK_PROJECTS.length > 0) {
        setActiveProjectId(MOCK_PROJECTS[0].id);
      }
    }

    // Load Characters
    if (savedCharacters) {
      setCharacters(JSON.parse(savedCharacters));
    } else {
      setCharacters(MOCK_CHARACTERS);
      localStorage.setItem(`vidflow_characters_${userId}`, JSON.stringify(MOCK_CHARACTERS));
    }

    // Load Scenes
    if (savedScenes) {
      setScenes(JSON.parse(savedScenes));
    } else {
      const initialScenes: Scene[] = [];
      const char1 = MOCK_CHARACTERS.find(c => c.id === 'char-1') || MOCK_CHARACTERS[0];
      const char2 = MOCK_CHARACTERS.find(c => c.id === 'char-2') || MOCK_CHARACTERS[0];

      initialScenes.push(...generateMockScenes('proj-1', 'Lịch sử Bạch Đằng', char1));
      initialScenes.push(...generateMockScenes('proj-2', 'Review điện thoại mới', char2));

      setScenes(initialScenes);
      localStorage.setItem(`vidflow_scenes_${userId}`, JSON.stringify(initialScenes));
    }
  }, [currentUser]);

  // --- Save Persistence on changes ---
  useEffect(() => {
    if (currentUser && projects.length > 0) {
      localStorage.setItem(`vidflow_projects_${currentUser.id}`, JSON.stringify(projects));
    }
  }, [projects, currentUser]);

  useEffect(() => {
    if (currentUser && characters.length > 0) {
      localStorage.setItem(`vidflow_characters_${currentUser.id}`, JSON.stringify(characters));
    }
  }, [characters, currentUser]);

  useEffect(() => {
    if (currentUser && scenes.length > 0) {
      localStorage.setItem(`vidflow_scenes_${currentUser.id}`, JSON.stringify(scenes));
    }
  }, [scenes, currentUser]);

  // --- Handlers ---
  const handleCreateProject = (projectData: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = {
      ...projectData,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updated = [...projects, newProject];
    setProjects(updated);
    setActiveProjectId(newProject.id);
    setActiveTab('dashboard'); // Switch immediately to dashboard
  };

  const handleUpdateProject = (updatedProj: Project) => {
    setProjects(projects.map(p => p.id === updatedProj.id ? updatedProj : p));
  };

  const handleDeleteProject = (projectId: string) => {
    const updated = projects.filter(p => p.id !== projectId);
    setProjects(updated);
    setScenes(scenes.filter(s => s.projectId !== projectId));
    if (activeProjectId === projectId) {
      setActiveProjectId(updated[0]?.id || null);
      setActiveTab('projects');
    }
  };

  const handleCreateCharacter = (charData: Omit<Character, 'id'>) => {
    const newChar: Character = {
      ...charData,
      id: `char-${Date.now()}`
    };
    setCharacters([...characters, newChar]);
  };

  const handleUpdateCharacter = (updatedChar: Character) => {
    setCharacters(characters.map(c => c.id === updatedChar.id ? updatedChar : c));
  };

  const handleDeleteCharacter = (charId: string) => {
    setCharacters(characters.filter(c => c.id !== charId));
    setProjects(projects.map(p => p.characterId === charId ? { ...p, characterId: '' } : p));
  };

  const handleSaveSettings = (newSettings: AppSettings) => {
    if (!currentUser) return;
    setSettings(newSettings);
    localStorage.setItem(`vidflow_settings_${currentUser.id}`, JSON.stringify(newSettings));
  };

  const handleLoginSuccess = (user: { id: string; name: string; username: string }) => {
    setCurrentUser(user);
    setActiveTab('projects');
  };

  const handleLogout = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.CURRENT_USER);
    setCurrentUser(null);
    setActiveProjectId(null);
  };

  // Automated scheduling/trigger handler
  const handleTriggerAutoRun = async (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) throw new Error('Không tìm thấy dự án.');

    const character = characters.find(c => c.id === project.characterId);
    if (!character) throw new Error('Dự án chưa liên kết nhân vật phát ngôn.');

    setIsTriggeringAutoRun(true);
    try {
      const generated = await generateStoryboard(
        '',
        project,
        character,
        settings.geminiApiKey,
        settings.isMockMode,
        settings.textModel
      );

      setScenes(prev => [
        ...prev.filter(s => s.projectId !== projectId),
        ...generated
      ]);

      setActiveProjectId(projectId);
    } catch (err: any) {
      throw new Error(err.message || 'Lỗi khi gọi Gemini API.');
    } finally {
      setIsTriggeringAutoRun(false);
    }
  };

  // --- Render active tab view ---
  const renderTabContent = () => {
    const activeProject = projects.find(p => p.id === activeProjectId);
    const activeCharacter = activeProject ? characters.find(c => c.id === activeProject.characterId) : undefined;

    switch (activeTab) {
      case 'dashboard':
        if (!activeProject) {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '16px' }}>
              <Layers size={48} color="var(--text-muted)" />
              <p style={{ color: 'var(--text-secondary)' }}>Vui lòng chọn hoặc tạo một dự án để bắt đầu làm việc.</p>
              <button className="glow-button" onClick={() => setActiveTab('projects')}>Quản lý dự án</button>
            </div>
          );
        }
        return (
          <Dashboard
            project={activeProject}
            character={activeCharacter}
            settings={settings}
            scenes={scenes}
            setScenes={setScenes}
          />
        );
      case 'characters':
        return (
          <CharacterManager
            characters={characters}
            onCreateCharacter={handleCreateCharacter}
            onUpdateCharacter={handleUpdateCharacter}
            onDeleteCharacter={handleDeleteCharacter}
          />
        );
      case 'scheduler':
        return (
          <Scheduler
            projects={projects}
            characters={characters}
            onTriggerAutoRun={handleTriggerAutoRun}
            isTriggering={isTriggeringAutoRun}
          />
        );
      case 'settings':
        return (
          <Settings
            settings={settings}
            onSaveSettings={handleSaveSettings}
          />
        );
      case 'projects':
      default:
        return (
          <ProjectManager
            projects={projects}
            characters={characters}
            activeProjectId={activeProjectId}
            setActiveProjectId={setActiveProjectId}
            onCreateProject={handleCreateProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            showCreateForm={showCreateProjectForm}
            setShowCreateForm={setShowCreateProjectForm}
            setActiveTab={setActiveTab}
          />
        );
    }
  };

  if (!isLoaded) {
    return <div style={{ background: '#030712', minHeight: '100vh' }} />;
  }

  if (!currentUser) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  const isApiKeyConfigured = !!settings.geminiApiKey || settings.isMockMode;

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar
        projects={projects}
        activeProjectId={activeProjectId}
        setActiveProjectId={setActiveProjectId}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onCreateProjectClick={() => {
          setActiveTab('projects');
          setShowCreateProjectForm(true);
        }}
        isApiKeyConfigured={isApiKeyConfigured}
        currentUser={currentUser}
        onLogout={handleLogout}
        googleLinked={settings.googleLinked}
        googleEmail={settings.googleEmail}
      />

      {/* Main Panel */}
      <div className="main-content">

        {/* Top bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--border-color)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Trạng thái hệ thống:</span>
            {settings.isMockMode ? (
              <span className="badge badge-warning" style={{ gap: '4px' }}>
                <Film size={12} /> Chế độ Demo
              </span>
            ) : (
              <span className="badge badge-success" style={{ gap: '4px' }}>
                <Film size={12} /> Sẵn sàng
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              Dự án: <strong>{projects.length}</strong>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              Nhân vật: <strong>{characters.length}</strong>
            </span>
          </div>
        </div>

        {/* Dynamic Tab view */}
        <div style={{ flex: 1 }}>
          {renderTabContent()}
        </div>

      </div>
    </div>
  );
}

export default App;
