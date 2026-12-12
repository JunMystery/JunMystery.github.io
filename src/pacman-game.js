/**
 * Developer Pacman Compiler v3.0 — Orchestrator, Input & DOM Telemetry
 */
(function () {
    'use strict';

    const ns = window.PacmanCompiler;
    const cfg = ns.config;
    const audio = ns.audio();
    const engine = ns.engine(audio);
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    const dom = {
        frame: document.getElementById('gameFrame'),
        menuOverlay: document.getElementById('menuOverlay'),
        pauseOverlay: document.getElementById('pauseOverlay'),
        gameOverOverlay: document.getElementById('gameOverOverlay'),
        score: document.getElementById('score'),
        wave: document.getElementById('waveVal'),
        hi: document.getElementById('hiScore'),
        ovrBadge: document.getElementById('overclockBadge'),
        sfxBtn: document.getElementById('sfxBtn'),
        pauseBtn: document.getElementById('pauseBtn'),
        statusLeft: document.getElementById('statusText'),
        statusRight: document.getElementById('cooldownText'),
        crashRank: document.getElementById('crashRank'),
        newHiBadge: document.getElementById('newHiBadge'),
        crashReason: document.getElementById('crashReason'),
        finalScore: document.getElementById('finalScore'),
        finalWave: document.getElementById('finalWave'),
        finalBugs: document.getElementById('finalBugs')
    };

    const DIR_MAP = {
        up: [0, -1],
        down: [0, 1],
        left: [-1, 0],
        right: [1, 0]
    };

    const KEY_DIRS = {
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right'
    };

    let lastTime = performance.now();
    let accumulator = 0;
    let crashShown = false;

    function updateSfxUi() {
        const muted = audio.isMuted();
        dom.sfxBtn.classList.toggle('is-muted', muted);
        dom.sfxBtn.textContent = muted ? 'OFF' : 'SFX';
        dom.sfxBtn.setAttribute('aria-label', muted ? 'Unmute sound effects' : 'Mute sound effects');
    }

    function syncHud() {
        const st = engine.state;
        dom.score.textContent = st.score;
        dom.wave.textContent = st.wave;
        dom.hi.textContent = st.hiScore;

        if (st.overclockActive) {
            dom.ovrBadge.textContent = '1.65x';
            dom.ovrBadge.classList.add('is-active');
        } else if (st.overclockCooldown > 0) {
            dom.ovrBadge.textContent = `${Math.ceil(st.overclockCooldown / 60)}s`;
            dom.ovrBadge.classList.remove('is-active');
        } else {
            dom.ovrBadge.textContent = 'RDY';
            dom.ovrBadge.classList.remove('is-active');
        }

        const hearts = '♥'.repeat(Math.max(0, st.lives));
        const modeTxt = st.globalFrightenedTimer > 0 ? 'DEBUG!' : st.globalMode;
        dom.statusLeft.textContent = st.phase === 'ATTRACT' ? 'DEMO · PRESS START' : `${hearts || '∅'} ${modeTxt}`;

        const empTxt = st.empCooldown === 0 ? 'EMP RDY' : `EMP ${Math.ceil(st.empCooldown / 60)}S`;
        const ovrTxt = st.overclockActive ? 'OVR ON' : st.overclockCooldown === 0 ? 'OVR RDY' : `OVR ${Math.ceil(st.overclockCooldown / 60)}S`;
        dom.statusRight.textContent = `${empTxt} · ${ovrTxt}`;

        if (st.phase === 'GAMEOVER' && !crashShown) {
            crashShown = true;
            const rank = cfg.getRank(st.score);
            dom.crashRank.textContent = rank.label;
            dom.crashRank.style.color = rank.color;
            dom.newHiBadge.hidden = !st.newHi;
            dom.crashReason.textContent = st.crashReason || 'STACK_OVERFLOW';
            dom.finalScore.textContent = st.score;
            dom.finalWave.textContent = st.wave;
            dom.finalBugs.textContent = st.bugsEaten;
            dom.gameOverOverlay.style.display = 'flex';
        }
    }

    function startPlay() {
        audio.unlock();
        crashShown = false;
        dom.menuOverlay.style.display = 'none';
        dom.pauseOverlay.style.display = 'none';
        dom.gameOverOverlay.style.display = 'none';
        dom.pauseBtn.classList.remove('is-active');
        dom.pauseBtn.setAttribute('aria-label', 'Pause game');
        engine.resetGame('PLAY');
        syncHud();
    }

    function togglePause() {
        const st = engine.state;
        if (st.phase !== 'PLAY' && st.phase !== 'PAUSED') return;
        const pausing = st.phase === 'PLAY';
        st.phase = pausing ? 'PAUSED' : 'PLAY';
        dom.pauseOverlay.style.display = pausing ? 'flex' : 'none';
        dom.pauseBtn.classList.toggle('is-active', pausing);
        dom.pauseBtn.setAttribute('aria-label', pausing ? 'Resume game' : 'Pause game');
        if (!pausing) lastTime = performance.now();
    }

    function applyDir(dirName) {
        const vec = DIR_MAP[dirName];
        if (!vec || engine.state.phase !== 'PLAY') return;
        audio.unlock();
        engine.setDirection(vec[0], vec[1]);
    }

    function onKeyDown(e) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
        const st = engine.state;
        if (e.key === 'm' || e.key === 'M') { audio.toggleMute(); updateSfxUi(); return; }
        if (st.phase === 'ATTRACT' || st.phase === 'GAMEOVER') {
            if (e.key === ' ' || e.key === 'Enter' || e.key === 'r' || e.key === 'R') startPlay();
            return;
        }
        if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { togglePause(); return; }
        if (e.key === 'r' || e.key === 'R') { startPlay(); return; }
        if (st.phase !== 'PLAY') return;

        if (KEY_DIRS[e.key]) { applyDir(KEY_DIRS[e.key]); return; }
        if (e.key === ' ' || e.key === 'Shift') { audio.unlock(); engine.triggerOverclock(); return; }
        if (e.key === 'e' || e.key === 'E' || e.key === 'b' || e.key === 'B') { audio.unlock(); engine.triggerEmp(); }
    }

    function wireControls() {
        document.querySelectorAll('.dpad-btn').forEach(btn => {
            const dir = btn.getAttribute('data-dir');
            btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.blur(); applyDir(dir); });
        });
        document.querySelectorAll('.action-btn').forEach(btn => {
            const act = btn.getAttribute('data-action');
            btn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                btn.blur();
                audio.unlock();
                if (engine.state.phase === 'ATTRACT' || engine.state.phase === 'GAMEOVER') {
                    startPlay();
                    return;
                }
                if (act === 'overclock') engine.triggerOverclock();
                if (act === 'emp') engine.triggerEmp();
            });
        });

        dom.sfxBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dom.sfxBtn.blur();
            audio.toggleMute();
            updateSfxUi();
        });
        dom.pauseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dom.pauseBtn.blur();
            togglePause();
        });
    }

    function wireOverlaysAndSwipe() {
        let swipeStart = null;
        [dom.menuOverlay, dom.gameOverOverlay].forEach(el => {
            el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); startPlay(); });
        });
        dom.pauseOverlay.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); togglePause(); });

        dom.frame.addEventListener('pointerdown', (e) => {
            if (e.target !== dom.frame && e.target !== canvas) return;
            if (engine.state.phase === 'ATTRACT' || engine.state.phase === 'GAMEOVER') { startPlay(); return; }
            if (engine.state.phase === 'PAUSED') { togglePause(); return; }
            swipeStart = { x: e.clientX, y: e.clientY };
        });
        dom.frame.addEventListener('pointermove', (e) => {
            if (!swipeStart) return;
            const dx = e.clientX - swipeStart.x;
            const dy = e.clientY - swipeStart.y;
            if (Math.hypot(dx, dy) < 18) return;
            applyDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
            swipeStart = { x: e.clientX, y: e.clientY };
        });
        const clearSwipe = () => { swipeStart = null; };
        window.addEventListener('pointerup', clearSwipe);
        window.addEventListener('pointercancel', clearSwipe);
    }

    function loop(now) {
        requestAnimationFrame(loop);
        const dt = Math.min(80, Math.max(0, now - lastTime));
        lastTime = now;
        if (engine.state.phase !== 'PAUSED' && engine.state.phase !== 'GAMEOVER') {
            accumulator += dt;
            while (accumulator >= cfg.TICK_RATE) {
                engine.step();
                accumulator -= cfg.TICK_RATE;
            }
        }
        ns.render(ctx, engine.state, now);
        syncHud();
    }

    window.addEventListener('keydown', onKeyDown);
    wireControls();
    wireOverlaysAndSwipe();
    updateSfxUi();
    syncHud();
    requestAnimationFrame(loop);
})();
