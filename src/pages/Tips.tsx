import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, X } from 'lucide-react';
import type { Game, TipCategory } from '../types';
import {
  TIPS,
  TIP_CATEGORIES,
  getTipCategoryLabel,
  getTipOfTheDay,
  tipMatchesQuery,
} from '../data/tips';
import { GAME_META } from '../lib/news';
import { GameSigil } from '../components/GameSigil';
import { GameBadge } from '../components/Badges';
import { TipCard } from '../components/TipCard';
import { useI18n, usePageTitle } from '../i18n';

type GameFilter = Game | 'all';
type CategoryFilter = TipCategory | 'all';

const pt = {
  metaTitle: 'Dicas — POEfan',
  eyebrow: 'Conhecimento de liga',
  titleA: 'Dicas para sobreviver a ',
  titleGold: 'Wraeclast',
  titleB: '',
  lead:
    'Fundamentos de defesa, dano, crafting e endgame para Path of Exile 1 e 2. Nada de configurações mágicas: são os hábitos que separam um exilado morto de um exilado rico.',
  count: (total: number) => `${total} dicas editoriais`,
  filterGameAria: 'Filtrar dicas por jogo',
  gameLabel: 'Jogo',
  allGames: 'Todos',
  filterCategoryAria: 'Filtrar por categoria',
  categoryLabel: 'Categoria',
  allCategories: 'Todas',
  searchSr: 'Buscar dicas',
  searchPlaceholder: 'Buscar por defesa, crafting, flasks, Atlas…',
  clearFilters: 'Limpar filtros',
  clearSearch: 'Limpar busca',
  resultOne: 'dica',
  resultMany: 'dicas',
  hintAll: 'PoE 1 e PoE 2',
  emptyTitle: 'Nenhuma dica encontrada',
  emptyBody: 'Experimente outro termo ou remova os filtros de jogo e categoria.',
  noteEyebrow: 'Vale repetir',
  noteTitle: 'Dica vale mais que item caro.',
  noteText:
    'Builds e ligas mudam, mas fundamentos como resistências, camadas de defesa e foco no Atlas continuam valendo. Use estas dicas como checklist antes de investir em qualquer upgrade.',
};

const en: typeof pt = {
  metaTitle: 'Tips — POEfan',
  eyebrow: 'League knowledge',
  titleA: 'Tips for surviving ',
  titleGold: 'Wraeclast',
  titleB: '',
  lead:
    'Fundamentals of defense, damage, crafting and endgame for Path of Exile 1 and 2. No magic configurations: these are the habits that separate a dead exile from a rich one.',
  count: (total: number) => `${total} editorial tips`,
  filterGameAria: 'Filter tips by game',
  gameLabel: 'Game',
  allGames: 'All',
  filterCategoryAria: 'Filter by category',
  categoryLabel: 'Category',
  allCategories: 'All',
  searchSr: 'Search tips',
  searchPlaceholder: 'Search for defense, crafting, flasks, Atlas…',
  clearFilters: 'Clear filters',
  clearSearch: 'Clear search',
  resultOne: 'tip',
  resultMany: 'tips',
  hintAll: 'PoE 1 and PoE 2',
  emptyTitle: 'No tips found',
  emptyBody: 'Try another term or remove the game and category filters.',
  noteEyebrow: 'Worth repeating',
  noteTitle: 'A tip is worth more than an expensive item.',
  noteText:
    'Builds and leagues change, but fundamentals like resistances, defense layers and Atlas focus always hold up. Use these tips as a checklist before investing in any upgrade.',
};

export function Tips() {
  const { lang, gameKey } = useI18n();
  const c = lang === 'en' ? en : pt;
  usePageTitle(c.metaTitle);

  const [searchParams, setSearchParams] = useSearchParams();
  const gameParam = searchParams.get(gameKey);
  const game: GameFilter = gameParam === 'poe1' || gameParam === 'poe2' ? gameParam : 'all';

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const tipOfDay = getTipOfTheDay();

  const filtered = useMemo(
    () =>
      TIPS.filter((tip) => {
        if (game !== 'all' && tip.game !== game) return false;
        if (category !== 'all' && tip.category !== category) return false;
        return tipMatchesQuery(tip, query, lang);
      }),
    [game, category, query, lang],
  );

  const setGame = (next: GameFilter) => {
    if (next === 'all') setSearchParams({}, { replace: true });
    else setSearchParams({ [gameKey]: next }, { replace: true });
  };

  const resetFilters = () => {
    setGame('all');
    setCategory('all');
    setQuery('');
  };

  const hasActiveFilters = game !== 'all' || category !== 'all' || query.trim().length > 0;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{c.eyebrow}</span>
          <h1>
            {c.titleA}
            <span className="text-gold">{c.titleGold}</span>
            {c.titleB}
          </h1>
          <p className="page-hero__lead">{c.lead}</p>
          <div className="tips-hero-badges">
            <GameBadge game="poe1" />
            <GameBadge game="poe2" />
            <span className="tips-hero-badges__count">{c.count(TIPS.length)}</span>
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
                      ['all', c.allGames],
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

              <div className="filter-group filter-group--type" role="group" aria-label={c.filterCategoryAria}>
                <span className="filter-label">{c.categoryLabel}</span>
                <div className="chip-filters">
                  <button
                    type="button"
                    className={`chip-filter${category === 'all' ? ' is-active' : ''}`}
                    aria-pressed={category === 'all'}
                    onClick={() => setCategory('all')}
                  >
                    {c.allCategories}
                  </button>
                  {TIP_CATEGORIES.map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`chip-filter${category === value ? ' is-active' : ''}`}
                      aria-pressed={category === value}
                      onClick={() => setCategory(value)}
                    >
                      {getTipCategoryLabel(value, lang)}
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
            </p>
            <span className="results-bar__hint">
              {game === 'all' ? c.hintAll : GAME_META[game].label}
              {category !== 'all' ? ` • ${getTipCategoryLabel(category, lang)}` : ''}
            </span>
          </div>

          {filtered.length > 0 ? (
            <div className="tips-grid">
              {filtered.map((tip) => (
                <TipCard
                  key={tip.id}
                  tip={tip}
                  featured={tip.id === tipOfDay.id && !hasActiveFilters}
                />
              ))}
            </div>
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

          <div className="tips-note panel">
            <div>
              <span className="eyebrow">{c.noteEyebrow}</span>
              <h2>{c.noteTitle}</h2>
              <p>{c.noteText}</p>
            </div>
            <GameSigil game="poe2" size={64} />
          </div>
        </div>
      </section>
    </>
  );
}
