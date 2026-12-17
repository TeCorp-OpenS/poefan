import { ArrowRight, CalendarDays } from 'lucide-react';
import type { NewsItem } from '../types';
import { formatNewsDate, GAME_META, getNewsSummary, getSourceLabel } from '../lib/news';
import { LocalLink, useI18n } from '../i18n';
import { GameBadge, NewsTypeBadge } from './Badges';

interface NewsCardProps {
  item: NewsItem;
  compact?: boolean;
}

const pt = {
  readMore: 'Ler resumo',
  pending:
    'Publicado recentemente pela fonte oficial. O resumo em português ainda não foi adicionado — consulte o texto original em inglês no link oficial.',
};

const en: typeof pt = {
  readMore: 'Read more',
  pending: 'Recently published by the official source. Check the official link for the full text.',
};

export function NewsCard({ item, compact = false }: NewsCardProps) {
  const { lang } = useI18n();
  const c = lang === 'en' ? en : pt;
  const summary = getNewsSummary(item, lang);
  const summaryClass = `news-card__summary${
    summary.kind === 'pending'
      ? ' news-card__summary--pending'
      : summary.kind === 'original'
        ? ' news-card__summary--original'
        : ''
  }`;

  return (
    <article
      className={`news-card panel${compact ? ' news-card--compact' : ''}`}
      data-game={item.game}
    >
      <div className="news-card__top">
        <div className="news-card__badges">
          <GameBadge game={item.game} short />
          <NewsTypeBadge type={item.type} />
          {item.version && <span className="badge badge--version">v{item.version}</span>}
        </div>
        <time className="news-card__date" dateTime={item.publishedAt}>
          <CalendarDays size={13} aria-hidden="true" />
          {formatNewsDate(item.publishedAt, lang)}
        </time>
      </div>

      <h3 className="news-card__title">
        <LocalLink to={`/patch-notes/${item.slug}`} className="news-card__link">
          {item.title}
        </LocalLink>
      </h3>

      <p className={summaryClass}>{summary.text ?? c.pending}</p>

      <div className="news-card__footer">
        <span className="news-card__source">
          {compact ? GAME_META[item.game].short : getSourceLabel(item.source, lang)}
        </span>
        <span className="news-card__more" aria-hidden="true">
          {c.readMore}
          <ArrowRight size={15} />
        </span>
      </div>
    </article>
  );
}
