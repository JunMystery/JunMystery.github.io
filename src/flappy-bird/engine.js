/* Flappy Compiler v2.0 — Simulation Engine, Phase-Dash & Skyscraper Spawner */
(function () {
    'use strict';

    var F = window.FlappyCompiler = window.FlappyCompiler || {};
    var cfg = F.config;

    function createBgProps() {
        var stars = [], farSky = [], midSky = [], traffic = [], rain = [], i;
        for (i = 0; i < 30; i++) stars.push({ x: (i * 53) % cfg.CANVAS_W, y: 12 + ((i * 37) % 165), r: i % 3 === 0 ? 1.4 : 0.9, phase: i * 0.7 });
        for (i = 0; i < 18; i++) farSky.push({ x: i * 32, w: 24 + ((i * 5) % 12), h: 58 + ((i * 23) % 92) });
        for (i = 0; i < 14; i++) midSky.push({ x: i * 42, w: 28 + ((i * 7) % 14), h: 42 + ((i * 17) % 74) });
        for (i = 0; i < 8; i++) traffic.push({ x: i * 56, speed: 1.4 + (i % 3) * 0.7, dir: i % 2 === 0 ? 1 : -1, color: i % 2 === 0 ? '#fde047' : '#fb7185' });
        for (i = 0; i < 36; i++) rain.push({ x: (i * 29) % 390, y: (i * 41) % 390, len: 9 + (i % 4) * 3, spd: 5.0 + (i % 3) * 1.5 });
        return { stars: stars, farSky: farSky, midSky: midSky, traffic: traffic, rain: rain };
    }

    function createBird() {
        return { x: cfg.BIRD_X, y: 190, vy: 0, scaleX: 1, scaleY: 1, wingLift: 0, blink: false, dizzy: 0, ghosts: [] };
    }

    function createState(mode) {
        var state = {
            mode: mode || 'attract', tick: 0, scrollX: 0, score: 0, warnings: 0, streak: 0, bestStreak: 0,
            stageIdx: 0, speed: cfg.BASE_SPEED, dashCharges: cfg.DASH_START, dashTimer: 0, graceTimer: 0,
            hitstop: 0, flashTimer: 0, stageBanner: { text: '', color: '#58a6ff', timer: 0 },
            bird: createBird(), towers: [], semicolons: [], particles: [], popups: [], bg: createBgProps()
        };
        spawnTower(state, cfg.CANVAS_W + 60);
        if (state.mode === 'attract') spawnTower(state, cfg.CANVAS_W + 60 + cfg.TOWER_SPACING);
        return state;
    }

    function resetRun(state, mode) {
        state.mode = mode || 'playing';
        state.tick = 0; state.score = 0; state.warnings = 0; state.streak = 0; state.bestStreak = 0;
        state.stageIdx = 0; state.speed = cfg.BASE_SPEED; state.dashCharges = cfg.DASH_START;
        state.dashTimer = 0; state.graceTimer = 0; state.hitstop = 0; state.flashTimer = 0;
        state.stageBanner.timer = 0; state.bird = createBird();
        if (state.mode === 'playing') { state.bird.vy = cfg.FLAP_VEL * 0.78; state.bird.wingLift = 0.9; }
        state.towers = []; state.semicolons = []; state.particles = []; state.popups = [];
        spawnTower(state, cfg.CANVAS_W + 70);
    }

    function spawnParticles(state, x, y, color, count, vxBias) {
        for (var i = 0; i < count; i++) {
            state.particles.push({ x: x, y: y, vx: (vxBias || 0) + (Math.random() - 0.5) * 3.0, vy: (Math.random() - 0.5) * 2.8, life: 1.0, color: color });
        }
    }

    function addPopup(state, x, y, text, color) {
        state.popups.push({ x: x, y: y, text: text, color: color, life: 1.0 });
    }

    function spawnTower(state, startX) {
        var stage = cfg.STAGES[state.stageIdx] || cfg.STAGES[0];
        var gapH = Math.max(cfg.MIN_GAP, cfg.BASE_GAP - state.score * 0.6);
        var usableH = cfg.CANVAS_H - cfg.FLOOR_H;
        var minCenter = 56 + gapH / 2, maxCenter = usableH - 56 - gapH / 2;
        var baseGapY = minCenter + Math.random() * Math.max(20, maxCenter - minCenter);
        var moving = state.mode === 'playing' && Math.random() < stage.moveChance;

        var tw = {
            x: startX, baseGapY: baseGapY, gapY: baseGapY, gapH: gapH, moving: moving,
            moveAmp: moving ? 18 + Math.random() * 12 : 0, moveSpd: moving ? 0.032 + Math.random() * 0.018 : 0,
            phase: Math.random() * Math.PI * 2, seed: Math.floor(Math.random() * 23),
            passed: false, nearChecked: false, glow: 0
        };
        state.towers.push(tw);

        if (state.dashCharges < 2 || Math.random() > 0.25) {
            var offsetY = (Math.random() - 0.5) * (gapH * 0.42);
            state.semicolons.push({ tower: tw, offsetY: offsetY, x: startX + cfg.TOWER_W / 2, y: baseGapY + offsetY, collected: false, pulse: Math.random() * Math.PI * 2 });
        }
    }

    function requestFlap(state, audio) {
        if (state.mode !== 'playing' || state.dashTimer > 0) return;
        state.bird.vy = cfg.FLAP_VEL;
        state.bird.scaleX = 1.24; state.bird.scaleY = 0.78; state.bird.wingLift = 1.0;
        spawnParticles(state, state.bird.x - 10, state.bird.y + 2, '#fde047', 4, -1.2);
        if (audio) audio.flap();
    }

    function requestDash(state, audio) {
        if (state.mode !== 'playing' || state.dashCharges <= 0 || state.dashTimer > 0) return false;
        state.dashCharges -= 1; state.dashTimer = cfg.DASH_FRAMES; state.graceTimer = cfg.DASH_GRACE_FRAMES;
        state.bird.vy = 0; state.bird.scaleX = 1.36; state.bird.scaleY = 0.72;
        addPopup(state, state.bird.x + 14, state.bird.y - 16, 'PHASE!', '#38bdf8');
        spawnParticles(state, state.bird.x - 8, state.bird.y, '#38bdf8', 10, -2.4);
        if (audio) audio.dash();
        return true;
    }

    function resolveStage(state, hooks) {
        var nextIdx = state.stageIdx;
        for (var i = cfg.STAGES.length - 1; i >= 0; i--) {
            if (state.score >= cfg.STAGES[i].minScore) { nextIdx = i; break; }
        }
        if (nextIdx > state.stageIdx) {
            state.stageIdx = nextIdx;
            var st = cfg.STAGES[nextIdx];
            state.stageBanner = { text: 'STAGE ' + (nextIdx + 1) + ' · ' + st.name, color: st.accent, timer: 130 };
            if (hooks && hooks.audio) hooks.audio.stageUp();
        }
        state.speed = Math.min(cfg.MAX_SPEED, cfg.BASE_SPEED * cfg.STAGES[state.stageIdx].speedMul + state.score * 0.018);
    }

    function addScore(state, delta, hooks) {
        state.score += delta;
        resolveStage(state, hooks);
    }

    function circleHitsRect(cx, cy, r, rx, ry, rw, rh) {
        if (rw <= 0 || rh <= 0) return false;
        var dx = cx - Math.max(rx, Math.min(cx, rx + rw));
        var dy = cy - Math.max(ry, Math.min(cy, ry + rh));
        return dx * dx + dy * dy < r * r;
    }

    function triggerCrash(state, reason, hooks) {
        state.mode = 'gameover'; state.hitstop = cfg.HITSTOP_FRAMES;
        state.flashTimer = 14; state.bird.dizzy = 48;
        spawnParticles(state, state.bird.x, state.bird.y, '#fb7185', 16, 0);
        addPopup(state, state.bird.x + 8, state.bird.y - 16, 'CRASH!', '#ff7b72');
        if (hooks && hooks.audio) hooks.audio.crash();
        if (hooks && hooks.onCrash) hooks.onCrash(reason);
    }

    function stepAttract(state) {
        var next = null;
        for (var i = 0; i < state.towers.length; i++) {
            if (state.towers[i].x + cfg.TOWER_W > state.bird.x - 8) { next = state.towers[i]; break; }
        }
        var targetY = next ? next.gapY + 8 : 190;
        if (state.bird.y > targetY && state.bird.vy > 0.35) {
            state.bird.vy = cfg.FLAP_VEL * 0.86;
            state.bird.scaleX = 1.2; state.bird.scaleY = 0.82; state.bird.wingLift = 1.0;
        }
    }

    function stepBird(state, hooks) {
        var b = state.bird;
        if (state.dashTimer > 0) {
            state.dashTimer -= 1; b.vy = 0;
            b.ghosts.push({ x: b.x, y: b.y, a: 0.78 });
            if (b.ghosts.length > 7) b.ghosts.shift();
        } else {
            if (state.graceTimer > 0) state.graceTimer -= 1;
            b.vy = Math.min(cfg.MAX_FALL, b.vy + cfg.GRAVITY);
            b.y += b.vy;
        }
        for (var g = b.ghosts.length - 1; g >= 0; g--) {
            b.ghosts[g].x -= 3.8; b.ghosts[g].a *= 0.8;
            if (b.ghosts[g].a < 0.05) b.ghosts.splice(g, 1);
        }
        b.scaleX += (1 - b.scaleX) * 0.16; b.scaleY += (1 - b.scaleY) * 0.16;
        b.wingLift *= 0.86; b.blink = (state.tick % 165) > 157;

        var floorY = cfg.CANVAS_H - cfg.FLOOR_H;
        if (state.mode === 'attract') {
            if (b.y < 32) { b.y = 32; b.vy = 0.5; }
            if (b.y > floorY - 32) { b.y = floorY - 32; b.vy = cfg.FLAP_VEL * 0.86; }
            return true;
        }
        if (b.y - cfg.BIRD_HIT_R < 0 || b.y + cfg.BIRD_HIT_R > floorY) {
            triggerCrash(state, 'SEG_FAULT // ALTITUDE_BOUNDS_EXCEEDED', hooks);
            return false;
        }
        return true;
    }

    function checkTowerInteraction(state, tw, topH, botY, hooks) {
        var b = state.bird, r = cfg.BIRD_HIT_R, usableH = cfg.CANVAS_H - cfg.FLOOR_H;
        if (state.mode !== 'playing' || b.x + r <= tw.x || b.x - r >= tw.x + cfg.TOWER_W) return true;

        var hitsPipe = circleHitsRect(b.x, b.y, r, tw.x, 0, cfg.TOWER_W, topH) ||
            circleHitsRect(b.x, b.y, r, tw.x, botY, cfg.TOWER_W, usableH - botY);
        if (hitsPipe) {
            if (state.dashTimer > 0 || state.graceTimer > 0) {
                if (state.tick % 2 === 0) spawnParticles(state, b.x, b.y, '#38bdf8', 2, -1);
                return true;
            }
            triggerCrash(state, tw.moving ? 'COLLISION // ELEVATOR_TOWER_CLIP' : 'COLLISION // TOWER_CORNICE_CLIP', hooks);
            return false;
        }
        if (!tw.nearChecked && state.dashTimer === 0 && Math.min((b.y - r) - topH, botY - (b.y + r)) < 11) {
            tw.nearChecked = true;
            addScore(state, 1, hooks);
            addPopup(state, b.x + 12, b.y - 18, 'NEAR MISS! +1', '#fde047');
            spawnParticles(state, b.x, b.y, '#fde047', 8, 0);
            if (hooks && hooks.audio) hooks.audio.nearMiss();
        }
        return true;
    }

    function stepTowers(state, moveX, hooks) {
        for (var i = state.towers.length - 1; i >= 0; i--) {
            var tw = state.towers[i];
            tw.x -= moveX;
            if (tw.moving) tw.gapY = tw.baseGapY + Math.sin(state.tick * tw.moveSpd + tw.phase) * tw.moveAmp;
            if (tw.glow > 0) tw.glow *= 0.91;
            var topH = tw.gapY - tw.gapH / 2, botY = tw.gapY + tw.gapH / 2;
            if (!checkTowerInteraction(state, tw, topH, botY, hooks)) return false;

            if (!tw.passed && tw.x + cfg.TOWER_W < state.bird.x) {
                tw.passed = true; tw.glow = 1;
                if (state.mode === 'playing') {
                    addScore(state, 1, hooks);
                    addPopup(state, state.bird.x + 10, state.bird.y - 14, '+1', '#7ee787');
                    if (hooks && hooks.audio) hooks.audio.score();
                }
            }
            if (tw.x + cfg.TOWER_W < -24) state.towers.splice(i, 1);
        }
        var last = state.towers[state.towers.length - 1];
        if (!last || cfg.CANVAS_W - last.x >= cfg.TOWER_SPACING) spawnTower(state, cfg.CANVAS_W + 18);
        return true;
    }

    function collectSemicolon(state, s, hooks) {
        s.collected = true; state.warnings += 1; state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        var charged = state.dashCharges < cfg.DASH_MAX;
        if (charged) state.dashCharges += 1;
        if (state.streak % 3 === 0) addScore(state, 1, hooks);
        addPopup(state, s.x, s.y - 10, charged ? '+⚡ PHASE' : '; +FIX', charged ? '#38bdf8' : '#fde047');
        spawnParticles(state, s.x, s.y, '#fde047', 10, 0);
        if (hooks && hooks.audio) hooks.audio.semicolon(state.streak);
    }

    function stepCollectibles(state, moveX, hooks) {
        var b = state.bird;
        for (var i = state.semicolons.length - 1; i >= 0; i--) {
            var s = state.semicolons[i];
            s.x -= moveX;
            if (s.tower) s.y = s.tower.gapY + s.offsetY;
            s.pulse += 0.08;
            if (state.mode === 'playing' && !s.collected && Math.hypot(b.x - s.x, b.y - s.y) < cfg.BIRD_HIT_R + 14) {
                collectSemicolon(state, s, hooks);
                state.semicolons.splice(i, 1);
                continue;
            }
            if (state.mode === 'playing' && !s.collected && s.x + 14 < b.x - cfg.BIRD_HIT_R - 12 && state.streak > 0) state.streak = 0;
            if (s.x < -24) state.semicolons.splice(i, 1);
        }
    }

    function stepEffects(state, moveX) {
        if (state.flashTimer > 0) state.flashTimer -= 1;
        if (state.stageBanner.timer > 0) state.stageBanner.timer -= 1;
        if (state.bird.dizzy > 0) state.bird.dizzy -= 1;
        var i;
        for (i = 0; i < state.bg.traffic.length; i++) {
            var car = state.bg.traffic[i]; car.x += car.speed * car.dir;
            if (car.dir > 0 && car.x > cfg.CANVAS_W + 20) car.x = -20;
            if (car.dir < 0 && car.x < -20) car.x = cfg.CANVAS_W + 20;
        }
        for (i = 0; i < state.bg.rain.length; i++) {
            var r = state.bg.rain[i]; r.x -= 1.4 + moveX * 0.3; r.y += r.spd;
            if (r.y > cfg.CANVAS_H - cfg.FLOOR_H) { r.y = -10; r.x = (r.x + 70) % (cfg.CANVAS_W + 20); }
            if (r.x < -12) r.x += cfg.CANVAS_W + 24;
        }
        for (i = state.particles.length - 1; i >= 0; i--) {
            var p = state.particles[i]; p.x += p.vx; p.y += p.vy; p.life -= 0.032;
            if (p.life <= 0) state.particles.splice(i, 1);
        }
        for (i = state.popups.length - 1; i >= 0; i--) {
            var pop = state.popups[i]; pop.y -= 0.7; pop.life -= 0.024;
            if (pop.life <= 0) state.popups.splice(i, 1);
        }
    }

    function stepSimulation(state, hooks) {
        if (state.mode === 'paused') return;
        if (state.hitstop > 0) { state.hitstop -= 1; if (state.flashTimer > 0) state.flashTimer -= 1; return; }
        if (state.mode === 'gameover') { stepEffects(state, 0); return; }
        state.tick += 1;
        var moveX = state.dashTimer > 0 ? state.speed * cfg.DASH_SPEED_MUL : state.speed;
        state.scrollX += moveX;
        if (state.mode === 'attract') stepAttract(state);
        if (!stepBird(state, hooks)) return;
        if (!stepTowers(state, moveX, hooks)) return;
        stepCollectibles(state, moveX, hooks);
        stepEffects(state, moveX);
    }

    F.engine = {
        createState: createState, resetRun: resetRun,
        requestFlap: requestFlap, requestDash: requestDash,
        stepSimulation: stepSimulation, circleHitsRect: circleHitsRect
    };
})();
