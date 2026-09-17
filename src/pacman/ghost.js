/**
 * Developer Pacman Compiler v3.0 — Authentic 1980 Ghost AI & Attract Bot
 */
(function (root) {
    'use strict';

    const ns = (root.PacmanCompiler = root.PacmanCompiler || {});
    const cfg = ns.config;
    const DIRS = [
        { x: 0, y: -1 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 1, y: 0 }
    ];

    const SCATTER_CORNERS = {
        blinky: { x: 25, y: -2 },
        pinky: { x: 2, y: -2 },
        inky: { x: 27, y: 29 },
        clyde: { x: 0, y: 29 }
    };

    function isWall(board, gx, gy) {
        if (gy === cfg.TUNNEL_ROW && (gx < 0 || gx >= cfg.COLS)) return false;
        if (gx < 0 || gx >= cfg.COLS || gy < 0 || gy >= cfg.ROWS) return true;
        return board[gy][gx] === 1;
    }

    function isSpawnerGate(gx, gy, allowHouse) {
        if (allowHouse) return false;
        if (gy === 11 && (gx === 13 || gx === 14)) return true;
        return gy >= 12 && gy <= 14 && gx >= 11 && gx <= 16;
    }

    function isNoUpTile(gx, gy) {
        return cfg.NO_UP_TILES.some(t => t.x === gx && t.y === gy);
    }

    function getAheadWithOverflow(pac, tiles) {
        if (pac.dirY === -1) return { x: pac.gridX - tiles, y: pac.gridY - tiles };
        return { x: pac.gridX + pac.dirX * tiles, y: pac.gridY + pac.dirY * tiles };
    }

    function getChaseTarget(ghost, pac, blinky) {
        if (ghost.personality === 'pinky') return getAheadWithOverflow(pac, 4);
        if (ghost.personality === 'inky') {
            const ref = blinky || ghost;
            const pivot = getAheadWithOverflow(pac, 2);
            return { x: pivot.x + (pivot.x - ref.gridX), y: pivot.y + (pivot.y - ref.gridY) };
        }
        if (ghost.personality === 'clyde') {
            const dx = ghost.gridX - pac.gridX;
            const dy = ghost.gridY - pac.gridY;
            return (dx * dx + dy * dy) >= 64 ? { x: pac.gridX, y: pac.gridY } : SCATTER_CORNERS.clyde;
        }
        return { x: pac.gridX, y: pac.gridY };
    }

    class Ghost {
        constructor(spec, waveSpeed) {
            this.name = spec.name;
            this.tag = spec.tag;
            this.color = spec.color;
            this.personality = spec.personality;
            this.speedMul = spec.speedMul;
            this.resetFromSpec(spec, waveSpeed);
        }

        resetFromSpec(spec, waveSpeed) {
            this.gridX = spec.gx;
            this.gridY = spec.gy;
            this.x = spec.gx * cfg.CELL_SIZE;
            this.y = spec.gy * cfg.CELL_SIZE;
            this.state = spec.state;
            this.houseTimer = spec.delay;
            this.baseSpeed = waveSpeed * this.speedMul;
            this.dirX = (spec.state === 'CHASE' || spec.state === 'SCATTER') ? -1 : 0;
            this.dirY = spec.state === 'HOUSE' ? -1 : 0;
            this.pendingFrightened = false;
            this.pendingReverse = false;
            this.regenerated = false;
            this.stunTimer = 0;
            this.lastTileX = spec.gx;
            this.lastTileY = spec.gy;
        }

        queueReverse() {
            if (this.state === 'CHASE' || this.state === 'SCATTER' || this.state === 'FRIGHTENED') {
                this.pendingReverse = true;
            }
        }

        exitHouse() {
            this.state = 'EXITING';
            this.regenerated = false;
            this.gridX = 13;
            this.gridY = 13;
            this.x = 13 * cfg.CELL_SIZE;
            this.y = 13 * cfg.CELL_SIZE;
            this.dirX = 0;
            this.dirY = -1;
            this.lastTileX = -1;
            this.lastTileY = -1;
        }

        getTarget(globalMode, pac, blinky, elroyTier) {
            if (this.state === 'EXITING') return { x: 13, y: 10 };
            if (this.state === 'EATEN') {
                const inDoor = (this.gridX === 13 || this.gridX === 14) && this.gridY >= 10 && this.gridY <= 13;
                return inDoor ? { x: 13, y: 13 } : { x: 13, y: 10 };
            }
            if (this.personality === 'blinky' && elroyTier > 0) return getChaseTarget(this, pac, blinky);
            const effective = this.state === 'SCATTER' ? 'SCATTER' : globalMode;
            if (effective === 'SCATTER') return SCATTER_CORNERS[this.personality] || { x: 13, y: 13 };
            return getChaseTarget(this, pac, blinky);
        }

        getValidDirs(board, avoidReverse) {
            const allowHouse = this.state === 'HOUSE' || this.state === 'EATEN' || this.state === 'EXITING';
            const checkDir = (d, skipRev) => {
                if (skipRev && d.x === -this.dirX && d.y === -this.dirY) return false;
                const nx = this.gridX + d.x;
                const ny = this.gridY + d.y;
                return !isWall(board, nx, ny) && !isSpawnerGate(nx, ny, allowHouse);
            };
            let dirs = DIRS.filter(d => checkDir(d, avoidReverse));
            if ((this.state === 'CHASE' || this.state === 'SCATTER') && isNoUpTile(this.gridX, this.gridY)) {
                const noUp = dirs.filter(d => d.y !== -1);
                if (noUp.length > 0) dirs = noUp;
            }
            if (dirs.length === 0 && avoidReverse) dirs = DIRS.filter(d => checkDir(d, false));
            return dirs;
        }

        decideDirection(board, globalMode, pac, blinky, elroyTier) {
            const allowHouse = this.state === 'HOUSE' || this.state === 'EATEN' || this.state === 'EXITING';
            if (this.pendingReverse) {
                this.pendingReverse = false;
                const rx = -this.dirX;
                const ry = -this.dirY;
                if ((rx !== 0 || ry !== 0) && !isWall(board, this.gridX + rx, this.gridY + ry) && !isSpawnerGate(this.gridX + rx, this.gridY + ry, allowHouse)) {
                    this.dirX = rx;
                    this.dirY = ry;
                    return;
                }
            }
            const dirs = this.getValidDirs(board, true);
            if (!dirs.length) return;
            if (this.state === 'FRIGHTENED') {
                const pick = dirs[Math.floor(Math.random() * dirs.length)];
                this.dirX = pick.x;
                this.dirY = pick.y;
                return;
            }
            const target = this.getTarget(globalMode, pac, blinky, elroyTier);
            let best = dirs[0];
            let bestDist = Infinity;
            for (let i = 0; i < dirs.length; i++) {
                const d = dirs[i];
                const dx = (this.gridX + d.x) - target.x;
                const dy = (this.gridY + d.y) - target.y;
                const distSq = dx * dx + dy * dy;
                if (distSq < bestDist) {
                    bestDist = distSq;
                    best = d;
                }
            }
            this.dirX = best.x;
            this.dirY = best.y;
        }

        getSpeed(elroyTier) {
            let spd = this.baseSpeed;
            if (this.state === 'FRIGHTENED') spd = 0.56;
            else if (this.state === 'EATEN') spd = 1.65;
            else if (this.state === 'EXITING') spd = 1.0;
            else if (this.personality === 'blinky' && elroyTier > 0) {
                const ec = cfg.getElroyConfig(1);
                spd *= elroyTier >= 2 ? ec.tier2Mul : ec.tier1Mul;
            }
            if (this.state !== 'EATEN' && this.gridY === cfg.TUNNEL_ROW && (this.gridX <= 5 || this.gridX >= 22)) {
                spd *= cfg.TUNNEL_SPEED_MUL;
            }
            return spd;
        }

        update(ctxState) {
            if (this.stunTimer > 0) { this.stunTimer--; return; }
            if (this.state === 'HOUSE') { this.stepHouse(ctxState.globalFrightenedTimer); return; }

            const spd = this.getSpeed(ctxState.elroyTier || 0);
            this.x += this.dirX * spd;
            this.y += this.dirY * spd;
            this.wrapTunnel();

            const cx = Math.round(this.x / cfg.CELL_SIZE) * cfg.CELL_SIZE;
            const cy = Math.round(this.y / cfg.CELL_SIZE) * cfg.CELL_SIZE;
            const tileGx = Math.max(0, Math.min(cfg.COLS - 1, Math.round(cx / cfg.CELL_SIZE)));
            const tileGy = Math.max(0, Math.min(cfg.ROWS - 1, Math.round(cy / cfg.CELL_SIZE)));
            if ((tileGx !== this.lastTileX || tileGy !== this.lastTileY) && Math.abs(this.x - cx) <= spd * 0.65 && Math.abs(this.y - cy) <= spd * 0.65) {
                this.x = cx;
                this.y = cy;
                this.gridX = tileGx;
                this.gridY = tileGy;
                this.lastTileX = tileGx;
                this.lastTileY = tileGy;
                this.handleTileArrival(ctxState);
            }
        }

        stepHouse(frightTimer) {
            const topY = 12 * cfg.CELL_SIZE + 3;
            const botY = 13 * cfg.CELL_SIZE + 5;
            this.y += (this.dirY || -1) * 0.45;
            if (this.y <= topY) { this.y = topY; this.dirY = 1; }
            else if (this.y >= botY) { this.y = botY; this.dirY = -1; }
            if (this.houseTimer > 0) this.houseTimer--;
            if (this.regenerated && this.houseTimer <= 0 && (frightTimer <= 0 || this.pendingFrightened)) {
                this.exitHouse();
            }
        }

        wrapTunnel() {
            const ty = cfg.TUNNEL_ROW * cfg.CELL_SIZE;
            if (Math.abs(this.y - ty) < cfg.CELL_SIZE * 0.5) {
                if (this.x < -cfg.CELL_SIZE * 0.5) {
                    this.x = cfg.COLS * cfg.CELL_SIZE - cfg.CELL_SIZE * 0.5;
                    this.gridX = cfg.COLS - 1;
                    this.lastTileX = -1;
                } else if (this.x > cfg.COLS * cfg.CELL_SIZE - cfg.CELL_SIZE * 0.5) {
                    this.x = -cfg.CELL_SIZE * 0.5;
                    this.gridX = 0;
                    this.lastTileX = -1;
                }
            }
        }

        handleTileArrival(ctxState) {
            if (this.state === 'EXITING' && this.gridX === 13 && this.gridY === 10) {
                this.state = (this.pendingFrightened || ctxState.globalFrightenedTimer > 0) ? 'FRIGHTENED' : ctxState.globalMode;
                this.pendingFrightened = false;
                this.dirX = -1;
                this.dirY = 0;
                return;
            }
            if (this.state === 'EATEN' && this.gridX === 13 && this.gridY === 13) {
                this.state = 'HOUSE';
                this.regenerated = true;
                this.houseTimer = 35;
                this.dirX = 0;
                this.dirY = -1;
                this.y = 13 * cfg.CELL_SIZE + 4;
                return;
            }
            this.decideDirection(ctxState.board, ctxState.globalMode, ctxState.pacman, ctxState.blinky, ctxState.elroyTier || 0);
        }
    }

    function pickAttractDir(pac, board, ghosts) {
        const valid = DIRS.filter(d => !isWall(board, pac.gridX + d.x, pac.gridY + d.y) && !isSpawnerGate(pac.gridX + d.x, pac.gridY + d.y, false));
        if (!valid.length) return { x: 0, y: 0 };
        const nonRev = valid.filter(d => !(d.x === -pac.dirX && d.y === -pac.dirY));
        const pool = nonRev.length ? nonRev : valid;
        let best = pool[0];
        let bestScore = -Infinity;
        for (let i = 0; i < pool.length; i++) {
            const d = pool[i];
            const nx = (pac.gridX + d.x + cfg.COLS) % cfg.COLS;
            const ny = pac.gridY + d.y;
            let score = board[ny] && (board[ny][nx] === 0 ? 18 : board[ny][nx] === 3 ? 35 : 0);
            for (let j = 0; j < ghosts.length; j++) {
                const g = ghosts[j];
                const dist = Math.hypot(nx - g.gridX, ny - g.gridY);
                if (g.state === 'FRIGHTENED' && dist < 8) score += (9 - dist) * 14;
                else if (g.state !== 'EATEN' && g.state !== 'HOUSE' && dist < 5) score -= (6 - dist) * 28;
            }
            if (score > bestScore) { bestScore = score; best = d; }
        }
        return best;
    }

    ns.ghost = { Ghost, isWall, isSpawnerGate, isNoUpTile, getChaseTarget, pickAttractDir };
})(typeof window !== 'undefined' ? window : globalThis);
