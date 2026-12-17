// DEAD PRISON — Procedural Side-Scroller Castle Biome Generator
// Includes Dead Cells style castle props: banners, barrels, crates, candlelit ledges

window.DP_LEVEL_GEN = {
  TILE: 32,

  generate(biomeIndex = 1) {
    const T = this.TILE;
    const worldHeight = 24;
    const rooms = [];
    const solids = [];
    const platforms = [];
    const spikes = [];
    const torches = [];
    const props = []; // {x, y, type: 'barrel'|'crate'|'banner'}
    const chests = [];
    const enemies = [];

    const addRectSolid = (tx, ty, tw, th, topRim = false) => {
      for (let y = ty; y < ty + th; y++) {
        for (let x = tx; x < tx + tw; x++) {
          solids.push({ x: x * T + T / 2, y: y * T + T / 2, moss: topRim && y === ty });
        }
      }
    };

    const addWoodRow = (tx, ty, len, withCandles = true) => {
      for (let x = tx; x < tx + len; x++) {
        platforms.push({ x: x * T + T / 2, y: ty * T + 8 });
      }
      if (withCandles) {
        torches.push({ x: (tx + 1) * T, y: ty * T - 12 });
        if (len >= 5) torches.push({ x: (tx + len - 1) * T, y: ty * T - 12 });
      }
    };

    let curX = 0;

    // 1. PRISON CELL SPAWN (w: 18 tiles)
    rooms.push({ id: 'start', name: 'Зал Пробуждения', x: curX, y: 12, w: 18, h: 12 });
    addRectSolid(curX, 20, 18, 4, true);
    addRectSolid(curX, 0, 2, 20, false);
    addRectSolid(curX, 0, 18, 10, false);
    addWoodRow(curX + 7, 16, 5);
    torches.push({ x: (curX + 5) * T, y: 19 * T }, { x: (curX + 13) * T, y: 19 * T });
    props.push(
      { x: (curX + 3) * T, y: 19.5 * T, type: 'barrel' },
      { x: (curX + 14) * T, y: 19.5 * T, type: 'crate' },
      { x: (curX + 9.5) * T, y: 12 * T, type: 'banner' }
    );
    const spawn = { x: (curX + 4) * T, y: 18.5 * T };
    curX += 18;

    // 2. DUNGEON HALL I (w: 26 tiles)
    rooms.push({ id: 'hall1', name: 'Галерея Стражи I', x: curX, y: 10, w: 26, h: 14 });
    addRectSolid(curX, 20, 26, 4, true);
    addRectSolid(curX, 0, 26, 8, false);
    addWoodRow(curX + 4, 16, 6);
    addWoodRow(curX + 13, 13, 6);
    addWoodRow(curX + 19, 16, 5);
    for (let sx = curX + 10; sx < curX + 13; sx++) spikes.push({ x: sx * T + T / 2, y: 19 * T + T / 2 });
    props.push(
      { x: (curX + 5) * T, y: 15.1 * T, type: 'crate' },
      { x: (curX + 6) * T, y: 15.1 * T, type: 'barrel' },
      { x: (curX + 11) * T, y: 10.5 * T, type: 'banner' },
      { x: (curX + 21) * T, y: 10.5 * T, type: 'banner' },
      { x: (curX + 23) * T, y: 19.5 * T, type: 'barrel' }
    );
    enemies.push(
      { x: (curX + 7) * T, y: 18.5 * T, type: 'zombie' },
      { x: (curX + 15) * T, y: 11.5 * T, type: 'archer' },
      { x: (curX + 21) * T, y: 18.5 * T, type: 'zombie' }
    );
    curX += 26;

    // 3. VERTICAL SHAFT + UPPER TREASURE VAULT (w: 20 tiles)
    rooms.push({ id: 'shaft', name: 'Башенная Шахта', x: curX, y: 2, w: 20, h: 22 });
    rooms.push({ id: 'treasure', name: 'Сокровищница', x: curX + 4, y: 3, w: 12, h: 5 });
    addRectSolid(curX, 20, 20, 4, true);
    addRectSolid(curX, 0, 20, 2, false);
    addWoodRow(curX + 2, 16, 5);
    addWoodRow(curX + 10, 13, 5);
    addWoodRow(curX + 3, 10, 5);
    addWoodRow(curX + 9, 7, 7);
    chests.push({ x: (curX + 12.5) * T, y: 6.2 * T, tier: 'rare' });
    props.push(
      { x: (curX + 10) * T, y: 6.1 * T, type: 'crate' },
      { x: (curX + 15) * T, y: 6.1 * T, type: 'barrel' },
      { x: (curX + 7) * T, y: 19.5 * T, type: 'barrel' }
    );
    enemies.push(
      { x: (curX + 12) * T, y: 11 * T, type: 'gargoyle' },
      { x: (curX + 15) * T, y: 18.5 * T, type: 'knight' }
    );
    curX += 20;

    // 4. DUNGEON HALL II (w: 26 tiles)
    rooms.push({ id: 'hall2', name: 'Зал Пиршеств II', x: curX, y: 9, w: 26, h: 15 });
    addRectSolid(curX, 20, 26, 4, true);
    addRectSolid(curX, 0, 26, 7, false);
    addRectSolid(curX + 9, 15, 7, 1, true);
    addWoodRow(curX + 3, 16, 5);
    addWoodRow(curX + 17, 16, 5);
    addWoodRow(curX + 10, 11, 5);
    for (let sx = curX + 10; sx < curX + 15; sx++) spikes.push({ x: sx * T + T / 2, y: 19 * T + T / 2 });
    props.push(
      { x: (curX + 6) * T, y: 9.5 * T, type: 'banner' },
      { x: (curX + 19) * T, y: 9.5 * T, type: 'banner' },
      { x: (curX + 11) * T, y: 14.5 * T, type: 'barrel' },
      { x: (curX + 22) * T, y: 19.5 * T, type: 'crate' }
    );
    enemies.push(
      { x: (curX + 6) * T, y: 18.5 * T, type: 'archer' },
      { x: (curX + 12) * T, y: 13.5 * T, type: 'knight' },
      { x: (curX + 20) * T, y: 13 * T, type: 'gargoyle' },
      { x: (curX + 22) * T, y: 18.5 * T, type: 'zombie' }
    );
    curX += 26;

    // 5. ELITE COURTYARD (w: 22 tiles)
    rooms.push({ id: 'elite', name: 'Двор Палачей', x: curX, y: 8, w: 22, h: 16 });
    addRectSolid(curX, 20, 22, 4, true);
    addRectSolid(curX, 0, 22, 6, false);
    addWoodRow(curX + 3, 16, 5);
    addWoodRow(curX + 14, 16, 5);
    addWoodRow(curX + 8, 12, 6);
    chests.push({ x: (curX + 11) * T, y: 11.2 * T, tier: 'weapon' });
    props.push(
      { x: (curX + 5) * T, y: 9 * T, type: 'banner' },
      { x: (curX + 17) * T, y: 9 * T, type: 'banner' },
      { x: (curX + 4) * T, y: 19.5 * T, type: 'crate' }
    );
    enemies.push(
      { x: (curX + 11) * T, y: 18.5 * T, type: 'executioner' },
      { x: (curX + 16) * T, y: 14.5 * T, type: 'archer' }
    );
    if (biomeIndex >= 2) {
      enemies.push({ x: (curX + 5) * T, y: 14.5 * T, type: 'gargoyle' });
    }
    curX += 22;

    // 6. MERCHANT & MUTATION ALTAR SANCTUARY (w: 18 tiles)
    rooms.push({ id: 'shop', name: 'Торговец и Алтарь', x: curX, y: 11, w: 18, h: 13 });
    addRectSolid(curX, 20, 18, 4, true);
    addRectSolid(curX, 0, 18, 9, false);
    const merchant = { x: (curX + 6) * T, y: 19 * T };
    const altar = { x: (curX + 12) * T, y: 18.6 * T };
    torches.push({ x: (curX + 4) * T, y: 19 * T }, { x: (curX + 9) * T, y: 19 * T }, { x: (curX + 14) * T, y: 19 * T });
    props.push(
      { x: (curX + 4.5) * T, y: 19.5 * T, type: 'barrel' },
      { x: (curX + 7.5) * T, y: 19.5 * T, type: 'crate' },
      { x: (curX + 9) * T, y: 11.5 * T, type: 'banner' }
    );
    curX += 18;

    // 7. BOSS GATE + ABYSS WARDEN ARENA (w: 30 tiles)
    const bossGateX = curX * T + 16;
    rooms.push({ id: 'boss', name: 'Тронный Зал Смотрителя', x: curX, y: 7, w: 30, h: 17 });
    addRectSolid(curX, 20, 30, 4, true);
    addRectSolid(curX, 0, 30, 5, false);
    addRectSolid(curX + 28, 5, 2, 15, false);
    addWoodRow(curX + 5, 16, 5);
    addWoodRow(curX + 19, 16, 5);
    addWoodRow(curX + 12, 12, 5);
    torches.push(
      { x: (curX + 4) * T, y: 19 * T },
      { x: (curX + 14) * T, y: 19 * T },
      { x: (curX + 24) * T, y: 19 * T }
    );
    props.push(
      { x: (curX + 8) * T, y: 8 * T, type: 'banner' },
      { x: (curX + 15) * T, y: 8 * T, type: 'banner' },
      { x: (curX + 22) * T, y: 8 * T, type: 'banner' }
    );
    const bossSpawn = { x: (curX + 21) * T, y: 18 * T };
    const portalPos = { x: (curX + 25.5) * T, y: 18.4 * T };
    curX += 30;

    return {
      biomeIndex,
      worldWidth: curX * T,
      worldHeight: worldHeight * T,
      rooms,
      solids,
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
      bossArenaStartX: bossGateX + 48,
      bossSpawn,
      portalPos
    };
  }
};
