import { create } from 'zustand';
import { getDatabase, KEYS, storage } from '../../shared/utils/storage';
import type { User } from '../../shared/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  init: () => void;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  init: () => {
    const saved = storage.get<User>(KEYS.AUTH);
    if (saved) {
      set({ user: saved, isAuthenticated: true });
    }
  },

  login: (email, password) => {
    const db = getDatabase();
    const user = db.users.find((candidate) => (
      candidate.email === email
      && candidate.password === password
      && candidate.status === 'active'
    ));

    if (!user) return false;

    const updated = { ...user, lastLogin: new Date().toISOString() };
    db.users = db.users.map((candidate) => candidate.id === updated.id ? updated : candidate);
    storage.set(KEYS.DB, db);
    storage.set(KEYS.AUTH, updated);
    set({ user: updated, isAuthenticated: true });
    return true;
  },

  logout: () => {
    storage.remove(KEYS.AUTH);
    set({ user: null, isAuthenticated: false });
  },
}));
