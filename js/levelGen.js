// DEAD PRISON — Procedural Side-Scroller Biome Generator
// Matches Architecture Graph:
// Prison Cell Spawn -> Dungeon Hall I -> Vertical Shaft (-> Treasure Vault) -> Dungeon Hall II -> Elite Courtyard -> Merchant & Altar -> Boss Gate -> Abyss Warden Arena -> Portal

window.DP_LEVEL_GEN = {
  TILE: 32,

  generate(biomeIndex = 1) {
    const T = this.TILE;
    const worldHeight = 24; // 768px tall
    const rooms = [];
    const solids = [];       // {x, y, moss}
    const platforms = [];    // {x, y} one-way wooden beams
    const spikes = [];       // {x, y}
    const torches = [];      // {x, y}
    const chests = [];       // {x, y, tier}
    const enemies = [];      // {x, y, type}

    const addRectSolid = (tx, ty, tw, th, mossTop = false) => {
      for (let y = ty; y < ty + th; y++) {
        for (let x = tx; x < tx + tw; x++) {
          solids.push({ x: x * T + T / 2, y: y * T + T / 2, moss: mossTop && y === ty });
        }
      }
    };

    const addWoodRow = (tx, ty, len) => {
      for (let x = tx; x < tx + len; x++) {
        platforms.push({ x: x * T + T / 2, y: ty * T + 8 });
      }
    };

    let curX = 0;

    // 1. PRISON CELL SPAWN (w: 18 tiles)
    const rStart = { id: 'start', name: 'Камера Узника', x: curX, y: 12, w: 18, h: 12, color: '#38bdf8' };
    rooms.push(rStart);
    addRectSolid(curX, 20, 18, 4, true); // floor
    addRectSolid(curX, 0, 2, 20, false); // left outer wall
    addRectSolid(curX, 0, 18, 10, false); // ceiling
    addWoodRow(curX + 7, 16, 5);
    torches.push({ x: (curX + 5) * T, y: 18 * T }, { x: (curX + 13) * T, y: 18 * T });
    const spawn = { x: (curX + 4) * T, y: 18.5 * T };
    curX += 18;

    // 2. DUNGEON HALL I (w: 26 tiles)
    const rHall1 = { id: 'hall1', name: 'Тюремный Зал I', x: curX, y: 10, w: 26, h: 14, color: '#64748b' };
    rooms.push(rHall1);
    addRectSolid(curX, 20, 26, 4, true);
    addRectSolid(curX, 0, 26, 8, false);
    // Multi-tier wooden platforms
    addWoodRow(curX + 4, 16, 6);
    addWoodRow(curX + 13, 13, 6);
    addWoodRow(curX + 19, 16, 5);
    // Floor spikes hazard
    for (let sx = curX + 10; sx < curX + 13; sx++) spikes.push({ x: sx * T + T / 2, y: 19 * T + T / 2 });
    torches.push({ x: (curX + 6) * T, y: 18 * T }, { x: (curX + 16) * T, y: 11 * T }, { x: (curX + 22) * T, y: 18 * T });
    enemies.push(
      { x: (curX + 7) * T, y: 18.5 * T, type: 'zombie' },
      { x: (curX + 15) * T, y: 11.5 * T, type: 'archer' },
      { x: (curX + 21) * T, y: 18.5 * T, type: 'zombie' }
    );
    curX += 26;

    // 3. VERTICAL SHAFT + UPPER TREASURE VAULT (w: 20 tiles)
    const rShaft = { id: 'shaft', name: 'Вертикальная Шахта', x: curX, y: 2, w: 20, h: 22, color: '#94a3b8' };
    rooms.push(rShaft);
    const rTreasure = { id: 'treasure', name: 'Сокровищница', x: curX + 4, y: 3, w: 12, h: 5, color: '#facc15' };
    rooms.push(rTreasure);
    addRectSolid(curX, 20, 20, 4, true);
    addRectSolid(curX, 0, 20, 2, false);
    // Climbing platforms up to Treasure Vault
    addWoodRow(curX + 2, 16, 5);
    addWoodRow(curX + 10, 13, 5);
    addWoodRow(curX + 3, 10, 5);
    addWoodRow(curX + 9, 7, 7); // Treasure Vault ledge!
    chests.push({ x: (curX + 12.5) * T, y: 6.2 * T, tier: 'rare' });
    torches.push({ x: (curX + 10) * T, y: 5 * T }, { x: (curX + 15) * T, y: 5 * T }, { x: (curX + 8) * T, y: 18 * T });
    enemies.push(
      { x: (curX + 12) * T, y: 11 * T, type: 'gargoyle' },
      { x: (curX + 15) * T, y: 18.5 * T, type: 'knight' }
    );
    curX += 20;

    // 4. DUNGEON HALL II (w: 26 tiles)
    const rHall2 = { id: 'hall2', name: 'Зал Пыток II', x: curX, y: 9, w: 26, h: 15, color: '#64748b' };
    rooms.push(rHall2);
    addRectSolid(curX, 20, 26, 4, true);
    addRectSolid(curX, 0, 26, 7, false);
    // Raised stone bridge + side wooden decks
    addRectSolid(curX + 9, 15, 7, 1, true);
    addWoodRow(curX + 3, 16, 5);
    addWoodRow(curX + 17, 16, 5);
    addWoodRow(curX + 10, 11, 5);
    for (let sx = curX + 10; sx < curX + 15; sx++) spikes.push({ x: sx * T + T / 2, y: 19 * T + T / 2 });
    torches.push({ x: (curX + 5) * T, y: 18 * T }, { x: (curX + 12) * T, y: 13 * T }, { x: (curX + 21) * T, y: 18 * T });
    enemies.push(
      { x: (curX + 6) * T, y: 18.5 * T, type: 'archer' },
      { x: (curX + 12) * T, y: 13.5 * T, type: 'knight' },
      { x: (curX + 20) * T, y: 13 * T, type: 'gargoyle' },
      { x: (curX + 22) * T, y: 18.5 * T, type: 'zombie' }
    );
    curX += 26;

    // 5. ELITE COURTYARD (w: 22 tiles)
    const rElite = { id: 'elite', name: 'Двор Палачей', x: curX, y: 8, w: 22, h: 16, color: '#f97316' };
    rooms.push(rElite);
    addRectSolid(curX, 20, 22, 4, true);
    addRectSolid(curX, 0, 22, 6, false);
    addWoodRow(curX + 3, 16, 5);
    addWoodRow(curX + 14, 16, 5);
    addWoodRow(curX + 8, 12, 6);
    chests.push({ x: (curX + 11) * T, y: 11.2 * T, tier: 'weapon' });
    torches.push({ x: (curX + 6) * T, y: 18 * T }, { x: (curX + 16) * T, y: 18 * T });
    enemies.push(
      { x: (curX + 11) * T, y: 18.5 * T, type: 'executioner' },
      { x: (curX + 16) * T, y: 14.5 * T, type: 'archer' }
    );
    if (biomeIndex >= 2) {
      enemies.push({ x: (curX + 5) * T, y: 14.5 * T, type: 'gargoyle' });
    }
    curX += 22;

    // 6. MERCHANT & MUTATION ALTAR SANCTUARY (w: 18 tiles)
    const rShop = { id: 'shop', name: 'Торговец и Алтарь', x: curX, y: 11, w: 18, h: 13, color: '#a855f7' };
    rooms.push(rShop);
    addRectSolid(curX, 20, 18, 4, true);
    addRectSolid(curX, 0, 18, 9, false);
    const merchant = { x: (curX + 6) * T, y: 19 * T };
    const altar = { x: (curX + 12) * T, y: 18.6 * T };
    torches.push({ x: (curX + 4) * T, y: 18 * T }, { x: (curX + 9) * T, y: 18 * T }, { x: (curX + 14) * T, y: 18 * T });
    curX += 18;

    // 7. BOSS GATE + ABYSS WARDEN ARENA (w: 30 tiles)
    const bossGateX = curX * T + 16;
    const rBoss = { id: 'boss', name: 'Арена Смотрителя', x: curX, y: 7, w: 30, h: 17, color: '#ef4444' };
    rooms.push(rBoss);
    addRectSolid(curX, 20, 30, 4, true);
    addRectSolid(curX, 0, 30, 5, false);
    addRectSolid(curX + 28, 5, 2, 15, false); // right outer wall
    // Arena tactical one-way platforms
    addWoodRow(curX + 5, 16, 5);
    addWoodRow(curX + 19, 16, 5);
    addWoodRow(curX + 12, 12, 5);
    torches.push(
      { x: (curX + 4) * T, y: 18 * T },
      { x: (curX + 14) * T, y: 18 * T },
      { x: (curX + 24) * T, y: 18 * T }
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
