/* ─── This is Fine — Dual-Layer Canvas Embers + 3D Parallax Scene ─── */

(function () {
    'use strict';

    var widgetRoot = document.getElementById('widgetRoot');
    var stageFrame = document.getElementById('stageFrame');
    var bgCanvas = document.getElementById('bgCanvas');
    var fgCanvas = document.getElementById('fgCanvas');
    if (!widgetRoot || !stageFrame || !bgCanvas || !fgCanvas) return;

    var bgCtx = bgCanvas.getContext('2d');
    var fgCtx = fgCanvas.getContext('2d');
    var pxBack = document.getElementById('pxBack');
    var pxMid = document.getElementById('pxMid');
    var pxFront = document.getElementById('pxFront');

    var stressBtn = document.getElementById('stressBtn');
    var sipBtn = document.getElementById('sipBtn');
    var fixBtn = document.getElementById('fixBtn');
    var speechBubble = document.getElementById('speechBubble');
    var bubbleText = document.getElementById('bubbleText');
    var coffeeGroup = document.getElementById('coffeeGroup');
    var dogCharacter = document.getElementById('dogCharacter');

    var EXCUSES = [
        '// This is fine.',
        '// It works on my machine.',
        '// No tests = No bugs.',
        '// Just merge it, looks fine.',
        '// Probably a DNS cache issue.',
        '// Production is just spicy staging.'
    ];

    var excuseIndex = 0;
    var mode = 'calm';
    var intensity = 1.0;
    var targetIntensity = 1.0;
    var bgEmbers = [];
    var fgSparks = [];

    var reducedMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function syncCanvasSize() {
        var r = stageFrame.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        [bgCanvas, fgCanvas].forEach(function (c) {
            c.width = Math.max(1, Math.floor(r.width * dpr));
            c.height = Math.max(1, Math.floor(r.height * dpr));
            c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
        });
    }

    function spawnEmber(list, isFg, initialScatter) {
        var w = bgCanvas.clientWidth || 360;
        var h = bgCanvas.clientHeight || 450;
        var isCool = mode === 'extinguished';
        list.push({
            x: Math.random() * w,
            y: initialScatter
                ? Math.random() * h * 0.72
                : (isCool ? -8 : h * (0.48 + Math.random() * 0.52)),
            r: isFg ? (Math.random() * 2.0 + 0.9) : (Math.random() * 1.6 + 0.65),
            vy: isCool ? (1.9 + Math.random() * 2.2) : -(0.35 + Math.random() * 0.95 * intensity),
            vx: (Math.random() - 0.5) * 0.45,
            wobble: Math.random() * Math.PI * 2,
            life: initialScatter ? (0.35 + Math.random() * 0.65) : 1,
            decay: 0.0032 + Math.random() * 0.0055,
            color: isCool
                ? 'rgba(125, 211, 252, '
                : (Math.random() > 0.35 ? 'rgba(255, 228, 165, ' : 'rgba(249, 146, 62, ')
        });
    }

    function renderParticleList(ctx, list, w, h) {
        for (var i = list.length - 1; i >= 0; i--) {
            var p = list[i];
            p.wobble += 0.035;
            p.x += p.vx + Math.sin(p.wobble) * 0.22;
            p.y += p.vy;
            p.life -= p.decay;
            if (p.life <= 0 || p.y < -12 || p.y > h + 12) {
                list.splice(i, 1);
                continue;
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color + (p.life * 0.9).toFixed(2) + ')';
            ctx.fill();
        }
    }

    function tickCanvas() {
        var w = bgCanvas.clientWidth || 360;
        var h = bgCanvas.clientHeight || 450;
        intensity += (targetIntensity - intensity) * 0.055;

        bgCtx.clearRect(0, 0, w, h);
        fgCtx.clearRect(0, 0, w, h);

        if (bgEmbers.length < 34 * intensity && Math.random() < 0.32 * intensity) {
            spawnEmber(bgEmbers, false, false);
        }
        if (fgSparks.length < 18 * intensity && Math.random() < 0.2 * intensity) {
            spawnEmber(fgSparks, true, false);
        }

        renderParticleList(bgCtx, bgEmbers, w, h);
        renderParticleList(fgCtx, fgSparks, w, h);
        requestAnimationFrame(tickCanvas);
    }

    function setMode(nextMode) {
        mode = nextMode;
        widgetRoot.classList.remove('mode-panic', 'mode-extinguished');
        if (nextMode === 'panic') {
            widgetRoot.classList.add('mode-panic', 'show-speech');
            targetIntensity = 2.6;
            bubbleText.textContent = "// Wait, I'm still fine.";
        } else if (nextMode === 'extinguished') {
            widgetRoot.classList.add('mode-extinguished', 'show-speech');
            targetIntensity = 0.75;
            bubbleText.textContent = '// Deployed hotfix... for now.';
            setTimeout(function () {
                if (mode === 'extinguished') setMode('calm');
            }, 3600);
        } else {
            targetIntensity = 1.0;
            bubbleText.textContent = EXCUSES[excuseIndex];
        }
    }

    function triggerSip() {
        widgetRoot.classList.remove('mode-sip');
        void widgetRoot.offsetWidth;
        widgetRoot.classList.add('mode-sip', 'show-speech');
        bubbleText.textContent = '// *sips coffee calmly*';
        setTimeout(function () {
            widgetRoot.classList.remove('mode-sip');
            if (mode === 'calm') bubbleText.textContent = EXCUSES[excuseIndex];
        }, 1280);
    }

    function cycleExcuse() {
        excuseIndex = (excuseIndex + 1) % EXCUSES.length;
        bubbleText.textContent = EXCUSES[excuseIndex];
        widgetRoot.classList.add('show-speech');
    }

    if (!reducedMotion) {
        stageFrame.addEventListener('pointermove', function (e) {
            var r = stageFrame.getBoundingClientRect();
            var nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
            var ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
            if (pxBack) pxBack.style.transform = 'translate(' + (-nx * 3.5).toFixed(1) + 'px,' + (-ny * 2.2).toFixed(1) + 'px)';
            if (pxMid) pxMid.style.transform = 'translate(' + (nx * 2.0).toFixed(1) + 'px,' + (ny * 1.4).toFixed(1) + 'px)';
            if (pxFront) pxFront.style.transform = 'translate(' + (nx * 5.2).toFixed(1) + 'px,' + (ny * 3.0).toFixed(1) + 'px)';
        });
        stageFrame.addEventListener('pointerleave', function () {
            if (pxBack) pxBack.style.transform = 'translate(0px,0px)';
            if (pxMid) pxMid.style.transform = 'translate(0px,0px)';
            if (pxFront) pxFront.style.transform = 'translate(0px,0px)';
        });

        window.addEventListener('resize', syncCanvasSize);
        syncCanvasSize();
        for (var k = 0; k < 24; k++) spawnEmber(bgEmbers, false, true);
        requestAnimationFrame(tickCanvas);
    }

    if (stressBtn) stressBtn.addEventListener('click', function () {
        setMode(mode === 'panic' ? 'calm' : 'panic');
    });
    if (sipBtn) sipBtn.addEventListener('click', triggerSip);
    if (fixBtn) fixBtn.addEventListener('click', function () { setMode('extinguished'); });
    if (coffeeGroup) coffeeGroup.addEventListener('click', triggerSip);
    if (dogCharacter) dogCharacter.addEventListener('click', cycleExcuse);
    if (speechBubble) speechBubble.addEventListener('click', cycleExcuse);
})();
