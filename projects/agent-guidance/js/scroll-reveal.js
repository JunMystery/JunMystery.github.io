/**
 * Progressive scroll fade-in controller for Agent-Guidance showcase.
 * Reuses styles/components/reveal.css (.js-reveal, .reveal, .reveal-hero).
 */
(function () {
    var activeObserver = null;

    function applyDelay(el) {
        var ms = parseInt(el.getAttribute('data-reveal-delay'), 10);
        if (!isNaN(ms) && ms > 0) el.style.setProperty('--reveal-delay', ms + 'ms');
    }

    function showEl(el) {
        el.classList.add('visible');
        if (activeObserver) activeObserver.unobserve(el);
    }

    function observeVisibleTargets() {
        var nodes = document.querySelectorAll('.reveal');
        var atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            if (el.classList.contains('visible') || el.offsetParent === null) continue;
            applyDelay(el);
            if (atBottom || el.getBoundingClientRect().top < 0) {
                showEl(el);
            } else if (activeObserver) {
                activeObserver.observe(el);
            }
        }
    }

    function setupScrollGuard() {
        var ticking = false;
        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(function () {
                ticking = false;
                if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
                    observeVisibleTargets();
                }
            });
        }, { passive: true });
    }

    window.initAgScrollReveal = function () {
        var heroes = document.querySelectorAll('.reveal-hero');
        var reveals = document.querySelectorAll('.reveal');
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced || !('IntersectionObserver' in window)) {
            heroes.forEach(function (el) { el.classList.add('visible'); });
            reveals.forEach(function (el) { el.classList.add('visible'); });
            return;
        }
        document.documentElement.classList.add('js-reveal');
        heroes.forEach(applyDelay);
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                heroes.forEach(function (el) { el.classList.add('visible'); });
            });
        });

        var isMobile = window.matchMedia('(max-width: 768px)').matches;
        activeObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) return;
                showEl(entry.target);
            });
        }, {
            threshold: isMobile ? 0.04 : 0.08,
            rootMargin: isMobile ? '0px 0px -5% 0px' : '0px 0px -10% 0px'
        });

        observeVisibleTargets();
        setupScrollGuard();
    };

    window.refreshAgScrollReveal = function () {
        if (!activeObserver) return;
        window.requestAnimationFrame(observeVisibleTargets);
    };
})();
