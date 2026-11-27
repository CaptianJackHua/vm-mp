import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { seedData } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
const dbFile = path.join(dataDir, 'db.json');

let data = null;

function persist() {
  if (!data) return;
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf8');
}

export function loadDb() {
  if (data) return data;
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (fs.existsSync(dbFile)) {
    try {
      data = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    } catch {
      data = seedData();
      persist();
    }
  } else {
    data = seedData();
    persist();
  }
  return data;
}

export function db() {
  return data || loadDb();
}

export { persist };

export function save() {
  persist();
}

export function resetDb() {
  data = seedData();
  persist();
  return data;
}

export function nextSeq(prefix = 'seq') {
  const d = db();
  d.seq = (d.seq || 1000) + 1;
  return `${prefix}${d.seq}`;
}
