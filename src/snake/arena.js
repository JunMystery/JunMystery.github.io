/* Developer Snake: Bio-Circuit v2.0 — Arena Queries, Firewalls, Magnet & Attract AI */
(function () {
    'use strict';

    var S = window.SnakeCompiler = window.SnakeCompiler || {};
    var cfg = S.config;

    function cellOccupied(state, x, y, skipTail) {
        var end = skipTail ? state.snake.length - 1 : state.snake.length;
        for (var i = 0; i < end; i++) {
            if (state.snake[i].x === x && state.snake[i].y === y) return true;
        }
        return false;
    }

    function hasFirewall(state, x, y, solidOnly) {
        for (var i = 0; i < state.firewalls.length; i++) {
            var fw = state.firewalls[i];
            if (fw.x === x && fw.y === y && (!solidOnly || fw.warn <= 0)) return true;
        }
        return false;
    }

    function hasPickup(state, x, y) {
        if (state.food && state.food.x === x && state.food.y === y) return true;
        return !!(state.goldFood && state.goldFood.x === x && state.goldFood.y === y);
    }

    function isCellBlocked(state, x, y) {
        return cellOccupied(state, x, y, false) || hasFirewall(state, x, y, false) || hasPickup(state, x, y);
    }

    function inBounds(x, y) {
        return x >= 0 && x < cfg.GRID_COLS && y >= 0 && y < cfg.GRID_ROWS;
    }

    function randomFreeCell(state, minHeadDist) {
        var head = state.snake[0];
        for (var attempt = 0; attempt < 80; attempt++) {
            var x = Math.floor(Math.random() * cfg.GRID_COLS);
            var y = Math.floor(Math.random() * cfg.GRID_ROWS);
            if (isCellBlocked(state, x, y)) continue;
            if (minHeadDist && Math.abs(x - head.x) + Math.abs(y - head.y) < minHeadDist) continue;
            return { x: x, y: y };
        }
        return null;
    }

    function stepFirewalls(state, stage) {
        for (var i = state.firewalls.length - 1; i >= 0; i--) {
            var fw = state.firewalls[i];
            if (fw.warn > 0) fw.warn -= 1;
            else fw.life -= 1;
            if (fw.life <= 0) state.firewalls.splice(i, 1);
        }
        if (stage.maxFirewalls <= 0 || state.firewalls.length >= stage.maxFirewalls) return;
        state.fwSpawnTimer -= 1;
        if (state.fwSpawnTimer > 0) return;
        state.fwSpawnTimer = cfg.FIREWALL_SPAWN_INTERVAL;
        var a = randomFreeCell(state, 5);
        if (!a) return;
        state.firewalls.push({ x: a.x, y: a.y, warn: cfg.FIREWALL_WARN_FRAMES, life: cfg.FIREWALL_LIFE_FRAMES });
        var horiz = Math.random() < 0.5;
        var bx = a.x + (horiz ? 1 : 0);
        var by = a.y + (horiz ? 0 : 1);
        if (inBounds(bx, by) && !isCellBlocked(state, bx, by)) {
            state.firewalls.push({ x: bx, y: by, warn: cfg.FIREWALL_WARN_FRAMES, life: cfg.FIREWALL_LIFE_FRAMES });
        }
    }

    function canMagnetStep(state, x, y) {
        return inBounds(x, y) && !cellOccupied(state, x, y, false) && !hasFirewall(state, x, y, false) &&
            !(state.goldFood && state.goldFood.x === x && state.goldFood.y === y);
    }

    function magnetPullFood(state) {
        if (state.surgeTimer <= 0 || state.frame % 2 === 1) return;
        var h = state.snake[0];
        var dx = h.x - state.food.x;
        var dy = h.y - state.food.y;
        var dist = Math.abs(dx) + Math.abs(dy);
        if (dist <= 1 || dist > 3) return;
        var sx = Math.sign(dx), sy = Math.sign(dy);
        var cand = Math.abs(dx) >= Math.abs(dy) ? [[sx, 0], [0, sy]] : [[0, sy], [sx, 0]];
        for (var i = 0; i < cand.length; i++) {
            if (!cand[i][0] && !cand[i][1]) continue;
            var nx = state.food.x + cand[i][0], ny = state.food.y + cand[i][1];
            if (canMagnetStep(state, nx, ny)) { state.food.x = nx; state.food.y = ny; return; }
        }
    }

    function countSafeExits(state, x, y, dirs) {
        var exits = 0;
        for (var i = 0; i < dirs.length; i++) {
            var ex = x + dirs[i].dx, ey = y + dirs[i].dy;
            if (inBounds(ex, ey) && !cellOccupied(state, ex, ey, false)) exits += 1;
        }
        return exits;
    }

    function chooseAttractTurn(state) {
        var head = state.snake[0];
        var dirs = [cfg.DIRS.up, cfg.DIRS.down, cfg.DIRS.left, cfg.DIRS.right];
        var best = null, bestScore = -1e9;
        for (var i = 0; i < dirs.length; i++) {
            var d = dirs[i];
            if (d.dx === -state.dir.dx && d.dy === -state.dir.dy) continue;
            var nx = head.x + d.dx, ny = head.y + d.dy;
            if (!inBounds(nx, ny) || cellOccupied(state, nx, ny, true)) continue;
            var dist = Math.abs(nx - state.food.x) + Math.abs(ny - state.food.y);
            var val = -dist + countSafeExits(state, nx, ny, dirs) * 2.5;
            if (val > bestScore) { bestScore = val; best = d; }
        }
        if (best && (best.dx !== state.dir.dx || best.dy !== state.dir.dy)) {
            state.turnQueue = [{ dx: best.dx, dy: best.dy }];
        }
    }

    S.arena = {
        cellOccupied: cellOccupied,
        hasFirewall: hasFirewall,
        randomFreeCell: randomFreeCell,
        stepFirewalls: stepFirewalls,
        magnetPullFood: magnetPullFood,
        chooseAttractTurn: chooseAttractTurn
    };
})();
