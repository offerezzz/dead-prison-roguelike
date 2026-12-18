// DEAD PRISON — Smart Orientation-Aware Pixel-Art Asset Loader (v2.5)
// Locks Hero scale & canvas alignment across ALL frames (128x88) so the hero NEVER shrinks on attack!

window.DP_ASSETS = {
  CDN_GOTHIC: 'https://cdn.jsdelivr.net/gh/donatodesia/Gothicvania@main/public/assets',
  CDN_CODEX: 'https://cdn.jsdelivr.net/gh/acatovic/gothicvania-codex-demo@main/assets',

  preload(scene) {
    scene.load.crossOrigin = 'anonymous';

    const G = this.CDN_GOTHIC;
    const C = this.CDN_CODEX;
    const H = `${G}/characters/Hooded%20Hero`;
    const NI = `${G}/not_integrated`;

    // 1. Hero frames (Hooded Hero)
    for (let i = 1; i <= 4; i++) scene.load.image(`ext_hero_idle_${i - 1}`, `${H}/idle/Sprites/frame${i}.png`);
    for (let i = 1; i <= 6; i++) scene.load.image(`ext_hero_run_${i - 1}`, `${H}/run/Sprites/frame${i}.png`);
    for (let i = 1; i <= 2; i++) scene.load.image(`ext_hero_jump_${i - 1}`, `${H}/jump/Sprites/frame${i}.png`);
    for (let i = 1; i <= 2; i++) scene.load.image(`ext_hero_fall_${i - 1}`, `${H}/fall/Sprites/frame${i}.png`);
    for (let i = 1; i <= 4; i++) scene.load.image(`ext_hero_roll_${i - 1}`, `${H}/roll/Sprites/frame${i * 2 - 1}.png`);
    for (let i = 1; i <= 5; i++) scene.load.image(`ext_hero_atk_${i - 1}`, `${H}/attack/Sprites/frame${i}.png`);
    scene.load.image('ext_hero_hurt', `${H}/hurt/Sprites/frame2.png`);

    // 2. All 9 Gothicvania Mobs + 3 Dark Souls 2D Bosses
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
      ['ext_goblin_run', `${G}/characters/goblin/goblin-run.png`],
      ['ext_goblin_atk', `${G}/characters/goblin/goblin-attack.png`],
      ['ext_rat_run', `${G}/characters/rat/rat-run.png`],
      ['ext_rat_atk', `${G}/characters/rat/rat-attack.png`],
      ['ext_barbarian_run', `${G}/characters/barbarian/barbarian-run.png`],
      ['ext_barbarian_atk', `${G}/characters/barbarian/barbarian-attack.png`],
      ['ext_paladin_run', `${G}/characters/paladin/paladin-run.png`],
      ['ext_paladin_atk', `${G}/characters/paladin/paladin-attack.png`],

      ['ext_boss1_idle', `${NI}/Old_Guardian/Old_Guardian_idle.png`],
      ['ext_boss1_atk', `${NI}/Old_Guardian/Old_Guardian_attack_1.png`],
      ['ext_boss2_idle', `${NI}/Old_Golem/Old_Golem_idle.png`],
      ['ext_boss2_atk', `${NI}/Old_Golem/Old_Golem_attack.png`],
      ['ext_boss3_sheet', `${NI}/NightBorne/NightBorne.png`],

      ['ext_obelisk', `${NI}/Obelisk/Obelisk.png`],
      ['ext_torch_sheet', `${G}/Cold%20Corridors%20Files/Assets/Torch/torch-sheet.png`]
    ];
    strips.forEach(([k, url]) => scene.load.image(k, url));

    // 3. Map Tilesets & Parallax Backgrounds
    scene.load.image('ext_tileset_b1', `${G}/Cold%20Corridors%20Files/Assets/Layers/tileset.png`);
    scene.load.image('ext_tileset_b2', `${G}/Cathedral/Tiles.png`);
    scene.load.image('ext_tileset_b3', `${G}/CemeteryWoodsFiles/Layers/tileset.png`);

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

  _detectStripFrames(img) {
    const w = img.width;
    const h = img.height;
    const isVertical = h > w * 1.35;

    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const ctx = tmp.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0);

    if (!isVertical && w >= h && w % h === 0) {
      const count = w / h;
      const frames = [];
      for (let i = 0; i < count; i++) frames.push({ x: i * h, y: 0, w: h, h });
      return frames;
    }
    if (isVertical && h % w === 0) {
      const count = h / w;
      const frames = [];
      for (let i = 0; i < count; i++) frames.push({ x: 0, y: i * w, w, h: w });
      return frames;
    }

    try {
      const data = ctx.getImageData(0, 0, w, h).data;
      const len = isVertical ? h : w;
      const other = isVertical ? w : h;
      const hasInk = new Uint8Array(len);

      for (let a = 0; a < len; a++) {
        for (let b = 0; b < other; b++) {
          const x = isVertical ? b : a;
          const y = isVertical ? a : b;
          if (data[(y * w + x) * 4 + 3] > 20) {
            hasInk[a] = 1;
            break;
          }
        }
      }

      const bands = [];
      let start = -1, gap = 0;
      for (let a = 0; a < len; a++) {
        if (hasInk[a]) {
          if (start === -1) start = a;
          gap = 0;
        } else if (start !== -1) {
          gap++;
          if (gap > 3) {
            bands.push([start, a - gap]);
            start = -1;
            gap = 0;
          }
        }
      }
      if (start !== -1) bands.push([start, len - 1 - gap]);

      const valid = bands.filter(([s, e]) => (e - s + 1) >= 8);
      if (valid.length >= 2) {
        return valid.map(([s, e]) => (
          isVertical
            ? { x: 0, y: s, w, h: e - s + 1 }
            : { x: s, y: 0, w: e - s + 1, h }
        ));
      }
    } catch (_) {}

    const count = isVertical ? Math.max(1, Math.round(h / w)) : Math.max(1, Math.round(w / h));
    const frames = [];
    for (let i = 0; i < count; i++) {
      if (isVertical) {
        const fh = Math.floor(h / count);
        frames.push({ x: 0, y: i * fh, w, h: fh });
      } else {
        const fw = Math.floor(w / count);
        frames.push({ x: i * fw, y: 0, w: fw, h });
      }
    }
    return frames;
  },

  _blitFitted(scene, srcKey, targetKey, targetW, targetH, srcX = 0, srcY = 0, srcW = null, srcH = null, flipSrc = false, fixedScale = null) {
    if (!scene.textures.exists(srcKey)) return null;
    const srcImg = scene.textures.get(srcKey).getSourceImage();
    if (!srcImg || !srcImg.width || !srcImg.height) return null;

    const rw = srcW || srcImg.width;
    const rh = srcH || srcImg.height;

    const tmp = document.createElement('canvas');
    tmp.width = rw;
    tmp.height = rh;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(srcImg, srcX, srcY, rw, rh, 0, 0, rw, rh);

    const bounds = this._findContentBounds(tctx, rw, rh);
    if (!bounds || bounds.w < 2 || bounds.h < 2) return null;

    if (scene.textures.exists(targetKey)) scene.textures.remove(targetKey);
    const outTex = scene.textures.createCanvas(targetKey, targetW, targetH);
    const octx = outTex.getContext();
    octx.imageSmoothingEnabled = false;

    const fitScale = Math.min((targetW - 2) / bounds.w, (targetH - 2) / bounds.h);
    const scale = fixedScale ? Math.min(fixedScale, fitScale) : fitScale;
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
    return scale;
  },

  // Draws a Hero frame with LOCKED scale & locked feet baseline (NEVER shrinks on wide/tall sword attacks!)
  _blitHeroUniform(scene, srcKey, targetKey, targetW, targetH, ref) {
    if (!scene.textures.exists(srcKey)) return;
    const srcImg = scene.textures.get(srcKey).getSourceImage();
    if (!srcImg || !srcImg.width || !srcImg.height) return;

    if (scene.textures.exists(targetKey)) scene.textures.remove(targetKey);
    const outTex = scene.textures.createCanvas(targetKey, targetW, targetH);
    const octx = outTex.getContext();
    octx.imageSmoothingEnabled = false;

    const scale = ref.scale;
    if (srcImg.width === ref.srcW && srcImg.height === ref.srcH) {
      // Exact same Aseprite frame canvas -> draw at identical scale & exact anchor! Zero shrink, zero jitter!
      const dw = Math.round(srcImg.width * scale);
      const dh = Math.round(srcImg.height * scale);
      const dx = Math.floor((targetW - dw) / 2);
      const dy = targetH - Math.round(ref.feetY * scale);
      octx.drawImage(srcImg, 0, 0, srcImg.width, srcImg.height, dx, dy, dw, dh);
    } else {
      // Different source dimensions -> keep exact scale, bottom-align feet!
      const tmp = document.createElement('canvas');
      tmp.width = srcImg.width;
      tmp.height = srcImg.height;
      const tctx = tmp.getContext('2d', { willReadFrequently: true });
      tctx.imageSmoothingEnabled = false;
      tctx.drawImage(srcImg, 0, 0);
      const b = this._findContentBounds(tctx, srcImg.width, srcImg.height) || { x: 0, y: 0, w: srcImg.width, h: srcImg.height };
      const dw = Math.round(b.w * scale);
      const dh = Math.round(b.h * scale);
      const dx = Math.floor((targetW - dw) / 2);
      const dy = targetH - dh;
      octx.drawImage(tmp, b.x, b.y, b.w, b.h, dx, dy, dw, dh);
    }
    outTex.refresh();
  },

  _sliceStrip(scene, srcKey, targetKeys, targetW, targetH, flipSrc = false, fixedScale = null, isAttackPeak = false) {
    if (!scene.textures.exists(srcKey)) return null;
    const srcImg = scene.textures.get(srcKey).getSourceImage();
    if (!srcImg || !srcImg.width || !srcImg.height) return null;

    const frames = this._detectStripFrames(srcImg);
    if (!frames.length) return null;

    let usedScale = fixedScale;
    targetKeys.forEach((tk, idx) => {
      let fIdx;
      if (isAttackPeak && targetKeys.length === 1) {
        fIdx = Math.min(frames.length - 1, Math.floor(frames.length * 0.55));
      } else {
        fIdx = Math.min(frames.length - 1, Math.floor((idx / targetKeys.length) * frames.length));
      }
      const fr = frames[fIdx];
      const s = this._blitFitted(scene, srcKey, tk, targetW, targetH, fr.x, fr.y, fr.w, fr.h, flipSrc, usedScale);
      if (!usedScale && s) usedScale = s;
    });
    return usedScale;
  },

  _extractBiomeTiles(scene, srcKey, stoneKey, topKey, rimTintHex, grade) {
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

    let bestSolid = null, bestSolidScore = -1;
    let bestTop = null, bestTopScore = -1;

    try {
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const sx = col * tileSize;
          const sy = r * tileSize;
          const data = ctx.getImageData(sx, sy, tileSize, tileSize).data;

          let opaque = 0, sumL = 0, sumL2 = 0, topL = 0, botL = 0;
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
          if (opaque / (tileSize * tileSize) < 0.94) continue;
          const mean = sumL / opaque;
          const variance = (sumL2 / opaque) - (mean * mean);
          if (mean < 16 || mean > 190) continue;

          const solidScore = variance * (1 - Math.abs(mean - 68) / 140);
          if (solidScore > bestSolidScore) { bestSolidScore = solidScore; bestSolid = { sx, sy }; }
          const topContrast = (topL - botL) / (4 * tileSize);
          const topScore = variance * 0.6 + topContrast * 18;
          if (topContrast > 8 && topScore > bestTopScore) { bestTopScore = topScore; bestTop = { sx, sy }; }
        }
      }
    } catch (e) { return; }

    const writeTile = (targetKey, tileCoord, addRim) => {
      if (!tileCoord) return;
      if (scene.textures.exists(targetKey)) scene.textures.remove(targetKey);
      const tex = scene.textures.createCanvas(targetKey, 32, 32);
      const octx = tex.getContext();
      octx.imageSmoothingEnabled = false;
      octx.drawImage(img, tileCoord.sx, tileCoord.sy, tileSize, tileSize, 0, 0, 32, 32);

      if (grade) {
        try {
          const idata = octx.getImageData(0, 0, 32, 32);
          const d = idata.data;
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] === 0) continue;
            const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            d[i]     = Math.min(255, Math.round(lum * grade.rMul + grade.rAdd));
            d[i + 1] = Math.min(255, Math.round(lum * grade.gMul + grade.gAdd));
            d[i + 2] = Math.min(255, Math.round(lum * grade.bMul + grade.bAdd));
          }
          octx.putImageData(idata, 0, 0);
        } catch (e) {}
      }
      if (addRim) {
        octx.fillStyle = 'rgba(8, 10, 16, 0.85)';
        octx.fillRect(0, 0, 32, 2);
        octx.fillStyle = rimTintHex;
        octx.fillRect(0, 2, 32, 3);
      }
      tex.refresh();
    };

    if (bestSolid) {
      writeTile(stoneKey, bestSolid, false);
      writeTile(topKey, bestTop || bestSolid, true);
    }
  },

  applyToTextures(scene) {
    // 1. HERO: Large 128x88 uniform canvas, measuring exact standing height from idle_0
    // All animations (idle, run, jump, roll, attack1-3) use the EXACT SAME pixel scale (42px standing height)!
    const HW = 128, HH = 88;
    if (scene.textures.exists('ext_hero_idle_0')) {
      const idleImg = scene.textures.get('ext_hero_idle_0').getSourceImage();
      if (idleImg && idleImg.width && idleImg.height) {
        const tmp = document.createElement('canvas');
        tmp.width = idleImg.width;
        tmp.height = idleImg.height;
        const tctx = tmp.getContext('2d', { willReadFrequently: true });
        tctx.imageSmoothingEnabled = false;
        tctx.drawImage(idleImg, 0, 0);
        const ib = this._findContentBounds(tctx, idleImg.width, idleImg.height) || { x: 0, y: 0, w: idleImg.width, h: idleImg.height };

        const heroRef = {
          scale: 42 / Math.max(1, ib.h),
          srcW: idleImg.width,
          srcH: idleImg.height,
          feetY: ib.y + ib.h
        };

        for (let i = 0; i < 4; i++) this._blitHeroUniform(scene, `ext_hero_idle_${i}`, `hero_idle_${i}`, HW, HH, heroRef);
        for (let i = 0; i < 6; i++) this._blitHeroUniform(scene, `ext_hero_run_${i}`, `hero_run_${i}`, HW, HH, heroRef);
        for (let i = 0; i < 2; i++) this._blitHeroUniform(scene, `ext_hero_jump_${i}`, `hero_jump_${i}`, HW, HH, heroRef);
        for (let i = 0; i < 2; i++) this._blitHeroUniform(scene, `ext_hero_fall_${i}`, `hero_fall_${i}`, HW, HH, heroRef);
        for (let i = 0; i < 4; i++) this._blitHeroUniform(scene, `ext_hero_roll_${i}`, `hero_roll_${i}`, HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_atk_0', 'hero_attack1_0', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_atk_1', 'hero_attack1_1', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_atk_2', 'hero_attack2_0', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_atk_3', 'hero_attack2_1', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_atk_3', 'hero_attack3_0', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_atk_4', 'hero_attack3_1', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_hurt', 'hero_hurt', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_idle_0', 'hero_parry', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_idle_1', 'hero_land', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_idle_2', 'hero_heal_0', HW, HH, heroRef);
        this._blitHeroUniform(scene, 'ext_hero_idle_3', 'hero_heal_1', HW, HH, heroRef);
      }
    }

    // 2. All 9 Gothicvania Mobs
    const mobSpecs = [
      ['zombie', 52, 48], ['archer', 52, 48], ['knight', 58, 54],
      ['gargoyle', 48, 38], ['executioner', 58, 54], ['goblin', 48, 44],
      ['rat', 42, 28], ['barbarian', 58, 54], ['paladin', 58, 54]
    ];
    mobSpecs.forEach(([m, mw, mh]) => {
      const srcBase = m === 'executioner' ? 'exec' : m;
      const ms = this._sliceStrip(scene, `ext_${srcBase}_run`, [`enemy_${m}_0`, `enemy_${m}_1`, `enemy_${m}_2`, `enemy_${m}_3`], mw, mh, true);
      this._sliceStrip(scene, `ext_${srcBase}_atk`, [`enemy_${m}_atk`], mw, mh, true, ms, true);
    });

    // 3. 3 Dark Souls 2D Bosses
    const BW = 112, BH = 96;
    const b1s = this._sliceStrip(scene, 'ext_boss1_idle', ['boss_warden_idle_0', 'boss_warden_idle_1'], BW, BH, true);
    this._sliceStrip(scene, 'ext_boss1_atk', ['boss_warden_windup', 'boss_warden_attack'], BW, BH, true, b1s);

    const b2s = this._sliceStrip(scene, 'ext_boss2_idle', ['boss_alchemist_idle_0', 'boss_alchemist_idle_1'], BW, BH, true);
    this._sliceStrip(scene, 'ext_boss2_atk', ['boss_alchemist_windup', 'boss_alchemist_attack'], BW, BH, true, b2s);

    if (scene.textures.exists('ext_boss3_sheet')) {
      const nbImg = scene.textures.get('ext_boss3_sheet').getSourceImage();
      if (nbImg && nbImg.width >= 640 && nbImg.height >= 240) {
        const b3s = this._blitFitted(scene, 'ext_boss3_sheet', 'boss_timekeeper_idle_0', BW, BH, 0, 0, 80, 80, true);
        this._blitFitted(scene, 'ext_boss3_sheet', 'boss_timekeeper_idle_1', BW, BH, 240, 0, 80, 80, true, b3s);
        this._blitFitted(scene, 'ext_boss3_sheet', 'boss_timekeeper_windup', BW, BH, 400, 160, 80, 80, true, b3s);
        this._blitFitted(scene, 'ext_boss3_sheet', 'boss_timekeeper_attack', BW, BH, 720, 160, 80, 80, true, b3s);
      }
    }

    // 4. Summoning Obelisk & Animated Wall Torch
    this._sliceStrip(scene, 'ext_obelisk', ['summon_altar'], 56, 74, false);
    this._sliceStrip(scene, 'ext_torch_sheet', ['torch_0', 'torch_1', 'torch_2'], 24, 32, false);

    // 5. Dark Atmospheric Stone Masonry Tiles
    this._extractBiomeTiles(scene, 'ext_tileset_b1', 'tile_stone_b1', 'tile_top_b1', 'rgba(98, 134, 166, 0.7)', {
      rMul: 0.36, rAdd: 10, gMul: 0.42, gAdd: 14, bMul: 0.52, bAdd: 22
    });
    this._extractBiomeTiles(scene, 'ext_tileset_b2', 'tile_stone_b2', 'tile_top_b2', 'rgba(176, 134, 108, 0.65)', {
      rMul: 0.48, rAdd: 14, gMul: 0.40, gAdd: 11, bMul: 0.42, bAdd: 14
    });
    this._extractBiomeTiles(scene, 'ext_tileset_b3', 'tile_stone_b3', 'tile_top_b3', 'rgba(96, 158, 128, 0.65)', {
      rMul: 0.34, rAdd: 10, gMul: 0.44, gAdd: 14, bMul: 0.48, bAdd: 18
    });

    // 6. Parallax Backgrounds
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
