// DEAD PRISON — Complete Dead Cells Inspired Pixel-Art Overhaul (v1.8)
// Built from scratch with authentic silhouettes, palettes, and multi-frame animations:
// - Hero: Magenta flame head + golden cross eye, crimson scarf & loincloth, dark vest, metal pauldron, cyan arms, baggy tan pants
// - Enemies: Lime-glow Zombie, Brown-Hat Green-Poncho Undead Archer, Purple-Pink Spore Brute (Knight/Exec), Turquoise-Magenta Spore Worm/Bat
// - 3 Authentic Biomes: 1) Teal-Navy Prisoners' Quarters, 2) Golden Sunset Ramparts, 3) Cyan-Purple Misty Forest Ruins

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

  _drawGrid(px, grid, palette, ox = 0, oy = 0, autoOutline = true, outlineColor = '#0c0814') {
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
              px(ox + x, oy + y, outlineColor);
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
    // 3 Authentic Dead Cells Biome Tilesets (32x32 native pixel art)
    const palettes = {
      // Biome 1: Prisoners' Quarters (deep navy-black stone + jagged steel-blue top bricks)
      1: { core: '#07101f', dark: '#030812', brick1: '#102238', brick2: '#1b3654', rimHi: '#4f7a9e', rimMid: '#284a6b', rimLo: '#13273d', moss: '#2d6e68' },
      // Biome 2: Sunset Ramparts (deep silhouette obsidian-plum stone + dark slate-blue crenellation rim)
      2: { core: '#0e0b16', dark: '#07050c', brick1: '#1b1629', brick2: '#2d2440', rimHi: '#6b5e82', rimMid: '#3d3354', rimLo: '#1e182e', moss: '#4a6b3e' },
      // Biome 3: Misty Forest Ruins (deep indigo-violet stone + lush violet-blue mossy grass edge)
      3: { core: '#120c21', dark: '#090612', brick1: '#22183b', brick2: '#352659', rimHi: '#7463ad', rimMid: '#483b7a', rimLo: '#261d47', moss: '#3b8c7e' }
    };

    [1, 2, 3].forEach((b) => {
      const p = palettes[b];
      const drawTile = (px, topRim) => {
        px(0, 0, p.core, 32, 32);
        // Subtle organic shadowed stone blocks (Dead Cells style: dark solid interiors, crisp detailed edges!)
        const blocks = [
          [1, 2, 13, 8], [16, 1, 15, 9],
          [2, 12, 8, 8], [12, 12, 12, 8], [26, 12, 5, 8],
          [1, 22, 14, 9], [17, 22, 14, 9]
        ];
        blocks.forEach(([bx, by, bw, bh]) => {
          px(bx, by, p.brick1, bw, bh);
          px(bx + 1, by + 1, p.brick2, bw - 3, 2);
          px(bx + bw - 1, by + 1, p.dark, 1, bh - 1);
          px(bx, by + bh - 1, p.dark, bw, 1);
        });
        // Weathered cracks
        px(6, 6, p.dark, 2, 1); px(7, 7, p.dark, 1, 2);
        px(20, 16, p.dark, 2, 2);

        if (topRim) {
          // Chiseled illuminated top floor edge with individual paving stones
          px(0, 0, p.dark, 32, 1);
          px(0, 1, p.rimMid, 32, 5);
          px(1, 1, p.rimHi, 9, 2);
          px(12, 1, p.rimHi, 8, 2);
          px(22, 1, p.rimHi, 9, 2);
          // Paving stone joints
          px(10, 1, p.dark, 2, 5);
          px(20, 1, p.dark, 2, 5);
          px(0, 6, p.rimLo, 32, 2);
          // Hanging moss / vines along ledge
          px(3, 6, p.moss, 4, 3); px(4, 9, p.moss, 2, 2);
          px(23, 6, p.moss, 5, 2); px(25, 8, p.moss, 2, 3);
        }
      };
      this._makeCanvas(`tile_stone_b${b}`, 32, 32, 1, (px) => drawTile(px, false));
      this._makeCanvas(`tile_top_b${b}`, 32, 32, 1, (px) => drawTile(px, true));
    });

    // Dead Cells style weathered wooden bridge / one-way platform with iron chain hooks
    this._makeCanvas('tile_wood_plat', 32, 16, 1, (px) => {
      px(0, 0, '#0a0710', 32, 10);
      px(0, 1, '#54301d', 32, 8);
      px(0, 1, '#8c5330', 32, 5);
      px(0, 1, '#c9884f', 32, 2);
      px(1, 1, '#ebd08d', 12, 1);
      px(16, 1, '#ebd08d', 14, 1);
      // Plank seams & nails
      px(10, 1, '#261209', 1, 8);
      px(22, 1, '#261209', 1, 8);
      px(2, 2, '#3a4659', 3, 7); px(3, 3, '#8da4bf', 1, 1); px(3, 6, '#8da4bf', 1, 1);
      px(27, 2, '#3a4659', 3, 7); px(28, 3, '#8da4bf', 1, 1); px(28, 6, '#8da4bf', 1, 1);
    });

    // Sharp Blue-Steel Spikes (floor + left wall + right wall)
    this._makeCanvas('tile_spike', 32, 32, 1, (px) => {
      [2, 12, 22].forEach((sx) => {
        px(sx + 3, 5, '#0a0710', 2, 25);
        px(sx + 2, 10, '#0a0710', 4, 20);
        px(sx + 1, 16, '#0a0710', 6, 14);
        px(sx, 22, '#0a0710', 8, 8);
        px(sx + 3, 6, '#e6f4ff', 1, 23);
        px(sx + 2, 11, '#a6c8e8', 1, 18);
        px(sx + 4, 11, '#4c6d94', 1, 18);
        px(sx + 1, 17, '#7da4cc', 1, 12);
        px(sx + 5, 17, '#2d415c', 1, 12);
      });
      px(0, 28, '#0a0710', 32, 4);
      px(1, 29, '#2d415c', 30, 2);
      px(2, 29, '#7da4cc', 28, 1);
    });

    this._makeCanvas('tile_spike_left', 20, 32, 1, (px) => {
      px(0, 0, '#0a0710', 4, 32);
      [2, 12, 22].forEach((sy) => {
        px(3, sy + 3, '#0a0710', 16, 2);
        px(3, sy + 2, '#0a0710', 12, 4);
        px(3, sy + 1, '#0a0710', 7, 6);
        px(3, sy + 3, '#e6f4ff', 15, 1);
        px(3, sy + 4, '#4c6d94', 13, 1);
        px(3, sy + 2, '#91b8de', 10, 1);
      });
    });

    this._makeCanvas('tile_spike_right', 20, 32, 1, (px) => {
      px(16, 0, '#0a0710', 4, 32);
      [2, 12, 22].forEach((sy) => {
        px(1, sy + 3, '#0a0710', 16, 2);
        px(5, sy + 2, '#0a0710', 12, 4);
        px(10, sy + 1, '#0a0710', 7, 6);
        px(2, sy + 3, '#e6f4ff', 15, 1);
        px(4, sy + 4, '#4c6d94', 13, 1);
        px(7, sy + 2, '#91b8de', 10, 1);
      });
    });
  },

  _buildProps() {
    // Warm Candle Cluster (24x24)
    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_${f}`, 24, 24, 1, (px) => {
        const s = f === 1 ? -1 : f === 2 ? 1 : 0;
        px(4, 21, '#0a0710', 16, 3);
        px(5, 22, '#d9cab0', 14, 1);
        px(6, 15, '#0a0710', 5, 8);
        px(7, 16, '#efe3ce', 3, 6);
        px(8 + s, 11, '#f59f00', 2, 4);
        px(8 + s, 13, '#fff9db', 1, 2);
        px(13, 11, '#0a0710', 6, 12);
        px(14, 12, '#f5ebd8', 4, 10);
        px(15 + s, 5, '#e8590c', 3, 6);
        px(15 + s, 6, '#ffd43b', 2, 5);
        px(16 + s, 8, '#fff9db', 1, 3);
      });
    }

    // Glowing Teal Dungeon Brazier (28x32 — like Prisoners' Quarters screenshot!)
    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_blue_${f}`, 28, 32, 1, (px) => {
        const s = f === 1 ? -1 : f === 2 ? 1 : 0;
        px(9, 28, '#0a0710', 10, 4);
        px(12, 18, '#0a0710', 4, 11);
        px(13, 19, '#4c5c70', 2, 9);
        px(6, 14, '#0a0710', 16, 6);
        px(7, 15, '#323f52', 14, 4);
        px(8, 15, '#687f9c', 12, 1);
        px(10 + s, 4, '#12b886', 8, 10);
        px(11 + s, 2, '#38d9a9', 6, 12);
        px(12 + s, 6, '#c3fae8', 4, 8);
        px(13 + s, 9, '#ffffff', 2, 4);
      });
    }

    // Wooden Barrel (26x30 — matching Prisoners' Quarters barrels!)
    this._makeCanvas('prop_barrel', 26, 30, 1, (px) => {
      px(4, 2, '#0a0710', 18, 28);
      px(3, 5, '#0a0710', 20, 22);
      px(5, 3, '#694025', 16, 26);
      px(4, 6, '#694025', 18, 20);
      px(6, 4, '#996038', 8, 24);
      px(7, 5, '#bf7f4e', 3, 22);
      px(9, 4, '#422412', 1, 24);
      px(14, 4, '#422412', 1, 24);
      px(18, 4, '#422412', 1, 24);
      px(4, 8, '#363d4d', 18, 3); px(6, 8, '#7a88a1', 8, 1);
      px(4, 21, '#363d4d', 18, 3); px(6, 21, '#7a88a1', 8, 1);
    });

    // Wooden Crate (30x30)
    this._makeCanvas('prop_crate', 30, 30, 1, (px) => {
      px(1, 1, '#0a0710', 28, 29);
      px(2, 2, '#633a1e', 26, 27);
      px(5, 5, '#965d35', 20, 21);
      px(5, 11, '#4a2914', 20, 1);
      px(5, 18, '#4a2914', 20, 1);
      for (let i = 0; i < 18; i++) px(6 + i, 6 + i, '#784826', 3, 2);
      px(2, 2, '#3d4554', 5, 5); px(23, 2, '#3d4554', 5, 5);
      px(2, 24, '#3d4554', 5, 5); px(23, 24, '#3d4554', 5, 5);
      px(3, 3, '#8391ab', 2, 2); px(24, 3, '#8391ab', 2, 2);
    });

    // Hanging Prison Cage / Knight Statue (40x64)
    this._makeCanvas('prop_statue', 40, 64, 1, (px) => {
      px(4, 52, '#222b3b', 32, 12);
      px(6, 50, '#36455e', 28, 4);
      px(7, 50, '#5a7091', 24, 1);
      px(10, 22, '#2b364a', 20, 28);
      px(12, 23, '#445570', 16, 26);
      px(14, 24, '#6b81a3', 7, 24);
      px(7, 20, '#3a4961', 8, 9); px(25, 20, '#3a4961', 8, 9);
      px(14, 8, '#3a4961', 12, 13);
      px(16, 9, '#5e7394', 8, 11);
      px(17, 13, '#111621', 6, 2);
      px(18, 24, '#18202e', 4, 27);
      px(19, 25, '#8ca4c7', 2, 25);
      px(13, 26, '#5e7394', 14, 3);
    });

    // Tattered Crimson Banner (32x64 — matching Sunset Ramparts crimson flag!)
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`prop_banner_${f}`, 32, 64, 1, (px) => {
        px(2, 2, '#2b2429', 28, 4);
        px(3, 3, '#63535b', 26, 2);
        px(4, 6, '#59121e', 24, 48);
        px(6, 6, '#871c2d', 20, 44);
        px(6, 6, '#b0283e', 4, 44);
        px(14, 16, '#e0b860', 4, 20);
        px(10, 22, '#e0b860', 2, 10);
        px(20, 22, '#e0b860', 2, 10);
        px(4 + f, 54, '#59121e', 10, 8);
        px(18 + f, 54, '#59121e', 10, 8);
      });
    }

    // Forged Iron Chest (32x26)
    this._makeCanvas('chest_closed', 32, 26, 1, (px) => {
      px(2, 4, '#0a0710', 28, 22);
      px(4, 2, '#0a0710', 24, 4);
      px(5, 3, '#a66438', 22, 3);
      px(6, 3, '#d98f52', 18, 1);
      px(3, 6, '#6e3d20', 26, 19);
      px(4, 7, '#8f522d', 24, 6);
      px(3, 13, '#0a0710', 26, 2);
      px(5, 3, '#3c4557', 4, 22); px(6, 4, '#8391ab', 1, 20);
      px(23, 3, '#3c4557', 4, 22); px(24, 4, '#8391ab', 1, 20);
      px(13, 11, '#0a0710', 6, 7);
      px(14, 12, '#c9931c', 4, 5);
      px(14, 12, '#ffe066', 4, 2);
    });

    this._makeCanvas('chest_open', 32, 26, 1, (px) => {
      px(2, 2, '#0a0710', 28, 24);
      px(4, 3, '#381e10', 24, 9);
      px(3, 12, '#6e3d20', 26, 13);
      px(5, 12, '#3c4557', 4, 13);
      px(23, 12, '#3c4557', 4, 13);
      px(7, 9, '#d99b1c', 18, 4);
      px(9, 8, '#ffe066', 14, 3);
    });

    // Mutation Altar (38x46)
    this._makeCanvas('altar', 38, 46, 1, (px) => {
      px(3, 36, '#0a0710', 32, 10);
      px(5, 38, '#3d394d', 28, 7);
      px(6, 38, '#6e6887', 26, 2);
      px(10, 16, '#0a0710', 18, 21);
      px(12, 18, '#2b2838', 14, 18);
      px(13, 18, '#534d6b', 6, 18);
      px(15, 3, '#0a0710', 8, 12);
      px(16, 4, '#d92662', 6, 10);
      px(17, 5, '#ff75a0', 3, 7);
      px(15, 23, '#ff4da6', 8, 2);
      px(17, 27, '#ff4da6', 4, 4);
    });

    // Merchant NPC (32x40)
    this._makeCanvas('merchant', 32, 40, 1, (px) => {
      px(19, 14, '#0a0710', 9, 14);
      px(20, 15, '#5c3820', 7, 12);
      px(8, 5, '#0a0710', 14, 12);
      px(10, 6, '#274a3b', 10, 10);
      px(11, 10, '#0a0710', 8, 5);
      px(13, 12, '#ffd43b', 2, 2); px(17, 12, '#ffd43b', 2, 2);
      px(7, 16, '#0a0710', 16, 19);
      px(9, 17, '#335c4a', 12, 16);
      px(9, 25, '#59341d', 12, 3);
      px(14, 25, '#f2ca52', 3, 3);
      px(10, 34, '#0a0710', 5, 6); px(16, 34, '#0a0710', 5, 6);
    });

    // Boss Gate (32x96)
    this._makeCanvas('boss_gate', 32, 96, 1, (px) => {
      px(2, 0, '#0a0710', 28, 96);
      for (let x = 5; x <= 23; x += 6) {
        px(x, 2, '#343b4a', 4, 92);
        px(x, 2, '#697791', 1, 92);
      }
      for (let y = 12; y < 92; y += 20) {
        px(4, y, '#212630', 24, 4);
        px(4, y, '#525d73', 24, 1);
      }
      px(10, 40, '#781422', 12, 12);
      px(12, 42, '#e03146', 8, 8);
    });

    // Animated Biome Portal (40x56)
    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`portal_${f}`, 40, 56, 1, (px) => {
        px(4, 4, '#0a0710', 32, 52);
        px(6, 6, '#394357', 28, 50);
        px(10, 10, '#10293d', 20, 44);
        px(12, 12, '#1d698a', 16, 40);
        px(14 + f, 16, '#38d9a9', 12 - f * 2, 32);
        px(16, 20 + f * 2, '#c3fae8', 8, 22 - f * 4);
      });
    }

    // Projectiles, Drops, FX
    this._makeCanvas('arrow', 22, 6, 1, (px) => {
      px(0, 2, '#0a0710', 22, 3);
      px(2, 3, '#a66b3c', 15, 1);
      px(16, 1, '#e6f4ff', 5, 4);
      px(1, 1, '#e03146', 4, 4);
    });

    this._makeCanvas('toxic_orb', 16, 16, 1, (px) => {
      px(3, 2, '#0a0710', 10, 12); px(2, 3, '#0a0710', 12, 10);
      px(4, 3, '#2b8a3e', 8, 10); px(3, 4, '#2b8a3e', 10, 8);
      px(5, 5, '#a6e34b', 6, 6); px(6, 6, '#e9fac8', 3, 3);
    });

    this._makeCanvas('shuriken', 16, 16, 1, (px) => {
      px(6, 1, '#0a0710', 4, 14); px(1, 6, '#0a0710', 14, 4);
      px(7, 2, '#e6f4ff', 2, 12); px(2, 7, '#e6f4ff', 12, 2);
      px(6, 6, '#ffd43b', 4, 4);
    });

    this._makeCanvas('grenade', 14, 14, 1, (px) => {
      px(3, 4, '#0a0710', 8, 9); px(2, 5, '#0a0710', 10, 7);
      px(4, 5, '#b81d46', 6, 7); px(5, 6, '#ff4d88', 3, 3);
      px(5, 2, '#595366', 4, 3); px(8, 0, '#ffd43b', 3, 2);
    });

    this._makeCanvas('trap_open', 26, 10, 1, (px) => {
      px(1, 6, '#0a0710', 24, 4); px(2, 7, '#5c6478', 22, 2);
      [3, 9, 15, 21].forEach((tx) => {
        px(tx, 1, '#0a0710', 3, 6); px(tx + 1, 2, '#d8e3f2', 1, 5);
      });
    });

    this._makeCanvas('coin', 12, 12, 1, (px) => {
      px(3, 1, '#0a0710', 6, 10); px(1, 3, '#0a0710', 10, 6);
      px(3, 2, '#c78c18', 6, 8); px(2, 3, '#c78c18', 8, 6);
      px(4, 3, '#ffe066', 4, 5);
    });

    this._makeCanvas('cell', 12, 12, 1, (px) => {
      px(3, 1, '#0a0710', 6, 10); px(1, 3, '#0a0710', 10, 6);
      px(3, 2, '#1c8ca6', 6, 8); px(2, 3, '#1c8ca6', 8, 6);
      px(4, 3, '#66e0ff', 4, 5); px(5, 4, '#ffffff', 2, 2);
    });

    this._makeCanvas('pixel_dot', 4, 4, 1, (px) => px(0, 0, '#ffffff', 4, 4));
    this._makeCanvas('stun_star', 10, 10, 1, (px) => {
      px(4, 0, '#fff3b0', 2, 10); px(0, 4, '#fff3b0', 10, 2); px(3, 3, '#ffd43b', 4, 4);
    });
    this._makeCanvas('telegraph_bang', 12, 22, 1, (px) => {
      px(3, 1, '#0a0710', 6, 14); px(3, 16, '#0a0710', 6, 5);
      px(4, 2, '#f5b800', 4, 12); px(5, 3, '#fff9db', 2, 6); px(4, 17, '#f5b800', 4, 3);
    });
    this._makeCanvas('parry_fx', 20, 32, 1, (px) => {
      px(6, 2, '#38d9a9', 8, 28); px(3, 5, '#66e0ff', 14, 22); px(8, 5, '#ffffff', 4, 22);
    });
  },

  // =========================================================================
  // AUTHENTIC DEAD CELLS "THE BEHEADED" HERO (48x48)
  // Exact colors & silhouette from user's pixel grid + run animation video!
  // =========================================================================
  _buildHero() {
    const drawHero = (key, opts) => {
      this._makeCanvas(key, 48, 48, 1, (px) => {
        const bob = opts.bob || 0;
        const lean = opts.lean || 0;
        const squat = opts.squat || 0;

        if (opts.rollFrame !== undefined) {
          const rf = opts.rollFrame;
          const cy = 32 + (rf % 2);
          px(13, cy - 10, '#0a0710', 22, 20);
          px(15, cy - 8, '#c41e2e', 18, 16); // crimson scarf wrap
          px(17, cy - 6, '#e8b48e', 14, 12); // tan pants tucked
          px(19, cy - 4, '#364659', 10, 8);  // dark vest
          const fx = rf % 2 === 0 ? 19 : 24;
          px(fx, cy - 6, '#d92662', 7, 7);   // magenta flame head
          px(fx + 2, cy - 4, '#ffdf6b', 3, 3);
          return;
        }

        const hx = 19 + lean;
        const hy = 7 + bob + squat;

        // 1. MAGENTA FLAME HEAD + GOLDEN CROSS EYE (exact reference!)
        px(hx + 2, hy - 3, '#9e1948', 6, 3); // flame tip curling back
        px(hx, hy, '#8a113c', 11, 11);
        px(hx + 1, hy + 1, '#d92662', 9, 9); // bright magenta flame
        px(hx + 2, hy + 1, '#eb3b7a', 6, 6);
        // Golden glowing cross eye
        px(hx + 5, hy + 2, opts.hurt ? '#ffffff' : '#f5b82e', 2, 6);
        px(hx + 3, hy + 4, opts.hurt ? '#ffffff' : '#f5b82e', 6, 2);
        px(hx + 5, hy + 4, '#fff9db', 2, 2);

        // 2. LAYERED CRIMSON SCARF COLLAR
        const tx = 16 + lean;
        const ty = 18 + bob + squat;
        px(tx + 1, ty - 1, '#6b0f1c', 14, 6);
        px(tx + 2, ty, '#c41e2e', 12, 4);
        px(tx + 3, ty, '#e63946', 9, 2);

        // 3. DARK SLATE CHEST VEST + ROUND METALLIC PAULDRON (back shoulder)
        px(tx + 2, ty + 4, '#1a202c', 12, 7);
        px(tx + 3, ty + 4, '#364659', 10, 5);
        px(tx + 5, ty + 5, '#4e637d', 6, 3);
        // Iconic round metallic shoulder pauldron on back shoulder
        px(tx - 3, ty + 1, '#0a0710', 8, 9);
        px(tx - 2, ty + 2, '#526c85', 6, 7);
        px(tx - 1, ty + 2, '#7d9ab8', 4, 4);

        // 4. PALE CYAN ARMS WITH TAN WRIST BANDAGES (swinging dynamically!)
        const armSwing = opts.armSwing || 0;
        // Back arm
        px(tx - 4 + armSwing, ty + 9, '#79c9cf', 4, 5);
        px(tx - 4 + armSwing, ty + 13, '#e8a882', 4, 4);
        px(tx - 5 + armSwing, ty + 16, '#9ee3e6', 4, 4); // cyan hand
        // Front arm
        px(tx + 13 - armSwing, ty + 5, '#9ee3e6', 4, 6);
        px(tx + 14 - armSwing, ty + 10, '#e8a882', 4, 4);
        px(tx + 15 - armSwing, ty + 13, '#c8f5f7', 4, 4);

        // 5. CRIMSON WAIST SASH & HANGING LOINCLOTH
        px(tx + 3, ty + 10, '#781020', 10, 6);
        px(tx + 4, ty + 11, '#c41e2e', 8, 4);
        px(tx + 5, ty + 11, '#e63946', 6, 2);

        // 6. BAGGY WIDE PEACH/TAN PRISONER PANTS + CYAN FEET (from video_1.mp4!)
        const l1 = opts.legL || 0;
        const l2 = opts.legR || 0;
        if (opts.jumpPose) {
          const j = opts.jumpPose === 2 ? -2 : 0;
          // Tucked baggy trousers
          px(tx - 1, ty + 15 + j, '#5c2d45', 8, 9);
          px(tx, ty + 16 + j, '#e8b48e', 6, 7);
          px(tx - 1, ty + 23 + j, '#9ee3e6', 5, 3);
          px(tx + 8, ty + 14 - j, '#5c2d45', 9, 9);
          px(tx + 9, ty + 15 - j, '#f2c6a0', 7, 7);
          px(tx + 12, ty + 22 - j, '#9ee3e6', 5, 3);
        } else {
          const lh = squat ? 10 : 13;
          // Back baggy trouser leg
          px(tx - 1 + l1, ty + 15, '#5c2d45', 8, lh);
          px(tx + l1, ty + 16, '#d49a74', 6, lh - 2);
          px(tx - 1 + l1, ty + 15 + lh - 2, '#9ee3e6', 6, 3); // cyan foot
          // Front baggy trouser leg
          px(tx + 8 + l2, ty + 15, '#5c2d45', 9, lh);
          px(tx + 9 + l2, ty + 16, '#f0be97', 7, lh - 2);
          px(tx + 10 + l2, ty + 16, '#fae0c3', 3, lh - 5);
          px(tx + 11 + l2, ty + 15 + lh - 2, '#c8f5f7', 6, 3); // cyan foot
        }

        // Hanging red front loincloth over pants
        px(tx + 5, ty + 15, '#6e0e1d', 7, 10);
        px(tx + 6, ty + 15, '#c41e2e', 5, 9);
        px(tx + 7, ty + 16, '#e63946', 2, 6);

        // 7. WEAPON & SLASH ARCS
        if (opts.parry) {
          px(tx + 16, ty - 2, '#0a0710', 7, 18);
          px(tx + 17, ty - 1, '#526c85', 5, 16);
          px(tx + 18, ty, '#9ee3e6', 2, 14);
        } else if (opts.heal) {
          px(tx + 14, ty - 4 + bob, '#0a0710', 6, 8);
          px(tx + 15, ty - 3 + bob, '#2f9e44', 4, 6);
          px(tx + 16, ty - 2 + bob, '#8ce99a', 2, 3);
        } else if (opts.attack === '1a') {
          px(tx - 10, ty + 4, '#0a0710', 12, 4);
          px(tx - 9, ty + 5, '#d8e8f5', 10, 2);
        } else if (opts.attack === '1b') {
          px(tx + 14, ty + 2, '#ff922b', 20, 6);
          px(tx + 17, ty + 3, '#ffd43b', 17, 4);
          px(tx + 20, ty + 4, '#ffffff', 13, 2);
        } else if (opts.attack === '2a') {
          px(tx + 8, ty + 12, '#0a0710', 11, 4);
          px(tx + 9, ty + 13, '#d8e8f5', 9, 2);
        } else if (opts.attack === '2b') {
          px(tx + 13, ty + 8, '#eb3b7a', 10, 4);
          px(tx + 19, ty + 2, '#eb3b7a', 11, 8);
          px(tx + 24, ty - 6, '#eb3b7a', 8, 12);
          px(tx + 21, ty + 3, '#ffffff', 6, 3);
        } else if (opts.attack === '3a') {
          px(tx + 5, ty - 14, '#0a0710', 5, 15);
          px(tx + 6, ty - 13, '#e6f4ff', 3, 13);
        } else if (opts.attack === '3b') {
          px(tx + 11, ty - 12, '#e8590c', 18, 5);
          px(tx + 22, ty - 8, '#e8590c', 10, 22);
          px(tx + 15, ty + 9, '#e8590c', 16, 6);
          px(tx + 25, ty - 6, '#fff9db', 4, 18);
        } else {
          px(tx + 13, ty + 7, '#0a0710', 13, 4);
          px(tx + 14, ty + 8, '#c8d8e8', 11, 2);
          px(tx + 12, ty + 6, '#f2ca52', 3, 6);
        }
      });
    };

    drawHero('hero_idle_0', { bob: 0 });
    drawHero('hero_idle_1', { bob: 1 });
    drawHero('hero_idle_2', { bob: 1 });
    drawHero('hero_idle_3', { bob: 0 });

    // Dynamic 6-frame sprint matching video_1.mp4!
    drawHero('hero_run_0', { bob: 0, lean: 3, legL: -6, legR: 5, armSwing: 4 });
    drawHero('hero_run_1', { bob: 1, lean: 3, legL: -3, legR: 2, armSwing: 2 });
    drawHero('hero_run_2', { bob: 0, lean: 3, legL: 0, legR: 0, armSwing: 0 });
    drawHero('hero_run_3', { bob: 0, lean: 3, legL: 5, legR: -6, armSwing: -4 });
    drawHero('hero_run_4', { bob: 1, lean: 3, legL: 2, legR: -3, armSwing: -2 });
    drawHero('hero_run_5', { bob: 0, lean: 3, legL: 0, legR: 0, armSwing: 0 });

    drawHero('hero_jump_0', { bob: -2, jumpPose: 1, armSwing: 3 });
    drawHero('hero_jump_1', { bob: -3, jumpPose: 2, armSwing: -2 });
    drawHero('hero_fall_0', { bob: 0, legL: -3, legR: 3, armSwing: 3 });
    drawHero('hero_fall_1', { bob: 1, legL: -4, legR: 4, armSwing: 4 });
    drawHero('hero_land', { bob: 2, squat: 3, legL: -4, legR: 4 });

    for (let r = 0; r < 4; r++) drawHero(`hero_roll_${r}`, { rollFrame: r });

    drawHero('hero_attack1_0', { lean: -2, attack: '1a' });
    drawHero('hero_attack1_1', { lean: 4, legL: -4, legR: 5, attack: '1b' });
    drawHero('hero_attack2_0', { lean: 0, attack: '2a' });
    drawHero('hero_attack2_1', { lean: 4, legL: -3, legR: 5, attack: '2b' });
    drawHero('hero_attack3_0', { lean: -2, attack: '3a' });
    drawHero('hero_attack3_1', { lean: 5, legL: -5, legR: 6, attack: '3b' });

    drawHero('hero_parry', { lean: 2, parry: true });
    drawHero('hero_heal_0', { bob: 0, heal: true });
    drawHero('hero_heal_1', { bob: 1, heal: true });
    drawHero('hero_hurt', { lean: -3, hurt: true, legL: -3, legR: 2 });
  },

  // =========================================================================
  // AUTHENTIC DEAD CELLS ENEMIES (exact designs from user's reference sheets!)
  // =========================================================================
  _buildEnemies() {
    // 1. ZOMBIE: Tall hunched dark-olive corpse with glowing lime-green ribs/pelvis/feet!
    const drawZombie = (key, step, atk) => {
      this._makeCanvas(key, 42, 44, 1, (px) => {
        const oy = 4 + (step % 2);
        const s = step === 0 ? -3 : step === 2 ? 3 : 0;
        // Hunched head
        px(12, oy, '#1a2b14', 10, 9);
        px(13, oy + 1, '#3b5c2d', 8, 7);
        px(13, oy + 4, '#b2f252', 3, 2); // glowing lime eye
        // Spine & dark-green torso with bright lime rib/pelvis glow
        px(15, oy + 8, '#1a2b14', 11, 12);
        px(16, oy + 9, '#324f26', 9, 10);
        px(14, oy + 14, '#8ce038', 7, 5); // glowing lime waist
        px(15, oy + 15, '#c8ff66', 5, 3);
        // Back fungal spine fins
        px(24, oy + 5, '#8ce038', 4, 6);
        // Reaching claw arm
        const ax = atk ? 3 : 9;
        px(ax, oy + 11, '#1a2b14', 10, 5);
        px(ax + 1, oy + 12, '#4f7a3a', 8, 3);
        px(ax, oy + 13, '#b2f252', 3, 3);
        // Thin crooked legs with lime knees & feet
        px(15 + s, oy + 19, '#1a2b14', 5, 16); px(16 + s, oy + 20, '#3b5c2d', 3, 14);
        px(15 + s, oy + 26, '#a6e34b', 4, 3); // lime knee
        px(13 + s, oy + 34, '#b2f252', 7, 3); // lime foot
        px(21 - s, oy + 19, '#1a2b14', 5, 16); px(22 - s, oy + 20, '#4f7a3a', 3, 14);
        px(21 - s, oy + 26, '#a6e34b', 4, 3);
        px(20 - s, oy + 34, '#b2f252', 7, 3);
      });
    };
    for (let f = 0; f < 4; f++) drawZombie(`enemy_zombie_${f}`, f, false);
    drawZombie('enemy_zombie_atk', 0, true);

    // 2. UNDEAD ARCHER: Pointed brown leather hat, green poncho, gold belt buckle, curved brown bow!
    const drawArcher = (key, step, atk) => {
      this._makeCanvas(key, 44, 44, 1, (px) => {
        const oy = 4 + (step % 2);
        const s = step === 0 ? -3 : step === 2 ? 3 : 0;
        // Pointed brown leather archer hat
        px(13, oy, '#4d2712', 16, 4);
        px(16, oy - 2, '#9c572b', 10, 5);
        px(14, oy + 2, '#c47843', 14, 3);
        // Shadowed void head under hat
        px(17, oy + 5, '#170f21', 8, 5);
        // Layered green scarf & poncho
        px(13, oy + 9, '#143d1c', 16, 9);
        px(14, oy + 10, '#2e7d32', 14, 7);
        px(15, oy + 10, '#4caf50', 11, 3);
        // Skeleton rib waist & brown belt with gold buckle
        px(17, oy + 18, '#3d281f', 8, 4);
        px(15, oy + 21, '#6e3a1c', 12, 4);
        px(18, oy + 21, '#ffd43b', 5, 4); // bright gold buckle!
        // Green shorts + bony legs + iron ankle cuffs
        px(15 + s, oy + 25, '#1b4d23', 6, 7); px(16 + s, oy + 26, '#388e3c', 4, 5);
        px(16 + s, oy + 32, '#2b1e1a', 3, 6); px(14 + s, oy + 34, '#5a7285', 6, 3); // iron cuff
        px(21 - s, oy + 25, '#1b4d23', 6, 7); px(22 - s, oy + 26, '#4caf50', 4, 5);
        px(22 - s, oy + 32, '#2b1e1a', 3, 6); px(21 - s, oy + 34, '#5a7285', 6, 3);
        // Tall curved wooden recurve bow
        const bx = atk ? 3 : 6;
        px(bx, oy + 4, '#4d2010', 6, 30);
        px(bx + 1, oy + 5, '#b85d32', 3, 28);
        px(bx + 5, oy + 6, '#e6eef7', 1, 26); // bowstring
        if (atk) px(bx - 2, oy + 17, '#ffd43b', 14, 2);
      });
    };
    for (let f = 0; f < 4; f++) drawArcher(`enemy_archer_${f}`, f, false);
    drawArcher('enemy_archer_atk', 0, true);

    // 3. SPORE BRUTE / SHIELD KNIGHT: Exact hunched purple-crimson fungal brute with pink core & steel shackles!
    const drawKnight = (key, step, atk) => {
      this._makeCanvas(key, 48, 48, 1, (px) => {
        const oy = 4 + (step % 2);
        const s = step === 0 ? -3 : step === 2 ? 3 : 0;
        // Massive deep-purple fungal hump on back with bright pink spore glows
        px(18, oy, '#38092c', 22, 18);
        px(20, oy + 1, '#61144b', 18, 15);
        px(22, oy + 3, '#8c1c6b', 12, 9);
        px(34, oy + 6, '#ff4da6', 4, 7); // glowing pink spore node!
        // Hunched crimson head & glowing pink eye
        px(10, oy + 8, '#38091c', 12, 10);
        px(11, oy + 9, '#851632', 10, 8);
        px(12, oy + 11, '#ff4da6', 3, 3);
        // Bulky steel-blue collar & shoulder ring
        px(16, oy + 10, '#2c4459', 10, 8);
        px(18, oy + 11, '#5882a6', 6, 5);
        // Crimson-navy muscular torso with glowing pink chest core
        px(14, oy + 17, '#1d263b', 16, 12);
        px(18, oy + 19, '#ff4da6', 6, 5);
        // Heavy front arm with steel wrist shackle (acts as shield/slam)
        const ax = atk ? 2 : 7;
        px(ax, oy + 18, '#5c1026', 10, 14);
        px(ax + 1, oy + 19, '#8c1a38', 7, 11);
        px(ax - 1, oy + 24, '#456987', 11, 5); // massive steel shackle
        px(ax, oy + 25, '#77a2c7', 8, 2);
        // Brown legs with iron ankle cuffs
        px(16 + s, oy + 29, '#3d2219', 6, 13); px(15 + s, oy + 37, '#5882a6', 7, 3);
        px(25 - s, oy + 29, '#522e22', 6, 13); px(24 - s, oy + 37, '#5882a6', 7, 3);
      });
    };
    for (let f = 0; f < 4; f++) drawKnight(`enemy_knight_${f}`, f, false);
    drawKnight('enemy_knight_atk', 0, true);

    // 4. DISGUSTING SPORE WORM / FLYER (Turquoise segmented body + glowing magenta bulbs from reference!)
    const drawGargoyle = (key, step, atk) => {
      this._makeCanvas(key, 44, 34, 1, (px) => {
        const bob = (step % 2) * 2;
        const oy = 10 + bob;
        // Segmented turquoise-mint body
        px(6, oy + 4, '#144d43', 32, 16);
        px(8, oy + 5, '#2aa88b', 28, 14);
        px(10, oy + 6, '#52d6b0', 22, 8);
        // Segment crease lines
        px(18, oy + 6, '#1b6e5c', 2, 12);
        px(26, oy + 6, '#1b6e5c', 2, 12);
        // Glowing magenta spore bulbs on back!
        px(17, oy - 3, '#7d1045', 10, 10);
        px(18, oy - 2, '#d91e7a', 8, 8);
        px(20, oy - 1, '#ff75ba', 4, 4);
        px(29, oy + 1, '#d91e7a', 6, 6);
        px(30, oy + 2, '#ff75ba', 3, 3);
        // Maw & pink glowing eyes on left front
        px(8, oy + 9, '#240819', 5, 7);
        px(7, oy + 7, '#ff4da6', 2, 2);
        px(12, oy + 7, '#ff4da6', 2, 2);
        if (atk) px(3, oy + 10, '#ff75ba', 6, 5);
      });
    };
    for (let f = 0; f < 4; f++) drawGargoyle(`enemy_gargoyle_${f}`, f, false);
    drawGargoyle('enemy_gargoyle_atk', 0, true);

    // 5. EXECUTIONER: Giant Dark-Crimson & Steel Hulking Guard with Great Cleaver
    const drawExec = (key, step, atk) => {
      this._makeCanvas(key, 48, 48, 1, (px) => {
        const oy = 4 + (step % 2);
        const s = step === 0 ? -3 : step === 2 ? 3 : 0;
        px(18, oy, '#0a0710', 14, 12);
        px(19, oy + 1, '#2f253b', 12, 10);
        px(21, oy + 5, '#ff4da6', 3, 2); px(26, oy + 5, '#ff4da6', 3, 2);
        px(13, oy + 12, '#0a0710', 24, 18);
        px(14, oy + 13, '#4c385e', 22, 16);
        px(18, oy + 20, '#9e1c2e', 14, 10);
        const ax = atk ? 0 : 4;
        px(ax, oy + 5, '#0a0710', 13, 17);
        px(ax + 1, oy + 6, '#9eb0cc', 11, 15);
        px(ax + 1, oy + 6, '#ffffff', 3, 15);
        px(ax + 10, oy + 18, '#5c3c24', 3, 15);
        px(17 + s, oy + 30, '#0a0710', 6, 13); px(18 + s, oy + 31, '#362b42', 4, 11);
        px(27 - s, oy + 30, '#0a0710', 6, 13); px(28 - s, oy + 31, '#4c385e', 4, 11);
      });
    };
    for (let f = 0; f < 4; f++) drawExec(`enemy_executioner_${f}`, f, false);
    drawExec('enemy_executioner_atk', 0, true);
  },

  _buildBosses() {
    // BOSS 1: ABYSS WARDEN (72x84)
    const drawWarden = (key, mode, bob = 0) => {
      this._makeCanvas(key, 72, 84, 1, (px) => {
        px(22, 6 + bob, '#f2ca52', 5, 10); px(45, 6 + bob, '#f2ca52', 5, 10);
        px(27, 10 + bob, '#0a0710', 18, 16);
        px(29, 12 + bob, '#342a47', 14, 12);
        px(31, 18 + bob, '#ffd43b', 10, 3);
        px(16, 26 + bob, '#780000', 40, 44);
        px(19, 28 + bob, '#c41e2e', 34, 38);
        px(22, 26 + bob, '#0a0710', 28, 34);
        px(24, 28 + bob, '#2e2540', 24, 30);
        px(32, 34 + bob, '#f2ca52', 8, 8);
        px(15, 24 + bob, '#0a0710', 12, 13); px(16, 25 + bob, '#c9931c', 10, 11);
        px(45, 24 + bob, '#0a0710', 12, 13); px(46, 25 + bob, '#c9931c', 10, 11);
        px(25, 60 + bob, '#0a0710', 9, 20); px(27, 61 + bob, '#3d3154', 5, 18);
        px(38, 60 + bob, '#0a0710', 9, 20); px(40, 61 + bob, '#524270', 5, 18);
        if (mode === 'attack') {
          px(0, 34, '#0a0710', 34, 12); px(2, 36, '#e8590c', 30, 8); px(4, 38, '#ffd43b', 26, 4);
        } else if (mode === 'windup') {
          px(10, 2, '#0a0710', 10, 34); px(12, 4, '#e8590c', 6, 28); px(14, 6, '#ffd43b', 2, 24);
        } else {
          px(8, 16 + bob, '#0a0710', 9, 44); px(10, 18 + bob, '#e8590c', 5, 36); px(12, 20 + bob, '#ffd43b', 2, 22);
        }
      });
    };
    drawWarden('boss_warden_idle_0', 'idle', 0);
    drawWarden('boss_warden_idle_1', 'idle', 2);
    drawWarden('boss_warden_windup', 'windup', 0);
    drawWarden('boss_warden_attack', 'attack', 0);

    // BOSS 2: PLAGUE ALCHEMIST (72x84)
    const drawAlchemist = (key, mode, bob = 0) => {
      this._makeCanvas(key, 72, 84, 1, (px) => {
        px(44, 18 + bob, '#0a0710', 16, 32); px(46, 20 + bob, '#1e5c34', 12, 28); px(48, 22 + bob, '#a6e34b', 8, 22);
        px(24, 10 + bob, '#0a0710', 20, 16); px(26, 12 + bob, '#243832', 16, 12);
        px(16, 16 + bob, '#0a0710', 14, 8); px(17, 17 + bob, '#c99b38', 12, 6);
        px(24, 15 + bob, '#a6e34b', 4, 4);
        px(20, 26 + bob, '#0a0710', 30, 38); px(22, 28 + bob, '#1f3630', 26, 34);
        px(24, 64 + bob, '#0a0710', 9, 17); px(38, 64 + bob, '#0a0710', 9, 17);
        const mx = mode === 'attack' ? 2 : 6;
        const my = mode === 'windup' ? 12 : 34 + bob;
        px(mx, my, '#0a0710', 18, 18); px(mx + 2, my + 2, '#2b8a3e', 14, 14); px(mx + 4, my + 4, '#a6e34b', 10, 10);
      });
    };
    drawAlchemist('boss_alchemist_idle_0', 'idle', 0);
    drawAlchemist('boss_alchemist_idle_1', 'idle', 2);
    drawAlchemist('boss_alchemist_windup', 'windup', 0);
    drawAlchemist('boss_alchemist_attack', 'attack', 0);

    // BOSS 3: TIME KEEPER (72x84)
    const drawTimeKeeper = (key, mode, bob = 0) => {
      this._makeCanvas(key, 72, 84, 1, (px) => {
        px(20, 4 + bob, '#c9931c', 32, 32); px(23, 7 + bob, '#1d1b33', 26, 26);
        px(35, 6 + bob, '#ffe066', 2, 12); px(35, 18 + bob, '#ffe066', 10, 2);
        px(28, 12 + bob, '#0a0710', 16, 15); px(30, 14 + bob, '#2d2a54', 12, 11);
        px(31, 18 + bob, '#74c0fc', 4, 3); px(37, 18 + bob, '#74c0fc', 4, 3);
        px(21, 27 + bob, '#0a0710', 30, 36); px(23, 29 + bob, '#27234d', 26, 32);
        px(23, 38 + bob, '#f2ca52', 26, 4);
        px(26, 63 + bob, '#0a0710', 7, 18); px(39, 63 + bob, '#0a0710', 7, 18);
        if (mode === 'attack') {
          px(0, 32, '#74c0fc', 30, 6); px(42, 36, '#ffd43b', 28, 5);
        } else {
          px(8, 28 + bob, '#0a0710', 6, 32); px(10, 30 + bob, '#74c0fc', 2, 28);
          px(58, 28 + bob, '#0a0710', 6, 32); px(60, 30 + bob, '#ffd43b', 2, 28);
        }
      });
    };
    drawTimeKeeper('boss_timekeeper_idle_0', 'idle', 0);
    drawTimeKeeper('boss_timekeeper_idle_1', 'idle', 2);
    drawTimeKeeper('boss_timekeeper_windup', 'windup', 0);
    drawTimeKeeper('boss_timekeeper_attack', 'attack', 0);
  },

  // =========================================================================
  // 3 AUTHENTIC DEAD CELLS PARALLAX BACKGROUNDS (matching user's 3 screenshots!)
  // =========================================================================
  _buildParallaxBGs() {
    // BIOME 1: PRISONERS' QUARTERS (deep teal-cyan misty dungeon, iron cages, barred windows, chains)
    this._makeCanvas('bg1_b1', 320, 180, 2, (px) => {
      px(0, 0, '#0a1f2e', 320, 180);
      px(0, 40, '#103547', 320, 80);
      px(0, 110, '#174c5c', 320, 70);
      // Soft teal dungeon mist glows
      for (let gx = 40; gx < 320; gx += 120) {
        px(gx, 20, '#1d5d6e', 56, 90);
        px(gx + 10, 32, '#287a8c', 36, 66);
      }
      // Barred prison cell windows
      for (let wx = 26; wx < 320; wx += 96) {
        px(wx, 54, '#081824', 28, 44);
        px(wx + 3, 57, '#1c4d5e', 22, 38);
        for (let bx = wx + 6; bx < wx + 24; bx += 5) px(bx, 57, '#081824', 2, 38);
        px(wx + 3, 74, '#081824', 22, 2);
      }
    });
    this._makeCanvas('bg2_b1', 240, 180, 2, (px) => {
      // Hanging prison chains & iron cages
      for (let cx = 36; cx < 240; cx += 108) {
        for (let y = 0; y < 95; y += 6) {
          px(cx, y, '#0b1824', 4, 5);
          px(cx + 1, y + 1, '#2c4c63', 2, 3);
        }
        // Hanging iron cage
        px(cx - 10, 92, '#0b1824', 24, 30);
        px(cx - 8, 95, '#173647', 20, 24);
        px(cx - 3, 95, '#0b1824', 2, 24);
        px(cx + 4, 95, '#0b1824', 2, 24);
      }
    });

    // BIOME 2: SUNSET RAMPARTS (golden sun, coral-pink distant battlements & towers!)
    this._makeCanvas('bg1_b2', 320, 180, 2, (px) => {
      px(0, 0, '#ffae42', 320, 50);
      px(0, 50, '#ffd466', 320, 55);
      px(0, 105, '#ff9c66', 320, 45);
      px(0, 150, '#d96b6b', 320, 30);
      // Giant glowing sunset sun
      px(44, 34, '#fff9db', 46, 46);
      px(36, 42, '#fff9db', 62, 30);
      // Distant pastel coral-pink castle towers & crenellations
      px(110, 42, '#d4827d', 44, 138);
      px(164, 62, '#c26c6d', 52, 118);
      px(236, 20, '#b55e65', 46, 160);
      // Battlement merlons
      for (let bx = 110; bx < 154; bx += 10) px(bx, 34, '#d4827d', 6, 8);
      for (let bx = 164; bx < 216; bx += 10) px(bx, 54, '#c26c6d', 6, 8);
      // Warm arched tower windows
      px(254, 42, '#ffe082', 8, 22);
    });
    this._makeCanvas('bg2_b2', 240, 180, 2, (px) => {
      // Midground ruined stone bridge & hanging chains
      px(20, 96, '#8c4957', 34, 84);
      px(150, 74, '#7d3f50', 40, 106);
      for (let y = 0; y < 120; y += 7) {
        px(96, y, '#381e2c', 4, 5);
        px(97, y + 1, '#a66d78', 2, 3);
      }
    });

    // BIOME 3: MISTY FOREST RUINS (glowing cyan-mint vertical trees + deep purple fog + hanging cages!)
    this._makeCanvas('bg1_b3', 320, 180, 2, (px) => {
      px(0, 0, '#9ef5e8', 320, 50);
      px(0, 50, '#5ad1d6', 320, 55);
      px(0, 105, '#3b73a8', 320, 45);
      px(0, 150, '#362766', 320, 30);
      // Tall silhouetted misty forest tree trunks
      [18, 56, 98, 146, 188, 232, 278].forEach((tx, i) => {
        const w = 14 + (i % 3) * 6;
        px(tx, 0, i % 2 === 0 ? '#4d9ea8' : '#3a6e91', w, 180);
      });
    });
    this._makeCanvas('bg2_b3', 240, 180, 2, (px) => {
      // Closer dark violet trees & hanging forest chains
      [28, 128, 204].forEach((tx) => {
        px(tx, 0, '#2a2252', 18, 180);
        px(tx + 3, 0, '#3d3373', 4, 180);
      });
      for (let y = 0; y < 110; y += 6) {
        px(84, y, '#1c1638', 4, 5);
        px(85, y + 1, '#685da3', 2, 3);
      }
    });
  }
};
