import type { LucideIcon } from 'lucide-react';
import { Coins, GraduationCap, Hammer, Map, Shield, Swords } from 'lucide-react';
import type { Tip, TipCategory } from '../types';
import { getTipCategoryLabel, getTipText } from '../data/tips';
import { useI18n } from '../i18n';
import { GameBadge } from './Badges';

const TIP_ICONS: Record<TipCategory, LucideIcon> = {
  iniciante: GraduationCap,
  defesa: Shield,
  dano: Swords,
  crafting: Hammer,
  economia: Coins,
  endgame: Map,
};

const FEATURED_LABEL = { pt: 'Dica do dia', en: 'Tip of the day' } as const;

interface TipCardProps {
  tip: Tip;
  featured?: boolean;
  featuredLabel?: string;
}

export function TipCard({ tip, featured = false, featuredLabel }: TipCardProps) {
  const { lang } = useI18n();
  const text = getTipText(tip, lang);
  const Icon = TIP_ICONS[tip.category];
  return (
    <article className={`tip-card panel${featured ? ' tip-card--featured' : ''}`} data-game={tip.game}>
      <div className="tip-card__top">
        <span className="tip-card__icon" aria-hidden="true">
          <Icon size={19} />
        </span>
        <div className="tip-card__badges">
          {featured && <span className="badge badge--featured">{featuredLabel ?? FEATURED_LABEL[lang]}</span>}
          <GameBadge game={tip.game} short />
          <span className="badge badge--category">{getTipCategoryLabel(tip.category, lang)}</span>
        </div>
      </div>
      <h3>{text.title}</h3>
      <p>{text.body}</p>
    </article>
  );
}
