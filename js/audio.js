// DEAD PRISON — Modern Dark-Fantasy Audio Engine (NO 8-bit/NES sounds!)
// Uses crisp, weighty dark-fantasy SFX & orchestral/atmospheric music via jsDelivr CDN
// Sources: TinTinWinata/hollow-knight-js + acatovic/gothicvania-codex-demo

class DeadPrisonAudio {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.mode = 'none';
    this.bgmAudio = null;
    this.sfxPool = {};
    this.sfxBroken = {};

    const HK = 'https://cdn.jsdelivr.net/gh/TinTinWinata/hollow-knight-js@master/assets/game/audio';
    const GV = 'https://cdn.jsdelivr.net/gh/acatovic/gothicvania-codex-demo@main/assets/audio';

    // Crisp, weighty modern dark-fantasy SFX (zero 90s NES bleeps)
    this.SFX_URLS = {
      slash1: `${HK}/sword.wav`,
      slash2: `${HK}/sword.wav`,
      slash3: `${HK}/false_knight_attack.wav`,
      hit: `${HK}/hit.wav`,
      crit: `${HK}/false_knight_head_hit.wav`,
      kill: `${HK}/crawlid_death.wav`,
      parry: `${HK}/false_knight_head_hit.wav`,
      hurt: `${HK}/hero_hit.wav`,
      jump: `${HK}/hero_jump.mp3`,
      land: `${HK}/hero_land_hard.wav`,
      roll: `${HK}/hero_dash.wav`,
      bow: `${HK}/hero_blast.wav`,
      heal: `${HK}/bench_rest.wav`,
      pickup: `${HK}/bench_rest.wav`,
      explosion: `${HK}/false_knight_strike.wav`,
      gate_slam: `${HK}/hero_land_hard.wav`,
      boss_roar: `${HK}/false_knight_attack.wav`,
      victory: `${HK}/victory.mp3`,
      gameover: `${HK}/hero_hit.wav`
    };

    // Dark atmospheric exploration & intense orchestral boss music
    this.MUSIC_URLS = {
      explore_1: `${HK}/home.mp3`,
      explore_2: `${GV}/music/ockaie_temple.ogg`,
      explore_3: `${HK}/home.mp3`,
      boss_1: `${HK}/boss.mp3`,
      boss_2: `${HK}/boss.mp3`,
      boss_3: `${HK}/boss.mp3`
    };
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this._prewarmed) {
      this._prewarmed = true;
      ['slash1', 'slash3', 'hit', 'crit', 'parry', 'hurt', 'jump', 'roll', 'bow', 'explosion', 'gate_slam'].forEach((k) => {
        this._getOrLoadSFX(k);
      });
    }
  }

  _getOrLoadSFX(name) {
    const url = this.SFX_URLS[name];
    if (!url || this.sfxBroken[name]) return null;
    if (!this.sfxPool[name]) {
      const a = new Audio(url);
      a.preload = 'auto';
      a.volume = 0.55;
      a.addEventListener('error', () => {
        this.sfxBroken[name] = true;
      }, { once: true });
      this.sfxPool[name] = a;
    }
    return this.sfxPool[name];
  }

  toggleMute() {
    this.muted = !this.muted;
    const btn = document.getElementById('btn-mute');
    if (btn) btn.textContent = this.muted ? '🔇' : '🔊';
    if (this.muted) {
      this.stopMusic();
    } else if (this.mode !== 'none') {
      this.playMusic(this.mode, true);
    }
    return this.muted;
  }

  stopMusic() {
    if (this.bgmAudio) {
      try {
        this.bgmAudio.pause();
        this.bgmAudio.currentTime = 0;
      } catch (_) {}
      this.bgmAudio = null;
    }
  }

  playMusic(targetMode, forceRestart = false) {
    const resolved = this.MUSIC_URLS[targetMode] ? targetMode : (targetMode === 'boss' ? 'boss_1' : 'explore_1');
    if (this.mode === resolved && !forceRestart && this.bgmAudio) return;
    this.mode = resolved;
    this.stopMusic();
    if (this.muted) return;
    this.unlock();

    const url = this.MUSIC_URLS[resolved];
    try {
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = resolved.startsWith('boss') ? 0.42 : 0.28;
      this.bgmAudio = audio;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }

  playSFX(name) {
    if (this.muted) return;
    this.unlock();

    const base = this._getOrLoadSFX(name);
    if (base && !this.sfxBroken[name]) {
      try {
        const inst = base.cloneNode();
        inst.volume = (name === 'explosion' || name === 'boss_roar' || name === 'gate_slam') ? 0.65
          : (name === 'pickup' ? 0.35 : 0.52);
        // Subtle pitch variation so consecutive slashes sound natural and weighty
        if (name === 'slash2') inst.playbackRate = 1.14;
        else if (name === 'slash1') inst.playbackRate = 0.96 + Math.random() * 0.08;
        else if (name === 'parry') inst.playbackRate = 1.25;
        const p = inst.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        return;
      } catch (_) {
        this.sfxBroken[name] = true;
      }
    }
  }
}

window.DP_AUDIO = new DeadPrisonAudio();
