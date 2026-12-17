// DEAD PRISON — Pixel-Art Props, Weapons, Bow, Summoning Altar & Fallback Sprites (v2.3)

window.DP_SPRITES = {
  generateAll(scene) {
    this._scene = scene;
    this._buildTiles();
    this._buildProps();
    this._buildItemSprites();
    this._buildHero();
    this._buildEnemies();
    this._buildBosses();
    this._buildParallaxBGs();
  },

  _makeCanvas(key, w, h, scale, drawFn) {
    if (this._scene.textures.exists(key)) this._scene.textures.remove(key);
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

  _buildTiles() {
    const palettes = {
      1: { core: '#0d1522', dark: '#060a12', brick1: '#192436', brick2: '#283952', rimHi: '#5a7899', rimMid: '#314963', rimLo: '#162436', moss: '#2d6e68' },
      2: { core: '#16111c', dark: '#0a070e', brick1: '#261e30', brick2: '#3a2e47', rimHi: '#8a6f75', rimMid: '#52414a', rimLo: '#261d24', moss: '#4a6b3e' },
      3: { core: '#120e21', dark: '#080612', brick1: '#221a38', brick2: '#342854', rimHi: '#6b6599', rimMid: '#413b66', rimLo: '#221d3b', moss: '#3b8c7e' }
    };

    [1, 2, 3].forEach((b) => {
      const p = palettes[b];
      const drawTile = (px, topRim) => {
        px(0, 0, p.core, 32, 32);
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
        if (topRim) {
          px(0, 0, p.dark, 32, 1);
          px(0, 1, p.rimMid, 32, 5);
          px(1, 1, p.rimHi, 9, 2);
          px(12, 1, p.rimHi, 8, 2);
          px(22, 1, p.rimHi, 9, 2);
          px(10, 1, p.dark, 2, 5);
          px(20, 1, p.dark, 2, 5);
          px(0, 6, p.rimLo, 32, 2);
        }
      };
      this._makeCanvas(`tile_stone_b${b}`, 32, 32, 1, (px) => drawTile(px, false));
      this._makeCanvas(`tile_top_b${b}`, 32, 32, 1, (px) => drawTile(px, true));
    });

    this._makeCanvas('tile_wood_plat', 32, 16, 1, (px) => {
      px(0, 0, '#0a0710', 32, 10);
      px(0, 1, '#54301d', 32, 8);
      px(0, 1, '#8c5330', 32, 5);
      px(0, 1, '#c9884f', 32, 2);
      px(1, 1, '#ebd08d', 12, 1);
      px(16, 1, '#ebd08d', 14, 1);
      px(10, 1, '#261209', 1, 8);
      px(22, 1, '#261209', 1, 8);
      px(2, 2, '#3a4659', 3, 7); px(3, 3, '#8da4bf', 1, 1); px(3, 6, '#8da4bf', 1, 1);
      px(27, 2, '#3a4659', 3, 7); px(28, 3, '#8da4bf', 1, 1); px(28, 6, '#8da4bf', 1, 1);
    });

    this._makeCanvas('tile_spike', 32, 32, 1, (px) => {
      [2, 12, 22].forEach((sx) => {
        px(sx + 3, 5, '#0a0710', 2, 25); px(sx + 2, 10, '#0a0710', 4, 20);
        px(sx + 1, 16, '#0a0710', 6, 14); px(sx, 22, '#0a0710', 8, 8);
        px(sx + 3, 6, '#e6f4ff', 1, 23); px(sx + 2, 11, '#a6c8e8', 1, 18);
        px(sx + 4, 11, '#4c6d94', 1, 18); px(sx + 1, 17, '#7da4cc', 1, 12);
      });
      px(0, 28, '#0a0710', 32, 4); px(1, 29, '#2d415c', 30, 2);
    });

    this._makeCanvas('tile_spike_left', 20, 32, 1, (px) => {
      px(0, 0, '#0a0710', 4, 32);
      [2, 12, 22].forEach((sy) => {
        px(3, sy + 3, '#0a0710', 16, 2); px(3, sy + 2, '#0a0710', 12, 4);
        px(3, sy + 3, '#e6f4ff', 15, 1); px(3, sy + 4, '#4c6d94', 13, 1);
      });
    });

    this._makeCanvas('tile_spike_right', 20, 32, 1, (px) => {
      px(16, 0, '#0a0710', 4, 32);
      [2, 12, 22].forEach((sy) => {
        px(1, sy + 3, '#0a0710', 16, 2); px(5, sy + 2, '#0a0710', 12, 4);
        px(2, sy + 3, '#e6f4ff', 15, 1); px(4, sy + 4, '#4c6d94', 13, 1);
      });
    });
  },

  // Dedicated high-detail pixel-art textures for ALL Weapons, Bow, Shields, Skills & Items!
  _buildItemSprites() {
    // 1. Rusty Sword (28x28)
    this._makeCanvas('item_rusty_sword', 28, 28, 1, (px) => {
      for (let i = 0; i < 15; i++) {
        px(22 - i, 4 + i, '#0a0710', 4, 4);
        px(23 - i, 5 + i, '#9aa8bd', 2, 2);
        px(23 - i, 5 + i, '#e6eef7', 1, 1);
      }
      px(7, 17, '#0a0710', 7, 3); px(8, 18, '#c9931c', 5, 1);
      px(5, 20, '#0a0710', 4, 4); px(6, 21, '#6e3d20', 2, 2);
    });

    // 2. Twin Assassin Daggers (28x28)
    this._makeCanvas('item_twin_daggers', 28, 28, 1, (px) => {
      for (let i = 0; i < 10; i++) {
        px(16 - i, 4 + i, '#0a0710', 3, 3); px(17 - i, 5 + i, '#d8e8f5', 1, 1);
        px(22 - i, 10 + i, '#0a0710', 3, 3); px(23 - i, 11 + i, '#e3495b', 1, 1);
      }
      px(5, 14, '#c9931c', 3, 3); px(11, 20, '#c9931c', 3, 3);
    });

    // 3. Heavy Broadsword (30x30)
    this._makeCanvas('item_heavy_broadsword', 30, 30, 1, (px) => {
      for (let i = 0; i < 16; i++) {
        px(23 - i, 3 + i, '#0a0710', 6, 6);
        px(24 - i, 4 + i, '#7d8da6', 4, 4);
        px(24 - i, 4 + i, '#e6f0fa', 2, 2);
      }
      px(6, 18, '#0a0710', 9, 4); px(7, 19, '#d9a441', 7, 2);
      px(4, 22, '#0a0710', 5, 5); px(5, 23, '#781422', 3, 3);
    });

    // 4. Iron Shield (26x28)
    this._makeCanvas('item_iron_shield', 26, 28, 1, (px) => {
      px(4, 3, '#0a0710', 18, 18); px(6, 21, '#0a0710', 14, 4); px(9, 25, '#0a0710', 8, 2);
      px(6, 5, '#46546b', 14, 15); px(8, 20, '#46546b', 10, 4);
      px(7, 6, '#7a8da8', 5, 13);
      px(12, 6, '#d9a441', 2, 16); px(7, 11, '#d9a441', 12, 2);
    });

    // 5. Spiked Shield (26x28)
    this._makeCanvas('item_spiked_shield', 26, 28, 1, (px) => {
      px(4, 3, '#0a0710', 18, 19); px(6, 22, '#0a0710', 14, 4);
      px(6, 5, '#592330', 14, 16); px(8, 21, '#592330', 10, 4);
      px(7, 6, '#96384c', 6, 13);
      // Steel spikes around rim
      px(11, 10, '#e6eef7', 4, 4); px(12, 11, '#ffffff', 2, 2);
      px(2, 9, '#e6eef7', 3, 2); px(21, 9, '#e6eef7', 3, 2);
      px(2, 16, '#e6eef7', 3, 2); px(21, 16, '#e6eef7', 3, 2);
    });

    // 6. Hunting Bow (28x32) — used BOTH for loot drop AND held by Hero when shooting!
    this._makeCanvas('item_hunting_bow', 28, 32, 1, (px) => {
      // Curved wooden bow limbs
      px(11, 2, '#0a0710', 6, 4); px(12, 3, '#a66230', 4, 2);
      px(15, 5, '#0a0710', 5, 5); px(16, 6, '#c47b43', 3, 3);
      px(18, 9, '#0a0710', 5, 14); px(19, 10, '#a66230', 3, 12);
      px(19, 14, '#e0b060', 3, 4); // grip wrap
      px(15, 22, '#0a0710', 5, 5); px(16, 23, '#c47b43', 3, 3);
      px(11, 26, '#0a0710', 6, 4); px(12, 27, '#a66230', 4, 2);
      // Taut bowstring
      px(12, 5, '#e8eef7', 1, 22);
      // Nocked arrow
      px(8, 15, '#0a0710', 18, 3);
      px(9, 16, '#b87a48', 13, 1);
      px(22, 14, '#e6f4ff', 4, 5);
      px(8, 14, '#d63649', 3, 5);
    });

    // 7. Dark Souls Summoning Altar (44x56, fallback if Obelisk PNG unavailable)
    this._makeCanvas('summon_altar', 44, 56, 1, (px) => {
      // Cracked obsidian steps
      px(2, 46, '#0a0710', 40, 10); px(4, 48, '#2b2433', 36, 7); px(5, 48, '#544663', 34, 2);
      // Tall monolith obelisk
      px(11, 10, '#0a0710', 22, 37);
      px(14, 4, '#0a0710', 16, 8);
      px(13, 12, '#1e1826', 18, 34);
      px(15, 6, '#362c42', 14, 38);
      px(16, 8, '#524463', 5, 34);
      // Crimson glowing Dark Souls summon sigil
      px(20, 14, '#ff2e4c', 4, 18);
      px(16, 20, '#ff2e4c', 12, 3);
      px(21, 16, '#ffccd5', 2, 14);
      // Floating ember crown
      px(18, 0, '#ff6b6b', 8, 3);
    });
  },

  _buildProps() {
    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_${f}`, 24, 24, 1, (px) => {
        const s = f === 1 ? -1 : f === 2 ? 1 : 0;
        px(4, 21, '#0a0710', 16, 3); px(5, 22, '#d9cab0', 14, 1);
        px(6, 15, '#0a0710', 5, 8); px(7, 16, '#efe3ce', 3, 6);
        px(8 + s, 11, '#f59f00', 2, 4); px(13, 11, '#0a0710', 6, 12);
        px(14, 12, '#f5ebd8', 4, 10); px(15 + s, 5, '#e8590c', 3, 6); px(15 + s, 6, '#ffd43b', 2, 5);
      });
    }

    for (let f = 0; f < 3; f++) {
      this._makeCanvas(`torch_blue_${f}`, 28, 32, 1, (px) => {
        const s = f === 1 ? -1 : f === 2 ? 1 : 0;
        px(9, 28, '#0a0710', 10, 4); px(12, 18, '#0a0710', 4, 11);
        px(6, 14, '#0a0710', 16, 6); px(7, 15, '#323f52', 14, 4);
        px(10 + s, 4, '#12b886', 8, 10); px(11 + s, 2, '#38d9a9', 6, 12); px(12 + s, 6, '#c3fae8', 4, 8);
      });
    }

    this._makeCanvas('prop_barrel', 26, 30, 1, (px) => {
      px(4, 2, '#0a0710', 18, 28); px(5, 3, '#694025', 16, 26);
      px(6, 4, '#996038', 8, 24); px(4, 8, '#363d4d', 18, 3); px(4, 21, '#363d4d', 18, 3);
    });

    this._makeCanvas('prop_crate', 30, 30, 1, (px) => {
      px(1, 1, '#0a0710', 28, 29); px(2, 2, '#633a1e', 26, 27);
      px(5, 5, '#965d35', 20, 21); px(5, 11, '#4a2914', 20, 1); px(5, 18, '#4a2914', 20, 1);
      px(2, 2, '#3d4554', 5, 5); px(23, 2, '#3d4554', 5, 5);
    });

    this._makeCanvas('prop_statue', 40, 64, 1, (px) => {
      px(4, 52, '#222b3b', 32, 12); px(6, 50, '#36455e', 28, 4);
      px(10, 22, '#2b364a', 20, 28); px(12, 23, '#445570', 16, 26);
      px(14, 8, '#3a4961', 12, 13); px(18, 24, '#18202e', 4, 27); px(19, 25, '#8ca4c7', 2, 25);
    });

    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`prop_banner_${f}`, 32, 64, 1, (px) => {
        px(2, 2, '#2b2429', 28, 4); px(4, 6, '#59121e', 24, 48);
        px(6, 6, '#871c2d', 20, 44); px(14, 16, '#e0b860', 4, 20);
        px(4 + f, 54, '#59121e', 10, 8); px(18 + f, 54, '#59121e', 10, 8);
      });
    }

    this._makeCanvas('chest_closed', 32, 26, 1, (px) => {
      px(2, 4, '#0a0710', 28, 22); px(4, 2, '#0a0710', 24, 4);
      px(5, 3, '#a66438', 22, 3); px(3, 6, '#6e3d20', 26, 19);
      px(5, 3, '#3c4557', 4, 22); px(23, 3, '#3c4557', 4, 22);
      px(13, 11, '#0a0710', 6, 7); px(14, 12, '#ffe066', 4, 3);
    });

    this._makeCanvas('chest_open', 32, 26, 1, (px) => {
      px(2, 2, '#0a0710', 28, 24); px(4, 3, '#381e10', 24, 9);
      px(3, 12, '#6e3d20', 26, 13); px(7, 9, '#ffe066', 18, 4);
    });

    this._makeCanvas('altar', 38, 46, 1, (px) => {
      px(3, 36, '#0a0710', 32, 10); px(5, 38, '#3d394d', 28, 7);
      px(10, 16, '#0a0710', 18, 21); px(12, 18, '#2b2838', 14, 18);
      px(15, 3, '#0a0710', 8, 12); px(16, 4, '#d92662', 6, 10);
      px(15, 23, '#ff4da6', 8, 2); px(17, 27, '#ff4da6', 4, 4);
    });

    this._makeCanvas('merchant', 32, 40, 1, (px) => {
      px(19, 14, '#0a0710', 9, 14); px(20, 15, '#5c3820', 7, 12);
      px(8, 5, '#0a0710', 14, 12); px(10, 6, '#274a3b', 10, 10);
      px(13, 12, '#ffd43b', 2, 2); px(17, 12, '#ffd43b', 2, 2);
      px(7, 16, '#0a0710', 16, 19); px(9, 17, '#335c4a', 12, 16);
      px(10, 34, '#0a0710', 5, 6); px(16, 34, '#0a0710', 5, 6);
    });

    this._makeCanvas('boss_gate', 32, 128, 1, (px) => {
      px(2, 0, '#0a0710', 28, 128);
      for (let x = 5; x <= 23; x += 6) {
        px(x, 2, '#343b4a', 4, 124); px(x, 2, '#697791', 1, 124);
      }
      for (let y = 12; y < 124; y += 22) {
        px(4, y, '#212630', 24, 4); px(4, y, '#525d73', 24, 1);
      }
      px(10, 56, '#781422', 12, 14); px(12, 58, '#e03146', 8, 10);
    });

    for (let f = 0; f < 2; f++) {
      this._makeCanvas(`portal_${f}`, 40, 56, 1, (px) => {
        px(4, 4, '#0a0710', 32, 52); px(6, 6, '#394357', 28, 50);
        px(10, 10, '#10293d', 20, 44); px(12, 12, '#1d698a', 16, 40);
        px(14 + f, 16, '#38d9a9', 12 - f * 2, 32);
      });
    }

    this._makeCanvas('arrow', 22, 6, 1, (px) => {
      px(0, 2, '#0a0710', 22, 3); px(2, 3, '#a66b3c', 15, 1);
      px(16, 1, '#e6f4ff', 5, 4); px(1, 1, '#e03146', 4, 4);
    });

    this._makeCanvas('toxic_orb', 16, 16, 1, (px) => {
      px(3, 2, '#0a0710', 10, 12); px(2, 3, '#0a0710', 12, 10);
      px(4, 3, '#2b8a3e', 8, 10); px(5, 5, '#a6e34b', 6, 6);
    });

    this._makeCanvas('shuriken', 16, 16, 1, (px) => {
      px(6, 1, '#0a0710', 4, 14); px(1, 6, '#0a0710', 14, 4);
      px(7, 2, '#e6f4ff', 2, 12); px(2, 7, '#e6f4ff', 12, 2); px(6, 6, '#ffd43b', 4, 4);
    });

    this._makeCanvas('grenade', 14, 14, 1, (px) => {
      px(3, 4, '#0a0710', 8, 9); px(4, 5, '#b81d46', 6, 7);
      px(5, 2, '#595366', 4, 3); px(8, 0, '#ffd43b', 3, 2);
    });

    this._makeCanvas('trap_open', 26, 10, 1, (px) => {
      px(1, 6, '#0a0710', 24, 4); px(2, 7, '#5c6478', 22, 2);
      [3, 9, 15, 21].forEach((tx) => { px(tx, 1, '#0a0710', 3, 6); px(tx + 1, 2, '#d8e3f2', 1, 5); });
    });

    this._makeCanvas('coin', 12, 12, 1, (px) => {
      px(3, 1, '#0a0710', 6, 10); px(1, 3, '#0a0710', 10, 6);
      px(3, 2, '#c78c18', 6, 8); px(4, 3, '#ffe066', 4, 5);
    });

    this._makeCanvas('cell', 12, 12, 1, (px) => {
      px(3, 1, '#0a0710', 6, 10); px(1, 3, '#0a0710', 10, 6);
      px(3, 2, '#1c8ca6', 6, 8); px(4, 3, '#66e0ff', 4, 5);
    });

    this._makeCanvas('pixel_dot', 4, 4, 1, (px) => px(0, 0, '#ffffff', 4, 4));
    this._makeCanvas('stun_star', 10, 10, 1, (px) => {
      px(4, 0, '#fff3b0', 2, 10); px(0, 4, '#fff3b0', 10, 2); px(3, 3, '#ffd43b', 4, 4);
    });
    this._makeCanvas('telegraph_bang', 12, 22, 1, (px) => {
      px(3, 1, '#0a0710', 6, 14); px(3, 16, '#0a0710', 6, 5);
      px(4, 2, '#f5b800', 4, 12); px(4, 17, '#f5b800', 4, 3);
    });
    this._makeCanvas('parry_fx', 20, 32, 1, (px) => {
      px(6, 2, '#38d9a9', 8, 28); px(3, 5, '#66e0ff', 14, 22); px(8, 5, '#ffffff', 4, 22);
    });
  },

  _buildHero() {
    // Unified 84x52 fallback hero frames (overwritten by Hooded Hero in assets.js)
    const keys = [
      'hero_idle_0', 'hero_idle_1', 'hero_idle_2', 'hero_idle_3',
      'hero_run_0', 'hero_run_1', 'hero_run_2', 'hero_run_3', 'hero_run_4', 'hero_run_5',
      'hero_jump_0', 'hero_jump_1', 'hero_fall_0', 'hero_fall_1', 'hero_land',
      'hero_roll_0', 'hero_roll_1', 'hero_roll_2', 'hero_roll_3',
      'hero_attack1_0', 'hero_attack1_1', 'hero_attack2_0', 'hero_attack2_1',
      'hero_attack3_0', 'hero_attack3_1', 'hero_parry', 'hero_heal_0', 'hero_heal_1', 'hero_hurt'
    ];
    keys.forEach((k) => {
      this._makeCanvas(k, 84, 52, 1, (px) => {
        px(35, 12, '#1d2d44', 14, 38);
        px(37, 14, '#3e5c76', 10, 14);
        px(39, 18, '#ffd43b', 4, 2);
      });
    });
  },

  _buildEnemies() {
    const types = ['zombie', 'archer', 'knight', 'gargoyle', 'executioner', 'goblin', 'rat', 'barbarian', 'paladin'];
    types.forEach((t) => {
      for (let f = 0; f < 4; f++) {
        this._makeCanvas(`enemy_${t}_${f}`, 46, 46, 1, (px) => {
          px(14, 10, '#2a2233', 18, 34);
          px(17, 14, '#e04352', 4, 3);
        });
      }
      this._makeCanvas(`enemy_${t}_atk`, 46, 46, 1, (px) => {
        px(10, 10, '#4a2233', 24, 34);
      });
    });
  },

  _buildBosses() {
    // Terrifying Dark Souls 2D Boss Fallbacks (112x96 — overwritten by Old_Guardian, Old_Golem & NightBorne in assets.js)
    ['boss_warden', 'boss_alchemist', 'boss_timekeeper'].forEach((b) => {
      ['idle_0', 'idle_1', 'windup', 'attack'].forEach((s) => {
        this._makeCanvas(`${b}_${s}`, 112, 96, 1, (px) => {
          px(34, 14, '#0a0710', 44, 80);
          px(38, 18, '#2b1826', 36, 72);
          px(48, 28, '#ff2e4c', 16, 4);
        });
      });
    });
  },

  _buildParallaxBGs() {
    [1, 2, 3].forEach((b) => {
      this._makeCanvas(`bg1_b${b}`, 320, 180, 2, (px) => {
        px(0, 0, b === 1 ? '#0a1f2e' : b === 2 ? '#24182b' : '#18142b', 320, 180);
      });
      this._makeCanvas(`bg2_b${b}`, 240, 180, 2, () => {});
    });
  }
};
