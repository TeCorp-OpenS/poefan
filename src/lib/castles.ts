import snapshotRaw from '../data/castles.generated.json';
import type { Castle, CastleSnapshot, Lang } from '../types';
import { formatNewsDateTime } from './news';

/**
 * Snapshot local da API oficial de Conquerors of Wraeclast.
 * O endpoint não libera CORS para o navegador, então o GitHub Actions busca os
 * dados periodicamente e o site lê este arquivo estático.
 */
export const CASTLE_SNAPSHOT = snapshotRaw as unknown as CastleSnapshot;
export const CASTLES = CASTLE_SNAPSHOT.castles;

const CASTLE_BY_INDEX = new Map(CASTLES.map((castle) => [castle.index, castle]));

export const FACTION_ORDER = ['Ezomyte', 'Maraketh', 'Karui'] as const;

export interface FactionMeta {
  label: string;
  color: string;
  soft: string;
}

const FACTION_META: Record<string, FactionMeta> = {
  Ezomyte: { label: 'Ezomyte', color: '#e0715a', soft: 'rgba(224, 113, 90, 0.16)' },
  Maraketh: { label: 'Maraketh', color: '#e0ac4a', soft: 'rgba(224, 172, 74, 0.16)' },
  Karui: { label: 'Karui', color: '#62bfa4', soft: 'rgba(98, 191, 164, 0.16)' },
};

const UNKNOWN_FACTION: FactionMeta = {
  label: '?',
  color: '#8f887b',
  soft: 'rgba(143, 136, 123, 0.16)',
};

export function getFactionMeta(faction: string): FactionMeta {
  return FACTION_META[faction] ?? { ...UNKNOWN_FACTION, label: faction };
}

export function getCastle(index: number): Castle | undefined {
  return CASTLE_BY_INDEX.get(index);
}

export function getEnemyNeighbors(castle: Castle): Castle[] {
  return castle.adjacent
    .map((index) => CASTLE_BY_INDEX.get(index))
    .filter(
      (neighbor): neighbor is Castle =>
        neighbor !== undefined && neighbor.faction !== castle.faction,
    );
}

export function isFrontlineCastle(castle: Castle): boolean {
  return getEnemyNeighbors(castle).length > 0;
}

export interface FactionStat {
  faction: string;
  castles: number;
  /** Fração de 0 a 1 do total de castelos. */
  share: number;
  commanders: number;
  /** Média de força relativa das guarnições da facção (0 a 1). */
  averageStrength: number;
}

export function getFactionStats(): FactionStat[] {
  const totals = new Map<string, { castles: number; commanders: number; strength: number }>();
  for (const castle of CASTLES) {
    const current = totals.get(castle.faction) ?? { castles: 0, commanders: 0, strength: 0 };
    current.castles += 1;
    current.commanders += castle.commanders;
    current.strength += castle.relativeStrength;
    totals.set(castle.faction, current);
  }

  const known = FACTION_ORDER.filter((faction) => totals.has(faction));
  const unknown = [...totals.keys()]
    .filter((faction) => !FACTION_ORDER.includes(faction as (typeof FACTION_ORDER)[number]))
    .sort((a, b) => (totals.get(b)?.castles ?? 0) - (totals.get(a)?.castles ?? 0));

  return [...known, ...unknown]
    .map((faction) => {
      const data = totals.get(faction) ?? { castles: 0, commanders: 0, strength: 0 };
      return {
        faction,
        castles: data.castles,
        share: CASTLES.length ? data.castles / CASTLES.length : 0,
        commanders: data.commanders,
        averageStrength: data.castles ? data.strength / data.castles : 0,
      };
    })
    .sort((a, b) => b.castles - a.castles || b.commanders - a.commanders);
}

export interface FrontlineCastle {
  castle: Castle;
  enemyNeighbors: number;
  friendlyNeighbors: number;
}

const FRONTLINE: FrontlineCastle[] = CASTLES.map((castle) => {
  const enemyNeighbors = getEnemyNeighbors(castle).length;
  return {
    castle,
    enemyNeighbors,
    friendlyNeighbors: castle.adjacent.length - enemyNeighbors,
  };
}).sort(
  (a, b) =>
    b.enemyNeighbors - a.enemyNeighbors ||
    b.castle.commanders - a.castle.commanders ||
    a.castle.index - b.castle.index,
);

export function getFrontline(): FrontlineCastle[] {
  return FRONTLINE;
}

export function getFrontlineCount(): number {
  return FRONTLINE.filter((entry) => entry.enemyNeighbors > 0).length;
}

export interface AccountStat {
  account: string;
  castles: number;
  commanders: number;
  factions: string[];
}

export function getTopAccounts(limit = 8): AccountStat[] {
  const byAccount = new Map<string, { castles: number; commanders: number; factions: Set<string> }>();
  for (const castle of CASTLES) {
    const current = byAccount.get(castle.account) ?? {
      castles: 0,
      commanders: 0,
      factions: new Set<string>(),
    };
    current.castles += 1;
    current.commanders += castle.commanders;
    current.factions.add(castle.faction);
    byAccount.set(castle.account, current);
  }

  return [...byAccount.entries()]
    .map(([account, data]) => ({
      account,
      castles: data.castles,
      commanders: data.commanders,
      factions: [...data.factions],
    }))
    .sort((a, b) => b.castles - a.castles || b.commanders - a.commanders || a.account.localeCompare(b.account))
    .slice(0, limit);
}

export function getRecentCaptures(limit = 6): Castle[] {
  return [...CASTLES]
    .sort((a, b) => Date.parse(b.captured) - Date.parse(a.captured))
    .slice(0, limit);
}

const RELATIVE_FORMATTERS: Record<Lang, Intl.RelativeTimeFormat> = {
  pt: new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' }),
  en: new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' }),
};

/** "há 2 horas" / "2 hours ago"; usa o idioma atual. */
export function formatRelativeTime(iso: string, lang: Lang, now = Date.now()): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return '';
  const diffSeconds = Math.round((time - now) / 1000);
  const absolute = Math.abs(diffSeconds);
  if (absolute < 60) return lang === 'pt' ? 'agora mesmo' : 'just now';
  if (absolute < 3600) return RELATIVE_FORMATTERS[lang].format(Math.round(diffSeconds / 60), 'minute');
  if (absolute < 86_400) return RELATIVE_FORMATTERS[lang].format(Math.round(diffSeconds / 3600), 'hour');
  if (absolute < 2_592_000) return RELATIVE_FORMATTERS[lang].format(Math.round(diffSeconds / 86_400), 'day');
  return RELATIVE_FORMATTERS[lang].format(Math.round(diffSeconds / 2_592_000), 'month');
}

export function formatCastleDate(iso: string, lang: Lang): string {
  return formatNewsDateTime(iso, lang);
}

const FLAG_LABELS: Record<string, Record<Lang, string>> = {
  blood_moon: { pt: 'Lua de Sangue', en: 'Blood Moon' },
  bloodmoon: { pt: 'Lua de Sangue', en: 'Blood Moon' },
  bloodMoon: { pt: 'Lua de Sangue', en: 'Blood Moon' },
  under_attack: { pt: 'Sob ataque', en: 'Under attack' },
  underAttack: { pt: 'Sob ataque', en: 'Under attack' },
  siege: { pt: 'Sob cerco', en: 'Under siege' },
  contested: { pt: 'Disputado', en: 'Contested' },
  protected: { pt: 'Protegido', en: 'Protected' },
};

function humanizeFlag(flag: string): string {
  const words = flag
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : flag;
}

export function getFlagLabel(flag: string, lang: Lang): string {
  return FLAG_LABELS[flag]?.[lang] ?? humanizeFlag(flag);
}

export function getActiveFlags(castle: Castle): Array<[string, boolean | number | string]> {
  return Object.entries(castle.flags).filter(([, value]) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value !== 0;
    return value.length > 0 && value !== 'false';
  });
}

export function getFlaggedCastles(): Castle[] {
  return CASTLES.filter((castle) => getActiveFlags(castle).length > 0);
}

export type InsightKind = 'leader' | 'front' | 'garrison' | 'capture' | 'flag';

export interface AtlasInsight {
  id: string;
  kind: InsightKind;
  title: string;
  body: string;
  castleIndex?: number;
}

const NUMBER_FORMATTERS: Record<Lang, Intl.NumberFormat> = {
  pt: new Intl.NumberFormat('pt-BR'),
  en: new Intl.NumberFormat('en-US'),
};

const PERCENT_FORMATTERS: Record<Lang, Intl.NumberFormat> = {
  pt: new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 }),
  en: new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 0 }),
};

/**
 * Leituras factuais geradas a partir do snapshot: mudam sozinhas sempre que a
 * guerra avança. Não substituem as dicas editoriais; são um resumo do estado
 * atual do Atlas.
 */
export function getAtlasInsights(lang: Lang, limit = 4): AtlasInsight[] {
  const insights: AtlasInsight[] = [];
  const formatNumber = (value: number) => NUMBER_FORMATTERS[lang].format(value);
  const formatPercent = (value: number) => PERCENT_FORMATTERS[lang].format(value);
  const totalCommanders = CASTLES.reduce((sum, castle) => sum + castle.commanders, 0);
  const factions = getFactionStats();

  const leader = factions[0];
  if (leader) {
    insights.push({
      id: 'leader',
      kind: 'leader',
      title:
        lang === 'pt'
          ? `${leader.faction} lidera o Atlas`
          : `${leader.faction} leads the Atlas`,
      body:
        lang === 'pt'
          ? `${leader.castles} de ${CASTLES.length} castelos (${formatPercent(leader.share)}) e ${formatNumber(leader.commanders)} comandantes estacionados.`
          : `${leader.castles} of ${CASTLES.length} castles (${formatPercent(leader.share)}) and ${formatNumber(leader.commanders)} stationed commanders.`,
    });
  }

  const contested = FRONTLINE.find((entry) => entry.enemyNeighbors > 0);
  if (contested) {
    const { castle, enemyNeighbors } = contested;
    insights.push({
      id: 'front',
      kind: 'front',
      title:
        lang === 'pt'
          ? `O castelo #${castle.index} é o mais cercado`
          : `Castle #${castle.index} is the most surrounded`,
      body:
        lang === 'pt'
          ? `${enemyNeighbors} vizinhos inimigos • ${castle.faction} • ${castle.account}`
          : `${enemyNeighbors} enemy neighbours • ${castle.faction} • ${castle.account}`,
      castleIndex: castle.index,
    });
  }

  const garrison = [...CASTLES].sort((a, b) => b.commanders - a.commanders)[0];
  if (garrison && totalCommanders > 0) {
    const share = garrison.commanders / totalCommanders;
    insights.push({
      id: 'garrison',
      kind: 'garrison',
      title:
        lang === 'pt'
          ? `A maior guarnição está no castelo #${garrison.index}`
          : `The largest garrison is at castle #${garrison.index}`,
      body:
        lang === 'pt'
          ? `${formatNumber(garrison.commanders)} comandantes (${formatPercent(share)} do total) • ${garrison.faction} • ${garrison.account}`
          : `${formatNumber(garrison.commanders)} commanders (${formatPercent(share)} of the total) • ${garrison.faction} • ${garrison.account}`,
      castleIndex: garrison.index,
    });
  }

  const latest = getRecentCaptures(1)[0];
  if (latest) {
    insights.push({
      id: 'capture',
      kind: 'capture',
      title:
        lang === 'pt'
          ? `Última captura: castelo #${latest.index}`
          : `Latest capture: castle #${latest.index}`,
      body:
        lang === 'pt'
          ? `${latest.faction} assumiu ${formatRelativeTime(latest.captured, lang)} • ${latest.account}`
          : `${latest.faction} took it ${formatRelativeTime(latest.captured, lang)} • ${latest.account}`,
      castleIndex: latest.index,
    });
  }

  const flagged = getFlaggedCastles();
  if (flagged.length > 0) {
    const counts = new Map<string, number>();
    for (const castle of flagged) {
      for (const [flag] of getActiveFlags(castle)) {
        counts.set(flag, (counts.get(flag) ?? 0) + 1);
      }
    }
    const summary = [...counts.entries()]
      .map(([flag, count]) => `${getFlagLabel(flag, lang)} (${count})`)
      .join(' • ');
    insights.push({
      id: 'flags',
      kind: 'flag',
      title:
        lang === 'pt'
          ? `${flagged.length} castelos com alertas ativos`
          : `${flagged.length} castles with active alerts`,
      body: summary,
    });
  }

  return insights.slice(0, limit);
}
