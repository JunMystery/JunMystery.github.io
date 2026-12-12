/* Tetris Compiler v3.0 — Neon Arcade Glass 2D Renderer */
(function () {
    'use strict';

    var T = window.TetrisCompiler = window.TetrisCompiler || {};
    var cfg = T.config;

    function drawGlassBlock(ctx, x, y, type, size, alpha) {
        var p = cfg.PALETTES[type];
        if (!p) return;
        ctx.save();
        if (alpha !== undefined) ctx.globalAlpha = alpha;
        ctx.fillStyle = p.dark;
        ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

        var grad = ctx.createLinearGradient(x, y, x + size, y + size);
        grad.addColorStop(0, p.light);
        grad.addColorStop(0.28, p.fill);
        grad.addColorStop(1, p.dark);
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(x + 2, y + 2, size - 4, 2);
        ctx.fillRect(x + 2, y + 2, 2, size - 4);

        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        var pad = Math.max(3, Math.floor(size * 0.24));
        if (size - pad * 2 > 2) {
            ctx.fillRect(x + pad, y + pad, size - pad * 2, size - pad * 2);
        }
        ctx.restore();
    }

    function drawMiniPiece(ctx, type, cx, cy, size, dimmed) {
        var m = cfg.SHAPES[type];
        if (!m) return;
        var minR = 9, maxR = -1, minC = 9, maxC = -1;
        for (var r = 0; r < m.length; r++) {
            for (var c = 0; c < m[r].length; c++) {
                if (!m[r][c]) continue;
                if (r < minR) minR = r;
                if (r > maxR) maxR = r;
                if (c < minC) minC = c;
                if (c > maxC) maxC = c;
            }
        }
        var w = (maxC - minC + 1) * size;
        var h = (maxR - minR + 1) * size;
        var ox = cx - w / 2;
        var oy = cy - h / 2;
        var alpha = dimmed ? 0.42 : 1;
        for (var rr = minR; rr <= maxR; rr++) {
            for (var cc = minC; cc <= maxC; cc++) {
                if (m[rr][cc]) drawGlassBlock(ctx, ox + (cc - minC) * size, oy + (rr - minR) * size, type, size, alpha);
            }
        }
    }

    function drawWell(ctx, s, stage, now) {
        var bx = cfg.BOARD_X, by = cfg.BOARD_Y;
        var bw = cfg.COLS * cfg.CELL, bh = cfg.ROWS * cfg.CELL;
        var wellGrad = ctx.createLinearGradient(0, by, 0, by + bh);
        wellGrad.addColorStop(0, s.surgeFrames > 0 ? '#180924' : stage.wellTop);
        wellGrad.addColorStop(1, s.surgeFrames > 0 ? '#2a0f33' : stage.wellBot);
        ctx.fillStyle = wellGrad;
        ctx.fillRect(bx, by, bw, bh);

        ctx.strokeStyle = stage.grid;
        ctx.lineWidth = 1;
        for (var r = 0; r <= cfg.ROWS; r++) {
            ctx.beginPath(); ctx.moveTo(bx, by + r * cfg.CELL); ctx.lineTo(bx + bw, by + r * cfg.CELL); ctx.stroke();
        }
        for (var c = 0; c <= cfg.COLS; c++) {
            ctx.beginPath(); ctx.moveTo(bx + c * cfg.CELL, by); ctx.lineTo(bx + c * cfg.CELL, by + bh); ctx.stroke();
        }

        // Subtle Danger Zone warning tint in top 4 rows
        if (s.danger) {
            var pulse = 0.14 + Math.sin(now * 0.01) * 0.08;
            ctx.fillStyle = 'rgba(244, 63, 94, ' + pulse.toFixed(3) + ')';
            ctx.fillRect(bx, by, bw, cfg.CELL * 4);
        }

        var rimColor = s.danger ? '#fb7185' : (s.surgeFrames > 0 ? '#e879f9' : stage.rim);
        ctx.save();
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 1.5;
        if (s.surgeFrames > 0 || s.danger) {
            ctx.shadowColor = rimColor;
            ctx.shadowBlur = 10;
        }
        ctx.strokeRect(bx, by, bw, bh);
        ctx.restore();
    }

    function drawLaserSweep(ctx, row, clearProg) {
        if (clearProg >= 0.78) return;
        ctx.save();
        ctx.globalAlpha = 1 - clearProg / 0.78;
        ctx.fillStyle = '#e0f2fe';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
        ctx.fillRect(cfg.BOARD_X, cfg.BOARD_Y + row * cfg.CELL + 7, cfg.COLS * cfg.CELL, 9);
        ctx.restore();
    }

    function drawBeamsAndBoard(ctx, s) {
        var bx = cfg.BOARD_X, by = cfg.BOARD_Y, cell = cfg.CELL;
        for (var i = 0; i < s.beams.length; i++) {
            var bm = s.beams[i];
            var bg = ctx.createLinearGradient(0, bm.top, 0, bm.bottom);
            bg.addColorStop(0, 'transparent');
            bg.addColorStop(1, bm.color);
            ctx.save();
            ctx.globalAlpha = bm.alpha * 0.40;
            ctx.fillStyle = bg;
            ctx.fillRect(bm.x + 2, bm.top, bm.w - 4, Math.max(4, bm.bottom - bm.top));
            ctx.restore();
        }

        var clearProg = s.clearTimer > 0 ? 1 - (s.clearTimer / cfg.CLEAR_ANIM_FRAMES) : 0;
        for (var r = 0; r < cfg.ROWS; r++) {
            var clearing = s.clearTimer > 0 && s.clearingRows.indexOf(r) !== -1;
            for (var c = 0; c < cfg.COLS; c++) {
                var t = s.board[r][c];
                if (!t) continue;
                var fade = clearing ? Math.max(0, 1 - clearProg * 1.45) : 1;
                if (fade > 0) drawGlassBlock(ctx, bx + c * cell, by + r * cell, t, cell, fade);
            }
            if (clearing) drawLaserSweep(ctx, r, clearProg);
        }

        for (var f = 0; f < s.lockFlashes.length; f++) {
            var lf = s.lockFlashes[f];
            ctx.save();
            ctx.globalAlpha = lf.alpha * 0.65;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + lf.c * cell + 2, by + lf.r * cell + 2, cell - 4, cell - 4);
            ctx.restore();
        }
    }

    function drawActiveAndGhost(ctx, s) {
        if (!s.active || s.clearTimer > 0) return;
        var p = s.active;
        var pal = cfg.PALETTES[p.type];
        var ghostY = T.engine.getGhostY(s.board, p);
        var m = p.matrix;

        for (var r = 0; r < m.length; r++) {
            for (var c = 0; c < m[r].length; c++) {
                if (!m[r][c]) continue;
                var gx = cfg.BOARD_X + (p.x + c) * cfg.CELL;
                var gy = cfg.BOARD_Y + (ghostY + r) * cfg.CELL;
                if (ghostY + r >= 0) {
                    ctx.save();
                    ctx.strokeStyle = pal.light;
                    ctx.globalAlpha = 0.42;
                    ctx.setLineDash([3, 2]);
                    ctx.strokeRect(gx + 2, gy + 2, cfg.CELL - 4, cfg.CELL - 4);
                    ctx.restore();
                }
                if (p.y + r >= 0) {
                    var px = cfg.BOARD_X + (p.x + c) * cfg.CELL;
                    var py = cfg.BOARD_Y + (p.y + r) * cfg.CELL;
                    ctx.save();
                    ctx.shadowColor = pal.glow;
                    ctx.shadowBlur = 9;
                    drawGlassBlock(ctx, px, py, p.type, cfg.CELL, 1);
                    if (s.lockTimerMs > 0) {
                        ctx.globalAlpha = Math.min(0.4, (s.lockTimerMs / cfg.LOCK_DELAY_MS) * 0.4);
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(px + 2, py + 2, cfg.CELL - 4, cfg.CELL - 4);
                    }
                    ctx.restore();
                }
            }
        }
    }

    function drawSurgeTube(ctx, s) {
        var sx = cfg.SURGE_X, sy = cfg.BOARD_Y, sw = cfg.SURGE_W, sh = cfg.ROWS * cfg.CELL;
        ctx.save();
        if (s.surgeFrames > 0) {
            ctx.shadowColor = '#e879f9';
            ctx.shadowBlur = 10;
        }
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(sx, sy, sw, sh);
        ctx.strokeStyle = s.surgeFrames > 0 ? '#e879f9' : '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, sy, sw, sh);

        var ratio = Math.max(0, Math.min(1, s.surge / 100));
        if (ratio > 0) {
            var fh = Math.max(4, (sh - 4) * ratio);
            var sg = ctx.createLinearGradient(0, sy + sh, 0, sy);
            sg.addColorStop(0, '#38bdf8');
            sg.addColorStop(0.6, '#c084fc');
            sg.addColorStop(1, '#facc15');
            ctx.fillStyle = sg;
            ctx.fillRect(sx + 2, sy + sh - 2 - fh, sw - 4, fh);
        }
        ctx.restore();
    }

    function drawDockPanel(ctx, x, y, w, h, title, borderColor) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = borderColor || '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(title, x + w / 2, y + 14);
    }

    function drawDock(ctx, s) {
        var dx = cfg.DOCK_X, dw = cfg.DOCK_W, cx = dx + dw / 2;

        // HOLD (B) card — tappable
        drawDockPanel(ctx, dx, 10, dw, 76, 'HOLD (B)', s.holdLocked ? '#475569' : '#38bdf8');
        if (s.holdType) {
            drawMiniPiece(ctx, s.holdType, cx, 50, 13, s.holdLocked);
        } else {
            ctx.fillStyle = '#475569';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('EMPTY', cx, 52);
        }

        // NEXT x3 queue card
        drawDockPanel(ctx, dx, 96, dw, 212, 'NEXT x3', '#334155');
        for (var i = 0; i < Math.min(3, s.queue.length); i++) {
            drawMiniPiece(ctx, s.queue[i], cx, 140 + i * 62, i === 0 ? 13 : 11, false);
        }

        // TELEMETRY / B2B / COMBO / SURGE card
        var surging = s.surgeFrames > 0;
        drawDockPanel(ctx, dx, 318, dw, 152, surging ? 'SURGE 2x' : 'TELEMETRY', surging ? '#e879f9' : '#334155');
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#38bdf8';
        ctx.fillText('LVL ' + s.level, cx, 354);
        ctx.fillStyle = s.b2b ? '#4ade80' : '#64748b';
        ctx.fillText(s.b2b ? 'B2B READY' : 'B2B OFF', cx, 382);
        ctx.fillStyle = s.combo > 0 ? '#fbbf24' : '#64748b';
        ctx.fillText('COMBO x' + Math.max(0, s.combo), cx, 410);
        ctx.fillStyle = surging ? '#e879f9' : '#94a3b8';
        ctx.fillText(surging ? '2x ACTIVE' : 'SRG ' + s.surge + '%', cx, 440);
    }

    function drawFxAndCallouts(ctx, s, stage) {
        for (var i = 0; i < s.particles.length; i++) {
            var pt = s.particles[i];
            ctx.save();
            ctx.globalAlpha = pt.alpha;
            ctx.fillStyle = pt.color;
            ctx.shadowColor = pt.color;
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        var midX = cfg.BOARD_X + (cfg.COLS * cfg.CELL) / 2;
        for (var c = 0; c < s.callouts.length; c++) {
            var co = s.callouts[c];
            var boxY = Math.max(24, 188 + co.yOff - c * 26);
            ctx.save();
            ctx.globalAlpha = Math.min(1, co.life / 18);
            ctx.fillStyle = 'rgba(8, 12, 22, 0.88)';
            ctx.fillRect(cfg.BOARD_X + 12, boxY, cfg.COLS * cfg.CELL - 24, 22);
            ctx.strokeStyle = co.color;
            ctx.strokeRect(cfg.BOARD_X + 12, boxY, cfg.COLS * cfg.CELL - 24, 22);
            ctx.fillStyle = co.color;
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText(co.text, midX, boxY + 15);
            ctx.restore();
        }

        if (s.stageBanner > 0) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, s.stageBanner / 20);
            ctx.fillStyle = 'rgba(8, 12, 22, 0.9)';
            ctx.fillRect(cfg.BOARD_X + 18, 86, cfg.COLS * cfg.CELL - 36, 30);
            ctx.strokeStyle = stage.accent;
            ctx.strokeRect(cfg.BOARD_X + 18, 86, cfg.COLS * cfg.CELL - 36, 30);
            ctx.fillStyle = stage.accent;
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('STAGE // ' + stage.name, midX, 105);
            ctx.restore();
        }
    }

    T.renderer = {
        render: function (ctx, s, now) {
            var stage = cfg.STAGES[s.stageIdx] || cfg.STAGES[0];
            ctx.fillStyle = stage.bg;
            ctx.fillRect(0, 0, cfg.CANVAS_W, cfg.CANVAS_H);

            ctx.save();
            ctx.translate(0, s.shakeY);
            drawWell(ctx, s, stage, now);
            drawBeamsAndBoard(ctx, s);
            drawActiveAndGhost(ctx, s);
            drawSurgeTube(ctx, s);
            drawDock(ctx, s);
            drawFxAndCallouts(ctx, s, stage);
            ctx.restore();
        }
    };
})();
