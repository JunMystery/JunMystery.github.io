/**
 * Developer Pacman Compiler v3.0 — Core Fixed-Timestep Engine
 */
(function (root) {
    'use strict';

    const ns = (root.PacmanCompiler = root.PacmanCompiler || {});
    const cfg = ns.config;
    const { Ghost, isWall, isSpawnerGate, pickAttractDir } = ns.ghost;
    const world = ns.world;

    function createEngine(audio) {
        const s = world.createInitialState();

        function spawnActors(waveNum, preserveSchedule) {
            const wc = cfg.getWaveConfig(waveNum);
            const sched = cfg.getModeSchedule(waveNum);
            const p = s.pacman;
            p.gridX = cfg.SPAWN_PAC.gx;
            p.gridY = cfg.SPAWN_PAC.gy;
            p.x = p.gridX * cfg.CELL_SIZE;
            p.y = p.gridY * cfg.CELL_SIZE;
            p.dirX = -1; p.dirY = 0; p.nextDirX = -1; p.nextDirY = 0;
            p.mouthAngle = 0.2;
            if (!preserveSchedule) {
                s.modePhaseIndex = 0;
                s.globalMode = sched[0].mode;
                s.globalModeTimer = sched[0].ticks;
                s.elroySuspended = false;
            } else {
                s.elroySuspended = true;
            }
            s.houseDotCounter = 0;
            s.ticksSinceDot = 0;
            s.ghosts = cfg.GHOST_SPECS.map(spec => new Ghost(spec, wc.speed));
            s.ghosts[0].state = s.globalMode;
            s.globalFrightenedTimer = 0;
            s.ghostsEatenThisPower = 0;
            s.trails = [];
        }

        function resetGame(phaseName) {
            s.phase = phaseName;
            s.score = 0; s.newHi = false; s.wave = 1; s.lives = cfg.INITIAL_LIVES; s.bugsEaten = 0;
            s.board = world.cloneMaze();
            s.dotsTotalWave = world.countDots(s.board);
            s.dotsEatenWave = 0;
            s.elroyTier = 0;
            s.overclockActive = false; s.overclockTimer = 0; s.overclockCooldown = 0; s.empCooldown = 0;
            s.respawnTimer = 0; s.waveBannerTimer = phaseName === 'PLAY' ? 45 : 0;
            s.patch = null; s.nextPatchAt = 55; s.patchSpawnsWave = 0; s.crashReason = '';
            s.particles = []; s.callouts = []; s.empWaves = []; s.shake = 0;
            spawnActors(1, false);
        }

        function addScore(pts) {
            if (s.phase !== 'PLAY') return;
            s.score += pts;
            if (s.score > s.hiScore) {
                s.hiScore = s.score;
                s.newHi = true;
                world.saveHiScore(s.hiScore);
            }
        }

        function triggerOverclock() {
            if (s.phase !== 'PLAY' || s.overclockActive || s.overclockCooldown > 0 || s.respawnTimer > 0) return false;
            s.overclockActive = true;
            s.overclockTimer = cfg.OVERCLOCK_TICKS;
            s.overclockCooldown = cfg.OVERCLOCK_COOLDOWN;
            if (audio) audio.overclock();
            world.addCallout(s, s.pacman.x + 7, s.pacman.y - 4, 'OVERCLOCK!', cfg.CRT_THEME.overclock);
            return true;
        }

        function triggerEmp() {
            if (s.phase !== 'PLAY' || s.empCooldown > 0 || s.respawnTimer > 0) return false;
            s.empCooldown = cfg.EMP_COOLDOWN;
            const px = s.pacman.x + cfg.CELL_SIZE * 0.5;
            const py = s.pacman.y + cfg.CELL_SIZE * 0.5;
            s.empWaves.push({ x: px, y: py, r: 6, maxR: cfg.EMP_RADIUS, alpha: 1 });
            let hit = 0;
            for (let i = 0; i < s.ghosts.length; i++) {
                const g = s.ghosts[i];
                if (g.state === 'HOUSE' || g.state === 'EATEN') continue;
                if (Math.hypot((g.x + 7) - px, (g.y + 7) - py) <= cfg.EMP_RADIUS) {
                    g.stunTimer = cfg.EMP_STUN_TICKS;
                    hit++;
                    world.addParticles(s, g.x, g.y, cfg.CRT_THEME.emp, 6);
                }
            }
            if (audio) audio.emp();
            world.addCallout(s, px, py - 8, hit ? `EMP x${hit}!` : 'EMP!', cfg.CRT_THEME.emp);
            return true;
        }

        function setDirection(dx, dy) {
            const p = s.pacman;
            p.nextDirX = dx;
            p.nextDirY = dy;
            if ((p.dirX !== 0 || p.dirY !== 0) && dx === -p.dirX && dy === -p.dirY) {
                p.dirX = dx;
                p.dirY = dy;
            }
        }

        function triggerDebug() {
            const wc = cfg.getWaveConfig(s.wave);
            s.ghostsEatenThisPower = 0;
            s.globalFrightenedTimer = wc.frightTicks;
            if (s.phase === 'PLAY' && audio) audio.power();
            for (let i = 0; i < s.ghosts.length; i++) {
                const g = s.ghosts[i];
                if (g.state === 'HOUSE' || g.state === 'EXITING') {
                    g.pendingFrightened = true;
                    if (g.houseTimer > 24) g.houseTimer = 24;
                } else if (g.state !== 'EATEN') {
                    g.state = 'FRIGHTENED';
                    g.queueReverse();
                }
            }
        }

        function stepPacman() {
            const p = s.pacman;
            const prevX = p.x;
            const prevY = p.y;
            const spd = s.overclockActive ? cfg.PAC_SPEED * cfg.OVERCLOCK_MULT : cfg.PAC_SPEED;
            const cx = Math.round(p.x / cfg.CELL_SIZE) * cfg.CELL_SIZE;
            const cy = Math.round(p.y / cfg.CELL_SIZE) * cfg.CELL_SIZE;
            const gx = Math.max(0, Math.min(cfg.COLS - 1, Math.round(cx / cfg.CELL_SIZE)));
            const gy = Math.max(0, Math.min(cfg.ROWS - 1, Math.round(cy / cfg.CELL_SIZE)));

            if (Math.abs(p.x - cx) <= cfg.CORNER_TOL && Math.abs(p.y - cy) <= cfg.CORNER_TOL && (p.nextDirX !== p.dirX || p.nextDirY !== p.dirY)) {
                const nx = gx + p.nextDirX;
                const ny = gy + p.nextDirY;
                if (!isWall(s.board, nx, ny) && !isSpawnerGate(nx, ny, false)) {
                    p.x = cx; p.y = cy; p.dirX = p.nextDirX; p.dirY = p.nextDirY;
                }
            }

            const fwdBlocked = isWall(s.board, gx + p.dirX, gy + p.dirY) || isSpawnerGate(gx + p.dirX, gy + p.dirY, false);
            if (fwdBlocked && ((p.dirX > 0 && p.x >= cx) || (p.dirX < 0 && p.x <= cx) || (p.dirY > 0 && p.y >= cy) || (p.dirY < 0 && p.y <= cy))) {
                p.x = cx; p.y = cy;
            } else {
                p.x += p.dirX * spd;
                p.y += p.dirY * spd;
            }

            if (Math.abs(p.y - cfg.TUNNEL_ROW * cfg.CELL_SIZE) < cfg.CELL_SIZE * 0.5) {
                if (p.x < -cfg.CELL_SIZE * 0.5) p.x = cfg.COLS * cfg.CELL_SIZE - cfg.CELL_SIZE * 0.5;
                else if (p.x > cfg.COLS * cfg.CELL_SIZE - cfg.CELL_SIZE * 0.5) p.x = -cfg.CELL_SIZE * 0.5;
            }

            p.gridX = Math.max(0, Math.min(cfg.COLS - 1, Math.round(p.x / cfg.CELL_SIZE)));
            p.gridY = Math.max(0, Math.min(cfg.ROWS - 1, Math.round(p.y / cfg.CELL_SIZE)));
            world.consumeTile(s, audio, addScore, triggerDebug);

            const moved = Math.abs(p.x - prevX) > 0.01 || Math.abs(p.y - prevY) > 0.01;
            if (moved) {
                p.mouthAngle += 0.045 * p.mouthDir * (s.overclockActive ? 1.5 : 1);
                if (p.mouthAngle >= 0.38 || p.mouthAngle <= 0.05) p.mouthDir *= -1;
            }
            if (s.overclockActive && moved) {
                s.trails.unshift({ x: p.x, y: p.y, alpha: 0.45 });
                if (s.trails.length > 6) s.trails.pop();
            } else if (s.trails.length) {
                s.trails.pop();
            }
        }

        function onPlayerCaught(g) {
            s.shake = 10;
            world.addParticles(s, s.pacman.x, s.pacman.y, g.color, 14);
            if (s.phase === 'ATTRACT') { resetGame('ATTRACT'); return; }
            s.lives--;
            if (s.lives > 0) {
                if (audio) audio.loseLife();
                s.respawnTimer = cfg.RESPAWN_TICKS;
                s.overclockActive = false;
                spawnActors(s.wave, true);
                world.addCallout(s, 196, 180, `${s.lives} LIVES LEFT`, '#facc15');
            } else {
                s.phase = 'GAMEOVER';
                s.crashReason = `CAUGHT BY ${g.name.toUpperCase()}`;
                if (audio) audio.crash();
            }
        }

        function handleGhostCollisions() {
            const p = s.pacman;
            for (let i = 0; i < s.ghosts.length; i++) {
                const g = s.ghosts[i];
                if (g.state === 'EATEN' || g.state === 'HOUSE' || g.state === 'EXITING') continue;
                if (Math.hypot(p.x - g.x, p.y - g.y) >= cfg.CELL_SIZE * 0.78) continue;
                if (g.state === 'FRIGHTENED') {
                    g.state = 'EATEN';
                    g.stunTimer = 0;
                    s.ghostsEatenThisPower++;
                    s.bugsEaten++;
                    const pts = 200 * Math.pow(2, Math.min(3, s.ghostsEatenThisPower - 1));
                    addScore(pts);
                    world.addCallout(s, g.x + 7, g.y - 4, `+${pts}`, '#38bdf8');
                    world.addParticles(s, g.x, g.y, '#38bdf8', 10);
                    if (s.phase === 'PLAY' && audio) audio.eatGhost(s.ghostsEatenThisPower - 1);
                } else if (g.stunTimer <= 0) {
                    onPlayerCaught(g);
                    return;
                }
            }
        }

        function advanceWave() {
            s.wave++;
            s.board = world.cloneMaze();
            s.dotsTotalWave = world.countDots(s.board);
            s.dotsEatenWave = 0;
            s.elroyTier = 0;
            s.patch = null; s.nextPatchAt = 55; s.patchSpawnsWave = 0;
            s.waveBannerTimer = cfg.WAVE_BANNER_TICKS;
            spawnActors(s.wave, false);
            if (s.phase === 'PLAY') {
                addScore(500 * (s.wave - 1));
                if (audio) audio.waveClear();
                world.addCallout(s, 196, 175, `WAVE ${s.wave}!`, '#7ee787');
            }
        }

        function stepModeSchedule() {
            if (s.globalFrightenedTimer > 0 && --s.globalFrightenedTimer === 0) {
                s.ghosts.forEach(g => { if (g.state === 'FRIGHTENED') g.state = s.globalMode; g.pendingFrightened = false; });
                return;
            }
            if (s.globalFrightenedTimer > 0 || !Number.isFinite(s.globalModeTimer)) return;
            if (--s.globalModeTimer <= 0) {
                const sched = cfg.getModeSchedule(s.wave);
                s.modePhaseIndex = Math.min(sched.length - 1, s.modePhaseIndex + 1);
                const next = sched[s.modePhaseIndex];
                s.globalMode = next.mode;
                s.globalModeTimer = next.ticks;
                s.ghosts.forEach(g => {
                    if (g.state === 'CHASE' || g.state === 'SCATTER') {
                        g.state = s.globalMode;
                        g.queueReverse();
                    }
                });
            }
        }

        function step() {
            if (s.phase === 'PAUSED' || s.phase === 'GAMEOVER') return;
            world.stepEffects(s);
            if (s.respawnTimer > 0) { s.respawnTimer--; return; }
            if (s.waveBannerTimer > 0) s.waveBannerTimer--;

            if (s.overclockActive && --s.overclockTimer <= 0) s.overclockActive = false;
            if (s.overclockCooldown > 0) s.overclockCooldown--;
            if (s.empCooldown > 0) s.empCooldown--;
            if (s.patch && --s.patch.timer <= 0) s.patch = null;

            stepModeSchedule();
            if (s.phase === 'ATTRACT') {
                const ai = pickAttractDir(s.pacman, s.board, s.ghosts);
                setDirection(ai.x, ai.y);
            }

            stepPacman();
            s.ticksSinceDot++;
            world.releaseNextHouseGhost(s);
            s.elroyTier = world.computeElroyTier(s);
            const ctxState = { board: s.board, globalMode: s.globalMode, globalFrightenedTimer: s.globalFrightenedTimer, pacman: s.pacman, blinky: s.ghosts[0], elroyTier: s.elroyTier };
            for (let i = 0; i < s.ghosts.length; i++) s.ghosts[i].update(ctxState);
            handleGhostCollisions();
            if (s.dotsEatenWave >= s.dotsTotalWave) advanceWave();
        }

        resetGame('ATTRACT');
        return { state: s, resetGame, step, setDirection, triggerOverclock, triggerEmp };
    }

    ns.engine = createEngine;
})(typeof window !== 'undefined' ? window : globalThis);
