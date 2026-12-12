/* 404 Runner v2.0 — Layered Pixel Runner-Bot & Cyber Pipeline Renderer */
(function () {
    'use strict';

    var R = window.Runner404 = window.Runner404 || {};
    var cfg = R.config;

    function drawBackdrop(ctx, canvas, state, stage) {
        ctx.fillStyle = stage.bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (var i = 0; i < 7; i++) {
            var rx = ((i * 74 - state.scrollX * 0.25) % (7 * 74) + 7 * 74) % (7 * 74) - 50;
            var rh = 56 + (i % 3) * 16;
            ctx.fillStyle = stage.rack;
            ctx.fillRect(rx, cfg.GROUND_Y - rh, 40, rh);
            ctx.fillStyle = (state.frame + i * 17) % 48 < 24 ? stage.led : '#1f6feb';
            ctx.fillRect(rx + 6, cfg.GROUND_Y - rh + 7, 4, 3);
            ctx.fillStyle = '#1f2937';
            for (var sy = 16; sy < rh - 8; sy += 11) ctx.fillRect(rx + 6, cfg.GROUND_Y - rh + sy, 28, 3);
        }

        if (stage.name !== 'DDOS') return;
        ctx.strokeStyle = 'rgba(255, 123, 114, 0.26)';
        ctx.lineWidth = 1;
        for (var s = 0; s < 5; s++) {
            var lx = ((s * 90 - state.frame * 9) % 440 + 440) % 440 - 40;
            ctx.beginPath();
            ctx.moveTo(lx, 26 + s * 24);
            ctx.lineTo(lx + 24, 26 + s * 24);
            ctx.stroke();
        }
    }

    function drawFloor(ctx, canvas, state, stage) {
        ctx.strokeStyle = stage.grid;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, cfg.GROUND_Y);
        ctx.lineTo(canvas.width, cfg.GROUND_Y);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(88, 166, 255, 0.14)';
        ctx.lineWidth = 1;
        for (var gx = -(state.scrollX % 28); gx < canvas.width; gx += 28) {
            ctx.beginPath();
            ctx.moveTo(gx, cfg.GROUND_Y);
            ctx.lineTo(gx - 14, canvas.height);
            ctx.stroke();
        }
    }

    function drawObstacles(ctx, state) {
        ctx.textAlign = 'center';
        for (var i = 0; i < state.obstacles.length; i++) {
            var o = state.obstacles[i];
            var oy = o.y + (o.kind === 'air' ? Math.sin(state.frame * 0.18) * 1.5 : 0);
            if (o.kind === 'air') {
                ctx.fillStyle = 'rgba(255, 166, 87, 0.25)';
                ctx.fillRect(o.x + 4, cfg.GROUND_Y - 2, o.w - 8, 2);
            }
            ctx.fillStyle = o.fill;
            ctx.fillRect(o.x, oy, o.w, o.h);
            ctx.strokeStyle = o.color;
            ctx.lineWidth = 1;
            ctx.strokeRect(o.x, oy, o.w, o.h);
            if (o.kind === 'tall') ctx.fillRect(o.x + 4, oy + 4, o.w - 8, 2);
            if (o.kind === 'air') {
                ctx.fillStyle = o.color;
                ctx.fillRect(o.x - 4, oy + 4, 4, 2);
                ctx.fillRect(o.x + o.w, oy + 4, 4, 2);
            }
            ctx.fillStyle = o.color;
            ctx.font = 'bold 12px Consolas, monospace';
            ctx.fillText(o.code, o.x + o.w / 2, oy + (o.kind === 'air' ? 13 : o.h - 7));
        }
    }

    function drawEntities(ctx, state) {
        drawObstacles(ctx, state);
        ctx.textAlign = 'center';
        for (var j = 0; j < state.pickups.length; j++) {
            var item = state.pickups[j];
            if (item.done) continue;
            var fy = item.y + Math.sin(state.frame * 0.15) * 3;
            if (item.kind === '200') {
                ctx.fillStyle = 'rgba(126, 231, 135, 0.2)';
                ctx.fillRect(item.x, fy, item.w, item.h);
                ctx.strokeStyle = '#7ee787';
                ctx.strokeRect(item.x, fy, item.w, item.h);
                ctx.fillStyle = '#7ee787';
                ctx.font = 'bold 10px Consolas, monospace';
                ctx.fillText('200', item.x + item.w / 2, fy + 11);
            } else {
                ctx.beginPath();
                ctx.arc(item.x + 10, fy + 10, 10, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(88, 166, 255, 0.22)';
                ctx.fill();
                ctx.strokeStyle = '#58a6ff';
                ctx.stroke();
                ctx.fillStyle = '#58a6ff';
                ctx.font = 'bold 9px Consolas, monospace';
                ctx.fillText('TLS', item.x + 10, fy + 13);
            }
        }
        ctx.textAlign = 'left';
    }

    function drawBotLegs(ctx, p, stepFrame) {
        ctx.fillStyle = '#7ee787';
        if (!p.grounded) {
            ctx.fillRect(3, 18, 4, 5);
            ctx.fillRect(11, 16, 4, 5);
        } else if (stepFrame % 2 === 0) {
            ctx.fillRect(4, 18, 4, 6);
            ctx.fillRect(11, 18, 4, 4);
        } else {
            ctx.fillRect(3, 18, 4, 4);
            ctx.fillRect(10, 18, 4, 6);
        }
    }

    function drawBot(ctx, state) {
        var p = state.player;
        var ducking = R.engine.isDucking(p);
        var h = R.engine.getPlayerHeight(p);

        for (var i = 0; i < p.trail.length; i++) {
            var t = p.trail[i];
            ctx.fillStyle = 'rgba(126, 231, 135, ' + (i * 0.045) + ')';
            ctx.fillRect(t.x + 2, t.y + 2, 12, Math.max(4, t.h - 4));
        }
        if (p.invuln > 0 && p.invuln % 6 >= 4) return;

        ctx.save();
        ctx.translate(cfg.PLAYER_X + 9, p.y + h);
        ctx.scale(p.squashX, p.squashY);
        ctx.translate(-9, -h);

        if (ducking) {
            ctx.fillStyle = '#7ee787';
            ctx.fillRect(-1, 1, 22, 7);
            ctx.fillStyle = '#58a6ff';
            ctx.fillRect(13, 3, 6, 3);
            ctx.fillStyle = '#3fb950';
            ctx.fillRect(1, 8, 16, 2);
            if (p.grounded && state.frame % 4 < 2) {
                ctx.fillStyle = '#58a6ff';
                ctx.fillRect(-4, 8, 3, 2);
            }
        } else {
            ctx.fillStyle = '#7ee787';
            ctx.fillRect(2, 0, 14, 10);
            ctx.fillStyle = '#090c10';
            ctx.fillRect(9, 3, 7, 4);
            ctx.fillStyle = '#58a6ff';
            ctx.fillRect(10, 3, 5, 3);
            ctx.fillStyle = '#3fb950';
            ctx.fillRect(3, 10, 12, 8);
            ctx.fillStyle = '#d2a8ff';
            ctx.fillRect(6, 12, 4, 3);
            drawBotLegs(ctx, p, Math.floor(state.frame / 5) % 4);
            if (p.boostFlame > 0) {
                ctx.fillStyle = p.boostFlame % 2 === 0 ? '#58a6ff' : '#d2a8ff';
                ctx.fillRect(5, 23, 8, 5);
            }
        }
        ctx.restore();

        if (!p.shield) return;
        ctx.beginPath();
        ctx.arc(cfg.PLAYER_X + 9, p.y + h / 2, 15 + Math.sin(state.frame * 0.18) * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(88, 166, 255, 0.10)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(88, 166, 255, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }

    function drawParticlesAndPopups(ctx, state) {
        ctx.textAlign = 'center';
        ctx.font = '10px Consolas, monospace';
        for (var i = 0; i < state.particles.length; i++) {
            var pt = state.particles[i];
            ctx.globalAlpha = Math.max(0, pt.alpha);
            ctx.fillStyle = pt.color;
            ctx.fillText(pt.char, pt.x, pt.y);
        }
        ctx.font = 'bold 11px Consolas, monospace';
        for (var j = 0; j < state.popups.length; j++) {
            var pop = state.popups[j];
            ctx.globalAlpha = Math.max(0, pop.alpha);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, pop.x, pop.y);
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
    }

    function drawCanvasHud(ctx, canvas, state, stage) {
        if (state.mode === 'playing') {
            ctx.fillStyle = 'rgba(22, 27, 34, 0.84)';
            ctx.fillRect(8, 8, 114, 17);
            ctx.strokeStyle = stage.accent;
            ctx.strokeRect(8, 8, 114, 17);
            ctx.fillStyle = stage.accent;
            ctx.font = 'bold 9px Consolas, monospace';
            ctx.fillText('STAGE // ' + stage.name, 14, 19);

            ctx.fillStyle = 'rgba(22, 27, 34, 0.84)';
            ctx.fillRect(canvas.width - 78, 8, 70, 17);
            ctx.strokeStyle = '#30363d';
            ctx.strokeRect(canvas.width - 78, 8, 70, 17);
            ctx.fillStyle = state.player.airJumps > 0 ? '#58a6ff' : '#484f58';
            ctx.fillText('2x', canvas.width - 70, 19);
            ctx.fillStyle = state.player.shield ? '#7ee787' : '#484f58';
            ctx.fillText('TLS', canvas.width - 36, 19);
        }

        if (state.mode === 'playing' && state.stageBannerTimer > 0) {
            ctx.fillStyle = 'rgba(22, 27, 34, 0.90)';
            ctx.fillRect(114, 40, 152, 22);
            ctx.strokeStyle = stage.accent;
            ctx.strokeRect(114, 40, 152, 22);
            ctx.fillStyle = stage.accent;
            ctx.font = 'bold 11px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillText('>> ' + stage.name + ' <<', 190, 55);
            ctx.textAlign = 'left';
        }

        if (state.flashAlpha > 0) {
            ctx.fillStyle = 'rgba(' + state.flashColor + ', ' + state.flashAlpha + ')';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.fillStyle = '#161b22';
        ctx.fillRect(0, canvas.height - 22, canvas.width, 22);
        ctx.strokeStyle = '#30363d';
        ctx.beginPath();
        ctx.moveTo(0, canvas.height - 22);
        ctx.lineTo(canvas.width, canvas.height - 22);
        ctx.stroke();

        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = '#8b949e';
        ctx.fillText('> GET ' + stage.route + ' · ' + (state.speed / cfg.BASE_SPEED).toFixed(1) + 'x', 10, canvas.height - 8);
    }

    R.render = function (ctx, canvas, state) {
        var stage = cfg.STAGES[state.stageIdx] || cfg.STAGES[0];
        drawBackdrop(ctx, canvas, state, stage);
        drawFloor(ctx, canvas, state, stage);
        drawEntities(ctx, state);
        drawBot(ctx, state);
        drawParticlesAndPopups(ctx, state);
        drawCanvasHud(ctx, canvas, state, stage);
    };
})();
