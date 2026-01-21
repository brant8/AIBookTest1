import React, { useState } from 'react';
import { useNovelStore } from '../store';
import { Novel, ViewMode } from '../types';
import { Book, Plus, Trash2, Edit2, Calendar } from 'lucide-react';

const NovelList: React.FC = () => {
    const { novels, createNovel, selectNovel, deleteNovel, setView } = useNovelStore();
    const [isCreating, setIsCreating] = useState(false);
    const [newTitle, setNewTitle] = useState('');

    const handleCreate = () => {
        if (!newTitle.trim()) return;
        createNovel(newTitle);
        setNewTitle('');
        setIsCreating(false);
    };

    const handleSelect = (id: string) => {
        selectNovel(id);
        setView(ViewMode.SETTINGS);
    };

    const handleDelete = (e: React.MouseEvent, id: string, title: string) => {
        e.stopPropagation();
        if (confirm(`确定要删除小说《${title}》吗？此操作无法撤销！`)) {
            deleteNovel(id);
        }
    };

    return (
        <div className="p-8 bg-gray-50 min-h-full">
            <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Book className="text-blue-600"/> 我的书架
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {/* Create New Card */}
                <div 
                    className="aspect-[3/4] bg-white border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group"
                    onClick={() => setIsCreating(true)}
                >
                    {isCreating ? (
                        <div className="w-full h-full p-6 flex flex-col justify-center" onClick={(e) => e.stopPropagation()}>
                            <input 
                                type="text"
                                autoFocus
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                                placeholder="输入书名..."
                                className="w-full text-center border-b-2 border-blue-500 outline-none pb-2 text-lg font-bold bg-transparent mb-4"
                            />
                            <div className="flex gap-2 justify-center">
                                <button onClick={handleCreate} className="px-3 py-1 bg-blue-600 text-white rounded text-sm">创建</button>
                                <button onClick={() => setIsCreating(false)} className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm">取消</button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <Plus size={48} className="text-gray-300 group-hover:text-blue-500 mb-2"/>
                            <span className="text-gray-500 font-medium group-hover:text-blue-600">新建小说</span>
                        </>
                    )}
                </div>

                {/* Novel Cards */}
                {novels.map(novel => (
                    <div 
                        key={novel.id}
                        onClick={() => handleSelect(novel.id)}
                        className="aspect-[3/4] bg-white rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all relative overflow-hidden group cursor-pointer border border-gray-200 flex flex-col"
                    >
                        {/* Fake Cover */}
                        <div className="flex-1 bg-gradient-to-br from-blue-500 to-indigo-700 p-6 flex items-center justify-center text-center relative">
                            <h3 className="text-white font-serif font-bold text-xl drop-shadow-md line-clamp-3">
                                {novel.title}
                            </h3>
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={(e) => handleDelete(e, novel.id, novel.title)}
                                    className="p-2 bg-black/30 text-white rounded-full hover:bg-red-600"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        
                        {/* Info Footer */}
                        <div className="p-4 bg-white">
                            <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                                <Edit2 size={10} /> 题材: {novel.theme || '未设定'}
                            </p>
                            <p className="text-xs text-gray-400 flex items-center gap-1">
                                <Calendar size={10} /> 更新: {new Date(novel.updatedAt).toLocaleDateString()}
                            </p>
                            <div className="mt-3 flex justify-between items-center">
                                <span className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-600">
                                    {(novel.chapters || []).filter(c => !c.deletedAt).length} 章
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NovelList;