/* Developer Snake: Bio-Circuit v2.0 — Core State Machine, Mechanics & Physics */
(function () {
    'use strict';

    var S = window.SnakeCompiler = window.SnakeCompiler || {};
    var cfg = S.config;
    var arena = S.arena;

    function cloneSnake(list) {
        return list.map(function (c) { return { x: c.x, y: c.y }; });
    }

    function createBaseSnake() {
        return [{ x: 6, y: 10 }, { x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
    }

    function createState(mode) {
        var snake = createBaseSnake();
        var state = {
            mode: mode || 'menu',
            frame: 0,
            score: 0,
            bugsEaten: 0,
            combo: 1,
            maxCombo: 1,
            comboTimer: 0,
            surge: 0,
            surgeTimer: 0,
            phaseTimer: 0,
            phaseCooldown: 0,
            boosting: false,
            stageId: 1,
            crashReason: '',
            snake: snake,
            prevSnake: cloneSnake(snake),
            dir: { dx: 1, dy: 0 },
            turnQueue: [],
            moveAccMs: 0,
            moveAlpha: 1,
            pulseWave: -1,
            food: { x: 14, y: 10 },
            goldFood: null,
            firewalls: [],
            fwSpawnTimer: cfg.FIREWALL_SPAWN_INTERVAL,
            particles: [],
            callouts: [],
            shake: 0,
            flash: 0
        };
        var f = arena.randomFreeCell(state, 3);
        if (f) state.food = f;
        return state;
    }

    function addParticles(state, gx, gy, color, count) {
        var syms = ['0', '1', '<', '>', ';', '{', '}'];
        var cx = (gx + 0.5) * cfg.CELL_SIZE;
        var cy = (gy + 0.5) * cfg.CELL_SIZE;
        for (var i = 0; i < count; i++) {
            var a = Math.random() * Math.PI * 2;
            var sp = 1.2 + Math.random() * 3.8;
            state.particles.push({
                x: cx, y: cy,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                life: 24 + Math.floor(Math.random() * 14),
                maxLife: 38,
                color: i % 3 === 0 ? '#ffffff' : color,
                sym: syms[i % syms.length]
            });
        }
    }

    function addCallout(state, gx, gy, text, color) {
        var px = Math.max(46, Math.min(cfg.CANVAS_W - 46, (gx + 0.5) * cfg.CELL_SIZE));
        var py = Math.max(24, Math.min(cfg.CANVAS_H - 20, gy * cfg.CELL_SIZE));
        state.callouts.push({ x: px, y: py, vy: -0.55, text: text, color: color, life: 48 });
    }

    function stepParticlesAndTimers(state) {
        var i;
        for (i = state.particles.length - 1; i >= 0; i--) {
            var p = state.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.94;
            p.vy *= 0.94;
            p.life -= 1;
            if (p.life <= 0) state.particles.splice(i, 1);
        }
        for (i = state.callouts.length - 1; i >= 0; i--) {
            var c = state.callouts[i];
            c.y += c.vy;
            c.life -= 1;
            if (c.life <= 0) state.callouts.splice(i, 1);
        }
        if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.6);
        if (state.flash > 0) state.flash = Math.max(0, state.flash - 0.06);
        if (state.pulseWave >= 0) {
            state.pulseWave += 0.45;
            if (state.pulseWave > state.snake.length + 2) state.pulseWave = -1;
        }
    }

    function stepAbilityTimers(state) {
        if (state.phaseTimer > 0) state.phaseTimer -= 1;
        if (state.phaseCooldown > 0) state.phaseCooldown -= 1;
        if (state.surgeTimer > 0) state.surgeTimer -= 1;
        if (state.comboTimer > 0 && !state.boosting) {
            state.comboTimer -= 1;
            if (state.comboTimer === 0) state.combo = 1;
        }
        if (state.goldFood) {
            state.goldFood.ttl -= 1;
            if (state.goldFood.ttl <= 0) state.goldFood = null;
        }
    }

    function applyEatReward(state, isGold, gx, gy, emit) {
        var stage = cfg.getStage(state.score);
        state.combo = state.comboTimer > 0 ? Math.min(8, state.combo + 1) : 1;
        if (state.combo > state.maxCombo) state.maxCombo = state.combo;
        state.comboTimer = cfg.COMBO_WINDOW;
        var mult = state.combo * (state.surgeTimer > 0 ? 2 : 1);
        var pts = (isGold ? cfg.GOLD_POINTS : cfg.BUG_POINTS) * mult;
        state.score += pts;
        state.bugsEaten += 1;
        state.pulseWave = 0;
        if (state.phaseCooldown > 0) state.phaseCooldown = Math.max(0, state.phaseCooldown - cfg.PHASE_EAT_REDUCE);

        if (state.surgeTimer <= 0) {
            state.surge = Math.min(cfg.SURGE_MAX, state.surge + (isGold ? cfg.SURGE_GAIN_GOLD : cfg.SURGE_GAIN_BUG));
            if (state.surge >= cfg.SURGE_MAX) {
                state.surge = 0;
                state.surgeTimer = cfg.SURGE_FRAMES;
                state.flash = 0.45;
                addCallout(state, gx, gy - 1, 'OVERCLOCK 2x!', '#e879f9');
                emit('surge');
            }
        }
        var nextStage = cfg.getStage(state.score);
        if (nextStage.id > state.stageId) {
            state.stageId = nextStage.id;
            addCallout(state, 9.5, 2, 'STAGE ' + nextStage.id + ': ' + nextStage.name, nextStage.accent);
            emit('stageUp', nextStage.id);
        }
        addParticles(state, gx, gy, isGold ? '#fde047' : stage.accent, isGold ? 22 : 14);
        addCallout(state, gx, gy, '+' + pts + (mult > 1 ? ' x' + mult : ''), isGold ? '#fde047' : stage.primary);
        emit(isGold ? 'goldEat' : 'eat', state.combo);
    }

    function currentStepMs(state) {
        var ms = Math.max(cfg.MIN_STEP_MS, cfg.BASE_STEP_MS - state.bugsEaten * cfg.STEP_SPEED_BONUS);
        if (state.surgeTimer > 0) ms *= cfg.SURGE_STEP_FACTOR;
        if (state.boosting) ms = Math.max(cfg.MIN_BOOST_MS, ms * cfg.BOOST_FACTOR);
        return ms;
    }

    function advanceGridStep(state, emit) {
        if (state.mode === 'menu') arena.chooseAttractTurn(state);
        if (state.turnQueue.length > 0) state.dir = state.turnQueue.shift();

        var head = state.snake[0];
        var nx = head.x + state.dir.dx;
        var ny = head.y + state.dir.dy;
        var eatBug = state.food && nx === state.food.x && ny === state.food.y;
        var eatGold = state.goldFood && nx === state.goldFood.x && ny === state.goldFood.y;
        var willGrow = eatBug || eatGold;

        if (nx < 0 || nx >= cfg.GRID_COLS || ny < 0 || ny >= cfg.GRID_ROWS) {
            return crashOrResetMenu(state, 'ARRAY_INDEX_OUT_OF_BOUNDS // MEMORY_PERIMETER_BREACH', emit);
        }
        if (state.phaseTimer <= 0 && state.mode === 'playing') {
            if (arena.hasFirewall(state, nx, ny, true)) {
                return crashOrResetMenu(state, 'FIREWALL_INTERRUPT // PROTECTED_SECTOR_VIOLATION', emit);
            }
            if (arena.cellOccupied(state, nx, ny, !willGrow)) {
                return crashOrResetMenu(state, 'CIRCULAR_DEPENDENCY // SELF_LOOP_DETECTED', emit);
            }
        } else if (state.mode === 'menu' && arena.cellOccupied(state, nx, ny, !willGrow)) {
            return crashOrResetMenu(state, '', emit);
        }

        state.prevSnake = cloneSnake(state.snake);
        state.snake.unshift({ x: nx, y: ny });
        if (willGrow) {
            var tail = state.prevSnake[state.prevSnake.length - 1];
            state.prevSnake.push({ x: tail.x, y: tail.y });
            if (eatBug) {
                applyEatReward(state, false, nx, ny, emit);
                var nf = arena.randomFreeCell(state, 2);
                if (nf) state.food = nf;
                if (!state.goldFood && state.bugsEaten % cfg.GOLD_SPAWN_EVERY === 0) {
                    var gf = arena.randomFreeCell(state, 4);
                    if (gf) state.goldFood = { x: gf.x, y: gf.y, ttl: cfg.GOLD_TTL_FRAMES };
                }
            } else if (eatGold) {
                state.goldFood = null;
                applyEatReward(state, true, nx, ny, emit);
            }
        } else {
            state.snake.pop();
        }
        arena.magnetPullFood(state);
    }

    function crashOrResetMenu(state, reason, emit) {
        if (state.mode === 'menu') {
            var fresh = createState('menu');
            Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
            return;
        }
        state.mode = 'over';
        state.crashReason = reason;
        state.shake = 10;
        state.flash = 0.65;
        addParticles(state, state.snake[0].x, state.snake[0].y, '#f43f5e', 26);
        emit('gameOver');
    }

    S.engine = {
        createState: createState,
        startRun: function () { return createState('playing'); },
        togglePause: function (state) {
            if (state.mode === 'playing') state.mode = 'paused';
            else if (state.mode === 'paused') state.mode = 'playing';
            return state.mode;
        },
        queueTurn: function (state, dirName) {
            if (state.mode !== 'playing') return false;
            var vec = cfg.DIRS[dirName];
            if (!vec || state.turnQueue.length >= 2) return false;
            var ref = state.turnQueue.length ? state.turnQueue[state.turnQueue.length - 1] : state.dir;
            if ((vec.dx === -ref.dx && vec.dy === -ref.dy) || (vec.dx === ref.dx && vec.dy === ref.dy)) return false;
            state.turnQueue.push({ dx: vec.dx, dy: vec.dy });
            return true;
        },
        triggerPhase: function (state, onEvent) {
            if (state.mode !== 'playing' || state.phaseTimer > 0 || state.phaseCooldown > 0) return false;
            state.phaseTimer = cfg.PHASE_FRAMES;
            state.phaseCooldown = cfg.PHASE_COOLDOWN;
            addCallout(state, state.snake[0].x, state.snake[0].y - 1, 'PHASE GHOST!', '#a78bfa');
            addParticles(state, state.snake[0].x, state.snake[0].y, '#a78bfa', 12);
            if (onEvent) onEvent('phase');
            return true;
        },
        step: function (state, dtMs, boosting, onEvent) {
            if (state.mode === 'paused') return;
            var emit = onEvent || function () {};
            state.frame += 1;
            state.boosting = !!(boosting && state.mode === 'playing');
            stepParticlesAndTimers(state);
            if (state.mode === 'over') return;

            if (state.mode === 'playing') {
                stepAbilityTimers(state);
                arena.stepFirewalls(state, cfg.getStage(state.score));
            }
            var stepMs = currentStepMs(state);
            state.moveAccMs += dtMs;
            while (state.moveAccMs >= stepMs) {
                state.moveAccMs -= stepMs;
                advanceGridStep(state, emit);
                if (state.mode === 'over') break;
            }
            state.moveAlpha = state.mode === 'over' ? 1 : Math.min(1, state.moveAccMs / stepMs);
        }
    };
})();
