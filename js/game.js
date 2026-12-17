// DEAD PRISON — Core Phaser 3.80+ Engine (v2.3)
// - Zero-Allocation Pooled Particle Engine (single Graphics pass -> 60 FPS on mobile!)
// - Dedicated Boss Chamber with Summoning Altar ([E] locks iron gate & summons Dark Souls 2D Boss!)
// - Real Pixel-Art Loot & Held Hunting Bow Sprite
// - Consistent Hero Size on Attack (84x52 canvas)

window.DP_PENDING_START = { started: false, hardcore: false };

function dpReportError(tag, err) {
  const msg = `[${tag}] ${err && err.message ? err.message : String(err)}`;
  console.error(msg, err);
  const el = document.getElementById('error-banner');
  if (el) {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

window.addEventListener('error', (e) => {
  dpReportError('JS', e.error || e.message);
});

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.biomeIndex = (data && data.biomeIndex) || 1;
    this.carryState = (data && data.carryState) || null;
    this.hardcore = !!(data && data.hardcore);
    this.autoStart = !!(data && data.autoStart);
  }

  preload() {
    if (window.DP_ASSETS && !window.DP_ASSETS._preloaded) {
      window.DP_ASSETS._preloaded = true;
      window.DP_ASSETS.preload(this);
    }
  }

  create() {
    try {
      this._createSafe();
    } catch (err) {
      dpReportError('CREATE', err);
    }
  }

  _createSafe() {
    window.DP_SCENE = this;
    this.isPaused = false;
    this.gameStarted = this.autoStart || !!this.carryState || window.DP_PENDING_START.started;
    if (window.DP_PENDING_START.started) {
      this.hardcore = window.DP_PENDING_START.hardcore;
      window.DP_PENDING_START.started = false;
    }
    this.bossFightActive = false;
    this.bossDefeated = false;
    this.bossEntity = null;
    this.hitstopTimer = 0;
    this.elapsedSec = (this.carryState && this.carryState.elapsedSec) || 0;

    this.input.addPointer(3);
    if (this.input.mouse) this.input.mouse.disableContextMenu();

    if (!this.textures.exists('hero_idle_0')) {
      window.DP_SPRITES.generateAll(this);
    }
    if (window.DP_ASSETS && !window.DP_ASSETS._applied) {
      window.DP_ASSETS.applyToTextures(this);
      window.DP_ASSETS._applied = true;
    }

    this.level = window.DP_LEVEL_GEN.generate(this.biomeIndex);
    const bInfo = this.level.biomeInfo;
    this.cameras.main.setBackgroundColor(bInfo.bgHex);
    this.physics.world.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
    this.physics.world.gravity.y = window.DP_DATA.PHYSICS.GRAVITY;

    const camW = Math.max(320, this.scale.width);
    const camH = Math.max(240, this.scale.height);
    this.bg1 = this.add.tileSprite(camW / 2, camH / 2, camW, camH, `bg1_b${this.biomeIndex}`)
      .setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(0);
    this.bg2 = this.add.tileSprite(camW / 2, camH / 2, camW, camH, `bg2_b${this.biomeIndex}`)
      .setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(1);

    const calcZoom = (w) => Math.max(1.35, Math.min(1.9, w / 520));
    this.cameras.main.setZoom(calcZoom(camW));
    this.cameras.main.roundPixels = true;

    this.scale.on('resize', (gameSize) => {
      if (this.bg1 && this.bg2) {
        this.bg1.setPosition(gameSize.width / 2, gameSize.height / 2);
        this.bg1.setSize(gameSize.width, gameSize.height);
        this.bg2.setPosition(gameSize.width / 2, gameSize.height / 2);
        this.bg2.setSize(gameSize.width, gameSize.height);
      }
      if (this.cameras && this.cameras.main) {
        this.cameras.main.setZoom(calcZoom(gameSize.width));
      }
    });

    // Zero-Allocation Pooled Particle System (1 single Graphics draw call per frame!)
    this.fxGraphics = this.add.graphics().setDepth(21);
    this.fxPool = [];
    for (let i = 0; i < 90; i++) {
      this.fxPool.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 3, color: 0xffffff, grav: 0 });
    }
    this.fxCursor = 0;

    const solidBg = this.add.graphics().setDepth(4);
    solidBg.fillStyle(bInfo.fillColor, 1);
    this.level.solidFills.forEach((f) => solidBg.fillRect(f.x, f.y, f.w, f.h));

    this.solidGroup = this.physics.add.staticGroup();
    const stoneKey = `tile_stone_b${this.biomeIndex}`;
    const topKey = `tile_top_b${this.biomeIndex}`;
    this.level.solidEdges.forEach((s) => {
      this.solidGroup.create(s.x, s.y, s.topRim ? topKey : stoneKey).setDepth(4);
    });

    this.platformGroup = this.physics.add.staticGroup();
    this.level.platforms.forEach((p) => {
      const plat = this.platformGroup.create(p.x, p.y, 'tile_wood_plat').setDepth(4);
      plat.body.checkCollision.down = false;
      plat.body.checkCollision.left = false;
      plat.body.checkCollision.right = false;
    });

    this.bannerSprites = [];
    this.level.props.forEach((pr) => {
      if (pr.type === 'banner') {
        const b = this.add.image(pr.x, pr.y, 'prop_banner_0').setOrigin(0.5, 0).setDepth(3);
        this.bannerSprites.push({ sp: b, phase: Math.random() * 5 });
      } else if (pr.type === 'statue') {
        this.add.image(pr.x, pr.y, 'prop_statue').setOrigin(0.5, 1).setDepth(3);
      } else {
        this.add.image(pr.x, pr.y, `prop_${pr.type}`).setOrigin(0.5, 1).setDepth(5);
      }
    });

    this.spikeGroup = this.physics.add.staticGroup();
    this.level.spikes.forEach((sp) => {
      if (sp.orient === 'wall_left' || sp.orient === 'wall_right') {
        const key = sp.orient === 'wall_left' ? 'tile_spike_left' : 'tile_spike_right';
        const spike = this.spikeGroup.create(sp.x, sp.y, key).setDepth(5);
        spike.body.setSize(14, 28);
      } else {
        const spike = this.spikeGroup.create(sp.x, sp.y, 'tile_spike').setDepth(5);
        spike.body.setSize(26, 18);
        spike.body.setOffset(3, 14);
      }
    });

    this.torchSprites = [];
    this.level.torches.forEach((t) => {
      const isBlue = !!t.blue;
      const glow = this.add.circle(t.x, t.y - 16, isBlue ? 48 : 32, isBlue ? 0x3bc9db : 0xf59f00, isBlue ? 0.16 : 0.14).setDepth(2);
      const sp = this.add.image(t.x, t.y, isBlue ? 'torch_blue_0' : 'torch_0').setOrigin(0.5, 1).setDepth(5);
      this.torchSprites.push({ sp, glow, isBlue, phase: Math.random() * 10 });
    });

    // ---- INTERACTABLES (Chests, Merchant, Mutation Altar, BOSS SUMMONING ALTAR, Portal) ----
    this.interactables = [];
    this.level.chests.forEach((c) => {
      const sp = this.add.image(c.x, c.y, 'chest_closed').setOrigin(0.5, 1).setDepth(6);
      this.interactables.push({ type: 'chest', x: c.x, y: c.y - 12, sprite: sp, opened: false, tier: c.tier });
    });

    const merchSp = this.add.image(this.level.merchant.x, this.level.merchant.y, 'merchant').setOrigin(0.5, 1).setDepth(6);
    this.interactables.push({ type: 'merchant', x: this.level.merchant.x, y: this.level.merchant.y - 18, sprite: merchSp, used: false });

    const altarSp = this.add.image(this.level.altar.x, this.level.altar.y, 'altar').setOrigin(0.5, 1).setDepth(6);
    this.interactables.push({ type: 'altar', x: this.level.altar.x, y: this.level.altar.y - 20, sprite: altarSp, used: false });

    // Dedicated Boss Summoning Altar inside Boss Chamber!
    if (this.level.bossAltar) {
      const ba = this.level.bossAltar;
      this.bossAltarGlow = this.add.circle(ba.x, ba.y - 32, 42, 0xd92638, 0.22).setDepth(5);
      const summonSp = this.add.image(ba.x, ba.y, 'summon_altar').setOrigin(0.5, 1).setDepth(6);
      this.interactables.push({ type: 'boss_altar', x: ba.x, y: ba.y - 24, sprite: summonSp, used: false });
    }

    // Iron Boss Gate (open until player interacts with Boss Summoning Altar!)
    this.bossGate = this.physics.add.staticImage(this.level.bossGateX, this.level.bossGateY, 'boss_gate').setDepth(9);
    this.bossGate.setVisible(false);
    this.bossGate.body.enable = false;

    this.portalSprite = this.add.image(this.level.portalPos.x, this.level.portalPos.y, 'portal_0').setOrigin(0.5, 1).setDepth(7).setVisible(false);
    this.interactables.push({ type: 'portal', x: this.level.portalPos.x, y: this.level.portalPos.y - 24, sprite: this.portalSprite, active: false });

    // ---- PLAYER SETUP (84x52 uniform canvas -> body stays centered & NEVER shrinks on attack!) ----
    this._initPlayerState();
    this.player = this.physics.add.sprite(this.level.spawn.x, this.level.spawn.y, 'hero_idle_0').setDepth(15);
    this.player.body.setSize(18, 38);
    this.player.body.setOffset(33, 14);
    this.player.setCollideWorldBounds(true);

    // Held Pixel-Art Bow Sprite (flashes in hero's hands when firing arrows!)
    this.heldBowSprite = this.add.image(this.player.x, this.player.y, 'item_hunting_bow').setDepth(16).setVisible(false);
    this.bowShowTimer = 0;

    this.parryFx = this.add.image(this.player.x, this.player.y, 'parry_fx').setDepth(16).setVisible(false);

    // ---- ENEMIES (Boss is NOT spawned yet — waits for Summoning Altar!) ----
    this.enemyEntities = [];
    this.enemySpriteGroup = this.physics.add.group();
    this.level.enemies.forEach((e) => {
      const ent = new window.EnemyEntity(this, e.x, e.y, e.type, this.biomeIndex);
      this.enemyEntities.push(ent);
      this.enemySpriteGroup.add(ent.sprite);
      if (ent.cfg.flying) ent.sprite.body.setAllowGravity(false);
    });

    this.playerProjectiles = this.physics.add.group();
    this.enemyProjectiles = this.physics.add.group();
    this.enemyStrikes = this.physics.add.group();
    this.trapsGroup = this.physics.add.group();
    this.dropsGroup = this.physics.add.group();

    this.physics.add.collider(this.player, this.solidGroup);
    this.platformCollider = this.physics.add.collider(this.player, this.platformGroup, null, () => this.dropThroughTimer <= 0, this);
    this.physics.add.collider(this.player, this.bossGate);
    this.physics.add.collider(this.enemySpriteGroup, this.solidGroup);
    this.physics.add.collider(this.enemySpriteGroup, this.platformGroup);
    this.physics.add.collider(this.enemySpriteGroup, this.bossGate);
    this.physics.add.collider(this.dropsGroup, this.solidGroup);
    this.physics.add.collider(this.dropsGroup, this.platformGroup);
    this.physics.add.collider(this.trapsGroup, this.solidGroup);
    this.physics.add.collider(this.trapsGroup, this.platformGroup);

    this.physics.add.overlap(this.player, this.spikeGroup, () => this.damagePlayer(14, this.player.x), null, this);
    this.physics.add.overlap(this.player, this.enemyStrikes, (pl, strike) => this._onPlayerHitByStrike(strike), null, this);
    this.physics.add.overlap(this.player, this.enemyProjectiles, (pl, proj) => this._onPlayerHitByProjectile(proj), null, this);
    this.physics.add.overlap(this.playerProjectiles, this.enemySpriteGroup, (proj, enemySp) => this._onPlayerProjHitEnemy(proj, enemySp), null, this);
    this.physics.add.collider(this.playerProjectiles, this.solidGroup, (proj) => proj.destroy());
    this.physics.add.collider(this.enemyProjectiles, this.solidGroup, (proj) => proj.destroy());
    this.physics.add.overlap(this.trapsGroup, this.enemySpriteGroup, (trap, enemySp) => this._onTrapHitEnemy(trap, enemySp), null, this);
    this.physics.add.overlap(this.player, this.dropsGroup, (pl, drop) => this._collectDrop(drop), null, this);

    this.cameras.main.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      aLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
      aRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      aUp: Phaser.Input.Keyboard.KeyCodes.UP,
      aDown: Phaser.Input.Keyboard.KeyCodes.DOWN,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      attack: Phaser.Input.Keyboard.KeyCodes.J,
      attackAlt: Phaser.Input.Keyboard.KeyCodes.Z,
      roll: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      rollAlt: Phaser.Input.Keyboard.KeyCodes.K,
      offhand: Phaser.Input.Keyboard.KeyCodes.L,
      offhandAlt: Phaser.Input.Keyboard.KeyCodes.X,
      skill1: Phaser.Input.Keyboard.KeyCodes.Q,
      skill2: Phaser.Input.Keyboard.KeyCodes.R,
      flask: Phaser.Input.Keyboard.KeyCodes.H,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      pause: Phaser.Input.Keyboard.KeyCodes.ESC,
      mute: Phaser.Input.Keyboard.KeyCodes.M
    });

    this.input.on('pointerdown', (pointer) => {
      if (!this.gameStarted || this.isPaused) return;
      if (pointer.event && pointer.event.target && pointer.event.target.tagName !== 'CANVAS') return;
      if (pointer.rightButtonDown()) this._tryRoll();
      else if (pointer.leftButtonDown() && pointer.pointerType === 'mouse') this._tryAttack();
    });

    this.sceneReady = true;

    if (!this.gameStarted) {
      this.physics.pause();
    } else {
      this.physics.resume();
      window.DP_AUDIO.playMusic(`explore_${this.biomeIndex}`);
      this.spawnFloatingText(this.player.x, this.player.y - 46, `БИОМ ${this.biomeIndex}: ${bInfo.name}`, '#f5d061');
    }

    this._revealFogAroundPlayer();
    window.DP_UI.drawMinimap(this.level, this.player.x, this.player.y, true);
    window.DP_UI.showBossBar(false);
    this._syncHUD();
  }

  _initPlayerState() {
    const c = this.carryState;
    this.pState = {
      maxHp: c ? c.maxHp : 100,
      hp: c ? c.hp : 100,
      rallyHp: c ? c.hp : 100,
      rallyTimer: 0,
      flasks: c ? c.flasks : window.DP_DATA.PHYSICS.FLASK_MAX,
      maxFlasks: window.DP_DATA.PHYSICS.FLASK_MAX,
      gold: c ? c.gold : 0,
      cells: c ? c.cells : 0,
      kills: c ? c.kills : 0,
      parries: c ? c.parries : 0,
      melee: c ? c.melee : window.DP_DATA.MELEE_WEAPONS.rusty_sword,
      offhand: c ? c.offhand : window.DP_DATA.OFFHAND_WEAPONS.iron_shield,
      mutations: c ? [...c.mutations] : [],
      bowAmmo: 8
    };

    this.facing = 1;
    this.jumpsLeft = 2;
    this.wasOnFloor = true;
    this.landAnimTimer = 0;
    this.hurtAnimTimer = 0;
    this.dropThroughTimer = 0;

    this.rollTimer = 0;
    this.rollCooldown = 0;
    this.invulnTimer = 0;

    this.comboStep = 0;
    this.comboResetTimer = 0;
    this.attackTimer = 0;
    this.attackDuration = 220;
    this.attackCooldown = 0;

    this.parryTimer = 0;
    this.parryCooldown = 0;
    this.skill1Cooldown = 0;
    this.skill2Cooldown = 0;
    this.flaskDrinkTimer = 0;
    this.berserkTimer = 0;

    this.heroAnimTimer = 0;
    this.heroAnimFrame = 0;
    this.activeInteractable = null;
  }

  hasMutation(id) {
    return this.pState.mutations.some((m) => m.id === id);
  }

  startGame(hardcore = false) {
    if (!this.sceneReady) {
      window.DP_PENDING_START = { started: true, hardcore };
      return;
    }
    this.hardcore = hardcore;
    this.gameStarted = true;
    this.isPaused = false;
    if (this.physics && this.physics.world) this.physics.resume();
    window.DP_AUDIO.playMusic(`explore_${this.biomeIndex}`);
    if (this.player && this.level) {
      this.spawnFloatingText(this.player.x, this.player.y - 46, `БИОМ ${this.biomeIndex}: ${this.level.biomeInfo.name}`, '#f5d061');
    }
  }

  update(time, delta) {
    if (!this.sceneReady || !this.gameStarted || this.isPaused) return;
    try {
      this._updateSafe(time, delta);
    } catch (err) {
      dpReportError('UPDATE', err);
      this.isPaused = true;
    }
  }

  _updateSafe(time, delta) {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= delta;
      if (this.hitstopTimer <= 0) this.physics.resume();
      return;
    }

    const dt = Math.min(0.05, delta / 1000);
    const dtMs = dt * 1000;
    this.elapsedSec += dt;

    if (Phaser.Input.Keyboard.JustDown(this.keys.pause)) {
      window.DP_UI.togglePauseModal(true);
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.mute)) {
      window.DP_AUDIO.toggleMute();
    }

    const camX = this.cameras.main.scrollX;
    const camY = this.cameras.main.scrollY;
    this.bg1.tilePositionX = camX * 0.15;
    this.bg1.tilePositionY = camY * 0.08;
    this.bg2.tilePositionX = camX * 0.40;
    this.bg2.tilePositionY = camY * 0.22;

    // Update torches & banners only every ~80ms (faster on mobile)
    const torchFrame = Math.floor((time * 0.008) % 3);
    for (let i = 0; i < this.torchSprites.length; i++) {
      const t = this.torchSprites[i];
      const f = (torchFrame + Math.floor(t.phase)) % 3;
      t.sp.setTexture(t.isBlue ? `torch_blue_${f}` : `torch_${f}`);
    }
    if (this.portalSprite.visible) {
      this.portalSprite.setTexture(`portal_${Math.floor((time * 0.005) % 2)}`);
    }

    if (this.dropThroughTimer > 0) this.dropThroughTimer -= dtMs;
    if (this.rollCooldown > 0) this.rollCooldown -= dtMs;
    if (this.invulnTimer > 0) this.invulnTimer -= dtMs;
    if (this.landAnimTimer > 0) this.landAnimTimer -= dtMs;
    if (this.hurtAnimTimer > 0) this.hurtAnimTimer -= dtMs;
    if (this.attackTimer > 0) this.attackTimer -= dtMs;
    if (this.attackCooldown > 0) this.attackCooldown -= dtMs;
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dtMs;
      if (this.comboResetTimer <= 0) this.comboStep = 0;
    }
    if (this.parryTimer > 0) {
      this.parryTimer -= dtMs;
      this.parryFx.setVisible(true).setPosition(this.player.x + this.facing * 20, this.player.y);
      if (this.parryTimer <= 0) this.parryFx.setVisible(false);
    }
    if (this.bowShowTimer > 0) {
      this.bowShowTimer -= dtMs;
      this.heldBowSprite.setVisible(true)
        .setFlipX(this.facing < 0)
        .setPosition(this.player.x + this.facing * 14, this.player.y + 2);
      if (this.bowShowTimer <= 0) this.heldBowSprite.setVisible(false);
    }
    if (this.parryCooldown > 0) this.parryCooldown -= dtMs;
    if (this.skill1Cooldown > 0) this.skill1Cooldown -= dtMs;
    if (this.skill2Cooldown > 0) this.skill2Cooldown -= dtMs;
    if (this.berserkTimer > 0) this.berserkTimer -= dtMs;

    if (this.pState.rallyHp > this.pState.hp) {
      if (this.pState.rallyTimer > 0) {
        this.pState.rallyTimer -= dtMs;
      } else {
        this.pState.rallyHp = Math.max(this.pState.hp, this.pState.rallyHp - dt * 26);
      }
    }

    if (this.flaskDrinkTimer > 0) {
      this.flaskDrinkTimer -= dtMs;
      if (this.flaskDrinkTimer <= 0) {
        const healAmt = Math.round(this.pState.maxHp * window.DP_DATA.PHYSICS.FLASK_HEAL_PCT);
        this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + healAmt);
        this.pState.rallyHp = Math.max(this.pState.rallyHp, this.pState.hp);
        this.pState.flasks--;
        window.DP_AUDIO.playSFX('heal');
        this.spawnFloatingText(this.player.x, this.player.y - 36, `+${healAmt} HP`, '#51cf66');
      }
    }

    this._handlePlayerMovement(dtMs);
    this._handlePlayerActions();
    this._updateHeroAnimation(dtMs);
    this._updateParticles(dt);
    this._revealFogAroundPlayer();

    for (let i = this.enemyEntities.length - 1; i >= 0; i--) {
      const e = this.enemyEntities[i];
      if (e && e.alive) e.update(dt, this.player);
    }

    this._checkInteractables();
    this._syncHUD();
    window.DP_UI.drawMinimap(this.level, this.player.x, this.player.y);
    window.DP_UI.consumeInputFlags();
  }

  // ---- ZERO-ALLOCATION POOLED PARTICLE ENGINE (1 Graphics pass, 0 GC!) ----
  _emitParticle(x, y, vx, vy, color, size, life, grav = 0) {
    const p = this.fxPool[this.fxCursor];
    this.fxCursor = (this.fxCursor + 1) % this.fxPool.length;
    p.active = true;
    p.x = x; p.y = y; p.vx = vx; p.vy = vy;
    p.color = color; p.size = size;
    p.life = life; p.maxLife = life; p.grav = grav;
  }

  _updateParticles(dt) {
    this.fxGraphics.clear();
    for (let i = 0; i < this.fxPool.length; i++) {
      const p = this.fxPool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = Math.max(0.1, p.life / p.maxLife);
      this.fxGraphics.fillStyle(p.color, alpha);
      this.fxGraphics.fillRect(p.x, p.y, p.size, p.size);
    }
  }

  _revealFogAroundPlayer() {
    const T = window.DP_LEVEL_GEN.TILE;
    const COLS = this.level.cols;
    const ROWS = this.level.rows;
    const ptx = Math.floor(this.player.x / T);
    const pty = Math.floor(this.player.y / T);
    const grid = this.level.grid;
    const explored = this.level.explored;

    const rx = 7, ry = 5;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 1.05) continue;
        const tx = ptx + dx, ty = pty + dy;
        if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) continue;
        if (grid[ty][tx] === 0) {
          explored[ty * COLS + tx] = 1;
          if (ty > 0 && grid[ty - 1][tx] === 1) explored[(ty - 1) * COLS + tx] = 1;
          if (ty < ROWS - 1 && grid[ty + 1][tx] === 1) explored[(ty + 1) * COLS + tx] = 1;
          if (tx > 0 && grid[ty][tx - 1] === 1) explored[ty * COLS + (tx - 1)] = 1;
          if (tx < COLS - 1 && grid[ty][tx + 1] === 1) explored[ty * COLS + (tx + 1)] = 1;
        }
      }
    }

    for (const r of this.level.rooms) {
      if (!r.visited && ptx >= r.x && ptx <= r.x + r.w && pty >= r.y && pty <= r.y + r.h) {
        r.visited = true;
        if (r.id !== 'start') {
          this.spawnFloatingText(this.player.x, this.player.y - 48, r.name, '#f5d061');
        }
      }
    }
  }

  _handlePlayerMovement(dtMs) {
    if (!this.player || !this.player.body) return;
    const P = window.DP_DATA.PHYSICS;
    const onFloor = this.player.body.blocked.down;

    if (onFloor && !this.wasOnFloor) {
      this.landAnimTimer = 110;
      this._spawnJumpPuff(this.player.x, this.player.y + 22, 5);
    }
    this.wasOnFloor = onFloor;
    if (onFloor) this.jumpsLeft = 2;

    if (this.rollTimer > 0) {
      this.rollTimer -= dtMs;
      const rollSpeed = (P.ROLL_DISTANCE / (P.ROLL_DURATION_MS / 1000));
      this.player.setVelocityX(this.facing * rollSpeed);
      this.player.setVelocityY(0);
      if (this.hasMutation('acrobat') && Math.random() < 0.45) {
        this._emitParticle(this.player.x, this.player.y + 16, Phaser.Math.Between(-20, 20), -25, 0xe8590c, 5, 0.3, 0);
      }
      return;
    }

    let moveX = window.DP_UI.input.moveX;
    if (this.keys.left.isDown || this.keys.aLeft.isDown) moveX = -1;
    else if (this.keys.right.isDown || this.keys.aRight.isDown) moveX = 1;

    const holdingDown = window.DP_UI.input.down || this.keys.down.isDown || this.keys.aDown.isDown;
    const speedMult = this.flaskDrinkTimer > 0 ? 0.35 : (this.attackTimer > 0 ? 0.55 : 1.0);

    if (moveX !== 0) {
      this.facing = moveX > 0 ? 1 : -1;
      this.player.setFlipX(this.facing < 0);
      this.player.setVelocityX(moveX * P.RUN_SPEED * speedMult);
    } else {
      this.player.setVelocityX(0);
    }

    const jumpPressed = window.DP_UI.input.jumpJustPressed
      || Phaser.Input.Keyboard.JustDown(this.keys.up)
      || Phaser.Input.Keyboard.JustDown(this.keys.aUp)
      || Phaser.Input.Keyboard.JustDown(this.keys.space);

    if (jumpPressed) {
      if (holdingDown && onFloor) {
        this.dropThroughTimer = P.DROP_THROUGH_MS;
        this.player.y += 4;
      } else if (this.jumpsLeft > 0) {
        const isSecond = this.jumpsLeft === 1 && !onFloor;
        this.player.setVelocityY(isSecond ? P.JUMP_2 : P.JUMP_1);
        this.jumpsLeft--;
        window.DP_AUDIO.playSFX('jump');
        if (isSecond) this._spawnJumpPuff(this.player.x, this.player.y + 20, 7);
      }
    }
  }

  _handlePlayerActions() {
    if (window.DP_UI.input.attackJustPressed || Phaser.Input.Keyboard.JustDown(this.keys.attack) || Phaser.Input.Keyboard.JustDown(this.keys.attackAlt)) {
      this._tryAttack();
    }
    if (window.DP_UI.input.rollJustPressed || Phaser.Input.Keyboard.JustDown(this.keys.roll) || Phaser.Input.Keyboard.JustDown(this.keys.rollAlt)) {
      this._tryRoll();
    }
    if (window.DP_UI.input.offhandJustPressed || Phaser.Input.Keyboard.JustDown(this.keys.offhand) || Phaser.Input.Keyboard.JustDown(this.keys.offhandAlt)) {
      this._tryOffhand();
    }
    if (window.DP_UI.input.skill1JustPressed || Phaser.Input.Keyboard.JustDown(this.keys.skill1)) {
      this._trySkillGrenade();
    }
    if (window.DP_UI.input.skill2JustPressed || Phaser.Input.Keyboard.JustDown(this.keys.skill2)) {
      this._trySkillTrap();
    }
    if (window.DP_UI.input.flaskJustPressed || Phaser.Input.Keyboard.JustDown(this.keys.flask)) {
      this._tryFlask();
    }
    if (window.DP_UI.input.interactJustPressed || Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      this._tryInteract();
    }
  }

  _tryRoll() {
    if (this.rollCooldown > 0 || this.rollTimer > 0) return;
    const P = window.DP_DATA.PHYSICS;
    this.rollTimer = P.ROLL_DURATION_MS;
    this.invulnTimer = Math.max(this.invulnTimer, P.ROLL_DURATION_MS + 40);
    const cdMult = this.hasMutation('acrobat') ? 0.65 : 1.0;
    this.rollCooldown = P.ROLL_COOLDOWN_MS * cdMult;
    this.flaskDrinkTimer = 0;
    window.DP_AUDIO.playSFX('roll');
  }

  _tryAttack() {
    if (this.attackCooldown > 0 || this.rollTimer > 0) return;
    const w = this.pState.melee;
    this.comboStep = (this.comboStep % 3) + 1;
    this.comboResetTimer = 780;
    this.attackDuration = Math.round(230 / w.speed);
    this.attackTimer = this.attackDuration;
    this.attackCooldown = Math.round(280 / w.speed);
    this.flaskDrinkTimer = 0;

    window.DP_AUDIO.playSFX(`slash${this.comboStep}`);

    const hitX = this.player.x + this.facing * (w.range * 0.58);
    const hitY = this.player.y;
    const hitbox = this.add.rectangle(hitX, hitY, w.range, 44, 0xffffff, 0);
    this.physics.add.existing(hitbox);
    hitbox.body.setAllowGravity(false);

    const hitSet = new Set();
    this.physics.overlap(hitbox, this.enemySpriteGroup, (hb, enemySp) => {
      const enemy = enemySp.entity;
      if (!enemy || !enemy.alive || !enemy.sprite || !enemy.sprite.body || hitSet.has(enemy)) return;
      hitSet.add(enemy);

      const ex = enemy.sprite.x;
      const ey = enemy.sprite.y;
      let dmg = w.combo[this.comboStep - 1];
      if (this.berserkTimer > 0) dmg = Math.round(dmg * 1.3);

      const isBackstab = (this.facing === enemy.facing) && (
        (this.facing > 0 && this.player.x < ex) ||
        (this.facing < 0 && this.player.x > ex)
      );

      let isCrit = false;
      if (w.backstabCrit && isBackstab) {
        dmg = Math.round(dmg * 2);
        isCrit = true;
      }

      const breaksGuard = w.shieldBreak || this.comboStep === 3;
      const landed = enemy.takeDamage(dmg, isCrit, this.facing > 0, false, breaksGuard);
      if (landed) {
        window.DP_AUDIO.playSFX(isCrit ? 'crit' : 'hit');
        this._spawnImpactRing(ex, ey, isCrit || this.comboStep === 3 ? 0x69db7c : 0xf5d061);

        if (this.pState.rallyHp > this.pState.hp) {
          const recover = Math.min(this.pState.rallyHp - this.pState.hp, Math.max(4, Math.round(dmg * 0.35)));
          this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + recover);
        }
        if (enemy.alive && enemy.sprite && enemy.sprite.active && enemy.sprite.body) {
          if (isBackstab && this.hasMutation('blood_fury')) enemy.applyBleed(4000);
          if (this.comboStep === 3 && !enemy.isBoss) {
            enemy.sprite.setVelocityX(this.facing * 200);
          }
        }
        if (this.comboStep === 3) {
          this._triggerHitstop(window.DP_DATA.PHYSICS.HITSTOP_HEAVY_MS);
          this.cameras.main.shake(95, 0.0045);
        }
      }
    });

    this.time.delayedCall(95, () => hitbox.destroy());
  }

  _tryOffhand() {
    const off = this.pState.offhand;
    if (off.type === 'shield') {
      if (this.parryCooldown > 0) return;
      this.parryTimer = window.DP_DATA.PHYSICS.PARRY_WINDOW_MS;
      this.parryCooldown = 550;
      window.DP_AUDIO.playSFX('slash1');
    } else if (off.type === 'bow') {
      if (this.pState.bowAmmo <= 0 || this.parryCooldown > 0) return;
      this.pState.bowAmmo--;
      this.parryCooldown = 300;
      this.bowShowTimer = 260; // Show pixel-art bow in hero's hands!
      const isCrit = this.comboResetTimer > 0;
      const arrow = this.playerProjectiles.create(this.player.x + this.facing * 20, this.player.y - 2, 'arrow').setDepth(14);
      arrow.body.setAllowGravity(false);
      arrow.setFlipX(this.facing < 0);
      arrow.setVelocityX(this.facing * 520);
      arrow.dmg = isCrit ? off.critDamage : off.damage;
      arrow.isCrit = isCrit;
      arrow.isArrow = true;
      window.DP_AUDIO.playSFX('bow');
      this.time.delayedCall(off.arrowReturnMs, () => {
        if (arrow.active) arrow.destroy();
        this.returnBowArrows(1);
      });
    }
  }

  returnBowArrows(count) {
    const max = window.DP_DATA.OFFHAND_WEAPONS.hunting_bow.maxAmmo;
    this.pState.bowAmmo = Math.min(max, this.pState.bowAmmo + count);
  }

  _trySkillGrenade() {
    if (this.skill1Cooldown > 0) return;
    const sk = window.DP_DATA.SKILLS.fire_grenade;
    this.skill1Cooldown = sk.cooldownMs;

    const g = this.physics.add.sprite(this.player.x + this.facing * 14, this.player.y - 8, 'grenade').setDepth(14);
    g.setVelocity(this.facing * 290, -280);
    g.setBounce(0.45);
    this.physics.add.collider(g, this.solidGroup);
    this.physics.add.collider(g, this.platformGroup);
    this.time.delayedCall(750, () => {
      if (!g.active) return;
      this._explodeGrenade(g.x, g.y, sk.radius, sk.damage);
      g.destroy();
    });
  }

  _trySkillTrap() {
    if (this.skill2Cooldown > 0) return;
    const sk = window.DP_DATA.SKILLS.bear_trap;
    this.skill2Cooldown = sk.cooldownMs;

    const t = this.trapsGroup.create(this.player.x + this.facing * 24, this.player.y + 6, 'trap_open').setDepth(10);
    t.setVelocityX(this.facing * 75);
    t.setDragX(300);
    t.rootMs = sk.rootMs;
    t.dmg = sk.damage;
    window.DP_AUDIO.playSFX('pickup');
  }

  _explodeGrenade(x, y, radius, dmg) {
    window.DP_AUDIO.playSFX('explosion');
    this.cameras.main.shake(140, 0.008);
    const blast = this.add.circle(x, y, radius, 0xe8590c, 0.45).setDepth(20);
    this.tweens.add({ targets: blast, alpha: 0, scale: 1.25, duration: 220, onComplete: () => blast.destroy() });

    this.enemyEntities.forEach((e) => {
      if (e && e.alive && e.sprite && e.sprite.active && Phaser.Math.Distance.Between(x, y, e.sprite.x, e.sprite.y) <= radius) {
        e.takeDamage(dmg, true, true, false, true);
        if (e.alive) e.applyBleed(3000);
      }
    });
  }

  spawnEnemyBomb(owner, x, y, vx, vy, dmg) {
    const b = this.physics.add.sprite(x, y, 'grenade').setDepth(14);
    b.setVelocity(vx, vy);
    b.setBounce(0.5);
    this.physics.add.collider(b, this.solidGroup);
    this.physics.add.collider(b, this.platformGroup);
    this.time.delayedCall(820, () => {
      if (!b.active) return;
      const bx = b.x, by = b.y;
      b.destroy();
      window.DP_AUDIO.playSFX('explosion');
      const blast = this.add.circle(bx, by, 58, 0xe8590c, 0.48).setDepth(20);
      this.tweens.add({ targets: blast, alpha: 0, scale: 1.25, duration: 220, onComplete: () => blast.destroy() });
      if (Phaser.Math.Distance.Between(bx, by, this.player.x, this.player.y) <= 62) {
        if (this.parryTimer > 0) this._triggerPerfectParry(owner, null);
        else this.damagePlayer(dmg, bx);
      }
    });
  }

  _tryFlask() {
    if (this.pState.flasks <= 0 || this.pState.hp >= this.pState.maxHp || this.flaskDrinkTimer > 0) return;
    this.flaskDrinkTimer = window.DP_DATA.PHYSICS.FLASK_DRINK_MS;
    this.spawnFloatingText(this.player.x, this.player.y - 34, 'ПЬЁТ ФЛЯГУ...', '#8ce99a');
  }

  spawnEnemyStrike(owner, x, y, w, h, dmg) {
    const box = this.enemyStrikes.create(x, y, 'pixel_dot').setAlpha(0);
    box.setDisplaySize(w, h);
    box.body.setAllowGravity(false);
    box.body.setSize(w, h);
    box.owner = owner;
    box.dmg = dmg;
    box.used = false;
    this.time.delayedCall(160, () => { if (box.active) box.destroy(); });
  }

  spawnEnemyProjectile(owner, x, y, vx, vy, dmg, tint, texKey = 'arrow') {
    const p = this.enemyProjectiles.create(x, y, texKey).setDepth(14);
    if (texKey === 'arrow') p.setTint(tint);
    p.body.setAllowGravity(false);
    p.setVelocity(vx, vy);
    p.setFlipX(vx < 0);
    p.owner = owner;
    p.dmg = dmg;
    this.time.delayedCall(3200, () => { if (p.active) p.destroy(); });
  }

  _onPlayerHitByStrike(strike) {
    if (strike.used) return;
    strike.used = true;
    if (this.parryTimer > 0) {
      this._triggerPerfectParry(strike.owner, null);
      strike.destroy();
      return;
    }
    this.damagePlayer(strike.dmg, strike.x);
    strike.destroy();
  }

  _onPlayerHitByProjectile(proj) {
    if (this.parryTimer > 0) {
      this._triggerPerfectParry(proj.owner, proj);
      return;
    }
    const dmg = proj.dmg, px = proj.x;
    proj.destroy();
    this.damagePlayer(dmg, px);
  }

  _triggerPerfectParry(attacker, reflectedProj) {
    const P = window.DP_DATA.PHYSICS;
    const off = this.pState.offhand;
    this.pState.parries++;
    this.parryTimer = 0;
    this.parryCooldown = 120;
    this.parryFx.setVisible(false);

    window.DP_AUDIO.playSFX('parry');
    this.cameras.main.flash(110, 255, 245, 210);
    this._spawnImpactRing(this.player.x, this.player.y, 0x69db7c);
    this._triggerHitstop(P.HITSTOP_PARRY_MS);

    this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + P.PARRY_HEAL);
    this.pState.rallyHp = Math.max(this.pState.rallyHp, this.pState.hp);
    this.spawnFloatingText(this.player.x, this.player.y - 44, 'ПАРИРОВАНИЕ! +10 HP', '#f5d061');

    if (reflectedProj && reflectedProj.active) {
      const ref = this.playerProjectiles.create(reflectedProj.x, reflectedProj.y, reflectedProj.texture.key).setDepth(14).setTint(0xf5d061);
      ref.body.setAllowGravity(false);
      ref.setVelocity(-reflectedProj.body.velocity.x * 1.4, -reflectedProj.body.velocity.y * 1.4);
      ref.setFlipX(ref.body.velocity.x < 0);
      ref.dmg = reflectedProj.dmg * 3;
      ref.isCrit = true;
      reflectedProj.destroy();
    }

    if (attacker && attacker.alive && attacker.sprite && attacker.sprite.body) {
      attacker.stun(P.PARRY_STUN_MS);
      if (off.parryDamage > 0) attacker.takeDamage(off.parryDamage, true, this.facing > 0, false, true);
      if (attacker.alive && off.bleedOnParry) attacker.applyBleed(4000);
    }
  }

  _onPlayerProjHitEnemy(proj, enemySp) {
    const enemy = enemySp.entity;
    if (!enemy || !enemy.alive) return;
    const landed = enemy.takeDamage(proj.dmg, proj.isCrit, proj.body.velocity.x > 0, false, true);
    if (landed && proj.isArrow && enemy.alive) enemy.embeddedArrows++;
    proj.destroy();
  }

  _onTrapHitEnemy(trap, enemySp) {
    const enemy = enemySp.entity;
    if (!enemy || !enemy.alive) return;
    enemy.takeDamage(trap.dmg, false, true, false, true);
    if (enemy.alive) enemy.root(trap.rootMs);
    window.DP_AUDIO.playSFX('hit');
    trap.destroy();
  }

  damagePlayer(amount, sourceX) {
    if (this.invulnTimer > 0 || this.rollTimer > 0) return;
    const P = window.DP_DATA.PHYSICS;
    const finalDmg = this.hardcore ? Math.round(amount * 1.5) : Math.round(amount);

    if (this.flaskDrinkTimer > 0) {
      this.flaskDrinkTimer = 0;
      this.spawnFloatingText(this.player.x, this.player.y - 42, 'ЛЕЧЕНИЕ СБИТО!', '#d94141');
    }

    this.pState.rallyHp = Math.max(this.pState.rallyHp, this.pState.hp);
    this.pState.rallyTimer = P.RALLY_DURATION_MS;
    this.pState.hp = Math.max(0, this.pState.hp - finalDmg);
    this.invulnTimer = 680;
    this.hurtAnimTimer = 220;

    window.DP_AUDIO.playSFX('hurt');
    this.cameras.main.shake(120, 0.008);
    this.spawnBlood(this.player.x, this.player.y, 10);
    this.spawnFloatingText(this.player.x, this.player.y - 30, `-${finalDmg}`, '#e3495b');

    if (this.player && this.player.body) {
      const knockDir = this.player.x >= sourceX ? 1 : -1;
      this.player.setVelocity(knockDir * 190, -170);
    }

    if (this.pState.hp <= 0) {
      this.isPaused = true;
      this.physics.pause();
      window.DP_AUDIO.stopMusic();
      window.DP_AUDIO.playSFX('gameover');
      window.DP_UI.showEndScreen(false, {
        biome: this.biomeIndex,
        kills: this.pState.kills,
        parries: this.pState.parries,
        gold: this.pState.gold,
        cells: this.pState.cells
      });
    }
  }

  onEnemyKilled(enemy) {
    this.pState.kills++;
    if (this.hasMutation('necromancy')) {
      this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + 3);
      this.pState.rallyHp = Math.max(this.pState.rallyHp, this.pState.hp);
    }
    if (this.hasMutation('berserk')) this.berserkTimer = 4000;

    if (enemy.isBoss) {
      this.bossFightActive = false;
      this.bossDefeated = true;
      window.DP_UI.showBossBar(false);
      window.DP_AUDIO.playSFX('victory');
      // Unlock the Boss Chamber doors!
      this.bossGate.setVisible(false);
      this.bossGate.body.enable = false;

      if (this.biomeIndex >= 3) {
        window.DP_AUDIO.stopMusic();
        this.time.delayedCall(900, () => {
          this.isPaused = true;
          this.physics.pause();
          window.DP_UI.showEndScreen(true, {
            biome: this.biomeIndex,
            kills: this.pState.kills,
            parries: this.pState.parries,
            gold: this.pState.gold,
            cells: this.pState.cells
          });
        });
      } else {
        window.DP_AUDIO.playMusic(`explore_${this.biomeIndex}`);
        this.portalSprite.setVisible(true);
        const pInt = this.interactables.find((i) => i.type === 'portal');
        if (pInt) pInt.active = true;
        this.spawnFloatingText(this.player.x, this.player.y - 54, `${this.level.biomeInfo.bossTitle} ПОВЕРЖЕН!`, '#f5d061');
      }
    }
  }

  // Triggered ONLY when player presses [E] on the Summoning Altar inside the Boss Chamber!
  _summonBossFromAltar(altarObj) {
    if (this.bossFightActive || this.bossDefeated) return;
    altarObj.used = true;
    if (this.bossAltarGlow) this.bossAltarGlow.setVisible(false);
    if (altarObj.sprite) altarObj.sprite.setTint(0x4a4452);

    // 1. Slam heavy iron Boss Chamber gate SHUT!
    this.bossGate.setVisible(true);
    this.bossGate.body.enable = true;
    window.DP_AUDIO.playSFX('gate_slam');
    this.cameras.main.shake(260, 0.011);
    this.cameras.main.flash(180, 180, 20, 40);

    // 2. Dark crimson summoning burst at boss spawn point
    const bs = this.level.bossSpawn;
    for (let i = 0; i < 24; i++) {
      this._emitParticle(
        bs.x + Phaser.Math.Between(-24, 24),
        bs.y + Phaser.Math.Between(-30, 10),
        Phaser.Math.Between(-120, 120),
        Phaser.Math.Between(-180, -30),
        i % 2 === 0 ? 0xd92638 : 0xffd43b,
        5, 0.65, 220
      );
    }

    // 3. Spawn the Dark Souls 2D Boss & begin battle!
    const bInfo = this.level.biomeInfo;
    this.bossEntity = new window.EnemyEntity(this, bs.x, bs.y, bInfo.bossType, this.biomeIndex);
    this.enemyEntities.push(this.bossEntity);
    this.enemySpriteGroup.add(this.bossEntity.sprite);

    this.bossFightActive = true;
    window.DP_UI.showBossBar(true, bInfo.bossTitle);
    window.DP_UI.updateBossBar(this.bossEntity.hp, this.bossEntity.maxHp);
    window.DP_AUDIO.playSFX('boss_roar');
    window.DP_AUDIO.playMusic(`boss_${this.biomeIndex}`);
    this.spawnFloatingText(bs.x, bs.y - 68, `${bInfo.bossTitle} ПРОБУДИЛСЯ!`, '#ff4d6d');
  }

  spawnDrops(x, y, gold, cells, dropWeapon = false) {
    for (let i = 0; i < Math.min(5, Math.ceil(gold / 10)); i++) {
      const c = this.dropsGroup.create(x, y - 8, 'coin').setDepth(10);
      c.setVelocity(Phaser.Math.Between(-95, 95), Phaser.Math.Between(-210, -110));
      c.setBounce(0.4);
      c.dropType = 'gold';
      c.val = Math.ceil(gold / 4);
    }
    for (let i = 0; i < Math.min(4, Math.ceil(cells / 2)); i++) {
      const cl = this.dropsGroup.create(x, y - 8, 'cell').setDepth(10);
      cl.setVelocity(Phaser.Math.Between(-95, 95), Phaser.Math.Between(-230, -130));
      cl.setBounce(0.4);
      cl.dropType = 'cell';
      cl.val = Math.ceil(cells / 2);
    }
    if (dropWeapon) this._spawnRandomLootItem(x, y - 10);
  }

  _collectDrop(drop) {
    if (drop.dropType === 'gold') this.pState.gold += drop.val;
    else this.pState.cells += drop.val;
    window.DP_AUDIO.playSFX('pickup');
    drop.destroy();
  }

  // Drops real Pixel-Art Weapon/Bow/Shield sprites (NOT text emojis!)
  _spawnRandomLootItem(x, y) {
    const pool = [
      { slot: 'melee', item: window.DP_DATA.MELEE_WEAPONS.twin_daggers },
      { slot: 'melee', item: window.DP_DATA.MELEE_WEAPONS.heavy_broadsword },
      { slot: 'offhand', item: window.DP_DATA.OFFHAND_WEAPONS.spiked_shield },
      { slot: 'offhand', item: window.DP_DATA.OFFHAND_WEAPONS.hunting_bow }
    ];
    const pick = Phaser.Utils.Array.GetRandom(pool);
    const texKey = `item_${pick.item.id}`;
    const sprite = this.add.image(x, y - 14, this.textures.exists(texKey) ? texKey : 'item_rusty_sword')
      .setOrigin(0.5).setDepth(11);
    this.tweens.add({ targets: sprite, y: y - 22, duration: 700, yoyo: true, repeat: -1 });
    this.interactables.push({ type: 'loot', x, y, sprite, slot: pick.slot, item: pick.item, taken: false });
  }

  _checkInteractables() {
    let closest = null;
    let minD = 68;
    for (const it of this.interactables) {
      if (it.opened || it.taken) continue;
      if (it.type === 'portal' && !it.active) continue;
      if (it.type === 'boss_altar' && it.used) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y);
      if (d < minD) {
        minD = d;
        closest = it;
      }
    }
    this.activeInteractable = closest;

    if (!closest) {
      window.DP_UI.setInteractHint('', false);
      return;
    }

    let hint = '';
    if (closest.type === 'chest') hint = '[E] Открыть Кованый Сундук';
    else if (closest.type === 'merchant') hint = closest.used ? 'Торговец: товар распродан' : '[E] Торговец: Купить Флягу + Оружие (40 золота)';
    else if (closest.type === 'altar') hint = closest.used ? 'Алтарь Мутаций иссяк' : '[E] Алтарь Мутаций (выбрать 1 из 3)';
    else if (closest.type === 'boss_altar') hint = `[E] Алтарь Призыва — Пробудить: ${this.level.biomeInfo.bossTitle} (Двери запрутся!)`;
    else if (closest.type === 'portal') {
      const nextB = window.DP_DATA.BIOMES[this.biomeIndex + 1];
      hint = `[E] Портал → Биом ${this.biomeIndex + 1}: ${nextB ? nextB.name : ''}`;
    } else if (closest.type === 'loot') {
      const cur = this.pState[closest.slot];
      hint = `[E] Взять ${closest.item.name} (вместо ${cur.name}) — ${closest.item.desc}`;
    }
    window.DP_UI.setInteractHint(hint, true);
  }

  _tryInteract() {
    const it = this.activeInteractable;
    if (!it) return;

    if (it.type === 'chest' && !it.opened) {
      it.opened = true;
      it.sprite.setTexture('chest_open');
      window.DP_AUDIO.playSFX('pickup');
      this.spawnDrops(it.x, it.y, 30, 6, true);
    } else if (it.type === 'merchant' && !it.used) {
      if (this.pState.gold >= 40) {
        this.pState.gold -= 40;
        it.used = true;
        this.pState.flasks = this.pState.maxFlasks;
        this._spawnRandomLootItem(it.x + 28, it.y - 6);
        window.DP_AUDIO.playSFX('heal');
        this.spawnFloatingText(it.x, it.y - 34, 'ФЛЯГА ПОПОЛНЕНА!', '#f5d061');
      } else {
        this.spawnFloatingText(it.x, it.y - 34, 'НУЖНО 40 ЗОЛОТА', '#d94141');
      }
    } else if (it.type === 'altar' && !it.used) {
      it.used = true;
      const available = window.DP_DATA.MUTATIONS.filter((m) => !this.hasMutation(m.id));
      const choices = Phaser.Utils.Array.Shuffle([...available]).slice(0, 3);
      if (choices.length > 0) {
        this.isPaused = true;
        this.physics.pause();
        window.DP_UI.openMutationModal(choices);
      }
    } else if (it.type === 'boss_altar' && !it.used) {
      this._summonBossFromAltar(it);
    } else if (it.type === 'loot' && !it.taken) {
      it.taken = true;
      this.pState[it.slot] = it.item;
      if (it.slot === 'offhand' && it.item.type === 'bow') {
        this.pState.bowAmmo = it.item.maxAmmo;
      }
      it.sprite.destroy();
      window.DP_AUDIO.playSFX('pickup');
      this.spawnFloatingText(this.player.x, this.player.y - 36, `ЭКИПИРОВАНО: ${it.item.name}`, '#f5d061');
    } else if (it.type === 'portal' && it.active) {
      this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + 35);
      this.pState.flasks = this.pState.maxFlasks;
      this.pState.elapsedSec = this.elapsedSec;
      this.scene.restart({ biomeIndex: this.biomeIndex + 1, carryState: this.pState, hardcore: this.hardcore, autoStart: true });
    }
  }

  applySelectedMutation(mut) {
    this.pState.mutations.push(mut);
    this.isPaused = false;
    this.physics.resume();
    window.DP_AUDIO.playSFX('heal');
    this.spawnFloatingText(this.player.x, this.player.y - 42, `МУТАЦИЯ: ${mut.name}`, '#e4d9ec');
  }

  _updateHeroAnimation(dtMs) {
    if (this.hurtAnimTimer > 0) {
      this.player.setTexture('hero_hurt');
      return;
    }
    if (this.rollTimer > 0) {
      const progress = 1 - (this.rollTimer / window.DP_DATA.PHYSICS.ROLL_DURATION_MS);
      const rf = Math.min(3, Math.floor(progress * 4));
      this.player.setTexture(`hero_roll_${rf}`);
      return;
    }
    if (this.parryTimer > 0) {
      this.player.setTexture('hero_parry');
      return;
    }
    if (this.attackTimer > 0) {
      const phase = (this.attackTimer > this.attackDuration * 0.65) ? 0 : 1;
      this.player.setTexture(`hero_attack${this.comboStep}_${phase}`);
      return;
    }
    if (this.flaskDrinkTimer > 0) {
      const hf = Math.floor((this.time.now * 0.008) % 2);
      this.player.setTexture(`hero_heal_${hf}`);
      return;
    }
    if (this.landAnimTimer > 0) {
      this.player.setTexture('hero_land');
      return;
    }

    const vx = Math.abs(this.player.body.velocity.x);
    const vy = this.player.body.velocity.y;
    if (!this.player.body.blocked.down) {
      const airFrame = Math.floor((this.time.now * 0.008) % 2);
      this.player.setTexture(vy < 0 ? `hero_jump_${airFrame}` : `hero_fall_${airFrame}`);
      return;
    }

    this.heroAnimTimer += dtMs;
    if (vx > 16) {
      if (this.heroAnimTimer > 105) {
        this.heroAnimTimer = 0;
        this.heroAnimFrame = (this.heroAnimFrame + 1) % 6;
      }
      this.player.setTexture(`hero_run_${this.heroAnimFrame}`);
    } else {
      if (this.heroAnimTimer > 260) {
        this.heroAnimTimer = 0;
        this.heroAnimFrame = (this.heroAnimFrame + 1) % 4;
      }
      this.player.setTexture(`hero_idle_${this.heroAnimFrame}`);
    }
  }

  _spawnImpactRing(x, y, color = 0x69db7c) {
    const ring = this.add.circle(x, y, 14, 0x000000, 0).setStrokeStyle(2.5, color, 0.85).setDepth(22);
    this.tweens.add({ targets: ring, scale: 2.3, alpha: 0, duration: 190, onComplete: () => ring.destroy() });
  }

  _spawnJumpPuff(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      this._emitParticle(x + Phaser.Math.Between(-8, 8), y, Phaser.Math.Between(-55, 55), Phaser.Math.Between(-40, -8), 0xe8dcc8, 3, 0.24, 0);
    }
  }

  spawnBlood(x, y, count = 10) {
    const colors = [0x9e151f, 0xd62828, 0x6b0b12, 0xb8141f];
    const n = Math.min(14, count);
    for (let i = 0; i < n; i++) {
      this._emitParticle(
        x, y,
        Phaser.Math.Between(-145, 145),
        Phaser.Math.Between(-150, -20),
        colors[i % colors.length],
        4,
        Phaser.Math.FloatBetween(0.24, 0.42),
        520
      );
    }
  }

  spawnFloatingText(x, y, msg, color = '#f8f5ef') {
    const txt = this.add.text(x, y, msg, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color,
      stroke: '#120812',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: txt, y: y - 28, alpha: 0, duration: 720, onComplete: () => txt.destroy() });
  }

  _triggerHitstop(ms) {
    this.hitstopTimer = ms;
    this.physics.pause();
  }

  _syncHUD() {
    const P = window.DP_DATA.PHYSICS;
    const rollMax = P.ROLL_COOLDOWN_MS * (this.hasMutation('acrobat') ? 0.65 : 1);
    window.DP_UI.updateHUD({
      hp: this.pState.hp,
      maxHp: this.pState.maxHp,
      rallyHp: this.pState.rallyHp,
      flasks: this.pState.flasks,
      maxFlasks: this.pState.maxFlasks,
      gold: this.pState.gold,
      cells: this.pState.cells,
      kills: this.pState.kills,
      biome: this.biomeIndex,
      elapsedSec: this.elapsedSec,
      melee: this.pState.melee,
      offhand: this.pState.offhand,
      bowAmmo: this.pState.bowAmmo,
      mutations: this.pState.mutations,
      rollCdRatio: this.rollCooldown / rollMax,
      skill1CdRatio: this.skill1Cooldown / window.DP_DATA.SKILLS.fire_grenade.cooldownMs,
      skill2CdRatio: this.skill2Cooldown / window.DP_DATA.SKILLS.bear_trap.cooldownMs
    });
  }
}

window.addEventListener('load', () => {
  try {
    const container = document.getElementById('game-container');
    const w = (container && container.clientWidth) || window.innerWidth || 800;
    const h = (container && container.clientHeight) || window.innerHeight || 450;

    const config = {
      type: Phaser.CANVAS,
      parent: 'game-container',
      width: w,
      height: h,
      backgroundColor: '#0a1f2e',
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: window.DP_DATA.PHYSICS.GRAVITY },
          debug: false
        }
      },
      scene: [GameScene]
    };

    const game = new Phaser.Game(config);

    window.DP_UI.init(
      (hardcore) => {
        const sc = game.scene.getScene('GameScene');
        if (sc && sc.sceneReady) sc.startGame(hardcore);
        else window.DP_PENDING_START = { started: true, hardcore };
      },
      () => {},
      () => {
        window.DP_AUDIO.stopMusic();
        const sc = game.scene.getScene('GameScene');
        if (sc) sc.scene.restart({ biomeIndex: 1, carryState: null, hardcore: sc.hardcore, autoStart: true });
      },
      (mut) => window.DP_SCENE && window.DP_SCENE.applySelectedMutation(mut),
      () => {
        window.DP_AUDIO.stopMusic();
        window.DP_PENDING_START = { started: false, hardcore: false };
        const sc = game.scene.getScene('GameScene');
        if (sc) sc.scene.restart({ biomeIndex: 1, carryState: null, hardcore: false, autoStart: false });
      }
    );
  } catch (err) {
    dpReportError('BOOT', err);
  }
});
