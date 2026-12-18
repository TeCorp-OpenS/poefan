import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Gamepad2,
  ScrollText,
  Sparkles,
  Swords,
} from 'lucide-react';
import type { Game } from '../types';
import {
  formatNewsDate,
  GAME_META,
  getAllNews,
  getLatestByGame,
  getLatestPatch,
  getNewsTypeLabel,
} from '../lib/news';
import { TIPS, getTipOfTheDay } from '../data/tips';
import { BUILDS } from '../data/builds';
import {
  CASTLES,
  CASTLE_SNAPSHOT,
  formatRelativeTime,
  getFactionMeta,
  getFactionStats,
  getFrontlineCount,
} from '../lib/castles';
import { GameSigil } from '../components/GameSigil';
import { NewsCard } from '../components/NewsCard';
import { TipCard } from '../components/TipCard';
import { BuildCard } from '../components/BuildCard';
import { SectionHeading } from '../components/SectionHeading';
import { DodgeGameSection } from '../components/DodgeGameSection';
import { scrollToMinigame } from '../lib/scroll';
import { LocalLink, useI18n, usePageTitle } from '../i18n';

const HOME_BUILD_IDS = [
  'poe1-archmage-hierophant',
  'poe2-spark-archmage-stormweaver',
  'poe2-duelist-knight',
];

const pt = {
  metaTitle: 'POEfan — Patch notes, dicas e builds de Path of Exile 1 e 2',
  heroEyebrow: 'O arquivo do exilado',
  heroTitleA: 'Tudo o que um ',
  heroTitleGold: 'Exilado',
  heroTitleB: ' precisa, em um só lugar.',
  heroLead:
    'Patch notes de Path of Exile 1 e 2 resumidos em português, dicas que valem moeda, indicações de builds para cada estilo — e um mini-game para descansar entre mapas.',
  heroPatchNotes: 'Ver últimos patch notes',
  heroPlay: 'Jogar mini-game',
  statsAria: 'Conteúdo do site',
  statGames: 'jogos cobertos',
  statUpdates: 'atualizações no arquivo',
  statTips: 'dicas úteis',
  statBuilds: 'indicações de builds',
  panelLive: 'Monitorado nas fontes oficiais',
  panelRead: 'Ler resumo',
  panelSources: 'Fontes: GGG, fóruns oficiais e Steam',
  panelAll: 'Ver todos',
  panelBadge: 'Atualizado com as fontes oficiais',
  updatesEyebrow: 'Sempre em dia',
  updatesTitleA: 'Últimos ',
  updatesTitleGold: 'patch notes',
  updatesTitleB: ' e anúncios',
  updatesDesc:
    'O que mudou em Wraeclast, separado por jogo. Resumos editoriais em português com link para o texto original em inglês.',
  updatesLink: 'Ver arquivo completo',
  seeAll: 'Ver tudo',
  tipsEyebrow: 'Conhecimento de liga',
  tipsTitleA: 'Dicas que valem ',
  tipsTitleGold: 'moeda',
  tipsTitleB: '',
  tipsDesc:
    'Fundamentos que continuam valendo entre ligas — e detalhes que só quem já morreu para eles conhece.',
  tipsLink: 'Ver todas as dicas',
  tipsTeaserTitle: 'Mais dicas para PoE 1 e 2',
  tipsTeaserText: 'Filtre por jogo, categoria e nível de experiência.',
  buildsEyebrow: 'Escolha seu caminho',
  buildsTitleA: 'Builds para ',
  buildsTitleGold: 'começar bem',
  buildsTitleB: '',
  buildsDesc:
    'Arquétipos sólidos para a liga atual, com dificuldade, orçamento e pontos de atenção. Links levam a diretórios de builds atualizados.',
  buildsLink: 'Explorar todas as builds',
  footnoteA:
    'As indicações são arquétipos editoriais. Confira sempre se o guia escolhido foi atualizado para o patch ',
  footnotePatch1: '3.30',
  footnoteMid: ' ou ',
  footnotePatch2: '1.0',
  footnoteB: ' antes de investir suas moedas.',
  closingEyebrow: 'Boa sorte, exilado',
  closingTitle: 'Que seus drops sejam raros e seus deaths, zero.',
  closingText:
    'O arquivo está aberto. Explore as mudanças da liga, prepare sua próxima build e volte para a arena quando precisar de uma pausa.',
  closingBuild: 'Escolher uma build',
  closingPlay: 'Jogar de novo',
  atlasEyebrow: 'Atlas vivo • dados oficiais',
  atlasTitleA: 'A guerra dos castelos, ',
  atlasTitleGold: 'atualizada sozinha',
  atlasTitleB: '.',
  atlasText:
    'Ezomyte, Maraketh e Karui disputam os castelos de Conquerors of Wraeclast. Veja o mapa interativo, quem controla cada castelo e as leituras recalculadas a cada snapshot.',
  atlasCta: 'Abrir o Atlas Vivo',
  atlasUpdated: 'Última mudança no snapshot:',
  atlasCommanders: 'comandantes',
  atlasFoot: (castles: number, commanders: string, frontline: number) =>
    `${castles} castelos • ${commanders} comandantes • ${frontline} na fronteira`,
};

const en: typeof pt = {
  metaTitle: 'POEfan — Patch notes, tips and builds for Path of Exile 1 and 2',
  heroEyebrow: "The exile's archive",
  heroTitleA: 'Everything an ',
  heroTitleGold: 'Exile',
  heroTitleB: ' needs, all in one place.',
  heroLead:
    'Path of Exile 1 and 2 patch notes with clear editorial summaries, tips worth their weight in currency, build suggestions for every playstyle — and a mini-game to unwind between maps.',
  heroPatchNotes: 'See latest patch notes',
  heroPlay: 'Play mini-game',
  statsAria: 'Site content',
  statGames: 'games covered',
  statUpdates: 'updates in the archive',
  statTips: 'useful tips',
  statBuilds: 'build suggestions',
  panelLive: 'Monitored from official sources',
  panelRead: 'Read more',
  panelSources: 'Sources: GGG, official forums and Steam',
  panelAll: 'View all',
  panelBadge: 'Updated from official sources',
  updatesEyebrow: 'Always up to date',
  updatesTitleA: 'Latest ',
  updatesTitleGold: 'patch notes',
  updatesTitleB: ' and announcements',
  updatesDesc:
    'What changed in Wraeclast, split by game. Editorial summaries with links to the original posts on the official sources.',
  updatesLink: 'View full archive',
  seeAll: 'See all',
  tipsEyebrow: 'League knowledge',
  tipsTitleA: 'Tips worth ',
  tipsTitleGold: 'currency',
  tipsTitleB: '',
  tipsDesc:
    'Fundamentals that hold up from league to league — and details only those who have already died to them know.',
  tipsLink: 'See all tips',
  tipsTeaserTitle: 'More tips for PoE 1 and 2',
  tipsTeaserText: 'Filter by game, category and experience level.',
  buildsEyebrow: 'Choose your path',
  buildsTitleA: 'Builds to ',
  buildsTitleGold: 'start strong',
  buildsTitleB: '',
  buildsDesc:
    'Solid archetypes for the current league, with difficulty, budget and things to watch out for. Links lead to up-to-date build directories.',
  buildsLink: 'Explore all builds',
  footnoteA:
    'These suggestions are editorial archetypes. Always check that the guide you pick is updated for patch ',
  footnotePatch1: '3.30',
  footnoteMid: ' or ',
  footnotePatch2: '1.0',
  footnoteB: ' before investing your currency.',
  closingEyebrow: 'Good luck, exile',
  closingTitle: 'May your drops be rare and your deaths zero.',
  closingText:
    'The archive is open. Explore the league changes, prepare your next build and come back to the arena whenever you need a break.',
  closingBuild: 'Pick a build',
  closingPlay: 'Play again',
  atlasEyebrow: 'Live Atlas • official data',
  atlasTitleA: 'The castle war, ',
  atlasTitleGold: 'updated by itself',
  atlasTitleB: '.',
  atlasText:
    'Ezomyte, Maraketh and Karui fight over the castles of Conquerors of Wraeclast. Explore the interactive map, see who holds each castle and read the insights recalculated on every snapshot.',
  atlasCta: 'Open the Live Atlas',
  atlasUpdated: 'Latest snapshot change:',
  atlasCommanders: 'commanders',
  atlasFoot: (castles: number, commanders: string, frontline: number) =>
    `${castles} castles • ${commanders} commanders • ${frontline} on the frontline`,
};

export function Home() {
  const location = useLocation();
  const handledScrollState = useRef(false);
  const { lang, formatNumber } = useI18n();
  const c = lang === 'en' ? en : pt;
  usePageTitle(c.metaTitle);

  // Links antigos/atalhos como `#/minigame` redirecionam para a home com
  // `state.scrollTo = 'minigame'`; rola até a arena uma única vez.
  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null;
    if (state?.scrollTo !== 'minigame' || handledScrollState.current) return;
    handledScrollState.current = true;
    const frame = requestAnimationFrame(() => scrollToMinigame({ instant: true }));
    return () => cancelAnimationFrame(frame);
  }, [location.state]);

  const allNews = getAllNews();
  const poe1News = getLatestByGame('poe1', 3);
  const poe2News = getLatestByGame('poe2', 3);
  const latestPatches = (['poe1', 'poe2'] as Game[])
    .map((game) => getLatestPatch(game))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const tipOfDay = getTipOfTheDay();
  const sideTips = TIPS.filter((tip) => tip.highlight && tip.id !== tipOfDay.id).slice(0, 2);
  const homeBuilds = BUILDS.filter((build) => HOME_BUILD_IDS.includes(build.id));

  const factionStats = getFactionStats();
  const totalCommanders = CASTLES.reduce((sum, castle) => sum + castle.commanders, 0);
  const atlasTime = CASTLE_SNAPSHOT.meta.lastUpdate ?? CASTLE_SNAPSHOT.meta.fetchedAt;
  const frontlineCount = getFrontlineCount();

  return (
    <>
      <section className="hero">
        <div className="hero__glow" aria-hidden="true" />
        <div className="container hero__grid">
          <div className="hero__content">
            <span className="eyebrow">
              <span className="live-dot" aria-hidden="true" />
              {c.heroEyebrow}
            </span>
            <h1>
              {c.heroTitleA}
              <span className="text-gold">{c.heroTitleGold}</span>
              {c.heroTitleB}
            </h1>
            <p className="hero__lead">{c.heroLead}</p>
            <div className="hero__actions">
              <LocalLink className="btn btn--primary" to="/patch-notes">
                <ScrollText size={17} aria-hidden="true" />
                {c.heroPatchNotes}
              </LocalLink>
              <button type="button" className="btn btn--ghost" onClick={() => scrollToMinigame()}>
                <Gamepad2 size={17} aria-hidden="true" />
                {c.heroPlay}
              </button>
            </div>
            <div className="hero__stats" aria-label={c.statsAria}>
              <div className="hero-stat">
                <strong>2</strong>
                <span>{c.statGames}</span>
              </div>
              <div className="hero-stat">
                <strong>{allNews.length}</strong>
                <span>{c.statUpdates}</span>
              </div>
              <div className="hero-stat">
                <strong>{TIPS.length}</strong>
                <span>{c.statTips}</span>
              </div>
              <div className="hero-stat">
                <strong>{BUILDS.length}</strong>
                <span>{c.statBuilds}</span>
              </div>
            </div>
          </div>

          <div className="hero__visual">
            <div className="hero__sigil" aria-hidden="true">
              <GameSigil game="poe1" size={300} />
            </div>
            <div className="hero-panel panel">
              <div className="hero-panel__head">
                <span className="live-label">
                  <span className="live-dot" aria-hidden="true" />
                  {c.panelLive}
                </span>
                <span className="hero-panel__stamp">PT-BR + EN</span>
              </div>

              <div className="hero-patch-list">
                {latestPatches.map((item) => (
                  <LocalLink
                    key={item.id}
                    to={`/patch-notes/${item.slug}`}
                    className="hero-patch"
                    data-game={item.game}
                  >
                    <div className="hero-patch__head">
                      <div className="hero-patch__game">
                        <GameSigil game={item.game} size={26} />
                        <div>
                          <span>{GAME_META[item.game].label}</span>
                          <small>{GAME_META[item.game].tagline}</small>
                        </div>
                      </div>
                      <span className="hero-patch__version">
                        {item.version ? `v${item.version}` : getNewsTypeLabel(item.type, lang)}
                      </span>
                    </div>
                    <p className="hero-patch__title">{item.title}</p>
                    <div className="hero-patch__meta">
                      <span>{formatNewsDate(item.publishedAt, lang)}</span>
                      <span className="hero-patch__more">
                        {c.panelRead}
                        <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </div>
                  </LocalLink>
                ))}
              </div>

              <div className="hero-panel__footer">
                <span>{c.panelSources}</span>
                <LocalLink to="/patch-notes" className="text-link">
                  {c.panelAll}
                  <ArrowRight size={15} aria-hidden="true" />
                </LocalLink>
              </div>
            </div>
            <div className="hero-panel__badge" aria-hidden="true">
              <Sparkles size={15} />
              <span>{c.panelBadge}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-atlas" aria-labelledby="home-atlas-title">
        <div className="container">
          <div className="home-atlas__panel panel">
            <div className="home-atlas__copy">
              <span className="eyebrow">
                <span className="live-dot" aria-hidden="true" />
                {c.atlasEyebrow}
              </span>
              <h2 id="home-atlas-title">
                {c.atlasTitleA}
                <span className="text-gold">{c.atlasTitleGold}</span>
                {c.atlasTitleB}
              </h2>
              <p>{c.atlasText}</p>
              <div className="home-atlas__actions">
                <LocalLink className="btn btn--primary" to="/atlas">
                  <Compass size={17} aria-hidden="true" />
                  {c.atlasCta}
                </LocalLink>
                <span className="home-atlas__updated">
                  {c.atlasUpdated} {formatRelativeTime(atlasTime, lang)}
                </span>
              </div>
            </div>

            <div className="home-atlas__board">
              {factionStats.map((stat) => {
                const meta = getFactionMeta(stat.faction);
                return (
                  <div className="home-atlas__faction" key={stat.faction}>
                    <div className="home-atlas__faction-head">
                      <span style={{ color: meta.color }}>{meta.label}</span>
                      <strong>{formatNumber(stat.castles)}</strong>
                    </div>
                    <div className="home-atlas__bar" aria-hidden="true">
                      <span
                        style={{
                          width: `${Math.max(2, Math.round(stat.share * 100))}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                    <small>
                      {formatNumber(stat.commanders)} {c.atlasCommanders}
                    </small>
                  </div>
                );
              })}
              <p className="home-atlas__foot">
                {c.atlasFoot(CASTLES.length, formatNumber(totalCommanders), frontlineCount)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="updates-title">
        <div className="container">
          <SectionHeading
            eyebrow={c.updatesEyebrow}
            title={
              <>
                {c.updatesTitleA}
                <span className="text-gold">{c.updatesTitleGold}</span>
                {c.updatesTitleB}
              </>
            }
            description={c.updatesDesc}
            linkTo="/patch-notes"
            linkLabel={c.updatesLink}
            id="updates-title"
          />

          <div className="game-columns">
            {(['poe1', 'poe2'] as Game[]).map((game) => {
              const news = game === 'poe1' ? poe1News : poe2News;
              return (
                <div className="game-column" key={game} data-game={game}>
                  <div className="game-column__head">
                    <div className="game-column__title">
                      <GameSigil game={game} size={34} />
                      <div>
                        <span className="game-column__game">{GAME_META[game].label}</span>
                        <span className="game-column__tagline">{GAME_META[game].tagline}</span>
                      </div>
                    </div>
                    <LocalLink className="text-link" to={`/patch-notes?jogo=${game}`}>
                      {c.seeAll}
                      <ArrowRight size={15} aria-hidden="true" />
                    </LocalLink>
                  </div>
                  <div className="game-column__list">
                    {news.map((item) => (
                      <NewsCard item={item} compact key={item.id} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <DodgeGameSection />

      <section className="section section--muted" aria-labelledby="tips-title">
        <div className="container">
          <SectionHeading
            eyebrow={c.tipsEyebrow}
            title={
              <>
                {c.tipsTitleA}
                <span className="text-gold">{c.tipsTitleGold}</span>
                {c.tipsTitleB}
              </>
            }
            description={c.tipsDesc}
            linkTo="/dicas"
            linkLabel={c.tipsLink}
            id="tips-title"
          />

          <div className="tips-layout">
            <TipCard tip={tipOfDay} featured />
            <div className="tips-layout__side">
              {sideTips.map((tip) => (
                <TipCard tip={tip} key={tip.id} />
              ))}
              <LocalLink to="/dicas" className="tip-teaser panel">
                <BookOpen size={22} aria-hidden="true" />
                <div>
                  <strong>{c.tipsTeaserTitle}</strong>
                  <span>{c.tipsTeaserText}</span>
                </div>
                <ArrowRight size={18} aria-hidden="true" />
              </LocalLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="builds-title">
        <div className="container">
          <SectionHeading
            eyebrow={c.buildsEyebrow}
            title={
              <>
                {c.buildsTitleA}
                <span className="text-gold">{c.buildsTitleGold}</span>
                {c.buildsTitleB}
              </>
            }
            description={c.buildsDesc}
            linkTo="/builds"
            linkLabel={c.buildsLink}
            id="builds-title"
          />

          <div className="build-grid build-grid--home">
            {homeBuilds.map((build) => (
              <BuildCard build={build} compact key={build.id} />
            ))}
          </div>

          <div className="section-footnote">
            <Swords size={16} aria-hidden="true" />
            <p>
              {c.footnoteA}
              <strong>{c.footnotePatch1}</strong>
              {c.footnoteMid}
              <strong>{c.footnotePatch2}</strong>
              {c.footnoteB}
            </p>
          </div>
        </div>
      </section>

      <section className="closing-band">
        <div className="container">
          <div className="closing-band__inner panel">
            <div>
              <span className="eyebrow">{c.closingEyebrow}</span>
              <h2>{c.closingTitle}</h2>
              <p>{c.closingText}</p>
            </div>
            <div className="closing-band__actions">
              <LocalLink className="btn btn--primary" to="/builds">
                <Swords size={17} aria-hidden="true" />
                {c.closingBuild}
              </LocalLink>
              <button type="button" className="btn btn--ghost" onClick={() => scrollToMinigame()}>
                <Gamepad2 size={17} aria-hidden="true" />
                {c.closingPlay}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
