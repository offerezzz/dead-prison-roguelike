// DEAD PRISON — Real GitHub Pixel-Art Asset Loader (via jsDelivr CDN)
// Sources:
//   - donatodesia/Gothicvania (Hooded Hero, 9 Mobs, 3 Bosses, Real Map Tilesets, Torches & Parallax Backgrounds)
//   - acatovic/gothicvania-codex-demo (Gothic Castle background, columns & tileset)

window.DP_ASSETS = {
  CDN_GOTHIC: 'https://cdn.jsdelivr.net/gh/donatodesia/Gothicvania@main/public/assets',
  CDN_CODEX: 'https://cdn.jsdelivr.net/gh/acatovic/gothicvania-codex-demo@main/assets',

  preload(scene) {
    scene.load.crossOrigin = 'anonymous';

    const G = this.CDN_GOTHIC;
    const C = this.CDN_CODEX;
    const H = `${G}/characters/Hooded%20Hero`;

    // 1. Hero individual hand-drawn frames (Hooded Hero)
    for (let i = 1; i <= 4; i++) scene.load.image(`ext_hero_idle_${i - 1}`, `${H}/idle/Sprites/frame${i}.png`);
    for (let i = 1; i <= 6; i++) scene.load.image(`ext_hero_run_${i - 1}`, `${H}/run/Sprites/frame${i}.png`);
    for (let i = 1; i <= 2; i++) scene.load.image(`ext_hero_jump_${i - 1}`, `${H}/jump/Sprites/frame${i}.png`);
    for (let i = 1; i <= 2; i++) scene.load.image(`ext_hero_fall_${i - 1}`, `${H}/fall/Sprites/frame${i}.png`);
    for (let i = 1; i <= 4; i++) scene.load.image(`ext_hero_roll_${i - 1}`, `${H}/roll/Sprites/frame${i * 2 - 1}.png`);
    for (let i = 1; i <= 5; i++) scene.load.image(`ext_hero_atk_${i - 1}`, `${H}/attack/Sprites/frame${i}.png`);
    scene.load.image('ext_hero_hurt', `${H}/hurt/Sprites/frame2.png`);

    // 2. All 9 Gothicvania Mobs + 3 Unique Bosses
    const strips = [
      ['ext_zombie_run', `${G}/characters/skeleton/skeleton-run.png`],
      ['ext_zombie_atk', `${G}/characters/skeleton/skeleton-attack.png`],
      ['ext_archer_run', `${G}/characters/archer/archer-run.png`],
      ['ext_archer_atk', `${G}/characters/archer/archer-attack.png`],
      ['ext_knight_run', `${G}/characters/knight/knight-run.png`],
      ['ext_knight_atk', `${G}/characters/knight/knight-attack.png`],
      ['ext_gargoyle_run', `${G}/characters/flyingeye/flyingeye-run.png`],
      ['ext_gargoyle_atk', `${G}/characters/flyingeye/flyingeye-attack.png`],
      ['ext_exec_run', `${G}/characters/mushroom/mushroom-run.png`],
      ['ext_exec_atk', `${G}/characters/mushroom/mushroom-attack.png`],
      // 4 NEW MOBS matching the exact Gothicvania art style!
      ['ext_goblin_run', `${G}/characters/goblin/goblin-run.png`],
      ['ext_goblin_atk', `${G}/characters/goblin/goblin-attack.png`],
      ['ext_rat_run', `${G}/characters/rat/rat-run.png`],
      ['ext_rat_atk', `${G}/characters/rat/rat-attack.png`],
      ['ext_barbarian_run', `${G}/characters/barbarian/barbarian-run.png`],
      ['ext_barbarian_atk', `${G}/characters/barbarian/barbarian-attack.png`],
      ['ext_paladin_run', `${G}/characters/paladin/paladin-run.png`],
      ['ext_paladin_atk', `${G}/characters/paladin/paladin-attack.png`],
      // 3 Unique Bosses
      ['ext_boss1_idle', `${G}/characters/king/king-idle.png`],
      ['ext_boss1_atk', `${G}/characters/king/king-attack.png`],
      ['ext_boss2_idle', `${G}/characters/necromancer/necromancer-idle.png`],
      ['ext_boss2_atk', `${G}/characters/necromancer/necromancer-attack.png`],
      ['ext_boss3_idle', `${G}/characters/paladin/paladin-idle.png`],
      ['ext_boss3_atk', `${G}/characters/paladin/paladin-attack.png`],
      // Animated Gothicvania wall torch
      ['ext_torch_sheet', `${G}/Cold%20Corridors%20Files/Assets/Torch/torch-sheet.png`]
    ];
    strips.forEach(([k, url]) => scene.load.image(k, url));

    // 3. Real Gothicvania Map Tilesets for all 3 Biomes!
    scene.load.image('ext_tileset_b1', `${G}/Cold%20Corridors%20Files/Assets/Layers/tileset.png`);
    scene.load.image('ext_tileset_b2', `${G}/Cathedral/Tiles.png`);
    scene.load.image('ext_tileset_b3', `${G}/CemeteryWoodsFiles/Layers/tileset.png`);
    scene.load.image('ext_tileset_codex', `${C}/tilemaps/tiles/tileset.png`);

    // 4. Real Gothic Pixel-Art Parallax Backgrounds for all 3 Biomes
    scene.load.image('ext_bg1_b1', `${C}/images/backgrounds/background.png`);
    scene.load.image('ext_bg2_b1', `${C}/images/backgrounds/columns.png`);
    scene.load.image('ext_bg1_b2', `${G}/Cathedral/Background_0.png`);
    scene.load.image('ext_bg2_b2', `${G}/Cathedral/Background_1.png`);
    scene.load.image('ext_bg1_b3', `${G}/CemeteryWoodsFiles/Layers/back.png`);
    scene.load.image('ext_bg2_b3', `${G}/CemeteryWoodsFiles/Layers/middle.png`);
  },

  _findContentBounds(ctx, w, h) {
    try {
      const data = ctx.getImageData(0, 0, w, h).data;
      let minX = w, minY = h, maxX = 0, maxY = 0;
      let found = false;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            found = true;
          }
        }
      }
      if (!found) return null;
      return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
    } catch (e) {
      return { x: 0, y: 0, w, h };
    }
  },

  _blitFitted(scene, srcKey, targetKey, targetW, targetH, srcX = 0, srcY = 0, srcW = null, srcH = null, flipSrc = false) {
    if (!scene.textures.exists(srcKey)) return false;
    const srcImg = scene.textures.get(srcKey).getSourceImage();
    if (!srcImg || !srcImg.width || !srcImg.height) return false;

    const rw = srcW || srcImg.width;
    const rh = srcH || srcImg.height;

    const tmp = document.createElement('canvas');
    tmp.width = rw;
    tmp.height = rh;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(srcImg, srcX, srcY, rw, rh, 0, 0, rw, rh);

    const bounds = this._findContentBounds(tctx, rw, rh);
    if (!bounds || bounds.w < 2 || bounds.h < 2) return false;

    if (scene.textures.exists(targetKey)) {
      scene.textures.remove(targetKey);
    }
    const outTex = scene.textures.createCanvas(targetKey, targetW, targetH);
    const octx = outTex.getContext();
    octx.imageSmoothingEnabled = false;

    const scale = Math.min((targetW - 2) / bounds.w, (targetH - 2) / bounds.h);
    const dw = Math.max(1, Math.round(bounds.w * scale));
    const dh = Math.max(1, Math.round(bounds.h * scale));
    const dx = Math.floor((targetW - dw) / 2);
    const dy = targetH - dh;

    if (flipSrc) {
      octx.translate(targetW, 0);
      octx.scale(-1, 1);
    }
    octx.drawImage(tmp, bounds.x, bounds.y, bounds.w, bounds.h, dx, dy, dw, dh);
    outTex.refresh();
    return true;
  },

  _sliceHorizontalStrip(scene, srcKey, targetKeys, targetW, targetH, flipSrc = false) {
    if (!scene.textures.exists(srcKey)) return;
    const srcImg = scene.textures.get(srcKey).getSourceImage();
    if (!srcImg || !srcImg.width || !srcImg.height) return;

    const frameCount = Math.max(1, Math.round(srcImg.width / srcImg.height));
    const fw = Math.floor(srcImg.width / frameCount);
    const fh = srcImg.height;

    targetKeys.forEach((tk, idx) => {
      const fIdx = Math.min(frameCount - 1, Math.floor((idx / targetKeys.length) * frameCount));
      this._blitFitted(scene, srcKey, tk, targetW, targetH, fIdx * fw, 0, fw, fh, flipSrc);
    });
  },

  // Smart Auto-Tile Extractor: scans a real Gothicvania tileset PNG and picks the richest textured solid brick & top ledge!
  _extractBiomeTiles(scene, srcKey, stoneKey, topKey, rimTintHex) {
    if (!scene.textures.exists(srcKey)) return;
    const img = scene.textures.get(srcKey).getSourceImage();
    if (!img || !img.width || !img.height) return;

    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0);

    const tileSize = 16;
    const cols = Math.floor(img.width / tileSize);
    const rows = Math.floor(img.height / tileSize);

    let bestSolid = null;
    let bestSolidScore = -1;
    let bestTop = null;
    let bestTopScore = -1;

    try {
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const sx = col * tileSize;
          const sy = r * tileSize;
          const data = ctx.getImageData(sx, sy, tileSize, tileSize).data;

          let opaque = 0;
          let sumL = 0, sumL2 = 0;
          let topL = 0, botL = 0;
          const n = tileSize * tileSize;

          for (let y = 0; y < tileSize; y++) {
            for (let x = 0; x < tileSize; x++) {
              const i = (y * tileSize + x) * 4;
              if (data[i + 3] > 210) {
                opaque++;
                const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
                sumL += lum;
                sumL2 += lum * lum;
                if (y < 4) topL += lum;
                if (y >= tileSize - 4) botL += lum;
              }
            }
          }

          const fill = opaque / n;
          if (fill < 0.94) continue; // Only completely solid masonry tiles!

          const mean = sumL / opaque;
          const variance = (sumL2 / opaque) - (mean * mean);
          // Favor textured dark/mid-tone stone (avoid flat black or pure white)
          if (mean < 16 || mean > 190) continue;

          const solidScore = variance * (1 - Math.abs(mean - 68) / 140);
          if (solidScore > bestSolidScore) {
            bestSolidScore = solidScore;
            bestSolid = { sx, sy };
          }

          // Top ledge candidate: brighter along top edge than bottom edge
          const topContrast = (topL - botL) / (4 * tileSize);
          const topScore = variance * 0.6 + topContrast * 18;
          if (topContrast > 8 && topScore > bestTopScore) {
            bestTopScore = topScore;
            bestTop = { sx, sy };
          }
        }
      }
    } catch (e) {
      return;
    }

    const writeTile = (targetKey, tileCoord, addRim) => {
      if (!tileCoord) return;
      if (scene.textures.exists(targetKey)) scene.textures.remove(targetKey);
      const tex = scene.textures.createCanvas(targetKey, 32, 32);
      const octx = tex.getContext();
      octx.imageSmoothingEnabled = false;
      octx.drawImage(img, tileCoord.sx, tileCoord.sy, tileSize, tileSize, 0, 0, 32, 32);
      if (addRim) {
        octx.fillStyle = 'rgba(10, 8, 16, 0.75)';
        octx.fillRect(0, 0, 32, 2);
        octx.fillStyle = rimTintHex;
        octx.fillRect(0, 2, 32, 3);
      }
      tex.refresh();
    };

    if (bestSolid) {
      writeTile(stoneKey, bestSolid, false);
      writeTile(topKey, bestTop || bestSolid, !bestTop);
    }
  },

  applyToTextures(scene) {
    // 1. Replace Hero frames with real hand-drawn Hooded Hero PNGs
    const HW = 48, HH = 48;
    for (let i = 0; i < 4; i++) this._blitFitted(scene, `ext_hero_idle_${i}`, `hero_idle_${i}`, HW, HH);
    for (let i = 0; i < 6; i++) this._blitFitted(scene, `ext_hero_run_${i}`, `hero_run_${i}`, HW, HH);
    for (let i = 0; i < 2; i++) this._blitFitted(scene, `ext_hero_jump_${i}`, `hero_jump_${i}`, HW, HH);
    for (let i = 0; i < 2; i++) this._blitFitted(scene, `ext_hero_fall_${i}`, `hero_fall_${i}`, HW, HH);
    for (let i = 0; i < 4; i++) this._blitFitted(scene, `ext_hero_roll_${i}`, `hero_roll_${i}`, HW, HH);
    this._blitFitted(scene, 'ext_hero_atk_0', 'hero_attack1_0', HW, HH);
    this._blitFitted(scene, 'ext_hero_atk_1', 'hero_attack1_1', HW, HH);
    this._blitFitted(scene, 'ext_hero_atk_2', 'hero_attack2_0', HW, HH);
    this._blitFitted(scene, 'ext_hero_atk_3', 'hero_attack2_1', HW, HH);
    this._blitFitted(scene, 'ext_hero_atk_3', 'hero_attack3_0', HW, HH);
    this._blitFitted(scene, 'ext_hero_atk_4', 'hero_attack3_1', HW, HH);
    this._blitFitted(scene, 'ext_hero_hurt', 'hero_hurt', HW, HH);
    this._blitFitted(scene, 'ext_hero_idle_0', 'hero_parry', HW, HH);
    this._blitFitted(scene, 'ext_hero_idle_1', 'hero_land', HW, HH);
    this._blitFitted(scene, 'ext_hero_idle_2', 'hero_heal_0', HW, HH);
    this._blitFitted(scene, 'ext_hero_idle_3', 'hero_heal_1', HW, HH);

    // 2. Replace all 9 Enemy types with real Gothicvania spritesheets!
    this._sliceHorizontalStrip(scene, 'ext_zombie_run', ['enemy_zombie_0', 'enemy_zombie_1', 'enemy_zombie_2', 'enemy_zombie_3'], 46, 46, true);
    this._sliceHorizontalStrip(scene, 'ext_zombie_atk', ['enemy_zombie_atk'], 46, 46, true);

    this._sliceHorizontalStrip(scene, 'ext_archer_run', ['enemy_archer_0', 'enemy_archer_1', 'enemy_archer_2', 'enemy_archer_3'], 46, 46, true);
    this._sliceHorizontalStrip(scene, 'ext_archer_atk', ['enemy_archer_atk'], 46, 46, true);

    this._sliceHorizontalStrip(scene, 'ext_knight_run', ['enemy_knight_0', 'enemy_knight_1', 'enemy_knight_2', 'enemy_knight_3'], 52, 52, true);
    this._sliceHorizontalStrip(scene, 'ext_knight_atk', ['enemy_knight_atk'], 52, 52, true);

    this._sliceHorizontalStrip(scene, 'ext_gargoyle_run', ['enemy_gargoyle_0', 'enemy_gargoyle_1', 'enemy_gargoyle_2', 'enemy_gargoyle_3'], 46, 38, true);
    this._sliceHorizontalStrip(scene, 'ext_gargoyle_atk', ['enemy_gargoyle_atk'], 46, 38, true);

    this._sliceHorizontalStrip(scene, 'ext_exec_run', ['enemy_executioner_0', 'enemy_executioner_1', 'enemy_executioner_2', 'enemy_executioner_3'], 54, 54, true);
    this._sliceHorizontalStrip(scene, 'ext_exec_atk', ['enemy_executioner_atk'], 54, 54, true);

    // 4 NEW MOBS!
    this._sliceHorizontalStrip(scene, 'ext_goblin_run', ['enemy_goblin_0', 'enemy_goblin_1', 'enemy_goblin_2', 'enemy_goblin_3'], 42, 42, true);
    this._sliceHorizontalStrip(scene, 'ext_goblin_atk', ['enemy_goblin_atk'], 42, 42, true);

    this._sliceHorizontalStrip(scene, 'ext_rat_run', ['enemy_rat_0', 'enemy_rat_1', 'enemy_rat_2', 'enemy_rat_3'], 40, 28, true);
    this._sliceHorizontalStrip(scene, 'ext_rat_atk', ['enemy_rat_atk'], 40, 28, true);

    this._sliceHorizontalStrip(scene, 'ext_barbarian_run', ['enemy_barbarian_0', 'enemy_barbarian_1', 'enemy_barbarian_2', 'enemy_barbarian_3'], 52, 52, true);
    this._sliceHorizontalStrip(scene, 'ext_barbarian_atk', ['enemy_barbarian_atk'], 52, 52, true);

    this._sliceHorizontalStrip(scene, 'ext_paladin_run', ['enemy_paladin_0', 'enemy_paladin_1', 'enemy_paladin_2', 'enemy_paladin_3'], 54, 54, true);
    this._sliceHorizontalStrip(scene, 'ext_paladin_atk', ['enemy_paladin_atk'], 54, 54, true);

    // 3. Replace all 3 Bosses
    this._sliceHorizontalStrip(scene, 'ext_boss1_idle', ['boss_warden_idle_0', 'boss_warden_idle_1'], 78, 86, true);
    this._sliceHorizontalStrip(scene, 'ext_boss1_atk', ['boss_warden_windup', 'boss_warden_attack'], 78, 86, true);

    this._sliceHorizontalStrip(scene, 'ext_boss2_idle', ['boss_alchemist_idle_0', 'boss_alchemist_idle_1'], 78, 86, true);
    this._sliceHorizontalStrip(scene, 'ext_boss2_atk', ['boss_alchemist_windup', 'boss_alchemist_attack'], 78, 86, true);

    this._sliceHorizontalStrip(scene, 'ext_boss3_idle', ['boss_timekeeper_idle_0', 'boss_timekeeper_idle_1'], 78, 86, true);
    this._sliceHorizontalStrip(scene, 'ext_boss3_atk', ['boss_timekeeper_windup', 'boss_timekeeper_attack'], 78, 86, true);

    // 4. Replace Wall Torches with real animated Gothicvania torch-sheet!
    this._sliceHorizontalStrip(scene, 'ext_torch_sheet', ['torch_0', 'torch_1', 'torch_2'], 24, 32, false);

    // 5. Extract Real Hand-Drawn Stone Brick & Ledge Map Textures from GitHub Tilesets!
    this._extractBiomeTiles(scene, 'ext_tileset_b1', 'tile_stone_b1', 'tile_top_b1', 'rgba(92, 148, 186, 0.55)');
    this._extractBiomeTiles(scene, 'ext_tileset_b2', 'tile_stone_b2', 'tile_top_b2', 'rgba(180, 142, 118, 0.55)');
    this._extractBiomeTiles(scene, 'ext_tileset_b3', 'tile_stone_b3', 'tile_top_b3', 'rgba(104, 176, 140, 0.55)');

    // 6. Replace Parallax Backgrounds with real Gothicvania layers
    const bgPairs = [
      ['ext_bg1_b1', 'bg1_b1'], ['ext_bg2_b1', 'bg2_b1'],
      ['ext_bg1_b2', 'bg1_b2'], ['ext_bg2_b2', 'bg2_b2'],
      ['ext_bg1_b3', 'bg1_b3'], ['ext_bg2_b3', 'bg2_b3']
    ];
    bgPairs.forEach(([srcK, dstK]) => {
      if (!scene.textures.exists(srcK)) return;
      const img = scene.textures.get(srcK).getSourceImage();
      if (!img || !img.width || !img.height) return;
      if (scene.textures.exists(dstK)) scene.textures.remove(dstK);
      const scale = Math.max(1, Math.round(360 / img.height));
      const tw = img.width * scale;
      const th = img.height * scale;
      const tex = scene.textures.createCanvas(dstK, tw, th);
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, tw, th);
      tex.refresh();
    });
  }
};
