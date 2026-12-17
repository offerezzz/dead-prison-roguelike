// DEAD PRISON — True 2D Multi-Tier Metroidvania Castle Generator (NOT a flat 1D hallway!)
// Carves interconnected Upper, Middle, and Lower castle wings with vertical shafts,
// branching loops, wall-spike chutes, treasure vaults, sanctuary, and deep throne room.

window.DP_LEVEL_GEN = {
  TILE: 32,

  generate(biomeIndex = 1) {
    const T = this.TILE;
    const COLS = 114;
    const ROWS = 56;

    // 1 = solid castle masonry, 0 = carved interior room/corridor
    const grid = Array.from({ length: ROWS }, () => new Uint8Array(COLS).fill(1));
    const rooms = [];
    const platforms = [];   // {x, y}
    const spikes = [];      // {x, y, orient: 'floor'|'wall_left'|'wall_right'}
    const torches = [];     // {x, y, blue?: boolean}
    const props = [];       // {x, y, type: 'barrel'|'crate'|'banner'|'statue'}
    const chests = [];      // {x, y, tier}
    const enemies = [];     // {x, y, type}

    const carve = (x, y, w, h, meta = null) => {
      for (let ry = Math.max(2, y); ry < Math.min(ROWS - 2, y + h); ry++) {
        for (let rx = Math.max(2, x); rx < Math.min(COLS - 2, x + w); rx++) {
          grid[ry][rx] = 0;
        }
      }
      if (meta) {
        rooms.push({ ...meta, x, y, w, h, visited: meta.id === 'start' });
      }
    };

    const addWoodRow = (tx, ty, len, candles = true) => {
      for (let x = tx; x < tx + len; x++) {
        platforms.push({ x: x * T + T / 2, y: ty * T + 8 });
      }
      if (candles) {
        torches.push({ x: (tx + 0.8) * T, y: ty * T - 10 });
        if (len >= 5) torches.push({ x: (tx + len - 0.8) * T, y: ty * T - 10 });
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

    // Slight procedural variation per biome so every run feels fresh
    const vShift = (biomeIndex % 2 === 0) ? 1 : 0;

    // =========================================================================
    // 1. MIDDLE WING — START CHAMBER (x: 4..20, y: 22..32)
    // =========================================================================
    carve(4, 22, 16, 10, { id: 'start', name: 'Зал Пробуждения', type: 'start' });
    addWoodRow(10, 28, 5, true);
    props.push(
      { x: 6.5 * T, y: 31.2 * T, type: 'barrel' },
      { x: 7.5 * T, y: 31.2 * T, type: 'crate' },
      { x: 12 * T, y: 24.5 * T, type: 'banner' },
      { x: 15 * T, y: 30.2 * T, type: 'statue' }
    );
    torches.push({ x: 8 * T, y: 31 * T }, { x: 16 * T, y: 31 * T, blue: true });
    const spawn = { x: 7 * T, y: 30.5 * T };

    // =========================================================================
    // 2. WEST VERTICAL TOWER SHAFT (connects Upper, Mid, Lower! x: 19..25, y: 8..46)
    // =========================================================================
    carve(19, 8, 6, 38, { id: 'shaft_w', name: 'Западная Башня', type: 'shaft' });
    addShaftLedges(19, 9, 46, 6);
    // Wall spikes on lower left drop wall (just like the screenshot!)
    for (let sy = 34; sy <= 40; sy++) {
      spikes.push({ x: 19 * T + 8, y: sy * T + T / 2, orient: 'wall_left' });
    }
    torches.push({ x: 22 * T, y: 15 * T, blue: true }, { x: 22 * T, y: 36 * T, blue: true });

    // =========================================================================
    // 3. UPPER-WEST ROYAL TREASURE BALCONY (x: 5..19, y: 8..16)
    // =========================================================================
    carve(5, 8, 15, 8, { id: 'treasure_nw', name: 'Верхняя Сокровищница', type: 'treasure' });
    addWoodRow(8, 13, 5, true);
    chests.push({ x: 7 * T, y: 15.2 * T, tier: 'rare' });
    props.push(
      { x: 10 * T, y: 15.2 * T, type: 'crate' },
      { x: 11 * T, y: 15.2 * T, type: 'barrel' },
      { x: 13 * T, y: 10 * T, type: 'banner' }
    );
    enemies.push({ x: 14 * T, y: 14.5 * T, type: 'knight' });

    // =========================================================================
    // 4. UPPER-CENTER HIGH PEAK GALLERY (x: 25..55, y: 6..18)
    // =========================================================================
    carve(25, 6 + vShift, 30, 12, { id: 'upper_hall', name: 'Высокая Галерея', type: 'hall' });
    // Architectural stone pillar in the middle of the room (like screenshot!)
    grid[9][34] = 1; grid[10][34] = 1; grid[11][34] = 1; grid[12][34] = 1;
    grid[9][35] = 1; grid[10][35] = 1; grid[11][35] = 1; grid[12][35] = 1;
    addWoodRow(27, 14, 7, true);
    addWoodRow(37, 11, 7, true);
    addWoodRow(46, 14, 6, true);
    props.push(
      { x: 29 * T, y: 13.1 * T, type: 'crate' },
      { x: 30 * T, y: 13.1 * T, type: 'barrel' },
      { x: 40 * T, y: 8.5 * T, type: 'banner' },
      { x: 49 * T, y: 8.5 * T, type: 'banner' },
      { x: 42 * T, y: 16.2 * T, type: 'statue' }
    );
    enemies.push(
      { x: 31 * T, y: 16.5 * T, type: 'zombie' },
      { x: 40 * T, y: 9.5 * T, type: 'archer' },
      { x: 48 * T, y: 12.5 * T, type: 'gargoyle' }
    );

    // =========================================================================
    // 5. MIDDLE-CENTER GRAND CORRIDOR (x: 25..55, y: 23..33)
    // =========================================================================
    carve(25, 23, 30, 10, { id: 'mid_hall', name: 'Тронная Галерея', type: 'hall' });
    addWoodRow(28, 29, 6, true);
    addWoodRow(38, 27, 7, true);
    addWoodRow(47, 29, 5, true);
    for (let sx = 35; sx <= 38; sx++) spikes.push({ x: sx * T + T / 2, y: 32 * T + T / 2, orient: 'floor' });
    props.push(
      { x: 31 * T, y: 25 * T, type: 'banner' },
      { x: 45 * T, y: 25 * T, type: 'banner' },
      { x: 51 * T, y: 32.2 * T, type: 'barrel' }
    );
    enemies.push(
      { x: 30 * T, y: 31.5 * T, type: 'zombie' },
      { x: 41 * T, y: 25.5 * T, type: 'archer' },
      { x: 49 * T, y: 31.5 * T, type: 'knight' }
    );

    // =========================================================================
    // 6. LOWER WING — DEEP CRYPT & TREASURE ALCOVE (x: 6..55, y: 39..50)
    // =========================================================================
    carve(6, 40, 14, 9, { id: 'crypt_secret', name: 'Склеп Оружия', type: 'treasure' });
    chests.push({ x: 9 * T, y: 48.2 * T, tier: 'weapon' });
    props.push({ x: 12 * T, y: 47.2 * T, type: 'statue' }, { x: 14 * T, y: 48.2 * T, type: 'crate' });
    torches.push({ x: 8 * T, y: 48 * T, blue: true }, { x: 15 * T, y: 48 * T, blue: true });

    carve(25, 39, 30, 11, { id: 'lower_crypt', name: 'Нижние Казематы', type: 'hall' });
    addWoodRow(28, 46, 6, true);
    addWoodRow(38, 43, 8, true);
    addWoodRow(48, 46, 5, true);
    for (let sx = 41; sx <= 44; sx++) spikes.push({ x: sx * T + T / 2, y: 49 * T + T / 2, orient: 'floor' });
    props.push(
      { x: 30 * T, y: 41.5 * T, type: 'banner' },
      { x: 35 * T, y: 48.2 * T, type: 'statue' },
      { x: 50 * T, y: 48.2 * T, type: 'barrel' }
    );
    enemies.push(
      { x: 32 * T, y: 48.5 * T, type: 'zombie' },
      { x: 41 * T, y: 41.5 * T, type: 'executioner' },
      { x: 50 * T, y: 44.5 * T, type: 'archer' }
    );

    // =========================================================================
    // 7. CENTRAL CASTLE TOWER SHAFT (connects all 3 tiers! x: 55..61, y: 6..50)
    // =========================================================================
    carve(55, 6, 6, 44, { id: 'shaft_c', name: 'Центральная Башня', type: 'shaft' });
    addShaftLedges(55, 8, 50, 6);
    for (let sy = 19; sy <= 24; sy++) {
      spikes.push({ x: 60 * T + 24, y: sy * T + T / 2, orient: 'wall_right' });
    }
    enemies.push({ x: 58 * T, y: 20 * T, type: 'gargoyle' });

    // =========================================================================
    // 8. UPPER-EAST SANCTUARY: MERCHANT & MUTATION ALTAR (x: 61..82, y: 8..18)
    // =========================================================================
    carve(61, 8, 21, 10, { id: 'shop', name: 'Святилище Торговца', type: 'shop' });
    const merchant = { x: 67 * T, y: 17 * T };
    const altar = { x: 75 * T, y: 16.6 * T };
    props.push(
      { x: 64.5 * T, y: 17.2 * T, type: 'barrel' },
      { x: 69 * T, y: 17.2 * T, type: 'crate' },
      { x: 71.5 * T, y: 10.5 * T, type: 'banner' },
      { x: 78.5 * T, y: 16.2 * T, type: 'statue' }
    );
    torches.push(
      { x: 64 * T, y: 17 * T },
      { x: 71 * T, y: 17 * T, blue: true },
      { x: 78 * T, y: 17 * T }
    );

    // =========================================================================
    // 9. MIDDLE-EAST ELITE COURTYARD (x: 61..82, y: 24..35)
    // =========================================================================
    carve(61, 24, 21, 11, { id: 'elite', name: 'Двор Палачей', type: 'elite' });
    addWoodRow(64, 31, 5, true);
    addWoodRow(73, 31, 5, true);
    addWoodRow(68, 27, 6, true);
    chests.push({ x: 71 * T, y: 26.2 * T, tier: 'rare' });
    props.push(
      { x: 66 * T, y: 26 * T, type: 'banner' },
      { x: 76 * T, y: 26 * T, type: 'banner' }
    );
    enemies.push(
      { x: 71 * T, y: 33.5 * T, type: 'executioner' },
      { x: 76 * T, y: 29.5 * T, type: 'archer' },
      { x: 66 * T, y: 29.5 * T, type: 'gargoyle' }
    );

    // =========================================================================
    // 10. EAST DESCENT SHAFT (x: 80..85, y: 14..49) -> leads to Lower Boss Arena
    // =========================================================================
    carve(80, 14, 5, 35, { id: 'shaft_e', name: 'Спуск к Бездне', type: 'shaft' });
    addShaftLedges(80, 15, 49, 5);
    torches.push({ x: 82 * T, y: 38 * T, blue: true });

    // =========================================================================
    // 11. LOWER-EAST ABYSS WARDEN THRONE ARENA (x: 85..111, y: 35..49)
    // =========================================================================
    const bossGateX = 85 * T + 16;
    carve(85, 35, 26, 14, { id: 'boss', name: 'Трон Смотрителя', type: 'boss' });
    addWoodRow(89, 45, 5, true);
    addWoodRow(101, 45, 5, true);
    addWoodRow(95, 41, 6, true);
    props.push(
      { x: 90 * T, y: 37.5 * T, type: 'banner' },
      { x: 98 * T, y: 37.5 * T, type: 'banner' },
      { x: 106 * T, y: 37.5 * T, type: 'banner' },
      { x: 98 * T, y: 47.2 * T, type: 'statue' }
    );
    torches.push(
      { x: 88 * T, y: 48 * T },
      { x: 98 * T, y: 48 * T, blue: true },
      { x: 108 * T, y: 48 * T }
    );
    const bossSpawn = { x: 103 * T, y: 47 * T };
    const portalPos = { x: 108 * T, y: 47.2 * T };

    // =========================================================================
    // OPTIMIZED SOLID TILE EXTRACTION (only edge tiles get physics bodies!)
    // =========================================================================
    const solidEdges = [];     // {x, y, topRim, hasAirBelow, hasAirLeft, hasAirRight}
    const solidFills = [];     // merged horizontal strips of deep interior rock (no physics needed!)

    const isAir = (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return false;
      return grid[ty][tx] === 0;
    };

    for (let y = 0; y < ROWS; y++) {
      let fillStart = -1;
      for (let x = 0; x < COLS; x++) {
        if (grid[y][x] === 1) {
          const airUp = isAir(x, y - 1);
          const airDown = isAir(x, y + 1);
          const airLeft = isAir(x - 1, y);
          const airRight = isAir(x + 1, y);
          const airDiag = isAir(x - 1, y - 1) || isAir(x + 1, y - 1) || isAir(x - 1, y + 1) || isAir(x + 1, y + 1);

          if (airUp || airDown || airLeft || airRight || airDiag) {
            if (fillStart !== -1) {
              solidFills.push({ x: fillStart * T, y: y * T, w: (x - fillStart) * T, h: T });
              fillStart = -1;
            }
            solidEdges.push({
              x: x * T + T / 2,
              y: y * T + T / 2,
              topRim: airUp
            });
          } else {
            if (fillStart === -1) fillStart = x;
          }
        } else if (fillStart !== -1) {
          solidFills.push({ x: fillStart * T, y: y * T, w: (x - fillStart) * T, h: T });
          fillStart = -1;
        }
      }
      if (fillStart !== -1) {
        solidFills.push({ x: fillStart * T, y: y * T, w: (COLS - fillStart) * T, h: T });
      }
    }

    return {
      biomeIndex,
      cols: COLS,
      rows: ROWS,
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
      bossGateY: 46.5 * T,
      bossArenaStartX: bossGateX + 48,
      bossArenaMinY: 35 * T,
      bossSpawn,
      portalPos
    };
  }
};
