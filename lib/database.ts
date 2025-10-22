import type { SQLiteDatabase } from 'expo-sqlite';

// Di chuyển Interface ra đây để có thể import ở nhiều nơi
export interface ItemEntity {
  id: number;
  done: boolean;
  value: string;
}

// Thêm 'export' vào trước mỗi hàm
export async function addItemAsync(db: SQLiteDatabase, text: string): Promise<void> {
  if (text.trim() !== '') {
    await db.runAsync(
      'INSERT INTO items (done, value) VALUES (?, ?);',
      0, // false
      text
    );
  }
}

export async function updateItemDoneStatusAsync(
  db: SQLiteDatabase,
  id: number,
  doneStatus: boolean
): Promise<void> {
  await db.runAsync('UPDATE items SET done = ? WHERE id = ?;', doneStatus ? 1 : 0, id);
}

export async function deleteItemAsync(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM items WHERE id = ?;', id);
}

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const DATABASE_VERSION = 1;
  const result = await db.getFirstAsync<{ user_version: number; }>('PRAGMA user_version');
  let currentDbVersion = result?.user_version ?? 0;

  if (currentDbVersion >= DATABASE_VERSION) {
    return;
  }
  if (currentDbVersion === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';
      CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY NOT NULL, done INTEGER, value TEXT);
    `);
    currentDbVersion = 1;
  }
  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}