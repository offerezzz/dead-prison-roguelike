// DEAD PRISON — 9 Unique Mobs & 3 Bosses with Natural Spacing & Reach (v2.6)

class EnemyEntity {
  constructor(scene, x, y, type, biomeScale = 1) {
    this.scene = scene;
    this.type = type;
    const base = window.DP_DATA.ENEMIES[type];
    this.cfg = base;
    this.isBoss = !!base.isBoss;
    const scaleMult = this.isBoss ? 1 : (1 + (biomeScale - 1) * 0.3);
    this.maxHp = Math.round(base.hp * scaleMult);
    this.hp = this.maxHp;
    this.damage = Math.round(base.damage * (1 + (biomeScale - 1) * 0.15));
    this.speed = base.speed;

    this.state = 'PATROL';
    this.stateTimer = 0;
    this.attackCooldown = 0;
    this.facing = -1;
    this.patrolOriginX = x;
    this.patrolDir = 1;
    this.animTimer = 0;
    this.animFrame = 0;
    this.alive = true;

    this.stunTimer = 0;
    this.rootTimer = 0;
    this.bleedTimer = 0;
    this.bleedTick = 0;
    this.blockCooldown = 0;
    this.embeddedArrows = 0;
    this.bossPatternIdx = 0;

    const wantKey = this.isBoss ? `${this.type}_idle_0` : `enemy_${type}_0`;
    const texKey = scene.textures.exists(wantKey) ? wantKey : 'enemy_zombie_0';
    this.sprite = scene.physics.add.sprite(x, y, texKey);
    this.sprite.setDepth(12);
    this.sprite.entity = this;

    if (this.isBoss) {
      this.sprite.body.setSize(44, 72);
      this.sprite.body.setOffset(16, 12);
      this.sprite.setCollideWorldBounds(true);
    } else if (base.flying) {
      this.sprite.body.setAllowGravity(false);
      this.sprite.body.setSize(34, 28);
    } else if (type === 'rat') {
      this.sprite.body.setSize(28, 20);
      this.sprite.body.setOffset(6, 8);
      this.sprite.setCollideWorldBounds(true);
    } else {
      this.sprite.body.setSize(26, 38);
      this.sprite.body.setOffset(10, 8);
      this.sprite.setCollideWorldBounds(true);
    }

    this.bang = scene.add.image(x, y - (this.isBoss ? 56 : 32), 'telegraph_bang').setDepth(25).setVisible(false);
    this.stunStars = [
      scene.add.image(x, y - 34, 'stun_star').setDepth(25).setVisible(false),
      scene.add.image(x, y - 34, 'stun_star').setDepth(25).setVisible(false)
    ];

    if (!this.isBoss) {
      this.hpBg = scene.add.rectangle(x, y - 26, 34, 5, 0x140b12).setDepth(22);
      this.hpFill = scene.add.rectangle(x - 16, y - 26, 32, 3, 0xd63638).setOrigin(0, 0.5).setDepth(23);
    }
  }

  _isReady() {
    return !!(this.alive && this.sprite && this.sprite.active && this.sprite.body);
  }

  _setTexSafe(key) {
    if (this._isReady() && this.scene.textures.exists(key)) this.sprite.setTexture(key);
  }

  update(dt, player) {
    if (!this._isReady()) return;
    const dtMs = dt * 1000;

    if (this.bleedTimer > 0) {
      this.bleedTimer -= dtMs;
      this.bleedTick += dtMs;
      if (this.bleedTick >= 1000) {
        this.bleedTick -= 1000;
        this.takeDamage(5, false, false, true);
        if (!this._isReady()) return;
      }
    }
    if (this.rootTimer > 0) this.rootTimer -= dtMs;
    if (this.attackCooldown > 0) this.attackCooldown -= dtMs;
    if (this.blockCooldown > 0) this.blockCooldown -= dtMs;

    const sx = this.sprite.x;
    const sy = this.sprite.y;
    const headY = sy - (this.isBoss ? 58 : (this.type === 'rat' ? 22 : 34));
    this.bang.setPosition(sx, headY);
    if (this.hpBg) {
      this.hpBg.setPosition(sx, headY + 6);
      this.hpFill.setPosition(sx - 16, headY + 6);
      this.hpFill.width = Math.max(0, 32 * (this.hp / this.maxHp));
    }

    if (this.state === 'STUNNED') {
      this.stunTimer -= dtMs;
      this.sprite.setVelocityX(0);
      if (this.cfg.flying) this.sprite.setVelocityY(0);
      this.bang.setVisible(false);
      this.sprite.setTint(0xc8d8eb);
      const t = this.scene.time.now * 0.008;
      this.stunStars.forEach((st, i) => {
        const ang = t + i * Math.PI;
        st.setVisible(true).setPosition(sx + Math.cos(ang) * 15, headY + Math.sin(ang) * 4);
      });
      if (this.stunTimer <= 0) {
        this.sprite.clearTint();
        this.stunStars.forEach((st) => st.setVisible(false));
        this.state = 'ALERT';
      }
      return;
    }

    const dx = player.x - sx;
    const dy = player.y - sy;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const dist = Math.hypot(dx, dy);

    if (this.isBoss && !this.scene.bossFightActive) {
      this.sprite.setVelocityX(0);
      return;
    }

    this.animTimer += dtMs;
    if (this.animTimer > 165 && this.state !== 'ATTACK' && this.state !== 'WINDUP') {
      this.animTimer = 0;
      if (this.isBoss) {
        this.animFrame = 1 - this.animFrame;
        this._setTexSafe(`${this.type}_idle_${this.animFrame}`);
      } else {
        this.animFrame = (this.animFrame + 1) % 4;
        this._setTexSafe(`enemy_${this.type}_${this.animFrame}`);
      }
    }

    const speedMult = (this.isBoss && this.hp < this.maxHp * 0.5) ? 1.25 : 1.0;

    if (this.state === 'PATROL') {
      this.bang.setVisible(false);
      if (this.rootTimer > 0) {
        this.sprite.setVelocityX(0);
      } else if (this.cfg.flying) {
        this.sprite.setVelocityX(this.patrolDir * this.speed * 0.5);
        this.sprite.setVelocityY(Math.sin(this.scene.time.now * 0.004) * 32);
      } else {
        this.sprite.setVelocityX(this.patrolDir * this.speed * 0.55);
      }
      if (Math.abs(sx - this.patrolOriginX) > 95) this.patrolDir *= -1;
      this.facing = this.patrolDir;
      this.sprite.setFlipX(this.facing > 0);

      if (dist < this.cfg.detectRange && absDy < 165) {
        this.state = 'ALERT';
      }
    } else if (this.state === 'ALERT') {
      this.bang.setVisible(false);
      this.facing = dx >= 0 ? 1 : -1;
      this.sprite.setFlipX(this.facing > 0);

      if (dist > this.cfg.detectRange * 1.45 && !this.isBoss) {
        this.state = 'PATROL';
        return;
      }

      // Maintain comfortable striking distance instead of crowding right on top of the player!
      const stopDist = this.cfg.ranged ? this.cfg.range * 0.85 : Math.max(46, this.cfg.range * 0.82);

      if (this.rootTimer > 0) {
        this.sprite.setVelocityX(0);
        if (this.cfg.flying) this.sprite.setVelocityY(0);
      } else if (this.cfg.flying) {
        const hoverY = player.y - 54;
        const ang = Math.atan2(hoverY - sy, dx);
        this.sprite.setVelocity(Math.cos(ang) * this.speed, Math.sin(ang) * this.speed);
      } else if (this.cfg.ranged && absDx < 125) {
        this.sprite.setVelocityX(-this.facing * this.speed * 0.78);
      } else if (!this.cfg.ranged && absDx < 36) {
        // Slightly step back if player rolled right into our torso
        this.sprite.setVelocityX(-this.facing * this.speed * 0.45);
      } else if (absDx > stopDist) {
        this.sprite.setVelocityX(this.facing * this.speed * speedMult);
      } else {
        this.sprite.setVelocityX(0);
      }

      // Check horizontal range & vertical alignment separately so slight Y offsets don't force hugging!
      const maxVert = this.cfg.flying ? 150 : (this.isBoss ? 110 : 72);
      const inStrikeRange = this.cfg.flying
        ? (dist <= this.cfg.range)
        : (absDx <= this.cfg.range && absDy <= maxVert);

      if (inStrikeRange && this.attackCooldown <= 0) {
        this.state = 'WINDUP';
        this.stateTimer = window.DP_DATA.PHYSICS.TELEGRAPH_MS;
        this.sprite.setVelocityX(0);
        if (this.cfg.flying) this.sprite.setVelocityY(0);
        if (this.isBoss) this._setTexSafe(`${this.type}_windup`);
        this.bang.setVisible(true);
        this.sprite.setTint(0xffe066);
      }
    } else if (this.state === 'WINDUP') {
      this.stateTimer -= dtMs;
      this.sprite.setVelocityX(0);
      this.bang.y = headY + Math.sin(this.scene.time.now * 0.04) * 2;
      if (this.stateTimer <= 0) {
        this.bang.setVisible(false);
        this.sprite.clearTint();
        this.state = 'ATTACK';
        this._executeAttack(player);
      }
    } else if (this.state === 'ATTACK') {
      this.stateTimer -= dtMs;
      if (this.stateTimer <= 0) {
        this._setTexSafe(this.isBoss ? `${this.type}_idle_0` : `enemy_${this.type}_0`);
        this.state = 'ALERT';
        this.attackCooldown = this.isBoss
          ? (this.hp < this.maxHp * 0.5 ? 720 : 1080)
          : (this.cfg.ranged ? 1500 : (this.type === 'rat' ? 880 : 1100));
      }
    }
  }

  _executeAttack(player) {
    if (!this._isReady()) return;
    const sx = this.sprite.x;
    const sy = this.sprite.y;

    if (this.isBoss) {
      this._setTexSafe(`${this.type}_attack`);
      const pattern = this.bossPatternIdx % 3;
      this.bossPatternIdx++;

      if (this.type === 'boss_warden') {
        if (pattern === 0) {
          this.stateTimer = 360;
          this.sprite.setVelocityX(this.facing * 170);
          this.scene.spawnEnemyStrike(this, sx + this.facing * 62, sy, 98, 74, this.damage);
        } else if (pattern === 1) {
          this.stateTimer = 430;
          this.sprite.setVelocityX(this.facing * 350);
          this.scene.spawnEnemyStrike(this, sx + this.facing * 52, sy, 86, 58, this.damage);
        } else {
          this.stateTimer = 360;
          this.sprite.setVelocityX(0);
          this.scene.spawnEnemyProjectile(this, sx + this.facing * 38, sy + 10, this.facing * 330, 0, this.damage, 0xe8590c, 'arrow');
        }
        window.DP_AUDIO.playSFX('slash3');
        return;
      }

      if (this.type === 'boss_alchemist') {
        if (pattern === 0) {
          this.stateTimer = 380;
          [-70, 0, 70].forEach((vy) => {
            this.scene.spawnEnemyProjectile(this, sx + this.facing * 32, sy, this.facing * 280, vy, this.damage * 0.85, 0x69db7c, 'toxic_orb');
          });
          window.DP_AUDIO.playSFX('bow');
        } else if (pattern === 1) {
          this.stateTimer = 480;
          this.sprite.setVelocity(this.facing * 230, -340);
          this.scene.time.delayedCall(260, () => {
            if (this._isReady()) {
              this.scene.spawnEnemyStrike(this, this.sprite.x, this.sprite.y + 16, 124, 58, this.damage);
              this.scene.cameras.main.shake(120, 0.006);
              window.DP_AUDIO.playSFX('explosion');
            }
          });
        } else {
          this.stateTimer = 360;
          this.scene.spawnEnemyProjectile(this, sx - 28, sy + 16, -260, 0, this.damage * 0.8, 0x51cf66, 'toxic_orb');
          this.scene.spawnEnemyProjectile(this, sx + 28, sy + 16, 260, 0, this.damage * 0.8, 0x51cf66, 'toxic_orb');
          window.DP_AUDIO.playSFX('slash3');
        }
        return;
      }

      if (this.type === 'boss_timekeeper') {
        if (pattern === 0) {
          this.stateTimer = 340;
          [-95, 0, 95].forEach((vy) => {
            this.scene.spawnEnemyProjectile(this, sx + this.facing * 28, sy - 6, this.facing * 360, vy, this.damage * 0.75, 0x74c0fc, 'shuriken');
          });
          window.DP_AUDIO.playSFX('bow');
        } else if (pattern === 1) {
          this.stateTimer = 380;
          const targetX = Phaser.Math.Clamp(player.x - this.facing * 64, this.scene.level.bossArenaStartX + 30, this.scene.level.worldWidth - 100);
          this.sprite.setPosition(targetX, player.y - 12);
          this.facing = player.x >= this.sprite.x ? 1 : -1;
          this.sprite.setFlipX(this.facing > 0);
          this.scene.spawnEnemyStrike(this, this.sprite.x + this.facing * 48, this.sprite.y, 88, 64, this.damage);
          window.DP_AUDIO.playSFX('slash3');
        } else {
          this.stateTimer = 420;
          this.sprite.setVelocityX(this.facing * 410);
          this.scene.spawnEnemyStrike(this, sx + this.facing * 52, sy, 90, 58, this.damage);
          window.DP_AUDIO.playSFX('slash2');
        }
        return;
      }
    }

    this._setTexSafe(`enemy_${this.type}_atk`);

    switch (this.type) {
      case 'zombie': {
        this.stateTimer = 420;
        if (this.rootTimer <= 0) this.sprite.setVelocityX(this.facing * 165);
        this.scene.spawnEnemyStrike(this, sx + this.facing * 36, sy, 58, 42, this.damage);
        window.DP_AUDIO.playSFX('slash1');
        this.scene.time.delayedCall(210, () => {
          if (this._isReady() && this.state === 'ATTACK') {
            if (this.rootTimer <= 0) this.sprite.setVelocityX(this.facing * 150);
            this.scene.spawnEnemyStrike(this, this.sprite.x + this.facing * 38, this.sprite.y, 62, 44, this.damage);
            window.DP_AUDIO.playSFX('slash2');
          }
        });
        break;
      }

      case 'archer': {
        this.stateTimer = 300;
        const dx = player.x - sx;
        const dy = player.y - sy;
        const len = Math.max(1, Math.hypot(dx, dy));
        this.scene.spawnEnemyProjectile(this, sx + this.facing * 18, sy - 4, (dx / len) * 295, (dy / len) * 295, this.damage, 0xf2ca52, 'arrow');
        if (this.rootTimer <= 0 && Math.abs(dx) < 145) {
          this.sprite.setVelocity(-this.facing * 135, -140);
        }
        window.DP_AUDIO.playSFX('bow');
        break;
      }

      case 'knight': {
        this.stateTimer = 360;
        if (this.rootTimer <= 0) this.sprite.setVelocityX(this.facing * 190);
        this.scene.spawnEnemyStrike(this, sx + this.facing * 44, sy, 76, 50, this.damage);
        window.DP_AUDIO.playSFX('slash3');
        break;
      }

      case 'gargoyle': {
        this.stateTimer = 440;
        const ang = Math.atan2(player.y - sy, player.x - sx);
        this.sprite.setVelocity(Math.cos(ang) * 270, Math.sin(ang) * 270);
        this.scene.spawnEnemyStrike(this, sx + Math.cos(ang) * 32, sy + Math.sin(ang) * 32, 52, 46, this.damage);
        window.DP_AUDIO.playSFX('slash2');
        this.scene.time.delayedCall(240, () => {
          if (this._isReady() && this.state === 'ATTACK') {
            this.sprite.setVelocity(-this.facing * 110, -160);
          }
        });
        break;
      }

      case 'executioner': {
        this.stateTimer = 500;
        if (this.rootTimer <= 0) this.sprite.setVelocity(this.facing * 130, -250);
        this.scene.time.delayedCall(280, () => {
          if (this._isReady() && this.state === 'ATTACK') {
            this.scene.spawnEnemyStrike(this, this.sprite.x, this.sprite.y + 8, 96, 46, this.damage);
            this.scene.spawnEnemyProjectile(this, this.sprite.x - 22, this.sprite.y + 8, -210, 0, Math.round(this.damage * 0.65), 0x69db7c, 'toxic_orb');
            this.scene.spawnEnemyProjectile(this, this.sprite.x + 22, this.sprite.y + 8, 210, 0, Math.round(this.damage * 0.65), 0x69db7c, 'toxic_orb');
            this.scene.cameras.main.shake(90, 0.005);
            window.DP_AUDIO.playSFX('explosion');
          }
        });
        break;
      }

      case 'goblin': {
        this.stateTimer = 340;
        this.scene.spawnEnemyBomb(this, sx + this.facing * 14, sy - 8, this.facing * 235, -265, this.damage);
        if (this.rootTimer <= 0) this.sprite.setVelocityX(-this.facing * 110);
        window.DP_AUDIO.playSFX('slash1');
        break;
      }

      case 'rat': {
        this.stateTimer = 360;
        if (this.rootTimer <= 0) this.sprite.setVelocityX(this.facing * 305);
        this.scene.spawnEnemyStrike(this, sx + this.facing * 28, sy + 4, 52, 26, this.damage);
        window.DP_AUDIO.playSFX('roll');
        break;
      }

      case 'barbarian': {
        this.stateTimer = 460;
        if (this.rootTimer <= 0) this.sprite.setVelocity(this.facing * 220, -290);
        this.scene.time.delayedCall(190, () => {
          if (this._isReady() && this.state === 'ATTACK') {
            this.scene.spawnEnemyStrike(this, this.sprite.x + this.facing * 36, this.sprite.y, 76, 56, this.damage);
            window.DP_AUDIO.playSFX('slash3');
          }
        });
        break;
      }

      case 'paladin': {
        this.stateTimer = 380;
        this.scene.spawnEnemyStrike(this, sx + this.facing * 42, sy, 70, 50, this.damage);
        this.scene.spawnEnemyProjectile(this, sx + this.facing * 32, sy + 6, this.facing * 285, 0, Math.round(this.damage * 0.8), 0xffe066, 'shuriken');
        window.DP_AUDIO.playSFX('slash3');
        break;
      }

      default: {
        this.stateTimer = 300;
        this.scene.spawnEnemyStrike(this, sx + this.facing * 34, sy, 58, 44, this.damage);
        window.DP_AUDIO.playSFX('slash1');
      }
    }
  }

  stun(durationMs) {
    if (!this._isReady()) return;
    this.state = 'STUNNED';
    this.stunTimer = durationMs;
    this.blockCooldown = Math.max(this.blockCooldown, 3000);
    this.bang.setVisible(false);
    this.sprite.setVelocityX(-this.facing * 120);
    this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 42, 'ОГЛУШЁН!', '#f5d061');
  }

  root(durationMs) {
    if (!this._isReady()) return;
    this.rootTimer = Math.max(this.rootTimer, durationMs);
    this.sprite.setVelocityX(0);
    this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 36, 'КАПКАН!', '#e87a1a');
  }

  applyBleed(durationMs = 4000) {
    if (!this.alive) return;
    this.bleedTimer = Math.max(this.bleedTimer, durationMs);
  }

  takeDamage(amount, isCrit = false, fromPlayerFacingRight = true, isDot = false, shieldBreak = false) {
    if (!this._isReady()) return false;

    let dmg = Math.round(amount);

    const canBlock = this.cfg.shielded && !isDot && this.blockCooldown <= 0
      && this.state !== 'STUNNED' && this.state !== 'WINDUP' && this.state !== 'ATTACK';

    if (canBlock) {
      const attackerInFront = (fromPlayerFacingRight && this.facing === -1) || (!fromPlayerFacingRight && this.facing === 1);
      if (attackerInFront) {
        if (shieldBreak) {
          this.blockCooldown = 3600;
          this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 44, 'ПРОБИТИЕ!', '#ffd43b');
        } else {
          this.blockCooldown = 3200;
          dmg = Math.max(4, Math.round(dmg * 0.25));
          this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 32, `БЛОК (-${dmg})`, '#cbd5e1');
          window.DP_AUDIO.playSFX('parry');
        }
      }
    }

    this.hp -= dmg;
    this.scene.spawnBlood(this.sprite.x, this.sprite.y, isCrit ? 18 : 10);
    this.scene.spawnFloatingText(
      this.sprite.x + Phaser.Math.Between(-10, 10),
      this.sprite.y - (this.isBoss ? 48 : 28),
      isCrit ? `${dmg}!` : `${dmg}`,
      isDot ? '#e3495b' : (isCrit ? '#f5b800' : '#f8f5ef')
    );

    if (!isDot) {
      this.sprite.setTintFill(0xffffff);
      this.scene.time.delayedCall(75, () => {
        if (this._isReady() && this.state !== 'STUNNED') this.sprite.clearTint();
      });
    }

    if (this.scene.hasMutation('executioner') && this.hp > 0) {
      const threshold = this.isBoss ? 0.08 : 0.15;
      if (this.hp / this.maxHp <= threshold) {
        this.hp = 0;
        this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 52, 'КАЗНЬ!', '#d94141');
      }
    }

    if (this.isBoss) {
      window.DP_UI.updateBossBar(this.hp, this.maxHp);
    }

    if (this.hp <= 0) {
      this.die();
    }
    return true;
  }

  die() {
    if (!this.alive) return;
    this.alive = false;
    this.state = 'DEAD';
    const ex = this.sprite ? this.sprite.x : 0;
    const ey = this.sprite ? this.sprite.y : 0;
    this.scene.spawnBlood(ex, ey, this.isBoss ? 48 : 20);
    window.DP_AUDIO.playSFX('kill');

    if (this.embeddedArrows > 0) {
      this.scene.returnBowArrows(this.embeddedArrows);
      this.embeddedArrows = 0;
    }

    this.scene.spawnDrops(ex, ey, this.cfg.gold, this.cfg.cells, !!this.cfg.elite);
    this.scene.onEnemyKilled(this);

    if (this.bang) this.bang.destroy();
    this.stunStars.forEach((st) => st && st.destroy());
    if (this.hpBg) this.hpBg.destroy();
    if (this.hpFill) this.hpFill.destroy();
    if (this.sprite) this.sprite.destroy();
  }
}

window.EnemyEntity = EnemyEntity;
