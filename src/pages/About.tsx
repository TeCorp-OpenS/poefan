import {
  ArrowRight,
  ArrowUpRight,
  Database,
  Gamepad2,
  Heart,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { getAllNews } from '../lib/news';
import { TIPS } from '../data/tips';
import { BUILDS } from '../data/builds';
import { LocalLink, useI18n, usePageTitle } from '../i18n';

const pt = {
  metaTitle: 'Sobre — POEfan',
  eyebrow: 'Sobre o projeto',
  titleA: 'Um arquivo de fã para ',
  titleGold: 'Wraeclast',
  titleB: '',
  lead:
    'O POEfan reúne patch notes, dicas e indicações de builds de Path of Exile 1 e 2 em português e inglês, com um mini-game original para as pausas. É um projeto independente, feito por quem joga e respeita o trabalho da Grinding Gear Games.',
  sources: [
    {
      label: 'Notícias oficiais — Path of Exile 1',
      description: 'Feed RSS oficial de notícias da Grinding Gear Games.',
      url: 'https://www.pathofexile.com/news/rss',
    },
    {
      label: 'Fórum de patch notes — Path of Exile 1',
      description: 'Tópicos oficiais de patch notes e hotfixes de PoE 1.',
      url: 'https://www.pathofexile.com/forum/view-forum/1050',
    },
    {
      label: 'Patch notes — Path of Exile 2',
      description: 'Página oficial de patch notes de Path of Exile 2.',
      url: 'https://pathofexile2.com/community/patch-notes',
    },
    {
      label: 'Steam News — Path of Exile 2',
      description: 'Anúncios e novidades oficiais publicados pela GGG na Steam.',
      url: 'https://store.steampowered.com/news/app/2694490',
    },
    {
      label: 'API de castelos — Conquerors of Wraeclast',
      description: 'Estado oficial dos castelos de PoE 2 (API pública da GGG), usado no Atlas Vivo.',
      url: 'https://pathofexile2.com/news/13210',
    },
  ],
  dataTitle: 'De onde vêm os dados',
  dataBefore:
    'As atualizações são sincronizadas a partir dos canais oficiais da GGG. Hoje o arquivo acompanha ',
  dataNewsUnit: ' atualizações',
  dataMid: ' de PoE 1 e PoE 2, além de ',
  dataTipsUnit: ' dicas',
  dataAnd: ' e ',
  dataBuildsUnit: ' arquétipos de build',
  dataAfter: '.',
  updateTitle: 'Como a atualização funciona',
  updateBefore: 'O comando ',
  updateAfterCode1:
    ' consulta as fontes oficiais e grava os itens normalizados em ',
  updateAfterCode2:
    '. Se uma fonte falhar, os itens anteriores daquela fonte são preservados. O site usa um arquivo de sementes com resumos editoriais em português e inglês e mescla os dois em tempo de execução.',
  autoText:
    'No site publicado, dois workflows do GitHub Actions cuidam disso sozinhos: as notícias são sincronizadas a cada 6 horas e o snapshot dos castelos a cada 30 minutos. Quando os dados mudam, o workflow faz commit e dispara o deploy.',
  codeComments: [
    '# atualizar o arquivo de notícias',
    '# atualizar o snapshot dos castelos',
    '# rodar o site localmente',
    '# gerar a versão de produção',
  ],
  aboutSmall:
    'Itens novos podem aparecer antes de receberem um resumo editorial. Nesse caso, o card exibe um aviso ou o trecho original em inglês, além do link para o texto oficial — preferimos ser transparentes a inventar traduções.',
  privacyTitle: 'Independência e privacidade',
  privacy1:
    'POEfan é um projeto de fã, sem afiliação, patrocínio ou endosamento da Grinding Gear Games. Path of Exile, Path of Exile 2 e seus nomes relacionados são marcas da GGG. Não usamos artes ou logos proprietários: o visual é original, com emblemas geométricos próprios.',
  privacy2Before:
    'O site é estático e não possui contas, anúncios ou rastreadores. O único dado salvo no navegador é o recorde do mini-game, via ',
  privacy2After:
    ', que você pode apagar limpando os dados do site. Links externos levam a sites de terceiros com suas próprias políticas.',
  side1Title: 'Feito por um exilado',
  side1Text:
    'Este projeto existe para tornar a entrada em Wraeclast menos intimidadora e para centralizar o que muda a cada patch — sem perder o texto original de vista.',
  side2Title: 'Mini-game original',
  side2Bold: 'Dodge the Slam',
  side2After:
    ' foi construído em Canvas 2D, sem engine externa. O recorde fica no seu navegador e o jogo pausa sozinho quando você sai da aba.',
  side2Button: 'Ir para a arena',
  linksTitle: 'Links úteis',
  linksPatchNotes: 'Arquivo de patch notes',
  linksTips: 'Dicas de sobrevivência',
  linksBuilds: 'Indicações de builds',
  linksPoe1: 'Site oficial de PoE 1',
  linksPoe2: 'Site oficial de PoE 2',
};

const en: typeof pt = {
  metaTitle: 'About — POEfan',
  eyebrow: 'About the project',
  titleA: 'A fan archive for ',
  titleGold: 'Wraeclast',
  titleB: '',
  lead:
    "POEfan brings together patch notes, tips and build suggestions for Path of Exile 1 and 2 in English and Portuguese, plus an original mini-game for breaks. It is an independent project made by someone who plays the game and respects Grinding Gear Games' work.",
  sources: [
    {
      label: 'Official news — Path of Exile 1',
      description: 'Official Grinding Gear Games news RSS feed.',
      url: 'https://www.pathofexile.com/news/rss',
    },
    {
      label: 'Patch notes forum — Path of Exile 1',
      description: 'Official PoE 1 patch notes and hotfix threads.',
      url: 'https://www.pathofexile.com/forum/view-forum/1050',
    },
    {
      label: 'Patch notes — Path of Exile 2',
      description: 'Official Path of Exile 2 patch notes page.',
      url: 'https://pathofexile2.com/community/patch-notes',
    },
    {
      label: 'Steam News — Path of Exile 2',
      description: 'Official announcements and news published by GGG on Steam.',
      url: 'https://store.steampowered.com/news/app/2694490',
    },
    {
      label: 'Castle API — Conquerors of Wraeclast',
      description: 'Official PoE 2 castle state (GGG public API), used by the Live Atlas.',
      url: 'https://pathofexile2.com/news/13210',
    },
  ],
  dataTitle: 'Where the data comes from',
  dataBefore:
    "Updates are synced from GGG's official channels. The archive currently tracks ",
  dataNewsUnit: ' updates',
  dataMid: ' from PoE 1 and PoE 2, plus ',
  dataTipsUnit: ' tips',
  dataAnd: ' and ',
  dataBuildsUnit: ' build archetypes',
  dataAfter: '.',
  updateTitle: 'How updating works',
  updateBefore: 'The ',
  updateAfterCode1: ' command queries the official sources and writes the normalized items to ',
  updateAfterCode2:
    '. If a source fails, previous items from that source are preserved. The site uses a seed file with editorial summaries in Portuguese and English and merges the two at runtime.',
  autoText:
    'On the published site, two GitHub Actions workflows handle this on their own: news is synced every 6 hours and the castle snapshot every 30 minutes. When the data changes, the workflow commits and triggers the deploy.',
  codeComments: [
    '# refresh the news archive',
    '# refresh the castle snapshot',
    '# run the site locally',
    '# build for production',
  ],
  aboutSmall:
    'New items may appear before they receive an editorial summary. When that happens, the card shows the original English excerpt and links to the official text — we prefer being transparent to inventing translations.',
  privacyTitle: 'Independence and privacy',
  privacy1:
    'POEfan is a fan project, not affiliated with, sponsored or endorsed by Grinding Gear Games. Path of Exile, Path of Exile 2 and related names are trademarks of GGG. We do not use proprietary art or logos: the visuals are original, with our own geometric emblems.',
  privacy2Before:
    'This site is static and has no accounts, ads or trackers. The only data saved in your browser is the mini-game best score, via ',
  privacy2After:
    ', which you can erase by clearing the site data. External links lead to third-party sites with their own policies.',
  side1Title: 'Made by an exile',
  side1Text:
    'This project exists to make getting into Wraeclast less intimidating and to gather everything that changes each patch in one place — without losing sight of the original text.',
  side2Title: 'Original mini-game',
  side2Bold: 'Dodge the Slam',
  side2After:
    ' was built in Canvas 2D, with no external engine. Your best score stays in your browser and the game pauses by itself when you leave the tab.',
  side2Button: 'Go to the arena',
  linksTitle: 'Useful links',
  linksPatchNotes: 'Patch notes archive',
  linksTips: 'Survival tips',
  linksBuilds: 'Build suggestions',
  linksPoe1: 'Official PoE 1 site',
  linksPoe2: 'Official PoE 2 site',
};

export function About() {
  const { lang } = useI18n();
  const c = lang === 'en' ? en : pt;
  usePageTitle(c.metaTitle);
  const newsCount = getAllNews().length;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{c.eyebrow}</span>
          <h1>
            {c.titleA}
            <span className="text-gold">{c.titleGold}</span>
            {c.titleB}
          </h1>
          <p className="page-hero__lead">{c.lead}</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container about-grid">
          <div className="about-main">
            <section className="about-block panel">
              <div className="about-block__head">
                <Database size={22} aria-hidden="true" />
                <h2>{c.dataTitle}</h2>
              </div>
              <p>
                {c.dataBefore}
                <strong>
                  {newsCount}
                  {c.dataNewsUnit}
                </strong>
                {c.dataMid}
                <strong>
                  {TIPS.length}
                  {c.dataTipsUnit}
                </strong>
                {c.dataAnd}
                <strong>
                  {BUILDS.length}
                  {c.dataBuildsUnit}
                </strong>
                {c.dataAfter}
              </p>
              <ul className="source-list">
                {c.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      <span>
                        <strong>{source.label}</strong>
                        <small>{source.description}</small>
                      </span>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <section className="about-block panel">
              <div className="about-block__head">
                <RefreshCw size={22} aria-hidden="true" />
                <h2>{c.updateTitle}</h2>
              </div>
              <p>
                {c.updateBefore}
                <code>npm run sync-news</code>
                {c.updateAfterCode1}
                <code>src/data/news.generated.json</code>
                {c.updateAfterCode2}
              </p>
              <p className="about-small">{c.autoText}</p>
              <pre className="code-block">
                <code>
                  <span>{c.codeComments[0]}</span>
                  {'\n'}npm run sync-news
                  {'\n\n'}
                  <span>{c.codeComments[1]}</span>
                  {'\n'}npm run sync-castles
                  {'\n\n'}
                  <span>{c.codeComments[2]}</span>
                  {'\n'}npm run dev
                  {'\n\n'}
                  <span>{c.codeComments[3]}</span>
                  {'\n'}npm run build
                </code>
              </pre>
              <p className="about-small">{c.aboutSmall}</p>
            </section>

            <section className="about-block panel">
              <div className="about-block__head">
                <ShieldCheck size={22} aria-hidden="true" />
                <h2>{c.privacyTitle}</h2>
              </div>
              <p>{c.privacy1}</p>
              <p>
                {c.privacy2Before}
                <code>localStorage</code>
                {c.privacy2After}
              </p>
            </section>
          </div>

          <aside className="about-side">
            <div className="about-card panel">
              <Heart size={24} aria-hidden="true" />
              <h2>{c.side1Title}</h2>
              <p>{c.side1Text}</p>
            </div>

            <div className="about-card panel">
              <Gamepad2 size={24} aria-hidden="true" />
              <h2>{c.side2Title}</h2>
              <p>
                <strong>{c.side2Bold}</strong>
                {c.side2After}
              </p>
              <LocalLink className="btn btn--ghost btn--sm" to="/">
                {c.side2Button}
                <ArrowRight size={14} aria-hidden="true" />
              </LocalLink>
            </div>

            <div className="about-card panel about-card--muted">
              <h2>{c.linksTitle}</h2>
              <ul className="about-links">
                <li>
                  <LocalLink to="/patch-notes">{c.linksPatchNotes}</LocalLink>
                </li>
                <li>
                  <LocalLink to="/dicas">{c.linksTips}</LocalLink>
                </li>
                <li>
                  <LocalLink to="/builds">{c.linksBuilds}</LocalLink>
                </li>
                <li>
                  <a href="https://www.pathofexile.com" target="_blank" rel="noreferrer">
                    {c.linksPoe1}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href="https://pathofexile2.com" target="_blank" rel="noreferrer">
                    {c.linksPoe2}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
