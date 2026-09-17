/* 404 Runner v2.0 — Orchestrator, Input & DOM Telemetry */
(function () {
    'use strict';

    var R = window.Runner404;
    var cfg = R.config;
    var audio = R.audio;
    var engine = R.engine;

    var JUMP_KEYS = { ' ': true, ArrowUp: true, w: true, W: true };
    var DUCK_KEYS = { ArrowDown: true, s: true, S: true };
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
    var hiScoreEl = document.getElementById('hiScore');
    var sfxBtn = document.getElementById('sfxBtn');
    var pauseBtn = document.getElementById('pauseBtn');
    var statusText = document.getElementById('statusText');
    var statusRight = document.getElementById('statusRight');
    var crashRank = document.getElementById('crashRank');
    var newHiBadge = document.getElementById('newHiBadge');
    var crashReason = document.getElementById('crashReason');
    var finalLines = document.getElementById('finalLines');
    var finalPatched = document.getElementById('finalPatched');
    var finalStreak = document.getElementById('finalStreak');

    var state = engine.createState('attract');
    var hiScore = loadHiScore();
    var lastTime = 0;
    var accumulator = 0;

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
    }

    function syncHud() {
        var stage = cfg.STAGES[state.stageIdx] || cfg.STAGES[0];
        scoreEl.textContent = state.score;
        warningsEl.textContent = state.patched;
        hiScoreEl.textContent = Math.max(hiScore, state.score);
        streakBadge.hidden = state.streak < 2;
        if (state.streak >= 2) streakBadge.textContent = 'x' + state.streak;

        var statusColor = stage.accent;
        var label = 'STAGE: ' + stage.name;
        if (state.mode === 'gameover') { label = 'STATUS: CRASH'; statusColor = '#ff7b72'; }
        else if (state.mode === 'paused') { label = 'STATUS: PAUSED'; statusColor = '#ffa657'; }

        statusText.textContent = label;
        statusText.style.color = statusColor;
        statusRight.textContent = state.player.shield ? 'TLS: ARMED' : 'SPEED: ' + (state.speed / cfg.BASE_SPEED).toFixed(1) + 'x';
        pauseBtn.classList.toggle('is-active', state.mode === 'paused');
        pauseBtn.textContent = state.mode === 'paused' ? '▶' : 'II';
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

    function handleCrash(code) {
        triggerShake();
        var beatHi = state.score > hiScore;
        if (beatHi) { hiScore = state.score; saveHiScore(hiScore); }
        var rank = cfg.getRank(state.score);
        crashRank.textContent = 'RANK ' + rank.grade + ' · ' + rank.title;
        crashRank.style.color = rank.color;
        newHiBadge.hidden = !beatHi;
        crashReason.textContent = 'HTTP ' + (code || '404') + ' // PIPELINE HALTED';
        finalLines.textContent = state.score;
        finalPatched.textContent = state.patched;
        finalStreak.textContent = 'x' + state.bestStreak;
        gameOverOverlay.style.display = 'flex';
        syncHud();
    }

    function handleJumpPress() {
        audio.unlock();
        if (state.mode === 'attract' || state.mode === 'gameover') startGame();
        else if (state.mode === 'paused') togglePause();
        else engine.requestJump(state, audio);
    }

    function handleDuckState(active) {
        if (state.mode === 'playing') engine.setDuck(state, active, active ? audio : null);
    }

    function onKeyDown(e) {
        if (JUMP_KEYS[e.key]) { e.preventDefault(); if (!e.repeat) handleJumpPress(); return; }
        if (DUCK_KEYS[e.key]) { e.preventDefault(); if (!e.repeat) handleDuckState(true); return; }
        if (PAUSE_KEYS[e.key]) { e.preventDefault(); togglePause(); return; }
        if (e.key === 'm' || e.key === 'M') { audio.toggleMute(); syncSfxButton(); return; }
        if (RETRY_KEYS[e.key] && state.mode !== 'playing') startGame();
    }

    function bindKeyboard() {
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', function (e) {
            if (JUMP_KEYS[e.key]) engine.releaseJump(state);
            else if (DUCK_KEYS[e.key]) handleDuckState(false);
        });
        window.addEventListener('blur', function () { handleDuckState(false); });
    }

    function bindPointerControls() {
        document.querySelectorAll('[data-action="jump"]').forEach(function (btn) {
            btn.addEventListener('pointerdown', function (e) { e.preventDefault(); handleJumpPress(); });
            ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (evt) {
                btn.addEventListener(evt, function () { engine.releaseJump(state); });
            });
        });
        document.querySelectorAll('[data-action="duck"]').forEach(function (btn) {
            btn.addEventListener('pointerdown', function (e) { e.preventDefault(); handleDuckState(true); });
            ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (evt) {
                btn.addEventListener(evt, function () { handleDuckState(false); });
            });
        });
        gameFrame.addEventListener('pointerdown', function (e) {
            if (!e.target.closest('button')) { e.preventDefault(); handleJumpPress(); }
        });
        gameFrame.addEventListener('pointerup', function () { engine.releaseJump(state); });
        sfxBtn.addEventListener('click', function () { audio.toggleMute(); syncSfxButton(); });
        pauseBtn.addEventListener('click', togglePause);
    }

    function gameLoop(timestamp) {
        requestAnimationFrame(gameLoop);
        var dt = lastTime ? Math.min(100, timestamp - lastTime) : 16.67;
        lastTime = timestamp;
        accumulator += dt;

        var hooks = { audio: audio, onCrash: handleCrash, onShieldBreak: triggerShake };
        while (accumulator >= cfg.TICK_RATE) {
            engine.stepSimulation(state, hooks);
            accumulator -= cfg.TICK_RATE;
        }
        if (state.mode === 'playing') syncHud();
        R.render(ctx, canvas, state);
    }

    syncSfxButton();
    syncHud();
    bindKeyboard();
    bindPointerControls();
    requestAnimationFrame(function (ts) { lastTime = ts; gameLoop(ts); });
})();
