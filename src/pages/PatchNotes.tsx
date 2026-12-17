import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, RotateCcw, Search, X } from 'lucide-react';
import type { Game, NewsType } from '../types';
import {
  formatNewsDate,
  GAME_META,
  getAllNews,
  getLatestPatch,
  getNewsTypeLabel,
  newsMatchesQuery,
} from '../lib/news';
import { GameSigil } from '../components/GameSigil';
import { NewsCard } from '../components/NewsCard';
import { GameBadge } from '../components/Badges';
import { LocalLink, useI18n, usePageTitle } from '../i18n';

type GameFilter = Game | 'all';
type TypeFilter = NewsType | 'all';

const PAGE_SIZE = 12;

const TYPE_OPTIONS: TypeFilter[] = ['all', 'patch-notes', 'announcement', 'event'];

const pt = {
  metaTitle: 'Patch notes — POEfan',
  eyebrow: 'Arquivo oficial resumido',
  titleA: 'Patch notes de ',
  titleGold: 'PoE 1 e 2',
  titleB: '',
  lead:
    'As mudanças mais recentes de Path of Exile e Path of Exile 2, resumidas em português com destaques editoriais. Cada item leva ao texto original em inglês na fonte oficial.',
  archiveNote: 'atualizações monitoradas nas fontes oficiais',
  filterGameAria: 'Filtrar por jogo',
  gameLabel: 'Jogo',
  all: 'Todos',
  filterTypeAria: 'Filtrar por tipo',
  typeLabel: 'Tipo',
  searchSr: 'Buscar patch notes',
  searchPlaceholder: 'Buscar por título, versão, mecânica ou anúncio…',
  clearFilters: 'Limpar filtros',
  clearSearch: 'Limpar busca',
  resultOne: 'resultado',
  resultMany: 'resultados',
  resultIn: ' em ',
  resultsHint: 'Dica: combine jogo, tipo e busca para encontrar uma mudança específica.',
  loadMore: 'Carregar mais atualizações',
  showing: (shown: number, total: number) => `Mostrando ${shown} de ${total}`,
  emptyTitle: 'Nenhuma atualização encontrada',
  emptyBody: 'Tente outro termo, remova o filtro de tipo ou amplie a busca para os dois jogos.',
  legend:
    'Itens novos entram automaticamente pelas fontes oficiais. Resumos em PT-BR são adicionados manualmente — quando ainda não existir, o card indica o link para o original em inglês.',
};

const en: typeof pt = {
  metaTitle: 'Patch notes — POEfan',
  eyebrow: 'Summarized official archive',
  titleA: 'Patch notes for ',
  titleGold: 'PoE 1 and 2',
  titleB: '',
  lead:
    'The latest changes in Path of Exile and Path of Exile 2, with editorial summaries and highlights. Every item links to the original text on the official source.',
  archiveNote: 'updates tracked from official sources',
  filterGameAria: 'Filter by game',
  gameLabel: 'Game',
  all: 'All',
  filterTypeAria: 'Filter by type',
  typeLabel: 'Type',
  searchSr: 'Search patch notes',
  searchPlaceholder: 'Search by title, version, mechanic or announcement…',
  clearFilters: 'Clear filters',
  clearSearch: 'Clear search',
  resultOne: 'result',
  resultMany: 'results',
  resultIn: ' in ',
  resultsHint: 'Tip: combine game, type and search to find a specific change.',
  loadMore: 'Load more updates',
  showing: (shown: number, total: number) => `Showing ${shown} of ${total}`,
  emptyTitle: 'No updates found',
  emptyBody: 'Try another term, remove the type filter or broaden the search to both games.',
  legend:
    'New items come in automatically from the official sources. Editorial summaries are added by hand — when none exists yet, the card shows the original English excerpt and links to the official post.',
};

export function PatchNotes() {
  const { lang, gameKey } = useI18n();
  const c = lang === 'en' ? en : pt;
  usePageTitle(c.metaTitle);

  const allNews = getAllNews();
  const [searchParams, setSearchParams] = useSearchParams();
  const gameParam = searchParams.get(gameKey);
  const game: GameFilter = gameParam === 'poe1' || gameParam === 'poe2' ? gameParam : 'all';

  const [type, setType] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = useMemo(
    () =>
      allNews.filter((item) => {
        if (game !== 'all' && item.game !== game) return false;
        if (type !== 'all' && item.type !== type) return false;
        return newsMatchesQuery(item, query);
      }),
    [allNews, game, type, query],
  );

  const shown = filtered.slice(0, visible);

  const setGame = (next: GameFilter) => {
    setVisible(PAGE_SIZE);
    if (next === 'all') setSearchParams({}, { replace: true });
    else setSearchParams({ [gameKey]: next }, { replace: true });
  };

  const resetFilters = () => {
    setGame('all');
    setType('all');
    setQuery('');
    setVisible(PAGE_SIZE);
  };

  const hasActiveFilters = game !== 'all' || type !== 'all' || query.trim().length > 0;

  return (
    <>
      <section className="page-hero">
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

          <div className="archive-highlights">
            {(['poe1', 'poe2'] as Game[]).map((gameId) => {
              const latest = getLatestPatch(gameId);
              if (!latest) return null;
              return (
                <LocalLink
                  key={gameId}
                  to={`/patch-notes/${latest.slug}`}
                  className="archive-highlight panel"
                  data-game={gameId}
                >
                  <GameSigil game={gameId} size={30} />
                  <div>
                    <span className="archive-highlight__label">{GAME_META[gameId].label}</span>
                    <strong>{latest.version ? `Patch ${latest.version}` : latest.title}</strong>
                    <span className="archive-highlight__date">
                      <CalendarDays size={12} aria-hidden="true" />
                      {formatNewsDate(latest.publishedAt, lang)}
                    </span>
                  </div>
                  <ArrowRight size={17} aria-hidden="true" />
                </LocalLink>
              );
            })}
            <div className="archive-highlights__note">
              <strong>{allNews.length}</strong>
              <span>{c.archiveNote}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="filter-panel panel">
            <div className="filter-row">
              <div className="filter-group" role="group" aria-label={c.filterGameAria}>
                <span className="filter-label">{c.gameLabel}</span>
                <div className="segmented">
                  {(
                    [
                      ['all', c.all],
                      ['poe1', 'PoE 1'],
                      ['poe2', 'PoE 2'],
                    ] as Array<[GameFilter, string]>
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={`segmented__button${game === value ? ' is-active' : ''}`}
                      aria-pressed={game === value}
                      onClick={() => setGame(value)}
                    >
                      {value !== 'all' && <GameSigil game={value} size={15} />}
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group filter-group--type" role="group" aria-label={c.filterTypeAria}>
                <span className="filter-label">{c.typeLabel}</span>
                <div className="chip-filters">
                  {TYPE_OPTIONS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`chip-filter${type === value ? ' is-active' : ''}`}
                      aria-pressed={type === value}
                      onClick={() => {
                        setType(value);
                        setVisible(PAGE_SIZE);
                      }}
                    >
                      {value === 'all' ? c.all : getNewsTypeLabel(value, lang)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="filter-search-row">
              <label className="search-field">
                <Search size={17} aria-hidden="true" />
                <span className="sr-only">{c.searchSr}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setVisible(PAGE_SIZE);
                  }}
                  placeholder={c.searchPlaceholder}
                />
                {query && (
                  <button
                    type="button"
                    className="search-field__clear"
                    aria-label={c.clearSearch}
                    onClick={() => {
                      setQuery('');
                      setVisible(PAGE_SIZE);
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </label>
              {hasActiveFilters && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                  <RotateCcw size={14} aria-hidden="true" />
                  {c.clearFilters}
                </button>
              )}
            </div>
          </div>

          <div className="results-bar" aria-live="polite">
            <p>
              <strong>{filtered.length}</strong> {filtered.length === 1 ? c.resultOne : c.resultMany}
              {game !== 'all' && (
                <span>
                  {c.resultIn}
                  {GAME_META[game].label}
                </span>
              )}
              {type !== 'all' && <span> • {getNewsTypeLabel(type, lang)}</span>}
            </p>
            {hasActiveFilters && <span className="results-bar__hint">{c.resultsHint}</span>}
          </div>

          {shown.length > 0 ? (
            <>
              <div className="news-grid">
                {shown.map((item) => (
                  <NewsCard item={item} key={item.id} />
                ))}
              </div>
              {visible < filtered.length && (
                <div className="load-more">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setVisible((count) => count + PAGE_SIZE)}
                  >
                    {c.loadMore}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <span>{c.showing(shown.length, filtered.length)}</span>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state panel">
              <Search size={28} aria-hidden="true" />
              <h2>{c.emptyTitle}</h2>
              <p>{c.emptyBody}</p>
              <button type="button" className="btn btn--primary" onClick={resetFilters}>
                {c.clearFilters}
              </button>
            </div>
          )}

          <div className="archive-legend">
            <GameBadge game="poe1" />
            <GameBadge game="poe2" />
            <p>{c.legend}</p>
          </div>
        </div>
      </section>
    </>
  );
}
