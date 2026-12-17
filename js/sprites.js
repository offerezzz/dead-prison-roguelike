// DEAD PRISON — High-Detail Pixel-Art Generator (16x16, 32x32, 64x80)
// Strict dark outline (#0a0a0e), 3-tone shading (shadow, base, highlight), imageSmoothingEnabled = false

window.DP_SPRITES = {
  generateAll(scene) {
    this._scene = scene;
    this._buildTiles();
    this._buildProps();
    this._buildHero();
    this._buildEnemies();
    this._buildBoss();
    this._buildParallaxBGs();
  },

  _makeCanvas(key, w, h, scale, drawFn) {
    const tex = this._scene.textures.createCanvas(key, w * scale, h * scale);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const px = (x, y, color, rw = 1, rh = 1) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x) * scale, Math.floor(y) * scale, Math.floor(rw) * scale, Math.floor(rh) * scale);
    };
    drawFn(px, ctx, scale);
    tex.refresh();
  },

  // Helper: draws a 2D pixel art grid with a palette map + auto-outline option
  _drawGrid(px, grid, palette, ox = 0, oy = 0, autoOutline = true) {
    const h = grid.length;
    const w = grid[0].length;
    if (autoOutline) {
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (grid[y][x] !== '.') continue;
          for (const [dx, dy] of dirs) {
            const ny = y + dy, nx = x + dx;
            if (ny >= 0 && ny < h && nx >= 0 && nx < w && grid[ny][nx] !== '.' && grid[ny][nx] !== ' ') {
              px(ox + x, oy + y, '#0a0a0e');
              break;
            }
          }
        }
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = grid[y][x];
        if (ch !== '.' && ch !== ' ' && palette[ch]) {
          px(ox + x, oy + y, palette[ch]);
        }
      }
    }
  },

  _buildTiles() {
    // 16x16 Stone Brick Floor with cracks & chips (scaled 2x -> 32x32)
    const drawStone = (px, withMoss) => {
      // Base mortar
      px(0, 0, '#0a0a0e', 16, 16);
      const bricks = [
        [1, 1, 6, 6], [8, 1, 7, 6],
        [1, 8, 3, 7], [5, 8, 6, 7], [12, 8, 3, 7]
      ];
      bricks.forEach(([bx, by, bw, bh]) => {
        px(bx, by, '#2a2a38', bw, bh);       // shadow
        px(bx, by, '#3c3d50', bw - 1, bh - 1); // base
        px(bx, by, '#555770', bw - 1, 1);      // top highlight
        px(bx, by, '#4b4d63', 1, bh - 2);      // left highlight
      });
      // Cracks & stone chips
      px(3, 3, '#171722', 1, 2);
      px(4, 4, '#171722', 1, 1);
      px(10, 4, '#171722', 2, 1);
      px(8, 11, '#171722', 1, 2);
      if (withMoss) {
        // Hanging dungeon moss along top edge
        px(0, 0, '#163826', 16, 2);
        px(1, 0, '#2a6b44', 14, 1);
        px(2, 1, '#3da15f', 4, 1);
        px(9, 1, '#3da15f', 5, 1);
        px(3, 2, '#2a6b44', 2, 2);
        px(11, 2, '#2a6b44', 2, 1);
        px(12, 3, '#163826', 1, 1);
      }
    };
    this._makeCanvas('tile_stone', 16, 16, 2, (px) => drawStone(px, false));
    this._makeCanvas('tile_stone_moss', 16, 16, 2, (px) => drawStone(px, true));

    // One-way Wooden Platform with iron rivets (16x8 scaled 2x -> 32x16)
    this._makeCanvas('tile_wood_plat', 16, 8, 2, (px) => {
      px(0, 0, '#0a0a0e', 16, 7);
      px(0, 1, '#4a2c1d', 16, 5);   // shadow wood
      px(0, 1, '#6e432b', 16, 3);   // base wood
      px(0, 1, '#945d3c', 16, 1);   // top highlight
      // Plank seams
      px(5, 1, '#2b170e', 1, 5);
      px(11, 1, '#2b170e', 1, 5);
      // Iron brackets & rivets
      px(1, 1, '#454a59', 2, 5);
      px(1, 2, '#8b95ad', 1, 1);
      px(13, 1, '#454a59', 2, 5);
      px(14, 2, '#8b95ad', 1, 1);
      // Wood grain dots
      px(7, 3, '#4a2c1d', 2, 1);
      px(9, 2, '#945d3c', 1, 1);
    });

    // Floor Spikes (16x16 scaled 2x -> 32x32)
    this._makeCanvas('tile_spike', 16, 16, 2, (px) => {
      const spikes = [1, 6, 11];
      spikes.forEach((sx) => {
        px(sx + 1, 4, '#0a0a0e', 2, 12);
        px(sx, 8, '#0a0a0e', 4, 8);
        px(sx + 1, 5, '#c7d0e0', 1, 10); // bright edge
        px(sx + 2, 6, '#5c6475', 1, 9);  // shadow edge
        px(sx, 11, '#7c8599', 1, 4);
        px(sx + 3, 11, '#3b404d', 1, 4);
        // Blood tips
        px(sx + 1, 5, '#b81d24', 1, 2);
      });
      px(0, 14, '#0a0a0e', 16, 2);
      px(1, 15, '#3b404d', 14, 1);
    });
  },

  _buildProps() {
    // Wall Torch (3 animated flame frames, 12x16 scaled 2x)
    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_${f}`, 12, 16, 2, (px) => {
        // Iron bracket & handle
        px(4, 9, '#0a0a0e', 4, 7);
        px(5, 10, '#5a3a28', 2, 5);
        px(3, 8, '#0a0a0e', 6, 2);
        px(4, 8, '#62697a', 4, 1);
        // Animated flame
        const shift = f === 1 ? -1 : f === 2 ? 1 : 0;
        px(4 + shift, 2, '#d9381e', 4, 6);
        px(5 + shift, 1, '#d9381e', 2, 2);
        px(4 + shift, 4, '#ff8c1a', 3, 4);
        px(5 + shift, 5, '#fff08a', 2, 3);
      });
    }

    // Forged Iron Chest (closed & open, 16x14 scaled 2x)
    this._makeCanvas('chest_closed', 16, 14, 2, (px) => {
      px(1, 3, '#0a0a0e', 14, 11);
      px(2, 4, '#6e3f24', 12, 9);
      px(2, 4, '#945834', 12, 3);
      // Iron bands
      px(2, 4, '#474e61', 2, 9);
      px(12, 4, '#474e61', 2, 9);
      px(2, 7, '#0a0a0e', 12, 1);
      // Gold lock
      px(7, 6, '#b8860b', 2, 3);
      px(7, 6, '#ffe066', 2, 1);
    });

    this._makeCanvas('chest_open', 16, 14, 2, (px) => {
      px(1, 2, '#0a0a0e', 14, 12);
      px(2, 3, '#3b2113', 12, 4);
      px(2, 7, '#6e3f24', 12, 6);
      px(2, 7, '#474e61', 2, 6);
      px(12, 7, '#474e61', 2, 6);
      px(4, 6, '#ffd166', 8, 2); // gold glint inside
    });

    // Mutation Altar (20x24 scaled 2x)
    this._makeCanvas('altar', 20, 24, 2, (px) => {
      px(2, 18, '#0a0a0e', 16, 6);
      px(3, 19, '#3a3b4f', 14, 4);
      px(4, 19, '#575975', 12, 1);
      px(5, 8, '#0a0a0e', 10, 11);
      px(6, 9, '#2e2f42', 8, 9);
      px(7, 9, '#4c4e6b', 4, 9);
      // Floating purple crystal
      px(8, 2, '#0a0a0e', 4, 6);
      px(9, 3, '#9d4edd', 2, 4);
      px(9, 3, '#e0aaff', 1, 2);
      // Glowing runes
      px(8, 12, '#c77dff', 4, 1);
      px(9, 14, '#c77dff', 2, 2);
    });

    // Merchant NPC (16x20 scaled 2x)
    this._makeCanvas('merchant', 16, 20, 2, (px) => {
      const grid = [
        '.....ggggg......',
        '....gGGGGGg.....',
        '...gGgggggGg....',
        '...gG.y.y.Gg....',
        '...gGgggggGg....',
        '..gGGbbbbGGg....',
        '..gGbbYYbbGg....',
        '..gGbbbbbbGg....',
        '.gGGbbbbbbGGg...',
        '.gGbbbbbbbbGg...',
        '.gGbbGGGGbbGg...',
        '..gGbbbbbbGg....',
        '..gGbbbbbbGg....',
        '...gbbbbbbg.....',
        '...gbb..bbg.....',
        '...gbb..bbg.....',
        '...gdd..ddg.....',
        '...ddd..ddd.....'
      ];
      this._drawGrid(px, grid, {
        g: '#1a4236', G: '#2a6f5b', b: '#4a2e1d', Y: '#ffd166', y: '#70f3ff', d: '#1c1824'
      }, 0, 2);
    });

    // Boss Gate (16x48 scaled 2x)
    this._makeCanvas('boss_gate', 16, 48, 2, (px) => {
      px(1, 0, '#0a0a0e', 14, 48);
      for (let x = 3; x <= 11; x += 4) {
        px(x, 1, '#3b3e4f', 2, 46);
        px(x, 1, '#686e87', 1, 46);
      }
      for (let y = 6; y < 46; y += 10) {
        px(2, y, '#272936', 12, 2);
        px(2, y, '#555b73', 12, 1);
      }
      // Crimson skull lock in center
      px(5, 20, '#800f2f', 6, 6);
      px(6, 21, '#ff4d6d', 4, 4);
      px(7, 22, '#0a0a0e', 1, 1);
      px(9, 22, '#0a0a0e', 1, 1);
    });

    // Biome Portal (20x28 scaled 2x)
    this._makeCanvas('portal', 20, 28, 2, (px) => {
      px(2, 2, '#0a0a0e', 16, 26);
      px(3, 3, '#383a4f', 14, 24);
      px(5, 5, '#0b1d3a', 10, 22);
      px(6, 6, '#0077b6', 8, 20);
      px(7, 8, '#00b4d8', 6, 16);
      px(8, 10, '#90e0ef', 4, 12);
      px(9, 13, '#ffffff', 2, 6);
    });

    // Projectiles, Drops, FX
    this._makeCanvas('arrow', 12, 4, 2, (px) => {
      px(0, 1, '#0a0a0e', 12, 2);
      px(1, 1, '#a66b3c', 8, 1);
      px(9, 0, '#d6deeb', 2, 3);
      px(0, 0, '#ff4d6d', 2, 3);
    });

    this._makeCanvas('grenade', 8, 8, 2, (px) => {
      px(2, 2, '#0a0a0e', 5, 5);
      px(3, 3, '#4a4e5e', 3, 3);
      px(4, 1, '#ff9f1c', 2, 2);
      px(4, 0, '#fff3b0', 1, 1);
    });

    this._makeCanvas('trap_open', 14, 6, 2, (px) => {
      px(1, 3, '#0a0a0e', 12, 3);
      px(2, 4, '#6d758a', 10, 1);
      px(2, 1, '#b8c1d9', 1, 3);
      px(5, 2, '#b8c1d9', 1, 2);
      px(8, 2, '#b8c1d9', 1, 2);
      px(11, 1, '#b8c1d9', 1, 3);
    });

    this._makeCanvas('coin', 8, 8, 2, (px) => {
      px(2, 1, '#0a0a0e', 4, 6);
      px(1, 2, '#0a0a0e', 6, 4);
      px(2, 2, '#d4a017', 4, 4);
      px(2, 2, '#ffe066', 2, 2);
    });

    this._makeCanvas('cell', 8, 8, 2, (px) => {
      px(2, 1, '#0a0a0e', 4, 6);
      px(1, 2, '#0a0a0e', 6, 4);
      px(2, 2, '#00b4d8', 4, 4);
      px(3, 2, '#caf0f8', 2, 2);
    });

    this._makeCanvas('pixel_dot', 3, 3, 2, (px) => {
      px(0, 0, '#ffffff', 3, 3);
    });

    // Telegraph Exclamation "!"
    this._makeCanvas('telegraph_bang', 8, 14, 2, (px) => {
      px(2, 1, '#0a0a0e', 4, 9);
      px(2, 11, '#0a0a0e', 4, 3);
      px(3, 2, '#ffdd00', 2, 7);
      px(3, 2, '#ffffff', 1, 3);
      px(3, 12, '#ffdd00', 2, 1);
    });

    // Shield Parry Halo FX
    this._makeCanvas('parry_fx', 14, 20, 2, (px) => {
      px(4, 1, '#70f3ff', 6, 18);
      px(2, 3, '#70f3ff', 10, 14);
      px(5, 3, '#ffffff', 4, 14);
    });
  },

  _buildHero() {
    // Hero "The Prisoner" (32x32 scaled 2x -> 64x64)
    // Dark cloak/armor, glowing cyan-white flame eyes, crimson scarf anchor, detailed weapons & slash arcs
    const pal = {
      d: '#181a28', // armor shadow
      b: '#2c3048', // armor base
      h: '#4e5578', // armor highlight
      c: '#6e1423', // scarf shadow
      C: '#c9184a', // scarf base
      r: '#ff4d6d', // scarf highlight
      e: '#5eead4', // eye flame outer
      E: '#ffffff', // eye flame core
      k: '#101018', // dark head void
      m: '#7d859c', // blade shadow
      M: '#c2ccde', // blade base
      W: '#ffffff', // blade gleam
      s: '#38bdf8', // slash glow outer
      S: '#e0f2fe'  // slash glow core
    };

    const drawHeroPose = (key, opts) => {
      this._makeCanvas(key, 32, 32, 2, (px) => {
        const bob = opts.bob || 0;
        const legL = opts.legL || 0;
        const legR = opts.legR || 0;

        if (opts.roll) {
          // Tucked somersault ball with glowing scarf streak
          const rollGrid = [
            '......cccccc......',
            '....ccCCCCCCcc....',
            '...cCCddbbddCCc...',
            '..cCddbbhhbbddCc..',
            '..cCdbkEEkbbdCc...',
            '..cCdbkeeeBbdCc...',
            '...cCddbbbbddCc...',
            '....ccddbbddcc....',
            '......cccccc......'
          ];
          this._drawGrid(px, rollGrid, pal, 7, 15);
          return;
        }

        // Head (hooded void with glowing cyan-white flame eyes)
        const hx = 12, hy = 7 + bob;
        const headGrid = [
          '..dddd..',
          '.dbbbhd.',
          '.dkkkkd.',
          '.dkEekd.',
          '.dkkkkd.',
          '.cCCrCc.'
        ];
        this._drawGrid(px, headGrid, pal, hx, hy);

        // Torso & armored cloak
        const tx = 11, ty = 13 + bob;
        const torsoGrid = [
          '.cCCCCc..',
          '.dbbbhhd.',
          'ddbbbhhd.',
          'ddbbbbdd.',
          '.dbbbbdd.',
          '.ddbbddd.'
        ];
        this._drawGrid(px, torsoGrid, pal, tx, ty);

        // Legs (animated by pose)
        if (opts.jump) {
          // Tucked knees
          px(12, 19 + bob, '#0a0a0e', 4, 5);
          px(13, 20 + bob, '#2c3048', 2, 3);
          px(16, 18 + bob, '#0a0a0e', 4, 5);
          px(17, 19 + bob, '#4e5578', 2, 3);
        } else {
          // Left leg
          px(12 + legL, 19 + bob, '#0a0a0e', 4, 8);
          px(13 + legL, 20 + bob, '#181a28', 2, 6);
          px(13 + legL, 24 + bob, '#4e5578', 2, 2);
          // Right leg
          px(16 + legR, 19 + bob, '#0a0a0e', 4, 8);
          px(17 + legR, 20 + bob, '#2c3048', 2, 6);
          px(17 + legR, 24 + bob, '#4e5578', 2, 2);
        }

        // Weapon & Slash Arcs
        if (opts.attack === 1) {
          // Horizontal glowing slash
          px(18, 13, '#38bdf8', 12, 3);
          px(20, 14, '#ffffff', 10, 1);
          px(25, 11, '#38bdf8', 5, 2);
          px(24, 16, '#38bdf8', 5, 2);
        } else if (opts.attack === 2) {
          // Reverse upward sweep
          px(17, 17, '#ff4d6d', 6, 2);
          px(21, 14, '#ff4d6d', 7, 3);
          px(25, 9, '#ff4d6d', 5, 6);
          px(22, 14, '#ffffff', 6, 1);
          px(26, 10, '#ffffff', 2, 4);
        } else if (opts.attack === 3) {
          // Massive overhead heavy cleave!
          px(16, 4, '#ff9f1c', 11, 3);
          px(23, 6, '#ff9f1c', 7, 12);
          px(19, 17, '#ff9f1c', 10, 4);
          px(18, 5, '#ffffff', 8, 1);
          px(25, 7, '#ffffff', 3, 11);
          px(21, 18, '#ffffff', 6, 2);
        } else {
          // Rested blade at hip
          px(17, 15 + bob, '#0a0a0e', 8, 3);
          px(18, 16 + bob, '#c2ccde', 6, 1);
          px(17, 15 + bob, '#ffd166', 2, 2);
        }
      });
    };

    drawHeroPose('hero_idle_0', { bob: 0 });
    drawHeroPose('hero_idle_1', { bob: 1 });
    drawHeroPose('hero_run_0', { bob: 0, legL: -3, legR: 3 });
    drawHeroPose('hero_run_1', { bob: 1, legL: -1, legR: 1 });
    drawHeroPose('hero_run_2', { bob: 0, legL: 3, legR: -3 });
    drawHeroPose('hero_run_3', { bob: 1, legL: 1, legR: -1 });
    drawHeroPose('hero_jump', { bob: -1, jump: true });
    drawHeroPose('hero_fall', { bob: 0, legL: -2, legR: 2 });
    drawHeroPose('hero_roll', { roll: true });
    drawHeroPose('hero_attack1', { bob: 0, legL: -2, legR: 3, attack: 1 });
    drawHeroPose('hero_attack2', { bob: 0, legL: -1, legR: 2, attack: 2 });
    drawHeroPose('hero_attack3', { bob: 1, legL: -3, legR: 4, attack: 3 });
  },

  _buildEnemies() {
    // 1. Rotting Zombie Guard with rusted cleaver (24x24 scaled 2x)
    const zPal = { s: '#2b4229', b: '#4a6b43', h: '#729965', r: '#59251b', R: '#8c3b2b', m: '#524b47', M: '#8f6b56', e: '#ff5252' };
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`enemy_zombie_${f}`, 24, 24, 2, (px) => {
        const g = [
          '......bbbb......',
          '.....bhbbbs.....',
          '.....bebbbs.....',
          '......ssss......',
          '....rrRRRRrr....',
          '...rRbbbbbbRr...',
          '..MMrbbbbbbRr...',
          '.MMMrRssssRRr...',
          '.mMM..rrrr......',
          '......r..r......',
          f === 0 ? '.....ss..ss.....' : '....ss....ss....',
          f === 0 ? '.....ss..ss.....' : '....ss....ss....'
        ];
        this._drawGrid(px, g, zPal, 4, 10 + f);
      });
    }

    // 2. Skeleton Archer with bone ribcage & bow (24x24 scaled 2x)
    const aPal = { w: '#e8e4d5', g: '#a6a08d', d: '#5c5749', b: '#6e4226', B: '#a3653b', e: '#ff9f1c', s: '#dce6f2' };
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`enemy_archer_${f}`, 24, 24, 2, (px) => {
        const g = [
          '......wwww......',
          '.....wweggw.....',
          '......wggw......',
          '....B..ww.......',
          '...B.s.wggw.....',
          '..B..s.wddw.....',
          '..B..s.wggw.....',
          '...B.s..ww......',
          '....B..g..g.....',
          f === 0 ? '.......w..w.....' : '......w....w....',
          f === 0 ? '.......g..g.....' : '......g....g....'
        ];
        this._drawGrid(px, g, aPal, 4, 11 + f);
      });
    }

    // 3. Tower Shield Knight with halberd (28x28 scaled 2x)
    const kPal = { d: '#252936', b: '#495066', h: '#8590b0', g: '#d4a017', G: '#ffe066', r: '#b81d24', R: '#ff4d6d' };
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`enemy_knight_${f}`, 28, 28, 2, (px) => {
        const g = [
          '........RRRR....',
          '.......rddddr...',
          '.......dbhhbd...',
          '.......dbggbd...',
          '..gggg..dddd....',
          '.gbbbbg.dbbbdd..',
          '.gbhhbgdbbbhhd..',
          '.gbGGbgdbbbbbd..',
          '.gbhhbgdbbbbbd..',
          '.gbbbbg.ddbbdd..',
          '.gbbbbg.dd..dd..',
          '.gddddg.bb..bb..',
          '..gggg..dd..dd..'
        ];
        this._drawGrid(px, g, kPal, 6, 13 + f);
      });
    }

    // 4. Winged Stone Gargoyle (28x24 scaled 2x)
    const gPal = { d: '#2b2d38', b: '#4d5061', h: '#7d8199', e: '#ff3864' };
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`enemy_gargoyle_${f}`, 28, 24, 2, (px) => {
        const wingY = f === 0 ? 0 : 2;
        const g = [
          f === 0 ? '.dd..........dd.' : '................',
          '.dbbd..hh..dbbd.',
          '..dbbdhbbhdbbd..',
          '...dbbbeebbdd...',
          '....ddbbbbdd....',
          '.....dbhhbd.....',
          '.....dbbbbd.....',
          '....dd.dd.dd....'
        ];
        this._drawGrid(px, g, gPal, 6, 6 + wingY);
      });
    }

    // 5. Massive Executioner with chain & great axe (32x32 scaled 2x)
    const ePal = { d: '#1c1821', b: '#382c3e', h: '#634d6e', s: '#8f4f4f', S: '#c97b7b', m: '#575e70', M: '#a3adc4', W: '#e6ecf7', r: '#9e1b24' };
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`enemy_executioner_${f}`, 32, 32, 2, (px) => {
        const g = [
          '.........dddd........',
          '........dbbbhd.......',
          '........dbddbd.......',
          '.WWMM....dddd........',
          '.WMMM..ddbbbbdd......',
          '.WMMM.ddbbhhbbdd.....',
          '..mmm.dSSbbbbSSd.....',
          '...m..dsSbbbbSsd.....',
          '...m...ddrrrrdd......',
          '...m...ddbbbbdd......',
          '.......ddbb..bbdd....',
          '.......ddbb..bbdd....',
          '.......dddd..dddd....'
        ];
        this._drawGrid(px, g, ePal, 5, 17 + f);
      });
    }
  },

  _buildBoss() {
    // Boss "Abyss Warden" (64x80 px, drawn on 32x40 grid at scale 2)
    const bPal = {
      d: '#14121f', b: '#2a243d', h: '#514675',
      g: '#b8860b', G: '#ffd166',
      r: '#780000', R: '#c1121f', c: '#ff4d6d',
      f: '#ff6d00', F: '#ffbe0b', W: '#ffffff',
      m: '#495057', M: '#adb5bd'
    };

    const drawBoss = (key, attacking) => {
      this._makeCanvas(key, 32, 40, 2, (px) => {
        // Horned helm
        const helm = [
          'G........G',
          'gG..dd..Gg',
          '.gGdbbdGg.',
          '..dbhhbd..',
          '..dbFFbd..',
          '..ddbbdd..'
        ];
        this._drawGrid(px, helm, bPal, 11, 4);

        // Broad pauldrons, crimson cape & armored chest
        const body = [
          '...ggddddddgg...',
          '..gGGdbhhbdGGg..',
          '.rRggdbbbbdggRr.',
          'rRRddbbGGbbddRRr',
          'rRddbbbhhbbbddRr',
          'rRddbbbbbbbbddRr',
          'rRRddbbbbbbddRRr',
          '.rRRddggggddRRr.',
          '.rRddbb..bbddRr.',
          '..rRdbb..bbdRr..',
          '..rRdbb..bbdRr..',
          '...rdbb..bbdr...',
          '...dddd..dddd...'
        ];
        this._drawGrid(px, body, bPal, 8, 10);

        // Flaming Greatsword
        if (attacking) {
          // Massive horizontal flaming cleave
          px(0, 14, '#0a0a0e', 16, 6);
          px(1, 15, '#ff6d00', 14, 4);
          px(2, 16, '#ffbe0b', 12, 2);
          px(3, 16, '#ffffff', 9, 1);
        } else {
          // Held upright/angled with flickering fire
          px(3, 6, '#0a0a0e', 5, 22);
          px(4, 7, '#adb5bd', 3, 18);
          px(4, 7, '#ff6d00', 3, 12);
          px(5, 8, '#ffbe0b', 1, 10);
          px(2, 24, '#ffd166', 7, 2);
          px(4, 26, '#780000', 3, 4);
        }
      });
    };

    drawBoss('boss_idle_0', false);
    drawBoss('boss_idle_1', false);
    drawBoss('boss_attack', true);
  },

  _buildParallaxBGs() {
    // Layer 1 (scrollFactor 0.15): Moonlit gothic cathedral vaults & stained glass
    this._makeCanvas('bg_layer1', 320, 180, 2, (px) => {
      px(0, 0, '#0a0a14', 320, 180);
      // Deep atmospheric gradient bands
      px(0, 90, '#101020', 320, 50);
      px(0, 140, '#161428', 320, 40);

      // Moonlit stained-glass lancet windows
      for (let wx = 40; wx < 320; wx += 110) {
        px(wx, 24, '#1b1d36', 36, 96);
        px(wx + 4, 28, '#203259', 28, 88);
        px(wx + 8, 34, '#2d5182', 20, 76);
        px(wx + 12, 42, '#5aa9e6', 12, 54); // moonlight shaft
        // Gothic mullions
        px(wx + 17, 28, '#0f101f', 2, 88);
        px(wx + 4, 58, '#0f101f', 28, 2);
        px(wx + 4, 86, '#0f101f', 28, 2);
      }
      // Distant stone arches
      for (let ax = 0; ax < 320; ax += 80) {
        px(ax, 0, '#0d0d1a', 14, 180);
        px(ax + 14, 0, '#131326', 6, 40);
      }
    });

    // Layer 2 (scrollFactor 0.40): Midground stone columns & hanging rusted chains
    this._makeCanvas('bg_layer2', 240, 180, 2, (px) => {
      // Transparent background except pillars & chains
      for (let cx = 20; cx < 240; cx += 120) {
        px(cx, 0, '#141524', 22, 180);
        px(cx + 2, 0, '#1e2036', 16, 180);
        px(cx + 4, 0, '#2a2d47', 4, 180);
        // Pillar capital & rings
        px(cx - 4, 18, '#24263d', 30, 6);
        px(cx - 4, 152, '#24263d', 30, 8);
      }
      // Hanging chains
      const chains = [72, 92, 185, 208];
      chains.forEach((x, idx) => {
        const len = 70 + (idx % 2) * 35;
        for (let y = 0; y < len; y += 6) {
          px(x, y, '#1c1d2b', 3, 5);
          px(x + 1, y + 1, '#3b3e57', 1, 3);
        }
      });
    });
  }
};
