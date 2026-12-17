// DEAD PRISON — Game Balance, 3 Biomes, 3 Unique Bosses, Arsenal & Mutations

window.DP_DATA = {
  PHYSICS: {
    GRAVITY: 1080,
    RUN_SPEED: 215,
    JUMP_1: -495,
    JUMP_2: -435,
    DROP_THROUGH_MS: 240,
    ROLL_DISTANCE: 148,
    ROLL_DURATION_MS: 290,
    ROLL_COOLDOWN_MS: 580,
    RALLY_DURATION_MS: 2500,
    PARRY_WINDOW_MS: 350,
    PARRY_STUN_MS: 1600,
    PARRY_HEAL: 10,
    FLASK_MAX: 2,
    FLASK_HEAL_PCT: 0.55,
    FLASK_DRINK_MS: 750,
    TELEGRAPH_MS: 480,
    HITSTOP_HEAVY_MS: 50,
    HITSTOP_PARRY_MS: 65
  },

  BIOMES: {
    1: {
      id: 1,
      name: 'Высокая Цитадель',
      bossType: 'boss_warden',
      bossTitle: 'СМОТРИТЕЛЬ БЕЗДНЫ',
      fillColor: 0x361c2c,
      bgHex: '#241320',
      dustTints: [0xf5d061, 0xe8dcc8]
    },
    2: {
      id: 2,
      name: 'Ядовитые Стоки',
      bossType: 'boss_alchemist',
      bossTitle: 'ЧУМНОЙ АЛХИМИК',
      fillColor: 0x152624,
      bgHex: '#0d1a19',
      dustTints: [0x69db7c, 0x38d9a9]
    },
    3: {
      id: 3,
      name: 'Часовая Башня',
      bossType: 'boss_timekeeper',
      bossTitle: 'ХРАНИТЕЛЬ ВРЕМЕНИ',
      fillColor: 0x1d1b33,
      bgHex: '#131124',
      dustTints: [0xffd43b, 0x74c0fc]
    }
  },

  MELEE_WEAPONS: {
    rusty_sword: {
      id: 'rusty_sword',
      name: 'Ржавый Меч',
      short: 'МЕЧ',
      icon: '⚔️',
      combo: [18, 22, 40],
      speed: 0.95,
      range: 56,
      backstabCrit: false,
      shieldBreak: false,
      desc: 'Сбалансированное 3-ударное комбо (18 / 22 / 40).'
    },
    twin_daggers: {
      id: 'twin_daggers',
      name: 'Кинжалы Ассасина',
      short: 'КИНЖ',
      icon: '🗡️',
      combo: [14, 16, 26],
      speed: 1.35,
      range: 46,
      backstabCrit: true,
      shieldBreak: false,
      desc: 'Быстрые удары. 100% КРИТ (2x) в спину!'
    },
    heavy_broadsword: {
      id: 'heavy_broadsword',
      name: 'Двуручный Палаш',
      short: 'ПАЛАШ',
      icon: '🪓',
      combo: [45, 55, 65],
      speed: 0.65,
      range: 72,
      backstabCrit: false,
      shieldBreak: true,
      desc: 'Мощный размах, 65 урона, пробивает щиты!'
    }
  },

  OFFHAND_WEAPONS: {
    iron_shield: {
      id: 'iron_shield',
      type: 'shield',
      name: 'Железный Щит',
      icon: '🛡️',
      parryDamage: 15,
      bleedOnParry: false,
      desc: 'Парирование (0.35с): оглушение 1.6с, отражение снарядов 3x, +10 HP.'
    },
    spiked_shield: {
      id: 'spiked_shield',
      type: 'shield',
      name: 'Шипастый Щит',
      icon: '⚙️',
      parryDamage: 50,
      bleedOnParry: true,
      desc: 'Парирование наносит 50 урона и накладывает кровотечение!'
    },
    hunting_bow: {
      id: 'hunting_bow',
      type: 'bow',
      name: 'Охотничий Лук',
      icon: '🏹',
      damage: 28,
      critDamage: 52,
      maxAmmo: 8,
      arrowReturnMs: 5000,
      desc: '8 стрел (возвращаются при убийстве или через 5с). Крит при ритмичном выстреле.'
    }
  },

  SKILLS: {
    fire_grenade: {
      id: 'fire_grenade',
      name: 'Огненная Граната',
      short: 'ГРАН',
      icon: '💣',
      cooldownMs: 5000,
      damage: 42,
      radius: 90,
      desc: 'Взрыв по площади + поджог врагов (КД 5с).'
    },
    bear_trap: {
      id: 'bear_trap',
      name: 'Медвежий Капкан',
      short: 'КАПК',
      icon: '🪤',
      cooldownMs: 5000,
      damage: 25,
      rootMs: 2600,
      desc: 'Обездвиживает врага на 2.6с и наносит урон (КД 5с).'
    }
  },

  MUTATIONS: [
    {
      id: 'blood_fury',
      name: 'Кровавая Ярость',
      icon: '🩸',
      desc: 'Удары в спину накладывают кровотечение (5 урона/сек на 4 сек).'
    },
    {
      id: 'necromancy',
      name: 'Некромантия',
      icon: '💀',
      desc: 'Каждое убийство врага восстанавливает 3 HP.'
    },
    {
      id: 'acrobat',
      name: 'Акробат',
      icon: '🔥',
      desc: 'Уменьшает кулдаун Рывка на 35% и оставляет огненный след.'
    },
    {
      id: 'executioner',
      name: 'Палач',
      icon: '⚰️',
      desc: 'Мгновенно добивает врагов с HP ниже 15%.'
    },
    {
      id: 'berserk',
      name: 'Берсерк',
      icon: '⚡',
      desc: '+30% к урону ближнего боя в течение 4 сек после убийства.'
    }
  ],

  ENEMIES: {
    zombie: {
      id: 'zombie',
      name: 'Гниющий Узник',
      hp: 55,
      speed: 62,
      damage: 16,
      range: 46,
      detectRange: 250,
      gold: 12,
      cells: 2,
      shielded: false,
      ranged: false,
      flying: false
    },
    archer: {
      id: 'archer',
      name: 'Скелет-Лучник',
      hp: 45,
      speed: 58,
      damage: 14,
      range: 270,
      detectRange: 330,
      gold: 15,
      cells: 3,
      shielded: false,
      ranged: true,
      flying: false
    },
    knight: {
      id: 'knight',
      name: 'Рыцарь со Щитом',
      hp: 110,
      speed: 54,
      damage: 24,
      range: 62,
      detectRange: 260,
      gold: 25,
      cells: 5,
      shielded: true,
      ranged: false,
      flying: false
    },
    gargoyle: {
      id: 'gargoyle',
      name: 'Каменная Гаргулья',
      hp: 70,
      speed: 105,
      damage: 20,
      range: 52,
      detectRange: 310,
      gold: 22,
      cells: 4,
      shielded: false,
      ranged: false,
      flying: true
    },
    executioner: {
      id: 'executioner',
      name: 'Палач с Цепью',
      hp: 150,
      speed: 68,
      damage: 32,
      range: 74,
      detectRange: 290,
      gold: 40,
      cells: 8,
      shielded: false,
      ranged: false,
      flying: false,
      elite: true
    },
    // BOSS 1 — High Castle
    boss_warden: {
      id: 'boss_warden',
      name: 'СМОТРИТЕЛЬ БЕЗДНЫ',
      hp: 480,
      speed: 105,
      damage: 30,
      range: 96,
      detectRange: 620,
      gold: 160,
      cells: 30,
      isBoss: true
    },
    // BOSS 2 — Toxic Sewers
    boss_alchemist: {
      id: 'boss_alchemist',
      name: 'ЧУМНОЙ АЛХИМИК',
      hp: 580,
      speed: 92,
      damage: 32,
      range: 220,
      detectRange: 640,
      gold: 220,
      cells: 45,
      isBoss: true
    },
    // BOSS 3 — Clock Tower Summit
    boss_timekeeper: {
      id: 'boss_timekeeper',
      name: 'ХРАНИТЕЛЬ ВРЕМЕНИ',
      hp: 680,
      speed: 145,
      damage: 34,
      range: 190,
      detectRange: 660,
      gold: 300,
      cells: 65,
      isBoss: true
    }
  }
};
