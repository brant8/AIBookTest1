import React, { useState } from 'react';
import { useAuth } from '../auth';
import { BookOpen, User, Lock, Mail, ShieldAlert } from 'lucide-react';

const Login: React.FC = () => {
    const { login, register, sendRecoveryCode, resetPassword, checkAdminExists, setupAdmin } = useAuth();
    const [mode, setMode] = useState<'login' | 'register' | 'recover' | 'admin_setup'>(
        checkAdminExists() ? 'login' : 'admin_setup'
    );

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (mode === 'login') {
            if (!login(username, password)) {
                setError('用户名或密码错误');
            }
        } else if (mode === 'register') {
            const res = register(username, password, email);
            if (res.success) {
                setSuccess(res.message);
                setMode('login');
            } else {
                setError(res.message);
            }
        } else if (mode === 'admin_setup') {
            setupAdmin(password, email);
        } else if (mode === 'recover') {
            if (code) {
                const res = resetPassword(email, password, code);
                if (res.success) {
                    setSuccess(res.message);
                    setMode('login');
                } else {
                    setError(res.message);
                }
            } else {
                const res = sendRecoveryCode(email);
                if (res.success) setSuccess('请输入验证码并设置新密码');
                else setError(res.message);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
                <div className="flex justify-center mb-6">
                    <div className="bg-blue-100 p-4 rounded-full">
                        <BookOpen size={48} className="text-blue-600" />
                    </div>
                </div>
                
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
                    {mode === 'login' && '欢迎回来'}
                    {mode === 'register' && '创建新账户'}
                    {mode === 'recover' && '找回密码'}
                    {mode === 'admin_setup' && '系统初始化'}
                </h2>
                
                <p className="text-center text-gray-500 mb-6 text-sm">
                    {mode === 'admin_setup' ? '请设置管理员(admin)账户与安全邮箱' : 'AI灵感小说家 - 智能创作助手'}
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode !== 'recover' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
                            <div className="relative">
                                <User size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input 
                                    type="text" 
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    disabled={mode === 'admin_setup'}
                                    placeholder={mode === 'admin_setup' ? 'admin' : '请输入用户名'}
                                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                        </div>
                    )}

                    {(mode === 'register' || mode === 'admin_setup' || mode === 'recover') && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                            <div className="relative">
                                <Mail size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input 
                                    type="email" 
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {mode === 'recover' ? '新密码' : '密码'}
                        </label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
                            <input 
                                type="password" 
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="********"
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>

                    {mode === 'recover' && success && (
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">验证码</label>
                             <div className="relative">
                                <ShieldAlert size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input 
                                    type="text" 
                                    value={code}
                                    onChange={e => setCode(e.target.value)}
                                    placeholder="输入邮件验证码"
                                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                             </div>
                        </div>
                    )}

                    {error && <div className="text-red-500 text-sm text-center">{error}</div>}
                    {success && <div className="text-green-500 text-sm text-center">{success}</div>}

                    <button 
                        type="submit" 
                        className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors"
                    >
                        {mode === 'login' && '登录'}
                        {mode === 'register' && '注册'}
                        {mode === 'admin_setup' && '初始化系统'}
                        {mode === 'recover' && (code ? '重置密码' : '发送验证码')}
                    </button>
                </form>

                {mode !== 'admin_setup' && (
                    <div className="mt-6 flex justify-between text-sm text-gray-500">
                        {mode === 'login' ? (
                            <>
                                <button onClick={() => setMode('register')} className="hover:text-blue-600">注册账户</button>
                                <button onClick={() => setMode('recover')} className="hover:text-blue-600">忘记密码?</button>
                            </>
                        ) : (
                            <button onClick={() => setMode('login')} className="w-full text-center hover:text-blue-600">返回登录</button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Login;