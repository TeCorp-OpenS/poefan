import type { Game, NewsType } from '../types';
import { GAME_META, getNewsTypeLabel } from '../lib/news';
import { useI18n } from '../i18n';
import { GameSigil } from './GameSigil';

export function GameBadge({ game, short = false }: { game: Game; short?: boolean }) {
  return (
    <span className={`badge badge--game badge--${game}`}>
      <GameSigil game={game} size={13} />
      {short ? GAME_META[game].short : GAME_META[game].label}
    </span>
  );
}

export function NewsTypeBadge({ type }: { type: NewsType }) {
  const { lang } = useI18n();
  return (
    <span className={`badge badge--news badge--news-${type}`}>{getNewsTypeLabel(type, lang)}</span>
  );
}
