/* Reusable DMG-01 Classic Collector Game Boy Shell Decorator */
(function () {
    'use strict';

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function isVisible(node) {
        return !!(node && window.getComputedStyle(node).display !== 'none');
    }

    function firePointerDown(target) {
        if (!target) return;
        var ev;
        if (typeof PointerEvent === 'function') {
            ev = new PointerEvent('pointerdown', { bubbles: true, cancelable: true });
        } else {
            ev = document.createEvent('Event');
            ev.initEvent('pointerdown', true, true);
        }
        target.dispatchEvent(ev);
    }

    function triggerStart(shell) {
        var menu = shell.querySelector('#menuOverlay');
        var over = shell.querySelector('#gameOverOverlay');
        if (isVisible(menu)) {
            firePointerDown(menu);
            return;
        }
        if (isVisible(over)) {
            firePointerDown(over);
            return;
        }
        var frame = shell.querySelector('#gameFrame, #gameCanvas');
        if (frame) {
            firePointerDown(frame);
            return;
        }
        document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
    }

    function decorateGameShell() {
        var shell = document.querySelector('.ide-container, .game-window');
        if (!shell || shell.dataset.gbDecorated === '1') return;
        shell.dataset.gbDecorated = '1';

        var viewport = shell.querySelector('.canvas-wrapper, .canvas-wrap');
        var led = null;
        if (viewport) {
            var bar = el('div', 'gb-lens-bar');
            bar.appendChild(el('div', 'gb-stripes'));
            bar.appendChild(el('span', 'gb-lens-title', 'DOT MATRIX WITH STEREO SOUND'));
            bar.appendChild(el('div', 'gb-stripes'));
            viewport.appendChild(bar);

            var bat = el('div', 'gb-battery');
            led = el('span', 'gb-led');
            bat.appendChild(led);
            bat.appendChild(el('span', 'gb-led-txt', 'BATTERY'));
            viewport.appendChild(bat);
        }

        var panel = shell.querySelector('.mobile-controls-panel, .controls');
        if (!panel) return;

        var layout = panel.querySelector('.console-layout');
        if (layout) {
            var brand = el('div', 'gb-brand');
            brand.appendChild(el('span', 'gb-brand-name', 'JUN·BOY'));
            brand.appendChild(el('span', 'gb-brand-sub', 'DMG-01'));
            panel.insertBefore(brand, layout);

            var dpad = layout.querySelector('.dpad-cross');
            if (dpad && !dpad.parentNode.classList.contains('dpad-well')) {
                var well = el('div', 'dpad-well');
                dpad.parentNode.insertBefore(well, dpad);
                well.appendChild(dpad);
                var centerCell = dpad.children[4];
                if (centerCell) centerCell.className = 'dpad-center';
            }
        }

        var pills = el('div', 'gb-sys-pills');
        var selectUnit = el('div', 'gb-sys-unit');
        var selectBtn = el('button', 'gb-sys-pill');
        selectBtn.type = 'button';
        selectBtn.setAttribute('aria-label', 'Toggle scanlines');
        selectBtn.addEventListener('click', function () {
            shell.classList.toggle('gb-no-scanlines');
            if (led) {
                led.classList.add('blink-off');
                setTimeout(function () { led.classList.remove('blink-off'); }, 140);
            }
        });
        selectUnit.appendChild(selectBtn);
        selectUnit.appendChild(el('span', 'gb-sys-lbl', 'SELECT'));

        var startUnit = el('div', 'gb-sys-unit');
        var startBtn = el('button', 'gb-sys-pill');
        startBtn.type = 'button';
        startBtn.setAttribute('aria-label', 'Start or restart');
        startBtn.addEventListener('click', function () { triggerStart(shell); });
        startUnit.appendChild(startBtn);
        startUnit.appendChild(el('span', 'gb-sys-lbl', 'START'));

        pills.appendChild(selectUnit);
        pills.appendChild(startUnit);
        panel.appendChild(pills);

        var speaker = el('div', 'gb-speaker');
        speaker.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 5; i++) speaker.appendChild(el('span', 'gb-slot'));
        panel.appendChild(speaker);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', decorateGameShell);
    } else {
        decorateGameShell();
    }
})();
