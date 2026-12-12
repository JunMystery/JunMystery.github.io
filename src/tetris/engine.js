/* Tetris Compiler v3.0 — Modern Guideline Engine, 7-Bag, SRS & Overclock Surge */
(function () {
    'use strict';

    var T = window.TetrisCompiler = window.TetrisCompiler || {};
    var cfg = T.config;

    function createBoard() { return Array.from({ length: cfg.ROWS }, function () { return Array(cfg.COLS).fill(0); }); }
    function rotateMatrix(m, dir) {
        var N = m.length;
        return m.map(function (row, r) {
            return row.map(function (_, c) { return dir > 0 ? m[N - 1 - c][r] : m[c][N - 1 - r]; });
        });
    }
    function pullFromBag(s) {
        if (!s.bag.length) {
            s.bag = cfg.TYPES.slice();
            for (var i = s.bag.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1)), tmp = s.bag[i];
                s.bag[i] = s.bag[j]; s.bag[j] = tmp;
            }
        }
        return s.bag.pop();
    }
    function isValid(board, matrix, ox, oy) {
        for (var r = 0; r < matrix.length; r++) for (var c = 0; c < matrix[r].length; c++) {
            if (!matrix[r][c]) continue;
            var x = ox + c, y = oy + r;
            if (x < 0 || x >= cfg.COLS || y >= cfg.ROWS || (y >= 0 && board[y][x])) return false;
        }
        return true;
    }
    function getGhostY(board, piece) {
        if (!piece) return 0;
        var d = 0; while (isValid(board, piece.matrix, piece.x, piece.y + d + 1)) d++;
        return piece.y + d;
    }

    function pieceBounds(m) {
        var b = { minR: m.length, maxR: 0, minC: m[0].length, maxC: 0 };
        for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) {
            if (!m[r][c]) continue;
            if (r < b.minR) b.minR = r; if (r > b.maxR) b.maxR = r;
            if (c < b.minC) b.minC = c; if (c > b.maxC) b.maxC = c;
        }
        return b;
    }
    function updateDanger(s) { s.danger = s.board.slice(0, 4).some(function (row) { return row.some(Boolean); }); }
    function addCallout(s, text, color) {
        s.callouts.push({ text: text, color: color, life: 68, yOff: 0 });
        if (s.callouts.length > 4) s.callouts.shift();
    }
    function spawnSparks(s, px, py, w, color, count, upBias) {
        for (var i = 0; i < count; i++) {
            s.particles.push({
                x: px + Math.random() * w, y: py, color: color, alpha: 1,
                vx: (Math.random() - 0.5) * 3.8, vy: (Math.random() - (upBias || 0.65)) * 3.6,
                size: 1.8 + Math.random() * 2.4
            });
        }
    }

    function createState() {
        var s = {
            mode: 'attract', board: createBoard(), bag: [], queue: [], active: null,
            holdType: null, holdLocked: false, score: 0, lines: 0, level: 1, stageIdx: 0,
            combo: -1, maxCombo: 0, b2b: false, tSpins: 0, surge: 0, surgeFrames: 0,
            gravityAccumMs: 0, lockTimerMs: 0, lockResets: 0, lowestY: -2,
            lastActionWasRotate: false, pendingTSpin: false, clearingRows: [], clearTimer: 0,
            shakeY: 0, shakeVel: 0, beams: [], lockFlashes: [], particles: [], callouts: [],
            stageBanner: 0, danger: false, crashReason: '', attractPlan: null, attractTick: 0
        };
        for (var i = 0; i < 4; i++) s.queue.push(pullFromBag(s));
        spawnPiece(s, null, null);
        return s;
    }

    function spawnPiece(s, forcedType, sfx) {
        var type = forcedType || s.queue.shift();
        while (s.queue.length < 3) s.queue.push(pullFromBag(s));
        var m = cfg.SHAPES[type].map(function (r) { return r.slice(); });
        var x = Math.floor((cfg.COLS - m[0].length) / 2), y = type === 'I' ? -1 : 0;
        s.active = { type: type, matrix: m, x: x, y: y, rot: 0 };
        s.gravityAccumMs = 0; s.lockTimerMs = 0; s.lockResets = 0;
        s.lowestY = y; s.lastActionWasRotate = false; s.attractPlan = null;

        if (isValid(s.board, m, x, y)) return true;
        if (s.mode === 'attract') { s.board = createBoard(); s.danger = false; return true; }
        s.active = null; s.mode = 'gameover';
        s.crashReason = 'STACK_OVERFLOW // GRID_MEMORY_EXCEEDED';
        if (sfx && sfx.gameOver) sfx.gameOver();
        return false;
    }

    function resetLockIfGrounded(s) {
        if (s.active && !isValid(s.board, s.active.matrix, s.active.x, s.active.y + 1) && s.lockResets < cfg.MAX_LOCK_RESETS) {
            s.lockTimerMs = 0; s.lockResets++;
        }
    }
    function movePiece(s, dx, sfx) {
        if (!s.active || s.clearTimer > 0 || !isValid(s.board, s.active.matrix, s.active.x + dx, s.active.y)) return false;
        s.active.x += dx; s.lastActionWasRotate = false; resetLockIfGrounded(s);
        if (sfx && sfx.move && s.mode === 'playing') sfx.move();
        return true;
    }

    function rotatePiece(s, dir, sfx) {
        if (!s.active || s.clearTimer > 0 || s.active.type === 'O') return false;
        var p = s.active, nextRot = (p.rot + (dir > 0 ? 1 : 3)) % 4, rotated = rotateMatrix(p.matrix, dir);
        var kicks = (p.type === 'I' ? cfg.KICKS_I : cfg.KICKS_JLSTZ)[p.rot + '>' + nextRot] || [[0, 0]];
        for (var i = 0; i < kicks.length; i++) {
            var kx = p.x + kicks[i][0], ky = p.y + kicks[i][1];
            if (isValid(s.board, rotated, kx, ky)) {
                p.matrix = rotated; p.x = kx; p.y = ky; p.rot = nextRot;
                s.lastActionWasRotate = true; resetLockIfGrounded(s);
                if (sfx && sfx.rotate && s.mode === 'playing') sfx.rotate();
                return true;
            }
        }
        return false;
    }

    function holdPiece(s, sfx) {
        if (!s.active || s.holdLocked || s.clearTimer > 0) return false;
        var prev = s.active.type, swap = s.holdType;
        s.holdType = prev; s.holdLocked = true; spawnPiece(s, swap, sfx);
        if (sfx && sfx.hold && s.mode === 'playing') sfx.hold();
        return true;
    }
    function hardDrop(s, sfx) {
        if (!s.active || s.clearTimer > 0) return 0;
        var p = s.active, gy = getGhostY(s.board, p), dist = gy - p.y;
        if (s.mode === 'playing' && dist > 0) s.score += dist * 2 * (s.surgeFrames > 0 ? 2 : 1);
        var b = pieceBounds(p.matrix), pal = cfg.PALETTES[p.type];
        var beamX = cfg.BOARD_X + (p.x + b.minC) * cfg.CELL, beamW = (b.maxC - b.minC + 1) * cfg.CELL;
        var beamTop = cfg.BOARD_Y + Math.max(0, p.y + b.minR) * cfg.CELL, endY = cfg.BOARD_Y + (gy + b.maxR + 1) * cfg.CELL;
        s.beams.push({ x: beamX, w: beamW, top: beamTop, bottom: endY, color: pal.fill, alpha: 1 });
        p.y = gy; s.shakeY = dist > 1 ? 4.5 : 2.2; s.shakeVel = -0.7;
        spawnSparks(s, beamX, endY, beamW, pal.light, 8, 0.85);
        if (sfx && sfx.hardDrop && s.mode === 'playing') sfx.hardDrop();
        lockPiece(s, sfx);
        return dist;
    }

    function detectTSpin(s) {
        var p = s.active; if (!p || p.type !== 'T' || !s.lastActionWasRotate) return false;
        var cx = p.x + 1, cy = p.y + 1;
        return [[cx - 1, cy - 1], [cx + 1, cy - 1], [cx - 1, cy + 1], [cx + 1, cy + 1]].filter(function (pt) {
            return pt[0] < 0 || pt[0] >= cfg.COLS || pt[1] >= cfg.ROWS || (pt[1] >= 0 && s.board[pt[1]][pt[0]]);
        }).length >= 3;
    }

    function lockPiece(s, sfx) {
        if (!s.active) return;
        var p = s.active, isTSpin = detectTSpin(s), aboveTop = true;
        p.matrix.forEach(function (row, r) {
            row.forEach(function (val, c) {
                if (!val) return;
                var bx = p.x + c, by = p.y + r;
                if (by >= 0 && by < cfg.ROWS) {
                    s.board[by][bx] = p.type; s.lockFlashes.push({ c: bx, r: by, alpha: 0.75 }); aboveTop = false;
                }
            });
        });
        if (aboveTop && s.mode === 'playing') {
            s.active = null; s.mode = 'gameover'; s.crashReason = 'LOCK_OUT // BUFFER_OVERFLOW_TOP';
            if (sfx && sfx.gameOver) sfx.gameOver();
            return;
        }
        s.holdLocked = false; s.pendingTSpin = isTSpin; s.active = null; s.clearingRows = [];
        for (var row = cfg.ROWS - 1; row >= 0; row--) if (s.board[row].every(Boolean)) s.clearingRows.push(row);
        if (s.clearingRows.length > 0) {
            s.clearTimer = cfg.CLEAR_ANIM_FRAMES;
            if (sfx && sfx.clear && s.mode === 'playing') sfx.clear(s.clearingRows.length, Math.max(0, s.combo + 1));
            if (isTSpin && sfx && sfx.tspin && s.mode === 'playing') sfx.tspin();
        } else {
            s.combo = -1; updateDanger(s);
            if (sfx && sfx.lock && s.mode === 'playing') sfx.lock();
            spawnPiece(s, null, sfx);
        }
    }

    function applyClearScoring(s, count, isTSpin, perfect, sfx) {
        var base = isTSpin ? ([400, 800, 1200, 1600][count] || 1600) : ([0, 100, 300, 500, 800][count] || 800);
        var difficult = isTSpin || count === 4, b2bMult = (difficult && s.b2b) ? 1.5 : 1;
        s.b2b = difficult; s.combo++;
        if (s.combo > s.maxCombo) s.maxCombo = s.combo;
        if (isTSpin) s.tSpins++;
        var surgeMult = s.surgeFrames > 0 ? 2 : 1;
        var earned = Math.round((base * s.level * b2bMult + (s.combo > 0 ? 50 * s.combo * s.level : 0) + (perfect ? 2000 * s.level : 0)) * surgeMult);
        s.score += earned; s.lines += count;
        var label = perfect ? 'PERFECT CLEAR!' : (isTSpin ? 'T-SPIN ' + ['', 'SINGLE', 'DOUBLE', 'TRIPLE'][count] : (count === 4 ? 'TETRIS!' : count + ' LINES'));
        addCallout(s, label + (surgeMult > 1 ? ' 2x' : '') + ' +' + earned, difficult ? '#facc15' : '#38bdf8');

        if (s.surgeFrames <= 0) {
            s.surge = Math.min(100, s.surge + count * 18 + (isTSpin ? 24 : 0) + (count === 4 ? 18 : 0) + Math.max(0, s.combo) * 8);
            if (s.surge >= 100) {
                s.surgeFrames = cfg.SURGE_DURATION_FRAMES;
                addCallout(s, 'OVERCLOCK 2x SURGE!', '#e879f9');
                if (sfx && sfx.surge) sfx.surge();
            }
        }
        var nextLvl = Math.floor(s.lines / 10) + 1;
        if (nextLvl > s.level) {
            s.level = nextLvl;
            var nextStage = cfg.getStageIdx(nextLvl);
            if (nextStage !== s.stageIdx) { s.stageIdx = nextStage; s.stageBanner = 110; }
            if (sfx && sfx.levelUp) sfx.levelUp();
        }
    }

    function finalizeClears(s, sfx) {
        var rows = s.clearingRows.slice().sort(function (a, b) { return b - a; });
        rows.forEach(function (r) {
            for (var c = 0; c < cfg.COLS; c++) {
                var pal = cfg.PALETTES[s.board[r][c]] || cfg.PALETTES.I;
                spawnSparks(s, cfg.BOARD_X + c * cfg.CELL, cfg.BOARD_Y + r * cfg.CELL + 10, cfg.CELL, pal.light, 2, 0.5);
            }
            s.board.splice(r, 1);
        });
        for (var k = 0; k < rows.length; k++) s.board.unshift(Array(cfg.COLS).fill(0));
        var perfect = s.board.every(function (row) { return row.every(function (v) { return !v; }); });
        if (s.mode === 'playing') applyClearScoring(s, rows.length, !!s.pendingTSpin, perfect, sfx);
        s.shakeY = Math.min(7, 2.5 + rows.length * 1.1);
        s.clearingRows = []; s.clearTimer = 0; s.pendingTSpin = false;
        updateDanger(s); spawnPiece(s, null, sfx);
    }

    function evalAttract(b) {
        var aggH = 0, holes = 0, lines = 0, prevH = -1, bump = 0;
        for (var r = 0; r < cfg.ROWS; r++) if (b[r].every(Boolean)) lines++;
        for (var c = 0; c < cfg.COLS; c++) {
            var seen = false, colH = 0;
            for (var row = 0; row < cfg.ROWS; row++) {
                if (b[row][c]) { if (!seen) { seen = true; colH = cfg.ROWS - row; } }
                else if (seen) holes++;
            }
            aggH += colH; if (prevH >= 0) bump += Math.abs(colH - prevH); prevH = colH;
        }
        return lines * 3.8 - aggH * 0.52 - holes * 3.2 - bump * 0.22;
    }

    function evalPlacement(board, mat, type, x, startY) {
        var y = startY; while (isValid(board, mat, x, y + 1)) y++;
        var sim = board.map(function (r) { return r.slice(); });
        for (var r = 0; r < mat.length; r++) for (var c = 0; c < mat[r].length; c++) {
            if (mat[r][c] && y + r >= 0 && y + r < cfg.ROWS) sim[y + r][x + c] = type;
        }
        return evalAttract(sim);
    }

    function stepAttract(s) {
        if (!s.active || (++s.attractTick % 7) !== 0) return;
        if (!s.attractPlan) {
            var p = s.active, best = { score: -1e9, rot: 0, x: p.x };
            var mat = cfg.SHAPES[p.type].map(function (r) { return r.slice(); });
            for (var rot = 0; rot < (p.type === 'O' ? 1 : 4); rot++) {
                for (var x = -2; x < cfg.COLS; x++) {
                    if (!isValid(s.board, mat, x, p.y)) continue;
                    var sc = evalPlacement(s.board, mat, p.type, x, p.y);
                    if (sc > best.score) best = { score: sc, rot: rot, x: x };
                }
                mat = rotateMatrix(mat, 1);
            }
            s.attractPlan = best;
        }
        if (s.active.rot !== s.attractPlan.rot) { if (!rotatePiece(s, 1, null)) hardDrop(s, null); }
        else if (s.active.x < s.attractPlan.x) { if (!movePiece(s, 1, null)) hardDrop(s, null); }
        else if (s.active.x > s.attractPlan.x) { if (!movePiece(s, -1, null)) hardDrop(s, null); }
        else hardDrop(s, null);
    }

    function stepFx(s) {
        if (Math.abs(s.shakeY) > 0.1 || Math.abs(s.shakeVel) > 0.05) {
            s.shakeY += s.shakeVel; s.shakeVel -= s.shakeY * 0.36; s.shakeVel *= 0.65;
        } else { s.shakeY = 0; s.shakeVel = 0; }
        s.beams = s.beams.filter(function (b) { b.alpha -= 0.065; return b.alpha > 0; });
        s.lockFlashes = s.lockFlashes.filter(function (f) { f.alpha -= 0.08; return f.alpha > 0; });
        s.particles = s.particles.filter(function (pt) {
            pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.06; pt.alpha -= 0.032; return pt.alpha > 0;
        });
        s.callouts = s.callouts.filter(function (co) { co.life--; co.yOff -= 0.35; return co.life > 0; });
        if (s.stageBanner > 0) s.stageBanner--;
        if (s.surgeFrames > 0) { s.surgeFrames--; s.surge = Math.round((s.surgeFrames / cfg.SURGE_DURATION_FRAMES) * 100); }
    }

    function stepFrame(s, dtMs, softDrop, sfx) {
        if (s.mode === 'paused') return;
        stepFx(s);
        if (s.mode === 'gameover') return;
        if (s.clearTimer > 0) { if (--s.clearTimer <= 0) finalizeClears(s, sfx); return; }
        if (s.mode === 'attract') { stepAttract(s); return; }
        if (!s.active) return;

        if (isValid(s.board, s.active.matrix, s.active.x, s.active.y + 1)) {
            s.lockTimerMs = 0;
            var interval = softDrop ? cfg.SOFT_DROP_MS : cfg.getGravityMs(s.level, s.surgeFrames > 0);
            s.gravityAccumMs += dtMs;
            while (s.gravityAccumMs >= interval && isValid(s.board, s.active.matrix, s.active.x, s.active.y + 1)) {
                s.gravityAccumMs -= interval; s.active.y++;
                if (s.active.y > s.lowestY) { s.lowestY = s.active.y; s.lockResets = 0; }
                s.lastActionWasRotate = false;
                if (softDrop) s.score += (s.surgeFrames > 0 ? 2 : 1);
            }
        } else {
            s.gravityAccumMs = 0; s.lockTimerMs += dtMs;
            if (s.lockTimerMs >= cfg.LOCK_DELAY_MS) lockPiece(s, sfx);
        }
    }

    function startRun(s, sfx) {
        var fresh = createState(); Object.keys(fresh).forEach(function (k) { s[k] = fresh[k]; });
        s.mode = 'playing'; if (sfx && sfx.unlock) sfx.unlock();
    }

    T.engine = {
        createBoard: createBoard, createState: createState, isValid: isValid, getGhostY: getGhostY,
        movePiece: movePiece, rotatePiece: rotatePiece, holdPiece: holdPiece, hardDrop: hardDrop,
        detectTSpin: detectTSpin, stepFrame: stepFrame, startRun: startRun, finalizeClears: finalizeClears
    };
})();
