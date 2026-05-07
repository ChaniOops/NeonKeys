import { getDb } from './db';
import type { Recording } from '../recording/types';

async function save(recording: Recording): Promise<void> {
  const db = await getDb();
  await db.put('recordings', recording);
}

async function list(): Promise<Recording[]> {
  const db = await getDb();
  const all = await db.getAll('recordings');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

async function get(id: string): Promise<Recording | undefined> {
  const db = await getDb();
  return db.get('recordings', id);
}

async function rename(id: string, newName: string): Promise<void> {
  const db = await getDb();
  const existing = await db.get('recordings', id);
  if (!existing) return;
  await db.put('recordings', { ...existing, name: newName });
}

async function remove(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('recordings', id);
}

export const recordingsRepo = { save, list, get, rename, remove };
