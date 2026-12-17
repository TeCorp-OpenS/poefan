import { useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  ExternalLink,
  Info,
  ScrollText,
} from 'lucide-react';
import {
  formatNewsDate,
  formatNewsDateTime,
  getEditorialSummary,
  getNewsBySlug,
  getNewsHighlights,
  getNewsTypeLabel,
  getRelatedNews,
  getSourceLabel,
  GAME_META,
} from '../lib/news';
import { GameBadge, NewsTypeBadge } from '../components/Badges';
import { GameSigil } from '../components/GameSigil';
import { LocalLink, useI18n, usePageTitle } from '../i18n';
import { NotFound } from './NotFound';

const pt = {
  breadcrumbAria: 'Trilha de navegação',
  home: 'Início',
  patchNotes: 'Patch notes',
  originalMeta: 'Original em inglês',
  summaryEyebrow: 'Resumo em português',
  summaryTitle: 'O que você precisa saber',
  pendingNote:
    'Este item acabou de ser sincronizado das fontes oficiais e ainda não recebeu um resumo em português. O título e o trecho original estão disponíveis abaixo, com o link para o texto completo.',
  highlightsTitle: 'Destaques',
  originalEyebrow: 'Original em inglês',
  sourceEyebrow: 'Direto da fonte oficial',
  originalOnlyNote: '',
  noExcerpt:
    'O trecho original não está armazenado neste arquivo. O patch note completo, em inglês, está disponível na fonte oficial.',
  readOfficial: 'Ler o texto completo no site oficial',
  sourcePrefix: 'Fonte:',
  disclaimer:
    'Resumos e destaques são editoriais e podem omitir detalhes. Em caso de divergência, vale sempre o patch note oficial em inglês. Última verificação:',
  detailsTitle: 'Detalhes',
  gameLabel: 'Jogo',
  typeLabel: 'Tipo',
  versionLabel: 'Versão',
  publishedLabel: 'Publicado',
  sourceLabel: 'Fonte',
  relatedTitle: 'Continue lendo',
  allPatchNotes: 'Ver todos os patch notes',
  ctaTitle: 'Precisa de uma pausa?',
  ctaText: 'Troque os mapas pela arena e tente bater seu recorde no mini-game da home.',
  ctaButton: 'Voltar ao início',
};

const en: typeof pt = {
  breadcrumbAria: 'Breadcrumb',
  home: 'Home',
  patchNotes: 'Patch notes',
  originalMeta: 'Original in English',
  summaryEyebrow: 'Editorial summary',
  summaryTitle: 'What you need to know',
  pendingNote:
    'This item was just synced from the official source and does not have an editorial summary yet. The original title and excerpt are available below, along with a link to the full text.',
  highlightsTitle: 'Highlights',
  originalEyebrow: 'Original English text',
  sourceEyebrow: 'Straight from the official source',
  originalOnlyNote:
    'This item was just synced from the official source and has not been reviewed by our editors yet. Here is the original excerpt:',
  noExcerpt:
    'The original excerpt is not stored in this archive. The full patch note, in English, is available on the official source.',
  readOfficial: 'Read the full text on the official site',
  sourcePrefix: 'Source:',
  disclaimer:
    'Summaries and highlights are editorial and may omit details. In case of divergence, the official patch note always prevails. Last checked:',
  detailsTitle: 'Details',
  gameLabel: 'Game',
  typeLabel: 'Type',
  versionLabel: 'Version',
  publishedLabel: 'Published',
  sourceLabel: 'Source',
  relatedTitle: 'Keep reading',
  allPatchNotes: 'See all patch notes',
  ctaTitle: 'Need a break?',
  ctaText: 'Swap the maps for the arena and try to beat your best score in the mini-game on the home page.',
  ctaButton: 'Back to home',
};

export function PatchNoteDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useI18n();
  const c = lang === 'en' ? en : pt;
  const item = slug ? getNewsBySlug(slug) : undefined;
  usePageTitle(item ? `${item.title} — POEfan` : undefined);

  if (!item) return <NotFound />;

  const related = getRelatedNews(item, 3);
  const editorialSummary = getEditorialSummary(item, lang);
  const highlights = getNewsHighlights(item, lang);
  const showEditorialSection = Boolean(editorialSummary) || lang === 'pt';
  const originalFromSource = !showEditorialSection;

  return (
    <section className="article-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label={c.breadcrumbAria}>
          <LocalLink to="/">{c.home}</LocalLink>
          <ChevronRight size={13} aria-hidden="true" />
          <LocalLink to="/patch-notes">{c.patchNotes}</LocalLink>
          <ChevronRight size={13} aria-hidden="true" />
          <span>{item.version ? `Patch ${item.version}` : getNewsTypeLabel(item.type, lang)}</span>
        </nav>

        <header className="article-head">
          <div className="article-head__badges">
            <GameBadge game={item.game} />
            <NewsTypeBadge type={item.type} />
            {item.version && <span className="badge badge--version">v{item.version}</span>}
          </div>
          <h1>{item.title}</h1>
          <div className="article-meta">
            <span>
              <CalendarDays size={14} aria-hidden="true" />
              <time dateTime={item.publishedAt}>{formatNewsDateTime(item.publishedAt, lang)}</time>
            </span>
            <span className="article-meta__dot" aria-hidden="true" />
            <span>{getSourceLabel(item.source, lang)}</span>
            <span className="article-meta__dot" aria-hidden="true" />
            <span>{c.originalMeta}</span>
          </div>
        </header>

        <div className="article-layout">
          <article className="article-body panel">
            {showEditorialSection && (
              <section className="article-section" aria-labelledby="resumo-title">
                <span className="eyebrow">{c.summaryEyebrow}</span>
                <h2 id="resumo-title">{c.summaryTitle}</h2>
                {editorialSummary ? (
                  <p className="article-lead">{editorialSummary}</p>
                ) : (
                  <p className="article-note">{c.pendingNote}</p>
                )}

                {highlights.length > 0 && (
                  <div className="highlight-list">
                    <h3>{c.highlightsTitle}</h3>
                    <ul>
                      {highlights.map((highlight) => (
                        <li key={highlight}>
                          <span className="highlight-list__icon" aria-hidden="true">
                            <Check size={14} />
                          </span>
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            <section className="original-block" aria-labelledby="original-title">
              <div className="original-block__head">
                <span className="eyebrow">
                  {originalFromSource ? c.sourceEyebrow : c.originalEyebrow}
                </span>
                <span className="badge badge--language">EN</span>
              </div>
              <h2 id="original-title">{item.title}</h2>
              {originalFromSource && item.originalExcerpt && (
                <p className="article-note">{c.originalOnlyNote}</p>
              )}
              {item.originalExcerpt ? <blockquote>{item.originalExcerpt}</blockquote> : <p>{c.noExcerpt}</p>}
              <a className="btn btn--primary" href={item.url} target="_blank" rel="noreferrer">
                {c.readOfficial}
                <ExternalLink size={16} aria-hidden="true" />
              </a>
              <p className="original-block__source">
                {c.sourcePrefix} {getSourceLabel(item.source, lang)} • {GAME_META[item.game].label}
              </p>
            </section>

            <div className="article-disclaimer">
              <Info size={17} aria-hidden="true" />
              <p>
                {c.disclaimer} {formatNewsDate(item.publishedAt, lang)}.
              </p>
            </div>
          </article>

          <aside className="article-sidebar">
            <div className="sidebar-card panel">
              <h2>{c.detailsTitle}</h2>
              <dl className="detail-list">
                <div>
                  <dt>{c.gameLabel}</dt>
                  <dd>
                    <GameSigil game={item.game} size={16} />
                    {GAME_META[item.game].label}
                  </dd>
                </div>
                <div>
                  <dt>{c.typeLabel}</dt>
                  <dd>{getNewsTypeLabel(item.type, lang)}</dd>
                </div>
                {item.version && (
                  <div>
                    <dt>{c.versionLabel}</dt>
                    <dd>{item.version}</dd>
                  </div>
                )}
                <div>
                  <dt>{c.publishedLabel}</dt>
                  <dd>{formatNewsDate(item.publishedAt, lang)}</dd>
                </div>
                <div>
                  <dt>{c.sourceLabel}</dt>
                  <dd>{getSourceLabel(item.source, lang)}</dd>
                </div>
              </dl>
            </div>

            {related.length > 0 && (
              <div className="sidebar-card panel">
                <h2>{c.relatedTitle}</h2>
                <ul className="related-list">
                  {related.map((entry) => (
                    <li key={entry.id}>
                      <LocalLink to={`/patch-notes/${entry.slug}`} className="related-item">
                        <span className="related-item__meta">
                          {entry.version ? `Patch ${entry.version}` : getNewsTypeLabel(entry.type, lang)}
                          <span aria-hidden="true">•</span>
                          {formatNewsDate(entry.publishedAt, lang)}
                        </span>
                        <strong>{entry.title}</strong>
                        <ArrowRight size={15} aria-hidden="true" />
                      </LocalLink>
                    </li>
                  ))}
                </ul>
                <LocalLink className="text-link sidebar-card__all" to="/patch-notes">
                  {c.allPatchNotes}
                  <ArrowRight size={15} aria-hidden="true" />
                </LocalLink>
              </div>
            )}

            <div className="sidebar-card panel sidebar-card--cta">
              <ScrollText size={22} aria-hidden="true" />
              <h2>{c.ctaTitle}</h2>
              <p>{c.ctaText}</p>
              <LocalLink className="btn btn--ghost btn--sm" to="/">
                <ArrowLeft size={14} aria-hidden="true" />
                {c.ctaButton}
              </LocalLink>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
