// DEAD PRISON — Classic Dead Cells Style HUD, Minimap & Flat Touch Controls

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

  init(onStart, onResume, onRestart, onSelectMutation) {
    this._onSelectMutation = onSelectMutation;

    document.getElementById('btn-play').addEventListener('click', () => {
      window.DP_AUDIO.unlock();
      document.getElementById('modal-start').classList.add('hidden');
      onStart();
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      this.togglePauseModal(true);
    });

    document.getElementById('btn-resume').addEventListener('click', () => {
      this.togglePauseModal(false);
      onResume();
    });

    document.getElementById('btn-restart-pause').addEventListener('click', () => {
      this.togglePauseModal(false);
      onRestart();
    });

    document.getElementById('btn-retry').addEventListener('click', () => {
      document.getElementById('modal-end').classList.add('hidden');
      onRestart();
    });

    document.getElementById('btn-mute').addEventListener('click', () => {
      window.DP_AUDIO.toggleMute();
    });

    this._initVirtualStick();
    this._initTouchButtons();
  },

  _initVirtualStick() {
    const zone = document.getElementById('stick-zone');
    const knob = document.getElementById('stick-knob');
    let activePointerId = null;
    const maxR = 36;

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

  updateHUD(state) {
    const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
    const rallyPct = Math.max(hpPct, Math.min(100, (state.rallyHp / state.maxHp) * 100));
    document.getElementById('hp-current-fill').style.width = `${hpPct}%`;
    document.getElementById('hp-rally-fill').style.width = `${rallyPct}%`;
    document.getElementById('hp-text').textContent = `${Math.ceil(state.hp)} / ${state.maxHp}`;

    document.getElementById('stat-biome').textContent = `${state.biome}`;
    document.getElementById('stat-muts').textContent = `${state.mutations.length}`;
    document.getElementById('stat-kills').textContent = `${state.kills}`;
    document.getElementById('cells-count').textContent = `${state.cells}`;
    document.getElementById('gold-count').textContent = `${state.gold}`;
    document.getElementById('flask-count').textContent = `${state.flasks}`;

    // Run Timer
    const secTotal = Math.floor(state.elapsedSec || 0);
    const mm = String(Math.floor(secTotal / 60)).padStart(2, '0');
    const ss = String(secTotal % 60).padStart(2, '0');
    document.getElementById('run-timer').textContent = `${mm}:${ss}`;

    // Action tile glyphs & labels
    document.getElementById('melee-glyph').textContent = state.melee.icon;
    document.getElementById('melee-short').textContent = state.melee.short || 'МЕЧ';
    document.getElementById('offhand-glyph').textContent = state.offhand.icon;
    document.getElementById('offhand-sub').textContent = state.offhand.type === 'bow' ? `ЛУК ${state.bowAmmo}` : 'ЩИТ';
    document.getElementById('skill-glyph').textContent = state.skill.icon;
    document.getElementById('skill-short').textContent = state.skill.short || 'УМЕН';

    // Cooldown overlays
    document.getElementById('cd-roll').style.transform = `scaleY(${Math.max(0, Math.min(1, state.rollCdRatio))})`;
    document.getElementById('cd-skill').style.transform = `scaleY(${Math.max(0, Math.min(1, state.skillCdRatio))})`;

    // Mutations bar
    const mutBar = document.getElementById('mutations-bar');
    if (mutBar.childElementCount !== state.mutations.length) {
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
    document.getElementById('boss-name').textContent = name;
    hud.classList.toggle('hidden', !visible);
  },

  updateBossBar(hp, maxHp) {
    const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    document.getElementById('boss-hp-fill').style.width = `${pct}%`;
  },

  drawMinimap(level, playerX, playerY) {
    const canvas = document.getElementById('minimap-canvas');
    if (!canvas || !level) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const sx = canvas.width / level.worldWidth;
    const sy = canvas.height / level.worldHeight;
    const T = window.DP_LEVEL_GEN.TILE;

    // Classic Dead Cells blue-outlined corridor minimap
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

    // Player bright yellow-white marker
    ctx.fillStyle = '#f5e6c4';
    ctx.fillRect(Math.floor(playerX * sx) - 1, Math.floor(playerY * sy) - 1, 3, 3);
  },

  togglePauseModal(show) {
    document.getElementById('modal-pause').classList.toggle('hidden', !show);
    if (window.DP_SCENE) {
      window.DP_SCENE.isPaused = show;
      if (show) window.DP_SCENE.physics.pause();
      else window.DP_SCENE.physics.resume();
    }
  },

  openMutationModal(choices) {
    const modal = document.getElementById('modal-mutations');
    const grid = document.getElementById('mutation-cards');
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
    document.getElementById('end-title').textContent = victory ? 'ПОБЕДА НАД БИОМОМ!' : 'УЗНИК ПАЛ';
    document.getElementById('end-desc').textContent = victory
      ? 'Смотритель Бездны повержен! Цитадель содрогнулась.'
      : 'Твоё тело рассыпалось, но клетки помнят путь...';
    document.getElementById('end-stats').innerHTML = `
      <div>Биом: <b>${stats.biome}</b></div>
      <div>Убито врагов: <b>${stats.kills}</b></div>
      <div>Идеальных парирований: <b>${stats.parries}</b></div>
      <div>Собрано золота / клеток: <b>${stats.gold} / ${stats.cells}</b></div>
    `;
    modal.classList.remove('hidden');
  }
};
