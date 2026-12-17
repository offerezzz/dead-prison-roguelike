// DEAD PRISON — Core Phaser 3.80+ 2D Multi-Tier Metroidvania Action-Platformer Engine

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.biomeIndex = (data && data.biomeIndex) || 1;
    this.carryState = (data && data.carryState) || null;
    this.hardcore = !!(data && data.hardcore);
  }

  create() {
    window.DP_SCENE = this;
    this.isPaused = false;
    this.gameStarted = !!this.carryState;
    this.bossFightActive = false;
    this.bossDefeated = false;
    this.hitstopTimer = 0;
    this.elapsedSec = (this.carryState && this.carryState.elapsedSec) || 0;
    this.currentRoomId = null;

    this.input.addPointer(3);
    this.input.mouse.disableContextMenu();

    if (!this.textures.exists('hero_idle_0')) {
      window.DP_SPRITES.generateAll(this);
    }

    this.level = window.DP_LEVEL_GEN.generate(this.biomeIndex);
    this.physics.world.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
    this.physics.world.gravity.y = window.DP_DATA.PHYSICS.GRAVITY;

    // 3-LAYER WARM CASTLE PARALLAX
    const camW = this.scale.width;
    const camH = this.scale.height;
    this.bg1 = this.add.tileSprite(0, 0, camW, camH, 'bg_layer1').setOrigin(0, 0).setScrollFactor(0).setDepth(0);
    this.bg2 = this.add.tileSprite(0, 0, camW, camH, 'bg_layer2').setOrigin(0, 0).setScrollFactor(0).setDepth(1);

    this.scale.on('resize', (gameSize) => {
      if (this.bg1 && this.bg2) {
        this.bg1.setSize(gameSize.width, gameSize.height);
        this.bg2.setSize(gameSize.width, gameSize.height);
      }
      if (this.cameras && this.cameras.main) {
        this.cameras.main.setZoom(Math.max(1.0, Math.min(1.45, gameSize.width / 820)));
      }
    });

    // Warm golden dust motes floating in castle halls
    this.dustEmitter = this.add.particles(0, 0, 'pixel_dot', {
      x: { min: 0, max: this.level.worldWidth },
      y: { min: 80, max: this.level.worldHeight - 80 },
      lifespan: 4800,
      speedY: { min: -10, max: 10 },
      speedX: { min: -8, max: 8 },
      scale: { start: 0.75, end: 0.2 },
      alpha: { start: 0.35, end: 0 },
      tint: [0xf5d061, 0xe8dcc8],
      frequency: 90,
      quantity: 3
    }).setDepth(3);

    // Lightweight deep solid castle masonry fills (no physics overhead!)
    const solidBg = this.add.graphics().setDepth(4);
    solidBg.fillStyle(0x361c2c, 1);
    this.level.solidFills.forEach((f) => {
      solidBg.fillRect(f.x, f.y, f.w, f.h);
    });

    // Physics-enabled edge masonry blocks
    this.solidGroup = this.physics.add.staticGroup();
    this.level.solidEdges.forEach((s) => {
      this.solidGroup.create(s.x, s.y, s.topRim ? 'tile_stone_moss' : 'tile_stone').setDepth(4);
    });

    // Golden-oak one-way ledge platforms
    this.platformGroup = this.physics.add.staticGroup();
    this.level.platforms.forEach((p) => {
      const plat = this.platformGroup.create(p.x, p.y, 'tile_wood_plat').setDepth(4);
      plat.body.checkCollision.down = false;
      plat.body.checkCollision.left = false;
      plat.body.checkCollision.right = false;
    });

    // Castle Decor Props (banners, barrels, crates, alcove statues)
    this.bannerSprites = [];
    this.level.props.forEach((pr) => {
      if (pr.type === 'banner') {
        const b = this.add.image(pr.x, pr.y, 'prop_banner_0').setDepth(3);
        this.bannerSprites.push({ sp: b, phase: Math.random() * 5 });
      } else if (pr.type === 'statue') {
        this.add.image(pr.x, pr.y, 'prop_statue').setDepth(3);
      } else {
        this.add.image(pr.x, pr.y, `prop_${pr.type}`).setDepth(5);
      }
    });

    // Floor & Wall Steel Spikes
    this.spikeGroup = this.physics.add.staticGroup();
    this.level.spikes.forEach((sp) => {
      if (sp.orient === 'wall_left' || sp.orient === 'wall_right') {
        const key = sp.orient === 'wall_left' ? 'tile_spike_left' : 'tile_spike_right';
        const spike = this.spikeGroup.create(sp.x, sp.y, key).setDepth(5);
        spike.body.setSize(14, 28);
      } else {
        const spike = this.spikeGroup.create(sp.x, sp.y + 4, 'tile_spike').setDepth(5);
        spike.body.setSize(26, 18);
        spike.body.setOffset(3, 14);
      }
    });

    // Warm Wax Candles & Blue-Teal Braziers
    this.torchSprites = [];
    this.level.torches.forEach((t) => {
      const isBlue = !!t.blue;
      const glow = this.add.circle(t.x, t.y - 4, isBlue ? 52 : 38, isBlue ? 0x3bc9db : 0xf59f00, isBlue ? 0.18 : 0.16).setDepth(2);
      const sp = this.add.image(t.x, t.y, isBlue ? 'torch_blue_0' : 'torch_0').setDepth(5);
      this.torchSprites.push({ sp, glow, isBlue, phase: Math.random() * 10 });
    });

    // Interactive Props
    this.interactables = [];
    this.level.chests.forEach((c) => {
      const sp = this.add.image(c.x, c.y, 'chest_closed').setDepth(6);
      this.interactables.push({ type: 'chest', x: c.x, y: c.y, sprite: sp, opened: false, tier: c.tier });
    });

    const merchSp = this.add.image(this.level.merchant.x, this.level.merchant.y, 'merchant').setDepth(6);
    this.interactables.push({ type: 'merchant', x: this.level.merchant.x, y: this.level.merchant.y, sprite: merchSp, used: false });

    const altarSp = this.add.image(this.level.altar.x, this.level.altar.y, 'altar').setDepth(6);
    this.interactables.push({ type: 'altar', x: this.level.altar.x, y: this.level.altar.y, sprite: altarSp, used: false });

    this.bossGate = this.physics.add.staticImage(this.level.bossGateX, this.level.bossGateY, 'boss_gate').setDepth(9);
    this.bossGate.setVisible(false);
    this.bossGate.body.enable = false;

    this.portalSprite = this.add.image(this.level.portalPos.x, this.level.portalPos.y, 'portal_0').setDepth(7).setVisible(false);
    this.interactables.push({ type: 'portal', x: this.level.portalPos.x, y: this.level.portalPos.y, sprite: this.portalSprite, active: false });

    // ---- PLAYER SETUP ----
    this._initPlayerState();
    this.player = this.physics.add.sprite(this.level.spawn.x, this.level.spawn.y, 'hero_idle_0').setDepth(15);
    this.player.body.setSize(22, 42);
    this.player.body.setOffset(21, 16);
    this.player.setCollideWorldBounds(true);

    this.scarfGraphics = this.add.graphics().setDepth(14);
    this.scarfNodes = [];
    for (let i = 0; i < 7; i++) {
      this.scarfNodes.push({ x: this.player.x, y: this.player.y - 6 });
    }

    this.parryFx = this.add.image(this.player.x, this.player.y, 'parry_fx').setDepth(16).setVisible(false);

    // ---- ENEMIES & COLLISIONS ----
    this.enemyEntities = [];
    this.enemySpriteGroup = this.physics.add.group();
    this.level.enemies.forEach((e) => {
      const ent = new window.EnemyEntity(this, e.x, e.y, e.type, this.biomeIndex);
      this.enemyEntities.push(ent);
      this.enemySpriteGroup.add(ent.sprite);
    });

    this.bossEntity = new window.EnemyEntity(this, this.level.bossSpawn.x, this.level.bossSpawn.y, 'boss', this.biomeIndex);
    this.enemyEntities.push(this.bossEntity);
    this.enemySpriteGroup.add(this.bossEntity.sprite);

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
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(Math.max(1.0, Math.min(1.45, camW / 820)));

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
    this.afterimageTimer = 0;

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
    this.hardcore = hardcore;
    this.gameStarted = true;
    this.isPaused = false;
    this.physics.resume();
    window.DP_AUDIO.playMusic('explore');
  }

  update(time, delta) {
    if (!this.gameStarted || this.isPaused) return;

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

    // 2D Parallax (horizontal + subtle vertical depth)
    const camX = this.cameras.main.scrollX;
    const camY = this.cameras.main.scrollY;
    this.bg1.tilePositionX = camX * 0.15;
    this.bg1.tilePositionY = camY * 0.08;
    this.bg2.tilePositionX = camX * 0.40;
    this.bg2.tilePositionY = camY * 0.22;

    this.torchSprites.forEach((t) => {
      const f = Math.floor((time * 0.009 + t.phase) % 3);
      t.sp.setTexture(t.isBlue ? `torch_blue_${f}` : `torch_${f}`);
      t.glow.setAlpha((t.isBlue ? 0.16 : 0.13) + Math.sin(time * 0.014 + t.phase) * 0.04);
    });
    this.bannerSprites.forEach((b) => {
      const f = Math.floor((time * 0.002 + b.phase) % 2);
      b.sp.setTexture(`prop_banner_${f}`);
    });
    if (this.portalSprite.visible) {
      this.portalSprite.setTexture(`portal_${Math.floor((time * 0.005) % 2)}`);
    }

    // Timers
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
    this._updateScarf();
    this._updateRoomDiscovery();

    for (let i = this.enemyEntities.length - 1; i >= 0; i--) {
      const e = this.enemyEntities[i];
      if (e.alive) e.update(dt, this.player);
    }

    // Lower-East Boss Arena Trigger
    if (!this.bossFightActive && !this.bossDefeated
      && this.player.x >= this.level.bossArenaStartX
      && this.player.y >= this.level.bossArenaMinY) {
      this._startBossFight();
    }

    this._checkInteractables();
    this._syncHUD();
    window.DP_UI.drawMinimap(this.level, this.player.x, this.player.y);
    window.DP_UI.consumeInputFlags();
  }

  _updateRoomDiscovery() {
    const T = window.DP_LEVEL_GEN.TILE;
    const tx = this.player.x / T;
    const ty = this.player.y / T;
    for (const r of this.level.rooms) {
      if (tx >= r.x && tx <= r.x + r.w && ty >= r.y && ty <= r.y + r.h) {
        if (!r.visited) {
          r.visited = true;
          this.spawnFloatingText(this.player.x, this.player.y - 54, r.name, '#f5d061');
        }
        this.currentRoomId = r.id;
        break;
      }
    }
  }

  _handlePlayerMovement(dtMs) {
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

      this.afterimageTimer -= dtMs;
      if (this.afterimageTimer <= 0) {
        this.afterimageTimer = 55;
        this._spawnAfterimage();
      }
      if (this.hasMutation('acrobat') && Math.random() < 0.4) {
        this._spawnFireTrail(this.player.x, this.player.y + 16);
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
        if (isSecond) this._spawnJumpPuff(this.player.x, this.player.y + 20, 8);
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
      if (!enemy || !enemy.alive || hitSet.has(enemy)) return;
      hitSet.add(enemy);

      let dmg = w.combo[this.comboStep - 1];
      if (this.berserkTimer > 0) dmg = Math.round(dmg * 1.3);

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
        // Crisp Dead Cells combat impact ring!
        this._spawnImpactRing(enemy.sprite.x, enemy.sprite.y, isCrit || this.comboStep === 3 ? 0x69db7c : 0xf5d061);

        if (this.pState.rallyHp > this.pState.hp) {
          const recover = Math.min(this.pState.rallyHp - this.pState.hp, Math.max(4, Math.round(dmg * 0.35)));
          this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + recover);
        }
        if (isBackstab && this.hasMutation('blood_fury')) enemy.applyBleed(4000);
        if (this.comboStep === 3) {
          if (!enemy.isBoss) enemy.sprite.setVelocityX(this.facing * 200);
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
      const isCrit = this.comboResetTimer > 0;
      const arrow = this.playerProjectiles.create(this.player.x + this.facing * 18, this.player.y - 2, 'arrow').setDepth(14);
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
      const ref = this.playerProjectiles.create(reflectedProj.x, reflectedProj.y, 'arrow').setDepth(14).setTint(0xf5d061);
      ref.body.setAllowGravity(false);
      ref.setVelocity(-reflectedProj.body.velocity.x * 1.4, -reflectedProj.body.velocity.y * 1.4);
      ref.setFlipX(ref.body.velocity.x < 0);
      ref.dmg = reflectedProj.dmg * 3;
      ref.isCrit = true;
      reflectedProj.destroy();
    }

    if (attacker && attacker.alive) {
      attacker.stun(P.PARRY_STUN_MS);
      if (off.parryDamage > 0) attacker.takeDamage(off.parryDamage, true, this.facing > 0, false, true);
      if (off.bleedOnParry) attacker.applyBleed(4000);
    }
  }

  _onPlayerProjHitEnemy(proj, enemySp) {
    const enemy = enemySp.entity;
    if (!enemy || !enemy.alive) return;
    const landed = enemy.takeDamage(proj.dmg, proj.isCrit, proj.body.velocity.x > 0, false, true);
    if (landed && proj.isArrow) enemy.embeddedArrows++;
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
    const finalDmg = this.hardcore ? Math.round(amount * 1.5) : amount;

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
    this.spawnBlood(this.player.x, this.player.y, 14);
    this.spawnFloatingText(this.player.x, this.player.y - 30, `-${finalDmg}`, '#e3495b');

    const knockDir = this.player.x >= sourceX ? 1 : -1;
    this.player.setVelocity(knockDir * 190, -170);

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
      window.DP_AUDIO.playMusic('explore');
      this.bossGate.setVisible(false);
      this.bossGate.body.enable = false;
      this.portalSprite.setVisible(true);
      const pInt = this.interactables.find((i) => i.type === 'portal');
      if (pInt) pInt.active = true;
      this.spawnFloatingText(this.player.x, this.player.y - 54, 'СМОТРИТЕЛЬ ПОВЕРЖЕН!', '#f5d061');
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

  _spawnRandomLootItem(x, y) {
    const pool = [
      { slot: 'melee', item: window.DP_DATA.MELEE_WEAPONS.twin_daggers },
      { slot: 'melee', item: window.DP_DATA.MELEE_WEAPONS.heavy_broadsword },
      { slot: 'offhand', item: window.DP_DATA.OFFHAND_WEAPONS.spiked_shield },
      { slot: 'offhand', item: window.DP_DATA.OFFHAND_WEAPONS.hunting_bow }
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
    else if (closest.type === 'merchant') hint = closest.used ? 'Торговец: товар распродан' : '[E] Торговец: Купить Флягу + Оружие (40 золота)';
    else if (closest.type === 'altar') hint = closest.used ? 'Алтарь Мутаций иссяк' : '[E] Алтарь Мутаций (выбрать 1 из 3)';
    else if (closest.type === 'portal') hint = `[E] Войти в Портал (Биом ${this.biomeIndex + 1})`;
    else if (closest.type === 'loot') {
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
      this.pState.hp = Math.min(this.pState.maxHp, this.pState.hp + 30);
      this.pState.elapsedSec = this.elapsedSec;
      this.scene.restart({ biomeIndex: this.biomeIndex + 1, carryState: this.pState, hardcore: this.hardcore });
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
      if (this.heroAnimTimer > 95) {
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
    const ring = this.add.circle(x, y, 16, 0x000000, 0).setStrokeStyle(3, color, 0.9).setDepth(22);
    this.tweens.add({
      targets: ring,
      scale: 2.6,
      alpha: 0,
      duration: 210,
      onComplete: () => ring.destroy()
    });
  }

  _spawnAfterimage() {
    const ghost = this.add.image(this.player.x, this.player.y, this.player.texture.key)
      .setFlipX(this.player.flipX)
      .setDepth(13)
      .setAlpha(0.42)
      .setTint(0x9c8a7e);
    this.tweens.add({ targets: ghost, alpha: 0, duration: 180, onComplete: () => ghost.destroy() });
  }

  _updateScarf() {
    const anchorX = this.player.x - this.facing * 6;
    const anchorY = this.player.y - 6;
    this.scarfNodes[0].x = anchorX;
    this.scarfNodes[0].y = anchorY;

    const windX = -this.facing * 2.2;
    for (let i = 1; i < this.scarfNodes.length; i++) {
      const prev = this.scarfNodes[i - 1];
      const cur = this.scarfNodes[i];
      cur.x += (prev.x + windX - cur.x) * 0.4;
      cur.y += (prev.y + Math.sin(this.time.now * 0.011 + i) * 1.1 - cur.y) * 0.4;
    }

    this.scarfGraphics.clear();
    for (let i = 0; i < this.scarfNodes.length - 1; i++) {
      const a = this.scarfNodes[i];
      const b = this.scarfNodes[i + 1];
      const w = Math.max(2, 6 - i * 0.6);
      this.scarfGraphics.lineStyle(w + 2, 0x140b12, 1);
      this.scarfGraphics.lineBetween(a.x, a.y, b.x, b.y);
      this.scarfGraphics.lineStyle(w, i < 2 ? 0xe3495b : 0xb8253b, 1);
      this.scarfGraphics.lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  _spawnJumpPuff(x, y, count = 8) {
    const p = this.add.particles(x, y, 'pixel_dot', {
      speed: { min: 25, max: 80 },
      angle: { min: 155, max: 385 },
      scale: { start: 1.3, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: 0xe8dcc8,
      lifespan: 250,
      emitting: false
    }).setDepth(16);
    p.explode(count);
    this.time.delayedCall(280, () => p.destroy());
  }

  _spawnFireTrail(x, y) {
    const f = this.add.circle(x, y, 7, 0xe8590c, 0.72).setDepth(13);
    this.tweens.add({ targets: f, alpha: 0, scale: 0.2, duration: 280, onComplete: () => f.destroy() });
  }

  spawnBlood(x, y, count = 14) {
    const p = this.add.particles(x, y, 'pixel_dot', {
      speed: { min: 65, max: 240 },
      angle: { min: 175, max: 365 },
      gravityY: 540,
      scale: { start: 1.5, end: 0.4 },
      tint: [0x9e151f, 0xd62828, 0x6b0b12, 0xb8141f],
      lifespan: 480,
      emitting: false
    }).setDepth(18);
    p.explode(count);
    this.time.delayedCall(520, () => p.destroy());
  }

  spawnFloatingText(x, y, msg, color = '#f8f5ef') {
    const txt = this.add.text(x, y, msg, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color,
      stroke: '#140b12',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(30);
    this.tweens.add({
      targets: txt,
      y: y - 30,
      alpha: 0,
      duration: 740,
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
  const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#241320',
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
    (hardcore) => {
      const sc = game.scene.getScene('GameScene');
      if (sc) sc.startGame(hardcore);
    },
    () => {},
    () => {
      window.DP_AUDIO.stopMusic();
      const sc = game.scene.getScene('GameScene');
      if (sc) sc.scene.restart({ biomeIndex: 1, carryState: null, hardcore: sc.hardcore });
    },
    (mut) => window.DP_SCENE && window.DP_SCENE.applySelectedMutation(mut),
    () => {
      window.DP_AUDIO.stopMusic();
      const sc = game.scene.getScene('GameScene');
      if (sc) sc.scene.restart({ biomeIndex: 1, carryState: null, hardcore: false });
    }
  );
});
