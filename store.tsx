import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState, Novel, DEFAULT_NOVEL, DEFAULT_AI_CONFIG, ViewMode, Storyline, Chapter, AIConfig, WorldEntry } from './types';
import { useAuth } from './auth';

interface NovelContextType extends AppState {
  updateAIConfig: (config: Partial<AIConfig>) => void;
  createNovel: (title: string) => void;
  deleteNovel: (id: string) => void;
  selectNovel: (id: string) => void;
  updateNovel: (id: string, data: Partial<Novel>) => void;
  toggleSidebar: () => void;
  setView: (view: ViewMode) => void;
  updateUiSettings: (settings: Partial<AppState['uiSettings']>) => void;
  
  // Storylines
  updateStoryline: (novelId: string, storylineId: string, updates: Partial<Storyline>) => void;
  addStoryline: (novelId: string, parentId?: string) => void; 
  deleteStoryline: (novelId: string, storylineId: string) => void;
  reorderStorylines: (novelId: string, newStorylines: Storyline[]) => void;
  
  // World Bible
  addWorldEntry: (novelId: string, category: string) => void;
  batchAddWorldEntries: (novelId: string, entries: Omit<WorldEntry, 'id'>[]) => void;
  updateWorldEntry: (novelId: string, entryId: string, updates: Partial<WorldEntry>) => void;
  deleteWorldEntry: (novelId: string, entryId: string) => void;

  // Chapters
  addChapter: (novelId: string) => void;
  updateChapter: (novelId: string, chapterId: string, data: Partial<Chapter>) => void;
  deleteChapter: (novelId: string, chapterId: string) => void;
}

const NovelContext = createContext<NovelContextType | undefined>(undefined);

export const useNovelStore = () => {
  const context = useContext(NovelContext);
  if (!context) {
    throw new Error('useNovelStore must be used within a NovelProvider');
  }
  return context;
};

export const NovelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  // Only create dbKey if user exists. 
  // IMPORTANT: The App structure ensures this Provider is only mounted when user is logged in.
  const dbKey = user ? `ai_novelist_db_${user.username}` : null;

  const [state, setState] = useState<AppState>({
      currentNovelId: null,
      novels: [],
      aiConfig: DEFAULT_AI_CONFIG,
      isSidebarOpen: true,
      activeView: ViewMode.NOVEL_LIST,
      uiSettings: { storylineHeight: 150, characterHeight: 150 }
  });

  // Load data when user changes
  useEffect(() => {
    if (!dbKey) return;
    const saved = localStorage.getItem(dbKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.aiConfig) {
        parsed.aiConfig = {
            ...DEFAULT_AI_CONFIG,
            apiKey: parsed.apiKey || '',
            systemInstruction: parsed.aiPersona || DEFAULT_AI_CONFIG.systemInstruction
        };
      }
      // Ensure worldEntries exist
      parsed.novels = parsed.novels.map((n: any) => ({
          ...n,
          worldEntries: n.worldEntries || []
      }));

      setState(parsed);
    } else {
        // Reset state for new user
        setState({
            currentNovelId: null,
            novels: [],
            aiConfig: DEFAULT_AI_CONFIG,
            isSidebarOpen: true,
            activeView: ViewMode.NOVEL_LIST,
            uiSettings: { storylineHeight: 150, characterHeight: 150 }
        });
    }
  }, [dbKey]);

  // Save data on change
  useEffect(() => {
    if (dbKey) {
        localStorage.setItem(dbKey, JSON.stringify(state));
    }
  }, [state, dbKey]);

  const updateAIConfig = (config: Partial<AIConfig>) => {
    setState(prev => ({ ...prev, aiConfig: { ...prev.aiConfig, ...config } }));
  };

  const createNovel = (title: string) => {
    const newNovel: Novel = {
      ...DEFAULT_NOVEL,
      id: crypto.randomUUID(),
      title: title || '新小说',
      worldEntries: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState(prev => ({
      ...prev,
      novels: [...prev.novels, newNovel],
      currentNovelId: newNovel.id,
      activeView: ViewMode.SETTINGS
    }));
  };

  const deleteNovel = (id: string) => {
      setState(prev => ({
          ...prev,
          novels: prev.novels.filter(n => n.id !== id),
          currentNovelId: prev.currentNovelId === id ? null : prev.currentNovelId,
          activeView: prev.currentNovelId === id ? ViewMode.NOVEL_LIST : prev.activeView
      }));
  };

  const selectNovel = (id: string) => {
    setState(prev => ({
      ...prev,
      currentNovelId: id,
      activeView: ViewMode.SETTINGS
    }));
  };

  const updateNovel = (id: string, data: Partial<Novel>) => {
    setState(prev => ({
      ...prev,
      novels: prev.novels.map(n => n.id === id ? { ...n, ...data, updatedAt: Date.now() } : n)
    }));
  };

  // --- Storyline Logic ---
  const updateStorylineRecursive = (list: Storyline[], id: string, updates: Partial<Storyline>): Storyline[] => {
      return list.map(item => {
          if (item.id === id) return { ...item, ...updates };
          if (item.children) return { ...item, children: updateStorylineRecursive(item.children, id, updates) };
          return item;
      });
  };

  const updateStoryline = (novelId: string, storylineId: string, updates: Partial<Storyline>) => {
    setState(prev => ({
      ...prev,
      novels: prev.novels.map(n => {
        if (n.id !== novelId) return n;
        return {
          ...n,
          storylines: updateStorylineRecursive(n.storylines, storylineId, updates)
        };
      })
    }));
  };

  const addStorylineRecursive = (list: Storyline[], parentId: string, newStory: Storyline): Storyline[] => {
      return list.map(item => {
          if (item.id === parentId) {
              return { ...item, children: [...(item.children || []), newStory] };
          }
          if (item.children) {
              return { ...item, children: addStorylineRecursive(item.children, parentId, newStory) };
          }
          return item;
      });
  };

  const addStoryline = (novelId: string, parentId?: string) => {
    const newStory: Storyline = { id: crypto.randomUUID(), content: '', isLocked: false, children: [] };
    setState(prev => ({
      ...prev,
      novels: prev.novels.map(n => {
        if (n.id !== novelId) return n;
        if (!parentId) {
            return { ...n, storylines: [...n.storylines, newStory] };
        } else {
            return { ...n, storylines: addStorylineRecursive(n.storylines, parentId, newStory) };
        }
      })
    }));
  };

  const deleteStorylineRecursive = (list: Storyline[], id: string): Storyline[] => {
      return list.filter(item => item.id !== id).map(item => ({
          ...item,
          children: item.children ? deleteStorylineRecursive(item.children, id) : []
      }));
  };

  const deleteStoryline = (novelId: string, storylineId: string) => {
     setState(prev => ({
      ...prev,
      novels: prev.novels.map(n => {
        if (n.id !== novelId) return n;
        return {
          ...n,
          storylines: deleteStorylineRecursive(n.storylines, storylineId)
        };
      })
    }));
  };
  
  const reorderStorylines = (novelId: string, newStorylines: Storyline[]) => {
      setState(prev => ({
          ...prev,
          novels: prev.novels.map(n => n.id === novelId ? { ...n, storylines: newStorylines } : n)
      }));
  };

  // --- World Bible Logic ---
  const addWorldEntry = (novelId: string, category: string) => {
      setState(prev => ({
          ...prev,
          novels: prev.novels.map(n => {
              if (n.id !== novelId) return n;
              return {
                  ...n,
                  worldEntries: [...(n.worldEntries || []), {
                      id: crypto.randomUUID(),
                      name: '新条目',
                      category: category as any,
                      description: ''
                  }]
              };
          })
      }));
  };

  const batchAddWorldEntries = (novelId: string, entries: Omit<WorldEntry, 'id'>[]) => {
      setState(prev => ({
          ...prev,
          novels: prev.novels.map(n => {
              if (n.id !== novelId) return n;
              const newEntries = entries.map(e => ({
                  ...e,
                  id: crypto.randomUUID()
              }));
              return {
                  ...n,
                  worldEntries: [...(n.worldEntries || []), ...newEntries]
              };
          })
      }));
  };

  const updateWorldEntry = (novelId: string, entryId: string, updates: Partial<WorldEntry>) => {
      setState(prev => ({
          ...prev,
          novels: prev.novels.map(n => {
              if (n.id !== novelId) return n;
              return {
                  ...n,
                  worldEntries: n.worldEntries.map(e => e.id === entryId ? { ...e, ...updates } : e)
              };
          })
      }));
  };

  const deleteWorldEntry = (novelId: string, entryId: string) => {
      setState(prev => ({
          ...prev,
          novels: prev.novels.map(n => {
              if (n.id !== novelId) return n;
              return {
                  ...n,
                  worldEntries: n.worldEntries.filter(e => e.id !== entryId)
              };
          })
      }));
  };

  // --- Chapter Logic ---
  const addChapter = (novelId: string) => {
    setState(prev => ({
      ...prev,
      novels: prev.novels.map(n => {
        if (n.id !== novelId) return n;
        const activeCount = n.chapters.length + 1;
        const newChapter: Chapter = {
          id: crypto.randomUUID(),
          title: `第${activeCount}章 新章节`,
          content: ''
        };
        return {
          ...n,
          chapters: [...n.chapters, newChapter]
        };
      })
    }));
  };

  const updateChapter = (novelId: string, chapterId: string, data: Partial<Chapter>) => {
    setState(prev => ({
      ...prev,
      novels: prev.novels.map(n => {
        if (n.id !== novelId) return n;
        return {
          ...n,
          chapters: n.chapters.map(c => c.id === chapterId ? { ...c, ...data } : c)
        };
      })
    }));
  };

  const deleteChapter = (novelId: string, chapterId: string) => {
    setState(prev => ({
        ...prev,
        novels: prev.novels.map(n => {
            if (n.id !== novelId) return n;
            return {
                ...n,
                // Permanent delete
                chapters: n.chapters.filter(c => c.id !== chapterId)
            };
        })
    }));
  };

  const toggleSidebar = () => {
    setState(prev => ({ ...prev, isSidebarOpen: !prev.isSidebarOpen }));
  };

  const setView = (view: ViewMode) => {
    setState(prev => ({ ...prev, activeView: view }));
  };

  const updateUiSettings = (settings: Partial<AppState['uiSettings']>) => {
    setState(prev => ({ ...prev, uiSettings: { ...prev.uiSettings, ...settings } }));
  };

  return (
    <NovelContext.Provider value={{ 
      ...state, 
      updateAIConfig,
      createNovel, 
      deleteNovel,
      selectNovel, 
      updateNovel, 
      toggleSidebar, 
      setView,
      updateUiSettings,
      updateStoryline,
      addStoryline,
      deleteStoryline,
      reorderStorylines,
      addWorldEntry,
      batchAddWorldEntries,
      updateWorldEntry,
      deleteWorldEntry,
      addChapter,
      updateChapter,
      deleteChapter
    }}>
      {children}
    </NovelContext.Provider>
  );
};