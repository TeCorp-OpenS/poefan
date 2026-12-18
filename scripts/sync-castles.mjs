#!/usr/bin/env node
/**
 * Sincroniza o estado oficial da guerra de castelos de Conquerors of Wraeclast
 * para src/data/castles.generated.json.
 *
 * Fonte: API oficial anunciada pela GGG em https://pathofexile2.com/news/13210
 * O endpoint não envia cabeçalhos CORS, então o site (estático) usa um snapshot
 * gerado por este script em vez de chamar a API direto do navegador.
 *
 * Regras:
 *  - Só grava o arquivo quando os dados dos castelos realmente mudam, para não
 *    gerar um commit a cada execução agendada.
 *  - Se a API falhar ou devolver dados inválidos, o snapshot anterior é mantido.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(__dirname, '../src/data/castles.generated.json');

const SOURCE =
  'https://web.poecdn.com/api/endgame-castles/Conquerors%20of%20Wraeclast';
const LEAGUE = 'Conquerors of Wraeclast';
const UA = 'POEfan/1.0 (fan site; snapshot sync; contact teco2475@gmail.com)';
const MIN_CASTLES = 50;
const MAX_CASTLES = 250;

const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isIsoDate = (value) =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value));

function normalizeFlags(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const flags = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string') {
      flags[key] = value;
    }
  }
  return flags;
}

function normalizeCastle(raw, validIndices) {
  if (!raw || typeof raw !== 'object') return null;
  const index = Number(raw.index);
  if (!Number.isInteger(index) || index < 0) return null;
  if (!isFiniteNumber(raw.block_x) || !isFiniteNumber(raw.block_y)) return null;
  if (!isIsoDate(raw.captured)) return null;
  if (typeof raw.faction !== 'string' || !raw.faction.trim()) return null;
  if (!isFiniteNumber(raw.relative_strength)) return null;
  if (!isFiniteNumber(raw.commanders) || raw.commanders < 0) return null;

  const adjacent = Array.isArray(raw.adjacent_castle_indices)
    ? [...new Set(raw.adjacent_castle_indices.map(Number))]
        .filter((value) => Number.isInteger(value) && value !== index && validIndices.has(value))
        .sort((a, b) => a - b)
    : [];

  return {
    index,
    blockX: Math.round(raw.block_x),
    blockY: Math.round(raw.block_y),
    captured: new Date(raw.captured).toISOString(),
    faction: raw.faction.trim(),
    account: typeof raw.account === 'string' && raw.account.trim() ? raw.account.trim() : '—',
    relativeStrength: Math.min(1, Math.max(0, raw.relative_strength)),
    commanders: Math.max(0, Math.round(raw.commanders)),
    adjacent,
    flags: normalizeFlags(raw.flags),
  };
}

async function fetchJson(url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': UA,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(25_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((resolveDelay) => setTimeout(resolveDelay, 1500 * attempt));
    }
  }
  throw lastError;
}

async function readExisting() {
  try {
    const raw = await readFile(OUTPUT, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.castles)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function summarize(castles) {
  const byFaction = {};
  for (const castle of castles) {
    byFaction[castle.faction] = (byFaction[castle.faction] ?? 0) + 1;
  }
  const top = [...castles].sort((a, b) => b.commanders - a.commanders)[0];
  return {
    byFaction,
    top: top ? `#${top.index} ${top.faction} (${top.commanders} comandantes)` : '—',
  };
}

async function main() {
  const payload = await fetchJson(SOURCE);
  const rawCastles = payload?.data;
  if (!Array.isArray(rawCastles)) throw new Error('resposta sem o array "data"');

  const validIndices = new Set(
    rawCastles
      .map((item) => Number(item?.index))
      .filter((value) => Number.isInteger(value) && value >= 0),
  );

  const byIndex = new Map();
  for (const raw of rawCastles) {
    const castle = normalizeCastle(raw, validIndices);
    if (castle) byIndex.set(castle.index, castle);
  }

  const castles = [...byIndex.values()].sort((a, b) => a.index - b.index);
  if (castles.length < MIN_CASTLES) {
    throw new Error(`apenas ${castles.length} castelos válidos (mínimo ${MIN_CASTLES})`);
  }
  if (castles.length > MAX_CASTLES) {
    throw new Error(`${castles.length} castelos válidos (máximo ${MAX_CASTLES})`);
  }

  const lastUpdate = isIsoDate(payload?.meta?.last_update)
    ? new Date(payload.meta.last_update).toISOString()
    : null;

  const existing = await readExisting();
  // Compara apenas os dados dos castelos: `meta.last_update` muda a cada
  // atualização da API mesmo quando nada no jogo mudou, e não deve gerar commit.
  const sameData =
    existing && JSON.stringify(existing.castles) === JSON.stringify(castles);

  if (sameData) {
    console.log(
      `Sem mudanças nos castelos desde ${existing.meta?.lastUpdate ?? 'o último snapshot'}.`,
    );
    console.log(`Snapshot mantido: ${castles.length} castelos.`);
    return;
  }

  const snapshot = {
    meta: {
      league: LEAGUE,
      source: SOURCE,
      lastUpdate,
      fetchedAt: new Date().toISOString(),
      count: castles.length,
    },
    castles,
  };

  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');

  const stats = summarize(castles);
  const factions = Object.entries(stats.byFaction)
    .map(([name, count]) => `${name}=${count}`)
    .join(', ');
  console.log(`Salvo em ${OUTPUT}`);
  console.log(`Castelos: ${castles.length} (${factions})`);
  console.log(`Maior guarnição: ${stats.top}`);
  console.log(`Última atualização da API: ${lastUpdate ?? 'desconhecida'}`);
}

main().catch((error) => {
  console.error(`Falha ao sincronizar castelos: ${error instanceof Error ? error.message : error}`);
  console.error('O snapshot anterior foi mantido sem alterações.');
  process.exitCode = 1;
});
