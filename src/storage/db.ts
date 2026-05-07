import { openDB, type IDBPDatabase } from 'idb';

export interface NeonKeysSchema {
  recordings: {
    key: string;
    value: import('../recording/types').Recording;
    indexes: { byCreatedAt: number };
  };
}

const DB_NAME = 'neonkeys';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<NeonKeysSchema>> | null = null;

export function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<NeonKeysSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('recordings', { keyPath: 'id' });
        store.createIndex('byCreatedAt', 'createdAt');
      },
    });
  }
  return dbPromise;
}
