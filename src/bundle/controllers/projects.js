// ============================================================
// controllers/projects.js — Combined C1 Projects & Expertise Workbench
// ============================================================

function activateProjectTab(tabKey) {
    $$('#projects .wb-mode-btn').forEach(function (btn) {
        var isTarget = btn.getAttribute('data-project-tab') === tabKey;
        btn.classList.toggle('active', isTarget);
        btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });
    $$('#projects .project-panel').forEach(function (panel) {
        var isTarget = panel.getAttribute('data-project-panel') === tabKey;
        panel.classList.toggle('active', isTarget);
        panel.hidden = !isTarget;
    });
}

function selectProjectItem(projectId) {
    $$('#projects .project-nav-item').forEach(function (btn) {
        var match = btn.getAttribute('data-project-target') === projectId;
        btn.classList.toggle('active', match);
        btn.classList.toggle('is-active', match);
    });
    $$('#projects .project-detail-view').forEach(function (view) {
        var match = view.getAttribute('data-project-id') === projectId;
        view.classList.toggle('active', match);
        view.classList.toggle('is-active', match);
    });
}

function syncSkillTray(domain) {
    $$('#projects [data-skill-filter]').forEach(function (btn) {
        var match = btn.getAttribute('data-skill-filter') === domain;
        btn.classList.toggle('is-active', match);
        btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });
    var tray = document.getElementById('wb-skill-tray');
    if (!tray) return;
    tray.hidden = domain === 'all';
    $$('#wb-skill-tray .wb-tray-group').forEach(function (grp) {
        grp.hidden = grp.getAttribute('data-tray-domain') !== domain;
    });
}

function filterNavProjects(domain) {
    var navItems = $$('#projects .project-nav-item');
    var visible = [];
    navItems.forEach(function (item) {
        var domains = (item.getAttribute('data-domains') || '').split(/\s+/);
        var show = domain === 'all' || domains.indexOf(domain) !== -1;
        item.hidden = !show;
        if (show) visible.push(item);
    });

    $$('#projects .studio-tree-group').forEach(function (group) {
        group.hidden = !group.querySelector('.project-nav-item:not([hidden])');
    });

    var countEl = document.getElementById('wb-match-count');
    if (countEl) countEl.textContent = visible.length + ' / ' + navItems.length;

    var hasActive = visible.some(function (item) { return item.classList.contains('active'); });
    if (!hasActive && visible[0]) {
        selectProjectItem(visible[0].getAttribute('data-project-target'));
    }
}

function applyDomainFilter(domain) {
    syncSkillTray(domain);
    filterNavProjects(domain);
}

function initProjectConsole() {
    $$('#projects .project-nav-item').forEach(function (btn) {
        btn.addEventListener('click', function () {
            selectProjectItem(btn.getAttribute('data-project-target'));
        });
    });
}

function initWorkbenchSkillFilter() {
    $$('#projects [data-skill-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            applyDomainFilter(btn.getAttribute('data-skill-filter') || 'all');
        });
    });
}

function initMatrixJump() {
    $$('#projects [data-jump-domain]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var dom = btn.getAttribute('data-jump-domain') || 'all';
            activateProjectTab('projects');
            applyDomainFilter(dom);
        });
    });
}

function handleSkillsHash() {
    function syncHash() {
        if (window.location.hash !== '#skills') return;
        var section = document.getElementById('projects');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
        activateProjectTab('matrix');
    }
    window.addEventListener('hashchange', syncHash);
    if (window.location.hash === '#skills') syncHash();
}

function initProjectTabs() {
    $$('#projects .wb-mode-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            activateProjectTab(btn.getAttribute('data-project-tab') || 'projects');
        });
    });
    initProjectConsole();
    initWorkbenchSkillFilter();
    initMatrixJump();
    handleSkillsHash();
}
