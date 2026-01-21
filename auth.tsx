import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from './types';

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
  register: (username: string, password: string, email: string) => { success: boolean; message: string };
  resetPassword: (email: string, newPassword: string, code: string) => { success: boolean; message: string };
  sendRecoveryCode: (email: string) => { success: boolean; message: string };
  checkAdminExists: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    // Load Users
    const storedUsers = localStorage.getItem('ai_novelist_users');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    }

    // Check Session (Remember Me)
    const session = localStorage.getItem('ai_novelist_session');
    if (session) {
      setUser(JSON.parse(session));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ai_novelist_users', JSON.stringify(users));
  }, [users]);

  const login = (username: string, password: string): boolean => {
    const found = users.find(u => u.username === username && u.passwordHash === password);
    if (found) {
      setUser(found);
      localStorage.setItem('ai_novelist_session', JSON.stringify(found));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ai_novelist_session');
  };

  const register = (username: string, password: string, email: string) => {
    if (users.find(u => u.username === username)) return { success: false, message: '用户名已存在' };
    
    // First user MUST be admin if admin doesn't exist, but we enforce specific admin setup flow usually.
    // Here we strictly follow: "Admin account admin reserved".
    if (username.toLowerCase() === 'admin') {
         return { success: false, message: 'Admin 账户请通过初始化流程设置' };
    }

    const newUser: User = { username, passwordHash: password, email, isAdmin: false };
    setUsers(prev => [...prev, newUser]);
    return { success: true, message: '注册成功' };
  };

  // Special function for admin setup
  const setupAdmin = (password: string, email: string) => {
      const admin: User = { username: 'admin', passwordHash: password, email, isAdmin: true };
      setUsers(prev => [...prev, admin]);
      setUser(admin);
      localStorage.setItem('ai_novelist_session', JSON.stringify(admin));
  };

  const sendRecoveryCode = (email: string) => {
    const user = users.find(u => u.email === email);
    if (!user) return { success: false, message: '该邮箱未注册' };
    
    // Simulate email
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    console.log(`[Mock Email] Sending code ${code} to ${email}`);
    alert(`[模拟邮件] 验证码已发送至 ${email}: ${code}`);
    
    // In a real app, this would be stored securely on backend. 
    // Here we update local state temporarily.
    setUsers(users.map(u => u.email === email ? { ...u, recoveryCode: code } : u));
    return { success: true, message: '验证码已发送' };
  };

  const resetPassword = (email: string, newPassword: string, code: string) => {
    const user = users.find(u => u.email === email);
    if (!user) return { success: false, message: '用户不存在' };
    if (user.recoveryCode !== code) return { success: false, message: '验证码错误' };

    setUsers(users.map(u => u.email === email ? { ...u, passwordHash: newPassword, recoveryCode: undefined } : u));
    return { success: true, message: '密码重置成功，请登录' };
  };

  const checkAdminExists = () => {
      return users.some(u => u.username === 'admin');
  };

  return (
    <AuthContext.Provider value={{ user, users, login, logout, register, resetPassword, sendRecoveryCode, checkAdminExists, setupAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};
