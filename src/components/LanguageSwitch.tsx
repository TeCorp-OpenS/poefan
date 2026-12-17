import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';

const OPTIONS = [
  { code: 'pt', label: 'PT', htmlLang: 'pt-BR' },
  { code: 'en', label: 'EN', htmlLang: 'en' },
] as const;

/** Switch PT/EN do cabeçalho: leva para a mesma página no outro idioma. */
export function LanguageSwitch() {
  const { lang, t, switchPath } = useI18n();

  return (
    <div className="lang-switch" role="group" aria-label={t.layout.language}>
      {OPTIONS.map((option) => {
        const isActive = lang === option.code;
        const label = option.code === 'pt' ? t.layout.switchToPt : t.layout.switchToEn;
        return (
          <Link
            key={option.code}
            to={switchPath(option.code)}
            className={`lang-switch__link${isActive ? ' is-active' : ''}`}
            lang={option.htmlLang}
            hrefLang={option.htmlLang}
            aria-current={isActive ? 'true' : undefined}
            aria-label={label}
            title={label}
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}
