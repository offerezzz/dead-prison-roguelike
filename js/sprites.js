// DEAD PRISON — High-Density Pixel-Art Generator (1px native resolution: 32x32 tiles, 48x48 hero, 40-48px enemies, 72x84 bosses)
// 3 Distinct Biome Tilesets & Parallax Backgrounds + 3 Unique Detailed Bosses

window.DP_SPRITES = {
  generateAll(scene) {
    this._scene = scene;
    this._buildTiles();
    this._buildProps();
    this._buildHero();
    this._buildEnemies();
    this._buildBosses();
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
              px(ox + x, oy + y, '#120812');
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
    // Detailed 32x32 native-pixel masonry tiles for all 3 Biomes!
    const biomePalettes = {
      1: { core: '#361c2c', dark: '#24101d', mid: '#452538', rimHi: '#d4c3b0', rimMid: '#a69383', rimLo: '#614352', accent: '#755360' },
      2: { core: '#152624', dark: '#0c1716', mid: '#1f3835', rimHi: '#59c97b', rimMid: '#2d8a54', rimLo: '#194d36', accent: '#36635b' },
      3: { core: '#1d1b33', dark: '#110f21', mid: '#2a274a', rimHi: '#d9b562', rimMid: '#9c7c3b', rimLo: '#4a3d5c', accent: '#4d4878' }
    };

    [1, 2, 3].forEach((b) => {
      const p = biomePalettes[b];
      const drawTile = (px, topRim) => {
        px(0, 0, p.dark, 32, 32);
        // High-density staggered stone brick courses (3 rows of chiseled bricks)
        const bricks = [
          [1, 1, 14, 9], [16, 1, 15, 9],
          [1, 11, 7, 9], [9, 11, 14, 9], [24, 11, 7, 9],
          [1, 21, 13, 10], [15, 21, 16, 10]
        ];
        bricks.forEach(([bx, by, bw, bh]) => {
          px(bx, by, p.core, bw, bh);
          px(bx, by, p.mid, bw - 1, bh - 2);
          px(bx + 1, by + 1, p.accent, bw - 4, 1); // subtle stone bevel
          px(bx + bw - 2, by + 2, p.dark, 1, bh - 3);
        });
        // Fine pixel cracks & chips
        px(6, 5, p.dark, 2, 1); px(7, 6, p.dark, 1, 2);
        px(21, 14, p.dark, 1, 3); px(22, 16, p.dark, 2, 1);
        px(11, 25, p.dark, 3, 1);

        if (topRim) {
          // Crisp chiseled top surface (sandstone / toxic moss / gilded marble)
          px(0, 0, '#120812', 32, 1);
          px(0, 1, p.rimMid, 32, 4);
          px(0, 1, p.rimHi, 15, 2);
          px(17, 1, p.rimHi, 14, 2);
          px(0, 5, p.rimLo, 32, 2);
          px(15, 1, p.dark, 2, 5);
          px(29, 1, p.dark, 1, 4);
          if (b === 2) {
            // Dripping toxic emerald moss in Sewers
            px(4, 5, '#2d8a54', 3, 4); px(5, 9, '#59c97b', 1, 3);
            px(20, 5, '#2d8a54', 4, 3); px(21, 8, '#59c97b', 2, 4);
          }
        }
      };
      this._makeCanvas(`tile_stone_b${b}`, 32, 32, 1, (px) => drawTile(px, false));
      this._makeCanvas(`tile_top_b${b}`, 32, 32, 1, (px) => drawTile(px, true));
    });

    // High-detail 32x16 Golden-Oak Wooden Platform with grain, brackets & iron rivets
    this._makeCanvas('tile_wood_plat', 32, 16, 1, (px) => {
      px(0, 0, '#160c12', 32, 11);
      px(0, 1, '#5e341a', 32, 9);
      px(0, 1, '#995924', 32, 6);
      px(0, 1, '#d6973c', 32, 2);
      px(0, 1, '#f2cb6e', 32, 1);
      // Wood grain streaks
      px(3, 4, '#6e3d1e', 7, 1);
      px(14, 5, '#6e3d1e', 9, 1);
      px(25, 3, '#b8722e', 5, 1);
      // Plank dividers
      px(10, 1, '#2e160a', 1, 9);
      px(22, 1, '#2e160a', 1, 9);
      // Iron support brackets with rivets
      px(1, 2, '#3d414f', 4, 8); px(2, 3, '#8891a8', 2, 1); px(2, 7, '#8891a8', 2, 1);
      px(27, 2, '#3d414f', 4, 8); px(28, 3, '#8891a8', 2, 1); px(28, 7, '#8891a8', 2, 1);
    });

    // Detailed 32x32 Floor & Wall Steel Spikes
    this._makeCanvas('tile_spike', 32, 32, 1, (px) => {
      [2, 12, 22].forEach((sx) => {
        px(sx + 3, 6, '#120812', 2, 24);
        px(sx + 2, 10, '#120812', 4, 20);
        px(sx + 1, 16, '#120812', 6, 14);
        px(sx, 22, '#120812', 8, 8);
        px(sx + 3, 7, '#edf4fc', 1, 22);
        px(sx + 2, 11, '#b6cde8', 1, 18);
        px(sx + 4, 11, '#5b76a3', 1, 18);
        px(sx + 1, 17, '#87a8d4', 1, 12);
        px(sx + 5, 17, '#384b6b', 1, 12);
      });
      px(0, 28, '#120812', 32, 4);
      px(1, 29, '#384b6b', 30, 2);
      px(2, 29, '#7a96bd', 28, 1);
    });

    this._makeCanvas('tile_spike_left', 20, 32, 1, (px) => {
      px(0, 0, '#120812', 4, 32);
      [2, 12, 22].forEach((sy) => {
        px(3, sy + 3, '#120812', 16, 2);
        px(3, sy + 2, '#120812', 12, 4);
        px(3, sy + 1, '#120812', 7, 6);
        px(3, sy + 3, '#edf4fc', 15, 1);
        px(3, sy + 4, '#5b76a3', 13, 1);
        px(3, sy + 2, '#9ebce0', 10, 1);
      });
    });

    this._makeCanvas('tile_spike_right', 20, 32, 1, (px) => {
      px(16, 0, '#120812', 4, 32);
      [2, 12, 22].forEach((sy) => {
        px(1, sy + 3, '#120812', 16, 2);
        px(5, sy + 2, '#120812', 12, 4);
        px(10, sy + 1, '#120812', 7, 6);
        px(2, sy + 3, '#edf4fc', 15, 1);
        px(4, sy + 4, '#5b76a3', 13, 1);
        px(7, sy + 2, '#9ebce0', 10, 1);
      });
    });
  },

  _buildProps() {
    // High-detail Wax Candles (24x24, bottom-anchored)
    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_${f}`, 24, 24, 1, (px) => {
        const s = f === 1 ? -1 : f === 2 ? 1 : 0;
        // Wax pool base
        px(4, 21, '#140b12', 16, 3);
        px(5, 22, '#d9cab0', 14, 1);
        // Small candle left
        px(6, 15, '#140b12', 5, 8);
        px(7, 16, '#efe3ce', 3, 6);
        px(7, 16, '#ffffff', 1, 5);
        px(8 + s, 11, '#f59f00', 2, 4);
        px(8 + s, 13, '#fff9db', 1, 2);
        // Tall candle right
        px(13, 11, '#140b12', 6, 12);
        px(14, 12, '#f5ebd8', 4, 10);
        px(14, 12, '#ffffff', 1, 9);
        px(15 + s, 5, '#e8590c', 3, 6);
        px(15 + s, 6, '#ffd43b', 2, 5);
        px(16 + s, 8, '#fff9db', 1, 3);
      });
    }

    // Cyan-Teal Brazier Stand (28x32)
    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_blue_${f}`, 28, 32, 1, (px) => {
        const s = f === 1 ? -1 : f === 2 ? 1 : 0;
        px(9, 28, '#140b12', 10, 4);
        px(12, 18, '#140b12', 4, 11);
        px(13, 19, '#5e586b', 2, 9);
        px(6, 14, '#140b12', 16, 6);
        px(7, 15, '#474252', 14, 4);
        px(8, 15, '#7c748c', 12, 1);
        // Blue flame
        px(10 + s, 5, '#157d96', 8, 9);
        px(11 + s, 3, '#3bc9db', 6, 11);
        px(12 + s, 7, '#c5f6fa', 4, 7);
        px(13 + s, 10, '#ffffff', 2, 4);
      });
    }

    // High-detail Wooden Barrel (26x30)
    this._makeCanvas('prop_barrel', 26, 30, 1, (px) => {
      px(4, 2, '#140b12', 18, 28);
      px(3, 5, '#140b12', 20, 22);
      px(5, 3, '#6e4226', 16, 26);
      px(4, 6, '#6e4226', 18, 20);
      px(6, 4, '#965d36', 8, 24);
      px(7, 5, '#b57648', 3, 22);
      // Stave vertical lines
      px(9, 4, '#472815', 1, 24);
      px(14, 4, '#472815', 1, 24);
      px(18, 4, '#472815', 1, 24);
      // Iron hoops
      px(4, 8, '#383440', 18, 3); px(6, 8, '#756e82', 8, 1);
      px(4, 21, '#383440', 18, 3); px(6, 21, '#756e82', 8, 1);
    });

    // High-detail Wooden Crate (30x30)
    this._makeCanvas('prop_crate', 30, 30, 1, (px) => {
      px(1, 1, '#140b12', 28, 29);
      px(2, 2, '#693d20', 26, 27);
      px(5, 5, '#9c6238', 20, 21);
      // Planks & diagonal brace
      px(5, 11, '#522e16', 20, 1);
      px(5, 18, '#522e16', 20, 1);
      for (let i = 0; i < 18; i++) {
        px(6 + i, 6 + i, '#7d4b28', 3, 2);
      }
      // Corner iron brackets
      px(2, 2, '#474352', 5, 5); px(23, 2, '#474352', 5, 5);
      px(2, 24, '#474352', 5, 5); px(23, 24, '#474352', 5, 5);
      px(3, 3, '#8a8499', 2, 2); px(24, 3, '#8a8499', 2, 2);
    });

    // High-detail Carved Knight Statue (40x64)
    this._makeCanvas('prop_statue', 40, 64, 1, (px) => {
      // Pedestal
      px(4, 52, '#3d3338', 32, 12);
      px(6, 50, '#5c4e54', 28, 4);
      px(7, 50, '#857378', 24, 1);
      // Cloak & armored torso
      px(10, 22, '#4d4147', 20, 28);
      px(12, 23, '#736266', 16, 26);
      px(14, 24, '#9c8988', 7, 24);
      // Pauldrons
      px(7, 20, '#635459', 8, 9); px(25, 20, '#635459', 8, 9);
      px(8, 21, '#9c8988', 4, 4);
      // Helmeted head
      px(14, 8, '#594b50', 12, 13);
      px(16, 9, '#8c7a7c', 8, 11);
      px(17, 13, '#33292e', 6, 2); // visor slit
      // Stone greatsword planted vertically
      px(18, 24, '#33292e', 4, 27);
      px(19, 25, '#b8a8a3', 2, 25);
      px(13, 26, '#8c7a7c', 14, 3);
    });

    // Hanging Castle Banner (32x64)
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`prop_banner_${f}`, 32, 64, 1, (px) => {
        px(2, 2, '#3b2e28', 28, 4);
        px(3, 3, '#756051', 26, 2);
        px(4, 6, '#394352', 24, 48);
        px(6, 6, '#4f5d70', 20, 44);
        px(6, 6, '#66778f', 3, 44);
        // Embroidered royal gold crest
        px(14, 16, '#d9c47e', 4, 22);
        px(10, 22, '#d9c47e', 2, 12);
        px(20, 22, '#d9c47e', 2, 12);
        px(12, 28, '#f2e0a2', 8, 2);
        // Gold border trim
        px(5, 48, '#b89f5c', 22, 2);
        // Swallowtail bottom
        px(4 + f, 54, '#394352', 10, 8);
        px(18 + f, 54, '#394352', 10, 8);
      });
    }

    // High-Detail Forged Iron Chest (32x26, bottom-anchored -> NEVER FLOATS!)
    this._makeCanvas('chest_closed', 32, 26, 1, (px) => {
      px(2, 4, '#120812', 28, 22);
      // Curved lid
      px(4, 2, '#120812', 24, 4);
      px(5, 3, '#a66438', 22, 3);
      px(6, 3, '#cf854e', 18, 1);
      // Chest wood body
      px(3, 6, '#6e3d20', 26, 19);
      px(4, 7, '#8f522d', 24, 6);
      px(3, 13, '#120812', 26, 2); // lid seam
      // Iron straps & rivets
      px(5, 3, '#424757', 4, 22); px(6, 4, '#838da8', 1, 20);
      px(23, 3, '#424757', 4, 22); px(24, 4, '#838da8', 1, 20);
      // Ornate gold lock
      px(13, 11, '#120812', 6, 7);
      px(14, 12, '#c9931c', 4, 5);
      px(14, 12, '#ffe066', 4, 2);
      px(15, 14, '#120812', 2, 2);
    });

    this._makeCanvas('chest_open', 32, 26, 1, (px) => {
      px(2, 2, '#120812', 28, 24);
      px(4, 3, '#381e10', 24, 9);
      px(3, 12, '#6e3d20', 26, 13);
      px(5, 12, '#424757', 4, 13);
      px(23, 12, '#424757', 4, 13);
      // Glowing gold pile inside
      px(7, 9, '#d99b1c', 18, 4);
      px(9, 8, '#ffe066', 14, 3);
      px(12, 8, '#ffffff', 4, 1);
    });

    // High-Detail Mutation Altar (38x46)
    this._makeCanvas('altar', 38, 46, 1, (px) => {
      px(3, 36, '#120812', 32, 10);
      px(5, 38, '#544752', 28, 7);
      px(6, 38, '#85747f', 26, 2);
      px(10, 16, '#120812', 18, 21);
      px(12, 18, '#3d323b', 14, 18);
      px(13, 18, '#695866', 6, 18);
      // Floating crystal
      px(15, 3, '#120812', 8, 12);
      px(16, 4, '#8f4ca8', 6, 10);
      px(17, 5, '#d4a6e6', 3, 7);
      px(18, 6, '#ffffff', 1, 3);
      // Glowing runes
      px(15, 23, '#c77dff', 8, 2);
      px(17, 27, '#c77dff', 4, 4);
    });

    // High-Detail Merchant NPC (32x40)
    this._makeCanvas('merchant', 32, 40, 1, (px) => {
      // Backpack
      px(19, 14, '#120812', 9, 14);
      px(20, 15, '#5c3820', 7, 12);
      px(21, 16, '#875432', 4, 5);
      // Hooded robe
      px(8, 5, '#120812', 14, 12);
      px(10, 6, '#274a3b', 10, 10);
      px(11, 7, '#3f735c', 6, 4);
      px(11, 10, '#120812', 8, 5);
      px(13, 12, '#ffd43b', 2, 2); // glowing eye
      px(17, 12, '#ffd43b', 2, 2);
      // Coat & belt
      px(7, 16, '#120812', 16, 19);
      px(9, 17, '#335c4a', 12, 16);
      px(11, 17, '#4c856b', 5, 15);
      px(9, 25, '#59341d', 12, 3);
      px(14, 25, '#f2ca52', 3, 3); // gold buckle
      // Boots
      px(10, 34, '#120812', 5, 6);
      px(16, 34, '#120812', 5, 6);
    });

    // Boss Gate (32x96)
    this._makeCanvas('boss_gate', 32, 96, 1, (px) => {
      px(2, 0, '#120812', 28, 96);
      for (let x = 5; x <= 23; x += 6) {
        px(x, 2, '#3d3540', 4, 92);
        px(x, 2, '#736678', 1, 92);
      }
      for (let y = 12; y < 92; y += 20) {
        px(4, y, '#29212b', 24, 4);
        px(4, y, '#615266', 24, 1);
      }
      px(10, 40, '#781422', 12, 12);
      px(12, 42, '#d63649', 8, 8);
      px(13, 44, '#120812', 2, 2);
      px(17, 44, '#120812', 2, 2);
    });

    // Animated Biome Portal (40x56)
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`portal_${f}`, 40, 56, 1, (px) => {
        px(4, 4, '#120812', 32, 52);
        px(6, 6, '#4d4152', 28, 50);
        px(7, 7, '#75657d', 26, 2);
        px(10, 10, '#14233d', 20, 44);
        px(12, 12, '#245282', 16, 40);
        px(14 + f, 16, '#4fa3d9', 12 - f * 2, 32);
        px(16, 20 + f * 2, '#c5ecff', 8, 22 - f * 4);
        px(18, 26, '#ffffff', 4, 10);
      });
    }

    // Projectiles, Drops, FX
    this._makeCanvas('arrow', 22, 6, 1, (px) => {
      px(0, 2, '#120812', 22, 3);
      px(2, 3, '#a66b3c', 15, 1);
      px(16, 1, '#e6eef7', 5, 4);
      px(1, 1, '#d63649', 4, 4);
    });

    this._makeCanvas('toxic_orb', 16, 16, 1, (px) => {
      px(3, 2, '#120812', 10, 12);
      px(2, 3, '#120812', 12, 10);
      px(4, 3, '#2b8a3e', 8, 10);
      px(3, 4, '#2b8a3e', 10, 8);
      px(5, 5, '#69db7c', 6, 6);
      px(6, 6, '#d3f9d8', 3, 3);
    });

    this._makeCanvas('shuriken', 16, 16, 1, (px) => {
      px(6, 1, '#120812', 4, 14);
      px(1, 6, '#120812', 14, 4);
      px(7, 2, '#e6eef7', 2, 12);
      px(2, 7, '#e6eef7', 12, 2);
      px(6, 6, '#ffd43b', 4, 4);
    });

    this._makeCanvas('grenade', 14, 14, 1, (px) => {
      px(3, 4, '#120812', 8, 9);
      px(2, 5, '#120812', 10, 7);
      px(4, 5, '#9c2440', 6, 7);
      px(5, 6, '#d64566', 3, 3);
      px(5, 2, '#595366', 4, 3);
      px(8, 0, '#ffd43b', 3, 2);
    });

    this._makeCanvas('trap_open', 26, 10, 1, (px) => {
      px(1, 6, '#120812', 24, 4);
      px(2, 7, '#5c6478', 22, 2);
      [3, 9, 15, 21].forEach((tx) => {
        px(tx, 1, '#120812', 3, 6);
        px(tx + 1, 2, '#d8e3f2', 1, 5);
      });
    });

    this._makeCanvas('coin', 12, 12, 1, (px) => {
      px(3, 1, '#120812', 6, 10);
      px(1, 3, '#120812', 10, 6);
      px(3, 2, '#c78c18', 6, 8);
      px(2, 3, '#c78c18', 8, 6);
      px(4, 3, '#ffe066', 4, 5);
      px(5, 4, '#ffffff', 1, 2);
    });

    this._makeCanvas('cell', 12, 12, 1, (px) => {
      px(3, 1, '#120812', 6, 10);
      px(1, 3, '#120812', 10, 6);
      px(3, 2, '#2b7cb3', 6, 8);
      px(2, 3, '#2b7cb3', 8, 6);
      px(4, 3, '#74c0fc', 4, 5);
      px(5, 4, '#e7f5ff', 2, 2);
    });

    this._makeCanvas('pixel_dot', 4, 4, 1, (px) => {
      px(0, 0, '#ffffff', 4, 4);
    });

    this._makeCanvas('stun_star', 10, 10, 1, (px) => {
      px(4, 0, '#fff3b0', 2, 10);
      px(0, 4, '#fff3b0', 10, 2);
      px(3, 3, '#ffd43b', 4, 4);
    });

    this._makeCanvas('telegraph_bang', 12, 22, 1, (px) => {
      px(3, 1, '#120812', 6, 14);
      px(3, 16, '#120812', 6, 5);
      px(4, 2, '#f5b800', 4, 12);
      px(5, 3, '#fff9db', 2, 6);
      px(4, 17, '#f5b800', 4, 3);
    });

    this._makeCanvas('parry_fx', 20, 32, 1, (px) => {
      px(6, 2, '#d9a441', 8, 28);
      px(3, 5, '#f5d061', 14, 22);
      px(8, 5, '#fff9db', 4, 22);
    });
  },

  _buildHero() {
    // High-Density 48x48 Hero ("The Prisoner") with detailed pauldrons, cloak folds, belt, boots, flame head & slash crescents
    const drawHeroPose = (key, opts) => {
      this._makeCanvas(key, 48, 48, 1, (px) => {
        const bob = opts.bob || 0;
        const lean = opts.lean || 0;
        const legL = opts.legL || 0;
        const legR = opts.legR || 0;
        const squat = opts.squat || 0;

        if (opts.rollFrame !== undefined) {
          const rf = opts.rollFrame;
          const cy = 32 + (rf % 2);
          px(14, cy - 10, '#120812', 20, 20);
          px(16, cy - 8, '#9e1c2e', 16, 16);
          px(18, cy - 6, '#2b334f', 12, 12);
          px(20, cy - 4, '#5a6894', 8, 6);
          const fx = rf % 2 === 0 ? 22 : 25;
          px(fx, cy - 2, '#ff922b', 4, 4);
          px(fx + 1, cy - 1, '#fff3bf', 2, 2);
          return;
        }

        const hx = 19 + lean;
        const hy = 9 + bob + squat;

        // Animated Flame-Wisp Head (Dead Cells style glowing homunculus flame!)
        px(hx + 2, hy - 3, '#120812', 6, 4);
        px(hx + 3, hy - 2, '#e8590c', 4, 3);
        px(hx + 4, hy - 4, '#ff922b', 2, 3);
        px(hx, hy, '#120812', 10, 10);
        px(hx + 1, hy + 1, '#1a1423', 8, 8);
        // Glowing golden-white eye core
        px(hx + 4, hy + 3, opts.hurt ? '#ff4757' : '#ff922b', 5, 4);
        px(hx + 5, hy + 4, '#fff9db', 3, 2);

        // Crimson Scarf Collar
        px(hx - 2, hy + 9, '#120812', 14, 5);
        px(hx - 1, hy + 10, '#b8253b', 12, 3);
        px(hx, hy + 10, '#e3495b', 8, 1);

        // Armored Tunic & Shoulder Pauldrons
        const tx = 17 + lean;
        const ty = 22 + bob + squat;
        px(tx, ty, '#120812', 14, 13);
        px(tx + 1, ty + 1, '#262d47', 12, 11);
        px(tx + 3, ty + 1, '#3d476e', 8, 9);
        px(tx + 5, ty + 2, '#5c6b9c', 4, 6); // chest plate gleam
        // Pauldrons
        px(tx - 2, ty, '#120812', 5, 6);
        px(tx - 1, ty + 1, '#4c5782', 3, 4);
        px(tx + 11, ty, '#120812', 5, 6);
        px(tx + 12, ty + 1, '#6877ad', 3, 4);
        // Leather Belt & Brass Buckle
        px(tx + 1, ty + 9, '#4a2b18', 12, 3);
        px(tx + 6, ty + 9, '#f2ca52', 3, 3);

        // Legs & Greaves
        if (opts.jumpPose) {
          const j = opts.jumpPose === 2 ? -2 : 0;
          px(tx + 1, ty + 12 + j, '#120812', 6, 8);
          px(tx + 2, ty + 13 + j, '#262d47', 4, 6);
          px(tx + 7, ty + 11 - j, '#120812', 6, 8);
          px(tx + 8, ty + 12 - j, '#4c5782', 4, 6);
        } else {
          const legH = squat ? 9 : 13;
          // Back leg
          px(tx + 1 + legL, ty + 12, '#120812', 5, legH);
          px(tx + 2 + legL, ty + 13, '#1f253b', 3, legH - 2);
          px(tx + 2 + legL, ty + 12 + legH - 4, '#5c6b9c', 3, 3); // boot cuff
          // Front leg
          px(tx + 7 + legR, ty + 12, '#120812', 5, legH);
          px(tx + 8 + legR, ty + 13, '#343e61', 3, legH - 2);
          px(tx + 8 + legR, ty + 12 + legH - 4, '#7284bd', 3, 3);
        }

        // Weapon Stances & Detailed Multi-Layer Slash Arcs
        if (opts.parry) {
          px(tx + 13, ty - 4, '#120812', 7, 18);
          px(tx + 14, ty - 3, '#526078', 5, 16);
          px(tx + 15, ty - 2, '#9eb0cc', 2, 14);
          px(tx + 16, ty + 2, '#f5d061', 2, 6);
        } else if (opts.heal) {
          px(tx + 12, ty - 6 + bob, '#120812', 6, 8);
          px(tx + 13, ty - 5 + bob, '#2f9e44', 4, 6);
          px(tx + 14, ty - 4 + bob, '#8ce99a', 2, 3);
        } else if (opts.attack === '1a') {
          px(tx - 10, ty + 2, '#120812', 12, 4);
          px(tx - 9, ty + 3, '#c8d1e0', 10, 2);
        } else if (opts.attack === '1b') {
          px(tx + 12, ty + 1, '#e87a1a', 20, 6);
          px(tx + 15, ty + 2, '#ffd43b', 17, 4);
          px(tx + 18, ty + 3, '#ffffff', 13, 2);
          px(tx + 24, ty - 2, '#e87a1a', 7, 3);
          px(tx + 23, ty + 7, '#e87a1a', 7, 3);
        } else if (opts.attack === '2a') {
          px(tx + 6, ty + 10, '#120812', 11, 4);
          px(tx + 7, ty + 11, '#c8d1e0', 9, 2);
        } else if (opts.attack === '2b') {
          px(tx + 11, ty + 7, '#d63649', 10, 4);
          px(tx + 17, ty + 1, '#d63649', 11, 8);
          px(tx + 23, ty - 7, '#d63649', 8, 12);
          px(tx + 19, ty + 2, '#ffccd5', 8, 3);
          px(tx + 25, ty - 5, '#ffffff', 3, 9);
        } else if (opts.attack === '3a') {
          px(tx + 4, ty - 16, '#120812', 5, 16);
          px(tx + 5, ty - 15, '#d8e3f2', 3, 14);
        } else if (opts.attack === '3b') {
          px(tx + 10, ty - 14, '#e8590c', 18, 5);
          px(tx + 21, ty - 10, '#e8590c', 10, 22);
          px(tx + 14, ty + 8, '#e8590c', 16, 6);
          px(tx + 13, ty - 12, '#ffd43b', 14, 2);
          px(tx + 24, ty - 8, '#fff9db', 4, 18);
          px(tx + 17, ty + 10, '#fff9db', 10, 3);
        } else {
          // Detailed Sword at hip
          px(tx + 11, ty + 4, '#120812', 13, 4);
          px(tx + 12, ty + 5, '#b8c4d9', 11, 2);
          px(tx + 13, ty + 5, '#ffffff', 8, 1);
          px(tx + 10, ty + 3, '#d9a441', 3, 6);
        }
      });
    };

    drawHeroPose('hero_idle_0', { bob: 0 });
    drawHeroPose('hero_idle_1', { bob: 1 });
    drawHeroPose('hero_idle_2', { bob: 1 });
    drawHeroPose('hero_idle_3', { bob: 0 });

    drawHeroPose('hero_run_0', { bob: 0, lean: 2, legL: -5, legR: 5 });
    drawHeroPose('hero_run_1', { bob: 1, lean: 2, legL: -2, legR: 2 });
    drawHeroPose('hero_run_2', { bob: 0, lean: 2, legL: 0, legR: 0 });
    drawHeroPose('hero_run_3', { bob: 0, lean: 2, legL: 5, legR: -5 });
    drawHeroPose('hero_run_4', { bob: 1, lean: 2, legL: 2, legR: -2 });
    drawHeroPose('hero_run_5', { bob: 0, lean: 2, legL: 0, legR: 0 });

    drawHeroPose('hero_jump_0', { bob: -2, jumpPose: 1 });
    drawHeroPose('hero_jump_1', { bob: -3, jumpPose: 2 });
    drawHeroPose('hero_fall_0', { bob: 0, legL: -3, legR: 3 });
    drawHeroPose('hero_fall_1', { bob: 1, legL: -4, legR: 4 });
    drawHeroPose('hero_land', { bob: 2, squat: 3, legL: -3, legR: 3 });

    for (let r = 0; r < 4; r++) drawHeroPose(`hero_roll_${r}`, { rollFrame: r });

    drawHeroPose('hero_attack1_0', { lean: -2, attack: '1a' });
    drawHeroPose('hero_attack1_1', { lean: 3, legL: -3, legR: 4, attack: '1b' });
    drawHeroPose('hero_attack2_0', { lean: 0, attack: '2a' });
    drawHeroPose('hero_attack2_1', { lean: 3, legL: -2, legR: 4, attack: '2b' });
    drawHeroPose('hero_attack3_0', { lean: -2, attack: '3a' });
    drawHeroPose('hero_attack3_1', { lean: 4, legL: -4, legR: 5, attack: '3b' });

    drawHeroPose('hero_parry', { lean: 2, parry: true });
    drawHeroPose('hero_heal_0', { bob: 0, heal: true });
    drawHeroPose('hero_heal_1', { bob: 1, heal: true });
    drawHeroPose('hero_hurt', { lean: -3, hurt: true, legL: -3, legR: 2 });
  },

  _buildEnemies() {
    // High-Density 40x42 to 48x48 Enemies with layered armor, weapons, shading & 4-frame cycles
    // 1. Zombie Guard (40x40)
    const drawZombie = (key, step, atk) => {
      this._makeCanvas(key, 40, 40, 1, (px) => {
        const oy = 6 + (step % 2);
        // Head
        px(16, oy, '#120812', 10, 9);
        px(17, oy + 1, '#4f7347', 8, 7);
        px(18, oy + 1, '#78a36a', 5, 3);
        px(18, oy + 4, '#e03131', 2, 2); // glowing eye
        // Hunched tattered torso
        px(13, oy + 8, '#120812', 14, 14);
        px(14, oy + 9, '#6e2e24', 12, 12);
        px(15, oy + 10, '#944335', 8, 5);
        px(16, oy + 14, '#4f7347', 6, 4); // exposed rotten skin
        // Rusted Cleaver
        const cx = atk ? 2 : 6;
        px(cx, oy + 10, '#120812', 10, 7);
        px(cx + 1, oy + 11, '#8c7668', 8, 5);
        px(cx + 1, oy + 11, '#d4c3b8', 8, 1);
        px(cx + 1, oy + 14, '#a61e22', 4, 2); // blood stain
        // Legs
        const s = step === 0 ? -2 : step === 2 ? 2 : 0;
        px(15 + s, oy + 22, '#120812', 4, 11); px(16 + s, oy + 23, '#3c5737', 2, 9);
        px(21 - s, oy + 22, '#120812', 4, 11); px(22 - s, oy + 23, '#4f7347', 2, 9);
      });
    };
    for (let f = 0; f < 4; f++) drawZombie(`enemy_zombie_${f}`, f, false);
    drawZombie('enemy_zombie_atk', 0, true);

    // 2. Skeleton Archer (40x40)
    const drawArcher = (key, step, atk) => {
      this._makeCanvas(key, 40, 40, 1, (px) => {
        const oy = 6 + (step % 2);
        // Skull
        px(17, oy, '#120812', 10, 9);
        px(18, oy + 1, '#ede8d8', 8, 7);
        px(19, oy + 4, '#120812', 2, 2); px(19, oy + 4, '#ff922b', 1, 1);
        px(23, oy + 4, '#120812', 2, 2);
        // Ribcage
        px(17, oy + 9, '#120812', 9, 12);
        px(18, oy + 10, '#d9d3c3', 7, 2);
        px(18, oy + 14, '#d9d3c3', 7, 2);
        px(20, oy + 10, '#a69f8d', 2, 10);
        // Recurve Bow
        const bx = atk ? 5 : 8;
        px(bx, oy + 8, '#120812', 6, 16);
        px(bx + 1, oy + 9, '#8c5327', 3, 14);
        px(bx + 4, oy + 9, '#e6eef7', 1, 14); // bowstring
        if (atk) { px(bx - 2, oy + 15, '#ffd43b', 12, 2); }
        // Legs
        const s = step === 0 ? -2 : step === 2 ? 2 : 0;
        px(18 + s, oy + 21, '#120812', 3, 12); px(19 + s, oy + 22, '#ede8d8', 1, 10);
        px(22 - s, oy + 21, '#120812', 3, 12); px(23 - s, oy + 22, '#d9d3c3', 1, 10);
      });
    };
    for (let f = 0; f < 4; f++) drawArcher(`enemy_archer_${f}`, f, false);
    drawArcher('enemy_archer_atk', 0, true);

    // 3. Tower Shield Knight (44x46)
    const drawKnight = (key, step, atk) => {
      this._makeCanvas(key, 44, 46, 1, (px) => {
        const oy = 6 + (step % 2);
        // Plume & Sallet Helm
        px(20, oy - 3, '#c92a2a', 10, 4); px(22, oy - 2, '#ff6b6b', 6, 2);
        px(17, oy + 1, '#120812', 12, 10);
        px(18, oy + 2, '#5c6680', 10, 8);
        px(19, oy + 3, '#98a4c2', 6, 3);
        px(18, oy + 6, '#ffd43b', 5, 2); // visor gleam
        // Armored Body
        px(16, oy + 11, '#120812', 14, 16);
        px(17, oy + 12, '#434b61', 12, 14);
        px(19, oy + 13, '#727e9e', 6, 10);
        // Massive Tower Shield (left front)
        const sx = atk ? 3 : 6;
        px(sx, oy + 9, '#120812', 12, 24);
        px(sx + 1, oy + 10, '#c79518', 10, 22);
        px(sx + 2, oy + 11, '#3b4254', 8, 20);
        px(sx + 3, oy + 12, '#626d8a', 4, 18);
        px(sx + 5, oy + 16, '#f5d061', 2, 10); // gold cross emblem
        px(sx + 3, oy + 19, '#f5d061', 6, 2);
        // Legs
        const s = step === 0 ? -2 : step === 2 ? 2 : 0;
        px(18 + s, oy + 27, '#120812', 5, 11); px(19 + s, oy + 28, '#5c6680', 3, 9);
        px(24 - s, oy + 27, '#120812', 5, 11); px(25 - s, oy + 28, '#727e9e', 3, 9);
      });
    };
    for (let f = 0; f < 4; f++) drawKnight(`enemy_knight_${f}`, f, false);
    drawKnight('enemy_knight_atk', 0, true);

    // 4. Winged Stone Gargoyle (44x38)
    const drawGargoyle = (key, step, atk) => {
      this._makeCanvas(key, 44, 38, 1, (px) => {
        const up = step < 2;
        const oy = 8 + (step % 2);
        // Sculpted stone wings
        if (up) {
          px(2, oy - 6, '#120812', 15, 16); px(3, oy - 5, '#4d5266', 13, 14); px(5, oy - 3, '#7c839e', 6, 8);
          px(27, oy - 6, '#120812', 15, 16); px(28, oy - 5, '#4d5266', 13, 14); px(30, oy - 3, '#7c839e', 6, 8);
        } else {
          px(2, oy + 6, '#120812', 15, 14); px(3, oy + 7, '#4d5266', 13, 12);
          px(27, oy + 6, '#120812', 15, 14); px(28, oy + 7, '#4d5266', 13, 12);
        }
        // Horned torso & glowing crimson eyes
        px(15, oy, '#120812', 14, 18);
        px(16, oy + 1, '#5c6178', 12, 16);
        px(18, oy + 2, '#8b92b0', 6, 10);
        px(18, oy + 5, '#ff3864', 2, 2);
        px(23, oy + 5, '#ff3864', 2, 2);
        if (atk) { px(14, oy + 18, '#e8eef7', 4, 5); px(26, oy + 18, '#e8eef7', 4, 5); }
      });
    };
    for (let f = 0; f < 4; f++) drawGargoyle(`enemy_gargoyle_${f}`, f, false);
    drawGargoyle('enemy_gargoyle_atk', 0, true);

    // 5. Executioner (48x48)
    const drawExec = (key, step, atk) => {
      this._makeCanvas(key, 48, 48, 1, (px) => {
        const oy = 6 + (step % 2);
        // Executioner Black Hood
        px(19, oy, '#120812', 12, 11);
        px(20, oy + 1, '#302438', 10, 9);
        px(21, oy + 5, '#120812', 2, 2); px(25, oy + 5, '#120812', 2, 2);
        // Massive broad chest & crimson apron
        px(14, oy + 11, '#120812', 22, 18);
        px(15, oy + 12, '#4a3854', 20, 16);
        px(17, oy + 13, '#7a5c8a', 12, 6);
        px(19, oy + 20, '#8f1d24', 12, 9); // bloody apron
        // Great Battle Axe
        const ax = atk ? 1 : 4;
        px(ax, oy + 5, '#120812', 12, 16);
        px(ax + 1, oy + 6, '#9aa5bd', 10, 14);
        px(ax + 1, oy + 6, '#eef4fc', 3, 14);
        px(ax + 9, oy + 18, '#5c3c24', 3, 14);
        // Heavy boots
        const s = step === 0 ? -2 : step === 2 ? 2 : 0;
        px(17 + s, oy + 29, '#120812', 6, 12); px(18 + s, oy + 30, '#302438', 4, 10);
        px(27 - s, oy + 29, '#120812', 6, 12); px(28 - s, oy + 30, '#4a3854', 4, 10);
      });
    };
    for (let f = 0; f < 4; f++) drawExec(`enemy_executioner_${f}`, f, false);
    drawExec('enemy_executioner_atk', 0, true);
  },

  _buildBosses() {
    // 1. BOSS 1: ABYSS WARDEN (72x84 high-density pixel art)
    const drawWarden = (key, mode, bob = 0) => {
      this._makeCanvas(key, 72, 84, 1, (px) => {
        // Horned Obsidian Helm
        px(22, 6 + bob, '#f2ca52', 5, 10); px(45, 6 + bob, '#f2ca52', 5, 10);
        px(27, 10 + bob, '#120812', 18, 16);
        px(29, 12 + bob, '#342a47', 14, 12);
        px(31, 13 + bob, '#615080', 8, 5);
        px(31, 18 + bob, '#ffd43b', 10, 3); // fiery visor
        // Crimson Cape & Ornate Armor
        px(16, 26 + bob, '#780000', 40, 44);
        px(19, 28 + bob, '#b81d2a', 34, 38);
        px(22, 26 + bob, '#120812', 28, 34);
        px(24, 28 + bob, '#2e2540', 24, 30);
        px(27, 30 + bob, '#5a4a78', 16, 18);
        px(32, 34 + bob, '#f2ca52', 8, 8); // golden breastplate crest
        // Huge Gold Pauldrons
        px(15, 24 + bob, '#120812', 12, 13); px(16, 25 + bob, '#c9931c', 10, 11); px(17, 26 + bob, '#ffe066', 6, 4);
        px(45, 24 + bob, '#120812', 12, 13); px(46, 25 + bob, '#c9931c', 10, 11); px(47, 26 + bob, '#ffe066', 6, 4);
        // Legs
        px(25, 60 + bob, '#120812', 9, 20); px(27, 61 + bob, '#3d3154', 5, 18);
        px(38, 60 + bob, '#120812', 9, 20); px(40, 61 + bob, '#524270', 5, 18);
        // Flaming Greatsword
        if (mode === 'attack') {
          px(0, 34, '#120812', 34, 12);
          px(2, 36, '#e8590c', 30, 8);
          px(4, 38, '#ffd43b', 26, 4);
          px(6, 39, '#ffffff', 20, 2);
        } else if (mode === 'windup') {
          px(10, 2, '#120812', 10, 34);
          px(12, 4, '#e8590c', 6, 28);
          px(14, 6, '#ffd43b', 2, 24);
        } else {
          px(8, 16 + bob, '#120812', 9, 44);
          px(10, 18 + bob, '#adb5bd', 5, 36);
          px(10, 18 + bob, '#e8590c', 5, 22);
          px(12, 20 + bob, '#ffd43b', 2, 18);
          px(5, 52 + bob, '#f2ca52', 15, 4);
        }
      });
    };
    drawWarden('boss_warden_idle_0', 'idle', 0);
    drawWarden('boss_warden_idle_1', 'idle', 2);
    drawWarden('boss_warden_windup', 'windup', 0);
    drawWarden('boss_warden_attack', 'attack', 0);

    // 2. BOSS 2: PLAGUE ALCHEMIST (72x84 — Brass Beak Mask, Glowing Toxic Vials & Cauldron Mace!)
    const drawAlchemist = (key, mode, bob = 0) => {
      this._makeCanvas(key, 72, 84, 1, (px) => {
        // Glowing Emerald Alchemy Tank on back
        px(44, 18 + bob, '#120812', 16, 32);
        px(46, 20 + bob, '#1e5c34', 12, 28);
        px(48, 22 + bob, '#51cf66', 8, 22);
        px(50, 24 + bob, '#d3f9d8', 3, 14);
        // Plague Doctor Hood & Brass Beak Mask
        px(24, 10 + bob, '#120812', 20, 16);
        px(26, 12 + bob, '#243832', 16, 12);
        px(16, 16 + bob, '#120812', 14, 8);
        px(17, 17 + bob, '#c99b38', 12, 6); // brass beak
        px(24, 15 + bob, '#69db7c', 4, 4); // glowing green lens
        // Heavy Alchemist Coat
        px(20, 26 + bob, '#120812', 30, 38);
        px(22, 28 + bob, '#1f3630', 26, 34);
        px(26, 30 + bob, '#34594f', 16, 26);
        px(22, 46 + bob, '#5c3c24', 26, 5); // belt with vials
        px(26, 45 + bob, '#51cf66', 4, 7);
        px(34, 45 + bob, '#51cf66', 4, 7);
        // Legs
        px(24, 64 + bob, '#120812', 9, 17); px(26, 65 + bob, '#2b423b', 5, 15);
        px(38, 64 + bob, '#120812', 9, 17); px(40, 65 + bob, '#2b423b', 5, 15);
        // Toxic Cauldron Mace / Flask Throw
        const mx = mode === 'attack' ? 2 : 6;
        const my = mode === 'windup' ? 12 : 34 + bob;
        px(mx, my, '#120812', 18, 18);
        px(mx + 2, my + 2, '#2b8a3e', 14, 14);
        px(mx + 4, my + 4, '#69db7c', 10, 10);
        px(mx + 6, my + 6, '#d3f9d8', 4, 4);
      });
    };
    drawAlchemist('boss_alchemist_idle_0', 'idle', 0);
    drawAlchemist('boss_alchemist_idle_1', 'idle', 2);
    drawAlchemist('boss_alchemist_windup', 'windup', 0);
    drawAlchemist('boss_alchemist_attack', 'attack', 0);

    // 3. BOSS 3: TIME KEEPER (72x84 — Clockwork Halo, Indigo-Gold Cloak & Dual Chronoblades!)
    const drawTimeKeeper = (key, mode, bob = 0) => {
      this._makeCanvas(key, 72, 84, 1, (px) => {
        // Golden Clockwork Halo behind head
        px(20, 4 + bob, '#c9931c', 32, 32);
        px(23, 7 + bob, '#1d1b33', 26, 26);
        px(35, 6 + bob, '#ffe066', 2, 12); // clock hand
        px(35, 18 + bob, '#ffe066', 10, 2);
        // Masked Assassin Crown
        px(28, 12 + bob, '#120812', 16, 15);
        px(30, 14 + bob, '#2d2a54', 12, 11);
        px(31, 18 + bob, '#74c0fc', 4, 3); // glowing blue eyes
        px(37, 18 + bob, '#74c0fc', 4, 3);
        // Sleek Royal Cloak & Gold Sash
        px(21, 27 + bob, '#120812', 30, 36);
        px(23, 29 + bob, '#27234d', 26, 32);
        px(27, 30 + bob, '#453e82', 18, 24);
        px(23, 38 + bob, '#f2ca52', 26, 4);
        // Agile Legs
        px(26, 63 + bob, '#120812', 7, 18); px(28, 64 + bob, '#453e82', 3, 16);
        px(39, 63 + bob, '#120812', 7, 18); px(41, 64 + bob, '#6157b0', 3, 16);
        // Dual Curved Chronoblades
        if (mode === 'attack') {
          px(0, 32, '#74c0fc', 30, 6);
          px(2, 34, '#ffffff', 26, 2);
          px(42, 36, '#ffd43b', 28, 5);
          px(44, 38, '#ffffff', 24, 2);
        } else {
          px(8, 28 + bob, '#120812', 6, 32); px(10, 30 + bob, '#74c0fc', 2, 28);
          px(58, 28 + bob, '#120812', 6, 32); px(60, 30 + bob, '#ffd43b', 2, 28);
        }
      });
    };
    drawTimeKeeper('boss_timekeeper_idle_0', 'idle', 0);
    drawTimeKeeper('boss_timekeeper_idle_1', 'idle', 2);
    drawTimeKeeper('boss_timekeeper_windup', 'windup', 0);
    drawTimeKeeper('boss_timekeeper_attack', 'attack', 0);
  },

  _buildParallaxBGs() {
    // BIOME 1: Warm High Peak Castle
    this._makeCanvas('bg1_b1', 320, 180, 2, (px) => {
      px(0, 0, '#6e656c', 320, 180);
      px(0, 0, '#7d7375', 320, 90);
      px(0, 90, '#8c7d78', 320, 90);
      for (let rx = 20; rx < 320; rx += 110) {
        px(rx, 0, '#9e8e80', 46, 180);
        px(rx + 10, 0, '#b09e89', 24, 180);
      }
      for (let ax = 12; ax < 320; ax += 96) {
        px(ax, 26, '#574c54', 54, 136);
        px(ax + 4, 32, '#695c63', 46, 130);
        px(ax + 8, 40, '#7d6e70', 38, 122);
      }
    });
    this._makeCanvas('bg2_b1', 240, 180, 2, (px) => {
      for (let cx = 14; cx < 240; cx += 120) {
        px(cx, 0, '#473943', 20, 180);
        px(cx + 2, 0, '#5e4e57', 14, 180);
        px(cx + 4, 0, '#75646b', 4, 180);
      }
      px(64, 78, '#5c412e', 38, 46);
      px(67, 81, '#997449', 32, 40);
      px(69, 83, '#5c7287', 28, 36);
    });

    // BIOME 2: Toxic Sewers (Deep emerald mist, iron pipes & dripping grates)
    this._makeCanvas('bg1_b2', 320, 180, 2, (px) => {
      px(0, 0, '#142625', 320, 180);
      px(0, 95, '#1b3632', 320, 85);
      for (let gx = 24; gx < 320; gx += 104) {
        px(gx, 32, '#0e1c1b', 46, 92);
        px(gx + 6, 38, '#265946', 34, 80);
        for (let bx = gx + 12; bx < gx + 38; bx += 8) px(bx, 38, '#0e1c1b', 3, 80);
      }
      // Glowing toxic horizon haze
      px(0, 152, '#286e4b', 320, 28);
      px(0, 166, '#3da366', 320, 14);
    });
    this._makeCanvas('bg2_b2', 240, 180, 2, (px) => {
      for (let cx = 18; cx < 240; cx += 116) {
        px(cx, 0, '#102120', 18, 180);
        px(cx + 3, 0, '#1e3b38', 10, 180);
        px(cx - 3, 56, '#2b524d', 24, 6);
        px(cx - 3, 128, '#2b524d', 24, 6);
      }
      // Horizontal sewer pipe
      px(0, 40, '#152b29', 240, 12);
      px(0, 42, '#284f4a', 240, 4);
    });

    // BIOME 3: Clock Tower Summit (Midnight indigo sky, giant golden clockwork gears!)
    this._makeCanvas('bg1_b3', 320, 180, 2, (px) => {
      px(0, 0, '#191730', 320, 180);
      px(0, 90, '#232042', 320, 90);
      // Giant golden clockface silhouette
      px(110, 24, '#36305e', 100, 100);
      px(118, 32, '#242045', 84, 84);
      px(158, 36, '#8f7236', 4, 42);
      px(158, 74, '#8f7236', 32, 4);
      // Tall stained-glass spire windows
      for (let wx = 18; wx < 320; wx += 240) {
        px(wx, 20, '#2c2754', 44, 120);
        px(wx + 6, 28, '#3b4a82', 32, 104);
        px(wx + 12, 36, '#5c78bd', 20, 88);
      }
    });
    this._makeCanvas('bg2_b3', 240, 180, 2, (px) => {
      for (let cx = 16; cx < 240; cx += 118) {
        px(cx, 0, '#1a1733', 20, 180);
        px(cx + 3, 0, '#2d2854', 12, 180);
        px(cx + 5, 0, '#6e5a33', 2, 180);
      }
      // Clockwork gear teeth accent
      px(80, 86, '#3d3359', 36, 36);
      px(88, 94, '#1a1733', 20, 20);
    });
  }
};
