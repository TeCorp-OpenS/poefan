#!/usr/bin/env node
/**
 * Sincroniza notícias oficiais de Path of Exile 1 e 2 para src/data/news.generated.json.
 *
 * Fontes:
 *  - RSS oficial de notícias de PoE 1 (pathofexile.com/news/rss)
 *  - Fórum oficial de patch notes de PoE 1 (pathofexile.com/forum/view-forum/1050)
 *  - Steam News RSS de PoE 2 (app 2694490)
 *
 * Itens já existentes em news.generated.json são preservados quando uma fonte falha.
 * Resumos em PT-BR são curados em news.seed.json e mesclados em tempo de execução.
 */
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { XMLParser } from 'fast-xml-parser';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(__dirname, '../src/data/news.generated.json');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 PoEfanNewsSync/1.0';

const SOURCES = {
  poe1Rss: 'https://www.pathofexile.com/news/rss',
  poe1Forum: 'https://www.pathofexile.com/forum/view-forum/1050',
  poe2Steam: 'https://store.steampowered.com/feeds/news/app/2694490/',
};

const parser = new XMLParser({
  ignoreAttributes: false,
  processEntities: true,
  htmlEntities: true,
  trimValues: true,
});

async function fetchText(url) {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': UA,
          Accept: 'application/rss+xml, application/xml, text/xml, text/html;q=0.9, */*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt < 2) await new Promise((r) => setTimeout(r, 1200));
    }
  }
  throw lastError;
}

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  eacute: 'é',
  egrave: 'è',
  agrave: 'à',
  ccedil: 'ç',
  ocirc: 'ô',
  ucirc: 'û',
  icirc: 'î',
};

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match);
}

function stripHtml(input = '') {
  const withoutBlocks = String(input)
    .replace(/<(script|style|iframe|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|li|ul|ol|h[1-6]|br)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(withoutBlocks).replace(/\s+/g, ' ').trim();
}

function truncate(text, max = 420) {
  if (!text) return '';
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 180 ? lastSpace : max).trimEnd()}…`;
}

function slugify(text) {
  return decodeEntities(String(text))
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function toArray(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function asText(value) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (typeof value === 'object' && '#text' in value) return String(value['#text']);
  return '';
}

function extractVersion(title) {
  const match = String(title).match(/\b(\d+\.\d+\.\d+[a-z]?)\b/i);
  return match ? match[1].toLowerCase() : undefined;
}

/** O fórum pode responder localizado (fr/pt); normaliza títulos conhecidos para o inglês. */
function normalizeForumTitle(title) {
  return title
    .replace(/^mise à jour de contenu\s+/i, 'Content Update ')
    .replace(/^atualização de conteúdo\s+/i, 'Content Update ')
    .replace(/^mise à jour\s+/i, 'Content Update ')
    .replace(/^notas? (do|da) (patch|atualização)\s*[-—:]?\s*/i, 'Patch Notes - ');
}

function classifyPoe1(title) {
  const t = title.toLowerCase();
  if (/patch notes?|hotfix|content update|mise à jour de contenu|patch note/.test(t)) return 'patch-notes';
  if (/twitch drops|challenge rewards|sale|mystery box|event|exilecon|live updates/.test(t)) return 'event';
  return 'announcement';
}

function classifyPoe2(title) {
  const t = title.toLowerCase();
  if (/patch notes?|hotfix|content update/.test(t)) return 'patch-notes';
  if (
    /twitch drops|mystery box|refer a friend|challenge rewards|discord quest|sale|concurrent players|cinematic|launch live|live updates|game awards/.test(
      t,
    )
  ) {
    return 'event';
  }
  return 'announcement';
}

function parseRss(xml) {
  const parsed = parser.parse(xml);
  const channel = parsed?.rss?.channel ?? parsed?.feed ?? {};
  return toArray(channel.item).map((raw) => {
    const enclosure = toArray(raw.enclosure)[0];
    const link = asText(raw.link).trim() || asText(raw.guid).trim();
    return {
      title: stripHtml(asText(raw.title)),
      link,
      pubDate: asText(raw.pubDate || raw.published || raw.updated).trim(),
      description: asText(raw.description || raw['content:encoded'] || raw.summary),
      image: enclosure?.['@_url'] ? String(enclosure['@_url']) : undefined,
    };
  });
}

function parsePublication(dateString) {
  const time = Date.parse(dateString);
  if (Number.isNaN(time)) return null;
  return new Date(time).toISOString();
}

const MONTHS = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

/** O fórum oficial exibe datas em PST (UTC-8) sem fuso, ex.: "Dec 13, 2026, 4:45:25 PM". */
function parseForumDate(input) {
  const m = String(input).match(/([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4}),\s*(\d{1,2}):(\d{2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return null;
  const month = MONTHS[m[1].toLowerCase()];
  if (month == null) return null;
  let hour = Number(m[4]) % 12;
  if (m[7].toUpperCase() === 'PM') hour += 12;
  const utcMs = Date.UTC(Number(m[3]), month, Number(m[2]), hour + 8, Number(m[5]), Number(m[6]));
  return new Date(utcMs).toISOString();
}

function parsePoe1Forum(html) {
  const items = [];
  const rowRegex = /<td class="thread">([\s\S]*?)<\/td>\s*<td class="views">/g;
  let match;
  while ((match = rowRegex.exec(html)) && items.length < 14) {
    const block = match[1];
    const id = block.match(/\/forum\/view-thread\/(\d+)/)?.[1];
    const titleHtml = block.match(/<div class="title">\s*<a[^>]*>\s*([\s\S]*?)\s*<\/a>/)?.[1];
    const dateText = block.match(/<span class="post_date">,\s*([\s\S]*?)<\/span>/)?.[1];
    if (!id || !titleHtml || !dateText) continue;
    const title = normalizeForumTitle(stripHtml(titleHtml));
    const publishedAt = parseForumDate(stripHtml(dateText));
    if (!title || !publishedAt) continue;
    items.push({
      title,
      link: `https://www.pathofexile.com/forum/view-thread/${id}`,
      publishedAt,
      version: extractVersion(title),
      type: classifyPoe1(title),
      forumId: id,
    });
  }
  return items;
}

function buildItem(data, uniqueSlugs) {
  let baseSlug = data.version && data.type === 'patch-notes' ? `patch-notes-${data.version.replace(/\./g, '-')}` : slugify(data.title);
  if (!baseSlug) baseSlug = `${data.game}-${data.forumId ?? 'item'}`;
  let slug = baseSlug;
  let counter = 2;
  while (uniqueSlugs.has(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
  uniqueSlugs.add(slug);

  const excerpt = truncate(stripHtml(data.description ?? ''), 420);
  const item = {
    id: `gen-${data.game}-${data.forumId ?? slug}`,
    slug,
    game: data.game,
    type: data.type,
    title: data.title,
    publishedAt: data.publishedAt,
    source: data.source,
    url: data.link,
  };
  if (data.version) item.version = data.version;
  if (excerpt) item.originalExcerpt = excerpt;
  if (data.image) item.image = data.image;
  return item;
}

async function collectPoe1Rss(uniqueSlugs) {
  const xml = await fetchText(SOURCES.poe1Rss);
  return parseRss(xml)
    .map((raw) => {
      const publishedAt = parsePublication(raw.pubDate);
      if (!raw.title || !raw.link || !publishedAt) return null;
      return buildItem(
        {
          game: 'poe1',
          source: 'poe-rss',
          type: classifyPoe1(raw.title),
          title: raw.title,
          link: raw.link,
          publishedAt,
          description: raw.description,
          image: raw.image,
          version: classifyPoe1(raw.title) === 'patch-notes' ? extractVersion(raw.title) : undefined,
        },
        uniqueSlugs,
      );
    })
    .filter(Boolean)
    .slice(0, 18);
}

async function collectPoe1Forum(uniqueSlugs) {
  const html = await fetchText(SOURCES.poe1Forum);
  return parsePoe1Forum(html).map((raw) =>
    buildItem(
      {
        game: 'poe1',
        source: 'poe-forum',
        type: raw.type,
        title: raw.title,
        link: raw.link,
        publishedAt: raw.publishedAt,
        version: raw.version,
        forumId: raw.forumId,
      },
      uniqueSlugs,
    ),
  );
}

async function collectPoe2Steam(uniqueSlugs) {
  const xml = await fetchText(SOURCES.poe2Steam);
  return parseRss(xml)
    .map((raw) => {
      const publishedAt = parsePublication(raw.pubDate);
      if (!raw.title || !raw.link || !publishedAt) return null;
      const type = classifyPoe2(raw.title);
      return buildItem(
        {
          game: 'poe2',
          source: 'poe2-steam',
          type,
          title: raw.title,
          link: raw.link,
          publishedAt,
          description: raw.description,
          image: raw.image,
          version: type === 'patch-notes' ? extractVersion(raw.title) : undefined,
        },
        uniqueSlugs,
      );
    })
    .filter(Boolean)
    .slice(0, 20);
}

async function readExisting() {
  try {
    const raw = await readFile(OUTPUT, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function main() {
  const existing = await readExisting();
  const uniqueSlugs = new Set();
  const collected = [];
  const succeededSources = new Set();
  const failures = [];

  const tasks = [
    ['poe1Rss', collectPoe1Rss],
    ['poe1Forum', collectPoe1Forum],
    ['poe2Steam', collectPoe2Steam],
  ];

  for (const [name, collector] of tasks) {
    try {
      const items = await collector(uniqueSlugs);
      if (!items.length) throw new Error('nenhum item encontrado');
      collected.push(...items);
      succeededSources.add(name);
      console.log(`✓ ${name}: ${items.length} itens`);
    } catch (error) {
      failures.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
      console.warn(`✗ ${name} falhou — ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (!collected.length) {
    console.error('\nNenhuma fonte respondeu. O arquivo existente foi mantido sem alterações.');
    process.exitCode = 1;
    return;
  }

  const sourceToKey = {
    'poe-rss': 'poe1Rss',
    'poe-forum': 'poe1Forum',
    'poe2-steam': 'poe2Steam',
  };
  const preserved = existing.filter((item) => {
    const key = sourceToKey[item?.source];
    return key && !succeededSources.has(key);
  });

  const byUrl = new Map();
  for (const item of [...collected, ...preserved]) {
    if (!item?.url) continue;
    byUrl.set(item.url, item);
  }
  const merged = [...byUrl.values()].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
  console.log(`\nSalvo em ${OUTPUT}`);
  console.log(`Total: ${merged.length} itens (${succeededSources.size}/3 fontes atualizadas).`);
  if (failures.length) console.log(`Falhas: ${failures.join(' | ')}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
