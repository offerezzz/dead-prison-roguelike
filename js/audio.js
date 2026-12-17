// DEAD PRISON — Real GitHub Audio Engine (via jsDelivr CDN) + Web Audio Fallback
// Sources:
//   - acatovic/gothicvania-codex-demo (Gothicvania temple music + combat SFX)
//   - phaserjs/examples (sword, explosion, parry ping, boss hit, pickup, monster growl, boss & biome music)

class DeadPrisonAudio {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.mode = 'none';
    this.bgmAudio = null;
    this.sfxPool = {};
    this.sfxBroken = {};
    this.seqTimer = null;
    this.step = 0;

    const C = 'https://cdn.jsdelivr.net/gh/acatovic/gothicvania-codex-demo@main/assets/audio';
    const P = 'https://cdn.jsdelivr.net/gh/phaserjs/examples@master/public/assets/audio';

    // Real MP3/OGG/WAV Sound Effects from GitHub
    this.SFX_URLS = {
      slash1: `${P}/SoundEffects/sword.mp3`,
      slash2: `${C}/sfx/attack.ogg`,
      slash3: `${P}/SoundEffects/boss_hit.wav`,
      hit: `${C}/sfx/hurt.ogg`,
      crit: `${P}/SoundEffects/boss_hit.wav`,
      kill: `${C}/sfx/kill.ogg`,
      parry: `${P}/SoundEffects/p-ping.mp3`,
      hurt: `${C}/sfx/hurt.ogg`,
      jump: `${C}/sfx/jump.ogg`,
      roll: `${P}/SoundEffects/steps1.mp3`,
      bow: `${C}/sfx/attack.ogg`,
      heal: `${P}/SoundEffects/key.wav`,
      pickup: `${P}/SoundEffects/pickup.wav`,
      explosion: `${P}/SoundEffects/explosion.mp3`,
      boss_roar: `${P}/monsters/growl1.mp3`,
      victory: `${P}/SoundEffects/escape.wav`,
      gameover: `${P}/SoundEffects/player_death.wav`
    };

    // Real Looping Music Tracks from GitHub for all 3 Biomes & 3 Bosses
    this.MUSIC_URLS = {
      explore_1: `${C}/music/ockaie_temple.ogg`,
      explore_2: `${P}/PTY_-_Hero_Quest_-_Piano.mp3`,
      explore_3: `${P}/Andrea_Milana_-_Harlequin_-_The_Clockworks_-_Electribe_MX_REMIX.mp3`,
      boss_1: `${P}/bodenstaendig_2000_in_rock_4bit.mp3`,
      boss_2: `${P}/Andrea_Milana_-_Harlequin_-_The_Clockworks_-_Electribe_MX_REMIX.mp3`,
      boss_3: `${P}/Dafunk%20-%20Hardcore%20Power%20(We%20Believe%20In%20Goa%20-%20Remix).mp3`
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
    // Pre-warm core combat SFX so first swing plays with zero latency
    if (!this._prewarmed) {
      this._prewarmed = true;
      ['slash1', 'slash2', 'slash3', 'hit', 'parry', 'jump', 'pickup', 'explosion', 'boss_roar'].forEach((k) => {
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
      a.volume = 0.52;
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
    if (this.seqTimer) {
      clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
  }

  playMusic(targetMode, forceRestart = false) {
    const resolved = this.MUSIC_URLS[targetMode] ? targetMode : (targetMode === 'boss' ? 'boss_1' : 'explore_1');
    if (this.mode === resolved && !forceRestart && (this.bgmAudio || this.seqTimer)) return;
    this.mode = resolved;
    this.stopMusic();
    if (this.muted) return;
    this.unlock();

    const url = this.MUSIC_URLS[resolved];
    try {
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = resolved.startsWith('boss') ? 0.38 : 0.30;
      audio.addEventListener('error', () => {
        if (this.mode === resolved && !this.muted) {
          this._playFallbackSynthMusic(resolved);
        }
      }, { once: true });
      this.bgmAudio = audio;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // If browser blocks direct audio, fall back cleanly to Web Audio
          if (this.mode === resolved && !this.muted) {
            this._playFallbackSynthMusic(resolved);
          }
        });
      }
    } catch (_) {
      this._playFallbackSynthMusic(resolved);
    }
  }

  playSFX(name) {
    if (this.muted) return;
    this.unlock();

    const base = this._getOrLoadSFX(name);
    if (base && !this.sfxBroken[name]) {
      try {
        const inst = base.cloneNode();
        inst.volume = name === 'explosion' || name === 'boss_roar' ? 0.6 : 0.48;
        const p = inst.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => this._playSynthSFX(name));
        }
        return;
      } catch (_) {
        this.sfxBroken[name] = true;
      }
    }

    this._playSynthSFX(name);
  }

  // ---- FALLBACK WEB AUDIO SYNTHESIZER ----
  _playFallbackSynthMusic(resolved) {
    if (this.seqTimer || !this.ctx || this.muted) return;
    this.step = 0;
    const isBoss = resolved.startsWith('boss');
    const bass = isBoss ? [73.42, 73.42, 87.31, 73.42, 77.78, 73.42, 110.0, 98.0] : [73.42, 0, 73.42, 77.78, 73.42, 0, 65.41, 69.30];
    this.seqTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const f = bass[this.step % bass.length];
      if (f > 0) this._tone(f, isBoss ? 'sawtooth' : 'triangle', 0.16, 0.055, now);
      if (this.step % 2 === 0 && isBoss) this._kick(now, 0.09);
      this.step++;
    }, isBoss ? 150 : 270);
  }

  _playSynthSFX(name) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    switch (name) {
      case 'slash1': this._noiseBurst(now, 0.08, 0.12, 1800); break;
      case 'slash2': this._noiseBurst(now, 0.09, 0.14, 2200); break;
      case 'slash3': this._noiseBurst(now, 0.14, 0.18, 950); this._kick(now, 0.15); break;
      case 'hit': this._kick(now, 0.14); break;
      case 'crit': this._tone(680, 'square', 0.08, 0.1, now); this._kick(now, 0.18); break;
      case 'parry': this._tone(1046, 'triangle', 0.25, 0.16, now); this._tone(1568, 'sine', 0.28, 0.12, now); break;
      case 'hurt': this._tone(130, 'sawtooth', 0.16, 0.14, now); break;
      case 'jump': this._tone(240, 'triangle', 0.09, 0.08, now); break;
      case 'roll': this._noiseBurst(now, 0.12, 0.1, 1400); break;
      case 'heal': this._tone(523, 'sine', 0.14, 0.1, now); this._tone(784, 'sine', 0.2, 0.1, now + 0.1); break;
      case 'pickup': this._tone(720, 'sine', 0.08, 0.09, now); this._tone(1020, 'sine', 0.09, 0.08, now + 0.06); break;
      case 'explosion': this._kick(now, 0.24); this._noiseBurst(now, 0.26, 0.2, 320); break;
      case 'boss_roar': this._tone(88, 'sawtooth', 0.45, 0.16, now); break;
      default: this._tone(440, 'sine', 0.08, 0.07, now);
    }
  }

  _tone(freq, type, dur, vol, startTime) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + dur);
  }

  _kick(startTime, vol) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(125, startTime);
    osc.frequency.exponentialRampToValueAtTime(36, startTime + 0.11);
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.12);
  }

  _noiseBurst(startTime, dur, vol, filterFreq = 1200) {
    if (!this.ctx) return;
    const bufSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(startTime);
  }
}

window.DP_AUDIO = new DeadPrisonAudio();
