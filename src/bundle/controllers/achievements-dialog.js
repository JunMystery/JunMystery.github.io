// ============================================================
// controllers/achievements-dialog.js — Executive Achievements UI & toasts
// ============================================================

var _achieveDialog = null;
var _toastTimer = null;

function toggleAchieveDialog() {
    if (_achieveDialog) {
        closeAchieveDialog();
    } else {
        openAchieveDialog();
    }
}

function createAchieveRow(def, foundTs) {
    var isFound = Boolean(foundTs);
    var row = document.createElement('div');
    row.style.cssText = [
        'display:flex', 'align-items:flex-start', 'gap:12px',
        'padding:11px 14px',
        'background:var(--g-bg-page)',
        'border:1px ' + (isFound ? 'solid rgba(47, 113, 227, 0.35)' : 'dashed var(--g-border)'),
        'border-radius:var(--g-radius-md, 12px)',
    ].join(';') + ';';

    var iconWrap = document.createElement('span');
    iconWrap.innerHTML = getIconSVG(isFound ? def.icon : 'lock', 15);
    iconWrap.style.cssText = [
        'width:28px', 'height:28px', 'border-radius:8px', 'flex:none',
        'display:inline-flex', 'align-items:center', 'justify-content:center',
        'background:' + (isFound ? 'var(--g-primary-tint)' : 'var(--g-bg-surface)'),
        'border:1px solid ' + (isFound ? 'transparent' : 'var(--g-border)'),
        'color:' + (isFound ? 'var(--g-primary-ink)' : 'var(--g-text-secondary)'),
    ].join(';') + ';';

    var info = document.createElement('div');
    info.style.cssText = 'flex:1;min-width:0;';

    var name = document.createElement('div');
    name.style.cssText = 'font:600 13.5px/1.35 var(--g-font-sans);color:' +
        (isFound ? 'var(--g-text-primary)' : 'var(--g-text-secondary)') + ';';
    name.textContent = isFound ? def.name : 'Hidden Milestone';

    var desc = document.createElement('div');
    desc.style.cssText = 'font:400 12px/1.45 var(--g-font-sans);color:var(--g-text-secondary);margin-top:2px;' +
        (isFound ? '' : 'font-style:italic;');
    desc.textContent = isFound ? def.desc : 'Not yet discovered';

    info.appendChild(name);
    info.appendChild(desc);

    if (isFound) {
        var time = document.createElement('div');
        time.style.cssText = 'font:500 12px/1.25 var(--g-font-sans);color:var(--g-primary-ink);margin-top:4px;';
        time.textContent = formatAchieveTime(foundTs);
        info.appendChild(time);
    }

    row.appendChild(iconWrap);
    row.appendChild(info);
    return row;
}

function openAchieveDialog() {
    if (_achieveDialog) return;

    markSeen();
    updateBadge();

    _achieveDialog = document.createElement('div');
    _achieveDialog.setAttribute('role', 'dialog');
    _achieveDialog.setAttribute('aria-modal', 'true');
    _achieveDialog.setAttribute('aria-label', 'Achievements');
    _achieveDialog.style.cssText = [
        'position:fixed', 'inset:0', 'z-index:99999',
        'background:rgba(15, 23, 42, 0.52)',
        'backdrop-filter:blur(4px)',
        'display:flex', 'align-items:center', 'justify-content:center',
        'padding:16px',
        'opacity:0', 'transition:opacity 0.2s ease',
    ].join(';') + ';';

    var panel = document.createElement('div');
    panel.style.cssText = [
        'background:var(--g-bg-surface)',
        'border:1px solid var(--g-border)',
        'border-radius:var(--g-radius-bento, 20px)',
        'width:400px', 'max-width:100%', 'max-height:82vh',
        'overflow:hidden',
        'box-shadow:var(--g-shadow-lg)',
        'font-family:var(--g-font-sans)',
        'transform:scale(0.96)',
        'transition:transform 0.2s cubic-bezier(0.16,1,0.3,1)',
    ].join(';') + ';';

    var header = document.createElement('div');
    header.style.cssText = [
        'display:flex', 'align-items:center', 'gap:10px',
        'padding:14px 18px',
        'background:var(--g-bg-page)',
        'border-bottom:1px solid var(--g-border)',
    ].join(';') + ';';

    var emblem = document.createElement('span');
    emblem.innerHTML = getIconSVG('medal', 16);
    emblem.style.cssText = [
        'width:28px', 'height:28px', 'border-radius:8px', 'flex:none',
        'display:inline-flex', 'align-items:center', 'justify-content:center',
        'background:var(--g-primary-tint)', 'color:var(--g-primary-ink)',
    ].join(';') + ';';
    header.appendChild(emblem);

    var title = document.createElement('span');
    title.style.cssText = 'flex:1;font:700 15px/1.3 var(--g-font-sans);color:var(--g-text-primary);';
    title.textContent = 'Milestones & Easter Eggs';
    header.appendChild(title);

    var discovered = getDiscovered();
    var countLabel = document.createElement('span');
    countLabel.style.cssText = [
        'font:600 12px/1 var(--g-font-sans)',
        'color:var(--g-primary-ink)',
        'background:var(--g-primary-tint)',
        'border-radius:9999px',
        'padding:5px 10px',
    ].join(';') + ';';
    countLabel.textContent = discovered.length + '/' + ACHIEVEMENTS.length;
    header.appendChild(countLabel);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close achievements dialog');
    closeBtn.innerHTML = getIconSVG('times', 16);
    closeBtn.style.cssText = [
        'background:transparent', 'border:1px solid transparent',
        'color:var(--g-text-secondary)', 'border-radius:8px',
        'width:30px', 'height:30px', 'cursor:pointer',
        'display:inline-flex', 'align-items:center', 'justify-content:center',
    ].join(';') + ';';
    closeBtn.addEventListener('click', closeAchieveDialog);
    header.appendChild(closeBtn);
    panel.appendChild(header);

    var body = document.createElement('div');
    body.style.cssText = 'padding:16px 18px;overflow-y:auto;max-height:calc(82vh - 60px);';

    var list = document.createElement('div');
    list.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

    var found = discoveredMap();
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
        list.appendChild(createAchieveRow(ACHIEVEMENTS[i], found[ACHIEVEMENTS[i].id]));
    }
    body.appendChild(list);

    panel.appendChild(body);
    _achieveDialog.appendChild(panel);
    document.body.appendChild(_achieveDialog);

    requestAnimationFrame(function () {
        _achieveDialog.style.opacity = '1';
        panel.style.transform = 'scale(1)';
    });

    _achieveDialog.addEventListener('click', function (e) {
        if (e.target === _achieveDialog) closeAchieveDialog();
    });
    document.addEventListener('keydown', _achieveEscHandler);
    updateBadge();
}

function _achieveEscHandler(e) {
    if (e.key === 'Escape') closeAchieveDialog();
}

function closeAchieveDialog() {
    if (!_achieveDialog) return;
    var panel = _achieveDialog.firstChild;
    if (panel) panel.style.transform = 'scale(0.96)';
    _achieveDialog.style.opacity = '0';
    setTimeout(function () {
        if (_achieveDialog && _achieveDialog.parentNode) {
            _achieveDialog.parentNode.removeChild(_achieveDialog);
        }
        _achieveDialog = null;
    }, 200);
    document.removeEventListener('keydown', _achieveEscHandler);
}

function formatAchieveTime(ts) {
    var diff = Date.now() - ts;
    if (diff < 60000) return 'Unlocked just now';
    if (diff < 3600000) return 'Unlocked ' + Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return 'Unlocked ' + Math.floor(diff / 3600000) + 'h ago';
    return 'Unlocked ' + Math.floor(diff / 86400000) + 'd ago';
}

function showAchieveToast(entry) {
    if (_toastTimer) {
        clearTimeout(_toastTimer);
        var prev = document.querySelector('.achieve-toast');
        if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
    }

    var toast = document.createElement('div');
    toast.className = 'achieve-toast';
    toast.style.cssText = [
        'position:fixed', 'bottom:72px', 'left:50%',
        'transform:translateX(-50%) translateY(16px)',
        'z-index:100003',
        'background:var(--g-bg-surface)',
        'border:1px solid rgba(47, 113, 227, 0.38)',
        'border-radius:var(--g-radius-md, 12px)',
        'padding:10px 16px',
        'display:flex', 'align-items:center', 'gap:10px',
        'font:600 13px/1.35 var(--g-font-sans)',
        'color:var(--g-text-primary)',
        'box-shadow:0 0 0 1px rgba(14, 165, 233, 0.14), var(--g-shadow-md)',
        'opacity:0',
        'transition:opacity 0.25s ease,transform 0.25s ease',
        'pointer-events:none',
    ].join(';') + ';';

    var icon = document.createElement('span');
    icon.innerHTML = getIconSVG(entry.icon, 14);
    icon.style.cssText = [
        'width:24px', 'height:24px', 'border-radius:6px', 'flex:none',
        'background:var(--g-primary-tint)', 'color:var(--g-primary-ink)',
        'display:inline-flex', 'align-items:center', 'justify-content:center',
    ].join(';') + ';';

    var txt = document.createElement('span');
    txt.textContent = 'Milestone unlocked: ' + entry.name;

    toast.appendChild(icon);
    toast.appendChild(txt);
    document.body.appendChild(toast);

    requestAnimationFrame(function () {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    _toastTimer = setTimeout(function () {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(16px)';
        setTimeout(function () {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 250);
        _toastTimer = null;
    }, 3000);
}
