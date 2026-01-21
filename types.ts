export enum ViewMode {
  NOVEL_LIST = 'NOVEL_LIST',
  SETTINGS = 'SETTINGS',
  EDITOR = 'EDITOR',
  WORLD_BIBLE = 'WORLD_BIBLE',
  API_KEY = 'API_KEY'
}

export interface User {
  username: string;
  email: string;
  passwordHash: string; // Simple simulation
  isAdmin: boolean;
  recoveryCode?: string;
}

export interface Storyline {
  id: string;
  content: string;
  isLocked: boolean;
  children?: Storyline[]; // Nested storylines
}

export interface Character {
  id: string;
  name: string;
  role: string;
  description: string;
  currentStatus: string;
}

export type WorldEntryCategory = '势力' | '地理' | '功法' | '物品' | '历史' | '其他';

export interface WorldEntry {
  id: string;
  name: string;
  category: WorldEntryCategory;
  description: string;
}

export interface Chapter {
  id: string;
  title: string;
  content: string;
  summary?: string;
}

export interface Novel {
  id: string;
  title: string;
  theme: string;
  background: string;
  characters: Character[];
  storylines: Storyline[];
  worldEntries: WorldEntry[];
  chapters: Chapter[];
  createdAt: number;
  updatedAt: number;
}

export type AIProvider = 'gemini' | 'openai_compatible';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseUrl: string; // Used for openai_compatible
  model: string;
  isCustomModel: boolean;
  systemInstruction: string;
}

export interface AppState {
  currentNovelId: string | null;
  novels: Novel[];
  aiConfig: AIConfig;
  isSidebarOpen: boolean;
  activeView: ViewMode;
  uiSettings: {
    storylineHeight: number;
    characterHeight: number;
  };
}

export const DEFAULT_AI_CONFIG: AIConfig = {
  provider: 'gemini',
  apiKey: '',
  baseUrl: '',
  model: 'gemini-3-flash-preview',
  isCustomModel: false,
  systemInstruction: '你是一个拥有十年经验的资深网文作家，擅长快节奏、爽点密集的写作风格。'
};

export const DEFAULT_NOVEL: Novel = {
  id: 'default',
  title: '未命名小说',
  theme: '玄幻/系统/穿越',
  background: '',
  characters: [],
  storylines: [
    { id: 'sl_1', content: '主角觉醒系统，获得新手大礼包', isLocked: false, children: [] },
    { id: 'sl_2', content: '反派宗门派人追杀', isLocked: true, children: [] }
  ],
  worldEntries: [],
  chapters: [
    { id: 'ch_1', title: '第一章 苏醒', content: '' }
  ],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};