import fs from "node:fs";
import path from "node:path";
import type { TuntunDatabase } from "./types";
import { createInitialDatabase, sweepExpiredOrders } from "./escrow-engine";
import { createInitialPrivacyState } from "./privacy-guard";
import { createSampleDiaries } from "./diary-generator";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "tuntun-db.json");

let memoryCache: TuntunDatabase | null = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function saveDatabase(db: TuntunDatabase): void {
  ensureDir();
  memoryCache = db;
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpFile, DB_FILE);
}

export function loadDatabase(): TuntunDatabase {
  if (!memoryCache) {
    ensureDir();
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(raw) as TuntunDatabase;
        // Auto-migrate v1 db files seamlessly
        if (!parsed.privacy) {
          parsed.privacy = createInitialPrivacyState(parsed.students[0]);
        }
        if (!parsed.matchSessions) {
          parsed.matchSessions = [];
        }
        if (!parsed.diaries) {
          parsed.diaries = createSampleDiaries();
        }
        parsed.version = 2;
        memoryCache = parsed;
      } catch {
        memoryCache = createInitialDatabase();
        saveDatabase(memoryCache);
      }
    } else {
      memoryCache = createInitialDatabase();
      saveDatabase(memoryCache);
    }
  }

  const swept = sweepExpiredOrders(memoryCache);
  if (swept > 0) {
    saveDatabase(memoryCache);
  }
  return memoryCache;
}

export function resetDatabase(): TuntunDatabase {
  const fresh = createInitialDatabase();
  saveDatabase(fresh);
  return fresh;
}
