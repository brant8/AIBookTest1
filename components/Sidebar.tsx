import React, { useState } from 'react';
import { useNovelStore } from '../store';
import { ViewMode } from '../types';
import { ChevronLeft, ChevronRight, FileText, Plus, Settings, Trash2 } from 'lucide-react';

const Sidebar: React.FC = () => {
    const { 
        isSidebarOpen, 
        toggleSidebar, 
        novels, 
        currentNovelId, 
        activeView, 
        setView,
        selectNovel,
        addChapter,
        deleteChapter
    } = useNovelStore();

    const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);

    const currentNovel = novels.find(n => n.id === currentNovelId);
    const chapters = currentNovel?.chapters || [];

    const handleAddChapter = () => {
        if (currentNovelId) {
            addChapter(currentNovelId);
            setView(ViewMode.EDITOR);
        }
    };

    const handleDelete = (e: React.MouseEvent, chapterId: string) => {
        // Critical: Stop both propagation and default behavior
        e.preventDefault();
        e.stopPropagation();
        
        if (window.confirm('确定要永久删除该章节吗？此操作无法撤销。')) {
            if (currentNovelId) {
                deleteChapter(currentNovelId, chapterId);
                if (selectedChapterId === chapterId) {
                    setSelectedChapterId(null);
                }
            }
        }
    };

    if (!isSidebarOpen) {
        return (
            <div className="w-12 h-screen bg-white border-r border-gray-200 flex flex-col items-center pt-4 shadow-md z-20">
                <button onClick={toggleSidebar} className="p-2 rounded hover:bg-gray-100 mb-4">
                    <ChevronRight size={20} />
                </button>
                <div className="space-y-4">
                     <button title="小说目录" onClick={() => { setView(ViewMode.EDITOR); }} className={`p-2 rounded ${activeView === ViewMode.EDITOR ? 'bg-blue-100 text-blue-600' : 'text-gray-500'}`}>
                        <FileText size={20} />
                    </button>
                    <button title="小说设置" onClick={() => setView(ViewMode.SETTINGS)} className={`p-2 rounded ${activeView === ViewMode.SETTINGS ? 'bg-blue-100 text-blue-600' : 'text-gray-500'}`}>
                        <Settings size={20} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col shadow-lg z-20 flex-shrink-0 transition-all">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                <span className="font-bold text-gray-700 flex items-center gap-2">
                    章节目录
                </span>
                <button onClick={toggleSidebar} className="p-1 rounded hover:bg-gray-200 text-gray-500">
                    <ChevronLeft size={18} />
                </button>
            </div>

            <div className="p-3 border-b border-gray-100">
                <select 
                    className="w-full text-sm border-gray-300 rounded p-1 outline-none font-bold text-gray-700"
                    value={currentNovelId || ''}
                    onChange={(e) => selectNovel(e.target.value)}
                >
                    {novels.length === 0 && <option value="">请创建小说</option>}
                    {novels.map(n => (
                        <option key={n.id} value={n.id}>{n.title}</option>
                    ))}
                </select>
            </div>

            {/* Content List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 relative">
                {chapters.map((chapter) => (
                    <div 
                        key={chapter.id} 
                        onClick={() => {
                            setView(ViewMode.EDITOR);
                            setSelectedChapterId(chapter.id);
                        }}
                        className={`group flex items-center justify-between px-3 py-2 text-sm rounded cursor-pointer border border-transparent transition-all relative ${
                            selectedChapterId === chapter.id ? 'bg-blue-50 border-blue-200 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                        <span className="truncate flex-1 mr-8">{chapter.title}</span>
                        
                        {/* Status / Word Count - Fades out on hover */}
                        <div className="flex items-center justify-end transition-opacity duration-200 group-hover:opacity-0">
                            <span className="text-[10px] text-gray-400">{chapter.content.length}字</span>
                        </div>

                        {/* Delete Button - Fades in on hover, Absolute Positioned */}
                        <button 
                            type="button"
                            onClick={(e) => handleDelete(e, chapter.id)}
                            className="absolute right-2 opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded transition-all z-10"
                            title="删除章节"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}
                
                <button 
                    onClick={handleAddChapter}
                    className="w-full mt-2 flex items-center justify-center gap-1 text-xs text-blue-600 border border-dashed border-blue-300 rounded p-2 hover:bg-blue-50"
                >
                    <Plus size={14} /> 新建章节
                </button>
            </div>
            
            <div className="p-2 border-t bg-gray-50 flex justify-between items-center">
                <span className="text-xs text-gray-400">共 {chapters.length} 章</span>
            </div>
        </div>
    );
};

export default Sidebar;