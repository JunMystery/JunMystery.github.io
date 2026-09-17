/* Flappy Compiler v2.0 — Skyscraper, Parallax & 16-Bit Pixel Bird Renderer */
(function () {
    'use strict';

    var F = window.FlappyCompiler = window.FlappyCompiler || {};
    var cfg = F.config;

    function drawSkyAndParallax(ctx, state, stage) {
        var W = cfg.CANVAS_W, usableH = cfg.CANVAS_H - cfg.FLOOR_H;
        var grad = ctx.createLinearGradient(0, 0, 0, usableH);
        grad.addColorStop(0, stage.skyStops[0]);
        grad.addColorStop(0.55, stage.skyStops[1]);
        grad.addColorStop(1, stage.skyStops[2]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, cfg.CANVAS_H);

        if (stage.stars) {
            state.bg.stars.forEach(function (s) {
                ctx.fillStyle = '#e2e8f0';
                ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(state.tick * 0.03 + s.phase));
                ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;
        }
        if (stage.sun) {
            var sunGrad = ctx.createRadialGradient(W * 0.74, usableH * 0.54, 8, W * 0.74, usableH * 0.54, 64);
            sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.88)');
            sunGrad.addColorStop(0.55, 'rgba(251, 146, 60, 0.50)');
            sunGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
            ctx.fillStyle = sunGrad;
            ctx.beginPath(); ctx.arc(W * 0.74, usableH * 0.54, 64, 0, Math.PI * 2); ctx.fill();
        }
        state.bg.farSky.forEach(function (b) {
            var bx = ((b.x - state.scrollX * 0.18) % (W + 70) + (W + 70)) % (W + 70) - 35;
            ctx.fillStyle = stage.farSil;
            ctx.fillRect(bx, usableH - b.h, b.w, b.h);
        });
        state.bg.midSky.forEach(function (b, idx) {
            var bx = ((b.x - state.scrollX * 0.45) % (W + 84) + (W + 84)) % (W + 84) - 42;
            ctx.fillStyle = stage.midSil;
            ctx.fillRect(bx, usableH - b.h, b.w, b.h);
            ctx.fillStyle = stage.midWin;
            for (var wy = usableH - b.h + 7; wy < usableH - 8; wy += 9) {
                if ((idx + wy) % 3 !== 0) ctx.fillRect(bx + 5, wy, b.w - 10, 2.5);
            }
        });
    }

    function drawWindowGrid(ctx, x, startY, endY, stage, seed, tick) {
        var twinkleStep = Math.floor(tick / 45);
        for (var row = 0, wy = startY; wy + 5 < endY; row++, wy += 10) {
            for (var col = 0; col < 4; col++) {
                var hash = ((row + 1) * 13 + (col + 1) * 7 + seed * 11) % 17;
                var twinkle = (row + col + twinkleStep) % 23 === 0;
                var lit = hash < 9 || twinkle;
                ctx.fillStyle = lit ? stage.winColors[(hash + col) % stage.winColors.length] : '#070b12';
                ctx.globalAlpha = lit ? (twinkle ? 0.92 : (hash < 4 ? 0.78 : 0.34)) : 0.55;
                ctx.fillRect(x + 7 + col * 11, wy, 7, 5);
            }
        }
        ctx.globalAlpha = 1;
    }

    function drawSkyscraperSection(ctx, x, y, w, h, isTop, stage, tw, tick) {
        if (h <= 0) return;
        var corniceH = 7, rimColor = tw.moving ? '#fbbf24' : stage.rim;
        ctx.save();
        if (tw.glow > 0.05) { ctx.shadowBlur = 14 * tw.glow; ctx.shadowColor = rimColor; }

        var grad = ctx.createLinearGradient(x, 0, x + w, 0);
        grad.addColorStop(0, stage.towerA); grad.addColorStop(0.45, stage.towerB); grad.addColorStop(1, stage.towerA);
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y, w - 4, h);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = 1;
        for (var mx = x + 12; mx < x + w - 8; mx += 11) {
            ctx.beginPath(); ctx.moveTo(mx, y); ctx.lineTo(mx, y + h); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 22, y); ctx.lineTo(x + 8, y + h); ctx.lineTo(x + 2, y + h); ctx.closePath(); ctx.fill();

        var startY = isTop ? y + 4 : y + corniceH + 6, endY = isTop ? y + h - corniceH - 6 : y + h - 4;
        drawWindowGrid(ctx, x, startY, endY, stage, tw.seed, tick);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)'; ctx.lineWidth = 1;
        ctx.strokeRect(x + 2, y, w - 4, h);

        var ledgeY = isTop ? y + h - corniceH : y;
        ctx.fillStyle = stage.towerB; ctx.fillRect(x - 1, ledgeY, w + 2, corniceH);
        ctx.strokeStyle = rimColor; ctx.lineWidth = 1.5; ctx.strokeRect(x - 1, ledgeY, w + 2, corniceH);

        var beaconY = isTop ? ledgeY + corniceH - 2 : ledgeY + 2;
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(tick * 0.08 + tw.seed));
        ctx.fillStyle = tw.moving ? '#fbbf24' : '#ff5f56';
        ctx.beginPath(); ctx.arc(x + 3, beaconY, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = rimColor;
        ctx.beginPath(); ctx.arc(x + w - 3, beaconY, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    function drawSemicolons(ctx, semicolons) {
        semicolons.forEach(function (s) {
            if (s.collected) return;
            var sy = s.y + Math.sin(s.pulse) * 4;
            ctx.save();
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(s.x, sy, 11 + Math.sin(s.pulse * 2) * 1.5, 0, Math.PI * 2); ctx.stroke();
            ctx.shadowBlur = 10; ctx.shadowColor = '#fbbf24';
            ctx.fillStyle = '#fde047'; ctx.font = 'bold 20px monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(';', s.x, sy);
            ctx.restore();
        });
    }

    function drawPixelBird(ctx, b, tick, alpha, cyanTint, isGameOver) {
        var crashed = isGameOver || b.dizzy > 0;
        var angle = b.dizzy > 0 ? (48 - b.dizzy) * 0.22 : (isGameOver ? 0.72 : Math.max(-0.46, Math.min(0.65, b.vy * 0.105)));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(b.x, b.y);
        ctx.rotate(angle);
        ctx.scale(b.scaleX, b.scaleY);
        ctx.imageSmoothingEnabled = false;

        var u = 2;
        var px = function (gx, gy, gw, gh, col) {
            ctx.fillStyle = cyanTint ? '#38bdf8' : col;
            ctx.fillRect(gx * u, gy * u, gw * u, gh * u);
        };
        px(-7, -5, 13, 10, '#0f172a'); px(-5, -6, 9, 12, '#0f172a'); px(-9, -2, 3, 4, '#0f172a');
        px(-3, -7, 4, 2, '#0284c7'); px(-6, -4, 11, 8, '#06b6d4'); px(-4, -5, 7, 10, '#22d3ee');
        px(-5, 2, 8, 3, '#0e7490'); px(0, 1, 5, 3, '#fef3c7'); px(-8, -1, 2, 2, '#0284c7');
        px(1, -4, 4, 4, '#ffffff');
        if (crashed) {
            px(2, -3, 1, 1, '#0f172a'); px(4, -3, 1, 1, '#0f172a'); px(3, -2, 1, 1, '#0f172a');
            px(2, -1, 1, 1, '#0f172a'); px(4, -1, 1, 1, '#0f172a');
        } else if (b.blink) {
            px(1, -2, 4, 1, '#0f172a');
        } else {
            px(3, -3, 2, 2, '#0f172a'); px(4, -3, 1, 1, '#ffffff');
        }
        px(5, -1, 4, 2, '#fbbf24'); px(5, 1, 3, 1, '#d97706');
        var stepY = !crashed && b.wingLift > 0.35 ? -3 : (crashed ? -1 : (Math.sin(tick * 0.35) > 0 ? 0 : -1));
        px(-5, stepY, 6, 4, '#0f172a'); px(-4, stepY + 1, 4, 2, '#fde047');
        ctx.restore();
    }

    function drawDashAndParticles(ctx, state) {
        if (state.dashTimer > 0) {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)'; ctx.lineWidth = 1.5;
            for (var i = 0; i < 6; i++) {
                var ly = ((state.tick * 19 + i * 57) % (cfg.CANVAS_H - cfg.FLOOR_H - 20)) + 10;
                ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(cfg.CANVAS_W, ly); ctx.stroke();
            }
        }
        state.bird.ghosts.forEach(function (g) {
            drawPixelBird(ctx, { x: g.x, y: g.y, vy: 0, scaleX: state.bird.scaleX, scaleY: state.bird.scaleY, wingLift: state.bird.wingLift, blink: false, dizzy: 0 }, state.tick, g.a * 0.45, true, false);
        });
        drawPixelBird(ctx, state.bird, state.tick, 1, false, state.mode === 'gameover');

        if (state.graceTimer > 0 && state.dashTimer === 0) {
            ctx.save();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(state.bird.x, state.bird.y, 17, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
        state.particles.forEach(function (p) {
            ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 3.5, 3.5); ctx.restore();
        });
        state.popups.forEach(function (pop) {
            ctx.save(); ctx.globalAlpha = Math.max(0, pop.life); ctx.fillStyle = pop.color;
            ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
        });
    }

    function drawViaductAndBanner(ctx, state, stage) {
        var W = cfg.CANVAS_W, H = cfg.CANVAS_H, floorY = H - cfg.FLOOR_H;
        ctx.fillStyle = stage.floorBg; ctx.fillRect(0, floorY, W, cfg.FLOOR_H);
        ctx.strokeStyle = stage.rim; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();

        state.bg.traffic.forEach(function (car) {
            ctx.fillStyle = car.color; ctx.globalAlpha = 0.72;
            ctx.fillRect(car.x, floorY + 3, 10, 2);
        });
        ctx.globalAlpha = 1;
        ctx.fillStyle = stage.accent; ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('> SKYLINE: ' + stage.name + '   SPD: ' + (state.speed / cfg.BASE_SPEED).toFixed(1) + 'x', 10, floorY + cfg.FLOOR_H / 2 + 2);

        if (state.stageBanner.timer > 0) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, state.stageBanner.timer / 20);
            ctx.fillStyle = 'rgba(9, 12, 16, 0.85)'; ctx.strokeStyle = state.stageBanner.color; ctx.lineWidth = 1.5;
            ctx.fillRect(W / 2 - 104, 16, 208, 24); ctx.strokeRect(W / 2 - 104, 16, 208, 24);
            ctx.fillStyle = state.stageBanner.color; ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(state.stageBanner.text, W / 2, 28);
            ctx.restore();
        }
        if (state.flashTimer > 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, ' + ((state.flashTimer / 14) * 0.34) + ')';
            ctx.fillRect(0, 0, W, H);
        }
    }

    function render(ctx, state) {
        var stage = cfg.STAGES[state.stageIdx] || cfg.STAGES[0];
        var usableH = cfg.CANVAS_H - cfg.FLOOR_H;
        drawSkyAndParallax(ctx, state, stage);
        state.towers.forEach(function (tw) {
            var topH = Math.max(18, tw.gapY - tw.gapH / 2), botY = tw.gapY + tw.gapH / 2;
            drawSkyscraperSection(ctx, tw.x, 0, cfg.TOWER_W, topH, true, stage, tw, state.tick);
            drawSkyscraperSection(ctx, tw.x, botY, cfg.TOWER_W, Math.max(18, usableH - botY), false, stage, tw, state.tick);
        });
        if (stage.rain) {
            ctx.strokeStyle = 'rgba(165, 243, 252, 0.25)'; ctx.lineWidth = 1;
            state.bg.rain.forEach(function (r) { ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 3, r.y + r.len); ctx.stroke(); });
        }
        drawSemicolons(ctx, state.semicolons);
        drawDashAndParticles(ctx, state);
        drawViaductAndBanner(ctx, state, stage);
    }

    F.render = render;
})();
