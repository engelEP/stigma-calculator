import type { Messages } from './en.ts'

/** Brazilian Portuguese texts. Names of classes and ultimates stay as in the game. */
export const pt: Messages = {
  app: {
    title: 'Calculadora de stigmas',
    subtitle: 'Descubra qual Stigma Ultimate usar e qual vale a pena evoluir.',
    language: 'Idioma',
    dataDate: (date) => `Dados do jogo de ${date}. Projeto de fãs, não oficial.`,
    errorTitle: 'Algo deu errado',
    errorHint: 'Seus níveis salvos podem estar corrompidos. Apagá-los costuma resolver.',
    reset: 'Apagar e recarregar',
  },
  help: { about: (subject) => `Explicação: ${subject}` },
  number: {
    outOfRange: (min, max) => `Digite um número inteiro de ${min} a ${max}.`,
    percentUnit: '%',
  },
  profile: {
    title: 'Seu personagem',
    basics: 'Classe e ataque',
    career: 'Classe',
    attack: 'Ataque',
    levels: 'Suas ultimates',
    levelsHint:
      'Digite o nível que aparece no jogo, com o bônus incluído. Por exemplo, se aparecer 45 +1, digite 46. Deixe em 0 se você não tiver essa ultimate.',
    tier: (tier) => `Grupo ${tier}`,
    pvpName: (name) => `${name} (PvP)`,
    equipped: 'Qual você usa agora?',
    advanced: 'Melhorar a estimativa (opcional)',
    advancedHint:
      'Só faz diferença quando uma ultimate bate mais forte e a outra dá mais bônus. Se não tiver certeza desses valores, deixe como estão.',
    share: 'Que parte do seu dano vem da sua ultimate?',
    shareHint:
      'A parte do dano total em um chefe que a própria ultimate causa. Por exemplo, 3 mi de 10 mi são 30%. O resto vem das suas outras habilidades e dos ataques normais.',
    gearBonus: 'Seu bônus permanente de dano a monstros',
    gearBonusHint:
      'O que vem de equipamentos, mascotes, títulos etc., sem contar a ultimate. Quanto mais você tiver, menos o bônus da ultimate acrescenta. Digite 0 se não tiver.',
  },
  recommendation: {
    title: 'Qual usar agora',
    empty: 'Digite o nível de pelo menos uma ultimate de PvE para ver uma recomendação.',
    keep: (name) => `Continue com ${name}`,
    switchTo: (name) => `Troque para ${name}`,
    gain: (gain) => `Aproximadamente ${gain} em relação à que você usa agora.`,
    onlyOne: 'Você não tem outra ultimate que possa ser comparada com ela.',
    best: 'É a melhor das que você tem.',
    ranking: 'Suas ultimates, da melhor para a pior',
    name: 'Ultimate',
    level: 'Nível',
    difference: { damage: 'Dano total', healing: 'Cura', none: 'Bônus' },
    strongerHitOnly: (name, loss) =>
      `${name} bate mais forte, mas no total você causaria aproximadamente ${loss} menos de dano, porque o bônus dela para os seus outros ataques é menor.`,
    equipped: 'Em uso',
    excluded: (names) => `Não incluídas porque o efeito delas é medido de outra forma: ${names}.`,
  },
  assumptions: {
    damage:
      'É uma estimativa contra um único monstro enquanto o bônus dura. Não leva em conta os críticos, a defesa nem os golpes que erram.',
    healing:
      'Estão ordenadas apenas pela cura de cada uso. Os bônus para o grupo não são levados em conta.',
    none: 'Estas ultimates não causam dano por si mesmas. Estão ordenadas apenas pelo bônus contra monstros.',
  },
  upgrade: {
    title: 'O que evoluir',
    description: (name, level) =>
      `Descubra quando cada ultimate supera a sua ${name} Nv.\u00a0${level}.`,
    empty: 'Digite o nível das suas ultimates para ver qual vale a pena evoluir.',
    none: 'Nenhuma outra ultimate consegue superá-la, nem mesmo no nível máximo.',
    useless: (names) => `Estas nunca a superam, nem mesmo no nível máximo: ${names}.`,
    now: (level) => `Agora Nv.\u00a0${level}`,
    notOwned: 'Você não tem',
    name: 'Ultimate',
    goals: {
      damage: [
        {
          id: 'power',
          title: 'Bate mais forte?',
          note: 'sem contar o bônus',
          help: 'Indica se a própria ultimate causa mais dano que a sua ou a partir de qual nível causará.\n\nNão conta o bônus de dano que ela dá aos seus outros ataques. Por isso, “Sim” não significa que você cause mais dano no total: para saber isso, veja “Mais dano total?”.\n\nExemplo: a sua causa 10,7 mi e esta 13,6 mi, mas a sua dá mais bônus.',
        },
        {
          id: 'overall',
          title: 'Mais dano total?',
          note: 'estimativa',
          help: 'Indica se você causaria mais dano no total ao trocar ou a partir de qual nível causaria. Use este dado para decidir.\n\nSoma o golpe da ultimate e o dano dos seus outros ataques, ambos com o bônus dela.\n\nÉ uma estimativa: depende dos valores opcionais do formulário.',
        },
        {
          id: 'withoutLoss',
          title: 'Sem perder nada?',
          note: 'golpe e bônus',
          help: 'Indica se esta ultimate iguala ou supera a sua tanto no golpe quanto no bônus de dano a monstros, ou a partir de qual nível isso acontece.\n\nA partir desse nível vale a pena trocar, seja qual for o seu jeito de jogar.\n\nExemplo: se a sua dá +76%, esta também precisa dar pelo menos +76%.',
        },
      ],
      healing: [
        {
          id: 'power',
          title: 'Cura mais?',
          note: 'sem contar o bônus',
          help: 'Indica se esta ultimate cura mais que a sua ou a partir de qual nível curará.\n\nConta apenas a cura, não o bônus de dano.',
        },
        {
          id: 'withoutLoss',
          title: 'Sem perder nada?',
          note: 'cura e bônus',
          help: 'Indica se esta ultimate iguala ou supera a sua tanto na cura quanto no bônus de dano a monstros, ou a partir de qual nível isso acontece.\n\nA partir desse nível você não perde nada ao trocar.',
        },
      ],
      none: [
        {
          id: 'withoutLoss',
          title: 'Mais bônus?',
          note: 'contra monstros',
          help: 'Indica se esta ultimate dá mais bônus de dano a monstros que a sua ou a partir de qual nível dará.\n\nEstas ultimates não causam dano por si mesmas, então só o bônus é comparado.',
        },
      ],
    },
    experienceNote:
      'A experiência é aproximada: supõe que o seu nível atual não inclui um bônus +.',
    yes: 'Sim',
    no: 'Não',
    never: 'Não, nunca',
    goal: (level) => `Sim no Nv.\u00a0${level}`,
    experience: (amount) => `~${amount} EXP`,
    needsBonus: 'Só com bônus +',
  },
  comparison: {
    title: 'Comparar duas ultimates',
    description:
      'Teste outros níveis para ver como as diferenças mudam. Os níveis do seu personagem não são alterados.',
    current: 'Ultimate atual',
    candidate: 'Ultimate nova',
    notOwned: 'Você ainda não tem esta ultimate, então ela começa no nível 1.',
    sameUltimate: 'Escolha duas ultimates diferentes para compará-las.',
    stat: 'Atributo',
    atLevel: (level) => `Nv.\u00a0${level}`,
    difference: 'Diferença',
    power: { damage: 'Dano por uso', healing: 'Cura por uso', none: 'Potência' },
    powerPerEnergy: 'Por ponto de energia',
    notComparable:
      'O efeito delas é medido de outra forma, então só os bônus e outros atributos são comparados.',
  },
  switchCondition: {
    always: (name) =>
      `${name} é a melhor escolha, não importa que parte do seu dano venha da sua ultimate.`,
    never: (name) =>
      `${name} não vale a pena, não importa que parte do seu dano venha da sua ultimate.`,
    aboveShare: (name, share) =>
      `${name} vale a pena se a sua ultimate atual causar mais de ${share} do seu dano total.`,
    belowShare: (name, share) =>
      `${name} vale a pena se a sua ultimate atual causar menos de ${share} do seu dano total.`,
  },
  simulation: {
    level: 'Nv.',
    linked: 'Usar o mesmo nível nas duas',
    reset: 'Voltar aos meus níveis',
    title: (candidate, current) => `${candidate} comparada com ${current}`,
    power: { damage: 'Dano do golpe', healing: 'Cura' },
    overall: 'Dano total',
    estimate: 'estimativa',
    change: (from, to) => `${from} → ${to}`,
  },
  chart: {
    damage: {
      title: 'Dano do golpe em cada nível',
      description: (current, candidate) =>
        `Gráfico de linhas com o dano por uso de ${current} e ${candidate} em cada nível.`,
      crossover: (name, level, other, otherLevel) =>
        `A partir do Nv.\u00a0${level}, ${name} bate mais forte que ${other} Nv.\u00a0${otherLevel}.`,
      noCrossover: (name, other, otherLevel) =>
        `${name} nunca bate mais forte que ${other} Nv.\u00a0${otherLevel}.`,
    },
    healing: {
      title: 'Cura em cada nível',
      description: (current, candidate) =>
        `Gráfico de linhas com a cura por uso de ${current} e ${candidate} em cada nível.`,
      crossover: (name, level, other, otherLevel) =>
        `A partir do Nv.\u00a0${level}, ${name} cura mais que ${other} Nv.\u00a0${otherLevel}.`,
      noCrossover: (name, other, otherLevel) =>
        `${name} nunca cura mais que ${other} Nv.\u00a0${otherLevel}.`,
    },
  },
  share: {
    button: 'Compartilhar meus níveis',
    copied: 'Link copiado.',
    manual: 'Copie este link:',
    linkLabel: 'Link para os seus níveis',
  },
  delta: { better: 'melhor', worse: 'pior', equal: 'igual' },
  stats: {
    damageRatio: 'Dano (% do ataque)',
    flatDamage: 'Dano fixo',
    healingRatio: 'Cura (% do ataque)',
    flatHealing: 'Cura fixa',
    genkiBombRatio: 'Genki Bomb (% do ataque)',
    flatGenkiBomb: 'Genki Bomb (fixo)',
    commandSummonRatio: 'Command Summon (% do ataque)',
    flatCommandSummon: 'Command Summon (fixo)',
    soulSealRatio: 'Soul Seal (% do ataque)',
    flatSoulSeal: 'Soul Seal (fixo)',
    monsterDamageBonus: 'Bônus de dano a monstros (inclui chefes)',
    damageBonus: 'Bônus de dano',
    warmountDamageBonus: 'Dano com montaria',
    damageToWarmounts: 'Dano a Warmounts',
    debuffedEnemyDamage: 'Dano a alvos enfraquecidos',
    morphedEnemyDamage: 'Dano a inimigos transformados',
    classDamageBonus: 'Dano a todas as classes',
    pvpDamageBonus: 'Dano a jogadores',
    stigmaSkillDamage: 'Dano de habilidades stigma a jogadores',
    attackRatio: 'Ataque',
    flatAttack: 'Ataque fixo',
    monsterAttack: 'Ataque contra monstros',
    critDamage: 'Dano crítico',
    accuracy: 'Precisão',
    ignoreDefense: 'Defesa ignorada',
    healingBonus: 'Bônus de cura',
    shieldRatio: 'Escudo (% da vida máx.)',
    healthRestored: 'Vida recuperada',
    defenseRatio: 'Defesa',
    flatDefense: 'Defesa fixa',
    dodge: 'Esquiva',
    movementSpeed: 'Velocidade de movimento',
    monsterDamageReduction: 'Menos dano de monstros',
    flatMonsterDamageReduction: 'Menos dano por golpe de monstro',
    finalDamageReduction: 'Redução de dano final',
    flatFinalDamageReduction: 'Redução fixa de dano final',
    morphDamageReduction: 'Redução de dano de transformação',
    pvpDamageReduction: 'Menos dano de jogadores',
    reflectReduction: 'Menos dano refletido',
    enemySkillVulnerability: 'Inimigo: dano de habilidade recebido',
    enemyWarmountVulnerability: 'Inimigo: dano de Warmount recebido',
    enemyDefenseReduction: 'Inimigo: menos defesa',
    enemyAttackReduction: 'Inimigo: menos ataque',
    enemyCritResistReduction: 'Inimigo: menos resistência a críticos',
    enemyDebuffResistReduction: 'Inimigo: menos resistência a enfraquecimentos',
    enemyElementalResistReduction: 'Inimigo: menos resistência elemental',
    enemyDodgeReduction: 'Inimigo: menos esquiva',
    enemyDodgeRecovery: 'Inimigo: esquiva recuperada por segundo',
    enemyBlockReduction: 'Inimigo: menos bloqueio',
    enemyBlockRecovery: 'Inimigo: bloqueio recuperado por segundo',
    enemyReflectReduction: 'Inimigo: menos dano refletido',
    enemyHealingReduction: 'Inimigo: menos cura recebida',
    enemyMaxHealthLoss: 'Inimigo: vida removida',
    enemyShieldLoss: 'Inimigo: escudo removido',
    enemySlow: 'Inimigo: menos velocidade',
    manaRestored: 'MP recuperado',
    maxMana: 'MP máximo',
    initialEnergy: 'Energia inicial',
    sharedInitialEnergy: 'Energia inicial compartilhada',
    energyCost: 'Custo de energia',
  },
}
