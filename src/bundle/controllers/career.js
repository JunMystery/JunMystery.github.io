// ============================================================
// controllers/career.js — K1 Executive Master-Detail Dossier
// Handles Career tabs, role rail selection & cert filtering
// ============================================================

var CAREER_STATUS_KEYS = {
    experience: { path: 'career.status_exp', count: 'career.count_exp' },
    credentials: { path: 'career.status_cred', count: 'career.count_cred' }
};

function updateCareerStatus(tabId) {
    var statusBar = document.getElementById('career-status-bar');
    var info = CAREER_STATUS_KEYS[tabId];
    if (!statusBar || !info) return;

    var path = statusBar.querySelector('.status-path');
    var count = statusBar.querySelector('.status-count');
    var hasLocale = typeof i18n !== 'undefined' && i18n.locale;
    if (path) {
        path.setAttribute('data-i18n', info.path);
        path.textContent = hasLocale ? i18n.t(info.path) : info.path;
    }
    if (count) {
        count.setAttribute('data-i18n', info.count);
        count.textContent = hasLocale ? i18n.t(info.count) : info.count;
    }
}

function activateCareerTab(tabId) {
    if (tabId === 'education' || tabId === 'certifications') tabId = 'credentials';
    $$('#career [data-career-tab]').forEach(function (btn) {
        var match = btn.getAttribute('data-career-tab') === tabId;
        btn.classList.toggle('active', match);
        btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    $$('#career .career-panel').forEach(function (panel) {
        var match = panel.getAttribute('data-career-panel') === tabId;
        panel.classList.toggle('active', match);
        panel.hidden = !match;
        if (match) {
            $$('.reveal-stagger', panel).forEach(function (el) { el.classList.add('visible'); });
        }
    });
    updateCareerStatus(tabId);
}

function selectCareerRole(roleId) {
    $$('#career .career-role-btn').forEach(function (btn) {
        var match = btn.getAttribute('data-role-target') === roleId;
        btn.classList.toggle('active', match);
        btn.classList.toggle('is-active', match);
        btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    $$('#career .career-role-view').forEach(function (view) {
        var match = view.getAttribute('data-role-panel') === roleId;
        view.classList.toggle('active', match);
        view.classList.toggle('is-active', match);
        view.hidden = !match;
    });
}

function applyCertFilter(group) {
    var cards = $$('#career .cert-card');
    var visible = 0;

    $$('#career .cert-filter-btn').forEach(function (btn) {
        var match = btn.getAttribute('data-cert-filter') === group;
        btn.classList.toggle('is-active', match);
        btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    cards.forEach(function (card) {
        var show = group === 'all' || card.getAttribute('data-cert-group') === group;
        card.hidden = !show;
        if (show) visible++;
    });

    var list = document.querySelector('#career .cert-scroll-list');
    if (list) list.scrollTop = 0;

    var countEl = document.getElementById('cert-match-count');
    if (countEl) countEl.textContent = visible + ' / ' + cards.length;
}

function initCareerTabs() {
    if (!document.getElementById('career')) return;

    $$('#career [data-career-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            activateCareerTab(btn.getAttribute('data-career-tab') || 'experience');
        });
    });

    $$('#career .career-role-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            selectCareerRole(btn.getAttribute('data-role-target') || 'role0');
        });
    });

    $$('#career .cert-filter-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            applyCertFilter(btn.getAttribute('data-cert-filter') || 'all');
        });
    });

    activateCareerTab('experience');
    selectCareerRole('role0');
    applyCertFilter('all');
}
