// DEAD PRISON — Game Balance, Arsenal, Mutations & Enemy Data

window.DP_DATA = {
  PHYSICS: {
    GRAVITY: 1150,
    RUN_SPEED: 310,
    JUMP_1: -520,
    JUMP_2: -460,
    DROP_THROUGH_MS: 220,
    ROLL_DISTANCE: 175,
    ROLL_DURATION_MS: 260,
    ROLL_COOLDOWN_MS: 550,
    RALLY_DURATION_MS: 2500,
    PARRY_WINDOW_MS: 350,
    PARRY_STUN_MS: 1600,
    PARRY_HEAL: 10,
    FLASK_MAX: 2,
    FLASK_HEAL_PCT: 0.55,
    FLASK_DRINK_MS: 750,
    TELEGRAPH_MS: 450,
    HITSTOP_HEAVY_MS: 45,
    HITSTOP_PARRY_MS: 60
  },

  MELEE_WEAPONS: {
    rusty_sword: {
      id: 'rusty_sword',
      name: 'Ржавый Меч',
      icon: '⚔️',
      combo: [18, 22, 40],
      speed: 1.0,
      range: 54,
      backstabCrit: false,
      shieldBreak: false,
      desc: 'Сбалансированное 3-ударное комбо (18 / 22 / 40).'
    },
    twin_daggers: {
      id: 'twin_daggers',
      name: 'Кинжалы Ассасина',
      icon: '🗡️',
      combo: [14, 16, 26],
      speed: 1.45,
      range: 44,
      backstabCrit: true,
      shieldBreak: false,
      desc: 'Сверхбыстрые удары. 100% КРИТ (2x) в спину!'
    },
    heavy_broadsword: {
      id: 'heavy_broadsword',
      name: 'Двуручный Палаш',
      icon: '🪓',
      combo: [45, 55, 65],
      speed: 0.68,
      range: 70,
      backstabCrit: false,
      shieldBreak: true,
      desc: 'Медленный размах, 65 урона, пробивает щиты!'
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
      icon: '💣',
      cooldownMs: 5000,
      damage: 42,
      radius: 90,
      desc: 'Взрыв по площади + поджог врагов (КД 5с).'
    },
    bear_trap: {
      id: 'bear_trap',
      name: 'Медвежий Капкан',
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
      speed: 78,
      damage: 16,
      range: 46,
      detectRange: 260,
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
      speed: 70,
      damage: 14,
      range: 280,
      detectRange: 340,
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
      speed: 68,
      damage: 24,
      range: 62,
      detectRange: 270,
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
      speed: 130,
      damage: 20,
      range: 52,
      detectRange: 320,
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
      speed: 82,
      damage: 32,
      range: 74,
      detectRange: 300,
      gold: 40,
      cells: 8,
      shielded: false,
      ranged: false,
      flying: false,
      elite: true
    },
    boss: {
      id: 'boss',
      name: 'СМОТРИТЕЛЬ БЕЗДНЫ',
      hp: 520,
      speed: 125,
      damage: 34,
      range: 92,
      detectRange: 600,
      gold: 180,
      cells: 35,
      isBoss: true
    }
  }
};
