/* 404 Runner v2.0 — Physics, Stage Waves, Collisions & Attract AI */
(function () {
    'use strict';

    var R = window.Runner404 = window.Runner404 || {};
    var cfg = R.config;

    function createPlayer() {
        return {
            y: cfg.GROUND_Y - cfg.STAND_H, vy: 0, grounded: true, coyote: 0,
            jumpBuffer: 0, airJumps: 1, duckHeld: false, duckTimer: 0,
            squashX: 1, squashY: 1, boostFlame: 0, invuln: 0, shield: false, trail: []
        };
    }

    function isDucking(p) { return !!(p.duckHeld || p.duckTimer > 0); }
    function getPlayerHeight(p) { return isDucking(p) ? cfg.DUCK_H : cfg.STAND_H; }

    function resetRun(state, mode) {
        state.mode = mode || 'playing';
        state.player = createPlayer();
        state.obstacles = []; state.pickups = []; state.particles = []; state.popups = [];
        state.score = 0; state.bonusScore = 0; state.patched = 0;
        state.streak = 0; state.bestStreak = 0;
        state.stageIdx = 0; state.stageBannerTimer = state.mode === 'playing' ? 75 : 0;
        state.hitstop = 0; state.flashAlpha = 0; state.flashColor = '255, 123, 114';
        state.scrollX = 0; state.speed = cfg.BASE_SPEED; state.frame = 0;
        state.spawnTimer = 32; state.shieldCooldown = 540; state.crashCode = '';
        return state;
    }

    function createState(mode) { return resetRun({ mode: mode || 'attract' }, mode || 'attract'); }

    function spawnParticles(state, px, py, color, count, chars) {
        var glyphs = chars || [';', '{', '}', '0', '1'];
        for (var i = 0; i < count; i++) {
            state.particles.push({
                x: px, y: py, char: glyphs[Math.floor(Math.random() * glyphs.length)],
                vx: (Math.random() - 0.45) * 4.2, vy: -Math.random() * 3.4 - 0.7, alpha: 1, color: color
            });
        }
    }

    function addPopup(state, px, py, text, color) {
        state.popups.push({ x: px, y: py, text: text, color: color, alpha: 1 });
    }

    function performGroundJump(state, audio) {
        var p = state.player;
        p.y = cfg.GROUND_Y - cfg.STAND_H;
        p.vy = cfg.JUMP_VEL; p.grounded = false; p.coyote = 0; p.jumpBuffer = 0;
        p.airJumps = 1; p.duckHeld = false; p.duckTimer = 0;
        p.squashX = 0.78; p.squashY = 1.24;
        spawnParticles(state, cfg.PLAYER_X + 8, cfg.GROUND_Y - 2, '#7ee787', 5);
        if (audio) audio.jump();
    }

    function performDoubleJump(state, audio) {
        var p = state.player;
        p.airJumps--; p.jumpBuffer = 0; p.duckHeld = false; p.duckTimer = 0;
        p.vy = cfg.DOUBLE_JUMP_VEL; p.squashX = 0.82; p.squashY = 1.20; p.boostFlame = 12;
        spawnParticles(state, cfg.PLAYER_X + 9, p.y + cfg.STAND_H, '#58a6ff', 8, ['^', '*', '+']);
        if (state.mode === 'playing') addPopup(state, cfg.PLAYER_X + 10, p.y - 6, 'BOOST!', '#58a6ff');
        if (audio) audio.doubleJump();
    }

    function requestJump(state, audio) {
        var p = state.player;
        p.jumpBuffer = cfg.JUMP_BUFFER_FRAMES;
        if (p.grounded || p.coyote > 0) performGroundJump(state, audio);
        else if (p.airJumps > 0) performDoubleJump(state, audio);
    }

    function releaseJump(state) { if (state.player.vy < -3.2) state.player.vy *= cfg.JUMP_CUT; }

    function setDuck(state, active, audio) {
        var p = state.player;
        if (active) {
            if (!isDucking(p)) {
                p.squashX = 1.24; p.squashY = 0.76;
                if (audio) audio.duck();
            }
            p.duckHeld = true;
            p.duckTimer = cfg.DUCK_MIN_FRAMES;
            if (p.grounded) p.y = cfg.GROUND_Y - cfg.DUCK_H;
            else p.vy = Math.max(p.vy, 6.8);
            return;
        }
        p.duckHeld = false;
    }

    function landPlayer(state, targetH, audio) {
        var p = state.player;
        if (!p.grounded) {
            p.squashX = 1.22; p.squashY = 0.80;
            spawnParticles(state, cfg.PLAYER_X + 8, cfg.GROUND_Y, '#58a6ff', 3);
        }
        p.y = cfg.GROUND_Y - targetH; p.vy = 0; p.grounded = true; p.airJumps = 1;
        if (p.jumpBuffer > 0) performGroundJump(state, audio);
    }

    function updatePlayer(state, audio) {
        var p = state.player;
        p.invuln = Math.max(0, p.invuln - 1);
        p.boostFlame = Math.max(0, p.boostFlame - 1);
        p.jumpBuffer = Math.max(0, p.jumpBuffer - 1);
        p.duckTimer = Math.max(0, p.duckTimer - 1);
        p.coyote = p.grounded ? cfg.COYOTE_FRAMES : Math.max(0, p.coyote - 1);

        var targetH = getPlayerHeight(p);
        if (p.grounded) {
            p.y = cfg.GROUND_Y - targetH;
            p.vy = 0;
            if (p.jumpBuffer > 0) performGroundJump(state, audio);
        } else {
            p.vy += isDucking(p) ? cfg.FAST_FALL_GRAVITY : cfg.GRAVITY;
            p.y += p.vy;
            if (p.y >= cfg.GROUND_Y - targetH) landPlayer(state, targetH, audio);
        }
        p.squashX += (1 - p.squashX) * 0.2;
        p.squashY += (1 - p.squashY) * 0.2;
        p.trail.push({ x: cfg.PLAYER_X, y: p.y, h: getPlayerHeight(p) });
        if (p.trail.length > 6) p.trail.shift();
        for (var i = 0; i < p.trail.length; i++) p.trail[i].x -= state.speed;
    }

    function updateStage(state, hooks) {
        var stages = cfg.STAGES;
        var nextIdx = state.stageIdx;
        while (nextIdx + 1 < stages.length && state.score >= stages[nextIdx + 1].minLines) nextIdx++;
        if (nextIdx !== state.stageIdx) {
            state.stageIdx = nextIdx; state.stageBannerTimer = 90;
            spawnParticles(state, cfg.PLAYER_X + 12, state.player.y, stages[nextIdx].accent, 10, ['>', '=', '+']);
            if (hooks.audio) hooks.audio.stageUp();
        }
        if (state.stageBannerTimer > 0) state.stageBannerTimer--;
    }

    function spawnPickupsForWave(state, kind, ox, obsW) {
        if (Math.random() < 0.72) {
            var arcY = kind === 'tall' ? 76 : (kind === 'air' ? 90 : 104);
            state.pickups.push({ kind: '200', x: ox + obsW / 2 - 12, y: arcY, w: 24, h: 15, done: false });
        }
        var allowShield = state.mode === 'playing' && !state.player.shield && state.shieldCooldown <= 0;
        if (allowShield && Math.random() < 0.45) {
            state.pickups.push({ kind: 'tls', x: ox + 96, y: 108, w: 20, h: 20, done: false });
            state.shieldCooldown = 1100;
        }
    }

    function spawnWave(state) {
        state.spawnTimer--;
        state.shieldCooldown = Math.max(0, state.shieldCooldown - 1);
        if (state.spawnTimer > 0) return;

        var pool = ['ground'];
        if (state.stageIdx >= 1 || state.frame > 240) pool.push('air', 'tall');
        if (state.stageIdx >= 2 || state.frame > 550) pool.push('wide');
        var kind = pool[Math.floor(Math.random() * pool.length)];
        var spec = cfg.OBSTACLE_SPECS[kind];
        var ox = cfg.CANVAS_W + 14;

        state.obstacles.push({
            kind: kind, code: spec.codes[Math.floor(Math.random() * spec.codes.length)],
            x: ox, y: kind === 'air' ? spec.y : (cfg.GROUND_Y - spec.h),
            w: spec.w, h: spec.h, color: spec.color, fill: spec.fill
        });
        spawnPickupsForWave(state, kind, ox, spec.w);
        state.spawnTimer = Math.max(46, 86 - state.stageIdx * 10) + Math.floor(Math.random() * 34);
    }

    function updateEntities(state) {
        for (var i = state.obstacles.length - 1; i >= 0; i--) {
            state.obstacles[i].x -= state.speed;
            if (state.obstacles[i].x + state.obstacles[i].w < -24) state.obstacles.splice(i, 1);
        }
        for (var j = state.pickups.length - 1; j >= 0; j--) {
            state.pickups[j].x -= state.speed;
            if (state.pickups[j].done || state.pickups[j].x + state.pickups[j].w < -24) state.pickups.splice(j, 1);
        }
    }

    function boxesOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
        return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    }

    function collectPickup(state, item, hooks) {
        item.done = true;
        if (item.kind === '200') {
            state.patched++;
            state.streak = Math.min(4, state.streak + 1);
            state.bestStreak = Math.max(state.bestStreak, state.streak);
            state.bonusScore += 15 * state.streak;
            spawnParticles(state, item.x + 12, item.y + 8, '#7ee787', 8, ['2', '0', '+']);
            addPopup(state, item.x + 10, item.y - 4, '+200 x' + state.streak, '#7ee787');
            if (hooks.audio) hooks.audio.collect200(state.streak);
            return;
        }
        state.player.shield = true;
        spawnParticles(state, item.x + 10, item.y + 10, '#58a6ff', 10, ['T', 'L', 'S']);
        addPopup(state, item.x + 10, item.y - 4, 'TLS SHIELD!', '#58a6ff');
        if (hooks.audio) hooks.audio.shieldPickup();
    }

    function handleObstacleHit(state, obs, hooks) {
        var p = state.player;
        state.streak = 0; state.hitstop = cfg.HITSTOP_FRAMES;
        if (p.shield) {
            p.shield = false; p.invuln = cfg.INVULN_FRAMES;
            state.flashAlpha = 0.45; state.flashColor = '88, 166, 255';
            spawnParticles(state, cfg.PLAYER_X + 9, p.y + 10, '#58a6ff', 14, ['*', '#', '+']);
            addPopup(state, cfg.PLAYER_X + 12, p.y - 8, 'TLS SAVED!', '#58a6ff');
            if (hooks.audio) hooks.audio.shieldBreak();
            if (hooks.onShieldBreak) hooks.onShieldBreak();
            return;
        }
        state.mode = 'gameover'; state.crashCode = obs.code;
        state.flashAlpha = 0.52; state.flashColor = '255, 123, 114';
        spawnParticles(state, cfg.PLAYER_X + 9, p.y + 10, '#ff7b72', 16, ['!', '4', '0', 'X']);
        if (hooks.audio) hooks.audio.crash();
        if (hooks.onCrash) hooks.onCrash(obs.code);
    }

    function checkCollisions(state, hooks) {
        var p = state.player;
        var px = cfg.PLAYER_X + 2, py = p.y + 1, pw = cfg.PLAYER_W - 4, pBoxH = Math.max(8, getPlayerHeight(p) - 2);
        for (var i = 0; i < state.pickups.length; i++) {
            var item = state.pickups[i];
            if (!item.done && boxesOverlap(px - 2, py - 2, pw + 4, pBoxH + 4, item.x, item.y, item.w, item.h)) {
                collectPickup(state, item, hooks);
            }
        }
        if (state.mode !== 'playing' || p.invuln > 0) return;
        for (var j = 0; j < state.obstacles.length; j++) {
            var o = state.obstacles[j];
            if (boxesOverlap(px, py, pw, pBoxH, o.x + 2, o.y + 2, o.w - 4, o.h - 4)) {
                handleObstacleHit(state, o, hooks);
                return;
            }
        }
    }

    function updateFx(state) {
        if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - 0.045);
        for (var i = state.particles.length - 1; i >= 0; i--) {
            var pt = state.particles[i];
            pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.09; pt.alpha -= 0.032;
            if (pt.alpha <= 0) state.particles.splice(i, 1);
        }
        for (var j = state.popups.length - 1; j >= 0; j--) {
            var pop = state.popups[j];
            pop.y -= 0.65; pop.alpha -= 0.024;
            if (pop.alpha <= 0) state.popups.splice(j, 1);
        }
    }

    function shouldDuckForAir(o) {
        return o.kind === 'air' && o.x + o.w > cfg.PLAYER_X - 4 && o.x < cfg.PLAYER_X + cfg.PLAYER_W + 46;
    }

    function handleAiObstacle(state, o) {
        var p = state.player;
        var dist = o.x - (cfg.PLAYER_X + cfg.PLAYER_W);
        if (o.kind === 'tall' && dist > 4 && dist < 50 && !p.grounded && p.vy > -1.2 && p.airJumps > 0) {
            performDoubleJump(state, null);
        } else if (o.kind !== 'air' && dist > 6 && dist < 46 && p.grounded) {
            performGroundJump(state, null);
        }
    }

    function stepAttractAi(state) {
        var duck = false;
        for (var i = 0; i < state.obstacles.length; i++) {
            var o = state.obstacles[i];
            if (shouldDuckForAir(o)) { duck = true; break; }
            handleAiObstacle(state, o);
        }
        state.player.duckHeld = duck;
    }

    function stepSimulation(state, hooks) {
        var cb = hooks || {};
        if (state.hitstop > 0) { state.hitstop--; updateFx(state); return; }
        if (state.mode !== 'playing' && state.mode !== 'attract') { updateFx(state); return; }
        if (state.mode === 'attract') stepAttractAi(state);

        state.frame++;
        var stage = cfg.STAGES[state.stageIdx];
        state.speed = Math.min((cfg.BASE_SPEED + state.frame * 0.0014) * stage.speedMul, cfg.MAX_SPEED);
        state.scrollX += state.speed;

        updatePlayer(state, state.mode === 'playing' ? cb.audio : null);
        spawnWave(state);
        updateEntities(state);
        checkCollisions(state, cb);
        if (state.mode === 'playing') { state.score = Math.floor(state.frame / 3) + state.bonusScore; updateStage(state, cb); }
        updateFx(state);
    }

    R.engine = {
        createState: createState, resetRun: resetRun,
        isDucking: isDucking, getPlayerHeight: getPlayerHeight,
        requestJump: requestJump, releaseJump: releaseJump,
        setDuck: setDuck, stepSimulation: stepSimulation
    };
})();
