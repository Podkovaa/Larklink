import { randomUUID } from 'node:crypto';
import { constants, copyFileSync, linkSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { backup, DatabaseSync } from 'node:sqlite';
import { DAY, openOps, OpsError } from './ops.mjs';

const backupId = /^BK-[a-f0-9-]{36}$/;

export function openRetention(database, directory, clock = Date.now) {
  const root = resolve(directory);
  if (!statSync(database).isFile()) throw new OpsError('The technical store must be a SQLite file');
  const ops = openOps(database, clock);
  let identity;
  try {
    identity = ops.identity();
  } finally {
    ops.close();
  }
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const ledger = new DatabaseSync(join(root, 'retention.sqlite'));
  try {
    ledger.exec(`
      PRAGMA busy_timeout=5000;
      PRAGMA synchronous=FULL;
      CREATE TABLE IF NOT EXISTS deletions (
        request_id TEXT PRIMARY KEY, purged_at TEXT NOT NULL, actor TEXT NOT NULL,
        early_approval TEXT, technical_scope TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS backups (
        id TEXT PRIMARY KEY, created_at TEXT NOT NULL, expires_at TEXT NOT NULL,
        state TEXT NOT NULL CHECK (state IN ('writing','ready','expired'))
      ) STRICT;
      CREATE TABLE IF NOT EXISTS binding (singleton INTEGER PRIMARY KEY CHECK(singleton=1), store_id TEXT NOT NULL) STRICT;
    `);
    ledger.prepare('INSERT OR IGNORE INTO binding VALUES (1,?)').run(identity);
    if (ledger.prepare('SELECT store_id FROM binding WHERE singleton=1').get().store_id !== identity) {
      throw new OpsError('The retention ledger belongs to a different technical store');
    }
  } catch (error) {
    ledger.close();
    throw error;
  }
  const at = () => new Date(clock()).toISOString();
  const file = id => join(root, id + '.sqlite');
  const deleted = () => ledger.prepare('SELECT request_id FROM deletions ORDER BY purged_at').all().map(row => row.request_id);

  function purge(id, actor, approval = null) {
    const ops = openOps(database, clock);
    try {
      const counts = ops.purgeRecord(id, actor, at(), receipt => {
        ledger.prepare(`INSERT OR IGNORE INTO deletions(request_id,purged_at,actor,early_approval,technical_scope)
          VALUES (?,?,?,?,?)`).run(id, receipt.at, actor, approval, JSON.stringify({
          intake: true, reportsAndExports: receipt.counts.reports, runsAndIdempotency: receipt.counts.runs,
          accessAndHistory: true,
        }));
      }, approval);
      ops.scrub();
      return counts;
    } finally {
      ops.close();
    }
  }

  return {
    close: () => ledger.close(),
    purge,
    async createBackup() {
      const id = 'BK-' + randomUUID();
      const createdAt = at();
      // A copy made before deletion expires no later than 30 days after the purge.
      const expiresAt = new Date(Date.parse(createdAt) + 30 * DAY).toISOString();
      ledger.prepare("INSERT INTO backups VALUES (?,?,?,'writing')").run(id, createdAt, expiresAt);
      let source;
      try {
        source = new DatabaseSync(database, { open: true, readOnly: true });
        await backup(source, file(id));
        const update = ledger.prepare("UPDATE backups SET state='ready' WHERE id=? AND state='writing'").run(id);
        if (update.changes !== 1) throw new OpsError('The backup expired during creation');
        return { id, createdAt, expiresAt };
      } catch (error) {
        rmSync(file(id), { force: true });
        ledger.prepare('DELETE FROM backups WHERE id=?').run(id);
        throw error;
      } finally {
        source?.close();
      }
    },
    restore(id, target) {
      if (!backupId.test(id)) throw new OpsError('Invalid backup ID', 400);
      target = resolve(target);
      const token = randomUUID();
      const temporary = join(root, 'restore-' + token + '.tmp');
      const sanitized = target + '.' + token + '.tmp';
      ledger.exec('BEGIN IMMEDIATE');
      try {
        const row = ledger.prepare("SELECT * FROM backups WHERE id=? AND state='ready'").get(id);
        if (!row || row.expires_at <= at()) throw new OpsError('The backup is missing or has expired');
        copyFileSync(file(id), temporary, constants.COPYFILE_EXCL);
        const ops = openOps(temporary, clock);
        const ids = deleted();
        let revokedStagingKeys;
        try {
          if (ops.identity() !== identity) throw new OpsError('The backup belongs to a different technical store');
          ops.applyDeleted(ids);
          revokedStagingKeys = ops.revokeRestoredStagingKeys();
          ops.scrub();
        } finally {
          ops.close();
        }
        // Publish only after the restored DB has been sanitized. Refuse to overwrite an existing DB.
        copyFileSync(temporary, sanitized, constants.COPYFILE_EXCL);
        linkSync(sanitized, target);
        ledger.exec('COMMIT');
        return { backupId: id, appliedDeletionCount: ids.length, revokedStagingKeys };
      } catch (error) {
        ledger.exec('ROLLBACK');
        throw error;
      } finally {
        for (const suffix of ['', '-wal', '-shm']) rmSync(temporary + suffix, { force: true });
        rmSync(sanitized, { force: true });
      }
    },
    maintain(actor) {
      const time = at();
      const ops = openOps(database, clock);
      let due;
      try {
        ops.applyDeleted(deleted());
        ops.scrub();
        due = ops.due(time);
      } finally {
        ops.close();
      }
      for (const id of due) purge(id, actor);
      ledger.exec('BEGIN IMMEDIATE');
      try {
        const expired = ledger.prepare("SELECT id FROM backups WHERE expires_at<=? AND state<>'expired'").all(time);
        for (const { id } of expired) {
          rmSync(file(id), { force: true });
          ledger.prepare("UPDATE backups SET state='expired' WHERE id=?").run(id);
        }
        for (const name of readdirSync(root).filter(name => /^restore-[a-f0-9-]{36}\.tmp(?:-wal|-shm)?$/.test(name))) {
          rmSync(join(root, name), { force: true });
        }
        ledger.exec('COMMIT');
        return { purged: due, expiredBackups: expired.map(row => row.id) };
      } catch (error) {
        ledger.exec('ROLLBACK');
        throw error;
      }
    },
    deletionLog: () => ledger.prepare('SELECT * FROM deletions ORDER BY purged_at').all(),
  };
}
