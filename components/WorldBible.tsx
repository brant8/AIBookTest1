import React, { useState } from 'react';
import { Novel, WorldEntry, WorldEntryCategory } from '../types';
import { useNovelStore } from '../store';
import { Plus, Trash2, Search, Book, Wand2, Loader2, Save, CheckSquare, Square, Edit } from 'lucide-react';
import { generateContent } from './SettingsPanel';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface WorldBibleProps {
    novel: Novel;
}

const CATEGORIES: WorldEntryCategory[] = ['势力', '地理', '功法', '物品', '历史', '其他'];

const WorldBible: React.FC<WorldBibleProps> = ({ novel }) => {
    const { addWorldEntry, updateWorldEntry, deleteWorldEntry, batchAddWorldEntries, aiConfig } = useNovelStore();
    const [selectedCategory, setSelectedCategory] = useState<WorldEntryCategory>('势力');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    // Multi-select for batch generation
    const [selectedIdsForGen, setSelectedIdsForGen] = useState<Set<string>>(new Set());

    const filteredEntries = (novel.worldEntries || []).filter(entry => 
        entry.category === selectedCategory && 
        entry.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const activeEntry = (novel.worldEntries || []).find(e => e.id === selectedEntryId);

    const handleAddEntry = () => {
        addWorldEntry(novel.id, selectedCategory);
    };

    const toggleSelection = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        const newSet = new Set(selectedIdsForGen);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIdsForGen(newSet);
    };

    const generateSingle = async (entry: WorldEntry) => {
        const prompt = `基于小说《${novel.title}》（题材：${novel.theme}，背景：${novel.background}），
        请为【${selectedCategory}】生成一个名为“${entry.name}”的详细设定。
        如果名字是“新条目”，请先随机生成一个符合背景的霸气名字，然后生成设定。
        格式要求：
        名字：XXX
        设定：XXX（包含外貌/功能/历史/地位等，200字左右，可使用Markdown格式优化排版，例如使用粗体或列表）。`;

        const result = await generateContent(aiConfig, prompt);
        if (result) {
            const nameMatch = result.match(/名字：(.*?)\n/);
            const contentMatch = result.match(/设定：([\s\S]*)/);
            
            const newName = nameMatch ? nameMatch[1].trim() : (entry.name !== '新条目' ? entry.name : '未知条目');
            const newDesc = contentMatch ? contentMatch[1].trim() : result;
            
            updateWorldEntry(novel.id, entry.id, {
                name: newName, 
                description: newDesc
            });
        }
    };

    const handleBatchGenerate = async () => {
        const targets = filteredEntries.filter(e => selectedIdsForGen.has(e.id));
        if (targets.length === 0) {
            alert("请先勾选需要生成的条目");
            return;
        }

        setIsGenerating(true);
        for (const entry of targets) {
            try {
                await generateSingle(entry);
            } catch (e) {
                console.error(e);
            }
        }
        setIsGenerating(false);
        setSelectedIdsForGen(new Set()); 
    };

    const handleAutoGenerateCategory = async () => {
        setIsGenerating(true);
        const count = 5;
        const prompt = `基于小说《${novel.title}》（题材：${novel.theme}，背景：${novel.background}），
        请一次性设计 ${count} 个【${selectedCategory}】的具体条目。
        请以JSON数组格式返回，格式如下：
        [
          {"name": "名称1", "description": "详细设定1（支持Markdown）"},
          {"name": "名称2", "description": "详细设定2"}
        ]`;

        const result = await generateContent(aiConfig, prompt);
        if (result) {
            try {
                const jsonStr = result.replace(/```json/g, '').replace(/```/g, '').trim();
                const items = JSON.parse(jsonStr);
                if (Array.isArray(items)) {
                    const newEntries = items.map(item => ({
                        name: item.name,
                        description: item.description,
                        category: selectedCategory
                    }));
                    batchAddWorldEntries(novel.id, newEntries);
                }
            } catch (e) {
                console.error("JSON Parse Error", e);
                alert("AI生成格式错误，请重试");
            }
        }
        setIsGenerating(false);
    };

    return (
        <div className="flex h-full bg-white">
            {/* Left: Categories & List */}
            <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
                {/* Categories */}
                <div className="p-2 border-b flex gap-1 overflow-x-auto no-scrollbar bg-white">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            onClick={() => { setSelectedCategory(cat); setSelectedEntryId(null); setSelectedIdsForGen(new Set()); }}
                            className={`px-3 py-1 text-xs rounded-full whitespace-nowrap transition-colors ${
                                selectedCategory === cat 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Toolbar */}
                <div className="p-2 border-b bg-gray-50 flex gap-2 flex-wrap">
                    <button 
                        onClick={handleAddEntry}
                        className="flex-1 bg-white border border-gray-300 px-2 py-1 rounded text-xs flex items-center justify-center gap-1 hover:bg-gray-50"
                    >
                        <Plus size={12}/> 新增
                    </button>
                    <button 
                         onClick={handleBatchGenerate}
                         disabled={isGenerating || selectedIdsForGen.size === 0}
                         className="flex-1 bg-purple-100 border border-purple-200 text-purple-700 px-2 py-1 rounded text-xs flex items-center justify-center gap-1 hover:bg-purple-200 disabled:opacity-50"
                         title="生成勾选的条目内容"
                    >
                        {isGenerating ? <Loader2 className="animate-spin" size={12}/> : <Wand2 size={12}/>}
                        生成选中({selectedIdsForGen.size})
                    </button>
                </div>

                {/* Search */}
                <div className="p-2 border-b bg-white">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="搜索..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full text-xs pl-7 pr-2 py-1.5 border rounded bg-gray-50 focus:bg-white outline-none"
                        />
                        <Search size={12} className="absolute left-2 top-2 text-gray-400" />
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {filteredEntries.map(entry => (
                        <div
                            key={entry.id}
                            onClick={() => { setSelectedEntryId(entry.id); setIsEditing(false); }}
                            className={`p-2 rounded cursor-pointer text-sm flex justify-between items-center group border ${
                                selectedEntryId === entry.id ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-transparent hover:border-gray-200'
                            }`}
                        >
                            <div className="flex items-center gap-2 overflow-hidden">
                                <button 
                                    onClick={(e) => toggleSelection(e, entry.id)}
                                    className="text-gray-400 hover:text-blue-500"
                                >
                                    {selectedIdsForGen.has(entry.id) ? <CheckSquare size={14} className="text-blue-500"/> : <Square size={14}/>}
                                </button>
                                <span className="truncate">{entry.name}</span>
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); deleteWorldEntry(novel.id, entry.id); }}
                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500"
                            >
                                <Trash2 size={12} />
                            </button>
                        </div>
                    ))}
                    
                    {filteredEntries.length === 0 && (
                        <div className="text-center p-4 text-xs text-gray-400">
                            暂无{selectedCategory}
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Details Editor */}
            <div className="flex-1 flex flex-col bg-white">
                {activeEntry ? (
                    <>
                        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                            <input
                                type="text"
                                value={activeEntry.name}
                                onChange={(e) => updateWorldEntry(novel.id, activeEntry.id, { name: e.target.value })}
                                className="text-lg font-bold bg-transparent outline-none text-gray-800 placeholder-gray-400 flex-1 mr-4"
                                placeholder="输入名称"
                            />
                            <div className="flex gap-2">
                                <button onClick={() => setIsEditing(!isEditing)} className="text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded hover:bg-gray-200 flex gap-1">
                                    <Edit size={14}/> {isEditing ? '预览' : '编辑'}
                                </button>
                                <button
                                    onClick={() => generateSingle(activeEntry)}
                                    disabled={isGenerating}
                                    className="text-xs bg-purple-100 text-purple-700 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-purple-200"
                                >
                                    {isGenerating ? <Loader2 className="animate-spin" size={14} /> : <Wand2 size={14} />}
                                    AI 生成此条目
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 p-4 flex flex-col">
                            {isEditing ? (
                                <>
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">
                                        编辑模式 (Markdown)
                                    </label>
                                    <textarea
                                        value={activeEntry.description}
                                        onChange={(e) => updateWorldEntry(novel.id, activeEntry.id, { description: e.target.value })}
                                        className="w-full flex-1 resize-none outline-none text-gray-700 leading-relaxed text-sm p-4 border border-gray-100 rounded-lg bg-gray-50 focus:bg-white focus:ring-1 focus:ring-blue-100 transition-all font-mono"
                                        placeholder={`在此输入${activeEntry.name}的详细设定... (可使用AI生成)`}
                                    />
                                </>
                            ) : (
                                <>
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">
                                        预览模式
                                    </label>
                                    <div className="flex-1 overflow-y-auto p-4 border border-gray-100 rounded-lg bg-white markdown-body text-sm text-gray-700">
                                        {activeEntry.description ? (
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                {activeEntry.description}
                                            </ReactMarkdown>
                                        ) : (
                                            <span className="text-gray-400 italic">暂无内容，请点击编辑或使用AI生成。</span>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-300 bg-gray-50/50">
                        <Book size={64} className="mb-4 text-gray-200" />
                        <p className="mb-4">请选择条目或批量生成</p>
                        
                        {/* Empty State Action */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 max-w-sm w-full">
                            <h3 className="text-gray-700 font-bold mb-2 flex items-center gap-2">
                                <Wand2 size={16} className="text-purple-500"/>
                                快速创建
                            </h3>
                            <p className="text-xs text-gray-500 mb-4">
                                AI可以帮你一次性构思多个{selectedCategory}设定。
                            </p>
                            <button
                                onClick={handleAutoGenerateCategory} 
                                disabled={isGenerating} 
                                className="w-full py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isGenerating ? '生成中...' : `一键生成 5 个${selectedCategory}`}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WorldBible;