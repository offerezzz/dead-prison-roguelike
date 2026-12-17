// DEAD PRISON — Rich Gothic Pixel-Art & Multi-Frame Animation Atlas Generator
// Deep 4-tone gothic shading, #0a0a0e crisp outlines, volumetric parallax, full animation cycles

window.DP_SPRITES = {
  generateAll(scene) {
    this._scene = scene;
    this._buildTiles();
    this._buildProps();
    this._buildHeroAnimations();
    this._buildEnemyAnimations();
    this._buildBossAnimations();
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
    // Rich weathered dungeon stone bricks with bevels, cracks, speckles & hanging moss
    const drawStone = (px, withMoss) => {
      px(0, 0, '#0a0a10', 16, 16);
      const bricks = [
        [1, 1, 6, 6, '#363952', '#494e6e', '#656c94', '#232538'],
        [8, 1, 7, 6, '#32354c', '#434866', '#5e658c', '#202233'],
        [1, 8, 3, 7, '#2f3247', '#3f4461', '#585f85', '#1d1f2e'],
        [5, 8, 6, 7, '#383b54', '#4c5173', '#687099', '#232538'],
        [12, 8, 3, 7, '#30334a', '#414663', '#5a6187', '#1e2030']
      ];
      bricks.forEach(([bx, by, bw, bh, base, mid, hi, sh]) => {
        px(bx, by, sh, bw, bh);
        px(bx, by, base, bw - 1, bh - 1);
        px(bx, by, mid, bw - 2, bh - 2);
        px(bx, by, hi, bw - 1, 1);
        px(bx, by, hi, 1, bh - 2);
      });
      // Weathering & stone chips
      px(3, 3, '#171826', 1, 2);
      px(4, 4, '#171826', 1, 1);
      px(10, 3, '#171826', 2, 1);
      px(7, 11, '#171826', 1, 2);
      px(9, 10, '#6d759e', 1, 1);
      px(2, 12, '#6d759e', 1, 1);

      if (withMoss) {
        // Lush dark-emerald dungeon moss & top stone lip
        px(0, 0, '#0f291c', 16, 2);
        px(1, 0, '#1e5235', 14, 1);
        px(2, 0, '#368f56', 5, 1);
        px(9, 0, '#368f56', 5, 1);
        px(3, 1, '#4db870', 3, 1);
        px(10, 1, '#4db870', 3, 1);
        // Hanging moss tendrils
        px(2, 2, '#1e5235', 2, 2);
        px(3, 4, '#0f291c', 1, 1);
        px(7, 2, '#1e5235', 1, 2);
        px(11, 2, '#1e5235', 2, 2);
        px(12, 3, '#368f56', 1, 1);
      }
    };
    this._makeCanvas('tile_stone', 16, 16, 2, (px) => drawStone(px, false));
    this._makeCanvas('tile_stone_moss', 16, 16, 2, (px) => drawStone(px, true));

    // One-way heavy timber platform with iron braces & studs
    this._makeCanvas('tile_wood_plat', 16, 8, 2, (px) => {
      px(0, 0, '#0a0a0e', 16, 7);
      px(0, 1, '#3d2214', 16, 5);
      px(0, 1, '#5e3621', 16, 4);
      px(0, 1, '#854e30', 16, 2);
      px(0, 1, '#a86943', 16, 1);
      px(5, 1, '#24120a', 1, 5);
      px(11, 1, '#24120a', 1, 5);
      // Forged iron straps + rivets
      px(1, 1, '#313542', 2, 5);
      px(1, 2, '#9aa5bf', 1, 1);
      px(2, 4, '#666f85', 1, 1);
      px(13, 1, '#313542', 2, 5);
      px(14, 2, '#9aa5bf', 1, 1);
      px(13, 4, '#666f85', 1, 1);
    });

    // Blood-stained iron floor spikes
    this._makeCanvas('tile_spike', 16, 16, 2, (px) => {
      [1, 6, 11].forEach((sx) => {
        px(sx + 1, 3, '#0a0a0e', 2, 13);
        px(sx, 7, '#0a0a0e', 4, 9);
        px(sx + 1, 4, '#d8e1f0', 1, 11);
        px(sx + 2, 5, '#596173', 1, 10);
        px(sx, 10, '#828ba1', 1, 5);
        px(sx + 3, 10, '#363b47', 1, 5);
        px(sx + 1, 4, '#c1121f', 1, 3);
        px(sx + 2, 5, '#780000', 1, 2);
      });
      px(0, 14, '#0a0a0e', 16, 2);
      px(1, 15, '#3b404d', 14, 1);
    });
  },

  _buildProps() {
    // 4-frame animated flickering wall torch
    for (let f = 0; f < 4; f++) {
      this._makeCanvas(`torch_${f}`, 12, 16, 2, (px) => {
        px(4, 9, '#0a0a0e', 4, 7);
        px(5, 10, '#5a3a28', 2, 5);
        px(3, 8, '#0a0a0e', 6, 2);
        px(4, 8, '#737b8f', 4, 1);
        const shift = [0, -1, 0, 1][f];
        const tall = f % 2 === 0 ? 0 : 1;
        px(4 + shift, 2 + tall, '#c1121f', 4, 6 - tall);
        px(5 + shift, 1 + tall, '#e85d04', 2, 2);
        px(4 + shift, 4, '#ff9f1c', 3, 4);
        px(5 + shift, 5, '#fff3b0', 2, 3);
        px(5 + shift, 6, '#ffffff', 1, 2);
      });
    }

    // Forged Iron Chest (closed & open)
    this._makeCanvas('chest_closed', 16, 14, 2, (px) => {
      px(1, 3, '#0a0a0e', 14, 11);
      px(2, 4, '#5c331c', 12, 9);
      px(2, 4, '#874d2c', 12, 3);
      px(2, 4, '#a6643c', 12, 1);
      px(2, 4, '#3e4457', 2, 9);
      px(12, 4, '#3e4457', 2, 9);
      px(2, 7, '#0a0a0e', 12, 1);
      px(7, 6, '#b8860b', 2, 3);
      px(7, 6, '#ffe066', 2, 1);
    });

    this._makeCanvas('chest_open', 16, 14, 2, (px) => {
      px(1, 2, '#0a0a0e', 14, 12);
      px(2, 3, '#331c0f', 12, 4);
      px(2, 7, '#5c331c', 12, 6);
      px(2, 7, '#3e4457', 2, 6);
      px(12, 7, '#3e4457', 2, 6);
      px(4, 6, '#ffd166', 8, 2);
      px(6, 5, '#fff3b0', 4, 1);
    });

    // Mutation Altar with glowing runes & levitating crystal
    this._makeCanvas('altar', 20, 24, 2, (px) => {
      px(2, 18, '#0a0a0e', 16, 6);
      px(3, 19, '#333447', 14, 4);
      px(4, 19, '#575975', 12, 1);
      px(5, 8, '#0a0a0e', 10, 11);
      px(6, 9, '#262738', 8, 9);
      px(7, 9, '#4c4e6b', 4, 9);
      px(8, 1, '#0a0a0e', 4, 7);
      px(9, 2, '#9d4edd', 2, 5);
      px(9, 2, '#f0d9ff', 1, 2);
      px(7, 12, '#c77dff', 6, 1);
      px(9, 14, '#e0aaff', 2, 3);
    });

    // Hooded Merchant NPC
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
        g: '#16382e', G: '#2a6f5b', b: '#4a2e1d', Y: '#ffd166', y: '#5eead4', d: '#1c1824'
      }, 0, 2);
    });

    // Boss Gate
    this._makeCanvas('boss_gate', 16, 48, 2, (px) => {
      px(1, 0, '#0a0a0e', 14, 48);
      for (let x = 3; x <= 11; x += 4) {
        px(x, 1, '#313445', 2, 46);
        px(x, 1, '#686e87', 1, 46);
      }
      for (let y = 6; y < 46; y += 10) {
        px(2, y, '#212330', 12, 2);
        px(2, y, '#555b73', 12, 1);
      }
      px(5, 20, '#800f2f', 6, 6);
      px(6, 21, '#ff4d6d', 4, 4);
      px(7, 22, '#0a0a0e', 1, 1);
      px(9, 22, '#0a0a0e', 1, 1);
    });

    // Biome Portal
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
      px(9, 0, '#e2e8f0', 2, 3);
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

    this._makeCanvas('telegraph_bang', 8, 14, 2, (px) => {
      px(2, 1, '#0a0a0e', 4, 9);
      px(2, 11, '#0a0a0e', 4, 3);
      px(3, 2, '#ffdd00', 2, 7);
      px(3, 2, '#ffffff', 1, 3);
      px(3, 12, '#ffdd00', 2, 1);
    });

    this._makeCanvas('parry_fx', 14, 20, 2, (px) => {
      px(4, 1, '#70f3ff', 6, 18);
      px(2, 3, '#70f3ff', 10, 14);
      px(5, 3, '#ffffff', 4, 14);
    });
  },

  _buildHeroAnimations() {
    const pal = {
      d: '#161826', // armor shadow
      b: '#2b304a', // armor base
      h: '#525b82', // armor highlight
      l: '#7b87b8', // armor rim light
      c: '#6e1423', // scarf shadow
      C: '#c9184a', // scarf base
      r: '#ff4d6d', // scarf highlight
      e: '#38bdf8', // eye flame outer
      E: '#e0f2fe', // eye flame core
      W: '#ffffff', // pure white glow
      k: '#0e0e16', // head void
      g: '#d4a017', // belt/pommel gold
      f: '#22c55e'  // healing flask green
    };

    const drawHero = (key, o = {}) => {
      this._makeCanvas(key, 32, 32, 2, (px) => {
        const bob = o.bob || 0;
        const lean = o.lean || 0;
        const legL = o.legL || 0;
        const legR = o.legR || 0;
        const legLY = o.legLY || 0;
        const legRY = o.legRY || 0;

        // 4-frame tumbling roll animation
        if (o.rollFrame !== undefined) {
          const rf = o.rollFrame;
          const rollGrid = [
            '.....cccccc.....',
            '...ccCCCCCCcc...',
            '..cCCddbbddCCc..',
            '.cCddbbhhbbddCc.',
            '.cCdbkEWkbbdCc..',
            '.cCdbkeeeBbdCc..',
            '..cCddbbbbddCc..',
            '...ccddbbddcc...',
            '.....cccccc.....'
          ];
          this._drawGrid(px, rollGrid, pal, 8, 15 + (rf % 2));
          // Spinning motion streak
          const sx = rf === 0 ? 6 : rf === 1 ? 12 : rf === 2 ? 18 : 10;
          const sy = rf === 0 ? 15 : rf === 1 ? 13 : rf === 2 ? 19 : 22;
          px(sx, sy, '#ff4d6d', 6, 2);
          px(sx + 1, sy, '#ffffff', 3, 1);
          return;
        }

        // Head with flickering flame eye
        const hx = 12 + lean;
        const hy = 6 + bob + (o.squash ? 2 : 0);
        const eyeRow = o.eyePulse ? '.dkEWkd.' : '.dkEekd.';
        const headGrid = [
          '..dddd..',
          '.dbbhl..',
          '.dkkkkd.',
          eyeRow,
          '.dkkkkd.',
          '.cCCrCc.'
        ];
        this._drawGrid(px, headGrid, pal, hx, hy);

        // Flowing cloak back
        const cloakFlap = o.cloakFlap || 0;
        px(9 + lean - cloakFlap, 13 + bob, '#0a0a0e', 4, 8);
        px(10 + lean - cloakFlap, 14 + bob, '#1b1e30', 2, 6);

        // Armored Torso with belt & rim highlight
        const tx = 11 + lean;
        const ty = 12 + bob + (o.squash ? 1 : 0);
        const torsoGrid = [
          '.cCCCCc..',
          '.dbbbhld.',
          'ddbbbhld.',
          'ddbbbbdd.',
          '.dggbbdd.',
          '.ddbbddd.'
        ];
        this._drawGrid(px, torsoGrid, pal, tx, ty);

        // Legs
        if (o.jumpPose === 1) {
          // Rising jump: one knee high
          px(12, 18 + bob, '#0a0a0e', 4, 6);
          px(13, 19 + bob, '#2b304a', 2, 4);
          px(16, 17 + bob, '#0a0a0e', 4, 5);
          px(17, 18 + bob, '#525b82', 2, 3);
        } else if (o.jumpPose === 2) {
          // Apex / air tuck
          px(11, 18 + bob, '#0a0a0e', 4, 5);
          px(12, 19 + bob, '#2b304a', 2, 3);
          px(16, 18 + bob, '#0a0a0e', 4, 5);
          px(17, 19 + bob, '#525b82', 2, 3);
        } else if (o.fallPose) {
          // Falling: legs trailing downward
          const fShift = o.fallPose === 2 ? 1 : 0;
          px(11 - fShift, 19 + bob, '#0a0a0e', 4, 8);
          px(12 - fShift, 20 + bob, '#161826', 2, 6);
          px(16 + fShift, 18 + bob, '#0a0a0e', 4, 8);
          px(17 + fShift, 19 + bob, '#525b82', 2, 6);
        } else if (o.squash) {
          // Landing crouch squash
          px(10, 20, '#0a0a0e', 5, 6);
          px(11, 21, '#2b304a', 3, 4);
          px(16, 20, '#0a0a0e', 5, 6);
          px(17, 21, '#525b82', 3, 4);
        } else {
          // Standard grounded / running stride
          px(12 + legL, 18 + bob + legLY, '#0a0a0e', 4, 9 - legLY);
          px(13 + legL, 19 + bob + legLY, '#161826', 2, 7 - legLY);
          px(13 + legL, 24 + bob, '#525b82', 2, 2);

          px(16 + legR, 18 + bob + legRY, '#0a0a0e', 4, 9 - legRY);
          px(17 + legR, 19 + bob + legRY, '#2b304a', 2, 7 - legRY);
          px(17 + legR, 24 + bob, '#7b87b8', 2, 2);
        }

        // Special action overlays: Attack (3 phases per combo), Parry, Drink, Hurt
        if (o.attackCombo) {
          const c = o.attackCombo;
          const p = o.attackPhase; // 0 = windup, 1 = active slash, 2 = follow-through
          if (p === 0) {
            // Blade pulled back with glint
            px(8, 12, '#0a0a0e', 6, 3);
            px(9, 13, '#cbd5e1', 4, 1);
            px(9, 12, '#38bdf8', 2, 1);
          } else if (p === 1) {
            if (c === 1) {
              px(17, 12, '#38bdf8', 14, 4);
              px(19, 13, '#ffffff', 11, 2);
              px(25, 10, '#38bdf8', 6, 2);
              px(24, 16, '#38bdf8', 6, 2);
            } else if (c === 2) {
              px(16, 17, '#ff4d6d', 7, 3);
              px(21, 13, '#ff4d6d', 8, 4);
              px(25, 7, '#ff4d6d', 6, 7);
              px(22, 13, '#ffffff', 6, 2);
              px(27, 8, '#ffffff', 2, 5);
            } else {
              // Massive 3rd-hit golden-orange cleave
              px(15, 3, '#ff9f1c', 12, 4);
              px(23, 5, '#ff9f1c', 8, 14);
              px(18, 17, '#ff9f1c', 12, 5);
              px(17, 4, '#ffffff', 9, 2);
              px(25, 6, '#ffffff', 4, 12);
              px(20, 18, '#ffffff', 8, 2);
            }
          } else {
            // Follow-through dissipation sparks
            const col = c === 1 ? '#38bdf8' : c === 2 ? '#ff4d6d' : '#ffbe0b';
            px(24, 14, col, 5, 2);
            px(27, 11, '#ffffff', 2, 1);
            px(26, 18, col, 3, 1);
          }
        } else if (o.parryFrame !== undefined) {
          // Raised shield in front
          const pxOff = o.parryFrame === 1 ? 2 : 0;
          px(19 + pxOff, 10, '#0a0a0e', 6, 12);
          px(20 + pxOff, 11, '#475569', 4, 10);
          px(21 + pxOff, 12, '#94a3b8', 2, 8);
          px(21 + pxOff, 14, '#70f3ff', 2, 4);
        } else if (o.drinkFrame !== undefined) {
          // Holding glowing green flask up to hood
          const fy = o.drinkFrame === 1 ? 9 : 11;
          px(18, fy, '#0a0a0e', 4, 5);
          px(19, fy + 1, '#22c55e', 2, 3);
          px(19, fy + 1, '#bbf7d0', 1, 1);
        } else if (o.hurt) {
          // Recoil pose with red flash spark
          px(16, 10, '#ff4757', 4, 2);
          px(18, 14, '#ffffff', 2, 2);
        } else {
          // Resting sword at side
          px(17 + lean, 15 + bob, '#0a0a0e', 8, 3);
          px(18 + lean, 16 + bob, '#cbd5e1', 6, 1);
          px(17 + lean, 15 + bob, '#ffd166', 2, 2);
        }
      });
    };

    // 4-frame breathing Idle
    drawHero('hero_idle_0', { bob: 0, eyePulse: false, cloakFlap: 0 });
    drawHero('hero_idle_1', { bob: 1, eyePulse: true, cloakFlap: 0 });
    drawHero('hero_idle_2', { bob: 1, eyePulse: false, cloakFlap: 1 });
    drawHero('hero_idle_3', { bob: 0, eyePulse: true, cloakFlap: 1 });

    // 6-frame fluid Run cycle with forward lean & leg lift
    drawHero('hero_run_0', { bob: 0, lean: 1, legL: -4, legR: 3, legLY: 0, legRY: 2, cloakFlap: 2 });
    drawHero('hero_run_1', { bob: 1, lean: 1, legL: -2, legR: 2, legLY: 1, legRY: 0, cloakFlap: 1 });
    drawHero('hero_run_2', { bob: 0, lean: 1, legL: 0, legR: -1, legLY: 2, legRY: 0, cloakFlap: 2 });
    drawHero('hero_run_3', { bob: 0, lean: 1, legL: 3, legR: -4, legLY: 2, legRY: 0, cloakFlap: 3 });
    drawHero('hero_run_4', { bob: 1, lean: 1, legL: 2, legR: -2, legLY: 0, legRY: 1, cloakFlap: 2 });
    drawHero('hero_run_5', { bob: 0, lean: 1, legL: -1, legR: 0, legLY: 0, legRY: 2, cloakFlap: 1 });

    // Jump (2), Fall (2), Land (1)
    drawHero('hero_jump_0', { bob: -1, jumpPose: 1, cloakFlap: 2 });
    drawHero('hero_jump_1', { bob: -1, jumpPose: 2, cloakFlap: 3, eyePulse: true });
    drawHero('hero_fall_0', { bob: 0, fallPose: 1, cloakFlap: 2 });
    drawHero('hero_fall_1', { bob: 0, fallPose: 2, cloakFlap: 3 });
    drawHero('hero_land', { bob: 1, squash: true, cloakFlap: 1 });

    // 4-frame Roll
    for (let i = 0; i < 4; i++) drawHero(`hero_roll_${i}`, { rollFrame: i });

    // 3-hit Combo x 3 frames each (windup, active, follow-through)
    for (let c = 1; c <= 3; c++) {
      for (let p = 0; p < 3; p++) {
        drawHero(`hero_attack${c}_${p}`, {
          bob: p === 1 ? 1 : 0,
          lean: p === 1 ? 2 : p === 0 ? -1 : 1,
          legL: p === 1 ? -3 : -1,
          legR: p === 1 ? 4 : 2,
          attackCombo: c,
          attackPhase: p,
          cloakFlap: p === 1 ? 3 : 1
        });
      }
    }

    // Parry (2), Drink Flask (2), Hurt (1)
    drawHero('hero_parry_0', { bob: 0, parryFrame: 0 });
    drawHero('hero_parry_1', { bob: 0, parryFrame: 1, eyePulse: true });
    drawHero('hero_drink_0', { bob: 0, drinkFrame: 0 });
    drawHero('hero_drink_1', { bob: 1, drinkFrame: 1, eyePulse: true });
    drawHero('hero_hurt', { bob: 0, lean: -2, hurt: true });
  },

  _buildEnemyAnimations() {
    const buildAnimSet = (type, w, h, drawPose) => {
      for (let f = 0; f < 4; f++) this._makeCanvas(`enemy_${type}_walk_${f}`, w, h, 2, (px) => drawPose(px, 'walk', f));
      for (let f = 0; f < 2; f++) this._makeCanvas(`enemy_${type}_windup_${f}`, w, h, 2, (px) => drawPose(px, 'windup', f));
      for (let f = 0; f < 2; f++) this._makeCanvas(`enemy_${type}_attack_${f}`, w, h, 2, (px) => drawPose(px, 'attack', f));
    };

    // 1. Zombie Guard
    const zPal = { s: '#253b23', b: '#43633d', h: '#729965', r: '#59251b', R: '#8c3b2b', m: '#524b47', M: '#a67b63', e: '#ff4757' };
    buildAnimSet('zombie', 24, 24, (px, mode, f) => {
      const bob = mode === 'walk' ? (f % 2) : 0;
      const lunge = mode === 'attack' ? -2 : mode === 'windup' ? 2 : 0;
      const legRow = (mode === 'walk' && (f === 1 || f === 3)) ? '....ss....ss....' : '.....ss..ss.....';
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
        legRow,
        legRow
      ];
      this._drawGrid(px, g, zPal, 4 + lunge, 10 + bob);
      if (mode === 'attack' && f === 0) {
        px(1, 14, '#ff4d6d', 6, 2);
        px(2, 13, '#ffffff', 4, 1);
      }
    });

    // 2. Skeleton Archer
    const aPal = { w: '#ece8d9', g: '#a6a08d', d: '#5c5749', b: '#6e4226', B: '#b06d40', e: '#ff9f1c', s: '#dce6f2' };
    buildAnimSet('archer', 24, 24, (px, mode, f) => {
      const bob = mode === 'walk' ? (f % 2) : 0;
      const legRow = (mode === 'walk' && (f === 1 || f === 3)) ? '......w....w....' : '.......w..w.....';
      const bowDraw = mode === 'windup' ? 'B.ss' : 'B..s';
      const g = [
        '......wwww......',
        '.....wweggw.....',
        '......wggw......',
        '....B..ww.......',
        `...${bowDraw}.wggw.....`,
        `..${bowDraw}..wddw.....`,
        `...${bowDraw}.wggw.....`,
        '....B...ww......',
        '.......g..g.....',
        legRow,
        '.......g..g.....'
      ];
      this._drawGrid(px, g, aPal, 4, 11 + bob);
    });

    // 3. Tower Shield Knight
    const kPal = { d: '#232736', b: '#495066', h: '#8b96b8', g: '#d4a017', G: '#ffe066', r: '#b81d24', R: '#ff4d6d' };
    buildAnimSet('knight', 28, 28, (px, mode, f) => {
      const bob = mode === 'walk' ? (f % 2) : 0;
      const ox = mode === 'attack' ? 4 : mode === 'windup' ? 8 : 6;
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
      this._drawGrid(px, g, kPal, ox, 13 + bob);
      if (mode === 'attack') {
        px(1, 17, '#cbd5e1', 9, 2);
        px(1, 16, '#ffffff', 4, 1);
      }
    });

    // 4. Winged Stone Gargoyle
    const gPal = { d: '#262836', b: '#4d5061', h: '#858aa3', e: '#ff3864' };
    buildAnimSet('gargoyle', 28, 24, (px, mode, f) => {
      const flap = f % 2;
      const g = [
        flap === 0 ? '.dd..........dd.' : '................',
        '.dbbd..hh..dbbd.',
        '..dbbdhbbhdbbd..',
        '...dbbbeebbdd...',
        '....ddbbbbdd....',
        '.....dbhhbd.....',
        '.....dbbbbd.....',
        '....dd.dd.dd....'
      ];
      this._drawGrid(px, g, gPal, 6, 6 + flap * 2);
    });

    // 5. Executioner with Great Axe
    const ePal = { d: '#1c1821', b: '#382c3e', h: '#634d6e', s: '#8f4f4f', S: '#c97b7b', m: '#575e70', M: '#a3adc4', W: '#e6ecf7', r: '#9e1b24' };
    buildAnimSet('executioner', 32, 32, (px, mode, f) => {
      const bob = mode === 'walk' ? (f % 2) : 0;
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
      this._drawGrid(px, g, ePal, mode === 'attack' ? 3 : 5, 17 + bob);
      if (mode === 'attack' && f === 0) {
        px(0, 18, '#ff9f1c', 10, 4);
        px(1, 19, '#ffffff', 7, 2);
      }
    });
  },

  _buildBossAnimations() {
    const bPal = {
      d: '#14121f', b: '#2a243d', h: '#584c80',
      g: '#b8860b', G: '#ffd166',
      r: '#780000', R: '#c1121f', c: '#ff4d6d',
      f: '#ff6d00', F: '#ffbe0b', W: '#ffffff'
    };

    const drawBoss = (key, mode, f) => {
      this._makeCanvas(key, 32, 40, 2, (px) => {
        const bob = (mode === 'idle' || mode === 'walk') ? (f % 2) : 0;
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
          px(0, 13 + f, '#0a0a0e', 17, 7);
          px(1, 14 + f, '#ff6d00', 15, 5);
          px(2, 15 + f, '#ffbe0b', 13, 3);
          px(3, 16 + f, '#ffffff', 10, 1);
        } else if (mode === 'windup') {
          // Sword raised high overhead glowing bright
          px(5, 0, '#0a0a0e', 6, 18);
          px(6, 1, '#ff6d00', 4, 15);
          px(7, 2, '#fff3b0', 2, 12);
        } else {
          // Upright flaming greatsword with flickering tip
          const fl = f % 2;
          px(3, 6 + bob, '#0a0a0e', 5, 22);
          px(4, 7 + bob, '#adb5bd', 3, 18);
          px(4, 6 + bob - fl, '#ff6d00', 3, 12 + fl);
          px(5, 7 + bob - fl, '#ffbe0b', 1, 10);
          px(2, 24 + bob, '#ffd166', 7, 2);
          px(4, 26 + bob, '#780000', 3, 4);
        }
      });
    };

    for (let f = 0; f < 3; f++) drawBoss(`boss_idle_${f}`, 'idle', f);
    for (let f = 0; f < 4; f++) drawBoss(`boss_walk_${f}`, 'walk', f);
    for (let f = 0; f < 2; f++) drawBoss(`boss_windup_${f}`, 'windup', f);
    for (let f = 0; f < 2; f++) drawBoss(`boss_attack_${f}`, 'attack', f);
  },

  _buildParallaxBGs() {
    // Layer 1 (0.15): Gothic cathedral arches, moonlit stained-glass windows & diagonal light beams
    this._makeCanvas('bg_layer1', 320, 180, 2, (px) => {
      px(0, 0, '#090914', 320, 180);
      px(0, 70, '#0e1022', 320, 60);
      px(0, 130, '#14152b', 320, 50);

      // Background stone wall courses
      for (let y = 10; y < 180; y += 16) {
        px(0, y, '#0b0c1a', 320, 1);
      }

      // Moonlit stained-glass lancet windows + soft volumetric rays
      for (let wx = 38; wx < 320; wx += 110) {
        px(wx, 20, '#181b33', 38, 104);
        px(wx + 4, 24, '#1b2e54', 30, 96);
        px(wx + 8, 30, '#2a4d82', 22, 84);
        px(wx + 12, 38, '#5aa9e6', 14, 62);
        px(wx + 15, 44, '#90e0ef', 8, 34);
        // Gothic mullions
        px(wx + 18, 24, '#0c0d1c', 2, 96);
        px(wx + 4, 56, '#0c0d1c', 30, 2);
        px(wx + 4, 86, '#0c0d1c', 30, 2);
        // Diagonal moonlight wash on floor
        for (let i = 0; i < 16; i++) {
          px(wx + 10 + i * 2, 124 + i * 3, 'rgba(90, 169, 230, 0.08)', 22, 3);
        }
      }

      // Distant arches
      for (let ax = 0; ax < 320; ax += 80) {
        px(ax, 0, '#0c0d1a', 14, 180);
        px(ax + 14, 0, '#16182e', 5, 180);
      }
    });

    // Layer 2 (0.40): Midground gothic columns, tattered crimson banners & rusted chains
    this._makeCanvas('bg_layer2', 240, 180, 2, (px) => {
      for (let cx = 18; cx < 240; cx += 120) {
        px(cx, 0, '#121324', 24, 180);
        px(cx + 2, 0, '#1d2038', 18, 180);
        px(cx + 4, 0, '#2c3052', 5, 180);
        px(cx - 4, 18, '#252842', 32, 7);
        px(cx - 4, 152, '#252842', 32, 8);
      }
      // Tattered crimson citadel banner
      px(86, 0, '#4a0d1b', 16, 62);
      px(88, 0, '#78142b', 12, 56);
      px(93, 8, '#d4a017', 2, 26);
      px(89, 16, '#d4a017', 10, 2);
      // Hanging chains
      [66, 178, 206].forEach((x, idx) => {
        const len = 76 + (idx % 2) * 32;
        for (let y = 0; y < len; y += 6) {
          px(x, y, '#181a29', 3, 5);
          px(x + 1, y + 1, '#3e425e', 1, 3);
        }
      });
    });
  }
};
