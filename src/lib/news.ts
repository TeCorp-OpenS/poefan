import generatedRaw from '../data/news.generated.json';
import seedRaw from '../data/news.seed.json';
import type { Game, Lang, NewsItem, NewsSource, NewsType } from '../types';

const generated = generatedRaw as unknown as NewsItem[];
const seed = seedRaw as unknown as NewsItem[];

export const GAME_META: Record<Game, { label: string; short: string; tagline: string }> = {
  poe1: {
    label: 'Path of Exile',
    short: 'PoE 1',
    tagline: 'Covens of Umbra • patch 3.30',
  },
  poe2: {
    label: 'Path of Exile 2',
    short: 'PoE 2',
    tagline: 'Full Release • patch 1.0',
  },
};

const NEWS_TYPE_LABELS: Record<Lang, Record<NewsType, string>> = {
  pt: {
    'patch-notes': 'Patch notes',
    announcement: 'Anúncio',
    event: 'Evento',
  },
  en: {
    'patch-notes': 'Patch notes',
    announcement: 'Announcement',
    event: 'Event',
  },
};

export function getNewsTypeLabel(type: NewsType, lang: Lang): string {
  return NEWS_TYPE_LABELS[lang][type];
}

const SOURCE_LABELS: Record<Lang, Record<NewsSource, string>> = {
  pt: {
    'poe-forum': 'Fórum oficial de patch notes',
    'poe-rss': 'Notícias oficiais (RSS)',
    'poe2-steam': 'Steam News • Grinding Gear Games',
    'poe2-site': 'pathofexile2.com',
  },
  en: {
    'poe-forum': 'Official patch notes forum',
    'poe-rss': 'Official news (RSS)',
    'poe2-steam': 'Steam News • Grinding Gear Games',
    'poe2-site': 'pathofexile2.com',
  },
};

export function getSourceLabel(source: NewsSource, lang: Lang): string {
  return SOURCE_LABELS[lang][source];
}

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

function mergeNews(): NewsItem[] {
  const curatedByUrl = new Map<string, NewsItem>();
  for (const item of seed) {
    curatedByUrl.set(normalizeUrl(item.url), item);
  }

  const merged = new Map<string, NewsItem>();

  for (const live of generated) {
    if (!live?.url || !live?.title) continue;
    const key = normalizeUrl(live.url);
    const curated = curatedByUrl.get(key);
    if (curated) {
      merged.set(key, {
        ...live,
        ...curated,
        originalExcerpt: curated.originalExcerpt ?? live.originalExcerpt,
        image: curated.image ?? live.image,
        publishedAt: curated.publishedAt || live.publishedAt,
      });
      curatedByUrl.delete(key);
    } else {
      merged.set(key, live);
    }
  }

  for (const [key, curated] of curatedByUrl) {
    merged.set(key, curated);
  }

  return [...merged.values()].sort((a, b) => {
    const diff = Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    if (diff !== 0) return diff;
    // Em empate de data, patch notes têm prioridade.
    const weight: Record<NewsType, number> = { 'patch-notes': 0, announcement: 1, event: 2 };
    return weight[a.type] - weight[b.type];
  });
}

const ALL_NEWS = mergeNews();

export function getAllNews(): NewsItem[] {
  return ALL_NEWS;
}

export function getNewsByGame(game: Game): NewsItem[] {
  return ALL_NEWS.filter((item) => item.game === game);
}

export function getLatestByGame(game: Game, limit = 3): NewsItem[] {
  return getNewsByGame(game).slice(0, limit);
}

/** Patch note mais recente do jogo; se não houver, retorna a atualização mais recente. */
export function getLatestPatch(game: Game): NewsItem | undefined {
  const news = getNewsByGame(game);
  return news.find((item) => item.type === 'patch-notes') ?? news[0];
}

export function getNewsBySlug(slug: string): NewsItem | undefined {
  return ALL_NEWS.find((item) => item.slug === slug);
}

export function getRelatedNews(item: NewsItem, limit = 3): NewsItem[] {
  return getNewsByGame(item.game)
    .filter((candidate) => candidate.slug !== item.slug)
    .slice(0, limit);
}

export interface NewsSummary {
  /** `editorial`: resumo curado; `original`: trecho em inglês da fonte (modo EN); `pending`: sem conteúdo. */
  kind: 'editorial' | 'original' | 'pending';
  text?: string;
}

/**
 * Resumo exibido para o idioma atual.
 * - PT: resumo editorial em PT-BR ou aviso de pendente.
 * - EN: resumo editorial em inglês; se ainda não houver curadoria, usa o trecho
 *   original em inglês da fonte oficial.
 */
export function getNewsSummary(item: NewsItem, lang: Lang): NewsSummary {
  if (lang === 'pt') {
    return item.summaryPt ? { kind: 'editorial', text: item.summaryPt } : { kind: 'pending' };
  }
  if (item.summaryEn) return { kind: 'editorial', text: item.summaryEn };
  if (item.originalExcerpt) return { kind: 'original', text: item.originalExcerpt };
  return { kind: 'pending' };
}

/** Resumo editorial (sem fallback para o trecho original); usado na página de detalhe. */
export function getEditorialSummary(item: NewsItem, lang: Lang): string | undefined {
  return lang === 'pt' ? item.summaryPt : item.summaryEn;
}

export function getNewsHighlights(item: NewsItem, lang: Lang): string[] {
  return (lang === 'pt' ? item.highlightsPt : item.highlightsEn) ?? [];
}

const DATE_FORMATTERS: Record<Lang, Intl.DateTimeFormat> = {
  pt: new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }),
  en: new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }),
};

const DATE_TIME_FORMATTERS: Record<Lang, Intl.DateTimeFormat> = {
  pt: new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }),
  en: new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
    timeZoneName: 'short',
  }),
};

export function formatNewsDate(iso: string, lang: Lang = 'pt'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return DATE_FORMATTERS[lang].format(date);
}

export function formatNewsDateTime(iso: string, lang: Lang = 'pt'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return DATE_TIME_FORMATTERS[lang].format(date);
}

export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function newsMatchesQuery(item: NewsItem, rawQuery: string): boolean {
  const query = normalizeSearch(rawQuery);
  if (!query) return true;
  const haystack = normalizeSearch(
    [
      item.title,
      item.summaryPt ?? '',
      item.summaryEn ?? '',
      item.version ?? '',
      GAME_META[item.game].label,
      ...NEWS_TYPE_LABELS.pt[item.type],
      ...NEWS_TYPE_LABELS.en[item.type],
      ...(item.highlightsPt ?? []),
      ...(item.highlightsEn ?? []),
      item.originalExcerpt ?? '',
    ].join(' '),
  );
  return query.split(/\s+/).every((term) => haystack.includes(term));
}
