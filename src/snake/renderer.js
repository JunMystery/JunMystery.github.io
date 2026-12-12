/* Developer Snake: Bio-Circuit v2.0 — 60fps Interpolated Canvas Renderer */
(function () {
    'use strict';

    var S = window.SnakeCompiler = window.SnakeCompiler || {};
    var cfg = S.config;

    var CIRCUITS = [
        [[2, 2], [6, 2], [7, 3], [7, 6]],
        [[17, 2], [14, 2], [13, 3], [13, 5]],
        [[2, 17], [5, 17], [6, 16], [6, 13]],
        [[17, 17], [13, 17], [12, 16], [12, 14]]
    ];

    function interpSnakePoints(state) {
        var c = cfg.CELL_SIZE, a = state.moveAlpha, pts = [];
        for (var i = 0; i < state.snake.length; i++) {
            var cur = state.snake[i], prv = state.prevSnake[i] || cur;
            pts.push({
                x: (prv.x + (cur.x - prv.x) * a + 0.5) * c,
                y: (prv.y + (cur.y - prv.y) * a + 0.5) * c
            });
        }
        return pts;
    }

    function drawDangerBorder(ctx, state) {
        if (state.mode !== 'playing') return;
        var h = state.snake[0];
        var d = state.dir;
        var danger = (h.x === 0 && d.dx < 0) || (h.x === cfg.GRID_COLS - 1 && d.dx > 0) ||
                     (h.y === 0 && d.dy < 0) || (h.y === cfg.GRID_ROWS - 1 && d.dy > 0);
        if (!danger) return;
        var pulse = 0.24 + 0.2 * Math.sin(state.frame * 0.45);
        ctx.strokeStyle = 'rgba(244, 63, 94, ' + pulse.toFixed(2) + ')';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, cfg.CANVAS_W - 4, cfg.CANVAS_H - 4);
    }

    function drawBackdrop(ctx, state, stage) {
        var grad = ctx.createLinearGradient(0, 0, 0, cfg.CANVAS_H);
        grad.addColorStop(0, stage.bgTop);
        grad.addColorStop(1, stage.bgBottom);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cfg.CANVAS_W, cfg.CANVAS_H);

        ctx.strokeStyle = stage.grid;
        ctx.lineWidth = 1;
        for (var i = 0; i <= cfg.GRID_COLS; i++) {
            var p = i * cfg.CELL_SIZE + 0.5;
            ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, cfg.CANVAS_H); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(cfg.CANVAS_W, p); ctx.stroke();
        }

        ctx.strokeStyle = stage.trace;
        ctx.lineWidth = 1.5;
        for (var t = 0; t < CIRCUITS.length; t++) {
            var path = CIRCUITS[t];
            ctx.beginPath();
            for (var k = 0; k < path.length; k++) {
                var cx = path[k][0] * cfg.CELL_SIZE, cy = path[k][1] * cfg.CELL_SIZE;
                if (k === 0) ctx.moveTo(cx, cy);
                else ctx.lineTo(cx, cy);
            }
            ctx.stroke();
            var end = path[path.length - 1];
            ctx.fillStyle = stage.trace;
            ctx.beginPath();
            ctx.arc(end[0] * cfg.CELL_SIZE, end[1] * cfg.CELL_SIZE, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        if (state.surgeTimer > 0) {
            var glowAlpha = 0.14 + 0.08 * Math.sin(state.frame * 0.2);
            ctx.strokeStyle = 'rgba(232, 121, 249, ' + glowAlpha.toFixed(3) + ')';
            ctx.lineWidth = 6;
            ctx.strokeRect(3, 3, cfg.CANVAS_W - 6, cfg.CANVAS_H - 6);
        }
        drawDangerBorder(ctx, state);
    }

    function drawFirewalls(ctx, state, stage) {
        var c = cfg.CELL_SIZE;
        for (var i = 0; i < state.firewalls.length; i++) {
            var fw = state.firewalls[i];
            var x = fw.x * c + 2, y = fw.y * c + 2, s = c - 4;
            ctx.save();
            if (fw.warn > 0) {
                var blink = 0.28 + 0.32 * Math.sin(state.frame * 0.35);
                ctx.setLineDash([4, 3]);
                ctx.strokeStyle = 'rgba(251, 146, 60, ' + blink.toFixed(2) + ')';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(x, y, s, s);
            } else {
                ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
                ctx.strokeStyle = stage.firewall;
                ctx.lineWidth = 1.5;
                ctx.fillRect(x, y, s, s);
                ctx.strokeRect(x, y, s, s);
                ctx.beginPath();
                ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + s - 3, y + s - 3);
                ctx.moveTo(x + s - 3, y + 3); ctx.lineTo(x + 3, y + s - 3);
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    function drawPickups(ctx, state, stage, headPt) {
        var c = cfg.CELL_SIZE;
        var fx = (state.food.x + 0.5) * c, fy = (state.food.y + 0.5) * c;
        var pulse = 0.5 + 0.5 * Math.sin(state.frame * 0.14);

        if (state.surgeTimer > 0 && Math.abs(state.snake[0].x - state.food.x) + Math.abs(state.snake[0].y - state.food.y) <= 3) {
            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = 'rgba(232, 121, 249, 0.65)';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(headPt.x, headPt.y); ctx.lineTo(fx, fy); ctx.stroke();
            ctx.restore();
        }

        ctx.save();
        ctx.strokeStyle = stage.accent;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(fx, fy, 7.5 + pulse * 2.5, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = stage.bug;
        ctx.shadowBlur = 10; ctx.shadowColor = stage.bug;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('</>', fx, fy + 0.5);
        ctx.restore();

        if (!state.goldFood) return;
        var gx = (state.goldFood.x + 0.5) * c, gy = (state.goldFood.y + 0.5) * c;
        var ratio = Math.max(0, state.goldFood.ttl / cfg.GOLD_TTL_FRAMES);
        ctx.save();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(gx, gy, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.shadowBlur = 12; ctx.shadowColor = '#fde047';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('{*}', gx, gy + 0.5);
        ctx.restore();
    }

    function drawSerpentHead(ctx, state, stage, head, col) {
        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.rotate(Math.atan2(state.dir.dy, state.dir.dx));
        if (state.mode !== 'over' && Math.sin(state.frame * 0.22) > 0.2) {
            ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(8, 0); ctx.lineTo(13, 0);
            ctx.moveTo(13, 0); ctx.lineTo(16, -2.5);
            ctx.moveTo(13, 0); ctx.lineTo(16, 2.5);
            ctx.stroke();
        }
        ctx.fillStyle = col;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-7, -6.5, 15, 13, 4);
        else ctx.rect(-7, -6.5, 15, 13);
        ctx.fill();
        ctx.fillStyle = '#090d16'; ctx.fillRect(1, -4.5, 5, 9);
        ctx.fillStyle = state.mode === 'over' ? '#f43f5e' : stage.accent;
        ctx.fillRect(3, -3.5, 2.5, 2.5); ctx.fillRect(3, 1, 2.5, 2.5);
        ctx.restore();
    }

    function drawSerpent(ctx, state, stage, pts) {
        if (!pts.length) return;
        var phasing = state.phaseTimer > 0;
        var col = phasing ? '#a78bfa' : (state.surgeTimer > 0 ? '#e879f9' : (state.boosting ? '#fde047' : stage.primary));

        ctx.save();
        ctx.globalAlpha = phasing ? (0.48 + 0.16 * Math.sin(state.frame * 0.45)) : 1;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.shadowBlur = state.surgeTimer > 0 || state.boosting ? 14 : 9;
        ctx.shadowColor = col; ctx.strokeStyle = col; ctx.lineWidth = 12;
        ctx.beginPath();
        for (var i = 0; i < pts.length; i++) {
            if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
            else ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = phasing ? '#ddd6fe' : stage.tail;
        ctx.lineWidth = 6;
        ctx.stroke();

        for (var k = 1; k < pts.length; k++) {
            var r = Math.max(1.8, 3.6 - k * 0.08);
            var lit = state.pulseWave >= 0 && Math.abs(state.pulseWave - k) < 1.3;
            ctx.fillStyle = lit ? '#ffffff' : (k % 2 === 0 ? stage.accent : '#090d16');
            ctx.beginPath(); ctx.arc(pts[k].x, pts[k].y, lit ? r * 1.35 : r, 0, Math.PI * 2); ctx.fill();
        }
        drawSerpentHead(ctx, state, stage, pts[0], col);
        ctx.restore();
    }

    function drawComboBar(ctx, state, stage) {
        if (state.mode !== 'playing' || (state.combo <= 1 && !state.boosting)) return;
        ctx.save();
        ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
        ctx.fillRect(8, cfg.CANVAS_H - 22, 120, 15);
        ctx.fillStyle = state.surgeTimer > 0 ? '#e879f9' : (state.boosting ? '#fde047' : stage.accent);
        ctx.font = 'bold 10px monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.combo > 1 ? 'COMBO x' + state.combo : 'BOOST ACTIVE', 14, cfg.CANVAS_H - 14.5);
        if (state.comboTimer > 0) {
            ctx.fillStyle = stage.primary;
            ctx.fillRect(78, cfg.CANVAS_H - 17, Math.max(0, (state.comboTimer / cfg.COMBO_WINDOW) * 44), 5);
        }
        ctx.restore();
    }

    function drawFxAndCombo(ctx, state, stage) {
        var i;
        ctx.save();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = 'bold 10px monospace';
        for (i = 0; i < state.particles.length; i++) {
            var p = state.particles[i];
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.fillText(p.sym, p.x, p.y);
        }
        ctx.font = 'bold 12px monospace';
        ctx.textBaseline = 'alphabetic';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(6, 12, 20, 0.9)';
        for (i = 0; i < state.callouts.length; i++) {
            var c = state.callouts[i];
            ctx.globalAlpha = Math.min(1, c.life / 20);
            ctx.strokeText(c.text, c.x, c.y);
            ctx.fillStyle = c.color;
            ctx.fillText(c.text, c.x, c.y);
        }
        ctx.restore();
        drawComboBar(ctx, state, stage);
        if (state.flash > 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, ' + (state.flash * 0.28).toFixed(3) + ')';
            ctx.fillRect(0, 0, cfg.CANVAS_W, cfg.CANVAS_H);
        }
    }

    S.render = function (ctx, state) {
        var stage = cfg.getStage(state.score);
        var pts = interpSnakePoints(state);
        ctx.save();
        if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
        drawBackdrop(ctx, state, stage);
        drawFirewalls(ctx, state, stage);
        drawPickups(ctx, state, stage, pts[0] || { x: 200, y: 200 });
        drawSerpent(ctx, state, stage, pts);
        drawFxAndCombo(ctx, state, stage);
        ctx.restore();
    };
})();
