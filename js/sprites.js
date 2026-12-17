// DEAD PRISON — Dead Cells High Peak Castle Pixel-Art Generator
// Deep burgundy-plum masonry, sunlit sandstone arches, golden candlelit ledges,
// blue-steel wall & floor spikes, royal statues, blue braziers, banners, and multi-frame animations.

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
              px(ox + x, oy + y, '#140a14');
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
    // Deep burgundy-plum solid masonry matching High Peak Castle terrain
    const drawSolid = (px, isTopFloor) => {
      px(0, 0, '#361c2c', 16, 16);
      px(1, 3, '#2b1523', 6, 4);
      px(9, 2, '#402234', 5, 5);
      px(3, 10, '#402234', 7, 4);
      px(11, 9, '#2b1523', 4, 5);
      if (isTopFloor) {
        // Warm sandstone-lit top cobble rim with subtle chiseled mortar
        px(0, 0, '#160b14', 16, 1);
        px(0, 1, '#a89687', 16, 2);
        px(0, 1, '#d1c1b0', 7, 1);
        px(9, 1, '#c4b3a3', 6, 1);
        px(0, 3, '#614352', 16, 2);
        px(4, 2, '#3b2030', 1, 2);
        px(11, 2, '#3b2030', 1, 2);
      }
    };
    this._makeCanvas('tile_stone', 16, 16, 2, (px) => drawSolid(px, false));
    this._makeCanvas('tile_stone_moss', 16, 16, 2, (px) => drawSolid(px, true));

    // Golden-oak one-way ledge platform (matching screenshot wooden shelves)
    this._makeCanvas('tile_wood_plat', 16, 8, 2, (px) => {
      px(0, 0, '#1a1014', 16, 7);
      px(0, 1, '#754322', 16, 5);
      px(0, 1, '#b56d2d', 16, 3);
      px(0, 1, '#ebba59', 16, 1);
      px(5, 2, '#4f2b16', 1, 4);
      px(11, 2, '#4f2b16', 1, 4);
      px(2, 4, '#3d2113', 2, 2);
      px(12, 4, '#3d2113', 2, 2);
    });

    // Floor Spikes (blue-steel castle spikes)
    this._makeCanvas('tile_spike', 16, 16, 2, (px) => {
      const spikes = [1, 6, 11];
      spikes.forEach((sx) => {
        px(sx + 1, 3, '#140a14', 2, 13);
        px(sx, 8, '#140a14', 4, 8);
        px(sx + 1, 4, '#e2eefc', 1, 11);
        px(sx + 2, 6, '#5c77a3', 1, 9);
        px(sx, 11, '#8fb0db', 1, 4);
        px(sx + 3, 11, '#394b6b', 1, 4);
      });
      px(0, 14, '#140a14', 16, 2);
      px(1, 15, '#394b6b', 14, 1);
    });

    // Wall Spikes pointing RIGHT (mounted on left wall of vertical drop shaft, like screenshot!)
    this._makeCanvas('tile_spike_left', 10, 16, 2, (px) => {
      px(0, 0, '#140a14', 2, 16);
      [1, 6, 11].forEach((sy) => {
        px(1, sy + 1, '#140a14', 9, 2);
        px(1, sy, '#140a14', 5, 4);
        px(1, sy + 1, '#e2eefc', 8, 1);
        px(1, sy + 2, '#5c77a3', 7, 1);
        px(1, sy, '#8fb0db', 4, 1);
      });
    });

    // Wall Spikes pointing LEFT (mounted on right wall)
    this._makeCanvas('tile_spike_right', 10, 16, 2, (px) => {
      px(8, 0, '#140a14', 2, 16);
      [1, 6, 11].forEach((sy) => {
        px(0, sy + 1, '#140a14', 9, 2);
        px(4, sy, '#140a14', 5, 4);
        px(1, sy + 1, '#e2eefc', 8, 1);
        px(2, sy + 2, '#5c77a3', 7, 1);
        px(5, sy, '#8fb0db', 4, 1);
      });
    });
  },

  _buildProps() {
    // Warm Wax Candle Cluster (3 frames)
    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_${f}`, 12, 16, 2, (px) => {
        const s = f === 1 ? -1 : f === 2 ? 1 : 0;
        px(2, 11, '#140b12', 3, 5);
        px(3, 12, '#efe3ce', 1, 4);
        px(6, 9, '#140b12', 4, 7);
        px(7, 10, '#f7eedc', 2, 6);
        px(3 + s, 9, '#f59f00', 1, 2);
        px(7 + s, 5, '#e8590c', 2, 4);
        px(7 + s, 6, '#ffd43b', 2, 3);
        px(7 + s, 7, '#fff9db', 1, 2);
      });
    }

    // Cyan-Teal Brazier Flame (like the glowing blue brazier in screenshot's lower alcove!)
    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_blue_${f}`, 14, 18, 2, (px) => {
        const s = f === 1 ? -1 : f === 2 ? 1 : 0;
        px(4, 11, '#140b12', 6, 7);
        px(5, 12, '#4a4352', 4, 5);
        px(3, 10, '#140b12', 8, 2);
        px(4, 10, '#786e82', 6, 1);
        px(5 + s, 3, '#1c8ca6', 4, 7);
        px(6 + s, 2, '#3bc9db', 2, 6);
        px(6 + s, 5, '#c5f6fa', 2, 4);
      });
    }

    // Wooden Barrel
    this._makeCanvas('prop_barrel', 14, 16, 2, (px) => {
      px(2, 2, '#140b12', 10, 14);
      px(3, 3, '#734628', 8, 12);
      px(4, 3, '#965e38', 4, 12);
      px(3, 5, '#3b3742', 8, 2);
      px(3, 11, '#3b3742', 8, 2);
      px(4, 5, '#736c7d', 3, 1);
      px(4, 11, '#736c7d', 3, 1);
    });

    // Wooden Crate
    this._makeCanvas('prop_crate', 16, 16, 2, (px) => {
      px(1, 1, '#140b12', 14, 14);
      px(2, 2, '#7d4d2c', 12, 12);
      px(3, 3, '#a36a3f', 10, 10);
      px(2, 2, '#59331a', 12, 2);
      px(2, 12, '#59331a', 12, 2);
      px(2, 2, '#59331a', 2, 12);
      px(12, 2, '#59331a', 2, 12);
      px(5, 5, '#59331a', 6, 1);
      px(5, 9, '#59331a', 6, 1);
    });

    // Castle Alcove Knight Statue (like screenshot's warm lit statue!)
    this._makeCanvas('prop_statue', 22, 34, 2, (px) => {
      px(2, 28, '#4a3d42', 18, 6);
      px(4, 26, '#69585c', 14, 3);
      px(5, 11, '#5e4f54', 12, 16);
      px(7, 12, '#877576', 8, 14);
      px(8, 13, '#ab9894', 3, 12);
      px(8, 4, '#69585c', 6, 7);
      px(9, 5, '#9c8985', 4, 5);
      // Held stone greatsword
      px(10, 12, '#473a3f', 2, 14);
      px(8, 14, '#ab9894', 6, 2);
    });

    // Hanging Castle Banner (2 gentle sway frames, matching grey-blue banner with gold motif)
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`prop_banner_${f}`, 16, 34, 2, (px) => {
        px(1, 1, '#4a3c36', 14, 2);
        px(2, 3, '#44505e', 12, 25);
        px(3, 3, '#586778', 10, 23);
        px(7, 8, '#cfc082', 2, 11);
        px(5, 11, '#cfc082', 1, 6);
        px(10, 11, '#cfc082', 1, 6);
        px(2 + f, 28, '#44505e', 5, 4);
        px(9 + f, 28, '#44505e', 5, 4);
      });
    }

    // Forged Iron Chest
    this._makeCanvas('chest_closed', 16, 14, 2, (px) => {
      px(1, 3, '#140b12', 14, 11);
      px(2, 4, '#6e3f24', 12, 9);
      px(2, 4, '#9c5c34', 12, 3);
      px(2, 4, '#4a4654', 2, 9);
      px(12, 4, '#4a4654', 2, 9);
      px(2, 7, '#140b12', 12, 1);
      px(7, 6, '#c48f22', 2, 3);
      px(7, 6, '#f2ca52', 2, 1);
    });

    this._makeCanvas('chest_open', 16, 14, 2, (px) => {
      px(1, 2, '#140b12', 14, 12);
      px(2, 3, '#3b2113', 12, 4);
      px(2, 7, '#6e3f24', 12, 6);
      px(2, 7, '#4a4654', 2, 6);
      px(12, 7, '#4a4654', 2, 6);
      px(4, 6, '#f2ca52', 8, 2);
    });

    // Mutation Altar
    this._makeCanvas('altar', 20, 24, 2, (px) => {
      px(2, 18, '#140b12', 16, 6);
      px(3, 19, '#574a52', 14, 4);
      px(4, 19, '#85747b', 12, 1);
      px(5, 8, '#140b12', 10, 11);
      px(6, 9, '#42363e', 8, 9);
      px(7, 9, '#6e5c66', 4, 9);
      px(8, 2, '#140b12', 4, 6);
      px(9, 3, '#8f4ca8', 2, 4);
      px(9, 3, '#d4a6e6', 1, 2);
      px(8, 12, '#c28ad6', 4, 1);
      px(9, 14, '#c28ad6', 2, 2);
    });

    // Merchant NPC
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
        '...gdd..ddg.....',
        '...ddd..ddd.....'
      ];
      this._drawGrid(px, grid, {
        g: '#2b4d3f', G: '#41735d', b: '#593622', Y: '#e3b24b', y: '#f5d78e', d: '#241a21'
      }, 0, 3);
    });

    // Boss Gate
    this._makeCanvas('boss_gate', 16, 48, 2, (px) => {
      px(1, 0, '#140b12', 14, 48);
      for (let x = 3; x <= 11; x += 4) {
        px(x, 1, '#473e47', 2, 46);
        px(x, 1, '#756873', 1, 46);
      }
      for (let y = 6; y < 46; y += 10) {
        px(2, y, '#302730', 12, 2);
        px(2, y, '#61535f', 12, 1);
      }
      px(5, 20, '#781422', 6, 6);
      px(6, 21, '#c93446', 4, 4);
    });

    // Animated Biome Portal
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`portal_${f}`, 20, 28, 2, (px) => {
        px(2, 2, '#140b12', 16, 26);
        px(3, 3, '#524652', 14, 24);
        px(5, 5, '#192a47', 10, 22);
        px(6, 6, '#2b598a', 8, 20);
        px(7 + f, 8, '#5a99c4', 6 - f, 16);
        px(8, 10 + f, '#c7e3f5', 4, 12 - f * 2);
      });
    }

    // Projectiles, Drops, FX
    this._makeCanvas('arrow', 12, 4, 2, (px) => {
      px(0, 1, '#140b12', 12, 2);
      px(1, 1, '#a66b3c', 8, 1);
      px(9, 0, '#d6deeb', 2, 3);
      px(0, 0, '#c93446', 2, 3);
    });

    this._makeCanvas('grenade', 8, 8, 2, (px) => {
      px(2, 2, '#140b12', 5, 5);
      px(3, 3, '#8f2440', 3, 3);
      px(4, 1, '#e87a1a', 2, 2);
      px(4, 0, '#ffe899', 1, 1);
    });

    this._makeCanvas('trap_open', 14, 6, 2, (px) => {
      px(1, 3, '#140b12', 12, 3);
      px(2, 4, '#6d758a', 10, 1);
      px(2, 1, '#b8c1d9', 1, 3);
      px(5, 2, '#b8c1d9', 1, 2);
      px(8, 2, '#b8c1d9', 1, 2);
      px(11, 1, '#b8c1d9', 1, 3);
    });

    this._makeCanvas('coin', 8, 8, 2, (px) => {
      px(2, 1, '#140b12', 4, 6);
      px(1, 2, '#140b12', 6, 4);
      px(2, 2, '#c78c18', 4, 4);
      px(2, 2, '#f5d061', 2, 2);
    });

    this._makeCanvas('cell', 8, 8, 2, (px) => {
      px(2, 1, '#140b12', 4, 6);
      px(1, 2, '#140b12', 6, 4);
      px(2, 2, '#3d8bc2', 4, 4);
      px(3, 2, '#b8e2ff', 2, 2);
    });

    this._makeCanvas('pixel_dot', 3, 3, 2, (px) => {
      px(0, 0, '#ffffff', 3, 3);
    });

    this._makeCanvas('stun_star', 7, 7, 2, (px) => {
      px(3, 0, '#fff3b0', 1, 7);
      px(0, 3, '#fff3b0', 7, 1);
      px(2, 2, '#ffd43b', 3, 3);
    });

    this._makeCanvas('telegraph_bang', 8, 14, 2, (px) => {
      px(2, 1, '#140b12', 4, 9);
      px(2, 11, '#140b12', 4, 3);
      px(3, 2, '#f5b800', 2, 7);
      px(3, 2, '#fff5cc', 1, 3);
      px(3, 12, '#f5b800', 2, 1);
    });

    this._makeCanvas('parry_fx', 14, 20, 2, (px) => {
      px(4, 1, '#d9a441', 6, 18);
      px(2, 3, '#f5d061', 10, 14);
      px(5, 3, '#fff9db', 4, 14);
    });
  },

  _buildHero() {
    const pal = {
      d: '#1c2033', b: '#333b59', h: '#5b6791',
      c: '#6b1623', C: '#b8253b', r: '#e3495b',
      e: '#e88b2e', E: '#fff099',
      k: '#14101a',
      m: '#7d859c', M: '#c8d1e0', W: '#ffffff',
      g: '#3ca355', G: '#72d987'
    };

    const drawHeroPose = (key, opts) => {
      this._makeCanvas(key, 32, 32, 2, (px) => {
        const bob = opts.bob || 0;
        const lean = opts.lean || 0;
        const legL = opts.legL || 0;
        const legR = opts.legR || 0;
        const squat = opts.squat || 0;

        if (opts.rollFrame !== undefined) {
          const rf = opts.rollFrame;
          const oy = 14 + (rf % 2);
          const rollGrid = [
            '....cccccc....',
            '..ccCCCCCCcc..',
            '.cCCddbbddCCc.',
            'cCddbbhhbbddCc',
            rf % 2 === 0 ? 'cCdbkEEkbbdCc.' : 'cCdbbbkEEkdCc.',
            'cCddbbbbbbddCc',
            '.cCddbbbbddCc.',
            '..ccddbbddcc..',
            '....cccccc....'
          ];
          this._drawGrid(px, rollGrid, pal, 8, oy);
          return;
        }

        const hx = 12 + lean, hy = 7 + bob + squat;
        const headGrid = [
          '..dddd..',
          '.dbbbhd.',
          '.dkkkkd.',
          opts.hurt ? '.dkrrkd.' : '.dkEekd.',
          '.dkkkkd.',
          '.cCCrCc.'
        ];
        this._drawGrid(px, headGrid, pal, hx, hy);

        const tx = 11 + lean, ty = 13 + bob + squat;
        const torsoGrid = [
          '.cCCCCc..',
          '.dbbbhhd.',
          'ddbbbhhd.',
          'ddbbbbdd.',
          '.dbbbbdd.',
          '.ddbbddd.'
        ];
        this._drawGrid(px, torsoGrid, pal, tx, ty);

        if (opts.jumpPose) {
          const jOff = opts.jumpPose === 2 ? -1 : 0;
          px(12, 19 + bob + jOff, '#140a14', 4, 5);
          px(13, 20 + bob + jOff, '#333b59', 2, 3);
          px(16, 18 + bob - jOff, '#140a14', 4, 5);
          px(17, 19 + bob - jOff, '#5b6791', 2, 3);
        } else {
          const legH = squat ? 6 : 8;
          px(12 + legL, 19 + bob + squat, '#140a14', 4, legH);
          px(13 + legL, 20 + bob + squat, '#1c2033', 2, legH - 2);
          px(13 + legL, 20 + bob + squat + legH - 4, '#5b6791', 2, 2);

          px(16 + legR, 19 + bob + squat, '#140a14', 4, legH);
          px(17 + legR, 20 + bob + squat, '#333b59', 2, legH - 2);
          px(17 + legR, 20 + bob + squat + legH - 4, '#5b6791', 2, 2);
        }

        if (opts.parry) {
          px(19, 10, '#140a14', 5, 13);
          px(20, 11, '#8c96a8', 3, 11);
          px(21, 12, '#f5d061', 1, 9);
        } else if (opts.heal) {
          px(18, 10 + bob, '#140a14', 4, 5);
          px(19, 11 + bob, '#3ca355', 2, 3);
          px(19, 11 + bob, '#72d987', 1, 1);
        } else if (opts.attack === '1a') {
          px(6, 13, '#140a14', 8, 3);
          px(7, 14, '#c8d1e0', 6, 1);
        } else if (opts.attack === '1b') {
          px(18, 13, '#f5b841', 13, 3);
          px(20, 14, '#ffffff', 11, 1);
          px(25, 11, '#e87a1a', 5, 2);
          px(24, 16, '#e87a1a', 5, 2);
        } else if (opts.attack === '2a') {
          px(15, 19, '#140a14', 7, 3);
          px(16, 20, '#c8d1e0', 5, 1);
        } else if (opts.attack === '2b') {
          px(17, 17, '#e3495b', 6, 2);
          px(21, 13, '#e3495b', 7, 4);
          px(25, 8, '#e3495b', 5, 7);
          px(22, 14, '#ffffff', 6, 1);
          px(26, 9, '#ffffff', 2, 5);
        } else if (opts.attack === '3a') {
          px(13, 2, '#140a14', 4, 10);
          px(14, 3, '#c8d1e0', 2, 8);
        } else if (opts.attack === '3b') {
          px(16, 4, '#f08c00', 12, 3);
          px(23, 6, '#f08c00', 7, 13);
          px(19, 17, '#f08c00', 10, 4);
          px(18, 5, '#fff3bf', 9, 1);
          px(25, 7, '#fff3bf', 3, 12);
          px(21, 18, '#fff3bf', 6, 2);
        } else {
          px(17 + lean, 15 + bob + squat, '#140a14', 8, 3);
          px(18 + lean, 16 + bob + squat, '#c8d1e0', 6, 1);
          px(17 + lean, 15 + bob + squat, '#d9a441', 2, 2);
        }
      });
    };

    drawHeroPose('hero_idle_0', { bob: 0 });
    drawHeroPose('hero_idle_1', { bob: 1 });
    drawHeroPose('hero_idle_2', { bob: 1 });
    drawHeroPose('hero_idle_3', { bob: 0 });

    drawHeroPose('hero_run_0', { bob: 0, lean: 1, legL: -4, legR: 4 });
    drawHeroPose('hero_run_1', { bob: 1, lean: 1, legL: -2, legR: 2 });
    drawHeroPose('hero_run_2', { bob: 0, lean: 1, legL: 0, legR: 0 });
    drawHeroPose('hero_run_3', { bob: 0, lean: 1, legL: 4, legR: -4 });
    drawHeroPose('hero_run_4', { bob: 1, lean: 1, legL: 2, legR: -2 });
    drawHeroPose('hero_run_5', { bob: 0, lean: 1, legL: 0, legR: 0 });

    drawHeroPose('hero_jump_0', { bob: -1, jumpPose: 1 });
    drawHeroPose('hero_jump_1', { bob: -2, jumpPose: 2 });
    drawHeroPose('hero_fall_0', { bob: 0, legL: -2, legR: 2 });
    drawHeroPose('hero_fall_1', { bob: 1, legL: -3, legR: 3 });
    drawHeroPose('hero_land', { bob: 1, squat: 2, legL: -2, legR: 2 });

    for (let r = 0; r < 4; r++) drawHeroPose(`hero_roll_${r}`, { rollFrame: r });

    drawHeroPose('hero_attack1_0', { lean: -1, attack: '1a' });
    drawHeroPose('hero_attack1_1', { lean: 2, legL: -2, legR: 3, attack: '1b' });
    drawHeroPose('hero_attack2_0', { lean: 0, attack: '2a' });
    drawHeroPose('hero_attack2_1', { lean: 2, legL: -1, legR: 3, attack: '2b' });
    drawHeroPose('hero_attack3_0', { lean: -1, attack: '3a' });
    drawHeroPose('hero_attack3_1', { lean: 3, legL: -3, legR: 4, attack: '3b' });

    drawHeroPose('hero_parry', { lean: 1, parry: true });
    drawHeroPose('hero_heal_0', { bob: 0, heal: true });
    drawHeroPose('hero_heal_1', { bob: 1, heal: true });
    drawHeroPose('hero_hurt', { lean: -2, hurt: true, legL: -2, legR: 1 });
  },

  _buildEnemies() {
    const zPal = { s: '#2b4229', b: '#4a6b43', h: '#729965', r: '#59251b', R: '#8c3b2b', m: '#524b47', M: '#a37b63', e: '#e04848' };
    for (let f = 0; f < 4; f++) {
      const step = f === 0 ? '.....ss..ss.....' : f === 2 ? '....ss....ss....' : '.....ss.ss......';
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
          step,
          step
        ];
        this._drawGrid(px, g, zPal, 4, 10 + (f % 2));
      });
    }
    this._makeCanvas('enemy_zombie_atk', 24, 24, 2, (px) => {
      const g = [
        '.....bbbb.......',
        '....bhbbbs......',
        '....bebbbs......',
        '.....ssss.......',
        '..MMrrRRRRrr....',
        '.MMMrRbbbbbbRr..',
        '.mMMrbbbbbbRr...',
        '....rRssssRRr...',
        '.....rrrr.......',
        '....ss..ss......',
        '...ss....ss.....'
      ];
      this._drawGrid(px, g, zPal, 2, 11);
    });

    const aPal = { w: '#e8e4d5', g: '#a6a08d', d: '#5c5749', b: '#6e4226', B: '#a3653b', e: '#f0932b', s: '#dce6f2' };
    for (let f = 0; f < 4; f++) {
      const legs = f % 2 === 0 ? '.......w..w.....' : '......w....w....';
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
          legs,
          '.......g..g.....'
        ];
        this._drawGrid(px, g, aPal, 4, 11 + (f % 2));
      });
    }
    this._makeCanvas('enemy_archer_atk', 24, 24, 2, (px) => {
      const g = [
        '......wwww......',
        '.....wweggw.....',
        '......wggw......',
        '...B...ww.......',
        '..B.ss.wggw.....',
        '.B...sswddw.....',
        '..B.ss.wggw.....',
        '...B....ww......',
        '.......g..g.....',
        '......w....w....'
      ];
      this._drawGrid(px, g, aPal, 4, 12);
    });

    const kPal = { d: '#252936', b: '#495066', h: '#8590b0', g: '#c79518', G: '#f2cc52', r: '#9e1c24', R: '#d93d4a' };
    for (let f = 0; f < 4; f++) {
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
        this._drawGrid(px, g, kPal, 6, 13 + (f % 2));
      });
    }
    this._makeCanvas('enemy_knight_atk', 28, 28, 2, (px) => {
      const g = [
        '.......RRRR.....',
        '......rddddr....',
        '......dbhhbd....',
        '......dbggbd....',
        'ggggg..dddd.....',
        'gbbbbg.dbbbdd...',
        'gbhhbgdbbbhhd...',
        'gbGGbgdbbbbbd...',
        'gbbbbg.ddbbdd...',
        'gddddg.bb..bb...',
        '.gggg..dd..dd...'
      ];
      this._drawGrid(px, g, kPal, 4, 14);
    });

    const gPal = { d: '#2b2d38', b: '#4d5061', h: '#8388a3', e: '#d9384a' };
    for (let f = 0; f < 4; f++) {
      const wingUp = f === 0 || f === 1;
      this._makeCanvas(`enemy_gargoyle_${f}`, 28, 24, 2, (px) => {
        const g = [
          wingUp ? '.dd..........dd.' : '................',
          wingUp ? '.dbbd..hh..dbbd.' : '.......hh.......',
          '..dbbdhbbhdbbd..',
          '...dbbbeebbdd...',
          wingUp ? '....ddbbbbdd....' : '.dd.ddbbbbdd.dd.',
          wingUp ? '.....dbhhbd.....' : '.dbbddbhhbddbbd.',
          '.....dbbbbd.....',
          '....dd.dd.dd....'
        ];
        this._drawGrid(px, g, gPal, 6, 6 + (f % 2));
      });
    }
    this._makeCanvas('enemy_gargoyle_atk', 28, 24, 2, (px) => {
      const g = [
        '....dd....dd....',
        '...dbbdhhdbbd...',
        '..dbbdhbbhdbbd..',
        '...dbbbeebbdd...',
        '....ddbbbbdd....',
        '...dddbhhbddd...',
        '..dd..dddd..dd..'
      ];
      this._drawGrid(px, g, gPal, 6, 7);
    });

    const ePal = { d: '#1c1821', b: '#382c3e', h: '#634d6e', s: '#8f4f4f', S: '#c97b7b', m: '#575e70', M: '#a3adc4', W: '#e6ecf7', r: '#9e1b24' };
    for (let f = 0; f < 4; f++) {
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
        this._drawGrid(px, g, ePal, 5, 17 + (f % 2));
      });
    }
    this._makeCanvas('enemy_executioner_atk', 32, 32, 2, (px) => {
      const g = [
        '........dddd.........',
        '.......dbbbhd........',
        '.......dbddbd........',
        'WWWMMM..dddd.........',
        'WWMMMMddbbbbdd.......',
        '.mmmmddbbhhbbdd......',
        '.....dSSbbbbSSd......',
        '......ddrrrrdd.......',
        '......ddbbbbdd.......',
        '.....ddbb..bbdd......',
        '.....dddd..dddd......'
      ];
      this._drawGrid(px, g, ePal, 3, 18);
    });
  },

  _buildBoss() {
    const bPal = {
      d: '#17121f', b: '#302642', h: '#5a4c7a',
      g: '#b8860b', G: '#f2ca52',
      r: '#780000', R: '#b81d2a',
      f: '#e8590c', F: '#ffd43b', W: '#fff9db',
      m: '#495057', M: '#adb5bd'
    };

    const drawBoss = (key, mode, bob = 0) => {
      this._makeCanvas(key, 32, 40, 2, (px) => {
        const helm = [
          'G........G',
          'gG..dd..Gg',
          '.gGdbbdGg.',
          '..dbhhbd..',
          '..dbFFbd..',
          '..ddbbdd..'
        ];
        this._drawGrid(px, helm, bPal, 11, 4 + bob);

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
        this._drawGrid(px, body, bPal, 8, 10 + bob);

        if (mode === 'attack') {
          px(0, 14, '#140b12', 16, 6);
          px(1, 15, '#e8590c', 14, 4);
          px(2, 16, '#ffd43b', 12, 2);
          px(3, 16, '#fff9db', 9, 1);
        } else if (mode === 'windup') {
          px(6, 0, '#140b12', 5, 16);
          px(7, 1, '#e8590c', 3, 13);
          px(8, 2, '#ffd43b', 1, 10);
        } else {
          px(3, 6 + bob, '#140b12', 5, 22);
          px(4, 7 + bob, '#adb5bd', 3, 18);
          px(4, 7 + bob, '#e8590c', 3, 11);
          px(5, 8 + bob, '#ffd43b', 1, 9);
          px(2, 24 + bob, '#f2ca52', 7, 2);
        }
      });
    };

    drawBoss('boss_idle_0', 'idle', 0);
    drawBoss('boss_idle_1', 'idle', 1);
    drawBoss('boss_windup', 'windup', 0);
    drawBoss('boss_attack', 'attack', 0);
  },

  _buildParallaxBGs() {
    // Layer 1 (scrollFactor 0.15): Warm sunlit High Peak Castle interior (matching screenshot!)
    this._makeCanvas('bg_layer1', 320, 180, 2, (px) => {
      px(0, 0, '#6e656c', 320, 180);
      px(0, 0, '#7d7375', 320, 90);
      px(0, 90, '#8c7d78', 320, 90);

      // Warm golden sunlight shafts
      for (let rx = 20; rx < 320; rx += 110) {
        px(rx, 0, '#9e8e80', 46, 180);
        px(rx + 10, 0, '#b09e89', 24, 180);
      }

      // Tall gothic cathedral alcoves & subtle arched moldings
      for (let ax = 12; ax < 320; ax += 96) {
        px(ax, 26, '#574c54', 54, 136);
        px(ax + 4, 32, '#695c63', 46, 130);
        px(ax + 8, 40, '#7d6e70', 38, 122);
        // Distant alcove knight silhouette
        px(ax + 21, 82, '#998984', 12, 54);
        px(ax + 23, 72, '#ab9b94', 8, 10);
        px(ax + 17, 136, '#615259', 20, 18);
      }
    });

    // Layer 2 (scrollFactor 0.40): Midground castle pilasters & framed royal portraits
    this._makeCanvas('bg_layer2', 240, 180, 2, (px) => {
      for (let cx = 14; cx < 240; cx += 120) {
        px(cx, 0, '#473943', 20, 180);
        px(cx + 2, 0, '#5e4e57', 14, 180);
        px(cx + 4, 0, '#75646b', 4, 180);
        px(cx - 4, 22, '#5e4e57', 28, 6);
        px(cx - 4, 152, '#5e4e57', 28, 8);
      }
      // Framed royal castle painting
      px(64, 78, '#5c412e', 38, 46);
      px(67, 81, '#997449', 32, 40);
      px(69, 83, '#5c7287', 28, 36);
      px(78, 90, '#d1b584', 10, 22);
    });
  }
};
