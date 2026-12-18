import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Castle as CastleIcon,
  Clock,
  Compass,
  Crown,
  Crosshair,
  Flame,
  Map as MapIcon,
  Search,
  Shield,
  Swords,
  Users,
  X,
} from 'lucide-react';
import type { Castle } from '../types';
import {
  CASTLES,
  CASTLE_SNAPSHOT,
  FACTION_ORDER,
  formatCastleDate,
  formatRelativeTime,
  getActiveFlags,
  getAtlasInsights,
  getCastle,
  getFactionMeta,
  getFactionStats,
  getFlagLabel,
  getFrontline,
  getFrontlineCount,
  getRecentCaptures,
  getTopAccounts,
  isFrontlineCastle,
  type InsightKind,
} from '../lib/castles';
import { normalizeSearch } from '../lib/news';
import { SectionHeading } from '../components/SectionHeading';
import { useI18n, usePageTitle } from '../i18n';

type FactionFilter = 'all' | string;

const pt = {
  metaTitle: 'Atlas Vivo — a guerra dos castelos de Conquerors of Wraeclast | POEfan',
  eyebrow: 'Dados oficiais • Conquerors of Wraeclast',
  titleA: 'O Atlas está em ',
  titleGold: 'guerra',
  titleB: '.',
  lead:
    'Quem controla cada castelo agora? Este mapa acompanha a disputa entre Ezomyte, Maraketh e Karui com dados da API oficial de Path of Exile 2, atualizados automaticamente a cada 30 minutos.',
  badgeUpdated: 'Snapshot automático',
  badgeSource: 'API oficial da GGG',
  badgeCastles: (count: number) => `${count} castelos`,
  statCastles: 'castelos mapeados',
  statCommanders: 'comandantes no total',
  statFrontline: 'castelos na fronteira',
  statLatest: 'última captura',
  filterAria: 'Filtrar castelos por facção',
  factionLabel: 'Facção',
  allFactions: 'Todas',
  frontline: 'Só fronteira',
  searchSr: 'Buscar castelo ou conta',
  searchPlaceholder: 'Buscar por conta ou castelo…',
  clearSearch: 'Limpar busca',
  clearFilters: 'Limpar filtros',
  visible: (visible: number, total: number) => `${visible} de ${total} castelos`,
  snapshot: 'Snapshot',
  mapAria: 'Mapa interativo dos castelos de Conquerors of Wraeclast',
  mapHint:
    'Clique em um castelo para ver os detalhes. Pelo teclado, use Tab para navegar e Enter para selecionar.',
  legendAria: 'Legenda do mapa',
  legendSize: 'Tamanho = comandantes',
  legendFront: 'Anel tracejado = fronteira',
  legendAlert: 'Anel vermelho = alerta',
  castleAria: (index: number, faction: string, account: string, commanders: number) =>
    `Castelo ${index}, facção ${faction}, proprietário ${account}, ${commanders} comandantes`,
  detailEyebrow: 'Castelo selecionado',
  castle: (index: number) => `Castelo #${index}`,
  owner: 'Proprietário',
  commanders: 'Comandantes',
  strength: 'Força relativa',
  neighbors: 'Vizinhos',
  captured: 'Capturado',
  noFlags: 'Sem alertas ativos',
  selectTitle: 'Escolha um castelo',
  selectBody: 'Clique em um ponto do mapa para ver proprietário, guarnição e vizinhos.',
  neighborAria: (index: number) => `Selecionar castelo #${index}`,
  factionsEyebrow: 'Equilíbrio de poder',
  factionsTitleA: 'Quem controla o ',
  factionsTitleGold: 'Atlas',
  factionsDesc:
    'Contagem de castelos, comandantes estacionados e força média da guarnição de cada facção no snapshot atual.',
  factionCastles: 'castelos',
  factionCommanders: 'comandantes',
  factionStrength: 'força média',
  insightsEyebrow: 'Leituras automáticas',
  insightsTitleA: 'O que o snapshot ',
  insightsTitleGold: 'revela',
  insightsDesc:
    'Resumos factuais recalculados a cada sincronização: liderança, cercos, guarnições e capturas recentes.',
  accountsTitle: 'Contas com mais castelos',
  accountsDesc: 'Quem está acumulando território na guerra entre facções.',
  accountCastles: 'castelos',
  accountCommanders: 'comandantes',
  capturesTitle: 'Capturas recentes',
  capturesDesc: 'As últimas mudanças de controle registradas pela API.',
  noteEyebrow: 'Como funciona',
  noteTitle: 'Um snapshot a cada 30 minutos.',
  noteBody:
    'A API oficial não libera CORS para o navegador, então um workflow do GitHub Actions busca os dados, salva o snapshot no repositório e publica o site. Quando a API muda, o mapa muda junto — sem servidor próprio e sem chamadas diretas do seu navegador.',
  noteAnnouncement: 'Ver anúncio da API',
  noteEndpoint: 'Endpoint oficial',
  noteDisclaimer:
    'Projeto de fã, sem afiliação com a Grinding Gear Games. Nomes de contas e dados do jogo pertencem à GGG e aos jogadores.',
};

const en: typeof pt = {
  metaTitle: 'Live Atlas — the Conquerors of Wraeclast castle war | POEfan',
  eyebrow: 'Official data • Conquerors of Wraeclast',
  titleA: 'The Atlas is at ',
  titleGold: 'war',
  titleB: '.',
  lead:
    'Who holds each castle right now? This map tracks the struggle between Ezomyte, Maraketh and Karui using Path of Exile 2 official API data, refreshed automatically every 30 minutes.',
  badgeUpdated: 'Automatic snapshot',
  badgeSource: 'Official GGG API',
  badgeCastles: (count: number) => `${count} castles`,
  statCastles: 'mapped castles',
  statCommanders: 'commanders in total',
  statFrontline: 'castles on the frontline',
  statLatest: 'latest capture',
  filterAria: 'Filter castles by faction',
  factionLabel: 'Faction',
  allFactions: 'All',
  frontline: 'Frontline only',
  searchSr: 'Search castle or account',
  searchPlaceholder: 'Search by account or castle…',
  clearSearch: 'Clear search',
  clearFilters: 'Clear filters',
  visible: (visible: number, total: number) => `${visible} of ${total} castles`,
  snapshot: 'Snapshot',
  mapAria: 'Interactive map of Conquerors of Wraeclast castles',
  mapHint: 'Click a castle for details. Use Tab and Enter to navigate with the keyboard.',
  legendAria: 'Map legend',
  legendSize: 'Size = commanders',
  legendFront: 'Dashed ring = frontline',
  legendAlert: 'Red ring = alert',
  castleAria: (index: number, faction: string, account: string, commanders: number) =>
    `Castle ${index}, faction ${faction}, owner ${account}, ${commanders} commanders`,
  detailEyebrow: 'Selected castle',
  castle: (index: number) => `Castle #${index}`,
  owner: 'Owner',
  commanders: 'Commanders',
  strength: 'Relative strength',
  neighbors: 'Neighbours',
  captured: 'Captured',
  noFlags: 'No active alerts',
  selectTitle: 'Pick a castle',
  selectBody: 'Click a point on the map to see its owner, garrison and neighbours.',
  neighborAria: (index: number) => `Select castle #${index}`,
  factionsEyebrow: 'Balance of power',
  factionsTitleA: 'Who controls the ',
  factionsTitleGold: 'Atlas',
  factionsDesc:
    'Castle count, stationed commanders and average garrison strength for each faction in the current snapshot.',
  factionCastles: 'castles',
  factionCommanders: 'commanders',
  factionStrength: 'average strength',
  insightsEyebrow: 'Automatic reads',
  insightsTitleA: 'What the snapshot ',
  insightsTitleGold: 'reveals',
  insightsDesc:
    'Factual summaries recalculated on every sync: leadership, sieges, garrisons and recent captures.',
  accountsTitle: 'Accounts with the most castles',
  accountsDesc: 'Who is building the largest territory in the faction war.',
  accountCastles: 'castles',
  accountCommanders: 'commanders',
  capturesTitle: 'Recent captures',
  capturesDesc: 'The latest control changes recorded by the API.',
  noteEyebrow: 'How it works',
  noteTitle: 'One snapshot every 30 minutes.',
  noteBody:
    'The official API does not send CORS headers, so a GitHub Actions workflow fetches the data, stores the snapshot in the repository and publishes the site. When the API changes, the map follows — no custom backend and no direct calls from your browser.',
  noteAnnouncement: 'Read the API announcement',
  noteEndpoint: 'Official endpoint',
  noteDisclaimer:
    'Fan project, not affiliated with Grinding Gear Games. Account names and game data belong to GGG and the players.',
};

const INSIGHT_ICONS: Record<InsightKind, typeof Crown> = {
  leader: Crown,
  front: Crosshair,
  garrison: Shield,
  capture: CastleIcon,
  flag: Flame,
};

export function CastleAtlas() {
  const { lang, formatNumber } = useI18n();
  const c = lang === 'en' ? en : pt;
  usePageTitle(c.metaTitle);

  const factions = useMemo(() => getFactionStats(), []);
  const frontlineCount = useMemo(() => getFrontlineCount(), []);
  const topAccounts = useMemo(() => getTopAccounts(8), []);
  const recentCaptures = useMemo(() => getRecentCaptures(6), []);
  const insights = useMemo(() => getAtlasInsights(lang, 4), [lang]);

  const initialSelection = useMemo(() => {
    const mostContested = getFrontline().find((entry) => entry.enemyNeighbors > 0);
    return mostContested?.castle.index ?? CASTLES[0]?.index ?? null;
  }, []);

  const [faction, setFaction] = useState<FactionFilter>('all');
  const [onlyFrontline, setOnlyFrontline] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(initialSelection);

  const totalCommanders = useMemo(
    () => CASTLES.reduce((sum, castle) => sum + castle.commanders, 0),
    [],
  );
  const latestCapture = recentCaptures[0];
  const selected = selectedIndex !== null ? getCastle(selectedIndex) : undefined;

  const visibleCastles = useMemo(() => {
    const normalizedQuery = normalizeSearch(query);
    return CASTLES.filter((castle) => {
      if (faction !== 'all' && castle.faction !== faction) return false;
      if (onlyFrontline && !isFrontlineCastle(castle)) return false;
      if (!normalizedQuery) return true;
      const flagText = getActiveFlags(castle)
        .map(([flag]) => getFlagLabel(flag, lang))
        .join(' ');
      const haystack = normalizeSearch(
        `${castle.account} ${castle.faction} ${castle.index} ${flagText}`,
      );
      return normalizedQuery.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [faction, onlyFrontline, query, lang]);

  const visibleIndices = useMemo(
    () => new Set(visibleCastles.map((castle) => castle.index)),
    [visibleCastles],
  );

  const hasFilters = faction !== 'all' || onlyFrontline || query.trim().length > 0;

  const resetFilters = () => {
    setFaction('all');
    setOnlyFrontline(false);
    setQuery('');
  };

  const bounds = useMemo(() => {
    const xs = CASTLES.map((castle) => castle.blockX);
    const ys = CASTLES.map((castle) => castle.blockY);
    const pad = 1.4;
    const minX = Math.min(...xs) - pad;
    const maxX = Math.max(...xs) + pad;
    const minY = Math.min(...ys) - pad;
    const maxY = Math.max(...ys) + pad;
    return { minX, minY, width: maxX - minX, height: maxY - minY };
  }, []);

  const edges = useMemo(() => {
    const list: Array<[Castle, Castle]> = [];
    for (const castle of CASTLES) {
      for (const neighborIndex of castle.adjacent) {
        if (neighborIndex <= castle.index) continue;
        const neighbor = getCastle(neighborIndex);
        if (neighbor) list.push([castle, neighbor]);
      }
    }
    return list;
  }, []);

  const maxCommanders = useMemo(
    () => Math.max(1, ...CASTLES.map((castle) => castle.commanders)),
    [],
  );

  const radiusFor = (castle: Castle) =>
    0.25 + 0.2 * (Math.log10(1 + castle.commanders) / Math.log10(1 + maxCommanders));

  const selectedNeighbors = selected
    ? selected.adjacent
        .map((index) => getCastle(index))
        .filter((neighbor): neighbor is Castle => Boolean(neighbor))
    : [];

  const gridLines = useMemo(() => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = Math.ceil(bounds.minX); x <= bounds.minX + bounds.width; x += 2) xs.push(x);
    for (let y = Math.ceil(bounds.minY); y <= bounds.minY + bounds.height; y += 2) ys.push(y);
    return { xs, ys };
  }, [bounds]);

  const snapshotTime = CASTLE_SNAPSHOT.meta.lastUpdate ?? CASTLE_SNAPSHOT.meta.fetchedAt;

  return (
    <>
      <section className="page-hero atlas-hero">
        <div className="container">
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            {c.eyebrow}
          </span>
          <h1>
            {c.titleA}
            <span className="text-gold">{c.titleGold}</span>
            {c.titleB}
          </h1>
          <p className="page-hero__lead">{c.lead}</p>
          <div className="atlas-hero__badges">
            <span className="atlas-badge">
              <Clock size={14} aria-hidden="true" />
              {c.badgeUpdated}
            </span>
            <span className="atlas-badge">
              <CastleIcon size={14} aria-hidden="true" />
              {c.badgeCastles(CASTLES.length)}
            </span>
            <a
              className="atlas-badge atlas-badge--link"
              href="https://pathofexile2.com/news/13210"
              target="_blank"
              rel="noreferrer"
            >
              {c.badgeSource}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>

          <div className="atlas-stats" aria-label={c.statCastles}>
            <div className="atlas-stat panel">
              <CastleIcon size={20} aria-hidden="true" />
              <strong>{formatNumber(CASTLES.length)}</strong>
              <span>{c.statCastles}</span>
            </div>
            <div className="atlas-stat panel">
              <Users size={20} aria-hidden="true" />
              <strong>{formatNumber(totalCommanders)}</strong>
              <span>{c.statCommanders}</span>
            </div>
            <div className="atlas-stat panel">
              <Swords size={20} aria-hidden="true" />
              <strong>{formatNumber(frontlineCount)}</strong>
              <span>{c.statFrontline}</span>
            </div>
            <div className="atlas-stat panel">
              <Crosshair size={20} aria-hidden="true" />
              <strong>{latestCapture ? `#${latestCapture.index}` : '—'}</strong>
              <span>{c.statLatest}</span>
              {latestCapture && (
                <small>{formatRelativeTime(latestCapture.captured, lang)}</small>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="atlas-map-title">
        <div className="container">
          <div className="atlas-toolbar panel">
            <div className="atlas-toolbar__filters">
              <div className="filter-group" role="group" aria-label={c.filterAria}>
                <span className="filter-label">{c.factionLabel}</span>
                <div className="chip-filters">
                  <button
                    type="button"
                    className={`chip-filter${faction === 'all' ? ' is-active' : ''}`}
                    aria-pressed={faction === 'all'}
                    onClick={() => setFaction('all')}
                  >
                    {c.allFactions}
                  </button>
                  {FACTION_ORDER.map((name) => {
                    const meta = getFactionMeta(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        className={`chip-filter${faction === name ? ' is-active' : ''}`}
                        aria-pressed={faction === name}
                        onClick={() => setFaction(name)}
                      >
                        <span
                          className="atlas-chip__dot"
                          style={{ backgroundColor: meta.color }}
                          aria-hidden="true"
                        />
                        {meta.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className={`chip-filter${onlyFrontline ? ' is-active' : ''}`}
                    aria-pressed={onlyFrontline}
                    onClick={() => setOnlyFrontline((value) => !value)}
                  >
                    <Swords size={13} aria-hidden="true" />
                    {c.frontline}
                  </button>
                </div>
              </div>

              <label className="search-field atlas-search">
                <Search size={17} aria-hidden="true" />
                <span className="sr-only">{c.searchSr}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={c.searchPlaceholder}
                />
                {query && (
                  <button
                    type="button"
                    className="search-field__clear"
                    aria-label={c.clearSearch}
                    onClick={() => setQuery('')}
                  >
                    <X size={15} />
                  </button>
                )}
              </label>
            </div>

            <div className="atlas-toolbar__meta">
              <span className="atlas-snapshot">
                <span className="live-dot" aria-hidden="true" />
                {c.snapshot}: {formatCastleDate(snapshotTime, lang)}
              </span>
              <span>
                {c.visible(visibleCastles.length, CASTLES.length)}
                {hasFilters && (
                  <button type="button" className="atlas-clear" onClick={resetFilters}>
                    {c.clearFilters}
                  </button>
                )}
              </span>
            </div>
          </div>

          <div className="atlas-layout">
            <div className="atlas-map-panel panel">
              <div className="atlas-map-scroll">
                <svg
                  className="atlas-map"
                  viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`}
                  role="img"
                  aria-label={c.mapAria}
                >
                  <rect
                    className="atlas-map__bg"
                    x={bounds.minX}
                    y={bounds.minY}
                    width={bounds.width}
                    height={bounds.height}
                    rx={0.5}
                  />
                  <g className="atlas-map__grid" aria-hidden="true">
                    {gridLines.xs.map((x) => (
                      <line
                        key={`x-${x}`}
                        x1={x}
                        y1={bounds.minY}
                        x2={x}
                        y2={bounds.minY + bounds.height}
                      />
                    ))}
                    {gridLines.ys.map((y) => (
                      <line
                        key={`y-${y}`}
                        x1={bounds.minX}
                        y1={y}
                        x2={bounds.minX + bounds.width}
                        y2={y}
                      />
                    ))}
                  </g>

                  <g className="atlas-edges" aria-hidden="true">
                    {edges.map(([from, to]) => {
                      const isSelected =
                        selectedIndex !== null &&
                        (from.index === selectedIndex || to.index === selectedIndex);
                      const isVisible =
                        visibleIndices.has(from.index) && visibleIndices.has(to.index);
                      return (
                        <line
                          key={`${from.index}-${to.index}`}
                          className={`atlas-edge${isSelected ? ' is-selected' : ''}${isVisible ? '' : ' is-muted'}`}
                          x1={from.blockX}
                          y1={from.blockY}
                          x2={to.blockX}
                          y2={to.blockY}
                        />
                      );
                    })}
                  </g>

                  <g className="atlas-nodes">
                    {CASTLES.map((castle) => {
                      const meta = getFactionMeta(castle.faction);
                      const isSelected = castle.index === selectedIndex;
                      const isNeighbor =
                        selectedIndex !== null && selected?.adjacent.includes(castle.index);
                      const isVisible = visibleIndices.has(castle.index);
                      const hasAlert = getActiveFlags(castle).length > 0;
                      const radius = radiusFor(castle);
                      return (
                        <g
                          key={castle.index}
                          className={[
                            'atlas-node',
                            isSelected ? 'is-selected' : '',
                            isNeighbor ? 'is-neighbor' : '',
                            isVisible ? '' : 'is-muted',
                            hasAlert ? 'has-alert' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          transform={`translate(${castle.blockX} ${castle.blockY})`}
                          role="button"
                          tabIndex={isVisible ? 0 : -1}
                          aria-pressed={isSelected}
                          aria-label={c.castleAria(
                            castle.index,
                            castle.faction,
                            castle.account,
                            castle.commanders,
                          )}
                          onClick={() => setSelectedIndex(castle.index)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              setSelectedIndex(castle.index);
                            }
                          }}
                        >
                          <title>
                            #{castle.index} • {castle.faction} • {castle.account} •{' '}
                            {formatNumber(castle.commanders)} {c.commanders}
                          </title>
                          <circle
                            className="atlas-node__hit"
                            r={radius + 0.3}
                            fill="transparent"
                          />
                          {isFrontlineCastle(castle) && (
                            <circle
                              className="atlas-node__front"
                              r={radius + 0.13}
                              fill="none"
                            />
                          )}
                          {hasAlert && (
                            <circle
                              className="atlas-node__alert"
                              r={radius + 0.2}
                              fill="none"
                            />
                          )}
                          <circle
                            className="atlas-node__core"
                            r={radius}
                            fill={meta.color}
                            fillOpacity={isVisible ? 0.9 : 0.22}
                          />
                          {isSelected && (
                            <text
                              className="atlas-node__label"
                              y={-radius - 0.32}
                              textAnchor="middle"
                            >
                              #{castle.index}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </div>

              <div className="atlas-legend" aria-label={c.legendAria}>
                {FACTION_ORDER.map((name) => {
                  const meta = getFactionMeta(name);
                  return (
                    <span key={name} className="atlas-legend__item">
                      <span
                        className="atlas-legend__dot"
                        style={{ backgroundColor: meta.color }}
                        aria-hidden="true"
                      />
                      {meta.label}
                    </span>
                  );
                })}
                <span className="atlas-legend__item atlas-legend__item--muted">
                  <span className="atlas-legend__dot atlas-legend__dot--front" aria-hidden="true" />
                  {c.legendFront}
                </span>
                <span className="atlas-legend__item atlas-legend__item--muted">
                  <span className="atlas-legend__dot atlas-legend__dot--alert" aria-hidden="true" />
                  {c.legendAlert}
                </span>
                <span className="atlas-legend__item atlas-legend__item--muted">{c.legendSize}</span>
              </div>

              <p className="atlas-map__hint">
                <Compass size={14} aria-hidden="true" />
                {c.mapHint}
              </p>
            </div>

            <aside className="atlas-detail panel" aria-live="polite">
              {selected ? (
                <>
                  <div className="atlas-detail__head">
                    <div>
                      <span className="eyebrow">{c.detailEyebrow}</span>
                      <h2>{c.castle(selected.index)}</h2>
                    </div>
                    <span
                      className="atlas-faction-badge"
                      style={{
                        color: getFactionMeta(selected.faction).color,
                        backgroundColor: getFactionMeta(selected.faction).soft,
                      }}
                    >
                      {selected.faction}
                    </span>
                  </div>

                  <div className="atlas-owner">
                    <span>{c.owner}</span>
                    <strong title={selected.account}>{selected.account}</strong>
                  </div>

                  <div className="atlas-detail__stats">
                    <div>
                      <span>{c.commanders}</span>
                      <strong>{formatNumber(selected.commanders)}</strong>
                    </div>
                    <div>
                      <span>{c.strength}</span>
                      <strong>{formatNumber(Math.round(selected.relativeStrength * 100))}%</strong>
                    </div>
                    <div>
                      <span>{c.neighbors}</span>
                      <strong>{formatNumber(selected.adjacent.length)}</strong>
                    </div>
                  </div>

                  <div className="atlas-strength">
                    <div className="atlas-strength__bar">
                      <span style={{ width: `${Math.round(selected.relativeStrength * 100)}%` }} />
                    </div>
                    <span>{c.strength}</span>
                  </div>

                  <div className="atlas-detail__row">
                    <span>{c.captured}</span>
                    <strong title={formatCastleDate(selected.captured, lang)}>
                      {formatRelativeTime(selected.captured, lang)}
                    </strong>
                  </div>

                  <div className="atlas-flags">
                    {getActiveFlags(selected).length > 0 ? (
                      getActiveFlags(selected).map(([flag, value]) => (
                        <span key={flag} className="atlas-flag">
                          <Flame size={13} aria-hidden="true" />
                          {getFlagLabel(flag, lang)}
                          {typeof value !== 'boolean' ? ` · ${value}` : ''}
                        </span>
                      ))
                    ) : (
                      <span className="atlas-flag atlas-flag--quiet">{c.noFlags}</span>
                    )}
                  </div>

                  <div className="atlas-neighbors">
                    <span className="filter-label">{c.neighbors}</span>
                    <div className="atlas-neighbors__list">
                      {selectedNeighbors.map((neighbor) => (
                        <button
                          key={neighbor.index}
                          type="button"
                          className="atlas-neighbor"
                          aria-label={c.neighborAria(neighbor.index)}
                          onClick={() => setSelectedIndex(neighbor.index)}
                        >
                          <span
                            className="atlas-neighbor__dot"
                            style={{ backgroundColor: getFactionMeta(neighbor.faction).color }}
                            aria-hidden="true"
                          />
                          #{neighbor.index}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="atlas-detail__empty">
                  <MapIcon size={30} aria-hidden="true" />
                  <h2>{c.selectTitle}</h2>
                  <p>{c.selectBody}</p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      <section className="section section--muted" aria-labelledby="atlas-factions-title">
        <div className="container">
          <SectionHeading
            eyebrow={c.factionsEyebrow}
            title={
              <>
                {c.factionsTitleA}
                <span className="text-gold">{c.factionsTitleGold}</span>
              </>
            }
            description={c.factionsDesc}
            id="atlas-factions-title"
          />

          <div className="atlas-factions">
            {factions.map((stat) => {
              const meta = getFactionMeta(stat.faction);
              return (
                <article
                  className="atlas-faction-card panel"
                  key={stat.faction}
                  style={{ borderColor: meta.soft }}
                >
                  <div className="atlas-faction-card__head">
                    <span className="atlas-faction-card__name" style={{ color: meta.color }}>
                      {meta.label}
                    </span>
                    <strong>{formatNumber(stat.castles)}</strong>
                  </div>
                  <div className="atlas-faction-card__bar" aria-hidden="true">
                    <span
                      style={{
                        width: `${Math.max(2, Math.round(stat.share * 100))}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                  <span className="atlas-faction-card__share">
                    {formatNumber(Math.round(stat.share * 100))}% • {c.factionCastles}
                  </span>
                  <div className="atlas-faction-card__meta">
                    <span>
                      <Users size={13} aria-hidden="true" />
                      {formatNumber(stat.commanders)} {c.factionCommanders}
                    </span>
                    <span>
                      <Shield size={13} aria-hidden="true" />
                      {formatNumber(Math.round(stat.averageStrength * 100))}% {c.factionStrength}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="atlas-insights-title">
        <div className="container">
          <SectionHeading
            eyebrow={c.insightsEyebrow}
            title={
              <>
                {c.insightsTitleA}
                <span className="text-gold">{c.insightsTitleGold}</span>
              </>
            }
            description={c.insightsDesc}
            id="atlas-insights-title"
          />

          <div className="atlas-insights">
            {insights.map((insight) => {
              const Icon = INSIGHT_ICONS[insight.kind];
              const content = (
                <>
                  <span className="atlas-insight__icon">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{insight.title}</h3>
                    <p>{insight.body}</p>
                  </div>
                </>
              );
              return insight.castleIndex !== undefined ? (
                <button
                  key={insight.id}
                  type="button"
                  className="atlas-insight panel"
                  onClick={() => setSelectedIndex(insight.castleIndex ?? null)}
                >
                  {content}
                </button>
              ) : (
                <article key={insight.id} className="atlas-insight panel">
                  {content}
                </article>
              );
            })}
          </div>

          <div className="atlas-tables">
            <div className="atlas-table panel">
              <div className="atlas-table__head">
                <h3>{c.accountsTitle}</h3>
                <p>{c.accountsDesc}</p>
              </div>
              <ol className="atlas-accounts">
                {topAccounts.map((account, position) => (
                  <li key={account.account}>
                    <span className="atlas-accounts__rank">{position + 1}</span>
                    <span className="atlas-accounts__name" title={account.account}>
                      {account.account}
                    </span>
                    <span className="atlas-accounts__meta">
                      <strong>{formatNumber(account.castles)}</strong> {c.accountCastles}
                      <span className="atlas-accounts__sep">•</span>
                      <strong>{formatNumber(account.commanders)}</strong> {c.accountCommanders}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="atlas-table panel">
              <div className="atlas-table__head">
                <h3>{c.capturesTitle}</h3>
                <p>{c.capturesDesc}</p>
              </div>
              <ul className="atlas-captures">
                {recentCaptures.map((castle) => {
                  const meta = getFactionMeta(castle.faction);
                  return (
                    <li key={castle.index}>
                      <button
                        type="button"
                        className="atlas-capture"
                        onClick={() => setSelectedIndex(castle.index)}
                      >
                        <span
                          className="atlas-capture__dot"
                          style={{ backgroundColor: meta.color }}
                          aria-hidden="true"
                        />
                        <span className="atlas-capture__text">
                          <strong>
                            #{castle.index} • {castle.faction}
                          </strong>
                          <span>
                            {castle.account} • {formatRelativeTime(castle.captured, lang)}
                          </span>
                        </span>
                        <Crosshair size={15} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="atlas-note panel">
            <div>
              <span className="eyebrow">{c.noteEyebrow}</span>
              <h2>{c.noteTitle}</h2>
              <p>{c.noteBody}</p>
              <div className="atlas-note__links">
                <a
                  className="text-link"
                  href="https://pathofexile2.com/news/13210"
                  target="_blank"
                  rel="noreferrer"
                >
                  {c.noteAnnouncement}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  className="text-link text-link--muted"
                  href={CASTLE_SNAPSHOT.meta.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {c.noteEndpoint}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
              <p className="atlas-note__disclaimer">{c.noteDisclaimer}</p>
            </div>
            <CastleIcon size={72} aria-hidden="true" />
          </div>
        </div>
      </section>
    </>
  );
}
