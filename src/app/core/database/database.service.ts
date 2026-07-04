import { Injectable } from '@angular/core';
import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
} from '@capacitor-community/sqlite';
import { Capacitor } from '@capacitor/core';
import { DB_NAME, DB_TABLES, DB_VERSION } from './database.tokens';

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private sqliteConnection = new SQLiteConnection(CapacitorSQLite);
  private db!: SQLiteDBConnection;
  private initPromise: Promise<void> | null = null;

  async getConnection(): Promise<SQLiteDBConnection> {
    if (!this.initPromise) {
      if (!document.querySelector('jeep-sqlite')) {
        const jeepSqliteEl = document.createElement('jeep-sqlite');
        document.body.appendChild(jeepSqliteEl);
      }

      await customElements.whenDefined('jeep-sqlite');

      this.initPromise = this.init();
    }

    await this.initPromise;
    return this.db;
  }

  private async init(): Promise<void> {
    if (Capacitor.getPlatform() === 'web')
      await this.sqliteConnection.initWebStore();

    const isConnConsistent =
      await this.sqliteConnection.checkConnectionsConsistency();
    const isConn = (await this.sqliteConnection.isConnection(DB_NAME, false))
      .result;

    if (isConnConsistent.result && isConn) {
      this.db = await this.sqliteConnection.retrieveConnection(DB_NAME, false);
    } else {
      this.db = await this.sqliteConnection.createConnection(
        DB_NAME,
        false,
        'no-encryption',
        DB_VERSION,
        false,
      );
    }

    await this.db.open();
    await this.runMigrations();
  }

  private async runMigrations(): Promise<void> {
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS ${DB_TABLES.TASKS} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        due_date TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NULL,
        created_by TEXT,
        deleted INTEGER NOT NULL DEFAULT 0
      );
    `);
  }

  async closeConnection(): Promise<void> {
    if (this.db) {
      await this.sqliteConnection.closeConnection(DB_NAME, false);
      this.initPromise = null;
    }
  }
}
