// DEAD PRISON — Enemy & 3 Unique Bosses AI FSM
// Boss 1: Abyss Warden (flaming cleave, dash thrust, flame wave)
// Boss 2: Plague Alchemist (3-way acid lob, toxic leap slam, poison nova)
// Boss 3: Time Keeper (3-shuriken fan, teleport blink-slash behind player, blade dash)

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
    this.embeddedArrows = 0;
    this.bossPatternIdx = 0;

    const texKey = this.isBoss ? `${this.type}_idle_0` : `enemy_${type}_0`;
    this.sprite = scene.physics.add.sprite(x, y, texKey);
    this.sprite.setDepth(12);
    this.sprite.entity = this;

    if (this.isBoss) {
      this.sprite.body.setSize(44, 72);
      this.sprite.body.setOffset(14, 10);
      this.sprite.setCollideWorldBounds(true);
    } else if (base.flying) {
      this.sprite.body.setAllowGravity(false);
      this.sprite.body.setSize(34, 28);
    } else {
      this.sprite.body.setSize(26, 36);
      this.sprite.body.setOffset(8, 4);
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

  update(dt, player) {
    if (!this.alive) return;
    const dtMs = dt * 1000;

    if (this.bleedTimer > 0) {
      this.bleedTimer -= dtMs;
      this.bleedTick += dtMs;
      if (this.bleedTick >= 1000) {
        this.bleedTick -= 1000;
        this.takeDamage(5, false, false, true);
        if (!this.alive) return;
      }
    }
    if (this.rootTimer > 0) this.rootTimer -= dtMs;
    if (this.attackCooldown > 0) this.attackCooldown -= dtMs;

    const sx = this.sprite.x;
    const sy = this.sprite.y;
    const headY = sy - (this.isBoss ? 58 : 34);
    this.bang.setPosition(sx, headY);
    if (this.hpBg) {
      this.hpBg.setPosition(sx, sy - 26);
      this.hpFill.setPosition(sx - 16, sy - 26);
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
    const dist = Math.hypot(dx, dy);

    if (this.isBoss && !this.scene.bossFightActive) {
      this.sprite.setVelocityX(0);
      return;
    }

    this.animTimer += dtMs;
    if (this.animTimer > 170 && this.state !== 'ATTACK' && this.state !== 'WINDUP') {
      this.animTimer = 0;
      if (this.isBoss) {
        this.animFrame = 1 - this.animFrame;
        this.sprite.setTexture(`${this.type}_idle_${this.animFrame}`);
      } else {
        this.animFrame = (this.animFrame + 1) % 4;
        this.sprite.setTexture(`enemy_${this.type}_${this.animFrame}`);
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

      if (dist < this.cfg.detectRange && Math.abs(dy) < 160) {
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

      if (this.rootTimer > 0) {
        this.sprite.setVelocityX(0);
        if (this.cfg.flying) this.sprite.setVelocityY(0);
      } else if (this.cfg.flying) {
        const angle = Math.atan2(dy - 14, dx);
        this.sprite.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
      } else if (this.cfg.ranged && dist < 130) {
        this.sprite.setVelocityX(-this.facing * this.speed * 0.65);
      } else if (Math.abs(dx) > this.cfg.range * 0.85) {
        this.sprite.setVelocityX(this.facing * this.speed * speedMult);
      } else {
        this.sprite.setVelocityX(0);
      }

      if (dist <= this.cfg.range && this.attackCooldown <= 0) {
        this.state = 'WINDUP';
        this.stateTimer = window.DP_DATA.PHYSICS.TELEGRAPH_MS;
        this.sprite.setVelocityX(0);
        if (this.cfg.flying) this.sprite.setVelocityY(0);
        if (this.isBoss) this.sprite.setTexture(`${this.type}_windup`);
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
        this.sprite.setTexture(this.isBoss ? `${this.type}_idle_0` : `enemy_${this.type}_0`);
        this.state = 'ALERT';
        this.attackCooldown = this.isBoss ? (this.hp < this.maxHp * 0.5 ? 720 : 1080) : (this.cfg.ranged ? 1450 : 1000);
      }
    }
  }

  _executeAttack(player) {
    const sx = this.sprite.x;
    const sy = this.sprite.y;

    if (this.isBoss) {
      this.sprite.setTexture(`${this.type}_attack`);
      const pattern = this.bossPatternIdx % 3;
      this.bossPatternIdx++;

      if (this.type === 'boss_warden') {
        // BOSS 1: Abyss Warden
        if (pattern === 0) {
          this.stateTimer = 360;
          this.sprite.setVelocityX(this.facing * 165);
          this.scene.spawnEnemyStrike(this, sx + this.facing * 54, sy, 88, 72, this.damage);
        } else if (pattern === 1) {
          this.stateTimer = 430;
          this.sprite.setVelocityX(this.facing * 350);
          this.scene.spawnEnemyStrike(this, sx + this.facing * 44, sy, 76, 56, this.damage);
        } else {
          this.stateTimer = 360;
          this.sprite.setVelocityX(0);
          this.scene.spawnEnemyProjectile(this, sx + this.facing * 36, sy + 10, this.facing * 330, 0, this.damage, 0xe8590c, 'arrow');
        }
        window.DP_AUDIO.playSFX('slash3');
        return;
      }

      if (this.type === 'boss_alchemist') {
        // BOSS 2: Plague Alchemist
        if (pattern === 0) {
          // 3-way toxic orb volley!
          this.stateTimer = 380;
          [-70, 0, 70].forEach((vy) => {
            this.scene.spawnEnemyProjectile(this, sx + this.facing * 32, sy, this.facing * 290, vy, this.damage * 0.85, 0x69db7c, 'toxic_orb');
          });
          window.DP_AUDIO.playSFX('bow');
        } else if (pattern === 1) {
          // Toxic leap slam!
          this.stateTimer = 480;
          this.sprite.setVelocity(this.facing * 240, -340);
          this.scene.time.delayedCall(260, () => {
            if (this.alive) {
              this.scene.spawnEnemyStrike(this, this.sprite.x, this.sprite.y + 16, 118, 56, this.damage);
              this.scene.cameras.main.shake(120, 0.006);
              window.DP_AUDIO.playSFX('explosion');
            }
          });
        } else {
          // Poison twin wave left & right!
          this.stateTimer = 360;
          this.scene.spawnEnemyProjectile(this, sx - 28, sy + 16, -260, 0, this.damage * 0.8, 0x51cf66, 'toxic_orb');
          this.scene.spawnEnemyProjectile(this, sx + 28, sy + 16, 260, 0, this.damage * 0.8, 0x51cf66, 'toxic_orb');
          window.DP_AUDIO.playSFX('slash3');
        }
        return;
      }

      if (this.type === 'boss_timekeeper') {
        // BOSS 3: Time Keeper
        if (pattern === 0) {
          // Rapid 3-shuriken fan!
          this.stateTimer = 340;
          [-95, 0, 95].forEach((vy) => {
            this.scene.spawnEnemyProjectile(this, sx + this.facing * 28, sy - 6, this.facing * 370, vy, this.damage * 0.75, 0x74c0fc, 'shuriken');
          });
          window.DP_AUDIO.playSFX('bow');
        } else if (pattern === 1) {
          // Teleport blink behind player + immediate back-slash!
          this.stateTimer = 380;
          const targetX = Phaser.Math.Clamp(player.x - this.facing * 58, this.scene.level.bossArenaStartX + 30, this.scene.level.worldWidth - 100);
          this.sprite.setPosition(targetX, player.y - 12);
          this.facing = player.x >= this.sprite.x ? 1 : -1;
          this.sprite.setFlipX(this.facing > 0);
          this.scene.spawnEnemyStrike(this, this.sprite.x + this.facing * 44, this.sprite.y, 82, 62, this.damage);
          window.DP_AUDIO.playSFX('slash3');
        } else {
          // High-speed chronoblade dash!
          this.stateTimer = 420;
          this.sprite.setVelocityX(this.facing * 430);
          this.scene.spawnEnemyStrike(this, sx + this.facing * 48, sy, 86, 56, this.damage);
          window.DP_AUDIO.playSFX('slash2');
        }
        return;
      }
    }

    this.sprite.setTexture(`enemy_${this.type}_atk`);
    if (this.cfg.ranged) {
      this.stateTimer = 280;
      const dx = player.x - sx;
      const dy = player.y - sy;
      const len = Math.max(1, Math.hypot(dx, dy));
      this.scene.spawnEnemyProjectile(this, sx + this.facing * 18, sy - 4, (dx / len) * 300, (dy / len) * 300, this.damage, 0xf2ca52, 'arrow');
      window.DP_AUDIO.playSFX('bow');
    } else {
      this.stateTimer = 300;
      if (this.rootTimer <= 0) {
        this.sprite.setVelocityX(this.facing * (this.cfg.flying ? 210 : 165));
      }
      const hitW = this.cfg.elite ? 74 : 52;
      this.scene.spawnEnemyStrike(this, sx + this.facing * 28, sy, hitW, 44, this.damage);
      window.DP_AUDIO.playSFX(this.cfg.elite ? 'slash3' : 'slash1');
    }
  }

  stun(durationMs) {
    if (!this.alive) return;
    this.state = 'STUNNED';
    this.stunTimer = durationMs;
    this.bang.setVisible(false);
    this.sprite.setVelocityX(-this.facing * 120);
    this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 42, 'ОГЛУШЁН!', '#f5d061');
  }

  root(durationMs) {
    if (!this.alive) return;
    this.rootTimer = Math.max(this.rootTimer, durationMs);
    this.sprite.setVelocityX(0);
    this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 36, 'КАПКАН!', '#e87a1a');
  }

  applyBleed(durationMs = 4000) {
    this.bleedTimer = Math.max(this.bleedTimer, durationMs);
  }

  takeDamage(amount, isCrit = false, fromPlayerFacingRight = true, isDot = false, shieldBreak = false) {
    if (!this.alive) return false;

    if (this.cfg.shielded && !isDot && !shieldBreak && this.state !== 'STUNNED') {
      const attackerInFront = (fromPlayerFacingRight && this.facing === -1) || (!fromPlayerFacingRight && this.facing === 1);
      if (attackerInFront) {
        this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 30, 'БЛОК!', '#cbd5e1');
        window.DP_AUDIO.playSFX('parry');
        return false;
      }
    }

    const dmg = Math.round(amount);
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
        if (this.alive && this.state !== 'STUNNED') this.sprite.clearTint();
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
    this.scene.spawnBlood(this.sprite.x, this.sprite.y, this.isBoss ? 48 : 20);

    if (this.embeddedArrows > 0) {
      this.scene.returnBowArrows(this.embeddedArrows);
      this.embeddedArrows = 0;
    }

    this.scene.spawnDrops(this.sprite.x, this.sprite.y, this.cfg.gold, this.cfg.cells, !!this.cfg.elite);
    this.scene.onEnemyKilled(this);

    this.bang.destroy();
    this.stunStars.forEach((st) => st.destroy());
    if (this.hpBg) this.hpBg.destroy();
    if (this.hpFill) this.hpFill.destroy();
    this.sprite.destroy();
  }
}

window.EnemyEntity = EnemyEntity;
