import React, { useState } from 'react';
import { Novel, Storyline, AIConfig } from '../types';
import { useNovelStore } from '../store';
import { Lock, Unlock, Plus, Trash2, Wand2, Loader2, ChevronRight, ChevronDown, GripVertical } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// Implement generateContent locally to avoid circular dependency
export const generateContent = async (config: AIConfig, prompt: string): Promise<string | null> => {
    if (config.provider === 'gemini') {
        try {
            // According to guidelines: API key must be obtained exclusively from process.env.API_KEY
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const response = await ai.models.generateContent({
                model: config.model || 'gemini-3-flash-preview',
                contents: prompt,
                config: {
                    systemInstruction: config.systemInstruction
                }
            });
            return response.text || null;
        } catch (e) {
            console.error("Gemini API Error:", e);
            return null;
        }
    } else if (config.provider === 'openai_compatible') {
        try {
            const baseUrl = config.baseUrl || 'https://api.openai.com/v1'; // Default or from config
            const response = await fetch(`${baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${config.apiKey}`
                },
                body: JSON.stringify({
                    model: config.model,
                    messages: [
                        { role: 'system', content: config.systemInstruction },
                        { role: 'user', content: prompt }
                    ]
                })
            });
            const data = await response.json();
            return data.choices?.[0]?.message?.content || null;
        } catch (e) {
            console.error("OpenAI Compatible API Error:", e);
            return null;
        }
    }
    return null;
};

interface SettingsPanelProps {
  novel: Novel;
}

const StorylineItem: React.FC<{
    story: Storyline;
    novelId: string;
    level: number;
    index: number;
    parent?: Storyline;
    onUpdate: (id: string, updates: Partial<Storyline>) => void;
    onDelete: (id: string) => void;
    onAddChild: (parentId: string) => void;
    onDrop: (draggedId: string, targetId: string, position: 'before' | 'after') => void;
}> = ({ story, novelId, level, index, onUpdate, onDelete, onAddChild, onDrop }) => {
    const [expanded, setExpanded] = useState(true);

    const handleDragStart = (e: React.DragEvent) => {
        e.dataTransfer.setData('text/plain', story.id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/plain');
        if (draggedId === story.id) return;
        
        // Very simple logic: Drop on top = insert before
        // Real implementation might check mouse Y position relative to height
        onDrop(draggedId, story.id, 'before');
    };

    return (
        <div 
            className={`mt-2 ${level > 0 ? 'ml-6 border-l-2 border-gray-100 pl-2' : ''}`}
            draggable={!story.isLocked}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            <div className="flex gap-2 items-start group">
                 {/* Drag Handle */}
                 <div className="pt-2 cursor-grab text-gray-300 hover:text-gray-500">
                    <GripVertical size={14} />
                 </div>

                <div className="pt-2 cursor-pointer text-gray-400" onClick={() => setExpanded(!expanded)}>
                     {story.children && story.children.length > 0 ? (
                         expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                     ) : (
                         <div className="w-[14px]"></div>
                     )}
                </div>
                
                <span className="text-sm font-bold text-gray-700 flex-shrink-0 pt-2 min-w-[60px]">
                    {level === 0 ? '主线' : '支线'}:
                </span>
                
                <div className="flex-1">
                    <textarea
                        value={story.content}
                        onChange={(e) => onUpdate(story.id, { content: e.target.value })}
                        disabled={story.isLocked}
                        rows={Math.max(1, Math.ceil(story.content.length / 40))}
                        className={`w-full p-2 border-b-2 outline-none transition-colors text-sm resize-none overflow-hidden ${
                            story.isLocked 
                            ? 'border-red-300 bg-red-50 text-gray-600 cursor-not-allowed' 
                            : 'border-gray-300 focus:border-blue-500 bg-transparent'
                        }`}
                    />
                </div>

                <div className="flex gap-1 flex-col sm:flex-row pt-1 opacity-50 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={() => onUpdate(story.id, { isLocked: !story.isLocked })}
                        className={`border text-xs px-2 py-1 flex items-center justify-center gap-1 transition-colors w-8 sm:w-auto ${
                            story.isLocked 
                            ? 'border-red-400 text-red-500 bg-red-50' 
                            : 'border-gray-300 text-gray-500 hover:bg-gray-100'
                        }`}
                        title={story.isLocked ? "解锁" : "锁定"}
                    >
                        {story.isLocked ? <Lock size={12}/> : <Unlock size={12}/>}
                    </button>
                    <button 
                         onClick={() => onAddChild(story.id)}
                         className="border border-blue-300 text-blue-500 hover:bg-blue-50 text-xs px-2 py-1"
                         title="添加子剧情"
                    >
                        <Plus size={12} />
                    </button>
                    <button 
                        onClick={() => onDelete(story.id)}
                        className="border border-transparent text-gray-400 hover:text-red-500 hover:bg-red-50 px-2 py-1"
                    >
                        <Trash2 size={12} />
                    </button>
                </div>
            </div>

            {expanded && story.children && story.children.map((child, idx) => (
                <StorylineItem 
                    key={child.id}
                    story={child}
                    novelId={novelId}
                    level={level + 1}
                    index={idx}
                    parent={story}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    onAddChild={onAddChild}
                    onDrop={onDrop}
                />
            ))}
        </div>
    );
};

const SettingsPanel: React.FC<SettingsPanelProps> = ({ novel }) => {
  const { updateNovel, updateStoryline, addStoryline, deleteStoryline, reorderStorylines, aiConfig } = useNovelStore();
  const [loadingSection, setLoadingSection] = useState<string | null>(null);

  // Simple flatten helper to find items for DnD
  const findItemAndParent = (list: Storyline[], id: string): { item: Storyline, parent: Storyline | null, list: Storyline[] } | null => {
      for (const item of list) {
          if (item.id === id) return { item, parent: null, list };
          if (item.children) {
              const found = findItemAndParent(item.children, id);
              if (found) {
                  if (found.parent === null) return { item: found.item, parent: item, list: item.children };
                  return found;
              }
          }
      }
      return null;
  };

  const handleDrop = (draggedId: string, targetId: string) => {
      const dragged = findItemAndParent(novel.storylines, draggedId);
      const target = findItemAndParent(novel.storylines, targetId);

      if (!dragged || !target) return;
      
      // Only allow reordering within same parent for simplicity in this version
      if (dragged.list !== target.list) {
          alert("目前仅支持同一层级内的排序调整");
          return;
      }

      const list = [...dragged.list];
      const dragIndex = list.findIndex(x => x.id === draggedId);
      const targetIndex = list.findIndex(x => x.id === targetId);

      // Move
      list.splice(dragIndex, 1);
      // If we dragged from before, target index shifted down by 1, so insert at targetIndex
      // If we dragged from after, target index is same, so insert at targetIndex
      // But splice removed 1, so let's just insert at targetIndex (swap basically)
      const insertIndex = dragIndex < targetIndex ? targetIndex - 1 : targetIndex; // Simplified logic, usually needs more precision
      // Actually simpler:
      // Remove -> Insert at new position
      
      const newIndex = targetIndex;
      list.splice(newIndex, 0, dragged.item);

      // Reconstruct tree
      const updateTree = (nodes: Storyline[]): Storyline[] => {
          if (nodes === dragged.list) return list; // This handles root if list is root
          return nodes.map(n => {
              if (n.children === dragged.list) return { ...n, children: list };
              if (n.children) return { ...n, children: updateTree(n.children) };
              return n;
          });
      };
      
      const newStorylines = dragged.parent === null ? list : updateTree(novel.storylines);
      reorderStorylines(novel.id, newStorylines);
  };

  const generateTheme = async () => { /* Same as before */ 
      setLoadingSection('theme');
      const result = await generateContent(aiConfig, "为一本中文网文小说生成一个独特的题材标签组合，格式如：'玄幻/系统/热血'。只返回标签，不要其他内容。");
      if (result) updateNovel(novel.id, { theme: result.trim() });
      setLoadingSection(null);
  };
  const generateBackground = async () => { /* Same as before */ 
      setLoadingSection('background');
      const prompt = `基于题材"${novel.theme}"，为小说生成一个世界观背景设定，包含力量体系、主要势力、地理环境等。200字左右。`;
      const result = await generateContent(aiConfig, prompt);
      if (result) updateNovel(novel.id, { background: result.trim() });
      setLoadingSection(null);
  };
  const generateCharacters = async () => { /* Same as before */
      setLoadingSection('characters');
      const prompt = `基于题材"${novel.theme}"和背景"${novel.background}"，生成3-5个主要角色设定（包含姓名、身份、性格简述）。格式为：姓名：描述。`;
      const result = await generateContent(aiConfig, prompt);
      if (result) {
          const chars = result.split('\n').filter(line => line.includes('：') || line.includes(':')).map(line => {
             const parts = line.split(/[:：]/);
             return {
                 id: crypto.randomUUID(),
                 name: parts[0]?.trim(),
                 role: '主要角色',
                 description: parts[1]?.trim(),
                 currentStatus: '初始状态'
             };
          });
          if (chars.length > 0) updateNovel(novel.id, { characters: chars });
      }
      setLoadingSection(null);
  };

  const generateStorylines = async () => {
      setLoadingSection('storylines');
      
      // Serialize current structure to inform AI of locked nodes
      const structure = JSON.stringify(novel.storylines.map(s => ({
          content: s.content,
          isLocked: s.isLocked,
          children: s.children?.map(c => ({ content: c.content, isLocked: c.isLocked }))
      })), null, 2);

      const prompt = `你是一个网文大纲助手。请完善以下小说大纲。
      
      题材：${novel.theme}
      背景：${novel.background}
      
      【当前大纲结构】：
      ${structure}
      
      【要求】：
      1. 对于标记为 "isLocked": true 的主线或支线，**绝对不能修改其内容**，必须原样保留。
      2. 如果 Locked 的主线缺少支线（children为空），请根据主线内容自动生成 2-3 个精彩的子情节填入。
      3. 如果整个大纲太短，请在末尾追加新的主线剧情。
      4. 请返回完整的 JSON 数组结构。
      
      格式示例：
      [
        {
          "content": "原有锁定内容",
          "isLocked": true,
          "children": [
             { "content": "新生成的子情节", "isLocked": false }
          ]
        }
      ]`;
      
      const result = await generateContent(aiConfig, prompt);
      if (result) {
          try {
              const jsonStr = result.replace(/```json/g, '').replace(/```/g, '').trim();
              const parsed = JSON.parse(jsonStr);
              
              const mapToStoryline = (item: any): Storyline => ({
                  id: crypto.randomUUID(), // Always new IDs for simplicity, or we could try to match content
                  content: item.content,
                  isLocked: !!item.isLocked,
                  children: item.children ? item.children.map(mapToStoryline) : []
              });
              
              const newStories = parsed.map(mapToStoryline);
              updateNovel(novel.id, { storylines: newStories });
          } catch (e) {
              console.error("Failed to parse storylines JSON", e);
              alert("AI 生成格式错误，请重试");
          }
      }
      setLoadingSection(null);
  };

  return (
    <div className="p-6 space-y-8 pb-32">
      
      {/* 题材 Section */}
      <section>
        <div className="flex justify-between items-end mb-2">
          <label className="text-lg font-bold text-gray-800">题材</label>
        </div>
        <div className="flex gap-2">
            <input
            type="text"
            className="flex-1 p-3 border border-gray-300 rounded shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
            value={novel.theme}
            onChange={(e) => updateNovel(novel.id, { theme: e.target.value })}
            placeholder="例如：科幻/玄幻/都市/赛博朋克"
            />
            <button 
                onClick={generateTheme}
                disabled={loadingSection === 'theme'}
                className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded shadow-sm flex items-center gap-2 font-medium disabled:opacity-50"
            >
                {loadingSection === 'theme' ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                一键选择
            </button>
        </div>
      </section>

      {/* 小说背景 Section */}
      <section>
        <div className="flex justify-between items-end mb-2">
          <label className="text-lg font-bold text-gray-800">小说背景</label>
        </div>
        <div className="flex gap-2 items-start">
            <textarea
                className="flex-1 p-3 border border-gray-300 rounded shadow-sm focus:ring-2 focus:ring-blue-500 outline-none resize-y min-h-[100px]"
                value={novel.background}
                onChange={(e) => updateNovel(novel.id, { background: e.target.value })}
            />
            <button 
                onClick={generateBackground}
                disabled={loadingSection === 'background'}
                className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded shadow-sm flex items-center gap-2 font-medium h-fit mt-1 disabled:opacity-50"
            >
                {loadingSection === 'background' ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                一键生成
            </button>
        </div>
      </section>

      {/* 角色初始设定 Section */}
      <section>
        <div className="flex justify-between items-end mb-2">
          <label className="text-lg font-bold text-gray-800">角色初始设定</label>
        </div>
        <div className="flex gap-2 items-start">
             <div className="flex-1 border border-gray-300 rounded shadow-sm bg-white">
                <div className="p-3 border-b border-gray-100 bg-gray-50 text-xs text-gray-500">
                    主要角色列表
                </div>
                <textarea
                    className="w-full p-3 outline-none resize-y"
                    style={{ height: '150px' }}
                    value={novel.characters.map(c => `${c.name}: ${c.description}`).join('\n')}
                    readOnly
                />
            </div>
            <button 
                onClick={generateCharacters}
                disabled={loadingSection === 'characters'}
                className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded shadow-sm flex items-center gap-2 font-medium h-fit mt-1 disabled:opacity-50"
            >
                {loadingSection === 'characters' ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                一键生成
            </button>
        </div>
      </section>

      {/* 故事线 Section */}
      <section>
        <div className="flex justify-between items-end mb-2">
          <label className="text-lg font-bold text-gray-800">故事线 (支持层级 & 拖拽排序)</label>
          <button 
            onClick={() => addStoryline(novel.id)}
            className="text-xs flex items-center gap-1 text-blue-600 hover:underline"
          >
            <Plus size={14} /> 添加主线
          </button>
        </div>
        
        <div className="space-y-1 bg-gray-50 p-2 rounded border border-gray-100">
            {novel.storylines.map((story, idx) => (
                <StorylineItem 
                    key={story.id} 
                    story={story} 
                    novelId={novel.id}
                    level={0}
                    index={idx}
                    onUpdate={(id, updates) => updateStoryline(novel.id, id, updates)}
                    onDelete={(id) => deleteStoryline(novel.id, id)}
                    onAddChild={(parentId) => addStoryline(novel.id, parentId)}
                    onDrop={handleDrop}
                />
            ))}
        </div>

        <div className="flex justify-end mt-4">
             <button 
                onClick={generateStorylines}
                disabled={loadingSection === 'storylines'}
                className="bg-white border-2 border-black text-black px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] transition-all flex flex-col items-center leading-none gap-1 disabled:opacity-50 disabled:shadow-none disabled:translate-y-0"
            >
                {loadingSection === 'storylines' ? <Loader2 className="animate-spin" size={20} /> : (
                    <>
                        <span>一键生成/补全</span>
                        <span className="text-[10px] font-normal">智能填补空缺</span>
                    </>
                )}
            </button>
        </div>
      </section>

    </div>
  );
};

export default SettingsPanel;