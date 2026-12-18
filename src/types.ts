/** Idioma da interface e do conteúdo editorial. */
export type Lang = 'pt' | 'en';

export type Game = 'poe1' | 'poe2';

export type NewsType = 'patch-notes' | 'announcement' | 'event';

export type NewsSource = 'poe-forum' | 'poe-rss' | 'poe2-steam' | 'poe2-site';

export interface NewsItem {
  id: string;
  slug: string;
  game: Game;
  type: NewsType;
  /** Título original em inglês. */
  title: string;
  /** Data de publicação em ISO 8601 (UTC). */
  publishedAt: string;
  source: NewsSource;
  url: string;
  /** Resumo editorial em português (PT-BR). Ausente em itens recém-sincronizados. */
  summaryPt?: string;
  /** Destaques editoriais em português. */
  highlightsPt?: string[];
  /** Resumo editorial em inglês (EN). Ausente em itens recém-sincronizados. */
  summaryEn?: string;
  /** Destaques editoriais em inglês. */
  highlightsEn?: string[];
  /** Versão do patch, quando aplicável (ex.: 3.30.0f, 1.0.0). */
  version?: string;
  /** Trecho original em inglês vindo da fonte oficial. */
  originalExcerpt?: string;
  /** Imagem de destaque da fonte oficial (Steam), opcional. */
  image?: string;
  featured?: boolean;
}

export type CastleFlagValue = boolean | number | string;

/** Castelo da guerra de facções de Conquerors of Wraeclast (API oficial da GGG). */
export interface Castle {
  index: number;
  blockX: number;
  blockY: number;
  /** ISO 8601 (UTC) da captura mais recente. */
  captured: string;
  faction: string;
  account: string;
  /** Força relativa da guarnição, de 0 a 1. */
  relativeStrength: number;
  commanders: number;
  adjacent: number[];
  flags: Record<string, CastleFlagValue>;
}

export interface CastleSnapshotMeta {
  league: string;
  source: string;
  lastUpdate: string | null;
  fetchedAt: string;
  count: number;
}

export interface CastleSnapshot {
  meta: CastleSnapshotMeta;
  castles: Castle[];
}

export type TipCategory = 'iniciante' | 'defesa' | 'dano' | 'crafting' | 'economia' | 'endgame';

export interface Tip {
  id: string;
  game: Game;
  category: TipCategory;
  title: string;
  body: string;
  /** Título em inglês. */
  titleEn: string;
  /** Texto em inglês. */
  bodyEn: string;
  highlight?: boolean;
}

export type BuildDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type BuildBudget = 'low' | 'medium' | 'high';

export type BuildTag =
  | 'starter'
  | 'bossing'
  | 'mapping'
  | 'minions'
  | 'melee'
  | 'caster'
  | 'ranged'
  | 'tanky'
  | 'ssf'
  | 'novo';

export type BuildLinkKind = 'maxroll' | 'poe-ninja' | 'youtube';

export interface BuildLink {
  kind: BuildLinkKind;
  url: string;
}

export interface Build {
  id: string;
  game: Game;
  title: string;
  className: string;
  ascendancy: string;
  playstyle: string;
  playstyleEn: string;
  tags: BuildTag[];
  difficulty: BuildDifficulty;
  budget: BuildBudget;
  summary: string;
  summaryEn: string;
  pros: string[];
  prosEn: string[];
  cons: string[];
  consEn: string[];
  keyItems: string[];
  keyItemsEn: string[];
  patch: string;
  /** Mês da última verificação no formato `AAAA-MM`. */
  verifiedAt: string;
  links: BuildLink[];
  featured?: boolean;
  isNew?: boolean;
}
