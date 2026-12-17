import type { Lang, Tip, TipCategory } from '../types';

export const TIP_CATEGORIES: TipCategory[] = [
  'iniciante',
  'defesa',
  'dano',
  'crafting',
  'economia',
  'endgame',
];

const TIP_CATEGORY_LABELS: Record<Lang, Record<TipCategory, string>> = {
  pt: {
    iniciante: 'Iniciante',
    defesa: 'Defesa',
    dano: 'Dano',
    crafting: 'Crafting',
    economia: 'Economia',
    endgame: 'Endgame',
  },
  en: {
    iniciante: 'Beginner',
    defesa: 'Defense',
    dano: 'Damage',
    crafting: 'Crafting',
    economia: 'Economy',
    endgame: 'Endgame',
  },
};

export function getTipCategoryLabel(category: TipCategory, lang: Lang): string {
  return TIP_CATEGORY_LABELS[lang][category];
}

export interface LocalizedTipText {
  title: string;
  body: string;
}

export function getTipText(tip: Tip, lang: Lang): LocalizedTipText {
  return lang === 'en' ? { title: tip.titleEn, body: tip.bodyEn } : { title: tip.title, body: tip.body };
}

export const TIPS: Tip[] = [
  // ───────────────────────── Path of Exile 1 ─────────────────────────
  {
    id: 'poe1-resistencias-primeiro',
    game: 'poe1',
    category: 'iniciante',
    title: 'Resistências primeiro, dano depois',
    body: 'Até o fim da campanha, suas resistências elementais recebem -60% no total (dois redutores de -30% após os atos 5 e 10). Antes de entrar nos mapas, mire em 75% de resistência a fogo, gelo e raio, além de vida ou Energy Shield suficiente para sobreviver a um golpe forte. Dano não salva um personagem morto.',
    titleEn: 'Resistances first, damage later',
    bodyEn:
      'By the end of the campaign, your elemental resistances are reduced by 60% in total (two -30% penalties after Acts 5 and 10). Before entering maps, aim for 75% fire, cold and lightning resistance, plus enough life or Energy Shield to survive a big hit. Damage does not save a dead character.',
    highlight: true,
  },
  {
    id: 'poe1-beginner-guide',
    game: 'poe1',
    category: 'iniciante',
    title: 'Siga uma build guide da liga atual',
    body: 'Escolha uma build marcada para a liga/patch atual (3.30 — Covens of Umbra) e siga a ordem de gemas, árvore passiva e upgrades. Desviar para habilidades aleatórias no meio do caminho costuma resultar em um personagem sem dano e sem defesa.',
    titleEn: 'Follow a build guide for the current league',
    bodyEn:
      'Pick a build tagged for the current league/patch (3.30 — Covens of Umbra) and follow its gem order, passive tree and upgrades. Branching off into random skills halfway through usually leaves you with a character that has neither damage nor defense.',
  },
  {
    id: 'poe1-flasks',
    game: 'poe1',
    category: 'iniciante',
    title: 'Flasks não são decoração',
    body: 'Flasks com rolls bons — recuperação de cargas, remoção de sangramento/congelamento/maldição e aumento de armadura ou evasão — são upgrades baratos. Aprenda a usar a flask ofensiva na hora certa e mantenha os frascos de vida e mana com rolls de nível alto.',
    titleEn: 'Flasks are not decoration',
    bodyEn:
      'Flasks with good rolls — charge recovery, removal of bleeding/freeze/curses and increased armour or evasion — are cheap upgrades. Learn to time your offensive flask and keep your life and mana flasks at high-level rolls.',
  },
  {
    id: 'poe1-camadas-defesa',
    game: 'poe1',
    category: 'defesa',
    title: 'Camadas de defesa importam mais que o número de vida',
    body: 'Combine 75% de resistências, vida ou Energy Shield alto, mitigação física (armadura, evasão ou conversão) e Spell Suppression quando disponível. Uma Guard Skill (Immortal Call, Molten Shell ou Steelskin) bem nívelada evita a maioria das mortes inesperadas.',
    titleEn: 'Defense layers matter more than your life total',
    bodyEn:
      'Combine 75% resistances, high life or Energy Shield, physical mitigation (armour, evasion or conversion) and Spell Suppression when available. A well-leveled Guard Skill (Immortal Call, Molten Shell or Steelskin) prevents most unexpected deaths.',
    highlight: true,
  },
  {
    id: 'poe1-escala-dano',
    game: 'poe1',
    category: 'dano',
    title: 'Escale a gema principal com os multiplicadores certos',
    body: 'Suportes mais fortes nem sempre são os de maior custo de mana. Some “more damage” dos suportes, dano adicionado, penetração ou redução de resistência e velocidade de conjuração/ataque. Faça upgrades na arma antes de gastar em itens de luxo.',
    titleEn: 'Scale your main gem with the right multipliers',
    bodyEn:
      "The strongest supports aren't always the ones with the highest mana cost. Add up 'more damage' from supports, added damage, penetration or resistance reduction, and cast/attack speed. Upgrade your weapon before spending on luxury items.",
  },
  {
    id: 'poe1-craft-transicao',
    game: 'poe1',
    category: 'crafting',
    title: 'Use Essences e bench craft antes de Exalted',
    body: 'Para itens de transição, foque em vida + resistências com Essences e complete com o bench craft. Guarde moedas caras para peças que você realmente vai manter: um item com quatro modificadores úteis vence um item com seis modificadores aleatórios.',
    titleEn: 'Use Essences and bench crafts before Exalted Orbs',
    bodyEn:
      "For transitional gear, focus on life + resistances with Essences and finish with a bench craft. Save expensive currency for pieces you'll actually keep: an item with four useful modifiers beats an item with six random ones.",
  },
  {
    id: 'poe1-filtro-e-farm',
    game: 'poe1',
    category: 'economia',
    title: 'Filtro de loot e venda consciente',
    body: 'Instale um filtro como NeverSink e ajuste a rigidez conforme avança. No começo da liga, identifique rares com potencial e use receitas de vendedor; depois, foque em farmar uma mecânica de liga que você gosta e entende.',
    titleEn: 'Loot filter and mindful selling',
    bodyEn:
      "Install a filter like NeverSink and adjust its strictness as you progress. Early in the league, identify rares with potential and use vendor recipes; later, focus on farming a league mechanic you enjoy and understand.",
  },
  {
    id: 'poe1-atlas-foco',
    game: 'poe1',
    category: 'endgame',
    title: 'Escolha uma estratégia de Atlas',
    body: 'Não tente fazer tudo ao mesmo tempo. Complete bônus de mapas, foque em uma ou duas mecânicas (Expedition, Harvest, Essence, Ritual…) e invista os pontos do Atlas nelas. Consistência rende mais moedas do que trocar de estratégia a cada mapa.',
    titleEn: 'Pick one Atlas strategy',
    bodyEn:
      "Don't try to do everything at once. Complete map bonuses, focus on one or two mechanics (Expedition, Harvest, Essence, Ritual…) and invest your Atlas points in them. Consistency earns more currency than switching strategies every map.",
  },
  {
    id: 'poe1-pob',
    game: 'poe1',
    category: 'endgame',
    title: 'Path of Building é seu melhor amigo',
    body: 'Antes de gastar Regrets ou moedas em um item, importe sua build no Path of Building (Community Fork) e compare o DPS e a defesa. Teste a árvore passiva no planejador e evite surpresas caras.',
    titleEn: 'Path of Building is your best friend',
    bodyEn:
      'Before spending Regrets or currency on an item, import your build into Path of Building (Community Fork) and compare DPS and defense. Test the passive tree in the planner and avoid expensive surprises.',
    highlight: true,
  },

  // ───────────────────────── Path of Exile 2 ─────────────────────────
  {
    id: 'poe2-resistencias-atos',
    game: 'poe2',
    category: 'iniciante',
    title: 'Confira as penalidades de resistência pelos atos',
    body: 'Ao avançar pela campanha de seis atos, as penalidades de resistência elemental se acumulam. Revise suas resistências a cada ato e complete-as até 75% antes de encarar o endgame. Runas e peças de equipamento com resistências são baratas e fazem diferença imediata.',
    titleEn: 'Check resistance penalties as you progress through the acts',
    bodyEn:
      'As you advance through the six-act campaign, elemental resistance penalties stack up. Review your resistances after every act and cap them at 75% before tackling the endgame. Runes and gear pieces with resistances are cheap and make an immediate difference.',
    highlight: true,
  },
  {
    id: 'poe2-guias-atualizados',
    game: 'poe2',
    category: 'iniciante',
    title: 'Guias antigos podem estar desatualizados',
    body: 'A 1.0 mudou profundamente habilidades, itens únicos, classes e o endgame. Prefira guias e vídeos feitos para a liga Conquerors of Wraeclast (patch 1.0.0) e desconfie de listas de build do período de Early Access.',
    titleEn: 'Old guides may be out of date',
    bodyEn:
      '1.0 deeply changed skills, unique items, classes and the endgame. Prefer guides and videos made for the Conquerors of Wraeclast league (patch 1.0.0) and be wary of build lists from the Early Access period.',
  },
  {
    id: 'poe2-nomes-em-ingles',
    game: 'poe2',
    category: 'iniciante',
    title: 'Ative os nomes de itens em inglês',
    body: 'A 1.0 permite exibir nomes de itens e termos do jogo em inglês mantendo o resto em português. Isso facilita seguir guias, buscar itens no trade e entender discussões da comunidade internacional.',
    titleEn: 'Turn on English item names',
    bodyEn:
      '1.0 lets you display item names and game terms in English while keeping the rest of the game in your own language. That makes it easier to follow guides, search for items in trade and understand international community discussions.',
  },
  {
    id: 'poe2-pausa',
    game: 'poe2',
    category: 'iniciante',
    title: 'Pause e respire',
    body: 'No PoE 2 você pode pausar e inspecionar inventário, personagem e habilidades durante o jogo (fora do multiplayer). Use isso para trocar de arma, conferir buffs e debuffs e planejar o próximo passo em vez de morrer apertando botões.',
    titleEn: 'Pause and breathe',
    bodyEn:
      'In PoE 2 you can pause and inspect your inventory, character and skills during play (outside multiplayer). Use it to swap weapons, check buffs and debuffs and plan your next move instead of dying while mashing buttons.',
  },
  {
    id: 'poe2-defesa-charms',
    game: 'poe2',
    category: 'defesa',
    title: 'Combine Spirit, camadas de defesa e Charms',
    body: 'Spirit é um recurso limitado: escolha bem entre auras, herald e habilidades persistentes. Alterne entre Armour, Evasion e Energy Shield conforme sua classe, carregue Charms para cobrir pontos fracos (congelamento, atordoamento, dano de caos) e mantenha as flasks atualizadas.',
    titleEn: 'Combine Spirit, defense layers and Charms',
    bodyEn:
      'Spirit is a limited resource: choose carefully between auras, heralds and persistent skills. Mix Armour, Evasion and Energy Shield to suit your class, carry Charms to cover weak spots (freeze, stun, chaos damage) and keep your flasks up to date.',
    highlight: true,
  },
  {
    id: 'poe2-uma-habilidade-principal',
    game: 'poe2',
    category: 'dano',
    title: 'Uma habilidade principal, suportes que mudam tudo',
    body: 'No PoE 2, gemas de suporte alteram o comportamento e o custo das habilidades. Concentre recursos em uma habilidade principal com suportes sinérgicos e use as passivas de troca de conjunto de armas (Weapon Set) para papéis secundários, em vez de espalhar dano em cinco botões.',
    titleEn: 'One main skill, supports that change everything',
    bodyEn:
      'In PoE 2, support gems change how skills behave and what they cost. Concentrate resources on one main skill with synergistic supports and use Weapon Set passives for secondary roles, instead of spreading damage across five buttons.',
  },
  {
    id: 'poe2-crafting-mercado',
    game: 'poe2',
    category: 'crafting',
    title: 'Runas, Essences e o Mercado de Moedas',
    body: 'Use Essences para garantir modificadores importantes, runas para complementar resistências e atributos e o Currency Exchange para trocar moedas sem depender de negociações manuais. Antes de craftar, confira no mercado se o item pronto não sai mais barato.',
    titleEn: 'Runes, Essences and the Currency Exchange',
    bodyEn:
      "Use Essences to guarantee important modifiers, runes to fill in resistances and attributes, and the Currency Exchange to swap currency without relying on manual trades. Before crafting, check the market to see if the finished item isn't cheaper.",
  },
  {
    id: 'poe2-trade-orcamento',
    game: 'poe2',
    category: 'economia',
    title: 'Trade ajuda, mas não é obrigatório',
    body: 'O trade oficial e o Currency Exchange facilitam conseguir upgrades, mas muita coisa funciona em SSF. Defina um orçamento para cada slot, compare preços e não gaste todo o seu ouro em um único item antes de resolver resistências e vida.',
    titleEn: "Trade helps, but it isn't mandatory",
    bodyEn:
      "Official trade and the Currency Exchange make upgrades easier to find, but a lot works in SSF. Set a budget for each slot, compare prices and don't spend all your gold on a single item before sorting out resistances and life.",
  },
  {
    id: 'poe2-waystones-atlas',
    game: 'poe2',
    category: 'endgame',
    title: 'Organize seus Waystones e o Atlas',
    body: 'No endgame, planeje a progressão dos Waystones e dos objetivos do Atlas antes de empilhar modificadores perigosos. Mapas com muitas mecânicas e modificadores letais exigem builds prontas; comece por tiers menores para aprender os padrões dos chefes.',
    titleEn: 'Organize your Waystones and the Atlas',
    bodyEn:
      'In the endgame, plan your Waystone progression and Atlas objectives before stacking dangerous modifiers. Maps with many mechanics and lethal modifiers demand ready builds; start with lower tiers to learn boss patterns.',
    highlight: true,
  },
];

export function getTipsByGame(game: Tip['game']): Tip[] {
  return TIPS.filter((tip) => tip.game === game);
}

export function getTipOfTheDay(now = new Date()): Tip {
  const dayIndex = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000,
  );
  return TIPS[dayIndex % TIPS.length];
}

export function tipMatchesQuery(tip: Tip, rawQuery: string, lang: Lang = 'pt'): boolean {
  const query = rawQuery
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  if (!query) return true;
  const text = getTipText(tip, lang);
  const haystack = `${text.title} ${text.body} ${getTipCategoryLabel(tip.category, lang)}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return query.split(/\s+/).every((term) => haystack.includes(term));
}
