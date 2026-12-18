import type { Lang } from '../types';

/**
 * Textos compartilhados entre páginas (layout, navegação, rodapé e metadados).
 * Os textos específicos de cada página/componente ficam junto do próprio componente.
 */
const pt = {
  meta: {
    description:
      'POEfan — patch notes, dicas úteis, indicações de builds e um mini-game para Path of Exile 1 e Path of Exile 2, em português e inglês.',
  },
  layout: {
    skipToContent: 'Pular para o conteúdo',
    navAria: 'Navegação principal',
    nav: {
      home: 'Início',
      patchNotes: 'Patch notes',
      tips: 'Dicas',
      atlas: 'Atlas',
      builds: 'Builds',
      about: 'Sobre',
    },
    officialSourcesLabel: 'Fontes oficiais',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    language: 'Idioma',
    brandAria: 'POEfan — página inicial',
    switchToPt: 'Ver o site em português',
    switchToEn: 'View the site in English',
    footerTagline:
      'Um arquivo de fã para quem vive Wraeclast: patch notes em português, dicas que economizam horas de jogo, builds para começar bem e um mini-game para relaxar entre mapas.',
    footerBadge: 'Projeto de fã • não afiliado à GGG',
    footerNavTitle: 'Navegar',
    footerSourcesTitle: 'Fontes oficiais',
    officialSources: [
      { label: 'Notícias oficiais de PoE 1', url: 'https://www.pathofexile.com/news' },
      { label: 'Patch notes de PoE 1', url: 'https://www.pathofexile.com/forum/view-forum/1050' },
      { label: 'Patch notes de PoE 2', url: 'https://pathofexile2.com/community/patch-notes' },
      { label: 'Steam News — Path of Exile 2', url: 'https://store.steampowered.com/news/app/2694490' },
      {
        label: 'API de castelos — Conquerors of Wraeclast',
        url: 'https://pathofexile2.com/news/13210',
      },
    ],
    footerAboutLink: 'Fontes, privacidade e como atualizar',
    footerCopyright:
      '© 2026 POEfan. Path of Exile e Path of Exile 2 são marcas da Grinding Gear Games. Conteúdo original em inglês; resumos, dicas e builds são editoriais.',
  },
};

const en: typeof pt = {
  meta: {
    description:
      'POEfan — patch notes, useful tips, build suggestions and a mini-game for Path of Exile 1 and Path of Exile 2, in English and Portuguese.',
  },
  layout: {
    skipToContent: 'Skip to content',
    navAria: 'Main navigation',
    nav: {
      home: 'Home',
      patchNotes: 'Patch notes',
      tips: 'Tips',
      atlas: 'Atlas',
      builds: 'Builds',
      about: 'About',
    },
    officialSourcesLabel: 'Official sources',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    language: 'Language',
    brandAria: 'POEfan — home page',
    switchToPt: 'Ver o site em português',
    switchToEn: 'View the site in English',
    footerTagline:
      'A fan archive for everyone who lives in Wraeclast: patch notes, tips that save hours of play, builds to get started right and a mini-game to unwind between maps.',
    footerBadge: 'Fan project • not affiliated with GGG',
    footerNavTitle: 'Browse',
    footerSourcesTitle: 'Official sources',
    officialSources: [
      { label: 'Official PoE 1 news', url: 'https://www.pathofexile.com/news' },
      { label: 'PoE 1 patch notes', url: 'https://www.pathofexile.com/forum/view-forum/1050' },
      { label: 'PoE 2 patch notes', url: 'https://pathofexile2.com/community/patch-notes' },
      { label: 'Steam News — Path of Exile 2', url: 'https://store.steampowered.com/news/app/2694490' },
      {
        label: 'Castle API — Conquerors of Wraeclast',
        url: 'https://pathofexile2.com/news/13210',
      },
    ],
    footerAboutLink: 'Sources, privacy and how updates work',
    footerCopyright:
      '© 2026 POEfan. Path of Exile and Path of Exile 2 are trademarks of Grinding Gear Games. Original content is in English; summaries, tips and builds are editorial.',
  },
};

export const MESSAGES: Record<Lang, typeof pt> = { pt, en };
export type Messages = typeof pt;
