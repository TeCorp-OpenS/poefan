# POEfan

Site de fã, bilíngue (português e inglês), para quem joga **Path of Exile 1** e **Path of Exile 2**: patch notes recentes com resumo editorial + original em inglês, dicas úteis, indicações de builds, o **Atlas Vivo** (mapa da guerra de castelos de Conquerors of Wraeclast alimentado pela API oficial da GGG) e o mini-game original **Dodge the Slam** na página inicial. O idioma é escolhido pelo switch **PT/EN** no cabeçalho e fica refletido na URL (`#/...` em português, `#/en/...` em inglês).

> Projeto independente, sem afiliação, patrocínio ou endosso da Grinding Gear Games. Path of Exile e Path of Exile 2 são marcas da GGG. O visual (emblemas, ícones e o mini-game) é original e não usa artes ou logos proprietários.

## Stack

- [Vite](https://vite.dev/) + React 19 + TypeScript (strict)
- React Router (`HashRouter` — funciona em qualquer hospedagem estática)
- CSS puro com tokens de design (sem framework de UI)
- `lucide-react` para ícones
- Canvas 2D para o mini-game
- `fast-xml-parser` apenas no script de sincronização de notícias

## Como rodar

Requisitos: Node.js 20+ (testado com Node 24).

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # checagem de tipos + build de produção em dist/
npm run preview    # serve o build de produção localmente
```

No Windows, também dá para dar dois cliques em **`iniciar-preview.bat`** na raiz do projeto: o script confere o Node, instala as dependências se faltarem, gera o build de produção, sobe o preview em `http://localhost:4173/` e abre o navegador (se o preview já estiver rodando na porta, apenas abre o navegador). Feche a janela ou pressione `Ctrl+C` para encerrar o servidor.

O build usa `base: './'`, então a pasta `dist/` pode ser publicada em qualquer subdiretório de um host estático (GitHub Pages, Netlify, Vercel, etc.). A navegação usa `HashRouter` (`/#/patch-notes`), então não é necessário configurar fallback de rotas no servidor.

## Publicar online (GitHub Pages)

O deploy é automático via GitHub Actions (`.github/workflows/deploy.yml`): todo `git push` para a branch `main` roda `npm ci`, `npm run build` e publica a pasta `dist` no GitHub Pages. Também dá para disparar manualmente em **Actions → Deploy to GitHub Pages → Run workflow**.

- Site publicado: `https://tecorp-opens.github.io/poefan/`
- Configuração única no repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- O `base: './'` do Vite cuida do subcaminho `/poefan/`, e o `HashRouter` dispensa regras de fallback no servidor.
- O site se atualiza sozinho por dois workflows agendados no GitHub Actions:
  - **Sync Official News** (`.github/workflows/sync-news.yml`): a cada 6 horas roda `npm run sync-news`; se o arquivo mudar, faz commit e dispara o deploy.
  - **Sync Castle Atlas** (`.github/workflows/sync-castles.yml`): a cada 30 minutos roda `npm run sync-castles`; se o snapshot mudar, faz commit e dispara o deploy.
- Como pushes feitos com o `GITHUB_TOKEN` não disparam outros workflows, os dois workflows de sincronização chamam a API do GitHub para disparar o `deploy.yml` explicitamente (`permissions: actions: write`).
- Se a API ou uma fonte falhar, o workflow falha com o arquivo anterior preservado — nada é publicado com dados quebrados.
- Para atualizar manualmente: rode o comando local, faça commit do arquivo gerado e dê push; ou use **Actions → workflow → Run workflow**.

## Atualizar as notícias

```bash
npm run sync-news
```

O script `scripts/sync-news.mjs` consulta as fontes oficiais e regrava `src/data/news.generated.json`:

| Fonte | Uso |
| --- | --- |
| `pathofexile.com/news/rss` (PoE 1) | Notícias e anúncios oficiais |
| Fórum oficial de patch notes — fórum 1050 (PoE 1) | Tópicos de patch notes e hotfixes |
| Steam News RSS — app 2694490 (PoE 2) | Anúncios e patch notes publicados na Steam |

Detalhes importantes:

- Se uma fonte falhar, os itens anteriores daquela fonte são preservados.
- Títulos localizados do fórum (ex.: francês) são normalizados para o título em inglês, e datas do fórum são tratadas como PST (UTC-8).
- O RSS próprio de `pathofexile2.com` retorna o HTML de uma SPA e não é usado; por isso a fonte de PoE 2 é a Steam News.

### Resumos editoriais (PT/EN) e texto original

- `src/data/news.generated.json` guarda o que foi sincronizado (título original, data, link, trecho em inglês, tipo).
- `src/data/news.seed.json` guarda os itens **curados**: resumo e destaques em português (`summaryPt`, `highlightsPt`), resumo e destaques em inglês (`summaryEn`, `highlightsEn`) e trecho original em inglês.
- Em tempo de execução (`src/lib/news.ts`), os dois arquivos são mesclados por URL normalizada; campos curados do seed têm prioridade.
- Na interface em português, itens recém-sincronizados sem curadoria mostram o aviso de que o resumo em PT-BR ainda não está disponível, com link para o texto oficial.
- Na interface em inglês, itens sem curadoria (`summaryEn`) mostram o trecho original em inglês vindo da fonte oficial, sem tradução automática ou inventada.

Para revisar um item novo: copie o objeto de `news.generated.json`, adicione `summaryPt`, `highlightsPt`, `summaryEn`, `highlightsEn` e, se quiser, um `slug` amigável em `news.seed.json`. O merge usa a URL como chave.

## Atlas Vivo: guerra dos castelos (API oficial)

O **Atlas Vivo** (`#/atlas` e `#/en/atlas`) usa a API pública que a GGG lançou junto com a liga **Conquerors of Wraeclast** (anúncio: <https://pathofexile2.com/news/13210>):

```
https://web.poecdn.com/api/endgame-castles/Conquerors%20of%20Wraeclast
```

A API devolve `{ data: [...], meta: { last_update } }` com os 99 castelos do Atlas: índice, bloco (`block_x`, `block_y`), data de captura, facção (Ezomyte, Maraketh ou Karui), conta proprietária, força relativa (0–1), comandantes estacionados, castelos adjacentes e flags (ex.: lua de sangue, sob ataque).

### Como funciona

- **CORS:** o endpoint não envia cabeçalhos `Access-Control-Allow-Origin`, então o navegador não pode chamá-lo diretamente. O site é estático e não tem backend.
- **Snapshot:** `scripts/sync-castles.mjs` (executado por `npm run sync-castles`) busca a API no servidor, valida e normaliza os dados e grava `src/data/castles.generated.json` com `meta.source`, `meta.lastUpdate`, `meta.fetchedAt` e a lista de castelos.
- **Sem ruído:** o script só regrava o arquivo quando os castelos realmente mudam; se a API devolver os mesmos dados, nada é commitado.
- **Tolerância a falhas:** se a API falhar ou vier inválida (menos de 50 castelos, campos ausentes), o script termina com erro e o snapshot anterior é mantido; o workflow não faz commit nem deploy.
- **Automação:** o workflow **Sync Castle Atlas** roda a cada 30 minutos, commita o snapshot quando muda e dispara o deploy no GitHub Pages.
- **No navegador:** `src/lib/castles.ts` lê o snapshot local e calcula tudo em tempo de execução (sem chamadas externas): liderança por facção, fronteira, maiores guarnições, contas com mais castelos, capturas recentes e as **leituras automáticas** exibidas na página.

### O que a página mostra

- Mapa SVG interativo dos castelos (posição pelo bloco do Atlas, cor por facção, tamanho pelo número de comandantes, anel tracejado na fronteira e anel vermelho quando há flag de alerta), com zoom horizontal em telas pequenas.
- Filtros por facção, “só fronteira” e busca por conta/castelo; navegação por teclado (`Tab` + `Enter`/`Espaço`).
- Painel do castelo selecionado: proprietário, comandantes, força relativa, data de captura, flags e vizinhos clicáveis.
- Equilíbrio de poder entre as facções, contas com mais castelos, capturas recentes e leituras geradas automaticamente a partir do snapshot (que mudam sozinhas conforme a guerra avança).
- A home ganhou um teaser compacto do Atlas com as barras de controle por facção.

> O mapa é uma visualização de fã sobre dados públicos da GGG; não é afiliado ao jogo nem ao site oficial.

## Mini-game: Dodge the Slam

Fica na home (`#minigame`), em Canvas 2D, sem dependências externas.

- **Objetivo:** sobreviver às investidas do chefe (impactos circulares, feixes verticais e salvas de projéteis), que sempre são telegrafados antes de causar dano. São 3 corações; cada acerto concede um curto período de invulnerabilidade.
- **Pontuação:** sobe com o tempo, com ondas a cada 18 s (os ataques ficam mais frequentes e variados) e com orbes de loot dourados (+35). Orbes ciano recuperam 1 de vida.
- **Controles:** `WASD` ou setas; arrastar o dedo/mouse na arena; `P` ou `Esc` pausa/continua.
- **Extras:** botões de pausar/continuar, reiniciar, tela cheia; HUD com vida, onda, tempo, pontos e recorde; o recorde fica em `localStorage` (`poefan.dodge.best.v1`).
- **Pausa automática:** ao trocar de aba, perder o foco da janela ou rolar a arena para fora da tela.
- **Acessibilidade:** regiões `aria-live` anunciam início, pausa e fim de jogo; setas só são capturadas durante a partida (não bloqueiam a rolagem); com `prefers-reduced-motion`, tremor de tela e animações CSS são reduzidos/desligados.

## Estrutura do projeto

```
POEfan/
├─ index.html                  # fontes (Cinzel + Inter), meta PT-BR, favicon
├─ public/favicon.svg          # favicon original
├─ scripts/
│  ├─ sync-news.mjs             # sincronização das fontes oficiais de notícias
│  └─ sync-castles.mjs          # snapshot da API oficial de castelos
├─ src/
│  ├─ main.tsx / App.tsx        # entrada e rotas (HashRouter; Atlas com lazy loading)
│  ├─ types.ts                  # tipos compartilhados
│  ├─ i18n/                     # provedor de idioma, rotas EN, switch e textos do layout
│  ├─ data/
│  │  ├─ news.seed.json         # notícias curadas (PT + EN + original)
│  │  ├─ news.generated.json    # gerado por npm run sync-news
│  │  ├─ castles.generated.json # snapshot gerado por npm run sync-castles
│  │  ├─ tips.ts                # 18 dicas bilíngues (PoE 1 e PoE 2)
│  │  └─ builds.ts              # 12 arquétipos de build bilíngues + links para hubs
│  ├─ lib/
│  │  ├─ news.ts                # merge, busca, datas e metadados
│  │  └─ castles.ts             # estatísticas, fronteira, contas e leituras do Atlas
│  ├─ game/dodgeTheSlam.ts      # engine Canvas 2D do mini-game
│  ├─ components/               # layout, cards, badges, seção do jogo…
│  ├─ pages/                    # Home, CastleAtlas, PatchNotes, PatchNoteDetail, Tips, Builds, About, NotFound
│  └─ styles/                   # base, componentes, hero, jogo, atlas, artigo
└─ vite.config.ts / tsconfig.json
```

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `#/` | Home: hero com último patch por jogo, teaser do Atlas Vivo, colunas de notícias, mini-game, dica do dia, builds em destaque |
| `#/patch-notes` | Arquivo com filtro por jogo (`?jogo=poe1`/`poe2`), tipo, busca e “carregar mais” |
| `#/patch-notes/:slug` | Detalhe: resumo PT-BR, destaques, bloco “Original em inglês”, link oficial e relacionadas |
| `#/dicas` | Dicas com filtro por jogo, categoria e busca |
| `#/atlas` | Atlas Vivo: mapa interativo dos castelos, filtros, facções, contas, capturas e leituras automáticas |
| `#/builds` | Builds com filtro por jogo, estilo e busca; prós/contras, itens-chave e links |
| `#/sobre` | Fontes, funcionamento da atualização, independência e privacidade |

Rotas em inglês (o switch PT/EN no cabeçalho preserva a página e a query atual):

| Rota | Conteúdo |
| --- | --- |
| `#/en` | Home em inglês |
| `#/en/patch-notes` | Arquivo com filtro por jogo (`?game=poe1`/`poe2`), tipo, busca e “load more” |
| `#/en/patch-notes/:slug` | Detalhe: resumo editorial em inglês (ou trecho original), destaques, link oficial e relacionadas |
| `#/en/tips` | Dicas com filtro por jogo, categoria e busca |
| `#/en/atlas` | Live Atlas: interactive castle map, filters, factions, accounts, captures and automatic insights |
| `#/en/builds` | Builds com filtro por jogo, estilo e busca |
| `#/en/about` | Fontes, atualização, independência e privacidade |

O idioma é derivado da rota (`/en` ou `/en/...` → inglês; qualquer outra → português), então links compartilhados abrem direto no idioma certo. O provedor em `src/i18n/` ajusta `<html lang>`, a meta description e o título de cada página; `lp()`/`LocalLink` localizam links internos escritos na forma canônica em PT.

## Builds: fontes dos links

As indicações de build são arquétipos editoriais e não apontam para guias específicos (que podem ficar desatualizados). Os links levam a diretórios e buscas estáveis: Maxroll, poe.ninja e busca no YouTube. Confirme sempre se o guia escolhido é do patch/liga atual antes de investir.

## Privacidade

O site é estático: sem backend, contas, anúncios ou rastreadores. O único dado salvo no navegador é o recorde do mini-game, via `localStorage`. O Atlas Vivo também não faz requisições a serviços de terceiros no navegador: ele lê o snapshot estático gerado no build.
