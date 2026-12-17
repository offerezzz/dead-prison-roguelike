// DEAD PRISON — Dead Cells Main Menu Renderer, Safe HUD Controller & Mobile Touch Controls

window.DP_UI = {
  input: {
    moveX: 0,
    down: false,
    jumpJustPressed: false,
    attackJustPressed: false,
    rollJustPressed: false,
    offhandJustPressed: false,
    interactJustPressed: false,
    flaskJustPressed: false,
    skillJustPressed: false
  },

  _menuAnimId: null,
  _lastOffhandId: null,
  _lastMeleeId: null,
  _lastSkillId: null,

  init(onStart, onResume, onRestart, onSelectMutation, onReturnToMenu) {
    this._onSelectMutation = onSelectMutation;

    // Start animated sunset castle silhouette on Main Menu canvas
    this._startMenuBackdrop();

    const startRun = (hardcore) => {
      window.DP_AUDIO.unlock();
      this.showMainMenu(false);
      onStart(hardcore);
    };

    const btnNormal = document.getElementById('menu-play-normal');
    const btnHard = document.getElementById('menu-play-hard');
    const btnCtrl = document.getElementById('menu-controls-btn');
    const btnSound = document.getElementById('menu-sound-btn');

    if (btnNormal) btnNormal.addEventListener('click', () => startRun(false));
    if (btnHard) btnHard.addEventListener('click', () => startRun(true));
    if (btnCtrl) {
      btnCtrl.addEventListener('click', () => {
        const panel = document.getElementById('menu-controls-panel');
        if (panel) panel.classList.toggle('hidden');
      });
    }
    if (btnSound) {
      btnSound.addEventListener('click', () => {
        const muted = window.DP_AUDIO.toggleMute();
        btnSound.textContent = muted ? 'Звук: ВЫКЛ' : 'Звук: ВКЛ';
      });
    }

    const bindClick = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    bindClick('btn-pause', () => this.togglePauseModal(true));
    bindClick('btn-resume', () => {
      this.togglePauseModal(false);
      onResume();
    });
    bindClick('btn-restart-pause', () => {
      this.togglePauseModal(false);
      onRestart();
    });
    bindClick('btn-to-menu', () => {
      this.togglePauseModal(false);
      this.showMainMenu(true);
      if (onReturnToMenu) onReturnToMenu();
    });
    bindClick('btn-retry', () => {
      const m = document.getElementById('modal-end');
      if (m) m.classList.add('hidden');
      onRestart();
    });
    bindClick('btn-end-menu', () => {
      const m = document.getElementById('modal-end');
      if (m) m.classList.add('hidden');
      this.showMainMenu(true);
      if (onReturnToMenu) onReturnToMenu();
    });
    bindClick('btn-mute', () => {
      const muted = window.DP_AUDIO.toggleMute();
      if (btnSound) btnSound.textContent = muted ? 'Звук: ВЫКЛ' : 'Звук: ВКЛ';
    });

    this._initVirtualStick();
    this._initTouchButtons();
  },

  showMainMenu(show) {
    const menu = document.getElementById('screen-menu');
    const hud = document.getElementById('hud-overlay');
    if (menu) menu.classList.toggle('hidden', !show);
    if (hud) hud.classList.toggle('hidden', show);
    if (show) {
      this._startMenuBackdrop();
    } else if (this._menuAnimId) {
      cancelAnimationFrame(this._menuAnimId);
      this._menuAnimId = null;
    }
  },

  // Procedural sunset island citadel silhouette (inspired by Dead Cells title screen)
  _startMenuBackdrop() {
    const canvas = document.getElementById('menu-bg-canvas');
    if (!canvas) return;
    if (this._menuAnimId) cancelAnimationFrame(this._menuAnimId);

    const ctx = canvas.getContext('2d');
    const W = 320;
    const H = 180;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    let t = 0;
    const render = () => {
      t += 0.015;

      // Warm golden-amber sunset sky gradient
      const sky = ctx.createLinearGradient(0, 0, W, H * 0.85);
      sky.addColorStop(0, '#783044');
      sky.addColorStop(0.35, '#d47c46');
      sky.addColorStop(0.68, '#f5c26b');
      sky.addColorStop(1, '#c95c3a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Billowing warm golden clouds behind citadel
      const clouds = [
        [170, 26, 42], [202, 42, 34], [242, 74, 38],
        [268, 108, 32], [136, 48, 28], [295, 138, 36]
      ];
      ctx.fillStyle = 'rgba(255, 224, 150, 0.48)';
      clouds.forEach(([cx, cy, r], i) => {
        ctx.beginPath();
        ctx.arc(cx + Math.sin(t * 0.4 + i) * 3, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Horizon sea & golden reflection
      const seaY = 148;
      const sea = ctx.createLinearGradient(0, seaY, 0, H);
      sea.addColorStop(0, '#f2b85c');
      sea.addColorStop(0.5, '#c75a3e');
      sea.addColorStop(1, '#4a1b2a');
      ctx.fillStyle = sea;
      ctx.fillRect(0, seaY, W, H - seaY);

      // Shimmering water ripples
      ctx.fillStyle = 'rgba(255, 238, 180, 0.45)';
      for (let i = 0; i < 16; i++) {
        const wy = seaY + 2 + i * 2;
        const ww = 28 + Math.sin(t * 2 + i) * 14;
        ctx.fillRect(160 - ww / 2 + Math.cos(t + i) * 4, wy, ww, 1);
      }

      // Towering Dead Prison island citadel silhouette
      ctx.fillStyle = '#4e273d';
      // Main rock arch island
      ctx.beginPath();
      ctx.moveTo(74, seaY);
      ctx.lineTo(106, 114);
      ctx.lineTo(132, 92);
      ctx.lineTo(154, 52);
      ctx.lineTo(192, 62);
      ctx.lineTo(212, 95);
      ctx.lineTo(258, 118);
      ctx.lineTo(266, seaY);
      ctx.lineTo(148, seaY);
      // Natural stone arch cutout over water
      ctx.arc(132, seaY, 16, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();

      // Castle spires & battlements
      ctx.fillStyle = '#5e324a';
      ctx.fillRect(156, 22, 16, 56);
      ctx.fillRect(160, 14, 8, 12);
      ctx.fillRect(174, 34, 14, 48);
      ctx.fillRect(142, 42, 12, 44);
      ctx.fillRect(192, 48, 10, 38);

      // Left watchtower with warm lit windows
      ctx.fillStyle = '#452035';
      ctx.fillRect(114, 78, 18, 42);
      ctx.beginPath();
      ctx.moveTo(112, 78);
      ctx.lineTo(123, 64);
      ctx.lineTo(134, 78);
      ctx.fill();

      // Warm lit tiny castle windows
      ctx.fillStyle = '#ffd466';
      [[120, 86], [126, 86], [123, 96], [162, 34], [166, 44], [178, 52], [186, 78], [198, 92], [150, 72]].forEach(([wx, wy]) => {
        ctx.fillRect(wx, wy, 2, 3);
      });

      // Small dark sailboat drifting gently on the water
      const bx = 166 + Math.sin(t * 0.7) * 4;
      const by = seaY - 1;
      ctx.fillStyle = '#240f1c';
      ctx.beginPath();
      ctx.moveTo(bx - 12, by - 2);
      ctx.lineTo(bx + 12, by - 2);
      ctx.lineTo(bx + 8, by + 2);
      ctx.lineTo(bx - 9, by + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(bx - 1, by - 16, 2, 15);
      ctx.beginPath();
      ctx.moveTo(bx + 1, by - 15);
      ctx.lineTo(bx + 11, by - 4);
      ctx.lineTo(bx + 1, by - 4);
      ctx.closePath();
      ctx.fill();

      // Foreground grass silhouette along bottom-left
      ctx.fillStyle = '#1d0d16';
      ctx.fillRect(0, H - 10, 170, 10);
      for (let gx = 0; gx < 170; gx += 4) {
        const gh = 4 + ((gx * 7) % 7);
        ctx.fillRect(gx, H - 10 - gh, 2, gh);
      }

      this._menuAnimId = requestAnimationFrame(render);
    };
    this._menuAnimId = requestAnimationFrame(render);
  },

  _initVirtualStick() {
    const zone = document.getElementById('stick-zone');
    const knob = document.getElementById('stick-knob');
    if (!zone || !knob) return;
    let activePointerId = null;
    const maxR = 34;

    const updateStick = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const normX = dx / maxR;
      const normY = dy / maxR;
      this.input.moveX = Math.abs(normX) > 0.2 ? (normX > 0 ? 1 : -1) : 0;
      this.input.down = normY > 0.52;
    };

    const resetStick = () => {
      activePointerId = null;
      knob.style.transform = 'translate(0px, 0px)';
      this.input.moveX = 0;
      this.input.down = false;
    };

    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      window.DP_AUDIO.unlock();
      activePointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointerId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });
    zone.addEventListener('pointerup', (e) => {
      if (e.pointerId === activePointerId) resetStick();
    });
    zone.addEventListener('pointercancel', (e) => {
      if (e.pointerId === activePointerId) resetStick();
    });
  },

  _initTouchButtons() {
    const bindBtn = (id, flagName) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        window.DP_AUDIO.unlock();
        el.classList.add('pressed');
        this.input[flagName] = true;
      });
      const release = () => el.classList.remove('pressed');
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    };

    bindBtn('btn-attack', 'attackJustPressed');
    bindBtn('btn-jump', 'jumpJustPressed');
    bindBtn('btn-roll', 'rollJustPressed');
    bindBtn('btn-offhand', 'offhandJustPressed');
    bindBtn('btn-interact', 'interactJustPressed');
    bindBtn('btn-flask', 'flaskJustPressed');
    bindBtn('btn-skill', 'skillJustPressed');
  },

  consumeInputFlags() {
    this.input.jumpJustPressed = false;
    this.input.attackJustPressed = false;
    this.input.rollJustPressed = false;
    this.input.offhandJustPressed = false;
    this.input.interactJustPressed = false;
    this.input.flaskJustPressed = false;
    this.input.skillJustPressed = false;
  },

  _setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  },

  updateHUD(state) {
    const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
    const rallyPct = Math.max(hpPct, Math.min(100, (state.rallyHp / state.maxHp) * 100));
    const curFill = document.getElementById('hp-current-fill');
    const ralFill = document.getElementById('hp-rally-fill');
    if (curFill) curFill.style.width = `${hpPct}%`;
    if (ralFill) ralFill.style.width = `${rallyPct}%`;

    this._setText('hp-text', `${Math.ceil(state.hp)} / ${state.maxHp}`);
    this._setText('stat-biome', `${state.biome}`);
    this._setText('stat-muts', `${state.mutations.length}`);
    this._setText('stat-kills', `${state.kills}`);
    this._setText('cells-count', `${state.cells}`);
    this._setText('gold-count', `${state.gold}`);
    this._setText('flask-count', `${state.flasks}`);

    const secTotal = Math.floor(state.elapsedSec || 0);
    const mm = String(Math.floor(secTotal / 60)).padStart(2, '0');
    const ss = String(secTotal % 60).padStart(2, '0');
    this._setText('run-timer', `${mm}:${ss}`);

    // Update offhand ammo badge & icon when weapon changes
    this._setText('offhand-sub', state.offhand.type === 'bow' ? `${state.bowAmmo}` : '');
    if (this._lastOffhandId !== state.offhand.id) {
      this._lastOffhandId = state.offhand.id;
      const wrap = document.getElementById('offhand-icon-wrap');
      if (wrap) {
        wrap.innerHTML = state.offhand.type === 'bow'
          ? '<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M7 4c6 2 10 8 10 16" stroke="#c99552" stroke-width="2.2"/><line x1="7" y1="4" x2="17" y2="20" stroke="#e6dfd5" stroke-width="1.2"/><line x1="5" y1="18" x2="18" y2="6" stroke="#d9a441" stroke-width="2"/></svg>'
          : '<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z" fill="#4a5a6e" stroke="#140b14" stroke-width="1.6"/><path d="M12 5v14M7 10h10" stroke="#c9a66b" stroke-width="1.8"/></svg>';
      }
    }

    const cdRoll = document.getElementById('cd-roll');
    const cdSkill = document.getElementById('cd-skill');
    if (cdRoll) cdRoll.style.transform = `scaleY(${Math.max(0, Math.min(1, state.rollCdRatio))})`;
    if (cdSkill) cdSkill.style.transform = `scaleY(${Math.max(0, Math.min(1, state.skillCdRatio))})`;

    const mutBar = document.getElementById('mutations-bar');
    if (mutBar && mutBar.childElementCount !== state.mutations.length) {
      mutBar.innerHTML = '';
      state.mutations.forEach((m) => {
        const b = document.createElement('span');
        b.className = 'mut-badge';
        b.textContent = `${m.icon} ${m.name}`;
        mutBar.appendChild(b);
      });
    }
  },

  setInteractHint(text, active) {
    const toast = document.getElementById('interact-toast');
    const interactBtn = document.getElementById('btn-interact');
    if (!toast || !interactBtn) return;

    if (active && text) {
      toast.textContent = text;
      toast.classList.remove('hidden');
      interactBtn.classList.add('highlight-interact');
    } else {
      toast.classList.add('hidden');
      interactBtn.classList.remove('highlight-interact');
    }
  },

  showBossBar(visible, name = 'СМОТРИТЕЛЬ БЕЗДНЫ') {
    const hud = document.getElementById('boss-hud');
    this._setText('boss-name', name);
    if (hud) hud.classList.toggle('hidden', !visible);
  },

  updateBossBar(hp, maxHp) {
    const fill = document.getElementById('boss-hp-fill');
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
  },

  drawMinimap(level, playerX, playerY) {
    const canvas = document.getElementById('minimap-canvas');
    if (!canvas || !level) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const sx = canvas.width / level.worldWidth;
    const sy = canvas.height / level.worldHeight;
    const T = window.DP_LEVEL_GEN.TILE;

    level.rooms.forEach((r) => {
      const rx = Math.floor(r.x * T * sx);
      const ry = Math.floor(r.y * T * sy);
      const rw = Math.max(3, Math.floor(r.w * T * sx));
      const rh = Math.max(3, Math.floor(r.h * T * sy));
      ctx.fillStyle = r.id === 'boss' ? '#5c1f2b' : (r.id === 'treasure' ? '#6e5822' : '#262b54');
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = r.id === 'boss' ? '#c94b5b' : (r.id === 'treasure' ? '#d9a441' : '#6f7be8');
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
    });

    ctx.fillStyle = '#f5e6c4';
    ctx.fillRect(Math.floor(playerX * sx) - 1, Math.floor(playerY * sy) - 1, 3, 3);
  },

  togglePauseModal(show) {
    const m = document.getElementById('modal-pause');
    if (m) m.classList.toggle('hidden', !show);
    if (window.DP_SCENE) {
      window.DP_SCENE.isPaused = show;
      if (show) window.DP_SCENE.physics.pause();
      else window.DP_SCENE.physics.resume();
    }
  },

  openMutationModal(choices) {
    const modal = document.getElementById('modal-mutations');
    const grid = document.getElementById('mutation-cards');
    if (!modal || !grid) return;
    grid.innerHTML = '';
    choices.forEach((mut) => {
      const card = document.createElement('button');
      card.className = 'mut-card';
      card.innerHTML = `<h3>${mut.icon} ${mut.name}</h3><p>${mut.desc}</p>`;
      card.addEventListener('click', () => {
        modal.classList.add('hidden');
        this._onSelectMutation(mut);
      });
      grid.appendChild(card);
    });
    modal.classList.remove('hidden');
  },

  showEndScreen(victory, stats) {
    const modal = document.getElementById('modal-end');
    if (!modal) return;
    this._setText('end-title', victory ? 'ПОБЕДА НАД БИОМОМ!' : 'УЗНИК ПАЛ');
    this._setText('end-desc', victory
      ? 'Смотритель Бездны повержен! Цитадель содрогнулась.'
      : 'Твоё тело рассыпалось, но клетки помнят путь...');
    const endStats = document.getElementById('end-stats');
    if (endStats) {
      endStats.innerHTML = `
        <div>Биом: <b>${stats.biome}</b></div>
        <div>Убито врагов: <b>${stats.kills}</b></div>
        <div>Идеальных парирований: <b>${stats.parries}</b></div>
        <div>Собрано золота / клеток: <b>${stats.gold} / ${stats.cells}</b></div>
      `;
    }
    modal.classList.remove('hidden');
  }
};
