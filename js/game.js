// DEAD PRISON — Core Phaser 3.80+ Side-Scroller Action-Platformer Engine

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.biomeIndex = (data && data.biomeIndex) || 1;
    this.carryState = (data && data.carryState) || null;
  }

  create() {
    window.DP_SCENE = this;
    this.isPaused = false;
    this.gameStarted = !!this.carryState;
    this.bossFightActive = false;
    this.bossDefeated = false;
    this.hitstopTimer = 0;

    // Multi-touch support (Phaser 3.80+: adds 3 pointers -> 5 total)
    this.input.addPointer(3);
    this.input.mouse.disableContextMenu();

    // Generate high-detail pixel-art textures once
    if (!this.textures.exists('hero_idle_0')) {
      window.DP_SPRITES.generateAll(this);
    }

    // Generate side-scroller biome layout
    this.level = window.DP_LEVEL_GEN.generate(this.biomeIndex);
    this.physics.world.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
    this.physics.world.gravity.y = window.DP_DATA.PHYSICS.GRAVITY;

    // 3-LAYER PARALLAX BACKGROUND (0.15, 0.40, 1.00)
    const camW = this.scale.width;
    const camH = this.scale.height;
    this.bg1 = this.add.tileSprite(0, 0, camW, camH, 'bg_layer1').setOrigin(0, 0).setScrollFactor(0).setDepth(0);
    this.bg2 = this.add.tileSprite(0, 0, camW, camH, 'bg_layer2').setOrigin(0, 0).setScrollFactor(0).setDepth(1);

    // Floating dust motes (Phaser 3.80+ direct ParticleEmitter)
    this.dustEmitter = this.add.particles(0, 0, 'pixel_dot', {
      x: { min: 0, max: this.level.worldWidth },
      y: { min: 100, max: this.level.worldHeight - 100 },
      lifespan: 4500,
      speedY: { min: -12, max: 12 },
      speedX: { min: -10, max: 10 },
      scale: { start: 0.7, end: 0.2 },
      alpha: { start: 0.28, end: 0 },
      tint: [0x94a3b8, 0x5eead4],
      frequency: 120,
      quantity: 2
    }).setDepth(3);

    // Build Solid Stone Tiles & One-Way Wooden Platforms
    this.solidGroup = this.physics.add.staticGroup();
    this.level.solids.forEach((s) => {
      this.solidGroup.create(s.x, s.y, s.moss ? 'tile_stone_moss' : 'tile_stone').setDepth(4);
    });

    this.platformGroup = this.physics.add.staticGroup();
    this.level.platforms.forEach((p) => {
      const plat = this.platformGroup.create(p.x, p.y, 'tile_wood_plat').setDepth(4);
      // Phaser 3.80+ one-way platform collision
      plat.body.checkCollision.down = false;
      plat.body.checkCollision.left = false;
      plat.body.checkCollision.right = false;
    });

    // Floor Spikes
    this.spikeGroup = this.physics.add.staticGroup();
    this.level.spikes.forEach((sp) => {
      const spike = this.spikeGroup.create(sp.x, sp.y + 4, 'tile_spike').setDepth(5);
      spike.body.setSize(26, 18);
      spike.body.setOffset(3, 14);
    });

    // Wall Torches with animated flames & flickering light halos (Layer 3, scrollFactor 1.0)
    this.torchSprites = [];
    this.level.torches.forEach((t) => {
      const glow = this.add.circle(t.x, t.y - 6, 46, 0xff7b00, 0.14).setDepth(2);
      const sp = this.add.image(t.x, t.y, 'torch_0').setDepth(5);
      this.torchSprites.push({ sp, glow, phase: Math.random() * 10 });
    });

    // Interactive Props: Chests, Merchant, Mutation Altar, Boss Gate, Portal
    this.interactables = [];
    this.level.chests.forEach((c) => {
      const sp = this.add.image(c.x, c.y, 'chest_closed').setDepth(6);
      this.interactables.push({ type: 'chest', x: c.x, y: c.y, sprite: sp, opened: false, tier: c.tier });
    });

    const merchSp = this.add.image(this.level.merchant.x, this.level.merchant.y, 'merchant').setDepth(6);
    this.interactables.push({ type: 'merchant', x: this.level.merchant.x, y: this.level.merchant.y, sprite: merchSp, used: false });

    const altarSp = this.add.image(this.level.altar.x, this.level.altar.y, 'altar').setDepth(6);
    this.interactables.push({ type: 'altar', x: this.level.altar.x, y: this.level.altar.y, sprite: altarSp, used: false });

    // Boss Gate (initially open/raised, slams shut when player enters Boss Arena)
    this.bossGate = this.physics.add.staticImage(this.level.bossGateX, 17.5 * 32, 'boss_gate').setDepth(9);
    this.bossGate.setVisible(false);
    this.bossGate.body.enable = false;

    // Biome Portal (appears after Boss dies)
    this.portalSprite = this.add.image(this.level.portalPos.x, this.level.portalPos.y, 'portal').setDepth(7).setVisible(false);
    this.interactables.push({ type: 'portal', x: this.level.portalPos.x, y: this.level.portalPos.y, sprite: this.portalSprite, active: false });

    // ---- PLAYER SETUP ----
    this._initPlayerState();
    this.player = this.physics.add.sprite(this.level.spawn.x, this.level.spawn.y, 'hero_idle_0').setDepth(15);
    this.player.body.setSize(22, 42);
    this.player.body.setOffset(21, 16);
    this.player.setCollideWorldBounds(true);

    // Dynamic Trailing Crimson Scarf (7 physics segments)
    this.scarfGraphics = this.add.graphics().setDepth(14);
    this.scarfNodes = [];
    for (let i = 0; i < 7; i++) {
      this.scarfNodes.push({ x: this.player.x, y: this.player.y - 6 });
    }

    // Shield Parry Halo Visual
    this.parryFx = this.add.image(this.player.x, this.player.y, 'parry_fx').setDepth(16).setVisible(false);

    // ---- GROUPS & COLLISIONS ----
    this.enemyEntities = [];
    this.enemySpriteGroup = this.physics.add.group();
    this.level.enemies.forEach((e) => {
      const ent = new window.EnemyEntity(this, e.x, e.y, e.type, this.biomeIndex);
      this.enemyEntities.push(ent);
      this.enemySpriteGroup.add(ent.sprite);
    });

    // Spawn Abyss Warden Boss
    this.bossEntity = new window.EnemyEntity(this, this.level.bossSpawn.x, this.level.bossSpawn.y, 'boss', this.biomeIndex);
    this.enemyEntities.push(this.bossEntity);
    this.enemySpriteGroup.add(this.bossEntity.sprite);

    this.playerProjectiles = this.physics.add.group();
    this.enemyProjectiles = this.physics.add.group();
    this.enemyStrikes = this.physics.add.group();
    this.trapsGroup = this.physics.add.group();
    this.dropsGroup = this.physics.add.group();
    this.lootItems = [];

    // World Colliders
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

    // Hazard & Combat Overlaps (Phaser 3.80+ physics.add.overlap)
    this.physics.add.overlap(this.player, this.spikeGroup, () => this.damagePlayer(14, this.player.x), null, this);
    this.physics.add.overlap(this.player, this.enemyStrikes, (pl, strike) => this._onPlayerHitByStrike(strike), null, this);
    this.physics.add.overlap(this.player, this.enemyProjectiles, (pl, proj) => this._onPlayerHitByProjectile(proj), null, this);
    this.physics.add.overlap(this.playerProjectiles, this.enemySpriteGroup, (proj, enemySp) => this._onPlayerProjHitEnemy(proj, enemySp), null, this);
    this.physics.add.collider(this.playerProjectiles, this.solidGroup, (proj) => proj.destroy());
    this.physics.add.collider(this.enemyProjectiles, this.solidGroup, (proj) => proj.destroy());
    this.physics.add.overlap(this.trapsGroup, this.enemySpriteGroup, (trap, enemySp) => this._onTrapHitEnemy(trap, enemySp), null, this);
    this.physics.add.overlap(this.player, this.dropsGroup, (pl, drop) => this._collectDrop(drop), null, this);

    // Camera setup
    this.cameras.main.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setZoom(Math.max(1, Math.min(1.45, camW / 860)));

    // Keyboard & Mouse bindings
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
      skill: Phaser.Input.Keyboard.KeyCodes.Q,
      flask: Phaser.Input.Keyboard.KeyCodes.H,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      pause: Phaser.Input.Keyboard.KeyCodes.ESC,
      mute: Phaser.Input.Keyboard.KeyCodes.M
    });

    this.input.on('pointerdown', (pointer) => {
      if (!this.gameStarted || this.isPaused) return;
      // Ignore clicks on HUD buttons
      if (pointer.event && pointer.event.target && pointer.event.target.tagName !== 'CANVAS') return;
      if (pointer.rightButtonDown()) this._tryRoll();
      else if (pointer.leftButtonDown() && pointer.pointerType === 'mouse') this._tryAttack();
    });

    // Pause physics until player clicks Start on title screen
    if (!this.gameStarted) {
      this.physics.pause();
    } else {
      window.DP_AUDIO.playMusic('explore');
    }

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
      skill: c ? c.skill : window.DP_DATA.SKILLS.fire_grenade,
      mutations: c ? [...c.mutations] : [],
      bowAmmo: 8
    };

    this.facing = 1;
    this.jumpsLeft = 2;
    this.dropThroughTimer = 0;

    this.rollTimer = 0;
    this.rollCooldown = 0;
    this.invulnTimer = 0;

    this.comboStep = 0;
    this.comboResetTimer = 0;
    this.attackTimer = 0;
    this.attackCooldown = 0;

    this.parryTimer = 0;
    this.parryCooldown = 0;
    this.skillCooldown = 0;
    this.flaskDrinkTimer = 0;
    this.berserkTimer = 0;

    this.heroAnimTimer = 0;
    this.heroAnimFrame = 0;
    this.activeInteractable = null;
  }

  hasMutation(id) {
    return this.pState.mutations.some((m) => m.id === id);
  }

  startGame() {
    this.gameStarted = true;
    this.physics.resume();
    window.DP_AUDIO.playMusic('explore');
  }

  update(time, delta) {
    if (!this.gameStarted || this.isPaused) return;

    // Hitstop freeze frames for juicy Dead Cells impact!
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= delta;
      if (this.hitstopTimer <= 0) this.physics.resume();
      return;
    }

    const dt = Math.min(0.05, delta / 1000);
    const dtMs = dt * 1000;

    // Global keyboard shortcuts
    if (Phaser.Input.Keyboard.JustDown(this.keys.pause)) {
      window.DP_UI.togglePauseModal(true);
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.mute)) {
      window.DP_AUDIO.toggleMute();
    }

    // Parallax scrolling
    const camX = this.cameras.main.scrollX;
    this.bg1.tilePositionX = camX * 0.15;
    this.bg2.tilePositionX = camX * 0.40;

    // Flickering wall torches
    this.torchSprites.forEach((t) => {
      const f = Math.floor((time * 0.008 + t.phase) % 3);
      t.sp.setTexture(`torch_${f}`);
      t.glow.setAlpha(0.11 + Math.sin(time * 0.015 + t.phase) * 0.04);
    });

    // Timers countdown
    if (this.dropThroughTimer > 0) this.dropThroughTimer -= dtMs;
    if (this.rollCooldown > 0) this.rollCooldown -= dtMs;
    if (this.invulnTimer > 0) this.invulnTimer -= dtMs;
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
    if (this.parryCooldown > 0) this.parryCooldown -= dtMs;
    if (this.skillCooldown > 0) this.skillCooldown -= dtMs;
    if (this.berserkTimer > 0) this.berserkTimer -= dtMs;

    // Rally bar decay
    if (this.pState.rallyHp > this.pState.hp) {
      if (this.pState.rallyTimer > 0) {
        this.pState.rallyTimer -= dtMs;
      } else {
        this.pState.rallyHp = Math.max(this.pState.hp, this.pState.rallyHp - dt * 28);
      }
    }

    // Healing flask channel (0.75s, slowed, interrupted by taking damage)
    if (this.flaskDrinkTimer > 0) {
      this.flaskDrinkTimer -= dtMs;
      this.player.setTint(0x4ade80);
      if (this.flaskDrinkTimer <= 0) {
        this.player.clearTint();
        const healAmt = Math.round(this.pState.maxHp * window.DP_DATA.PHYSICS.FLASK_HEAL_PCT);
        this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + healAmt);
        this.pState.rallyHp = Math.max(this.pState.rallyHp, this.pState.hp);
        this.pState.flasks--;
        window.DP_AUDIO.playSFX('heal');
        this.spawnFloatingText(this.player.x, this.player.y - 36, `+${healAmt} HP`, '#4ade80');
      }
    }

    // ---- INPUT PROCESSING ----
    this._handlePlayerMovement(dtMs);
    this._handlePlayerActions();
    this._updateHeroAnimation(dtMs);
    this._updateScarf();

    // Update all enemies & Boss
    for (let i = this.enemyEntities.length - 1; i >= 0; i--) {
      const e = this.enemyEntities[i];
      if (e.alive) e.update(dt, this.player);
    }

    // Boss Arena Trigger
    if (!this.bossFightActive && !this.bossDefeated && this.player.x >= this.level.bossArenaStartX) {
      this._startBossFight();
    }

    // Check nearby interactables (Chests, Merchant, Altar, Loot Drops, Portal)
    this._checkInteractables();

    // Sync HUD & Minimap
    this._syncHUD();
    window.DP_UI.drawMinimap(this.level, this.player.x, this.player.y);
    window.DP_UI.consumeInputFlags();
  }

  _handlePlayerMovement(dtMs) {
    const P = window.DP_DATA.PHYSICS;
    const onFloor = this.player.body.blocked.down;
    if (onFloor) this.jumpsLeft = 2;

    // Active Roll / Dash movement (175px over 0.26s, i-frames, passes through enemies)
    if (this.rollTimer > 0) {
      this.rollTimer -= dtMs;
      const rollSpeed = (P.ROLL_DISTANCE / (P.ROLL_DURATION_MS / 1000));
      this.player.setVelocityX(this.facing * rollSpeed);
      this.player.setVelocityY(0);
      // Acrobat mutation fire trail
      if (this.hasMutation('acrobat') && Math.random() < 0.45) {
        this._spawnFireTrail(this.player.x, this.player.y + 16);
      }
      return;
    }

    let moveX = window.DP_UI.input.moveX;
    if (this.keys.left.isDown || this.keys.aLeft.isDown) moveX = -1;
    else if (this.keys.right.isDown || this.keys.aRight.isDown) moveX = 1;

    const holdingDown = window.DP_UI.input.down || this.keys.down.isDown || this.keys.aDown.isDown;
    const speedMult = this.flaskDrinkTimer > 0 ? 0.4 : 1.0;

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
        // Drop through wooden one-way platform for 0.22s
        this.dropThroughTimer = P.DROP_THROUGH_MS;
        this.player.y += 4;
      } else if (this.jumpsLeft > 0) {
        const isSecond = this.jumpsLeft === 1 && !onFloor;
        this.player.setVelocityY(isSecond ? P.JUMP_2 : P.JUMP_1);
        this.jumpsLeft--;
        window.DP_AUDIO.playSFX('jump');
        if (isSecond) this._spawnJumpPuff(this.player.x, this.player.y + 20);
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
    if (window.DP_UI.input.skillJustPressed || Phaser.Input.Keyboard.JustDown(this.keys.skill)) {
      this._trySkill();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.flask)) {
      this._tryFlask();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      this._tryInteract();
    }
    if (window.DP_UI.input.actionJustPressed) {
      if (this.activeInteractable) this._tryInteract();
      else this._tryFlask();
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
    this.player.clearTint();
    window.DP_AUDIO.playSFX('roll');
  }

  _tryAttack() {
    if (this.attackCooldown > 0 || this.rollTimer > 0) return;
    const w = this.pState.melee;
    this.comboStep = (this.comboStep % 3) + 1;
    this.comboResetTimer = 750;
    const swingMs = Math.round(210 / w.speed);
    this.attackTimer = swingMs;
    this.attackCooldown = Math.round(260 / w.speed);
    this.flaskDrinkTimer = 0;

    window.DP_AUDIO.playSFX(`slash${this.comboStep}`);

    // Create temporary melee hitbox & overlap against enemies
    const hitX = this.player.x + this.facing * (w.range * 0.58);
    const hitY = this.player.y;
    const hitbox = this.add.rectangle(hitX, hitY, w.range, 44, 0xffffff, 0);
    this.physics.add.existing(hitbox);
    hitbox.body.setAllowGravity(false);

    const hitSet = new Set();
    this.physics.overlap(hitbox, this.enemySpriteGroup, (hb, enemySp) => {
      const enemy = enemySp.entity;
      if (!enemy || !enemy.alive || hitSet.has(enemy)) return;
      hitSet.add(enemy);

      let dmg = w.combo[this.comboStep - 1];
      if (this.berserkTimer > 0) dmg = Math.round(dmg * 1.3);

      // Backstab detection: hero is behind the enemy's facing direction
      const isBackstab = (this.facing === enemy.facing) && (
        (this.facing > 0 && this.player.x < enemy.sprite.x) ||
        (this.facing < 0 && this.player.x > enemy.sprite.x)
      );

      let isCrit = false;
      if (w.backstabCrit && isBackstab) {
        dmg = Math.round(dmg * 2);
        isCrit = true;
      }

      const landed = enemy.takeDamage(dmg, isCrit, this.facing > 0, false, w.shieldBreak);
      if (landed) {
        window.DP_AUDIO.playSFX(isCrit ? 'crit' : 'hit');
        // Rally HP recovery!
        if (this.pState.rallyHp > this.pState.hp) {
          const recover = Math.min(this.pState.rallyHp - this.pState.hp, Math.max(4, Math.round(dmg * 0.35)));
          this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + recover);
        }
        // Blood Fury mutation
        if (isBackstab && this.hasMutation('blood_fury')) {
          enemy.applyBleed(4000);
        }
        // Heavy 3rd hit: knockback + 45ms Hitstop!
        if (this.comboStep === 3) {
          if (!enemy.isBoss) enemy.sprite.setVelocityX(this.facing * 220);
          this._triggerHitstop(window.DP_DATA.PHYSICS.HITSTOP_HEAVY_MS);
          this.cameras.main.shake(90, 0.004);
        }
      }
    });

    this.time.delayedCall(90, () => hitbox.destroy());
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
      this.parryCooldown = 280;
      const isCrit = this.comboResetTimer > 0; // rhythmic weave crit
      const arrow = this.playerProjectiles.create(this.player.x + this.facing * 18, this.player.y - 2, 'arrow').setDepth(14);
      arrow.body.setAllowGravity(false);
      arrow.setFlipX(this.facing < 0);
      arrow.setVelocityX(this.facing * 560);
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

  _trySkill() {
    if (this.skillCooldown > 0) return;
    const sk = this.pState.skill;
    this.skillCooldown = sk.cooldownMs;

    if (sk.id === 'fire_grenade') {
      const g = this.physics.add.sprite(this.player.x + this.facing * 14, this.player.y - 8, 'grenade').setDepth(14);
      g.setVelocity(this.facing * 320, -290);
      g.setBounce(0.45);
      this.physics.add.collider(g, this.solidGroup);
      this.physics.add.collider(g, this.platformGroup);
      this.time.delayedCall(750, () => {
        if (!g.active) return;
        this._explodeGrenade(g.x, g.y, sk.radius, sk.damage);
        g.destroy();
      });
    } else if (sk.id === 'bear_trap') {
      const t = this.trapsGroup.create(this.player.x + this.facing * 24, this.player.y + 6, 'trap_open').setDepth(10);
      t.setVelocityX(this.facing * 80);
      t.setDragX(300);
      t.rootMs = sk.rootMs;
      t.dmg = sk.damage;
    }
  }

  _explodeGrenade(x, y, radius, dmg) {
    window.DP_AUDIO.playSFX('explosion');
    this.cameras.main.shake(140, 0.008);
    const blast = this.add.circle(x, y, radius, 0xff6d00, 0.45).setDepth(20);
    this.tweens.add({ targets: blast, alpha: 0, scale: 1.25, duration: 240, onComplete: () => blast.destroy() });

    this.enemyEntities.forEach((e) => {
      if (e.alive && Phaser.Math.Distance.Between(x, y, e.sprite.x, e.sprite.y) <= radius) {
        e.takeDamage(dmg, true, true, false, true);
        e.applyBleed(3000);
      }
    });
  }

  _tryFlask() {
    if (this.pState.flasks <= 0 || this.pState.hp >= this.pState.maxHp || this.flaskDrinkTimer > 0) return;
    this.flaskDrinkTimer = window.DP_DATA.PHYSICS.FLASK_DRINK_MS;
    this.spawnFloatingText(this.player.x, this.player.y - 34, 'ПЬЁТ ФЛЯГУ...', '#86efac');
  }

  // ---- ENEMY ATTACKS & PERFECT PARRY ----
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

  spawnEnemyProjectile(owner, x, y, vx, vy, dmg, tint) {
    const p = this.enemyProjectiles.create(x, y, 'arrow').setDepth(14).setTint(tint);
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
    const dmg = proj.dmg;
    const px = proj.x;
    proj.destroy();
    this.damagePlayer(dmg, px);
  }

  _triggerPerfectParry(attacker, reflectedProj) {
    const P = window.DP_DATA.PHYSICS;
    const off = this.pState.offhand;
    this.pState.parries++;
    this.parryTimer = 0;
    this.parryCooldown = 120; // Reset parry quickly on success!
    this.parryFx.setVisible(false);

    window.DP_AUDIO.playSFX('parry');
    this.cameras.main.flash(110, 255, 255, 255);
    this._triggerHitstop(P.HITSTOP_PARRY_MS);

    // Heal 10 HP on parry
    this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + P.PARRY_HEAL);
    this.pState.rallyHp = Math.max(this.pState.rallyHp, this.pState.hp);
    this.spawnFloatingText(this.player.x, this.player.y - 44, 'ПАРИРОВАНИЕ! +10 HP', '#70f3ff');

    if (reflectedProj && reflectedProj.active) {
      // Reflect projectile back at 3x damage!
      const ref = this.playerProjectiles.create(reflectedProj.x, reflectedProj.y, 'arrow').setDepth(14).setTint(0x70f3ff);
      ref.body.setAllowGravity(false);
      ref.setVelocity(-reflectedProj.body.velocity.x * 1.4, -reflectedProj.body.velocity.y * 1.4);
      ref.setFlipX(ref.body.velocity.x < 0);
      ref.dmg = reflectedProj.dmg * 3;
      ref.isCrit = true;
      reflectedProj.destroy();
    }

    if (attacker && attacker.alive) {
      attacker.stun(P.PARRY_STUN_MS);
      if (off.parryDamage > 0) {
        attacker.takeDamage(off.parryDamage, true, this.facing > 0, false, true);
      }
      if (off.bleedOnParry) {
        attacker.applyBleed(4000);
      }
    }
  }

  _onPlayerProjHitEnemy(proj, enemySp) {
    const enemy = enemySp.entity;
    if (!enemy || !enemy.alive) return;
    const landed = enemy.takeDamage(proj.dmg, proj.isCrit, proj.body.velocity.x > 0, false, true);
    if (landed && proj.isArrow) {
      enemy.embeddedArrows++;
    }
    proj.destroy();
  }

  _onTrapHitEnemy(trap, enemySp) {
    const enemy = enemySp.entity;
    if (!enemy || !enemy.alive) return;
    enemy.takeDamage(trap.dmg, false, true, false, true);
    enemy.root(trap.rootMs);
    window.DP_AUDIO.playSFX('hit');
    trap.destroy();
  }

  damagePlayer(amount, sourceX) {
    if (this.invulnTimer > 0 || this.rollTimer > 0) return;
    const P = window.DP_DATA.PHYSICS;

    // Interrupt healing flask if drinking!
    if (this.flaskDrinkTimer > 0) {
      this.flaskDrinkTimer = 0;
      this.spawnFloatingText(this.player.x, this.player.y - 42, 'ЛЕЧЕНИЕ СБИТО!', '#ff4757');
    }

    // Rally system: keep previous HP as orange Rally bar for 2.5s
    this.pState.rallyHp = Math.max(this.pState.rallyHp, this.pState.hp);
    this.pState.rallyTimer = P.RALLY_DURATION_MS;
    this.pState.hp = Math.max(0, this.pState.hp - amount);
    this.invulnTimer = 650;

    window.DP_AUDIO.playSFX('hurt');
    this.cameras.main.shake(120, 0.008);
    this.spawnBlood(this.player.x, this.player.y, 10);
    this.spawnFloatingText(this.player.x, this.player.y - 30, `-${amount}`, '#ff4757');

    const knockDir = this.player.x >= sourceX ? 1 : -1;
    this.player.setVelocity(knockDir * 210, -180);

    if (this.pState.hp <= 0) {
      this.physics.pause();
      window.DP_AUDIO.stopMusic();
      window.DP_UI.showEndScreen(false, {
        biome: this.biomeIndex,
        kills: this.pState.kills,
        parries: this.pState.parries,
        gold: this.pState.gold,
        cells: this.pState.cells
      });
    }
  }

  // ---- KILLS, LOOT, BOSS & INTERACTABLES ----
  onEnemyKilled(enemy) {
    this.pState.kills++;
    if (this.hasMutation('necromancy')) {
      this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + 3);
      this.pState.rallyHp = Math.max(this.pState.rallyHp, this.pState.hp);
    }
    if (this.hasMutation('berserk')) {
      this.berserkTimer = 4000;
    }

    if (enemy.isBoss) {
      this.bossFightActive = false;
      this.bossDefeated = true;
      window.DP_UI.showBossBar(false);
      window.DP_AUDIO.playMusic('explore');
      this.bossGate.setVisible(false);
      this.bossGate.body.enable = false;
      this.portalSprite.setVisible(true);
      const pInt = this.interactables.find((i) => i.type === 'portal');
      if (pInt) pInt.active = true;
      this.spawnFloatingText(this.player.x, this.player.y - 54, 'СМОТРИТЕЛЬ ПОВЕРЖЕН!', '#ffd166');
    }
  }

  _startBossFight() {
    this.bossFightActive = true;
    this.bossGate.setVisible(true);
    this.bossGate.body.enable = true;
    window.DP_UI.showBossBar(true, 'СМОТРИТЕЛЬ БЕЗДНЫ');
    window.DP_UI.updateBossBar(this.bossEntity.hp, this.bossEntity.maxHp);
    window.DP_AUDIO.playSFX('boss_roar');
    window.DP_AUDIO.playMusic('boss');
    this.cameras.main.shake(220, 0.009);
  }

  spawnDrops(x, y, gold, cells, dropWeapon = false) {
    for (let i = 0; i < Math.min(5, Math.ceil(gold / 10)); i++) {
      const c = this.dropsGroup.create(x, y - 8, 'coin').setDepth(10);
      c.setVelocity(Phaser.Math.Between(-110, 110), Phaser.Math.Between(-220, -110));
      c.setBounce(0.4);
      c.dropType = 'gold';
      c.val = Math.ceil(gold / 4);
    }
    for (let i = 0; i < Math.min(4, Math.ceil(cells / 2)); i++) {
      const cl = this.dropsGroup.create(x, y - 8, 'cell').setDepth(10);
      cl.setVelocity(Phaser.Math.Between(-110, 110), Phaser.Math.Between(-240, -130));
      cl.setBounce(0.4);
      cl.dropType = 'cell';
      cl.val = Math.ceil(cells / 2);
    }
    if (dropWeapon) {
      this._spawnRandomLootItem(x, y - 10);
    }
  }

  _collectDrop(drop) {
    if (drop.dropType === 'gold') this.pState.gold += drop.val;
    else this.pState.cells += drop.val;
    window.DP_AUDIO.playSFX('pickup');
    drop.destroy();
  }

  _spawnRandomLootItem(x, y) {
    const pool = [
      { slot: 'melee', item: window.DP_DATA.MELEE_WEAPONS.twin_daggers },
      { slot: 'melee', item: window.DP_DATA.MELEE_WEAPONS.heavy_broadsword },
      { slot: 'offhand', item: window.DP_DATA.OFFHAND_WEAPONS.spiked_shield },
      { slot: 'offhand', item: window.DP_DATA.OFFHAND_WEAPONS.hunting_bow },
      { slot: 'skill', item: window.DP_DATA.SKILLS.bear_trap },
      { slot: 'skill', item: window.DP_DATA.SKILLS.fire_grenade }
    ];
    const pick = Phaser.Utils.Array.GetRandom(pool);
    const badge = this.add.text(x, y - 10, pick.item.icon, { fontSize: '20px' }).setOrigin(0.5).setDepth(11);
    this.tweens.add({ targets: badge, y: y - 18, duration: 700, yoyo: true, repeat: -1 });
    this.interactables.push({ type: 'loot', x, y, sprite: badge, slot: pick.slot, item: pick.item, taken: false });
  }

  _checkInteractables() {
    let closest = null;
    let minD = 64;
    for (const it of this.interactables) {
      if (it.opened || it.taken) continue;
      if (it.type === 'portal' && !it.active) continue;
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
    else if (closest.type === 'merchant') hint = closest.used ? 'Торговец: товар распродан' : '[E] Торговец: Купить Флягу + Оружие (40 🪙)';
    else if (closest.type === 'altar') hint = closest.used ? 'Алтарь Мутаций иссяк' : '[E] Алтарь Мутаций (выбрать 1 из 3)';
    else if (closest.type === 'portal') hint = `[E] Войти в Портал (Биом ${this.biomeIndex + 1})`;
    else if (closest.type === 'loot') {
      const cur = this.pState[closest.slot];
      hint = `[E] Взять ${closest.item.icon} ${closest.item.name} (вместо ${cur.name}) — ${closest.item.desc}`;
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
        this.spawnFloatingText(it.x, it.y - 34, 'ФЛЯГА ПОПОЛНЕНА!', '#ffd166');
      } else {
        this.spawnFloatingText(it.x, it.y - 34, 'НУЖНО 40 ЗОЛОТА', '#ff4757');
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
    } else if (it.type === 'loot' && !it.taken) {
      it.taken = true;
      this.pState[it.slot] = it.item;
      if (it.slot === 'offhand' && it.item.type === 'bow') {
        this.pState.bowAmmo = it.item.maxAmmo;
      }
      it.sprite.destroy();
      window.DP_AUDIO.playSFX('pickup');
      this.spawnFloatingText(this.player.x, this.player.y - 36, `ЭКИПИРОВАНО: ${it.item.name}`, '#ffd166');
    } else if (it.type === 'portal' && it.active) {
      // Advance to next harder Biome!
      this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + 30);
      this.scene.restart({ biomeIndex: this.biomeIndex + 1, carryState: this.pState });
    }
  }

  applySelectedMutation(mut) {
    this.pState.mutations.push(mut);
    this.isPaused = false;
    this.physics.resume();
    window.DP_AUDIO.playSFX('heal');
    this.spawnFloatingText(this.player.x, this.player.y - 42, `МУТАЦИЯ: ${mut.name}`, '#e0aaff');
  }

  // ---- VFX, SCARF & ANIMATION ----
  _updateHeroAnimation(dtMs) {
    if (this.rollTimer > 0) {
      this.player.setTexture('hero_roll');
      return;
    }
    if (this.attackTimer > 0) {
      this.player.setTexture(`hero_attack${this.comboStep}`);
      return;
    }
    const vx = Math.abs(this.player.body.velocity.x);
    const vy = this.player.body.velocity.y;
    if (!this.player.body.blocked.down) {
      this.player.setTexture(vy < 0 ? 'hero_jump' : 'hero_fall');
      return;
    }
    this.heroAnimTimer += dtMs;
    if (vx > 20) {
      if (this.heroAnimTimer > 95) {
        this.heroAnimTimer = 0;
        this.heroAnimFrame = (this.heroAnimFrame + 1) % 4;
      }
      this.player.setTexture(`hero_run_${this.heroAnimFrame}`);
    } else {
      if (this.heroAnimTimer > 380) {
        this.heroAnimTimer = 0;
        this.heroAnimFrame = (this.heroAnimFrame + 1) % 2;
      }
      this.player.setTexture(`hero_idle_${this.heroAnimFrame}`);
    }
  }

  _updateScarf() {
    // Dynamic trailing crimson scarf anchored behind hero's neck
    const anchorX = this.player.x - this.facing * 6;
    const anchorY = this.player.y - 6;
    this.scarfNodes[0].x = anchorX;
    this.scarfNodes[0].y = anchorY;

    const windX = -this.facing * 2.4;
    for (let i = 1; i < this.scarfNodes.length; i++) {
      const prev = this.scarfNodes[i - 1];
      const cur = this.scarfNodes[i];
      cur.x += (prev.x + windX - cur.x) * 0.42;
      cur.y += (prev.y + Math.sin(this.time.now * 0.012 + i) * 1.1 - cur.y) * 0.42;
    }

    this.scarfGraphics.clear();
    for (let i = 0; i < this.scarfNodes.length - 1; i++) {
      const a = this.scarfNodes[i];
      const b = this.scarfNodes[i + 1];
      const w = Math.max(2, 6 - i * 0.6);
      this.scarfGraphics.lineStyle(w + 2, 0x0a0a0e, 1);
      this.scarfGraphics.lineBetween(a.x, a.y, b.x, b.y);
      this.scarfGraphics.lineStyle(w, i < 2 ? 0xff4d6d : 0xc9184a, 1);
      this.scarfGraphics.lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  _spawnJumpPuff(x, y) {
    const p = this.add.particles(x, y, 'pixel_dot', {
      speed: { min: 30, max: 90 },
      angle: { min: 150, max: 390 },
      scale: { start: 1.4, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: 0xffffff,
      lifespan: 260,
      emitting: false
    }).setDepth(16);
    p.explode(8);
    this.time.delayedCall(300, () => p.destroy());
  }

  _spawnFireTrail(x, y) {
    const f = this.add.circle(x, y, 7, 0xff6d00, 0.75).setDepth(13);
    this.tweens.add({ targets: f, alpha: 0, scale: 0.2, duration: 280, onComplete: () => f.destroy() });
  }

  spawnBlood(x, y, count = 8) {
    const p = this.add.particles(x, y, 'pixel_dot', {
      speed: { min: 60, max: 210 },
      angle: { min: 190, max: 350 },
      gravityY: 520,
      scale: { start: 1.2, end: 0.4 },
      tint: [0xb81d24, 0xff2e4c, 0x780000],
      lifespan: 420,
      emitting: false
    }).setDepth(18);
    p.explode(count);
    this.time.delayedCall(460, () => p.destroy());
  }

  spawnFloatingText(x, y, msg, color = '#ffffff') {
    const txt = this.add.text(x, y, msg, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color,
      stroke: '#0a0a0e',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(30);
    this.tweens.add({
      targets: txt,
      y: y - 28,
      alpha: 0,
      duration: 680,
      onComplete: () => txt.destroy()
    });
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
      biome: this.biomeIndex,
      melee: this.pState.melee,
      offhand: this.pState.offhand,
      skill: this.pState.skill,
      bowAmmo: this.pState.bowAmmo,
      mutations: this.pState.mutations,
      rollCdRatio: this.rollCooldown / rollMax,
      skillCdRatio: this.skillCooldown / this.pState.skill.cooldownMs
    });
  }
}

// ---- BOOTSTRAP PHASER 3.80+ ----
window.addEventListener('load', () => {
  const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#08080d',
    pixelArt: true,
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
    () => window.DP_SCENE && window.DP_SCENE.startGame(),
    () => {},
    () => {
      window.DP_AUDIO.stopMusic();
      game.scene.getScene('GameScene').scene.restart({ biomeIndex: 1, carryState: null });
    },
    (mut) => window.DP_SCENE && window.DP_SCENE.applySelectedMutation(mut)
  );
});
