import api from '@/api';
import { clearSession, getSessionUser, getToken, saveSession } from '@/api/session';
import type { User } from '@/model/user';
import { create } from 'zustand';

interface AppInfo {
  user: User | null;
  isLogged: boolean;
  unread: number;
  setUser: (user: User) => void;
  refreshProfile: () => Promise<void>;
  refreshUnread: () => Promise<void>;
  logout: () => void;
}

export const useAppInfo = create<AppInfo>((set, get) => ({
  user: getSessionUser(),
  isLogged: getToken() !== null,
  unread: 0,
  setUser: (user) => {
    saveSession(user);
    const { token: _token, ...profile } = user;
    set({ user: profile as User, isLogged: getToken() !== null });
  },
  refreshProfile: async () => {
    if (!getToken()) return;
    const result = await api.get<User>('/api/user/me');
    if (result.ok) get().setUser(result.data);
    void get().refreshUnread();
  },
  refreshUnread: async () => {
    if (!getToken()) return;
    const result = await api.get<{ nao_lidas: number }>('/api/notificacoes/nao-lidas');
    if (result.ok) set({ unread: result.data.nao_lidas });
  },
  logout: () => {
    void api.post('/api/user/signout');
    clearSession();
    set({ user: null, isLogged: false, unread: 0 });
  },
}));
