#!/usr/bin/env node
// Exportación lógica de las tablas de PIRAGU AI 360 a JSON (backup manual).
// Uso: node scripts/backup-supabase.mjs [--out backups]
// Lee NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY)
// de .env.local / entorno. No imprime claves. Salida en backups/ (ignorada por git).
import fs from "node:fs";
import path from "node:path";

function loadEnv() {
  const env = { ...process.env };
  const file = ".env.local";
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return env;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY (.env.local)");
  process.exit(1);
}

const outArgIdx = process.argv.indexOf("--out");
const outDir = outArgIdx > 0 ? process.argv[outArgIdx + 1] : "backups";
fs.mkdirSync(outDir, { recursive: true });

const TABLES = [
  "directory_entities",
  "gallery_items",
  "hazard_zones",
  "gps_beacons",
  "tourism_operators",
  "tourism_offers",
  "tourism_bookings",
  "water_checkins",
  "safety_sos_events",
  "safety_overrides",
  "directory_suggestions",
];

const dump = { generatedAt: new Date().toISOString(), project: url, tables: {} };
for (const table of TABLES) {
  const res = await fetch(`${url}/rest/v1/${table}?select=*&limit=10000`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) {
    console.error(`ERROR ${table}: HTTP ${res.status}`);
    process.exitCode = 1;
    continue;
  }
  const rows = await res.json();
  dump.tables[table] = rows;
  console.log(`${table}: ${rows.length} filas`);
}

const file = path.join(outDir, `supabase-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(file, JSON.stringify(dump, null, 2), "utf8");
console.log("Backup escrito en", file);
