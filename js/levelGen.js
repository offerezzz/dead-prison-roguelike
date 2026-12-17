// DEAD PRISON — 3 Distinct Multi-Tier 2D Metroidvania Biome Maps (with exact floor-grounded props & fog-of-war grid)
// Biome 1: Высокая Цитадель (High Castle) -> Boss 1: Смотритель Бездны
// Biome 2: Ядовитые Стоки (Toxic Sewers)  -> Boss 2: Чумной Алхимик
// Biome 3: Часовая Башня (Clock Tower)    -> Boss 3: Хранитель Времени

window.DP_LEVEL_GEN = {
  TILE: 32,

  generate(biomeIndex = 1) {
    const bIdx = Math.max(1, Math.min(3, biomeIndex));
    const T = this.TILE;
    const COLS = 114;
    const ROWS = 56;

    const grid = Array.from({ length: ROWS }, () => new Uint8Array(COLS).fill(1));
    const explored = new Uint8Array(COLS * ROWS); // strict 0 = hidden fog-of-war!
    const rooms = [];
    const platforms = [];
    const spikes = [];
    const torches = [];
    const props = [];
    const chests = [];
    const enemies = [];

    const carve = (x, y, w, h, meta = null) => {
      for (let ry = Math.max(2, y); ry < Math.min(ROWS - 2, y + h); ry++) {
        for (let rx = Math.max(2, x); rx < Math.min(COLS - 2, x + w); rx++) {
          grid[ry][rx] = 0;
        }
      }
      if (meta) {
        rooms.push({ ...meta, x, y, w, h, visited: false });
      }
    };

    const addWoodRow = (tx, ty, len, candles = true) => {
      for (let x = tx; x < tx + len; x++) {
        platforms.push({ x: x * T + T / 2, y: ty * T + 8 });
      }
      if (candles) {
        // Exact top surface of wooden platform is ty * T (with bottom-center origin 0.5, 1)
        torches.push({ x: (tx + 0.8) * T, y: ty * T });
        if (len >= 5) torches.push({ x: (tx + len - 0.8) * T, y: ty * T });
      }
    };

    const addShaftLedges = (sx, topY, botY, width) => {
      let side = 0;
      for (let y = botY - 3; y >= topY + 2; y -= 3) {
        const px = side % 2 === 0 ? sx : sx + Math.max(1, width - 3);
        addWoodRow(px, y, Math.min(3, width), side % 2 === 0);
        side++;
      }
    };

    let spawn, merchant, altar, bossGateX, bossGateY, bossArenaStartX, bossArenaMinY, bossArenaMaxY, bossSpawn, portalPos;

    if (bIdx === 1) {
      // =========================================================================
      // BIOME 1: ВЫСОКАЯ ЦИТАДЕЛЬ (3-Tier Castle Wings + Lower-East Throne)
      // =========================================================================
      carve(4, 22, 16, 10, { id: 'start', name: 'Зал Пробуждения', type: 'start' });
      addWoodRow(10, 28, 5, true);
      props.push(
        { x: 6.5 * T, y: 32 * T, type: 'barrel' },
        { x: 7.7 * T, y: 32 * T, type: 'crate' },
        { x: 12 * T, y: 24.5 * T, type: 'banner' },
        { x: 15 * T, y: 32 * T, type: 'statue' }
      );
      torches.push({ x: 8.8 * T, y: 32 * T }, { x: 16.5 * T, y: 32 * T, blue: true });
      spawn = { x: 7 * T, y: 30.5 * T };

      carve(19, 8, 6, 38, { id: 'shaft_w', name: 'Западная Башня', type: 'shaft' });
      addShaftLedges(19, 9, 46, 6);
      for (let sy = 34; sy <= 40; sy++) spikes.push({ x: 19 * T + 8, y: sy * T + T / 2, orient: 'wall_left' });
      torches.push({ x: 22 * T, y: 46 * T, blue: true });

      carve(5, 8, 15, 8, { id: 'treasure_nw', name: 'Верхняя Сокровищница', type: 'treasure' });
      addWoodRow(8, 13, 5, true);
      chests.push({ x: 7 * T, y: 16 * T, tier: 'rare' }); // Exact floor Y = 16*T!
      props.push({ x: 10 * T, y: 16 * T, type: 'crate' }, { x: 11.2 * T, y: 16 * T, type: 'barrel' }, { x: 13 * T, y: 10 * T, type: 'banner' });
      enemies.push({ x: 14 * T, y: 14.5 * T, type: 'knight' });

      carve(25, 6, 30, 12, { id: 'upper_hall', name: 'Высокая Галерея', type: 'hall' });
      grid[9][34] = 1; grid[10][34] = 1; grid[11][34] = 1; grid[12][34] = 1;
      grid[9][35] = 1; grid[10][35] = 1; grid[11][35] = 1; grid[12][35] = 1;
      addWoodRow(27, 14, 7, true);
      addWoodRow(37, 11, 7, true);
      addWoodRow(46, 14, 6, true);
      props.push(
        { x: 29 * T, y: 14 * T, type: 'crate' },
        { x: 30.2 * T, y: 14 * T, type: 'barrel' },
        { x: 40 * T, y: 8.5 * T, type: 'banner' },
        { x: 49 * T, y: 8.5 * T, type: 'banner' },
        { x: 42 * T, y: 18 * T, type: 'statue' }
      );
      enemies.push(
        { x: 31 * T, y: 16.5 * T, type: 'zombie' },
        { x: 40 * T, y: 9.5 * T, type: 'archer' },
        { x: 48 * T, y: 12.5 * T, type: 'gargoyle' }
      );

      carve(25, 23, 30, 10, { id: 'mid_hall', name: 'Тронная Галерея', type: 'hall' });
      addWoodRow(28, 29, 6, true);
      addWoodRow(38, 27, 7, true);
      addWoodRow(47, 29, 5, true);
      for (let sx = 35; sx <= 38; sx++) spikes.push({ x: sx * T + T / 2, y: 32 * T + T / 2, orient: 'floor' });
      props.push({ x: 31 * T, y: 25 * T, type: 'banner' }, { x: 45 * T, y: 25 * T, type: 'banner' }, { x: 51 * T, y: 33 * T, type: 'barrel' });
      enemies.push(
        { x: 30 * T, y: 31.5 * T, type: 'zombie' },
        { x: 41 * T, y: 25.5 * T, type: 'archer' },
        { x: 49 * T, y: 31.5 * T, type: 'knight' }
      );

      carve(6, 40, 14, 9, { id: 'crypt_secret', name: 'Склеп Оружия', type: 'treasure' });
      chests.push({ x: 9 * T, y: 49 * T, tier: 'weapon' }); // Exact floor Y = 49*T!
      props.push({ x: 12 * T, y: 49 * T, type: 'statue' }, { x: 14 * T, y: 49 * T, type: 'crate' });
      torches.push({ x: 7.5 * T, y: 49 * T, blue: true }, { x: 15.5 * T, y: 49 * T, blue: true });

      carve(25, 39, 30, 11, { id: 'lower_crypt', name: 'Нижние Казематы', type: 'hall' });
      addWoodRow(28, 46, 6, true);
      addWoodRow(38, 43, 8, true);
      addWoodRow(48, 46, 5, true);
      for (let sx = 41; sx <= 44; sx++) spikes.push({ x: sx * T + T / 2, y: 49 * T + T / 2, orient: 'floor' });
      props.push({ x: 30 * T, y: 41.5 * T, type: 'banner' }, { x: 35 * T, y: 50 * T, type: 'statue' }, { x: 50 * T, y: 50 * T, type: 'barrel' });
      enemies.push(
        { x: 32 * T, y: 48.5 * T, type: 'zombie' },
        { x: 41 * T, y: 41.5 * T, type: 'executioner' },
        { x: 50 * T, y: 44.5 * T, type: 'archer' }
      );

      carve(55, 6, 6, 44, { id: 'shaft_c', name: 'Центральная Башня', type: 'shaft' });
      addShaftLedges(55, 8, 50, 6);
      for (let sy = 19; sy <= 24; sy++) spikes.push({ x: 60 * T + 24, y: sy * T + T / 2, orient: 'wall_right' });
      enemies.push({ x: 58 * T, y: 20 * T, type: 'gargoyle' });

      carve(61, 8, 21, 10, { id: 'shop', name: 'Святилище Торговца', type: 'shop' });
      merchant = { x: 67 * T, y: 18 * T };
      altar = { x: 75 * T, y: 18 * T };
      props.push({ x: 64.5 * T, y: 18 * T, type: 'barrel' }, { x: 69.5 * T, y: 18 * T, type: 'crate' }, { x: 71.5 * T, y: 10.5 * T, type: 'banner' }, { x: 78.5 * T, y: 18 * T, type: 'statue' });
      torches.push({ x: 63.5 * T, y: 18 * T }, { x: 71.5 * T, y: 18 * T, blue: true }, { x: 79.5 * T, y: 18 * T });

      carve(61, 24, 21, 11, { id: 'elite', name: 'Двор Палачей', type: 'elite' });
      addWoodRow(64, 31, 5, true);
      addWoodRow(73, 31, 5, true);
      addWoodRow(68, 27, 6, true);
      chests.push({ x: 71 * T, y: 27 * T, tier: 'rare' }); // Exact platform top Y = 27*T!
      props.push({ x: 66 * T, y: 26 * T, type: 'banner' }, { x: 76 * T, y: 26 * T, type: 'banner' });
      enemies.push(
        { x: 71 * T, y: 33.5 * T, type: 'executioner' },
        { x: 76 * T, y: 29.5 * T, type: 'archer' },
        { x: 66 * T, y: 29.5 * T, type: 'gargoyle' }
      );

      carve(80, 14, 5, 35, { id: 'shaft_e', name: 'Спуск к Бездне', type: 'shaft' });
      addShaftLedges(80, 15, 49, 5);

      bossGateX = 85 * T + 16;
      bossGateY = 46.5 * T;
      bossArenaStartX = bossGateX + 48;
      bossArenaMinY = 35 * T;
      bossArenaMaxY = 50 * T;
      carve(85, 35, 26, 14, { id: 'boss', name: 'Трон Смотрителя', type: 'boss' });
      addWoodRow(89, 45, 5, true);
      addWoodRow(101, 45, 5, true);
      addWoodRow(95, 41, 6, true);
      props.push({ x: 90 * T, y: 37.5 * T, type: 'banner' }, { x: 98 * T, y: 37.5 * T, type: 'banner' }, { x: 106 * T, y: 37.5 * T, type: 'banner' }, { x: 98 * T, y: 49 * T, type: 'statue' });
      torches.push({ x: 88 * T, y: 49 * T }, { x: 98 * T, y: 49 * T, blue: true }, { x: 108 * T, y: 49 * T });
      bossSpawn = { x: 103 * T, y: 47 * T };
      portalPos = { x: 108 * T, y: 49 * T };

    } else if (bIdx === 2) {
      // =========================================================================
      // BIOME 2: ЯДОВИТЫЕ СТОКИ (Deep Sluices, Acid Canals & Upper-East Boss Lab)
      // =========================================================================
      carve(4, 8, 16, 10, { id: 'start', name: 'Вход в Стоки', type: 'start' });
      addWoodRow(9, 14, 5, true);
      props.push({ x: 6.5 * T, y: 18 * T, type: 'barrel' }, { x: 15 * T, y: 18 * T, type: 'crate' });
      torches.push({ x: 8 * T, y: 18 * T, blue: true }, { x: 16 * T, y: 18 * T, blue: true });
      spawn = { x: 7 * T, y: 16.5 * T };

      // West Deep Sluice Shaft
      carve(19, 8, 6, 40, { id: 'sluice_w', name: 'Западный Шлюз', type: 'shaft' });
      addShaftLedges(19, 10, 48, 6);
      for (let sy = 20; sy <= 26; sy++) spikes.push({ x: 19 * T + 8, y: sy * T + T / 2, orient: 'wall_left' });

      // Deep Underground Sewer Canal (Lower)
      carve(25, 38, 42, 11, { id: 'canal_low', name: 'Ядовитый Коллектор', type: 'hall' });
      addWoodRow(28, 45, 6, true);
      addWoodRow(38, 42, 7, true);
      addWoodRow(49, 45, 7, true);
      addWoodRow(59, 42, 6, true);
      for (let sx = 34; sx <= 37; sx++) spikes.push({ x: sx * T + T / 2, y: 48 * T + T / 2, orient: 'floor' });
      for (let sx = 54; sx <= 57; sx++) spikes.push({ x: sx * T + T / 2, y: 48 * T + T / 2, orient: 'floor' });
      props.push({ x: 30 * T, y: 49 * T, type: 'barrel' }, { x: 46 * T, y: 49 * T, type: 'statue' }, { x: 62 * T, y: 49 * T, type: 'crate' });
      enemies.push(
        { x: 31 * T, y: 47.5 * T, type: 'zombie' },
        { x: 41 * T, y: 40.5 * T, type: 'archer' },
        { x: 52 * T, y: 43.5 * T, type: 'knight' },
        { x: 61 * T, y: 40.5 * T, type: 'gargoyle' }
      );

      // Middle Alchemy Cistern + Treasure Vault
      carve(25, 22, 26, 11, { id: 'cistern_mid', name: 'Цистерна Чумы', type: 'hall' });
      addWoodRow(28, 29, 6, true);
      addWoodRow(37, 26, 6, true);
      chests.push({ x: 40 * T, y: 26 * T, tier: 'weapon' });
      enemies.push(
        { x: 33 * T, y: 31.5 * T, type: 'executioner' },
        { x: 45 * T, y: 31.5 * T, type: 'archer' }
      );

      // Lower-West Secret Vault
      carve(6, 39, 13, 9, { id: 'sewer_vault', name: 'Затопленный Тайник', type: 'treasure' });
      chests.push({ x: 9 * T, y: 48 * T, tier: 'rare' });
      torches.push({ x: 8 * T, y: 48 * T, blue: true }, { x: 14 * T, y: 48 * T, blue: true });

      // Central Rising Pipe Shaft
      carve(50, 10, 6, 39, { id: 'pipe_c', name: 'Центральный Сток', type: 'shaft' });
      addShaftLedges(50, 12, 48, 6);
      enemies.push({ x: 53 * T, y: 25 * T, type: 'gargoyle' });

      // Sanctuary in Lower-East
      carve(67, 36, 18, 12, { id: 'shop', name: 'Убежище Беглеца', type: 'shop' });
      merchant = { x: 72 * T, y: 48 * T };
      altar = { x: 79 * T, y: 48 * T };
      props.push({ x: 69.5 * T, y: 48 * T, type: 'barrel' }, { x: 82 * T, y: 48 * T, type: 'crate' });
      torches.push({ x: 70 * T, y: 48 * T, blue: true }, { x: 76 * T, y: 48 * T, blue: true });

      // East Climb Shaft to Upper Boss Laboratory
      carve(78, 10, 6, 38, { id: 'shaft_e', name: 'Подъём в Лабораторию', type: 'shaft' });
      addShaftLedges(78, 12, 47, 6);
      for (let sy = 22; sy <= 28; sy++) spikes.push({ x: 83 * T + 24, y: sy * T + T / 2, orient: 'wall_right' });

      // Upper-East Plague Alchemist Arena
      bossGateX = 84 * T + 16;
      bossGateY = 21.5 * T;
      bossArenaStartX = bossGateX + 48;
      bossArenaMinY = 10 * T;
      bossArenaMaxY = 25 * T;
      carve(84, 10, 27, 14, { id: 'boss', name: 'Лаборатория Чумы', type: 'boss' });
      addWoodRow(88, 20, 5, true);
      addWoodRow(101, 20, 5, true);
      addWoodRow(94, 16, 6, true);
      props.push({ x: 91 * T, y: 24 * T, type: 'barrel' }, { x: 97 * T, y: 24 * T, type: 'statue' }, { x: 105 * T, y: 24 * T, type: 'crate' });
      torches.push({ x: 87 * T, y: 24 * T, blue: true }, { x: 97 * T, y: 24 * T, blue: true }, { x: 107 * T, y: 24 * T, blue: true });
      bossSpawn = { x: 102 * T, y: 22 * T };
      portalPos = { x: 108 * T, y: 24 * T };

    } else {
      // =========================================================================
      // BIOME 3: ЧАСОВАЯ БАШНЯ (Vertical Spire Ascent to Time Keeper Summit!)
      // =========================================================================
      carve(6, 40, 20, 10, { id: 'start', name: 'Подножие Башни', type: 'start' });
      addWoodRow(12, 46, 6, true);
      props.push({ x: 9 * T, y: 50 * T, type: 'statue' }, { x: 20 * T, y: 50 * T, type: 'barrel' }, { x: 15 * T, y: 42 * T, type: 'banner' });
      torches.push({ x: 10 * T, y: 50 * T }, { x: 18 * T, y: 50 * T, blue: true });
      spawn = { x: 9 * T, y: 48.5 * T };

      // Grand Clockwork Ascent Shaft 1
      carve(25, 22, 7, 28, { id: 'tower_w', name: 'Западный Механизм', type: 'shaft' });
      addShaftLedges(25, 24, 50, 7);
      for (let sy = 31; sy <= 37; sy++) spikes.push({ x: 25 * T + 8, y: sy * T + T / 2, orient: 'wall_left' });
      enemies.push({ x: 28 * T, y: 34 * T, type: 'gargoyle' });

      // Mid-Tower Pendulum Hall
      carve(32, 24, 34, 12, { id: 'pendulum', name: 'Зал Маятников', type: 'hall' });
      addWoodRow(35, 32, 6, true);
      addWoodRow(45, 29, 7, true);
      addWoodRow(56, 32, 6, true);
      for (let sx = 42; sx <= 45; sx++) spikes.push({ x: sx * T + T / 2, y: 35 * T + T / 2, orient: 'floor' });
      chests.push({ x: 48 * T, y: 29 * T, tier: 'weapon' });
      props.push({ x: 38 * T, y: 26 * T, type: 'banner' }, { x: 54 * T, y: 26 * T, type: 'banner' }, { x: 60 * T, y: 36 * T, type: 'statue' });
      enemies.push(
        { x: 37 * T, y: 34.5 * T, type: 'knight' },
        { x: 48 * T, y: 27.5 * T, type: 'archer' },
        { x: 58 * T, y: 34.5 * T, type: 'executioner' }
      );

      // Lower-Right Armory Vault
      carve(32, 40, 26, 10, { id: 'armory', name: 'Часовая Оружейная', type: 'treasure' });
      addWoodRow(38, 46, 6, true);
      chests.push({ x: 54 * T, y: 50 * T, tier: 'rare' });
      enemies.push({ x: 46 * T, y: 48.5 * T, type: 'knight' }, { x: 41 * T, y: 44.5 * T, type: 'archer' });

      // Central Belfry Shaft (Mid -> Upper Summit)
      carve(65, 8, 7, 30, { id: 'belfry', name: 'Колокольный Пролёт', type: 'shaft' });
      addShaftLedges(65, 10, 38, 7);
      enemies.push({ x: 68 * T, y: 18 * T, type: 'gargoyle' });

      // Upper-West Sanctuary (Merchant & Altar before final Boss!)
      carve(42, 8, 23, 10, { id: 'shop', name: 'Покои Часовщика', type: 'shop' });
      merchant = { x: 50 * T, y: 18 * T };
      altar = { x: 58 * T, y: 18 * T };
      props.push({ x: 46 * T, y: 18 * T, type: 'statue' }, { x: 54 * T, y: 10.5 * T, type: 'banner' });
      torches.push({ x: 48 * T, y: 18 * T }, { x: 56 * T, y: 18 * T, blue: true });

      // Final Boss Arena: Clock Tower Summit (Upper-East!)
      bossGateX = 72 * T + 16;
      bossGateY = 17.5 * T;
      bossArenaStartX = bossGateX + 48;
      bossArenaMinY = 6 * T;
      bossArenaMaxY = 21 * T;
      carve(72, 6, 36, 14, { id: 'boss', name: 'Вершина Часовой Башни', type: 'boss' });
      addWoodRow(77, 16, 6, true);
      addWoodRow(96, 16, 6, true);
      addWoodRow(86, 12, 7, true);
      props.push(
        { x: 78 * T, y: 8.5 * T, type: 'banner' },
        { x: 89 * T, y: 8.5 * T, type: 'banner' },
        { x: 100 * T, y: 8.5 * T, type: 'banner' },
        { x: 89 * T, y: 20 * T, type: 'statue' }
      );
      torches.push({ x: 76 * T, y: 20 * T }, { x: 89 * T, y: 20 * T, blue: true }, { x: 103 * T, y: 20 * T });
      bossSpawn = { x: 99 * T, y: 18 * T };
      portalPos = { x: 104 * T, y: 20 * T };
    }

    // =========================================================================
    // OPTIMIZED SOLID TILE EXTRACTION
    // =========================================================================
    const solidEdges = [];
    const solidFills = [];
    const isAir = (tx, ty) => (tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS && grid[ty][tx] === 0);

    for (let y = 0; y < ROWS; y++) {
      let fillStart = -1;
      for (let x = 0; x < COLS; x++) {
        if (grid[y][x] === 1) {
          const nearAir = isAir(x, y - 1) || isAir(x, y + 1) || isAir(x - 1, y) || isAir(x + 1, y)
            || isAir(x - 1, y - 1) || isAir(x + 1, y - 1) || isAir(x - 1, y + 1) || isAir(x + 1, y + 1);
          if (nearAir) {
            if (fillStart !== -1) {
              solidFills.push({ x: fillStart * T, y: y * T, w: (x - fillStart) * T, h: T });
              fillStart = -1;
            }
            solidEdges.push({ x: x * T + T / 2, y: y * T + T / 2, topRim: isAir(x, y - 1) });
          } else if (fillStart === -1) {
            fillStart = x;
          }
        } else if (fillStart !== -1) {
          solidFills.push({ x: fillStart * T, y: y * T, w: (x - fillStart) * T, h: T });
          fillStart = -1;
        }
      }
      if (fillStart !== -1) solidFills.push({ x: fillStart * T, y: y * T, w: (COLS - fillStart) * T, h: T });
    }

    return {
      biomeIndex: bIdx,
      biomeInfo: window.DP_DATA.BIOMES[bIdx],
      cols: COLS,
      rows: ROWS,
      grid,
      explored,
      worldWidth: COLS * T,
      worldHeight: ROWS * T,
      rooms,
      solidEdges,
      solidFills,
      platforms,
      spikes,
      torches,
      props,
      chests,
      enemies,
      spawn,
      merchant,
      altar,
      bossGateX,
      bossGateY,
      bossArenaStartX,
      bossArenaMinY,
      bossArenaMaxY,
      bossSpawn,
      portalPos
    };
  }
};
