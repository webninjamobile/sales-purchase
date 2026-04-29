import { createSeedDatabase } from '../data/seedData';
import type { Database, User } from '../types';

export const KEYS = {
  DB: 'sales_purchase_db',
  AUTH: 'sales_purchase_auth',
  SEEDED: 'sales_purchase_seeded',
};

export const storage = {
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) as T : null;
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key: string) {
    localStorage.removeItem(key);
  },
};

export function getDatabase(): Database {
  const existing = storage.get<Database>(KEYS.DB);
  if (existing) return existing;
  const seed = createSeedDatabase();
  storage.set(KEYS.DB, seed);
  storage.set(KEYS.SEEDED, true);
  return seed;
}

export function saveDatabase(db: Database) {
  storage.set(KEYS.DB, db);
}

export function initializeDatabase(force = false) {
  if (!force && storage.get<boolean>(KEYS.SEEDED)) {
    return getDatabase();
  }
  const seed = createSeedDatabase();
  saveDatabase(seed);
  storage.set(KEYS.SEEDED, true);
  return seed;
}

export function getSessionUser() {
  return storage.get<User>(KEYS.AUTH);
}
