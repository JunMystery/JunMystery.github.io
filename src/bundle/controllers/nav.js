// ============================================================
// controllers/nav.js — Navigation menu toggle & scroll effects
// Depends on: $, SELECTORS, setIcon (utils.js)
// ============================================================

function initNav() {
    var toggle = $(SELECTORS.NAV_TOGGLE);
    var menu = $(SELECTORS.NAV_MENU);
    var navbar = $('.navbar');

    if (toggle && menu) {
        toggle.addEventListener('click', function (e) {
            e.stopPropagation();
            var isOpen = menu.classList.toggle('active');
            toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            var icon = toggle.querySelector('.g-icon, i.ph, svg');
            if (icon) {
                setIcon(icon, isOpen ? 'times' : 'bars');
            }
        });

        document.addEventListener('click', function (e) {
            if (!menu.contains(e.target) && !toggle.contains(e.target)) {
                menu.classList.remove('active');
                toggle.setAttribute('aria-expanded', 'false');
                var icon = toggle.querySelector('.g-icon, i.ph, svg');
                if (icon) setIcon(icon, 'bars');
            }
        });
    }

    /* Backdrop elevation on scroll */
    if (navbar) {
        window.addEventListener('scroll', function () {
            navbar.classList.toggle('scrolled', window.scrollY > 0);
        }, { passive: true });
    }
}

function initSpotlight() {
    if ('ontouchstart' in window) return;
    document.addEventListener('mousemove', function (e) {
        var x = (e.clientX / window.innerWidth) * 100;
        var y = (e.clientY / window.innerHeight) * 100;
        document.documentElement.style.setProperty('--cursor-x', x + '%');
        document.documentElement.style.setProperty('--cursor-y', y + '%');
    }, { passive: true });
}
