import { initializeDatabase } from '../shared/utils/storage';

export function initializeData(force = false) {
  initializeDatabase(force);
}
