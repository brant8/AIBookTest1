import React, { useState, useEffect } from 'react';
import { Novel } from '../types';
import { useNovelStore } from '../store';
import { Bot, Save, Send, Sparkles, RefreshCw, Wand2, Loader2, Edit3, AlertCircle, Type } from 'lucide-react';
import { generateContent } from './SettingsPanel'; 

interface ChapterEditorProps {
    novel: Novel;
}

interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    isError?: boolean;
}

const ChapterEditor: React.FC<ChapterEditorProps> = ({ novel }) => {
    const { aiConfig, updateChapter, activeView } = useNovelStore();
    
    // Chapters are now permanently deleted, so no filter needed
    const currentChapter = novel.chapters.length > 0 ? novel.chapters[novel.chapters.length - 1] : null;
    
    const [content, setContent] = useState("");
    const [title, setTitle] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'model', text: '你好！我是你的写作助手。这一章我们准备写什么？' }
    ]);
    const [input, setInput] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    
    // Generation Settings
    const [keywords, setKeywords] = useState("冲突, 突破, 意外发现");
    const [isEditingKeywords, setIsEditingKeywords] = useState(false);
    const [wordCount, setWordCount] = useState(1000);

    useEffect(() => {
        if (currentChapter) {
            setContent(currentChapter.content);
            setTitle(currentChapter.title);
        } else {
            setContent("");
            setTitle("");
        }
    }, [currentChapter?.id]);

    const handleSave = () => {
        if (currentChapter) {
            updateChapter(novel.id, currentChapter.id, { title, content });
        }
    };

    const callAI = async (prompt: string, isChat = false) => {
        if (!aiConfig.apiKey) {
            const msg = "请先在右上角配置 API Key。";
            if (isChat) setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'model', text: msg, isError: true }]);
            else alert(msg);
            return null;
        }

        setIsGenerating(true);
        try {
            // Construct Context
            const context = `
            小说名：${novel.title}
            题材：${novel.theme}
            背景：${novel.background}
            角色：${novel.characters.map(c => `${c.name}(${c.role})`).join(', ')}
            当前章节：${title}
            前文概要：${novel.storylines.map(s => s.content).join('; ')}
            `;

            const fullPrompt = `
            【上下文信息】
            ${context}
            
            【用户指令】
            ${prompt}`;

            const text = await generateContent(aiConfig, fullPrompt);
            return text;
        } catch (error: any) {
            console.error(error);
            const uiMsg = "AI 请求出错，请检查配置或网络。";
            if (isChat) {
                setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'model', text: uiMsg, isError: true }]);
            }
            return null;
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSendMessage = async () => {
        if (!input.trim()) return;
        const userMsg = { id: crypto.randomUUID(), role: 'user' as const, text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput("");

        const result = await callAI(input, true);
        if (result) {
            setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'model', text: result }]);
        }
    };

    const handleOneClickGenerate = async () => {
        const prompt = `请根据以下关键词，为当前章节"${title}"续写一段内容。
        关键词：${keywords}
        目标字数：约 ${wordCount} 字。
        要求：情节紧凑，描写生动，符合小说背景。直接返回正文内容，不要有多余的寒暄。`;
        
        const result = await callAI(prompt);
        if (result) {
            setContent(prev => prev + "\n" + result);
        }
    };

    if (!currentChapter) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4">
                <div className="bg-gray-100 p-6 rounded-full">
                    <Edit3 size={48} className="text-gray-300"/>
                </div>
                <p>暂无可用章节</p>
                <p className="text-sm">请在左侧目录点击 "新建章节"</p>
            </div>
        );
    }

    return (
        <div className="flex h-full bg-gray-50">
            {/* Writing Area */}
            <div className="flex-1 flex flex-col h-full border-r border-gray-200 bg-white">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white shadow-sm z-10">
                    <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="text-xl font-bold text-gray-800 outline-none placeholder-gray-300 w-full" 
                        placeholder="输入章节标题..."
                    />
                    <div className="flex gap-2 flex-shrink-0">
                        <div className="flex items-center gap-1 border rounded px-2 bg-gray-50 text-xs">
                             <Type size={12} className="text-gray-400"/>
                             <input 
                                type="number" 
                                value={wordCount}
                                onChange={(e) => setWordCount(Number(e.target.value))}
                                className="w-12 bg-transparent outline-none text-center"
                                title="目标生成字数"
                             />
                             <span className="text-gray-400">字</span>
                        </div>
                        <button 
                            onClick={handleOneClickGenerate}
                            disabled={isGenerating}
                            className="flex items-center gap-1 text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isGenerating ? <Loader2 className="animate-spin" size={16}/> : <Sparkles size={16} />}
                            <span>{isGenerating ? '生成中...' : '一键续写'}</span>
                        </button>
                        <button 
                            onClick={handleSave}
                            className="flex items-center gap-1 text-gray-500 hover:text-green-600 text-sm px-3 py-1.5 rounded hover:bg-gray-50 transition-colors"
                        >
                            <Save size={16} />
                            <span className="hidden sm:inline">保存</span>
                        </button>
                    </div>
                </div>
                <div className="flex-1 relative">
                    <textarea 
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full h-full p-8 resize-none outline-none text-lg leading-relaxed text-gray-700 font-serif"
                        placeholder="开始你的创作..."
                    ></textarea>
                    {isGenerating && (
                        <div className="absolute bottom-4 right-4 bg-white/90 shadow-lg border rounded-full px-4 py-2 flex items-center gap-2 text-sm text-blue-600 animate-pulse">
                            <Loader2 className="animate-spin" size={16}/>
                            AI正在创作中...
                        </div>
                    )}
                </div>
                <div className="p-2 border-t text-xs text-gray-400 flex justify-between px-4">
                    <span>字数: {content.length}</span>
                    <span>状态: 正常</span>
                    <span className="text-gray-300">Model: {aiConfig.model}</span>
                </div>
            </div>

            {/* AI Assistant Sidebar */}
            <div className="w-80 flex flex-col bg-gray-50 border-l border-gray-200">
                <div className="p-4 bg-white border-b border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-gray-700 flex items-center gap-1">
                            <Wand2 size={14} className="text-purple-500"/> 生成控制
                        </span>
                        <button onClick={() => setKeywords("冲突, 危机, 逆转")} className="text-xs text-gray-400 hover:text-blue-500"><RefreshCw size={12}/></button>
                    </div>
                    
                    <div className="relative group mb-2">
                        {isEditingKeywords ? (
                            <textarea value={keywords} onChange={(e) => setKeywords(e.target.value)} onBlur={() => setIsEditingKeywords(false)} autoFocus className="w-full text-xs p-2 border border-blue-300 rounded bg-blue-50 outline-none resize-none" rows={2}/>
                        ) : (
                            <div onClick={() => setIsEditingKeywords(true)} className="w-full text-xs p-2 border border-gray-200 rounded bg-gray-50 text-gray-600 cursor-pointer hover:border-blue-300 hover:bg-white transition-all min-h-[40px]">
                                <span className="text-gray-400 mr-1">关键词:</span>{keywords}<Edit3 size={10} className="absolute right-2 top-2 opacity-0 group-hover:opacity-50"/>
                            </div>
                        )}
                    </div>

                    <button onClick={handleOneClickGenerate} disabled={isGenerating} className="w-full mt-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-bold py-2 rounded shadow-sm hover:shadow hover:opacity-90 transition-all flex justify-center items-center gap-2 disabled:opacity-50">
                        {isGenerating ? <Loader2 className="animate-spin" size={14}/> : <Sparkles size={14}/>}
                        {isGenerating ? '生成中...' : '根据关键词生成'}
                    </button>
                </div>

                <div className="p-3 border-b bg-gray-100 font-bold text-gray-600 text-xs flex items-center gap-2 uppercase tracking-wider">
                    <Bot size={14} /> 写作助手对话
                </div>
                
                <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-gray-200' : (msg.isError ? 'bg-red-100' : 'bg-blue-100')}`}>
                                {msg.role === 'user' ? <span className="text-xs font-bold">我</span> : (msg.isError ? <AlertCircle size={16} className="text-red-600"/> : <Bot size={16} className="text-blue-600"/>)}
                            </div>
                            <div className={`p-3 rounded-lg shadow-sm text-sm max-w-[85%] ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : (msg.isError ? 'bg-red-50 text-red-700 border border-red-200 rounded-tl-none' : 'bg-white text-gray-700 rounded-tl-none')}`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-3 bg-white border-t">
                    <div className="relative">
                        <textarea 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }}}
                            className="w-full border rounded-lg pl-3 pr-10 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none resize-none"
                            rows={2} placeholder="输入指令给AI..." disabled={isGenerating}
                        ></textarea>
                        <button onClick={handleSendMessage} disabled={isGenerating || !input.trim()} className="absolute right-2 bottom-2 text-blue-600 hover:text-blue-700 disabled:opacity-50">
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChapterEditor;