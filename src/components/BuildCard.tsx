import { ArrowRight, ArrowUpRight, Check, TriangleAlert } from 'lucide-react';
import type { Build } from '../types';
import {
  formatBuildVerified,
  getBuildBudgetLabel,
  getBuildDifficultyLabel,
  getBuildLinkLabel,
  getBuildTagLabel,
  getBuildText,
} from '../data/builds';
import { GAME_META } from '../lib/news';
import { LocalLink, useI18n } from '../i18n';
import { GameBadge } from './Badges';

interface BuildCardProps {
  build: Build;
  compact?: boolean;
}

const pt = {
  newBadge: 'Novo na 1.0',
  difficulty: 'Dificuldade',
  budget: 'Orçamento',
  pros: 'Pontos fortes',
  cons: 'Fique atento',
  keyItems: 'Itens e focos-chave',
  viewBuilds: (game: string) => `Ver builds de ${game}`,
  guides: 'Guias atualizados',
  verified: (date: string, patch: string) =>
    `Verificado em ${date} • Patch ${patch}. Os links levam a diretórios e buscas atualizadas — confirme se o guia é da liga atual antes de investir.`,
};

const en: typeof pt = {
  newBadge: 'New in 1.0',
  difficulty: 'Difficulty',
  budget: 'Budget',
  pros: 'Strengths',
  cons: 'Watch out',
  keyItems: 'Key items and focus',
  viewBuilds: (game: string) => `See ${game} builds`,
  guides: 'Up-to-date guides',
  verified: (date: string, patch: string) =>
    `Verified ${date} • Patch ${patch}. Links lead to up-to-date directories and searches — confirm the guide is for the current league before investing.`,
};

function monogram(build: Build): string {
  const cls = build.className.trim();
  const asc = build.ascendancy.trim();
  if (cls.toLowerCase() === 'duelist' || cls.toLowerCase() === 'shadow') {
    return cls.slice(0, 1).toUpperCase();
  }
  return `${cls.slice(0, 1)}${asc.slice(0, 1)}`.toUpperCase();
}

export function BuildCard({ build, compact = false }: BuildCardProps) {
  const { lang } = useI18n();
  const c = lang === 'en' ? en : pt;
  const text = getBuildText(build, lang);
  const verified = formatBuildVerified(build.verifiedAt, lang);

  return (
    <article className={`build-card panel${compact ? ' build-card--compact' : ''}`} data-game={build.game}>
      <div className="build-card__head">
        <div className="build-card__badges">
          <GameBadge game={build.game} short />
          {build.isNew && <span className="badge badge--new">{c.newBadge}</span>}
        </div>
        <span className="build-card__patch">Patch {build.patch}</span>
      </div>

      <div className="build-card__identity">
        <span className="build-card__monogram" aria-hidden="true">
          {monogram(build)}
        </span>
        <div>
          <h3>{build.title}</h3>
          <p className="build-card__class">
            {build.className} <span aria-hidden="true">•</span> {build.ascendancy}
          </p>
        </div>
      </div>

      <p className="build-card__style">{text.playstyle}</p>
      <p className="build-card__summary">{text.summary}</p>

      <div className="build-card__meta">
        <span className="meta-pill">
          <span>{c.difficulty}</span>
          <strong>{getBuildDifficultyLabel(build.difficulty, lang)}</strong>
        </span>
        <span className="meta-pill">
          <span>{c.budget}</span>
          <strong>{getBuildBudgetLabel(build.budget, lang)}</strong>
        </span>
      </div>

      {!compact && (
        <>
          <div className="build-card__lists">
            <div>
              <h4>
                <Check size={15} aria-hidden="true" />
                {c.pros}
              </h4>
              <ul>
                {text.pros.map((pro) => (
                  <li key={pro}>{pro}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>
                <TriangleAlert size={15} aria-hidden="true" />
                {c.cons}
              </h4>
              <ul>
                {text.cons.map((con) => (
                  <li key={con}>{con}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="build-card__keys">
            <h4>{c.keyItems}</h4>
            <div className="chip-row">
              {text.keyItems.map((keyItem) => (
                <span className="chip" key={keyItem}>
                  {keyItem}
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="build-card__tags">
        {build.tags.map((tag) => (
          <span className="tag" key={tag}>
            #{getBuildTagLabel(tag, lang)}
          </span>
        ))}
      </div>

      <footer className="build-card__footer">
        {compact ? (
          <>
            <LocalLink className="text-link" to={`/builds?jogo=${build.game}`}>
              {c.viewBuilds(GAME_META[build.game].short)}
              <ArrowRight size={15} aria-hidden="true" />
            </LocalLink>
            <a
              className="text-link text-link--muted"
              href={build.links[0].url}
              target="_blank"
              rel="noreferrer"
            >
              {c.guides}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </>
        ) : (
          <div className="build-card__links">
            {build.links.map((link, index) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className={`btn btn--sm ${index === 0 ? 'btn--primary' : 'btn--ghost'}`}
              >
                {getBuildLinkLabel(link.kind, lang)}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </footer>

      {!compact && <p className="build-card__verified">{c.verified(verified, build.patch)}</p>}
    </article>
  );
}
