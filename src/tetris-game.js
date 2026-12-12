/* Tetris Compiler v3.0 — Orchestrator, DAS/ARR Input, Telemetry & Fixed 60Hz Loop */
(function () {
    'use strict';

    var T = window.TetrisCompiler;
    var cfg = T.config;
    var audio = T.audio;
    var eng = T.engine;
    var renderer = T.renderer;

    var canvas = document.getElementById('gameCanvas');
    var ctx = canvas.getContext('2d');
    var gameFrame = document.getElementById('gameFrame');
    var els = {
        score: document.getElementById('score'),
        lines: document.getElementById('lines'),
        surgeBadge: document.getElementById('surgeBadge'),
        hiScore: document.getElementById('hiScore'),
        sfxBtn: document.getElementById('sfxBtn'),
        pauseBtn: document.getElementById('pauseBtn'),
        menuOverlay: document.getElementById('menuOverlay'),
        pauseOverlay: document.getElementById('pauseOverlay'),
        gameOverOverlay: document.getElementById('gameOverOverlay'),
        crashRank: document.getElementById('crashRank'),
        newHiBadge: document.getElementById('newHiBadge'),
        crashReason: document.getElementById('crashReason'),
        finalScore: document.getElementById('finalScore'),
        finalLines: document.getElementById('finalLines'),
        finalCombo: document.getElementById('finalCombo'),
        statusText: document.getElementById('statusText'),
        statusRight: document.getElementById('statusRight')
    };

    var state = eng.createState();
    var hiScore = loadHiScore();
    var crashShownForRun = false;
    var crashLockUntil = 0;
    var isNewHi = false;
    var dasDir = 0;
    var dasTimer = 0;
    var arrTimer = 0;
    var heldLeft = false;
    var heldRight = false;
    var softDrop = false;
    var lastTs = 0;
    var accumMs = 0;

    var PLAY_KEY_MAP = {
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowUp: 'rotate', w: 'rotate', W: 'rotate', x: 'rotate', X: 'rotate',
        z: 'rotateCCW', Z: 'rotateCCW', q: 'rotateCCW', Q: 'rotateCCW',
        c: 'hold', C: 'hold', h: 'hold', H: 'hold', Shift: 'hold',
        ' ': 'hard'
    };

    function loadHiScore() {
        try {
            return Math.max(0, parseInt(localStorage.getItem(cfg.STORAGE_HI_KEY) || '0', 10) || 0);
        } catch (err) {
            return 0;
        }
    }

    function saveHiScore(val) {
        try {
            localStorage.setItem(cfg.STORAGE_HI_KEY, String(val));
        } catch (err) {
            return;
        }
    }

    function clearHeldInputs() {
        dasDir = 0;
        dasTimer = 0;
        arrTimer = 0;
        heldLeft = false;
        heldRight = false;
        softDrop = false;
    }

    function syncAudioBtn() {
        var muted = audio.isMuted();
        els.sfxBtn.classList.toggle('is-muted', muted);
        els.sfxBtn.setAttribute('aria-label', muted ? 'Unmute sound effects' : 'Mute sound effects');
    }

    function syncHud(force) {
        var stage = cfg.STAGES[state.stageIdx] || cfg.STAGES[0];
        if ((state.mode === 'playing' || state.mode === 'gameover') && state.score > hiScore) {
            hiScore = state.score;
            isNewHi = true;
            saveHiScore(hiScore);
        }
        els.score.textContent = state.score;
        els.lines.textContent = state.lines;
        els.hiScore.textContent = hiScore;

        var surging = state.surgeFrames > 0;
        els.surgeBadge.textContent = surging ? '2X SURGE' : state.surge + '%';
        els.surgeBadge.classList.toggle('is-active', surging);

        els.menuOverlay.style.display = state.mode === 'attract' ? 'flex' : 'none';
        els.pauseOverlay.style.display = state.mode === 'paused' ? 'flex' : 'none';
        els.gameOverOverlay.style.display = state.mode === 'gameover' ? 'flex' : 'none';

        var paused = state.mode === 'paused';
        els.pauseBtn.textContent = paused ? '▶' : 'II';
        els.pauseBtn.classList.toggle('is-active', paused);
        els.pauseBtn.setAttribute('aria-label', paused ? 'Resume game' : 'Pause game');

        els.statusText.textContent = state.mode === 'attract' ? 'STAGE: DEMO AI' : 'STAGE: ' + stage.name;
        els.statusRight.textContent = 'LVL ' + state.level + ' · ' + (surging ? '2X SURGE' : 'SRG ' + state.surge + '%');

        if (state.mode === 'gameover' && (!crashShownForRun || force)) {
            crashShownForRun = true;
            crashLockUntil = performance.now() + cfg.CRASH_LOCK_MS;
            clearHeldInputs();
            var rank = cfg.getRank(state.score);
            els.crashRank.textContent = rank.label;
            els.crashRank.style.color = rank.color;
            els.crashReason.textContent = state.crashReason || 'STACK_OVERFLOW';
            els.finalScore.textContent = state.score;
            els.finalLines.textContent = state.lines;
            els.finalCombo.textContent = 'x' + state.maxCombo;
            els.newHiBadge.hidden = !isNewHi;
        }
    }

    function beginPlay() {
        crashShownForRun = false;
        isNewHi = false;
        clearHeldInputs();
        eng.startRun(state, audio);
        syncHud(true);
    }

    function togglePause() {
        if (state.mode === 'playing') {
            state.mode = 'paused';
            clearHeldInputs();
        } else if (state.mode === 'paused') {
            state.mode = 'playing';
            audio.unlock();
        }
        syncHud(false);
    }

    function startHorizHold(dir) {
        if (dir < 0) heldLeft = true; else heldRight = true;
        if (state.mode !== 'playing') return;
        eng.movePiece(state, dir, audio);
        dasDir = dir;
        dasTimer = 0;
        arrTimer = 0;
    }

    function stopHorizHold(dir) {
        if (dir < 0) heldLeft = false; else heldRight = false;
        if (dasDir !== dir) return;
        if (heldLeft && !heldRight) dasDir = -1;
        else if (heldRight && !heldLeft) dasDir = 1;
        else dasDir = 0;
        dasTimer = 0;
        arrTimer = 0;
    }

    function handleAction(action, pressed) {
        if (action === 'left') { if (pressed) startHorizHold(-1); else stopHorizHold(-1); return; }
        if (action === 'right') { if (pressed) startHorizHold(1); else stopHorizHold(1); return; }
        if (action === 'down') { softDrop = pressed && state.mode === 'playing'; return; }
        if (!pressed) return;

        if (state.mode === 'attract') { beginPlay(); return; }
        if (state.mode === 'paused') { togglePause(); return; }
        if (state.mode === 'gameover') {
            if (performance.now() >= crashLockUntil) beginPlay();
            return;
        }
        if (action === 'rotate') eng.rotatePiece(state, 1, audio);
        else if (action === 'rotateCCW') eng.rotatePiece(state, -1, audio);
        else if (action === 'hold') eng.holdPiece(state, audio);
        else if (action === 'hard') eng.hardDrop(state, audio);
    }

    function handleKeyDown(e) {
        var key = e.key;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(key) !== -1) e.preventDefault();

        if ((key === 'm' || key === 'M') && !e.repeat) {
            audio.toggleMute(); syncAudioBtn();
            return;
        }
        if (key === 'p' || key === 'P' || key === 'Escape') {
            if (!e.repeat && (state.mode === 'playing' || state.mode === 'paused')) togglePause();
            return;
        }
        if (state.mode === 'attract') {
            if (!e.repeat && (key === ' ' || key === 'Enter')) beginPlay();
            return;
        }
        if (state.mode === 'paused') {
            if (!e.repeat && key === 'Enter') togglePause();
            return;
        }
        if (state.mode === 'gameover') {
            if (!e.repeat && (key === ' ' || key === 'Enter' || key === 'r' || key === 'R') && performance.now() >= crashLockUntil) beginPlay();
            return;
        }
        if (!e.repeat && PLAY_KEY_MAP[key]) handleAction(PLAY_KEY_MAP[key], true);
    }

    function handleKeyUp(e) {
        var key = e.key;
        if (key === 'ArrowLeft' || key === 'a' || key === 'A') stopHorizHold(-1);
        else if (key === 'ArrowRight' || key === 'd' || key === 'D') stopHorizHold(1);
        else if (key === 'ArrowDown' || key === 's' || key === 'S') softDrop = false;
    }

    function handleCanvasTap(e) {
        e.preventDefault();
        if (state.mode === 'attract' || state.mode === 'paused' || state.mode === 'gameover') {
            handleAction('rotate', true);
            return;
        }
        var rect = canvas.getBoundingClientRect();
        var cx = ((e.clientX - rect.left) / rect.width) * cfg.CANVAS_W;
        var cy = ((e.clientY - rect.top) / rect.height) * cfg.CANVAS_H;
        var hb = cfg.HOLD_HITBOX;
        if (cx >= hb.x && cx <= hb.x + hb.w && cy >= hb.y && cy <= hb.y + hb.h) {
            eng.holdPiece(state, audio);
        }
    }

    function updateDas(dtMs) {
        if (state.mode !== 'playing' || dasDir === 0) return;
        dasTimer += dtMs;
        if (dasTimer < cfg.DAS_MS) return;
        arrTimer += dtMs;
        while (arrTimer >= cfg.ARR_MS) {
            arrTimer -= cfg.ARR_MS;
            if (!eng.movePiece(state, dasDir, audio)) break;
        }
    }

    function frame(ts) {
        if (!lastTs) lastTs = ts;
        var dt = Math.min(100, Math.max(0, ts - lastTs));
        lastTs = ts;
        accumMs += dt;

        while (accumMs >= cfg.FIXED_DT) {
            accumMs -= cfg.FIXED_DT;
            updateDas(cfg.FIXED_DT);
            eng.stepFrame(state, cfg.FIXED_DT, softDrop, audio);
        }

        renderer.render(ctx, state, ts);
        syncHud(false);
        requestAnimationFrame(frame);
    }

    document.querySelectorAll('.dpad-btn, .action-btn').forEach(function (btn) {
        var action = btn.getAttribute('data-action');
        btn.addEventListener('pointerdown', function (e) { e.preventDefault(); handleAction(action, true); });
        btn.addEventListener('pointerup', function (e) { e.preventDefault(); handleAction(action, false); });
        btn.addEventListener('pointercancel', function () { handleAction(action, false); });
        btn.addEventListener('pointerleave', function () { handleAction(action, false); });
    });

    gameFrame.addEventListener('pointerdown', handleCanvasTap);
    els.sfxBtn.addEventListener('click', function () { audio.toggleMute(); syncAudioBtn(); els.sfxBtn.blur(); });
    els.pauseBtn.addEventListener('click', function () { togglePause(); els.pauseBtn.blur(); });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearHeldInputs);
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            clearHeldInputs();
            if (state.mode === 'playing') { state.mode = 'paused'; syncHud(false); }
        }
    });

    syncAudioBtn();
    syncHud(false);
    requestAnimationFrame(frame);
})();
