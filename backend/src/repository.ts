import crypto from 'node:crypto';
import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import type { AppConfig } from './config.js';
import { ApiError } from './errors.js';
import type { HazardCreate, SessionCreate } from './schemas.js';

export interface UserDataRepository {
  createSession(uid: string, input: SessionCreate): Promise<unknown>;
  listSessions(uid: string, limit: number): Promise<unknown[]>;
  deleteSession(uid: string, id: string): Promise<void>;
  createHazard(uid: string, input: HazardCreate): Promise<unknown>;
  listHazards(uid: string, limit: number): Promise<unknown[]>;
  deleteHazard(uid: string, id: string): Promise<void>;
  deleteAll(uid: string): Promise<void>;
}

function collectionPath(uid: string, name: 'sessions' | 'hazardReports') { return `users/${uid}/${name}`; }

function serialize(id: string, data: Record<string, unknown>) {
  const result: Record<string, unknown> = { id, ...data };
  for (const key of ['createdAt', 'expiresAt']) {
    if (result[key] instanceof Timestamp) result[key] = (result[key] as Timestamp).toDate().toISOString();
  }
  return result;
}

export class FirestoreUserDataRepository implements UserDataRepository {
  constructor(private readonly db: Firestore, private readonly config: AppConfig) {}

  private async create(uid: string, name: 'sessions' | 'hazardReports', input: object, retentionDays: number) {
    const id = crypto.randomUUID();
    const now = Timestamp.now();
    const data = { ...input, createdAt: now, expiresAt: Timestamp.fromMillis(now.toMillis() + retentionDays * 86_400_000) };
    await this.db.doc(`${collectionPath(uid, name)}/${id}`).create(data);
    return serialize(id, data);
  }

  private async list(uid: string, name: 'sessions' | 'hazardReports', limit: number) {
    const snapshot = await this.db.collection(collectionPath(uid, name)).orderBy('createdAt', 'desc').limit(limit * 2).get();
    const now = Date.now();
    return snapshot.docs
      .filter(doc => !(doc.data().expiresAt instanceof Timestamp) || doc.data().expiresAt.toMillis() > now)
      .slice(0, limit)
      .map(doc => serialize(doc.id, doc.data()));
  }

  private async remove(uid: string, name: 'sessions' | 'hazardReports', id: string) {
    const reference = this.db.doc(`${collectionPath(uid, name)}/${id}`);
    if (!(await reference.get()).exists) throw new ApiError(404, 'RESOURCE_NOT_FOUND', 'Resource was not found');
    await reference.delete();
  }

  createSession(uid: string, input: SessionCreate) { return this.create(uid, 'sessions', input, this.config.sessionRetentionDays); }
  listSessions(uid: string, limit: number) { return this.list(uid, 'sessions', limit); }
  deleteSession(uid: string, id: string) { return this.remove(uid, 'sessions', id); }
  createHazard(uid: string, input: HazardCreate) { return this.create(uid, 'hazardReports', input, this.config.hazardRetentionDays); }
  listHazards(uid: string, limit: number) { return this.list(uid, 'hazardReports', limit); }
  deleteHazard(uid: string, id: string) { return this.remove(uid, 'hazardReports', id); }
  deleteAll(uid: string) { return this.db.recursiveDelete(this.db.doc(`users/${uid}`)); }
}

export function requireRepository(repository: UserDataRepository | null): UserDataRepository {
  if (!repository) throw new ApiError(503, 'DATA_STORE_UNAVAILABLE', 'The user data store is unavailable');
  return repository;
}
