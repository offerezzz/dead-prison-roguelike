// DEAD PRISON — Enemy & Boss AI FSM with Multi-Frame Animations
// States: PATROL -> ALERT -> WINDUP (!) -> ATTACK -> STUNNED -> DEAD

class EnemyEntity {
  constructor(scene, x, y, type, biomeScale = 1) {
    this.scene = scene;
    this.type = type;
    const base = window.DP_DATA.ENEMIES[type];
    this.cfg = base;
    this.isBoss = !!base.isBoss;
    this.maxHp = Math.round(base.hp * (1 + (biomeScale - 1) * 0.35));
    this.hp = this.maxHp;
    this.damage = Math.round(base.damage * (1 + (biomeScale - 1) * 0.2));
    this.speed = base.speed;

    // FSM state
    this.state = 'PATROL';
    this.stateTimer = 0;
    this.attackCooldown = 0;
    this.facing = -1;
    this.patrolOriginX = x;
    this.patrolDir = 1;
    this.animTimer = 0;
    this.animFrame = 0;
    this.alive = true;

    // Status effects
    this.stunTimer = 0;
    this.rootTimer = 0;
    this.bleedTimer = 0;
    this.bleedTick = 0;
    this.embeddedArrows = 0;
    this.bossPatternIdx = 0;

    const texKey = this.isBoss ? 'boss_idle_0' : `enemy_${type}_walk_0`;
    this.sprite = scene.physics.add.sprite(x, y, texKey);
    this.sprite.setDepth(12);
    this.sprite.entity = this;

    if (this.isBoss) {
      this.sprite.body.setSize(42, 68);
      this.sprite.body.setOffset(11, 10);
      this.sprite.setCollideWorldBounds(true);
    } else if (base.flying) {
      this.sprite.body.setAllowGravity(false);
      this.sprite.body.setSize(34, 28);
    } else {
      this.sprite.body.setSize(26, 38);
      this.sprite.body.setOffset(11, 10);
      this.sprite.setCollideWorldBounds(true);
    }

    // Telegraph "!" sprite above head
    this.bang = scene.add.image(x, y - (this.isBoss ? 54 : 34), 'telegraph_bang').setDepth(25).setVisible(false);

    if (!this.isBoss) {
      this.hpBg = scene.add.rectangle(x, y - 28, 34, 5, 0x0a0a0e).setDepth(22);
      this.hpFill = scene.add.rectangle(x - 16, y - 28, 32, 3, 0xe63946).setOrigin(0, 0.5).setDepth(23);
    }
  }

  _updateAnimation(dtMs) {
    this.animTimer += dtMs;
    if (this.isBoss) {
      if (this.state === 'WINDUP') {
        const f = Math.floor((this.scene.time.now * 0.01) % 2);
        this.sprite.setTexture(`boss_windup_${f}`);
      } else if (this.state === 'ATTACK') {
        const f = Math.floor((this.scene.time.now * 0.012) % 2);
        this.sprite.setTexture(`boss_attack_${f}`);
      } else if (Math.abs(this.sprite.body.velocity.x) > 15) {
        if (this.animTimer > 150) {
          this.animTimer = 0;
          this.animFrame = (this.animFrame + 1) % 4;
        }
        this.sprite.setTexture(`boss_walk_${this.animFrame}`);
      } else {
        if (this.animTimer > 220) {
          this.animTimer = 0;
          this.animFrame = (this.animFrame + 1) % 3;
        }
        this.sprite.setTexture(`boss_idle_${this.animFrame}`);
      }
      return;
    }

    if (this.state === 'WINDUP') {
      const f = Math.floor((this.scene.time.now * 0.012) % 2);
      this.sprite.setTexture(`enemy_${this.type}_windup_${f}`);
    } else if (this.state === 'ATTACK') {
      const f = Math.floor((this.scene.time.now * 0.014) % 2);
      this.sprite.setTexture(`enemy_${this.type}_attack_${f}`);
    } else {
      const moving = Math.abs(this.sprite.body.velocity.x) > 10 || this.cfg.flying;
      const stepMs = moving ? 145 : 320;
      if (this.animTimer > stepMs) {
        this.animTimer = 0;
        this.animFrame = (this.animFrame + 1) % 4;
      }
      this.sprite.setTexture(`enemy_${this.type}_walk_${this.animFrame}`);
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
    this.bang.setPosition(sx, sy - (this.isBoss ? 58 : 34));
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
      this.sprite.setTint(0x90e0ef);
      this.sprite.setAngle(Math.sin(this.scene.time.now * 0.03) * 6);
      if (this.stunTimer <= 0) {
        this.sprite.clearTint();
        this.sprite.setAngle(0);
        this.state = 'ALERT';
      }
      return;
    }

    const dx = player.x - sx;
    const dy = player.y - sy;
    const dist = Math.hypot(dx, dy);

    if (this.isBoss && !this.scene.bossFightActive) {
      this.sprite.setVelocityX(0);
      this._updateAnimation(dtMs);
      return;
    }

    this._updateAnimation(dtMs);

    const speedMult = (this.isBoss && this.hp < this.maxHp * 0.5) ? 1.25 : 1.0;

    if (this.state === 'PATROL') {
      this.bang.setVisible(false);
      if (this.rootTimer > 0) {
        this.sprite.setVelocityX(0);
      } else if (this.cfg.flying) {
        this.sprite.setVelocityX(this.patrolDir * this.speed * 0.5);
        this.sprite.setVelocityY(Math.sin(this.scene.time.now * 0.004) * 35);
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
        this.sprite.setVelocityX(-this.facing * this.speed * 0.7);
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
        this.bang.setVisible(true);
        this.sprite.setTint(0xffe066);
      }
    } else if (this.state === 'WINDUP') {
      this.stateTimer -= dtMs;
      this.sprite.setVelocityX(0);
      this.bang.y = sy - (this.isBoss ? 58 : 34) + Math.sin(this.scene.time.now * 0.04) * 2;
      if (this.stateTimer <= 0) {
        this.bang.setVisible(false);
        this.sprite.clearTint();
        this.state = 'ATTACK';
        this._executeAttack(player);
      }
    } else if (this.state === 'ATTACK') {
      this.stateTimer -= dtMs;
      if (this.stateTimer <= 0) {
        this.state = 'ALERT';
        this.attackCooldown = this.isBoss ? (this.hp < this.maxHp * 0.5 ? 740 : 1080) : (this.cfg.ranged ? 1450 : 980);
      }
    }
  }

  _executeAttack(player) {
    const sx = this.sprite.x;
    const sy = this.sprite.y;

    if (this.isBoss) {
      const pattern = this.bossPatternIdx % 3;
      this.bossPatternIdx++;

      if (pattern === 0) {
        this.stateTimer = 340;
        this.sprite.setVelocityX(this.facing * 165);
        this.scene.spawnEnemyStrike(this, sx + this.facing * 54, sy, 86, 70, this.damage);
      } else if (pattern === 1) {
        this.stateTimer = 420;
        this.sprite.setVelocityX(this.facing * 360);
        this.scene.spawnEnemyStrike(this, sx + this.facing * 44, sy, 74, 54, this.damage);
      } else {
        this.stateTimer = 360;
        this.sprite.setVelocityX(0);
        this.scene.spawnEnemyProjectile(this, sx + this.facing * 36, sy + 10, this.facing * 340, 0, this.damage, 0xff6d00);
      }
      window.DP_AUDIO.playSFX('slash3');
      return;
    }

    if (this.cfg.ranged) {
      this.stateTimer = 260;
      const dx = player.x - sx;
      const dy = player.y - sy;
      const len = Math.max(1, Math.hypot(dx, dy));
      this.scene.spawnEnemyProjectile(this, sx + this.facing * 18, sy - 4, (dx / len) * 310, (dy / len) * 310, this.damage, 0xffd166);
      window.DP_AUDIO.playSFX('bow');
    } else {
      this.stateTimer = 280;
      if (this.rootTimer <= 0) {
        this.sprite.setVelocityX(this.facing * (this.cfg.flying ? 230 : 175));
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
    this.sprite.setVelocityX(-this.facing * 130);
    this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 42, 'ОГЛУШЁН!', '#70f3ff');
  }

  root(durationMs) {
    if (!this.alive) return;
    this.rootTimer = Math.max(this.rootTimer, durationMs);
    this.sprite.setVelocityX(0);
    this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 36, 'КАПКАН!', '#ff9f1c');
  }

  applyBleed(durationMs = 4000) {
    this.bleedTimer = Math.max(this.bleedTimer, durationMs);
  }

  takeDamage(amount, isCrit = false, fromPlayerFacingRight = true, isDot = false, shieldBreak = false) {
    if (!this.alive) return false;

    if (this.cfg.shielded && !isDot && !shieldBreak && this.state !== 'STUNNED') {
      const attackerInFront = (fromPlayerFacingRight && this.facing === -1) || (!fromPlayerFacingRight && this.facing === 1);
      if (attackerInFront) {
        this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 30, 'БЛОК!', '#adb5bd');
        window.DP_AUDIO.playSFX('parry');
        return false;
      }
    }

    this.hp -= amount;
    this.scene.spawnBlood(this.sprite.x, this.sprite.y, isCrit ? 14 : 7);
    this.scene.spawnFloatingText(
      this.sprite.x + Phaser.Math.Between(-10, 10),
      this.sprite.y - (this.isBoss ? 48 : 28),
      isCrit ? `${amount}!` : `${amount}`,
      isDot ? '#ff4d6d' : (isCrit ? '#ffbe0b' : '#ffffff')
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
        this.scene.spawnFloatingText(this.sprite.x, this.sprite.y - 52, 'КАЗНЬ!', '#ff4757');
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
    this.scene.spawnBlood(this.sprite.x, this.sprite.y, this.isBoss ? 38 : 16);

    if (this.embeddedArrows > 0) {
      this.scene.returnBowArrows(this.embeddedArrows);
      this.embeddedArrows = 0;
    }

    this.scene.spawnDrops(this.sprite.x, this.sprite.y, this.cfg.gold, this.cfg.cells, !!this.cfg.elite);
    this.scene.onEnemyKilled(this);

    this.bang.destroy();
    if (this.hpBg) this.hpBg.destroy();
    if (this.hpFill) this.hpFill.destroy();
    this.sprite.destroy();
  }
}

window.EnemyEntity = EnemyEntity;
