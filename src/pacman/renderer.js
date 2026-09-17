/**
 * Developer Pacman Compiler v3.0 — Classic Cobalt CRT Canvas Renderer
 */
(function (root) {
    'use strict';

    const ns = (root.PacmanCompiler = root.PacmanCompiler || {});
    const cfg = ns.config;

    function drawCobaltWallCell(ctx, board, r, c) {
        const S = cfg.CELL_SIZE;
        const x = c * S;
        const y = r * S;
        const t = cfg.CRT_THEME;
        const up = r > 0 && board[r - 1][c] === 1;
        const dn = r < cfg.ROWS - 1 && board[r + 1][c] === 1;
        const lf = c > 0 && board[r][c - 1] === 1;
        const rt = c < cfg.COLS - 1 && board[r][c + 1] === 1;

        ctx.fillStyle = t.wallInner;
        ctx.fillRect(x, y, S, S);
        ctx.strokeStyle = t.wallStroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (!up) { ctx.moveTo(x + 1, y + 1.5); ctx.lineTo(x + S - 1, y + 1.5); }
        if (!dn) { ctx.moveTo(x + 1, y + S - 1.5); ctx.lineTo(x + S - 1, y + S - 1.5); }
        if (!lf) { ctx.moveTo(x + 1.5, y + 1); ctx.lineTo(x + 1.5, y + S - 1); }
        if (!rt) { ctx.moveTo(x + S - 1.5, y + 1); ctx.lineTo(x + S - 1.5, y + S - 1); }
        ctx.stroke();
    }

    function drawMaze(ctx, board, now) {
        const S = cfg.CELL_SIZE;
        const t = cfg.CRT_THEME;
        const blinkOn = Math.floor(now / 220) % 2 === 0;

        for (let r = 0; r < cfg.ROWS; r++) {
            for (let c = 0; c < cfg.COLS; c++) {
                const cell = board[r][c];
                const cx = c * S + S * 0.5;
                const cy = r * S + S * 0.5;
                if (cell === 1) {
                    drawCobaltWallCell(ctx, board, r, c);
                } else if (r === 11 && (c === 13 || c === 14)) {
                    ctx.fillStyle = t.gate;
                    ctx.fillRect(c * S, r * S + S * 0.4, S, 2.5);
                } else if (cell === 0) {
                    ctx.fillStyle = t.dot;
                    ctx.beginPath();
                    ctx.arc(cx, cy, 1.55, 0, Math.PI * 2);
                    ctx.fill();
                } else if (cell === 3 && blinkOn) {
                    ctx.fillStyle = t.power;
                    ctx.font = 'bold 10px monospace';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('{}', cx, cy + 0.5);
                }
            }
        }
    }

    function drawPatch(ctx, patch, now) {
        if (!patch) return;
        const S = cfg.CELL_SIZE;
        const cx = patch.gx * S + S * 0.5;
        const cy = patch.gy * S + S * 0.5;
        const pulse = 1 + Math.sin(now * 0.01) * 0.1;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#000310';
        ctx.strokeStyle = patch.color;
        ctx.lineWidth = 1.4;
        ctx.fillRect(-14, -6, 28, 12);
        ctx.strokeRect(-14, -6, 28, 12);
        ctx.fillStyle = patch.color;
        ctx.font = 'bold 7.5px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(patch.label, 0, 0.5);
        ctx.restore();
    }

    function drawPacman(ctx, state, now) {
        const p = state.pacman;
        if (state.respawnTimer > 0 && Math.floor(now / 80) % 2 === 0) return;

        const r = cfg.CELL_SIZE * 0.5 - 0.8;
        for (let i = state.trails.length - 1; i >= 0; i--) {
            const tr = state.trails[i];
            ctx.fillStyle = `rgba(251, 146, 60, ${tr.alpha * (1 - i / 6)})`;
            ctx.beginPath();
            ctx.arc(tr.x + cfg.CELL_SIZE * 0.5, tr.y + cfg.CELL_SIZE * 0.5, r - i * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.save();
        ctx.translate(p.x + cfg.CELL_SIZE * 0.5, p.y + cfg.CELL_SIZE * 0.5);
        let angle = 0;
        if (p.dirX === -1) angle = Math.PI;
        else if (p.dirY === 1) angle = Math.PI * 0.5;
        else if (p.dirY === -1) angle = -Math.PI * 0.5;
        ctx.rotate(angle);
        ctx.fillStyle = state.overclockActive ? cfg.CRT_THEME.overclock : cfg.CRT_THEME.pac;
        ctx.beginPath();
        ctx.arc(0, 0, r, p.mouthAngle * Math.PI, (2 - p.mouthAngle) * Math.PI);
        ctx.lineTo(0, 0);
        ctx.fill();
        ctx.restore();
    }

    function drawGhost(ctx, g, frightTimer, now) {
        const cx = g.x + cfg.CELL_SIZE * 0.5;
        const cy = g.y + cfg.CELL_SIZE * 0.5;
        const r = cfg.CELL_SIZE * 0.5 - 1;
        const stunned = g.stunTimer > 0;
        const flash = g.state === 'FRIGHTENED' && frightTimer < 110 && Math.floor(now / 120) % 2 === 0;
        const bodyColor = g.state === 'FRIGHTENED'
            ? (flash ? cfg.CRT_THEME.frightFlash : cfg.CRT_THEME.fright)
            : stunned ? '#64748b' : g.color;

        ctx.save();
        ctx.translate(cx, cy);
        if (g.state !== 'EATEN') {
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.arc(0, -1, r, Math.PI, 0, false);
            ctx.lineTo(r, r);
            ctx.lineTo(r * 0.45, r * 0.5);
            ctx.lineTo(0, r);
            ctx.lineTo(-r * 0.45, r * 0.5);
            ctx.lineTo(-r, r);
            ctx.closePath();
            ctx.fill();
        }

        if (g.state === 'FRIGHTENED') {
            ctx.strokeStyle = flash ? '#ef4444' : '#93c5fd';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(-2.2, -1.5, 1, 0, Math.PI * 2);
            ctx.arc(2.2, -1.5, 1, 0, Math.PI * 2);
            ctx.moveTo(-3.5, 2.5); ctx.lineTo(-1.5, 1.2); ctx.lineTo(0, 2.5); ctx.lineTo(1.5, 1.2); ctx.lineTo(3.5, 2.5);
            ctx.stroke();
        } else {
            const ox = g.dirX * 0.9;
            const oy = g.dirY * 0.9;
            [-2.3, 2.3].forEach(ex => {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(ex, -1.8, 2.1, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = stunned ? '#38bdf8' : '#050914';
                ctx.beginPath(); ctx.arc(ex + ox, -1.8 + oy, 1.05, 0, Math.PI * 2); ctx.fill();
            });
            if (g.state !== 'EATEN') {
                ctx.fillStyle = 'rgba(255,255,255,0.88)';
                ctx.font = 'bold 5.5px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(stunned ? 'EMP' : g.tag, 0, 5.2);
            }
        }
        ctx.restore();
    }

    function drawEffects(ctx, state) {
        for (let i = 0; i < state.empWaves.length; i++) {
            const w = state.empWaves[i];
            ctx.strokeStyle = `rgba(56, 189, 248, ${w.alpha})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
            ctx.stroke();
        }
        for (let i = 0; i < state.particles.length; i++) {
            const p = state.particles[i];
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.char, p.x, p.y);
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < state.callouts.length; i++) {
            const c = state.callouts[i];
            ctx.globalAlpha = c.alpha;
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#000310';
            ctx.lineWidth = 3;
            ctx.strokeText(c.text, c.x, c.y);
            ctx.fillStyle = c.color;
            ctx.fillText(c.text, c.x, c.y);
        }
        ctx.globalAlpha = 1;
    }

    function render(ctx, state, now) {
        ctx.save();
        if (state.shake > 0) {
            ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
        }
        ctx.fillStyle = cfg.CRT_THEME.bg;
        ctx.fillRect(0, 0, cfg.CANVAS_SIZE, cfg.CANVAS_SIZE);

        drawMaze(ctx, state.board, now);
        drawPatch(ctx, state.patch, now);
        drawPacman(ctx, state, now);
        for (let i = 0; i < state.ghosts.length; i++) {
            drawGhost(ctx, state.ghosts[i], state.globalFrightenedTimer, now);
        }
        drawEffects(ctx, state);

        if (state.waveBannerTimer > 0 && state.phase === 'PLAY') {
            ctx.fillStyle = 'rgba(0, 3, 16, 0.72)';
            ctx.fillRect(124, 174, 144, 24);
            ctx.strokeStyle = cfg.CRT_THEME.wallStroke;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(124, 174, 144, 24);
            ctx.fillStyle = '#facc15';
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`READY · WAVE ${state.wave}`, 196, 186);
        }
        ctx.restore();
    }

    ns.render = render;
})(typeof window !== 'undefined' ? window : globalThis);
