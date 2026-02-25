import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import i18n from '../i18n';
import { upsertMockAccount } from '../lib/mockAuthStore';

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    fullName: string;
    organizationId: string;
    role: string;
    locale: string;
    permissions: string[];
    mfaEnabled: boolean;
    provider: string;
    avatarUrl?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (tokens: { accessToken: string; refreshToken: string }, user: User) => void;
    logout: () => void;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const navigate = useNavigate();

    const logout = useCallback(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('mockUser');
        setUser(null);
        navigate('/login');
    }, [navigate]);

    const login = useCallback((tokens: { accessToken: string; refreshToken: string }, userData: User) => {
        localStorage.setItem('accessToken', tokens.accessToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
        localStorage.setItem('mockUser', JSON.stringify(userData));
        if ((tokens.accessToken === 'mock-token' || userData.id.startsWith('mock-')) && userData.email) {
            upsertMockAccount(userData);
        }
        i18n.changeLanguage(userData?.locale || 'en');
        setUser(userData);
    }, []);

    const updateUser = useCallback((userData: User) => {
        setUser(userData);
        localStorage.setItem('mockUser', JSON.stringify(userData));
        if ((localStorage.getItem('accessToken') === 'mock-token' || userData.id.startsWith('mock-')) && userData.email) {
            upsertMockAccount(userData);
        }
    }, []);

    useEffect(() => {
        const initAuth = async () => {
            const mockUser = localStorage.getItem('mockUser');
            if (mockUser) {
                try {
                    const userData = JSON.parse(mockUser);
                    setUser(userData);
                    if (userData.locale) {
                        i18n.changeLanguage(userData.locale);
                    }
                } catch (error) {
                    console.error("Auth initialization failed:", error);
                }
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
