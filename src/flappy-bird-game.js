/* Flappy Compiler v2.0 — Orchestrator, Input & Telemetry HUD */
(function () {
    'use strict';

    var F = window.FlappyCompiler;
    var cfg = F.config;
    var audio = F.audio;
    var engine = F.engine;

    var FLAP_KEYS = { ' ': true, ArrowUp: true, w: true, W: true };
    var DASH_KEYS = { Shift: true, ArrowRight: true, d: true, D: true, x: true, X: true };
    var PAUSE_KEYS = { p: true, P: true, Escape: true };
    var RETRY_KEYS = { r: true, R: true, Enter: true };

    var canvas = document.getElementById('gameCanvas');
    var ctx = canvas.getContext('2d');
    var gameFrame = document.getElementById('gameFrame');
    var menuOverlay = document.getElementById('menuOverlay');
    var pauseOverlay = document.getElementById('pauseOverlay');
    var gameOverOverlay = document.getElementById('gameOverOverlay');
    var scoreEl = document.getElementById('score');
    var warningsEl = document.getElementById('warnings');
    var streakBadge = document.getElementById('streakBadge');
    var phasePips = document.querySelectorAll('#phasePips .phase-pip');
    var hiScoreEl = document.getElementById('hiScore');
    var sfxBtn = document.getElementById('sfxBtn');
    var pauseBtn = document.getElementById('pauseBtn');
    var statusText = document.getElementById('statusText');
    var statusRight = document.getElementById('statusRight');
    var crashRank = document.getElementById('crashRank');
    var newHiBadge = document.getElementById('newHiBadge');
    var crashReason = document.getElementById('crashReason');
    var finalCommits = document.getElementById('finalCommits');
    var finalWarnings = document.getElementById('finalWarnings');
    var finalStreak = document.getElementById('finalStreak');

    var state = engine.createState('attract');
    var hiScore = loadHiScore();
    var lastTime = 0;
    var accumulator = 0;
    var crashLockUntil = 0;

    function loadHiScore() {
        try {
            var val = parseInt(localStorage.getItem(cfg.HI_STORAGE_KEY), 10);
            return Number.isFinite(val) && val > 0 ? val : 0;
        } catch (err) {
            return 0;
        }
    }

    function saveHiScore(val) {
        try { localStorage.setItem(cfg.HI_STORAGE_KEY, String(val)); } catch (err) { return; }
    }

    function triggerShake() {
        gameFrame.classList.remove('shake');
        void gameFrame.offsetWidth;
        gameFrame.classList.add('shake');
    }

    function syncSfxButton() {
        var isMuted = audio.isMuted();
        sfxBtn.classList.toggle('is-muted', isMuted);
        sfxBtn.textContent = isMuted ? 'MUTE' : 'SFX';
        sfxBtn.setAttribute('aria-label', isMuted ? 'Unmute sound effects' : 'Mute sound effects');
    }

    function syncHud() {
        var stage = cfg.STAGES[state.stageIdx] || cfg.STAGES[0];
        scoreEl.textContent = state.score;
        warningsEl.textContent = state.warnings;
        hiScoreEl.textContent = Math.max(hiScore, state.score);
        streakBadge.hidden = state.streak < 2;
        if (state.streak >= 2) streakBadge.textContent = 'x' + state.streak;

        for (var i = 0; i < phasePips.length; i++) {
            phasePips[i].classList.toggle('is-filled', i < state.dashCharges);
            phasePips[i].classList.toggle('is-dashing', state.dashTimer > 0);
        }

        var statusColor = stage.accent;
        var label = 'STAGE: ' + stage.name;
        if (state.mode === 'gameover') { label = 'STATUS: CRASH'; statusColor = '#ff7b72'; }
        else if (state.mode === 'paused') { label = 'STATUS: PAUSED'; statusColor = '#ffa657'; }

        statusText.textContent = label;
        statusText.style.color = statusColor;
        statusRight.textContent = state.dashTimer > 0
            ? 'PHASE: ACTIVE!'
            : 'PHASE: ' + state.dashCharges + '/' + cfg.DASH_MAX + ' · ' + (state.speed / cfg.BASE_SPEED).toFixed(1) + 'x';

        pauseBtn.classList.toggle('is-active', state.mode === 'paused');
        pauseBtn.textContent = state.mode === 'paused' ? '▶' : 'II';
        pauseBtn.setAttribute('aria-label', state.mode === 'paused' ? 'Resume game' : 'Pause game');
    }

    function startGame() {
        audio.unlock();
        menuOverlay.style.display = 'none';
        pauseOverlay.style.display = 'none';
        gameOverOverlay.style.display = 'none';
        engine.resetRun(state, 'playing');
        accumulator = 0;
        syncHud();
    }

    function togglePause() {
        if (state.mode === 'playing') {
            state.mode = 'paused';
            pauseOverlay.style.display = 'flex';
        } else if (state.mode === 'paused') {
            state.mode = 'playing';
            pauseOverlay.style.display = 'none';
            lastTime = performance.now();
            accumulator = 0;
        }
        syncHud();
    }

    function handleCrash(reason) {
        crashLockUntil = performance.now() + 450;
        triggerShake();
        var beatHi = state.score > hiScore;
        if (beatHi) { hiScore = state.score; saveHiScore(hiScore); }
        var rank = cfg.getRank(state.score);
        crashRank.textContent = 'RANK ' + rank.grade + ' · ' + rank.title;
        crashRank.style.color = rank.color;
        newHiBadge.hidden = !beatHi;
        crashReason.textContent = reason || 'COLLISION // TOWER_CORNICE_CLIP';
        finalCommits.textContent = state.score;
        finalWarnings.textContent = state.warnings;
        finalStreak.textContent = 'x' + state.bestStreak;
        gameOverOverlay.style.display = 'flex';
        syncHud();
    }

    function canRestartFromCrash() {
        return performance.now() >= crashLockUntil;
    }

    function handleFlapPress() {
        audio.unlock();
        if (state.mode === 'attract') startGame();
        else if (state.mode === 'gameover') { if (canRestartFromCrash()) startGame(); }
        else if (state.mode === 'paused') togglePause();
        else engine.requestFlap(state, audio);
    }

    function handleDashPress() {
        audio.unlock();
        if (state.mode === 'attract') { startGame(); return; }
        if (state.mode === 'gameover') { if (canRestartFromCrash()) startGame(); return; }
        if (state.mode === 'playing' && engine.requestDash(state, audio)) {
            syncHud();
        }
    }

    function onKeyDown(e) {
        if (FLAP_KEYS[e.key]) { e.preventDefault(); if (!e.repeat) handleFlapPress(); return; }
        if (DASH_KEYS[e.key]) { e.preventDefault(); if (!e.repeat) handleDashPress(); return; }
        if (PAUSE_KEYS[e.key]) { e.preventDefault(); togglePause(); return; }
        if (e.key === 'm' || e.key === 'M') { audio.toggleMute(); syncSfxButton(); return; }
        if (e.key === 'Enter' && state.mode === 'paused') { e.preventDefault(); togglePause(); return; }
        if (RETRY_KEYS[e.key] && (state.mode === 'attract' || state.mode === 'gameover')) {
            e.preventDefault();
            startGame();
        }
    }

    function bindControls() {
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('visibilitychange', function () {
            if (document.hidden && state.mode === 'playing') togglePause();
        });
        document.querySelectorAll('[data-action="flap"]').forEach(function (btn) {
            btn.addEventListener('pointerdown', function (e) { e.preventDefault(); handleFlapPress(); });
        });
        document.querySelectorAll('[data-action="dash"]').forEach(function (btn) {
            btn.addEventListener('pointerdown', function (e) { e.preventDefault(); handleDashPress(); });
        });
        document.querySelectorAll('[data-action="pause"]').forEach(function (btn) {
            btn.addEventListener('pointerdown', function (e) { e.preventDefault(); togglePause(); });
        });
        gameFrame.addEventListener('pointerdown', function (e) {
            if (!e.target.closest('button')) { e.preventDefault(); handleFlapPress(); }
        });
        sfxBtn.addEventListener('click', function () {
            audio.toggleMute();
            syncSfxButton();
            sfxBtn.blur();
        });
        pauseBtn.addEventListener('click', function () {
            togglePause();
            pauseBtn.blur();
        });
    }

    function gameLoop(timestamp) {
        requestAnimationFrame(gameLoop);
        var dt = lastTime ? Math.min(100, timestamp - lastTime) : cfg.TICK_RATE;
        lastTime = timestamp;
        accumulator += dt;

        var hooks = { audio: audio, onCrash: handleCrash };
        while (accumulator >= cfg.TICK_RATE) {
            engine.stepSimulation(state, hooks);
            accumulator -= cfg.TICK_RATE;
        }
        if (state.mode === 'playing') syncHud();
        F.render(ctx, state);
    }

    syncSfxButton();
    syncHud();
    bindControls();
    requestAnimationFrame(function (ts) { lastTime = ts; gameLoop(ts); });
})();
