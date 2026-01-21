import React, { useState } from 'react';
import { useNovelStore } from '../store';
import { Key, X, Bot, Settings2 } from 'lucide-react';
import { ViewMode, AIProvider } from '../types';

const ApiKeyModal: React.FC = () => {
    const { aiConfig, updateAIConfig, activeView, setView } = useNovelStore();
    
    const [config, setConfig] = useState(aiConfig);

    if (activeView !== ViewMode.API_KEY) return null;

    const handleSave = () => {
        updateAIConfig(config);
        setView(ViewMode.SETTINGS);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Settings2 className="text-blue-600" />
                        AI 核心配置
                    </h2>
                    <button onClick={() => setView(ViewMode.SETTINGS)} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Provider Selection */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            API 提供商
                        </label>
                        <select 
                            value={config.provider}
                            onChange={(e) => setConfig({...config, provider: e.target.value as AIProvider})}
                            className="w-full border border-gray-300 rounded-md p-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="gemini">Google Gemini</option>
                            <option value="openai_compatible">OpenAI Compatible (DeepSeek/OpenRouter/NVIDIA)</option>
                        </select>
                    </div>

                    {/* API Key */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            API Key
                        </label>
                        <input
                            type="password"
                            value={config.apiKey}
                            onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                            placeholder="sk-..."
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    {/* Base URL (For OpenAI Compatible) */}
                    {config.provider === 'openai_compatible' && (
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Base URL
                            </label>
                            <input
                                type="text"
                                value={config.baseUrl}
                                onChange={(e) => setConfig({...config, baseUrl: e.target.value})}
                                placeholder="https://api.deepseek.com/v1"
                                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                例如: https://openrouter.ai/api/v1 或 https://integrate.api.nvidia.com/v1
                            </p>
                        </div>
                    )}

                    {/* Model Selection */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-bold text-gray-700">模型选择</label>
                            <label className="flex items-center gap-2 text-xs text-blue-600 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={config.isCustomModel}
                                    onChange={(e) => setConfig({...config, isCustomModel: e.target.checked})}
                                />
                                手动输入模型ID
                            </label>
                        </div>
                        
                        {config.isCustomModel ? (
                            <input
                                type="text"
                                value={config.model}
                                onChange={(e) => setConfig({...config, model: e.target.value})}
                                placeholder="例如: deepseek-chat, gpt-4"
                                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        ) : (
                            <select 
                                value={config.model}
                                onChange={(e) => setConfig({...config, model: e.target.value})}
                                className="w-full border border-gray-300 rounded-md p-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                {config.provider === 'gemini' ? (
                                    <>
                                        <option value="gemini-3-flash-preview">Gemini 3 Flash (Fast)</option>
                                        <option value="gemini-3-pro-preview">Gemini 3 Pro (Intelligent)</option>
                                        <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="deepseek-chat">DeepSeek V3</option>
                                        <option value="deepseek-reasoner">DeepSeek R1</option>
                                        <option value="meta-llama/llama-3.1-70b-instruct">Llama 3.1 70B</option>
                                        <option value="anthropic/claude-3-sonnet">Claude 3 Sonnet</option>
                                    </>
                                )}
                            </select>
                        )}
                    </div>

                    {/* Persona */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                            <Bot size={16} className="text-purple-600"/>
                            AI 角色设定 (System Instruction)
                        </label>
                        <textarea
                            value={config.systemInstruction}
                            onChange={(e) => setConfig({...config, systemInstruction: e.target.value})}
                            className="w-full border border-gray-300 rounded-md p-2 h-24 text-sm focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                            placeholder="定义AI的写作风格..."
                        />
                    </div>

                    <div className="flex justify-end gap-2 mt-6">
                        <button 
                            onClick={() => setView(ViewMode.SETTINGS)}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                        >
                            取消
                        </button>
                        <button 
                            onClick={handleSave}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            保存配置
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApiKeyModal;