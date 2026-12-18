// DEAD PRISON — Game Balance, 3 Biomes, 9 Unique Mobs, 3 Bosses, Arsenal & Mutations (v2.6)
// Increased melee mob attack ranges so enemies swing at natural weapon reach instead of hugging the player

window.DP_DATA = {
  PHYSICS: {
    GRAVITY: 1060,
    RUN_SPEED: 185,
    JUMP_1: -485,
    JUMP_2: -425,
    DROP_THROUGH_MS: 240,
    ROLL_DISTANCE: 132,
    ROLL_DURATION_MS: 300,
    ROLL_COOLDOWN_MS: 600,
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
      name: 'Тюремные Камеры',
      bossType: 'boss_warden',
      bossTitle: 'СМОТРИТЕЛЬ БЕЗДНЫ',
      fillColor: 0x07101f,
      bgHex: '#0a1f2e',
      dustTints: [0x38d9a9, 0x74c0fc]
    },
    2: {
      id: 2,
      name: 'Закатный Собор',
      bossType: 'boss_alchemist',
      bossTitle: 'ЧУМНОЙ АЛХИМИК',
      fillColor: 0x16101c,
      bgHex: '#24182b',
      dustTints: [0xffd466, 0xff9c66]
    },
    3: {
      id: 3,
      name: 'Проклятый Лес',
      bossType: 'boss_timekeeper',
      bossTitle: 'ХРАНИТЕЛЬ ВРЕМЕНИ',
      fillColor: 0x120c21,
      bgHex: '#18142b',
      dustTints: [0x9ef5e8, 0xc77dff]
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
    { id: 'blood_fury', name: 'Кровавая Ярость', icon: '🩸', desc: 'Удары в спину накладывают кровотечение (5 урона/сек на 4 сек).' },
    { id: 'necromancy', name: 'Некромантия', icon: '💀', desc: 'Каждое убийство врага восстанавливает 3 HP.' },
    { id: 'acrobat', name: 'Акробат', icon: '🔥', desc: 'Уменьшает кулдаун Рывка на 35% и оставляет огненный след.' },
    { id: 'executioner', name: 'Палач', icon: '⚰️', desc: 'Мгновенно добивает врагов с HP ниже 15%.' },
    { id: 'berserk', name: 'Берсерк', icon: '⚡', desc: '+30% к урону ближнего боя в течение 4 сек после убийства.' }
  ],

  ENEMIES: {
    // 1. Skeleton — Double Sword Lunge
    zombie: {
      id: 'zombie',
      name: 'Скелет-Воин',
      hp: 55,
      speed: 58,
      damage: 14,
      range: 74,
      detectRange: 260,
      gold: 12,
      cells: 2,
      shielded: false,
      ranged: false,
      flying: false
    },
    // 2. Undead Archer — Aimed Arrow + Backstep
    archer: {
      id: 'archer',
      name: 'Нежить-Лучник',
      hp: 45,
      speed: 56,
      damage: 14,
      range: 270,
      detectRange: 340,
      gold: 15,
      cells: 3,
      shielded: false,
      ranged: true,
      flying: false
    },
    // 3. Shield Knight — Frontal Block + Shield Bash Sweep
    knight: {
      id: 'knight',
      name: 'Рыцарь со Щитом',
      hp: 110,
      speed: 52,
      damage: 24,
      range: 88,
      detectRange: 270,
      gold: 25,
      cells: 5,
      shielded: true,
      ranged: false,
      flying: false
    },
    // 4. Flying Eye — Swooping Dive-Bomb
    gargoyle: {
      id: 'gargoyle',
      name: 'Око Бездны',
      hp: 65,
      speed: 98,
      damage: 18,
      range: 150,
      detectRange: 320,
      gold: 22,
      cells: 4,
      shielded: false,
      ranged: false,
      flying: true
    },
    // 5. Mushroom Brute — Leap Slam + Twin Spore Wave
    executioner: {
      id: 'executioner',
      name: 'Грибной Громила',
      hp: 145,
      speed: 62,
      damage: 28,
      range: 108,
      detectRange: 300,
      gold: 40,
      cells: 8,
      shielded: false,
      ranged: false,
      flying: false,
      elite: true
    },
    // 6. Goblin Sapper — Throws Bouncing Fire Bomb
    goblin: {
      id: 'goblin',
      name: 'Гоблин-Подрывник',
      hp: 48,
      speed: 78,
      damage: 18,
      range: 220,
      detectRange: 310,
      gold: 18,
      cells: 3,
      shielded: false,
      ranged: true,
      flying: false
    },
    // 7. Plague Rat — Low Frantic Floor Bite-Dash
    rat: {
      id: 'rat',
      name: 'Чумная Крыса',
      hp: 36,
      speed: 88,
      damage: 12,
      range: 125,
      detectRange: 250,
      gold: 10,
      cells: 2,
      shielded: false,
      ranged: false,
      flying: false
    },
    // 8. Barbarian Berserker — Leaping Overhead Axe Cleave
    barbarian: {
      id: 'barbarian',
      name: 'Варвар-Берсерк',
      hp: 125,
      speed: 72,
      damage: 26,
      range: 132,
      detectRange: 290,
      gold: 30,
      cells: 6,
      shielded: false,
      ranged: false,
      flying: false
    },
    // 9. Fallen Paladin — Melee Slash + Holy Shockwave Blade
    paladin: {
      id: 'paladin',
      name: 'Падший Паладин',
      hp: 135,
      speed: 60,
      damage: 25,
      range: 165,
      detectRange: 300,
      gold: 35,
      cells: 7,
      shielded: true,
      ranged: false,
      flying: false,
      elite: true
    },
    // 3 UNIQUE BOSSES
    boss_warden: {
      id: 'boss_warden',
      name: 'СМОТРИТЕЛЬ БЕЗДНЫ',
      hp: 480,
      speed: 100,
      damage: 30,
      range: 126,
      detectRange: 620,
      gold: 160,
      cells: 30,
      isBoss: true
    },
    boss_alchemist: {
      id: 'boss_alchemist',
      name: 'ЧУМНОЙ АЛХИМИК',
      hp: 580,
      speed: 88,
      damage: 32,
      range: 230,
      detectRange: 640,
      gold: 220,
      cells: 45,
      isBoss: true
    },
    boss_timekeeper: {
      id: 'boss_timekeeper',
      name: 'ХРАНИТЕЛЬ ВРЕМЕНИ',
      hp: 680,
      speed: 138,
      damage: 34,
      range: 200,
      detectRange: 660,
      gold: 300,
      cells: 65,
      isBoss: true
    }
  }
};
