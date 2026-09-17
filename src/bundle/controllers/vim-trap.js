// ============================================================
// controllers/vim-trap.js — Executive toast bar notification
// Called by theme toggle click (theme.js)
// ============================================================

var _vimBarEl = null;
var _vimDismissTimer = null;
var _vimAchieved = false;

function showVimBar(msg) {
    if (!_vimAchieved && typeof _achieve === 'function') {
        _vimAchieved = true;
        _achieve('vim');
    }
    if (_vimBarEl) {
        clearTimeout(_vimDismissTimer);
        if (_vimBarEl.parentNode) _vimBarEl.parentNode.removeChild(_vimBarEl);
        _vimBarEl = null;
    }
    var cleanMsg = (msg || 'Theme updated.').replace(/^>\s*/, '');
    _vimBarEl = document.createElement('div');
    _vimBarEl.id = 'vim-bar';
    _vimBarEl.setAttribute('role', 'status');
    _vimBarEl.textContent = cleanMsg;
    _vimBarEl.style.cssText = [
        'position:fixed',
        'bottom:20px',
        'left:50%',
        'transform:translateX(-50%) translateY(120%)',
        'z-index:10002',
        'background:var(--g-bg-surface)',
        'border:1px solid var(--g-border)',
        'border-radius:9999px',
        'color:var(--g-text-primary)',
        'font:500 13px/1.4 var(--g-font-sans, sans-serif)',
        'padding:9px 18px',
        'max-width:calc(100vw - 2rem)',
        'text-align:center',
        'box-shadow:var(--shadow-md)',
        'white-space:nowrap',
        'overflow:hidden',
        'text-overflow:ellipsis',
        'transition:transform 0.28s cubic-bezier(0.16,1,0.3,1)',
    ].join(';') + ';';
    document.body.appendChild(_vimBarEl);
    requestAnimationFrame(function () {
        if (_vimBarEl) _vimBarEl.style.transform = 'translateX(-50%) translateY(0)';
    });
    clearTimeout(_vimDismissTimer);
    _vimDismissTimer = setTimeout(dismissVimBar, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 3200);
}

function dismissVimBar() {
    if (!_vimBarEl) return;
    clearTimeout(_vimDismissTimer);
    _vimBarEl.style.transform = 'translateX(-50%) translateY(120%)';
    setTimeout(function () {
        if (_vimBarEl && _vimBarEl.parentNode) _vimBarEl.parentNode.removeChild(_vimBarEl);
        _vimBarEl = null;
    }, 280);
}
