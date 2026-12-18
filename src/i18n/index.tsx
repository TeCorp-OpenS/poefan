import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { Link, useLocation, type LinkProps } from 'react-router-dom';
import type { Lang } from '../types';
import { MESSAGES, type Messages } from './messages';

/**
 * Rotas canônicas (PT) e suas equivalentes em inglês.
 * O código sempre escreve links na forma canônica (ex.: `/dicas`) e o helper
 * `lp()` converte para `/en/tips` quando o idioma atual é inglês.
 */
const PT_TO_EN_ROUTES: Array<[string, string]> = [
  ['/dicas', '/en/tips'],
  ['/atlas', '/en/atlas'],
  ['/sobre', '/en/about'],
  ['/builds', '/en/builds'],
  ['/patch-notes', '/en/patch-notes'],
  ['/', '/en'],
];

function normalizePath(path: string): string {
  if (!path) return '/';
  const withSlash = path.startsWith('/') ? path : `/${path}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, '') || '/' : withSlash;
}

function replacePrefix(path: string, from: string, to: string): string | null {
  if (from === '/') return path === '/' ? to : null;
  if (path === from) return to;
  if (path.startsWith(`${from}/`)) return to + path.slice(from.length);
  return null;
}

/** Converte qualquer rota (PT ou EN) para a rota canônica em português. */
function canonicalPath(rawPath: string): string {
  const path = normalizePath(rawPath);
  if (path === '/en') return '/';
  if (path.startsWith('/en/')) {
    const stripped = path.slice(3); // '/tips', '/patch-notes/slug', ...
    for (const [pt, en] of PT_TO_EN_ROUTES) {
      if (pt === '/') continue;
      const mapped = replacePrefix(stripped, en.slice(3), pt);
      if (mapped) return mapped;
    }
    return stripped || '/';
  }
  return path;
}

function toEnglishPath(canonical: string): string {
  for (const [pt, en] of PT_TO_EN_ROUTES) {
    const mapped = replacePrefix(canonical, pt, en);
    if (mapped) return mapped;
  }
  return `/en${canonical === '/' ? '' : canonical}`;
}

/** Converte a chave do filtro de jogo (`jogo` ↔ `game`) nas demais queries. */
function convertSearch(search: string, target: Lang): string {
  if (!search) return '';
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const from = target === 'en' ? 'jogo' : 'game';
  const to = target === 'en' ? 'game' : 'jogo';
  if (params.has(from)) {
    const value = params.get(from);
    params.delete(from);
    if (value !== null) params.set(to, value);
  }
  const out = params.toString();
  return out ? `?${out}` : '';
}

/** Localiza um caminho canônico (escrito em PT no código) para o idioma atual. */
function localizePath(to: string, lang: Lang): string {
  const queryIndex = to.indexOf('?');
  const rawPath = queryIndex >= 0 ? to.slice(0, queryIndex) : to;
  const search = queryIndex >= 0 ? to.slice(queryIndex) : '';
  const canonical = canonicalPath(rawPath);
  const path = lang === 'en' ? toEnglishPath(canonical) : canonical;
  return `${path}${convertSearch(search, lang)}`;
}

/** Caminho para trocar de idioma permanecendo na mesma página (e com a mesma query). */
function switchPathFor(pathname: string, search: string, target: Lang): string {
  const canonical = canonicalPath(pathname);
  const path = target === 'en' ? toEnglishPath(canonical) : canonical;
  const canonicalSearch = convertSearch(search, 'pt');
  return `${path}${convertSearch(canonicalSearch, target)}`;
}

interface I18nValue {
  lang: Lang;
  t: Messages;
  /** Localiza um caminho canônico em PT para o idioma atual. */
  lp: (to: string) => string;
  /** Caminho da mesma página no idioma de destino (usado pelo switch PT/EN). */
  switchPath: (target: Lang) => string;
  /** Nome localizado do parâmetro de filtro de jogo na URL. */
  gameKey: 'jogo' | 'game';
  formatNumber: (value: number) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

const NUMBER_FORMATTERS: Record<Lang, Intl.NumberFormat> = {
  pt: new Intl.NumberFormat('pt-BR'),
  en: new Intl.NumberFormat('en-US'),
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const lang: Lang =
    location.pathname === '/en' || location.pathname.startsWith('/en/') ? 'en' : 'pt';
  const t = MESSAGES[lang];

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t.meta.description);
  }, [lang, t]);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      t,
      lp: (to: string) => localizePath(to, lang),
      switchPath: (target: Lang) => switchPathFor(location.pathname, location.search, target),
      gameKey: lang === 'en' ? 'game' : 'jogo',
      formatNumber: (value: number) => NUMBER_FORMATTERS[lang].format(value),
    }),
    [lang, t, location.pathname, location.search],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n precisa estar dentro de <LanguageProvider>.');
  return ctx;
}

/** Atualiza o título do documento; ignorado quando `title` é indefinido. */
export function usePageTitle(title: string | undefined): void {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}

type LocalLinkProps = Omit<LinkProps, 'to'> & { to: string };

/** `<Link>` que aceita um caminho canônico em PT e o localiza automaticamente. */
export function LocalLink({ to, ...rest }: LocalLinkProps) {
  const { lp } = useI18n();
  return <Link to={lp(to)} {...rest} />;
}
