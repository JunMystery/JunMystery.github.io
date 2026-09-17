/* Developer Snake: Bio-Circuit v2.0 — DOM Orchestrator, Input & Telemetry */
(function () {
    'use strict';

    var S = window.SnakeCompiler;
    var cfg = S.config, engine = S.engine, audio = S.audio;
    var canvas = document.getElementById('gameCanvas');
    var ctx = canvas.getContext('2d');
    var dom = {
        frame: document.getElementById('gameFrame'),
        score: document.getElementById('score'),
        length: document.getElementById('lengthVal'),
        surge: document.getElementById('surgeBadge'),
        hi: document.getElementById('hiScore'),
        sfxBtn: document.getElementById('sfxBtn'),
        pauseBtn: document.getElementById('pauseBtn'),
        menuOverlay: document.getElementById('menuOverlay'),
        pauseOverlay: document.getElementById('pauseOverlay'),
        overOverlay: document.getElementById('gameOverOverlay'),
        crashRank: document.getElementById('crashRank'),
        newHiBadge: document.getElementById('newHiBadge'),
        crashReason: document.getElementById('crashReason'),
        finalScore: document.getElementById('finalScore'),
        finalLen: document.getElementById('finalLen'),
        finalCombo: document.getElementById('finalCombo'),
        statusText: document.getElementById('statusText'),
        statusRight: document.getElementById('statusRight')
    };

    var TURN_KEYS = {
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right'
    };

    function loadHi() {
        try { return parseInt(localStorage.getItem(cfg.STORAGE_HI_KEY), 10) || 0; }
        catch (err) { return 0; }
    }

    function saveHi(val) {
        try { localStorage.setItem(cfg.STORAGE_HI_KEY, String(val)); }
        catch (err) { return; }
    }

    var state = engine.createState('menu');
    var hiScore = loadHi();
    var newHiThisRun = false;
    var lastTs = 0, boostKeysHeld = {}, pointerBoostHeld = false, touchStart = null;
    var cache = {};

    function setCachedText(el, key, value) {
        if (cache[key] === value) return;
        cache[key] = value;
        el.textContent = value;
    }

    function clearBoost() { boostKeysHeld = {}; pointerBoostHeld = false; }

    function handleEvent(ev, data) {
        var map = { eat: audio.eat, goldEat: audio.goldEat, phase: audio.phase, surge: audio.surge, stageUp: audio.stageUp };
        if (map[ev]) { map[ev](data); return; }
        if (ev === 'gameOver') { clearBoost(); audio.gameOver(); showCrashOverlay(); }
    }

    function syncOverlays() {
        var paused = state.mode === 'paused';
        dom.menuOverlay.style.display = state.mode === 'menu' ? 'flex' : 'none';
        dom.pauseOverlay.style.display = paused ? 'flex' : 'none';
        dom.overOverlay.style.display = state.mode === 'over' ? 'flex' : 'none';
        dom.pauseBtn.classList.toggle('is-active', paused);
        dom.pauseBtn.textContent = paused ? '▶' : 'II';
        dom.pauseBtn.setAttribute('aria-label', paused ? 'Resume game' : 'Pause game');
    }

    function syncSfxBtn() {
        var muted = audio.isMuted();
        dom.sfxBtn.classList.toggle('is-muted', muted);
        dom.sfxBtn.setAttribute('aria-pressed', String(muted));
    }

    function showCrashOverlay() {
        var rank = cfg.getRank(state.score);
        dom.crashRank.textContent = rank.label;
        dom.crashRank.style.color = rank.color;
        dom.newHiBadge.hidden = !newHiThisRun;
        dom.crashReason.textContent = state.crashReason || 'RUNTIME_EXCEPTION';
        dom.finalScore.textContent = String(state.score);
        dom.finalLen.textContent = String(state.snake.length);
        dom.finalCombo.textContent = 'x' + state.maxCombo;
        syncOverlays();
    }

    function syncHud() {
        if (state.mode === 'playing' && state.score > hiScore) {
            hiScore = state.score;
            newHiThisRun = true;
            saveHi(hiScore);
        }
        setCachedText(dom.score, 'score', String(state.score));
        setCachedText(dom.length, 'len', String(state.snake.length));
        setCachedText(dom.hi, 'hi', String(hiScore));

        var surgeLbl = state.surgeTimer > 0 ? '2x' : Math.round((state.surge / cfg.SURGE_MAX) * 100) + '%';
        setCachedText(dom.surge, 'surge', surgeLbl);
        dom.surge.classList.toggle('is-active', state.surgeTimer > 0);

        var stage = cfg.getStage(state.score);
        setCachedText(dom.statusText, 'stage', 'STAGE ' + stage.id + ': ' + stage.name);
        var phs = state.phaseTimer > 0 ? 'PHS ACTIVE' : (state.phaseCooldown > 0 ? 'PHS ' + Math.ceil(state.phaseCooldown / 60) + 's' : 'PHS READY');
        var right = (state.surgeTimer > 0 ? '2x OVERCLOCK' : phs) + ' · CMB x' + state.combo;
        setCachedText(dom.statusRight, 'right', right);
    }

    function startNewRun() {
        audio.unlock();
        clearBoost();
        newHiThisRun = false;
        state = engine.startRun();
        syncOverlays();
        syncHud();
    }

    function togglePause() {
        if (state.mode !== 'playing' && state.mode !== 'paused') return;
        clearBoost();
        engine.togglePause(state);
        syncOverlays();
    }

    function triggerPhaseAction() {
        audio.unlock();
        if (state.mode === 'menu' || state.mode === 'over') startNewRun();
        else engine.triggerPhase(state, handleEvent);
    }

    var SYS_KEYS = {
        m: function () { audio.toggleMute(); syncSfxBtn(); },
        M: function () { audio.toggleMute(); syncSfxBtn(); },
        p: togglePause, P: togglePause, Escape: togglePause,
        r: startNewRun, R: startNewRun
    };

    function onKeyDown(e) {
        var key = e.key;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(key) !== -1) e.preventDefault();
        audio.unlock();
        if (SYS_KEYS[key]) { SYS_KEYS[key](); return; }
        if (state.mode === 'menu' || state.mode === 'over') {
            if (key === 'Enter' || key === ' ') startNewRun();
            return;
        }
        if (state.mode === 'paused') {
            if (key === 'Enter' || key === ' ') togglePause();
            return;
        }
        if (TURN_KEYS[key]) { if (engine.queueTurn(state, TURN_KEYS[key])) audio.turn(); return; }
        if (key === 'e' || key === 'E' || key === 'b' || key === 'B') { triggerPhaseAction(); return; }
        if (key === ' ' || key === 'Shift') {
            if (!boostKeysHeld[key]) audio.boostStart();
            boostKeysHeld[key] = true;
        }
    }

    function wireArcadeButtons() {
        document.querySelectorAll('.dpad-btn').forEach(function (btn) {
            btn.addEventListener('pointerdown', function (e) {
                e.preventDefault();
                audio.unlock();
                if (state.mode !== 'playing') { startNewRun(); return; }
                var dir = btn.getAttribute('data-dir');
                if (dir && engine.queueTurn(state, dir)) audio.turn();
            });
        });

        var phaseBtn = document.querySelector('[data-action="phase"]');
        if (phaseBtn) phaseBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); triggerPhaseAction(); });

        var boostBtn = document.querySelector('[data-action="boost"]');
        if (!boostBtn) return;
        var releaseBoost = function () { pointerBoostHeld = false; };
        boostBtn.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            audio.unlock();
            if (state.mode === 'menu' || state.mode === 'over') { startNewRun(); return; }
            if (state.mode === 'paused') { togglePause(); return; }
            if (!pointerBoostHeld) audio.boostStart();
            pointerBoostHeld = true;
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { boostBtn.addEventListener(ev, releaseBoost); });
    }

    function wireCanvasOverlays() {
        [dom.menuOverlay, dom.overOverlay].forEach(function (ov) {
            ov.addEventListener('pointerdown', function (e) {
                e.preventDefault(); e.stopPropagation();
                startNewRun();
            });
        });
        dom.pauseOverlay.addEventListener('pointerdown', function (e) {
            e.preventDefault(); e.stopPropagation();
            if (state.mode === 'paused') togglePause();
        });
        dom.frame.addEventListener('pointerdown', function (e) {
            if (e.target !== canvas && e.target !== dom.frame) return;
            if (state.mode === 'menu' || state.mode === 'over') { e.preventDefault(); startNewRun(); }
            else if (state.mode === 'paused') { e.preventDefault(); togglePause(); }
            else touchStart = { x: e.clientX, y: e.clientY };
        });
        dom.frame.addEventListener('pointerup', function (e) {
            if (!touchStart || state.mode !== 'playing') { touchStart = null; return; }
            var dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y;
            touchStart = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
            var dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
            if (engine.queueTurn(state, dir)) audio.turn();
        });
    }

    function frame(ts) {
        if (!lastTs) lastTs = ts;
        var dt = Math.min(50, Math.max(0, ts - lastTs));
        lastTs = ts;
        var boost = pointerBoostHeld || Object.keys(boostKeysHeld).length > 0;
        engine.step(state, dt, boost, handleEvent);
        syncHud();
        S.render(ctx, state);
        requestAnimationFrame(frame);
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', function (e) { if (boostKeysHeld[e.key]) delete boostKeysHeld[e.key]; });
    window.addEventListener('blur', clearBoost);
    document.addEventListener('visibilitychange', function () {
        if (document.hidden && state.mode === 'playing') { clearBoost(); engine.togglePause(state); syncOverlays(); }
    });
    dom.sfxBtn.addEventListener('click', function () { audio.toggleMute(); syncSfxBtn(); dom.sfxBtn.blur(); });
    dom.pauseBtn.addEventListener('click', function () { togglePause(); dom.pauseBtn.blur(); });

    wireArcadeButtons();
    wireCanvasOverlays();
    syncSfxBtn();
    syncOverlays();
    syncHud();
    requestAnimationFrame(frame);
})();
