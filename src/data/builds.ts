import type {
  Build,
  BuildBudget,
  BuildDifficulty,
  BuildLink,
  BuildLinkKind,
  BuildTag,
  Lang,
} from '../types';

const BUILD_TAG_LABELS: Record<Lang, Record<BuildTag, string>> = {
  pt: {
    starter: 'Para começar',
    bossing: 'Bossing',
    mapping: 'Mapping',
    minions: 'Minions',
    melee: 'Melee',
    caster: 'Caster',
    ranged: 'Ranged',
    tanky: 'Tanque',
    ssf: 'SSF',
    novo: 'Novo na 1.0',
  },
  en: {
    starter: 'League starter',
    bossing: 'Bossing',
    mapping: 'Mapping',
    minions: 'Minions',
    melee: 'Melee',
    caster: 'Caster',
    ranged: 'Ranged',
    tanky: 'Tanky',
    ssf: 'SSF',
    novo: 'New in 1.0',
  },
};

export function getBuildTagLabel(tag: BuildTag, lang: Lang): string {
  return BUILD_TAG_LABELS[lang][tag];
}

export const BUILD_FILTER_TAGS: BuildTag[] = ['starter', 'bossing', 'mapping', 'minions', 'melee', 'novo'];

const BUILD_DIFFICULTY_LABELS: Record<Lang, Record<BuildDifficulty, string>> = {
  pt: { beginner: 'Iniciante', intermediate: 'Intermediário', advanced: 'Avançado' },
  en: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
};

const BUILD_BUDGET_LABELS: Record<Lang, Record<BuildBudget, string>> = {
  pt: { low: 'Baixo', medium: 'Médio', high: 'Alto' },
  en: { low: 'Low', medium: 'Medium', high: 'High' },
};

export function getBuildDifficultyLabel(difficulty: BuildDifficulty, lang: Lang): string {
  return BUILD_DIFFICULTY_LABELS[lang][difficulty];
}

export function getBuildBudgetLabel(budget: BuildBudget, lang: Lang): string {
  return BUILD_BUDGET_LABELS[lang][budget];
}

const BUILD_LINK_LABELS: Record<Lang, Record<BuildLinkKind, string>> = {
  pt: {
    maxroll: 'Guias no Maxroll',
    'poe-ninja': 'Builds no poe.ninja',
    youtube: 'Vídeos no YouTube',
  },
  en: {
    maxroll: 'Maxroll guides',
    'poe-ninja': 'poe.ninja builds',
    youtube: 'YouTube videos',
  },
};

export function getBuildLinkLabel(kind: BuildLinkKind, lang: Lang): string {
  return BUILD_LINK_LABELS[lang][kind];
}

const MONTHS_SHORT: Record<Lang, string[]> = {
  pt: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** Formata `AAAA-MM` como `Dez/2026` (PT) ou `Dec 2026` (EN). */
export function formatBuildVerified(value: string, lang: Lang): string {
  const [year, month] = value.split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return value;
  return lang === 'pt' ? `${MONTHS_SHORT.pt[month - 1]}/${year}` : `${MONTHS_SHORT.en[month - 1]} ${year}`;
}

export interface LocalizedBuildText {
  playstyle: string;
  summary: string;
  pros: string[];
  cons: string[];
  keyItems: string[];
}

export function getBuildText(build: Build, lang: Lang): LocalizedBuildText {
  if (lang === 'en') {
    return {
      playstyle: build.playstyleEn,
      summary: build.summaryEn,
      pros: build.prosEn,
      cons: build.consEn,
      keyItems: build.keyItemsEn,
    };
  }
  return {
    playstyle: build.playstyle,
    summary: build.summary,
    pros: build.pros,
    cons: build.cons,
    keyItems: build.keyItems,
  };
}

function youtubeSearch(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function poe1Links(title: string): BuildLink[] {
  return [
    { kind: 'maxroll', url: 'https://maxroll.gg/poe/build-guides' },
    { kind: 'poe-ninja', url: 'https://poe.ninja/builds' },
    { kind: 'youtube', url: youtubeSearch(`Path of Exile 3.30 ${title} build guide`) },
  ];
}

function poe2Links(title: string): BuildLink[] {
  return [
    { kind: 'maxroll', url: 'https://maxroll.gg/poe2/build-guides' },
    { kind: 'poe-ninja', url: 'https://poe.ninja/poe2/builds' },
    { kind: 'youtube', url: youtubeSearch(`Path of Exile 2 1.0 ${title} build guide`) },
  ];
}

const POE1_PATCH = '3.30.0f';
const POE2_PATCH = '1.0.0';
const VERIFIED_AT = '2026-12';

export const BUILDS: Build[] = [
  // ───────────────────────── Path of Exile 1 ─────────────────────────
  {
    id: 'poe1-archmage-hierophant',
    game: 'poe1',
    title: 'Archmage Hierophant',
    className: 'Templar',
    ascendancy: 'Hierophant',
    playstyle: 'Caster de mana e raio',
    playstyleEn: 'Mana and lightning caster',
    tags: ['caster', 'bossing', 'mapping'],
    difficulty: 'intermediate',
    budget: 'medium',
    summary:
      'Converte mana em dano com Archmage e escala com reserva de mana e regeneração. Excelente para bossing e mapas, com bom equilíbrio entre dano e sobrevivência quando os itens estão alinhados.',
    summaryEn:
      'Converts mana into damage with Archmage and scales with mana pool and regeneration. Excellent for bossing and maps, with a good balance between damage and survivability when gear is in order.',
    pros: [
      'Dano alto em alvo único e em área',
      'Escala muito bem com investimento',
      'Várias habilidades viáveis (Ball Lightning, Spark, Arc)',
    ],
    prosEn: [
      'High single-target and area damage',
      'Scales very well with investment',
      'Several viable skills (Ball Lightning, Spark, Arc)',
    ],
    cons: [
      'Exige gerenciar mana e reserva',
      'Itens com mana e atributos encarecem',
      'Pode ser frágil sem camadas de defesa',
    ],
    consEn: [
      'Requires managing mana and reservation',
      'Gear with mana and attributes gets expensive',
      'Can be fragile without defense layers',
    ],
    keyItems: [
      'Itens com mana e regeneração',
      'Mindspiral ou foco em mana',
      'Suportes de raio',
      'Flasks de mana',
    ],
    keyItemsEn: ['Items with mana and regeneration', 'Mindspiral or mana-focused gear', 'Lightning supports', 'Mana flasks'],
    patch: POE1_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe1Links('Archmage Hierophant'),
    featured: true,
  },
  {
    id: 'poe1-lightning-arrow-deadeye',
    game: 'poe1',
    title: 'Lightning Arrow Deadeye',
    className: 'Ranger',
    ascendancy: 'Deadeye',
    playstyle: 'Arqueiro de clear rápido',
    playstyleEn: 'Fast-clearing bow ranger',
    tags: ['starter', 'ranged', 'mapping'],
    difficulty: 'beginner',
    budget: 'medium',
    summary:
      'Build clássica de flechas de raio para limpar mapas em alta velocidade. Excelente para farmar moedas no começo da liga e para quem gosta de jogar à distância.',
    summaryEn:
      'Classic lightning arrow build for clearing maps at high speed. Great for farming currency early in the league and for players who enjoy ranged combat.',
    pros: [
      'Clear muito rápido',
      'Boa para farmar moedas no começo da liga',
      'Progressão de upgrades bem clara',
    ],
    prosEn: ['Very fast clear', 'Good for farming currency early in the league', 'Very clear upgrade path'],
    cons: [
      'Exige cuidado com defesa e posicionamento',
      'Depende de um arco com dano elemental alto',
      'Chefes pedem investimento extra em dano',
    ],
    consEn: [
      'Requires care with defense and positioning',
      'Depends on a bow with high elemental damage',
      'Bosses demand extra investment in damage',
    ],
    keyItems: [
      'Arco com dano elemental alto',
      'Quiver com dano e velocidade',
      'Suportes de Lightning Arrow',
      'Flasks de evasão',
    ],
    keyItemsEn: [
      'Bow with high elemental damage',
      'Quiver with damage and speed',
      'Lightning Arrow supports',
      'Evasion flasks',
    ],
    patch: POE1_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe1Links('Lightning Arrow Deadeye'),
  },
  {
    id: 'poe1-righteous-fire-chieftain',
    game: 'poe1',
    title: 'Righteous Fire Chieftain',
    className: 'Marauder',
    ascendancy: 'Chieftain',
    playstyle: 'Tanque de fogo com dano por segundo',
    playstyleEn: 'Fire tank with damage over time',
    tags: ['starter', 'tanky', 'ssf'],
    difficulty: 'beginner',
    budget: 'low',
    summary:
      'Personagem resistente que queima inimigos ao redor enquanto caminha. É uma das formas mais tranquilas de aprender a liga, com boa sinergia de regeneração e resistência a fogo.',
    summaryEn:
      'Sturdy character that burns nearby enemies while walking around. One of the calmest ways to learn the league, with strong synergy between regeneration and fire resistance.',
    pros: [
      'Muito resistente e simples de jogar',
      'Ótimo em SSF e com orçamento baixo',
      'Bom para aprender o ritmo dos mapas',
    ],
    prosEn: ['Very durable and simple to play', 'Great in SSF and on a low budget', 'Good for learning the rhythm of maps'],
    cons: [
      'Dano de chefe mais lento',
      'Depende de resistência a fogo e regeneração',
      'Menos explosivo em conteúdo muito difícil',
    ],
    consEn: ['Slower boss damage', 'Depends on fire resistance and regeneration', 'Less explosive in very hard content'],
    keyItems: ['Vida e resistência a fogo', 'Regeneração de vida', 'Fire Trap para alvo único', 'Flasks de armadura'],
    keyItemsEn: ['Life and fire resistance', 'Life regeneration', 'Fire Trap for single target', 'Armour flasks'],
    patch: POE1_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe1Links('Righteous Fire Chieftain'),
    featured: true,
  },
  {
    id: 'poe1-srs-necromancer',
    game: 'poe1',
    title: 'Summon Raging Spirits Necromancer',
    className: 'Witch',
    ascendancy: 'Necromancer',
    playstyle: 'Exército de minions',
    playstyleEn: 'Minion army',
    tags: ['starter', 'minions', 'ssf'],
    difficulty: 'beginner',
    budget: 'low',
    summary:
      'Invoca crânios flamejantes e outros minions para lutar por você. Build segura, barata e didática para quem está começando ou joga em SSF.',
    summaryEn:
      'Summons flaming skulls and other minions to fight for you. A safe, cheap and beginner-friendly build for new players or SSF.',
    pros: ['Barata e eficiente como league starter', 'Minions absorvem ameaças por você', 'Boa escalada para mapas'],
    prosEn: ['Cheap and efficient as a league starter', 'Minions soak up threats for you', 'Good scaling into maps'],
    cons: [
      'Exige gerenciar minions e gemas',
      'Pode perder ritmo em áreas com muito dano em área',
      'Dano em chefes não é instantâneo',
    ],
    consEn: [
      'Requires managing minions and gems',
      'Can lose momentum in areas with heavy area damage',
      'Boss damage is not instant',
    ],
    keyItems: [
      'Summon Raging Spirits e suportes',
      '+1 de nível para gemas de minion',
      'Vida e resistências',
      'Flasks de movimento',
    ],
    keyItemsEn: [
      'Summon Raging Spirits and supports',
      '+1 to Minion gem levels',
      'Life and resistances',
      'Movement flasks',
    ],
    patch: POE1_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe1Links('Summon Raging Spirits Necromancer'),
  },
  {
    id: 'poe1-poisonous-concoction-pathfinder',
    game: 'poe1',
    title: 'Poisonous Concoction Pathfinder',
    className: 'Ranger',
    ascendancy: 'Pathfinder',
    playstyle: 'Arremesso de frascos venenosos',
    playstyleEn: 'Poison flask thrower',
    tags: ['starter', 'ranged', 'mapping'],
    difficulty: 'beginner',
    budget: 'medium',
    summary:
      'Não depende de arma: o dano vem de frascos de vida e do acúmulo de veneno. É uma opção popular de league start com boa velocidade e progressão acessível.',
    summaryEn:
      "Doesn't rely on a weapon: damage comes from life flasks and stacking poison. A popular league start option with good speed and accessible progression.",
    pros: ['Não exige arma para atacar', 'Veneno forte em área', 'Boa opção para começar a liga'],
    prosEn: ['No weapon needed to attack', 'Strong area poison damage', 'Good option to start the league'],
    cons: ['Depende de flasks e níveis de gema', 'É preciso entender o acúmulo de veneno', 'Defesa baseada em evasão e supressão'],
    consEn: [
      'Relies on flasks and gem levels',
      'You need to understand poison stacking',
      'Defense based on evasion and suppression',
    ],
    keyItems: [
      'Flasks de vida com bons rolls',
      'Gemas de veneno e Poisonous Concoction',
      'Vida, evasão e resistências',
      'Itens com níveis de gema',
    ],
    keyItemsEn: [
      'Life flasks with good rolls',
      'Poison gems and Poisonous Concoction',
      'Life, evasion and resistances',
      'Items with gem levels',
    ],
    patch: POE1_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe1Links('Poisonous Concoction Pathfinder'),
  },

  // ───────────────────────── Path of Exile 2 ─────────────────────────
  {
    id: 'poe2-lightning-arrow-deadeye',
    game: 'poe2',
    title: 'Lightning Arrow Deadeye',
    className: 'Ranger',
    ascendancy: 'Deadeye',
    playstyle: 'Arqueiro de raio',
    playstyleEn: 'Lightning bow ranger',
    tags: ['starter', 'ranged', 'mapping'],
    difficulty: 'beginner',
    budget: 'medium',
    summary:
      'Arquétipo de arco focado em Lightning Arrow para limpar mapas à distância. É uma porta de entrada acessível para quem quer velocidade e dano em área no endgame.',
    summaryEn:
      'Bow archetype built around Lightning Arrow to clear maps from a distance. An accessible entry point for players who want speed and area damage in the endgame.',
    pros: ['Clear rápido à distância', 'Boa progressão com arco e quiver', 'Simples de entender para novos jogadores'],
    prosEn: ['Fast clear from range', 'Good progression with bow and quiver', 'Easy to understand for new players'],
    cons: [
      'Frágil se negligenciar defesa',
      'Depende de arco e suportes corretos',
      'Chefes exigem atenção aos padrões e troca de habilidades',
    ],
    consEn: [
      'Fragile if you neglect defense',
      'Depends on the right bow and supports',
      'Bosses require attention to patterns and skill swapping',
    ],
    keyItems: [
      'Arco com dano elemental alto',
      'Quiver com dano e velocidade',
      'Suportes de Lightning Arrow e Herald',
      'Charms e flasks defensivas',
    ],
    keyItemsEn: [
      'Bow with high elemental damage',
      'Quiver with damage and speed',
      'Lightning Arrow and Herald supports',
      'Defensive charms and flasks',
    ],
    patch: POE2_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe2Links('Lightning Arrow Deadeye'),
  },
  {
    id: 'poe2-spark-archmage-stormweaver',
    game: 'poe2',
    title: 'Spark Archmage Stormweaver',
    className: 'Sorceress',
    ascendancy: 'Stormweaver',
    playstyle: 'Conjuradora de mana e raio',
    playstyleEn: 'Mana and lightning caster',
    tags: ['caster', 'bossing', 'mapping'],
    difficulty: 'intermediate',
    budget: 'medium',
    summary:
      'Combina Spark com Archmage para transformar mana em dano de raio. Excelente em bossing e em mapas com muitos inimigos, com boa sinergia de Energy Shield.',
    summaryEn:
      'Combines Spark with Archmage to turn mana into lightning damage. Excellent for bossing and maps packed with enemies, with strong Energy Shield synergy.',
    pros: ['Dano alto em área e em alvo único', 'Boa sinergia com Energy Shield e mana', 'Confortável no conteúdo de endgame'],
    prosEn: ['High area and single-target damage', 'Good synergy with Energy Shield and mana', 'Comfortable in endgame content'],
    cons: [
      'Exige gerenciar mana e reserva',
      'Equipamento com mana e Energy Shield encarece',
      'Suportes e passivas precisam estar bem alinhados',
    ],
    consEn: [
      'Requires managing mana and reservation',
      'Gear with mana and Energy Shield gets expensive',
      'Supports and passives need to line up well',
    ],
    keyItems: [
      'Itens com mana e Energy Shield',
      'Suportes de Spark e Archmage',
      'Fonte confiável de mana',
      'Charms contra congelamento',
    ],
    keyItemsEn: [
      'Items with mana and Energy Shield',
      'Spark and Archmage supports',
      'Reliable mana source',
      'Charms against freeze',
    ],
    patch: POE2_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe2Links('Spark Archmage Stormweaver'),
    featured: true,
  },
  {
    id: 'poe2-minion-infernalist',
    game: 'poe2',
    title: 'Minion Army Infernalist',
    className: 'Witch',
    ascendancy: 'Infernalist',
    playstyle: 'Invocadora com exército de minions',
    playstyleEn: 'Summoner with a minion army',
    tags: ['starter', 'minions', 'ssf'],
    difficulty: 'beginner',
    budget: 'low',
    summary:
      'Deixa esqueletos e outros minions fazerem o trabalho enquanto você controla a batalha à distância. É uma escolha segura para aprender o jogo e avançar no começo do endgame.',
    summaryEn:
      'Lets skeletons and other minions do the work while you control the battle from a distance. A safe choice for learning the game and progressing through the early endgame.',
    pros: ['Ótima para iniciantes e SSF', 'Minions puxam a atenção dos inimigos', 'Barata para começar'],
    prosEn: ['Great for beginners and SSF', 'Minions draw enemy attention', 'Cheap to get started'],
    cons: [
      'Exige manter minions vivos e reposicioná-los',
      'Dano pode oscilar em encontros com muito dano em área',
      'É preciso gerenciar Spirit',
    ],
    consEn: [
      'Requires keeping minions alive and repositioning them',
      'Damage can swing in encounters with heavy area damage',
      'You need to manage Spirit',
    ],
    keyItems: [
      'Gema de invocação principal bem nivelada',
      'Itens com Spirit e vida',
      'Suportes de minions',
      'Charms e flasks defensivas',
    ],
    keyItemsEn: [
      'Well-leveled main summoning gem',
      'Items with Spirit and life',
      'Minion supports',
      'Defensive charms and flasks',
    ],
    patch: POE2_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe2Links('Minion Army Infernalist'),
  },
  {
    id: 'poe2-ice-strike-invoker',
    game: 'poe2',
    title: 'Ice Strike Invoker',
    className: 'Monk',
    ascendancy: 'Invoker',
    playstyle: 'Monge melee de gelo',
    playstyleEn: 'Ice melee monk',
    tags: ['melee', 'bossing', 'mapping'],
    difficulty: 'intermediate',
    budget: 'medium',
    summary:
      'Estilo melee ágil com Ice Strike, congelamento e combos de Quarterstaff. Muito forte contra chefes e para controlar grupos com freeze quando bem construído.',
    summaryEn:
      'Agile melee style with Ice Strike, freeze and Quarterstaff combos. Very strong against bosses and at controlling groups with freeze when built well.',
    pros: ['Dano alto em chefes', 'Controle de grupo com congelamento', 'Mobilidade e estilo de jogo dinâmicos'],
    prosEn: ['High boss damage', 'Crowd control through freeze', 'Dynamic mobility and playstyle'],
    cons: [
      'Melee exige bom posicionamento',
      'Equipamento e suportes fazem grande diferença',
      'Pode ser punitivo para iniciantes',
    ],
    consEn: [
      'Melee demands good positioning',
      'Gear and supports make a big difference',
      'Can be punishing for beginners',
    ],
    keyItems: [
      'Quarterstaff com dano elemental alto',
      'Itens com Evasion ou Energy Shield',
      'Suportes de Ice Strike e gelo',
      'Charms contra atordoamento',
    ],
    keyItemsEn: [
      'Quarterstaff with high elemental damage',
      'Items with Evasion or Energy Shield',
      'Ice Strike and cold supports',
      'Charms against stun',
    ],
    patch: POE2_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe2Links('Ice Strike Invoker'),
  },
  {
    id: 'poe2-titan-slam-warrior',
    game: 'poe2',
    title: 'Titan Slam Warrior',
    className: 'Warrior',
    ascendancy: 'Titan',
    playstyle: 'Guerreiro de golpes pesados',
    playstyleEn: 'Heavy-hitting warrior',
    tags: ['starter', 'melee', 'tanky'],
    difficulty: 'beginner',
    budget: 'low',
    summary:
      'Guerreiro resistente focado em golpes lentos e pesados com maces. É uma opção direta para quem gosta de melee e quer um personagem que aguente pancada enquanto aprende os padrões dos inimigos.',
    summaryEn:
      'Tough warrior focused on slow, heavy mace slams. A straightforward option for melee fans who want a character that can take a beating while learning enemy patterns.',
    pros: ['Resistente e acessível', 'Dano alto por golpe', 'Bom para aprender o ritmo do PoE 2'],
    prosEn: ['Durable and accessible', 'High damage per hit', 'Good for learning the rhythm of PoE 2'],
    cons: ['Ataques lentos exigem antecipar o inimigo', 'Mobilidade menor', 'Depende de uma boa arma para escalar'],
    consEn: [
      'Slow attacks require anticipating the enemy',
      'Lower mobility',
      'Depends on a good weapon to scale',
    ],
    keyItems: ['Mace com dano físico alto', 'Armadura com vida e resistências', 'Suportes de Slam', 'Charms defensivas'],
    keyItemsEn: ['Mace with high physical damage', 'Armour with life and resistances', 'Slam supports', 'Defensive charms'],
    patch: POE2_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe2Links('Titan Slam Warrior'),
  },
  {
    id: 'poe2-duelist-knight',
    game: 'poe2',
    title: 'Duelist — Knight / Master at Arms',
    className: 'Duelist',
    ascendancy: 'Knight / Master at Arms',
    playstyle: 'Espadachim com parry e sangramento',
    playstyleEn: 'Swordfighter with parry and bleed',
    tags: ['novo', 'melee', 'bossing'],
    difficulty: 'intermediate',
    budget: 'medium',
    summary:
      'O Duelist chegou na 1.0 com as Ascendências Knight e Master at Arms, usando espadas, parry e ataques de precisão. É uma aposta nova e promissora para quem quer um melee técnico.',
    summaryEn:
      'The Duelist arrives in 1.0 with the Knight and Master at Arms Ascendancies, using swords, parry and precision strikes. A promising new pick for players who want a technical melee style.',
    pros: [
      'Classe nova com habilidades próprias (Arcane Parry, Blade Conduit, Cyclone…)',
      'Ótimo potencial para bossing com parry e sangramento',
      'Duas Ascendências com estilos distintos',
    ],
    prosEn: [
      'New class with its own skills (Arcane Parry, Blade Conduit, Cyclone…)',
      'Great bossing potential with parry and bleed',
      'Two Ascendancies with distinct styles',
    ],
    cons: ['Guias e builds ainda estão amadurecendo', 'Exige timing e conhecimento dos chefes', 'Espadas boas podem ficar disputadas no trade'],
    consEn: [
      'Guides and builds are still maturing',
      'Requires timing and boss knowledge',
      'Good swords may be contested on trade',
    ],
    keyItems: [
      'Espada de uma ou duas mãos com dano alto',
      'Itens com precisão, velocidade e vida',
      'Suportes de parry e sangramento',
      'Charms contra atordoamento',
    ],
    keyItemsEn: [
      'One- or two-handed sword with high damage',
      'Items with accuracy, speed and life',
      'Parry and bleed supports',
      'Charms against stun',
    ],
    patch: POE2_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe2Links('Duelist Knight PoE 2 1.0'),
    featured: true,
    isNew: true,
  },
  {
    id: 'poe2-shadow-assassin',
    game: 'poe2',
    title: 'Shadow — Assassin / Infiltrator',
    className: 'Shadow',
    ascendancy: 'Assassin / Infiltrator',
    playstyle: 'Adagas, armadilhas e sombras',
    playstyleEn: 'Daggers, traps and shadows',
    tags: ['novo', 'caster', 'mapping'],
    difficulty: 'intermediate',
    budget: 'medium',
    summary:
      'Também novo na 1.0, o Shadow usa adagas, armadilhas e sombras nas Ascendências Assassin e Infiltrator. Combina dano furtivo, veneno e controle de área.',
    summaryEn:
      'Also new in 1.0, the Shadow uses daggers, traps and shadows through the Assassin and Infiltrator Ascendancies. Combines stealthy damage, poison and area control.',
    pros: [
      'Armadilhas e adagas novas (Fire Trap, Poison Trap, Blade Vortex…)',
      'Duas Ascendências com identidades distintas',
      'Bom potencial de dano em área e em alvo único',
    ],
    prosEn: [
      'New traps and daggers (Fire Trap, Poison Trap, Blade Vortex…)',
      'Two Ascendancies with distinct identities',
      'Good area and single-target damage potential',
    ],
    cons: [
      'Construções ainda em evolução na comunidade',
      'Armadilhas exigem gerenciar posicionamento e cooldowns',
      'Defesa muito dependente de posicionamento',
    ],
    consEn: [
      'Community builds are still evolving',
      'Traps require managing positioning and cooldowns',
      'Defense heavily dependent on positioning',
    ],
    keyItems: [
      'Adagas com dano e velocidade altos',
      'Itens com Evasion ou Energy Shield',
      'Suportes de armadilha ou veneno',
      'Charms e flasks defensivas',
    ],
    keyItemsEn: [
      'Daggers with high damage and speed',
      'Items with Evasion or Energy Shield',
      'Trap or poison supports',
      'Defensive charms and flasks',
    ],
    patch: POE2_PATCH,
    verifiedAt: VERIFIED_AT,
    links: poe2Links('Shadow Assassin Infiltrator PoE 2 1.0'),
    isNew: true,
  },
];

export function getBuildsByGame(game: Build['game']): Build[] {
  return BUILDS.filter((build) => build.game === game);
}

export function buildMatchesQuery(build: Build, rawQuery: string, lang: Lang = 'pt'): boolean {
  const query = rawQuery
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  if (!query) return true;
  const text = getBuildText(build, lang);
  const haystack = [
    build.title,
    build.className,
    build.ascendancy,
    text.playstyle,
    text.summary,
    ...build.tags.map((tag) => BUILD_TAG_LABELS[lang][tag]),
    ...text.keyItems,
  ]
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return query.split(/\s+/).every((term) => haystack.includes(term));
}
