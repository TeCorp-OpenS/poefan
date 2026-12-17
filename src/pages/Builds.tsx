import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Info, RotateCcw, Search, X } from 'lucide-react';
import type { BuildTag, Game } from '../types';
import {
  BUILDS,
  BUILD_FILTER_TAGS,
  buildMatchesQuery,
  getBuildTagLabel,
} from '../data/builds';
import { GAME_META, getLatestPatch } from '../lib/news';
import { BuildCard } from '../components/BuildCard';
import { GameBadge } from '../components/Badges';
import { GameSigil } from '../components/GameSigil';
import { useI18n, usePageTitle } from '../i18n';

type GameFilter = Game | 'all';
type TagFilter = BuildTag | 'all';

const pt = {
  metaTitle: 'Builds — POEfan',
  eyebrow: 'Arquétipos para a liga atual',
  titleA: 'Builds para ',
  titleGold: 'começar bem',
  titleB: ' em Wraeclast',
  lead:
    'Indicações editoriais de arquétipos sólidos para Path of Exile 1 e 2, com dificuldade, orçamento e pontos de atenção. Cada card leva a diretórios de builds atualizados — confirme sempre o patch antes de investir.',
  filterGameAria: 'Filtrar builds por jogo',
  gameLabel: 'Jogo',
  allGames: 'Todas',
  filterStyleAria: 'Filtrar builds por estilo',
  styleLabel: 'Estilo',
  allTags: 'Todos',
  searchSr: 'Buscar builds',
  searchPlaceholder: 'Buscar por classe, habilidade, estilo ou item…',
  clearFilters: 'Limpar filtros',
  clearSearch: 'Limpar busca',
  resultOne: 'build',
  resultMany: 'builds',
  resultIn: ' em ',
  resultsHint: 'Atualizado para os patches 3.30 e 1.0',
  emptyTitle: 'Nenhuma build encontrada',
  emptyBody: 'Tente outro estilo, remova o filtro de jogo ou busque por outra habilidade.',
  noteTitle: 'Como usar estas indicações',
  noteText:
    'Estes cards são pontos de partida, não receitas imutáveis. O meta muda com patches e ligas, e uma build pode exigir itens específicos para funcionar. Antes de investir, confira a data do guia, a liga em que ele foi feito e os requisitos de defesa. Para acompanhar o que está sendo jogado agora, consulte os diretórios abaixo.',
};

const en: typeof pt = {
  metaTitle: 'Builds — POEfan',
  eyebrow: 'Archetypes for the current league',
  titleA: 'Builds to ',
  titleGold: 'start strong',
  titleB: ' in Wraeclast',
  lead:
    'Editorial suggestions for solid archetypes in Path of Exile 1 and 2, with difficulty, budget and things to watch out for. Every card leads to up-to-date build directories — always confirm the patch before investing.',
  filterGameAria: 'Filter builds by game',
  gameLabel: 'Game',
  allGames: 'All',
  filterStyleAria: 'Filter builds by style',
  styleLabel: 'Style',
  allTags: 'All',
  searchSr: 'Search builds',
  searchPlaceholder: 'Search by class, skill, style or item…',
  clearFilters: 'Clear filters',
  clearSearch: 'Clear search',
  resultOne: 'build',
  resultMany: 'builds',
  resultIn: ' in ',
  resultsHint: 'Updated for patches 3.30 and 1.0',
  emptyTitle: 'No builds found',
  emptyBody: 'Try another style, remove the game filter or search for another skill.',
  noteTitle: 'How to use these suggestions',
  noteText:
    "These cards are starting points, not fixed recipes. The meta shifts with patches and leagues, and a build may require specific items to work. Before investing, check the guide's date, the league it was made for and its defense requirements. To see what is being played right now, check the directories below.",
};

export function Builds() {
  const { lang, gameKey } = useI18n();
  const c = lang === 'en' ? en : pt;
  usePageTitle(c.metaTitle);

  const [searchParams, setSearchParams] = useSearchParams();
  const gameParam = searchParams.get(gameKey);
  const game: GameFilter = gameParam === 'poe1' || gameParam === 'poe2' ? gameParam : 'all';

  const [tag, setTag] = useState<TagFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () =>
      BUILDS.filter((build) => {
        if (game !== 'all' && build.game !== game) return false;
        if (tag !== 'all' && !build.tags.includes(tag)) return false;
        return buildMatchesQuery(build, query, lang);
      }),
    [game, tag, query, lang],
  );

  const setGame = (next: GameFilter) => {
    if (next === 'all') setSearchParams({}, { replace: true });
    else setSearchParams({ [gameKey]: next }, { replace: true });
  };

  const resetFilters = () => {
    setGame('all');
    setTag('all');
    setQuery('');
  };

  const hasActiveFilters = game !== 'all' || tag !== 'all' || query.trim().length > 0;
  const poe1Patch = getLatestPatch('poe1');
  const poe2Patch = getLatestPatch('poe2');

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
          <div className="builds-hero-meta">
            <GameBadge game="poe1" />
            <span className="builds-hero-meta__patch">
              Patch {poe1Patch?.version ?? '3.30'} • Covens of Umbra
            </span>
            <span className="builds-hero-meta__divider" aria-hidden="true" />
            <GameBadge game="poe2" />
            <span className="builds-hero-meta__patch">
              Patch {poe2Patch?.version ?? '1.0.0'} • Conquerors of Wraeclast
            </span>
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

              <div className="filter-group filter-group--type" role="group" aria-label={c.filterStyleAria}>
                <span className="filter-label">{c.styleLabel}</span>
                <div className="chip-filters">
                  <button
                    type="button"
                    className={`chip-filter${tag === 'all' ? ' is-active' : ''}`}
                    aria-pressed={tag === 'all'}
                    onClick={() => setTag('all')}
                  >
                    {c.allTags}
                  </button>
                  {BUILD_FILTER_TAGS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`chip-filter${tag === value ? ' is-active' : ''}`}
                      aria-pressed={tag === value}
                      onClick={() => setTag(value)}
                    >
                      {getBuildTagLabel(value, lang)}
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
              {game !== 'all' && (
                <span>
                  {c.resultIn}
                  {GAME_META[game].label}
                </span>
              )}
              {tag !== 'all' && <span> • {getBuildTagLabel(tag, lang)}</span>}
            </p>
            <span className="results-bar__hint">{c.resultsHint}</span>
          </div>

          {filtered.length > 0 ? (
            <div className="build-grid">
              {filtered.map((build) => (
                <BuildCard build={build} key={build.id} />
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

          <div className="builds-note panel">
            <Info size={20} aria-hidden="true" />
            <div>
              <h2>{c.noteTitle}</h2>
              <p>{c.noteText}</p>
              <div className="builds-note__links">
                <a
                  className="text-link"
                  href="https://maxroll.gg/poe/build-guides"
                  target="_blank"
                  rel="noreferrer"
                >
                  Maxroll — PoE 1
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a
                  className="text-link"
                  href="https://maxroll.gg/poe2/build-guides"
                  target="_blank"
                  rel="noreferrer"
                >
                  Maxroll — PoE 2
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a
                  className="text-link"
                  href="https://poe.ninja/builds"
                  target="_blank"
                  rel="noreferrer"
                >
                  poe.ninja — PoE 1
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a
                  className="text-link"
                  href="https://poe.ninja/poe2/builds"
                  target="_blank"
                  rel="noreferrer"
                >
                  poe.ninja — PoE 2
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
