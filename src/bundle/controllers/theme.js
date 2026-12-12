// ============================================================
// controllers/theme.js — Light/Dark theme toggle
// Depends on: $, SELECTORS, getStoredTheme, getPreferredTheme, applyTheme, setIcon (utils.js)
// ============================================================

function initTheme() {
    var toggle = $(SELECTORS.THEME_TOGGLE);
    if (!toggle) return;

    var icon = toggle.querySelector('.g-icon, i.ph, svg');
    var saved = getStoredTheme();
    var theme = saved || getPreferredTheme();
    applyTheme(theme);
    toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    setIcon(icon, theme === 'dark' ? 'sun' : 'moon');

    var banterCount = 0;
    var banterDone = false;

    toggle.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme');
        var next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        toggle.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
        icon = toggle.querySelector('.g-icon, i.ph, svg');
        if (icon) setIcon(icon, next === 'dark' ? 'sun' : 'moon');

        banterCount++;
        if (typeof showVimBar === 'function' && !banterDone) {
            var banterMsg = getBanterMsg(next, banterCount);
            console.log('%c ' + banterMsg, 'color: #64748b; font-style: italic');
            showVimBar(banterMsg);
            if (banterCount >= 10) banterDone = true;
        }
    });
}

function getBanterMsg(theme, count) {
    if (count === 10) { return '> OK you win, I\'ll stop counting.'; }
    if (count >= 3)   { return '> Make up your mind!'; }
    if (theme === 'light') return '> Light mode activated.';
    return '> Dark mode activated.';
}
