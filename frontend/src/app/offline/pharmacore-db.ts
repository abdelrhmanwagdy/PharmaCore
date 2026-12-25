import Dexie, { Table } from 'dexie';

/**
 * A change made while offline (for example a POS sale), waiting to be sent
 * to POST /api/sync. `id` is the client-generated UUID that makes the sync
 * idempotent on the server.
 */
export interface OutboxEntry {
  id: string;
  type: string;
  payload: unknown;
  createdAt: string;
}

/** Local IndexedDB database used for offline work. Tables are added per feature. */
export class PharmaCoreDb extends Dexie {
  outbox!: Table<OutboxEntry, string>;

  constructor() {
    super('pharmacore');
    this.version(1).stores({
      outbox: 'id, type, createdAt',
    });
  }
}

export const db = new PharmaCoreDb();
