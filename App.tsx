import React, { useEffect } from 'react';
import { NovelProvider, useNovelStore } from './store';
import { AuthProvider, useAuth } from './auth';
import { ViewMode } from './types';
import Sidebar from './components/Sidebar';
import TopSummary from './components/TopSummary';
import SettingsPanel from './components/SettingsPanel';
import ChapterEditor from './components/ChapterEditor';
import ApiKeyModal from './components/ApiKeyModal';
import WorldBible from './components/WorldBible';
import NovelList from './components/NovelList';
import Login from './components/Login';
import { BookOpen, Globe, Settings, PenTool, Database, LogOut, User as UserIcon } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeView, setView, currentNovelId, novels, apiKey } = useNovelStore();
  const { user, logout } = useAuth();

  const currentNovel = novels.find(n => n.id === currentNovelId);

  // Initial load check
  useEffect(() => {
    if (novels.length === 0 && activeView !== ViewMode.NOVEL_LIST) {
      setView(ViewMode.NOVEL_LIST);
    }
  }, [novels.length]);

  const renderContent = () => {
    if (activeView === ViewMode.NOVEL_LIST) {
        return <NovelList />;
    }

    if (!currentNovel) return <div className="p-10 text-center text-gray-500">请先在小说列表中选择或创建一本小说</div>;

    switch (activeView) {
      case ViewMode.SETTINGS:
        return <SettingsPanel novel={currentNovel} />;
      case ViewMode.EDITOR:
        return <ChapterEditor novel={currentNovel} />;
      case ViewMode.WORLD_BIBLE:
        return <WorldBible novel={currentNovel} />;
      default:
        return <SettingsPanel novel={currentNovel} />;
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden text-slate-800 font-sans">
      {/* Sidebar (Chapter List) - Only show if not in Novel List view */}
      {activeView !== ViewMode.NOVEL_LIST && <Sidebar />}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        
        {/* Top Sticky Summary Area - Hide in Novel List */}
        {activeView !== ViewMode.NOVEL_LIST && <TopSummary />}

        {/* Navigation Tabs */}
        <div className="bg-white border-b border-gray-200 px-4 pt-4 flex items-center justify-between">
            <div className="flex space-x-1">
                 <button 
                    onClick={() => setView(ViewMode.NOVEL_LIST)}
                    className={`px-4 py-2 rounded-t-lg text-sm font-medium border-t border-l border-r relative top-[1px] flex items-center gap-2 ${
                        activeView === ViewMode.NOVEL_LIST 
                        ? 'bg-white border-b-transparent text-blue-600' 
                        : 'bg-gray-50 border-gray-200 text-gray-500 border-b-gray-200'
                    }`}
                >
                    <BookOpen size={16} />
                    书架
                </button>
                
                {/* Only show these if a novel is selected */}
                {currentNovel && (
                    <>
                        <button 
                            onClick={() => setView(ViewMode.SETTINGS)}
                            className={`px-4 py-2 rounded-t-lg text-sm font-medium border-t border-l border-r relative top-[1px] flex items-center gap-2 ${
                                activeView === ViewMode.SETTINGS 
                                ? 'bg-white border-b-transparent text-blue-600' 
                                : 'bg-gray-50 border-gray-200 text-gray-500 border-b-gray-200'
                            }`}
                        >
                            <Settings size={16} />
                            设定
                        </button>
                        <button 
                            onClick={() => setView(ViewMode.EDITOR)}
                            className={`px-4 py-2 rounded-t-lg text-sm font-medium border-t border-l border-r relative top-[1px] flex items-center gap-2 ${
                                activeView === ViewMode.EDITOR 
                                ? 'bg-white border-b-transparent text-blue-600' 
                                : 'bg-gray-50 border-gray-200 text-gray-500 border-b-gray-200'
                            }`}
                        >
                            <PenTool size={16} />
                            正文
                        </button>
                        <button 
                            onClick={() => setView(ViewMode.WORLD_BIBLE)}
                            className={`px-4 py-2 rounded-t-lg text-sm font-medium border-t border-l border-r relative top-[1px] flex items-center gap-2 ${
                                activeView === ViewMode.WORLD_BIBLE 
                                ? 'bg-white border-b-transparent text-blue-600' 
                                : 'bg-gray-50 border-gray-200 text-gray-500 border-b-gray-200'
                            }`}
                        >
                            <Globe size={16} />
                            世界观
                        </button>
                    </>
                )}
            </div>

            <div className="pb-2 flex gap-2">
                 <button 
                    onClick={() => setView(ViewMode.API_KEY)}
                    className={`text-xs px-3 py-1 rounded border flex items-center gap-1 hover:bg-gray-50 ${apiKey ? 'text-green-600 border-green-200 bg-green-50' : 'text-red-500 border-red-200 bg-red-50'}`}
                >
                    <Database size={14} />
                    {apiKey ? 'API' : '配置'}
                </button>
                <div className="h-6 w-px bg-gray-300 mx-1"></div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mr-2">
                    <UserIcon size={14} />
                    {user.username}
                </div>
                <button 
                    onClick={logout}
                    className="text-xs px-2 py-1 text-gray-500 hover:text-red-600 flex items-center gap-1"
                >
                    <LogOut size={14} /> 退出
                </button>
            </div>
        </div>

        {/* Scrollable Content View */}
        <div className="flex-1 overflow-y-auto bg-white relative">
          {renderContent()}
        </div>
      </div>
      
      <ApiKeyModal />
    </div>
  );
};

const AuthWrapper: React.FC = () => {
    const { user } = useAuth();
    if (!user) return <Login />;
    
    return (
        <NovelProvider>
            <AppContent />
        </NovelProvider>
    );
}

const App: React.FC = () => {
  return (
    <AuthProvider>
        <AuthWrapper />
    </AuthProvider>
  );
};

export default App;