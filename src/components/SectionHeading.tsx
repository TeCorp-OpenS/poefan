import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { LocalLink } from '../i18n';

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Caminho canônico em PT (ex.: `/dicas`); o LocalLink localiza automaticamente. */
  linkTo?: string;
  linkLabel?: string;
  id?: string;
}

export function SectionHeading({ eyebrow, title, description, linkTo, linkLabel, id }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-heading__text">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 id={id}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {linkTo && linkLabel && (
        <LocalLink to={linkTo} className="text-link section-heading__link">
          {linkLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </LocalLink>
      )}
    </div>
  );
}
