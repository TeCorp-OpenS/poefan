import { LocalLink, useI18n } from '../i18n';

export function BrandMark() {
  const { t } = useI18n();
  return (
    <LocalLink to="/" className="brand" aria-label={t.layout.brandAria}>
      <svg className="brand__sigil" width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M24 3.5 42 13.5v21L24 44.5 6 34.5v-21z" stroke="currentColor" strokeWidth="2" opacity="0.8" />
        <path d="M24 9.5 36 24 24 38.5 12 24z" fill="currentColor" opacity="0.92" />
        <path d="M24 14.5 31.5 24 24 33.5 16.5 24z" fill="#0d0b09" />
        <circle cx="24" cy="24" r="3.1" fill="currentColor" />
      </svg>
      <span className="brand__text">
        POE<span>fan</span>
      </span>
    </LocalLink>
  );
}
