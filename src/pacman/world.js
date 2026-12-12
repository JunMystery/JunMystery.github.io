/**
 * Developer Pacman Compiler v3.0 — Maze Helpers, Score Persistence & Effects
 */
(function (root) {
    'use strict';

    const ns = (root.PacmanCompiler = root.PacmanCompiler || {});
    const cfg = ns.config;

    function cloneMaze() {
        return cfg.MAZE.map(row => row.slice());
    }

    function countDots(board) {
        let total = 0;
        for (let r = 0; r < cfg.ROWS; r++) {
            for (let c = 0; c < cfg.COLS; c++) {
                if (board[r][c] === 0 || board[r][c] === 3) total++;
            }
        }
        return total;
    }

    function readHiScore() {
        try {
            return parseInt((root.localStorage && root.localStorage.getItem(cfg.HI_KEY)) || '0', 10) || 0;
        } catch (_) {
            return 0;
        }
    }

    function saveHiScore(val) {
        try {
            if (root.localStorage) root.localStorage.setItem(cfg.HI_KEY, String(val));
        } catch (_) {}
    }

    function addCallout(s, x, y, text, color) {
        s.callouts.push({ x, y, text, color, alpha: 1 });
    }

    function addParticles(s, px, py, color, count) {
        const chars = ['0', '1', ';', '{', '}'];
        for (let i = 0; i < count; i++) {
            s.particles.push({
                x: px + cfg.CELL_SIZE * 0.5,
                y: py + cfg.CELL_SIZE * 0.5,
                char: chars[Math.floor(Math.random() * chars.length)],
                vx: (Math.random() - 0.5) * 3.6,
                vy: (Math.random() - 0.5) * 3.6,
                alpha: 1,
                color
            });
        }
    }

    function stepEffects(s) {
        for (let i = s.particles.length - 1; i >= 0; i--) {
            const pt = s.particles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.alpha -= 0.032;
            if (pt.alpha <= 0) s.particles.splice(i, 1);
        }
        for (let i = s.callouts.length - 1; i >= 0; i--) {
            const c = s.callouts[i];
            c.y -= 0.35;
            c.alpha -= 0.022;
            if (c.alpha <= 0) s.callouts.splice(i, 1);
        }
        for (let i = s.empWaves.length - 1; i >= 0; i--) {
            const w = s.empWaves[i];
            w.r += 4.2;
            w.alpha = Math.max(0, 1 - w.r / w.maxR);
            if (w.r >= w.maxR) s.empWaves.splice(i, 1);
        }
        if (s.shake > 0) s.shake = Math.max(0, s.shake - 0.6);
    }

    function consumeTile(s, audio, addScore, triggerDebug) {
        const p = s.pacman;
        const tile = s.board[p.gridY] && s.board[p.gridY][p.gridX];
        if (tile === 0) {
            s.board[p.gridY][p.gridX] = 4;
            s.dotsEatenWave++;
            s.ticksSinceDot = 0;
            s.houseDotCounter++;
            if (s.overclockCooldown > 0) s.overclockCooldown = Math.max(0, s.overclockCooldown - cfg.COOLDOWN_DOT_REDUCE);
            if (s.empCooldown > 0) s.empCooldown = Math.max(0, s.empCooldown - cfg.COOLDOWN_DOT_REDUCE);
            addScore(10);
            addParticles(s, p.x, p.y, cfg.CRT_THEME.dot, 4);
            p.wakaAlt = !p.wakaAlt;
            if (s.phase === 'PLAY' && audio && s.dotsEatenWave % 2 === 0) audio.waka(p.wakaAlt);
        } else if (tile === 3) {
            s.board[p.gridY][p.gridX] = 4;
            s.dotsEatenWave++;
            s.ticksSinceDot = 0;
            s.houseDotCounter++;
            if (s.overclockCooldown > 0) s.overclockCooldown = Math.max(0, s.overclockCooldown - cfg.COOLDOWN_DOT_REDUCE);
            if (s.empCooldown > 0) s.empCooldown = Math.max(0, s.empCooldown - cfg.COOLDOWN_DOT_REDUCE);
            addScore(50);
            addParticles(s, p.x, p.y, cfg.CRT_THEME.power, 10);
            addCallout(s, p.x + 7, p.y - 4, 'DEBUG!', '#38bdf8');
            triggerDebug();
        }
        if (!s.patch && s.patchSpawnsWave < 2 && s.dotsEatenWave >= s.nextPatchAt) {
            const tier = cfg.getWaveConfig(s.wave).patch;
            s.patch = { gx: cfg.PATCH_SPAWN.gx, gy: cfg.PATCH_SPAWN.gy, timer: 480, label: tier.label, points: tier.points, color: tier.color };
            s.patchSpawnsWave++;
            s.nextPatchAt += 75;
        }
        if (s.patch && p.gridX === s.patch.gx && p.gridY === s.patch.gy) {
            addScore(s.patch.points);
            addCallout(s, p.x + 7, p.y - 6, `${s.patch.label} +${s.patch.points}`, s.patch.color);
            addParticles(s, p.x, p.y, s.patch.color, 10);
            if (s.phase === 'PLAY' && audio) audio.patch();
            s.patch = null;
        }
    }

    function computeElroyTier(s) {
        if (s.elroySuspended) {
            const clyde = s.ghosts.find(g => g.personality === 'clyde');
            if (clyde && clyde.state !== 'HOUSE') s.elroySuspended = false;
            else return 0;
        }
        const remaining = s.dotsTotalWave - s.dotsEatenWave;
        const ec = cfg.getElroyConfig(s.wave);
        if (remaining <= ec.tier2Dots) return 2;
        if (remaining <= ec.tier1Dots) return 1;
        return 0;
    }

    function releaseNextHouseGhost(s) {
        const order = ['pinky', 'inky', 'clyde'];
        let nextGhost = null;
        for (let i = 0; i < order.length; i++) {
            const g = s.ghosts.find(gh => gh.personality === order[i] && gh.state === 'HOUSE' && !gh.regenerated);
            if (g) { nextGhost = g; break; }
        }
        if (!nextGhost) {
            s.ticksSinceDot = 0;
            return;
        }
        if (s.globalFrightenedTimer > 0 && !nextGhost.pendingFrightened) return;
        const limits = cfg.getHouseDotLimits(s.wave);
        const dotReady = s.houseDotCounter >= (limits[nextGhost.personality] || 0) && nextGhost.houseTimer <= 0;
        const timerReady = s.ticksSinceDot >= cfg.HOUSE_INACTIVITY_TICKS;
        if (dotReady || timerReady) {
            if (timerReady) s.ticksSinceDot = 0;
            nextGhost.exitHouse();
        }
    }

    function createInitialState() {
        return {
            phase: 'ATTRACT',
            score: 0,
            hiScore: readHiScore(),
            newHi: false,
            wave: 1,
            lives: cfg.INITIAL_LIVES,
            bugsEaten: 0,
            dotsEatenWave: 0,
            dotsTotalWave: 0,
            board: cloneMaze(),
            pacman: { gridX: 13, gridY: 17, x: 13 * cfg.CELL_SIZE, y: 17 * cfg.CELL_SIZE, dirX: -1, dirY: 0, nextDirX: -1, nextDirY: 0, mouthAngle: 0.2, mouthDir: 1, wakaAlt: false },
            ghosts: [],
            globalMode: 'SCATTER',
            modePhaseIndex: 0,
            globalModeTimer: 420,
            globalFrightenedTimer: 0,
            ghostsEatenThisPower: 0,
            houseDotCounter: 0,
            ticksSinceDot: 0,
            elroyTier: 0,
            elroySuspended: false,
            overclockActive: false,
            overclockTimer: 0,
            overclockCooldown: 0,
            empCooldown: 0,
            respawnTimer: 0,
            waveBannerTimer: 0,
            patch: null,
            nextPatchAt: 55,
            patchSpawnsWave: 0,
            crashReason: '',
            particles: [],
            callouts: [],
            empWaves: [],
            trails: [],
            shake: 0
        };
    }

    ns.world = { createInitialState, cloneMaze, countDots, readHiScore, saveHiScore, addCallout, addParticles, stepEffects, consumeTile, computeElroyTier, releaseNextHouseGhost };
})(typeof window !== 'undefined' ? window : globalThis);
