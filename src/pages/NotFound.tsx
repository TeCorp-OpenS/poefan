import { ArrowLeft, Compass } from 'lucide-react';
import { LocalLink, useI18n, usePageTitle } from '../i18n';

const pt = {
  metaTitle: 'Página não encontrada — POEfan',
  eyebrow: '404 — fora do mapa',
  title: 'Essa área ainda não foi explorada.',
  body: 'O endereço não existe ou a atualização foi removida do arquivo. Volte ao início ou consulte os patch notes mais recentes.',
  home: 'Voltar ao início',
  patchNotes: 'Ver patch notes',
};

const en: typeof pt = {
  metaTitle: 'Page not found — POEfan',
  eyebrow: '404 — off the map',
  title: "This area hasn't been explored yet.",
  body: "The address doesn't exist or the update was removed from the archive. Head back home or check the latest patch notes.",
  home: 'Back to home',
  patchNotes: 'View patch notes',
};

export function NotFound() {
  const { lang } = useI18n();
  const c = lang === 'en' ? en : pt;
  usePageTitle(c.metaTitle);

  return (
    <section className="section">
      <div className="container">
        <div className="empty-state panel empty-state--page">
          <Compass size={32} aria-hidden="true" />
          <span className="eyebrow">{c.eyebrow}</span>
          <h1>{c.title}</h1>
          <p>{c.body}</p>
          <div className="empty-state__actions">
            <LocalLink className="btn btn--primary" to="/">
              <ArrowLeft size={16} aria-hidden="true" />
              {c.home}
            </LocalLink>
            <LocalLink className="btn btn--ghost" to="/patch-notes">
              {c.patchNotes}
            </LocalLink>
          </div>
        </div>
      </div>
    </section>
  );
}
