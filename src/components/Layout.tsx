import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { LanguageSwitch } from './LanguageSwitch';
import { useI18n } from '../i18n';

const NAV_ITEMS = [
  { to: '/', key: 'home', end: true },
  { to: '/patch-notes', key: 'patchNotes', end: false },
  { to: '/dicas', key: 'tips', end: false },
  { to: '/atlas', key: 'atlas', end: false },
  { to: '/builds', key: 'builds', end: false },
  { to: '/sobre', key: 'about', end: false },
] as const;

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { lp, t } = useI18n();
  const c = t.layout;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle('nav-open', menuOpen);
    return () => document.body.classList.remove('nav-open');
  }, [menuOpen]);

  return (
    <>
      <a
        className="skip-link"
        href="#conteudo"
        onClick={(event) => {
          // Com HashRouter, não podemos deixar o hash mudar para #conteudo
          // (seria interpretado como a rota /conteudo). Focamos o main via JS.
          event.preventDefault();
          const main = document.getElementById('conteudo');
          if (!main) return;
          main.focus({ preventScroll: true });
          main.scrollIntoView({ block: 'start' });
        }}
      >
        {c.skipToContent}
      </a>

      <header className="site-header">
        <div className="container site-header__inner">
          <BrandMark />

          <nav
            id="menu-principal"
            className={`site-nav${menuOpen ? ' is-open' : ''}`}
            aria-label={c.navAria}
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={lp(item.to)}
                end={item.end}
                className={({ isActive }) => `site-nav__link${isActive ? ' is-active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {c.nav[item.key]}
              </NavLink>
            ))}
            <a
              className="site-nav__external"
              href="https://www.pathofexile.com/news"
              target="_blank"
              rel="noreferrer"
            >
              pathofexile.com
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </nav>

          <div className="site-header__actions">
            <LanguageSwitch />
            <span className="live-label">
              <span className="live-dot" aria-hidden="true" />
              {c.officialSourcesLabel}
            </span>
            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? c.closeMenu : c.openMenu}
              aria-expanded={menuOpen}
              aria-controls="menu-principal"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <BrandMark />
            <p>{c.footerTagline}</p>
            <span className="footer-tag">{c.footerBadge}</span>
          </div>

          <div className="footer-column">
            <h3>{c.footerNavTitle}</h3>
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={lp(item.to)}>{c.nav[item.key]}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-column">
            <h3>{c.footerSourcesTitle}</h3>
            <ul>
              {c.officialSources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="container footer-bottom">
          <p>{c.footerCopyright}</p>
          <p>
            <Link to={lp('/sobre')}>{c.footerAboutLink}</Link>
          </p>
        </div>
      </footer>
    </>
  );
}
