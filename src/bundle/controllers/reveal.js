// ============================================================
// controllers/reveal.js — Scroll-triggered reveal animations
// Depends on: $$, TIMING (utils.js)
// ============================================================

function applyRevealDelay(el) {
    var ms = parseInt(el.getAttribute('data-reveal-delay'), 10);
    if (!isNaN(ms) && ms > 0) {
        el.style.setProperty('--reveal-delay', ms + 'ms');
    }
}

function revealElement(el, observer) {
    el.classList.add('visible');
    if (observer) observer.unobserve(el);
}

function attachRevealBottomGuard(scrollTargets, observer) {
    var ticking = false;
    function checkBottom() {
        ticking = false;
        var atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
        var allShown = true;
        scrollTargets.forEach(function (el) {
            if (el.classList.contains('visible')) return;
            if (el.offsetParent === null) { allShown = false; return; }
            var rect = el.getBoundingClientRect();
            if (atBottom || rect.top < 0) {
                revealElement(el, observer);
            } else {
                allShown = false;
            }
        });
        if (allShown) window.removeEventListener('scroll', onScrollGuard);
    }
    function onScrollGuard() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(checkBottom);
    }
    window.addEventListener('scroll', onScrollGuard, { passive: true });
    window.addEventListener('hashchange', function () { window.requestAnimationFrame(checkBottom); });
}

function initReveal() {
    var heroTargets = $$('.reveal-hero');
    var scrollTargets = $$('.reveal, .reveal-stagger, .reveal-terminal');
    if (!heroTargets.length && !scrollTargets.length) return;

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
        heroTargets.concat(scrollTargets).forEach(function (el) { el.classList.add('visible'); });
        return;
    }

    document.documentElement.classList.add('js-reveal');
    heroTargets.concat(scrollTargets).forEach(applyRevealDelay);

    if (heroTargets.length) {
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                heroTargets.forEach(function (el) { revealElement(el); });
            });
        });
    }

    if (!scrollTargets.length) return;
    var isMobile = window.matchMedia('(max-width: 768px)').matches;
    var threshold = isMobile ? 0.04 : TIMING.REVEAL_THRESHOLD;
    var rootMargin = isMobile ? '0px 0px -6% 0px' : TIMING.REVEAL_MARGIN;
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) return;
            revealElement(entry.target, observer);
        });
    }, { threshold: threshold, rootMargin: rootMargin });

    scrollTargets.forEach(function (el) { observer.observe(el); });
    attachRevealBottomGuard(scrollTargets, observer);
}

function initScrollProgress() {
    var bar = document.getElementById('scroll-progress');
    if (!bar) return;
    var ticking = false;
    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                var scrollTop = window.scrollY;
                var docHeight = document.documentElement.scrollHeight - window.innerHeight;
                bar.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}
