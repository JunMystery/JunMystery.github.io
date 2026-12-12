// ============================================================
// controllers/about.js — About section controller (Synced Bridge & Inspector Tabs)
// ============================================================

var ABOUT_KEY_DELTAS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function setActiveAboutTab(tabButtons, panels, index) {
    tabButtons.forEach(function (btn) {
        var isSelected = Number(btn.getAttribute('data-about-tab')) === index;
        btn.classList.toggle('is-active', isSelected);
        btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });
    panels.forEach(function (panel) {
        panel.hidden = Number(panel.getAttribute('data-about-panel')) !== index;
    });
}

function initAboutTabs() {
    var root = document.getElementById('about');
    if (!root) return;

    var tabButtons = Array.prototype.slice.call(root.querySelectorAll('[data-about-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-about-panel]'));
    if (!tabButtons.length || !panels.length) return;

    tabButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            setActiveAboutTab(tabButtons, panels, Number(btn.getAttribute('data-about-tab')));
        });

        btn.addEventListener('keydown', function (e) {
            var current = Number(btn.getAttribute('data-about-tab'));
            var next = ABOUT_KEY_DELTAS[e.key] !== undefined
                ? (current + ABOUT_KEY_DELTAS[e.key] + panels.length) % panels.length
                : (e.key === 'Home' ? 0 : (e.key === 'End' ? panels.length - 1 : null));
            if (next === null) return;

            e.preventDefault();
            setActiveAboutTab(tabButtons, panels, next);
            var list = btn.closest('[role="tablist"]');
            var target = list && list.querySelector('[data-about-tab="' + next + '"]');
            if (target) target.focus();
        });
    });
}

function initAboutTyping() {
    // Legacy alias preserved cleanly
}
