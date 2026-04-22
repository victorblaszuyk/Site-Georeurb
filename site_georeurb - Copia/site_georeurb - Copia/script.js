/* ================================================================
   GEOREURB — Main Script V4.0
   Performance-first · Zero layout shift · Reduced-motion aware
   ================================================================ */

(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const init = () => {
        initHeader();
        initMobileNav();
        initSmoothScroll();
        initReveals();
        initProjectTilt();
    };

    /* ---- Header scroll state + active link (single scroll listener, rAF-throttled) ---- */
    const initHeader = () => {
        const header = document.getElementById('header');
        const navLinks = document.querySelectorAll('.header__nav-link');
        const sections = document.querySelectorAll('section[id]');
        if (!header) return;

        let ticking = false;

        const update = () => {
            const y = window.scrollY;

            if (y > 40) header.classList.add('scrolled');
            else header.classList.remove('scrolled');

            const scrollPos = y + 180;
            let current = null;
            sections.forEach(section => {
                const top = section.offsetTop;
                const bottom = top + section.offsetHeight;
                if (scrollPos >= top && scrollPos < bottom) current = section.id;
            });

            if (current) {
                navLinks.forEach(link => {
                    const isActive = link.getAttribute('href') === `#${current}`;
                    link.classList.toggle('active', isActive);
                });
            }

            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });

        update();
    };

    /* ---- Mobile nav ---- */
    const initMobileNav = () => {
        const toggle = document.getElementById('mobile-toggle');
        const nav = document.getElementById('nav');
        const links = document.querySelectorAll('.header__nav-link');
        if (!toggle || !nav) return;

        const setOpen = (open) => {
            toggle.classList.toggle('active', open);
            nav.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', String(open));
            document.body.style.overflow = open ? 'hidden' : '';
        };

        toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
        links.forEach(link => link.addEventListener('click', () => setOpen(false)));
    };

    /* ---- Smooth scroll (native behavior augmented) ---- */
    const initSmoothScroll = () => {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (!href || href === '#') return;
                const target = document.querySelector(href);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                });
            });
        });
    };

    /* ---- Counter animation (easing, short duration) ---- */
    const animateCounter = (el) => {
        const target = parseInt(el.getAttribute('data-count'), 10);
        if (Number.isNaN(target)) return;
        if (prefersReducedMotion) { el.textContent = target; return; }

        const duration = 1200;
        const start = performance.now();

        const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    /* ---- Intersection-based reveals (cards, counters, generic fade) ---- */
    const initReveals = () => {
        const fadeTargets = document.querySelectorAll('.about__content, .about__visual, .tech__content, .tech__visual, .projects__header, .services__header, .cta-section__content');

        fadeTargets.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(24px)';
            el.style.transition = 'opacity 0.4s ease-out, transform 0.4s ease-out';
        });

        const reveal = (entry) => {
            const el = entry.target;
            if (el.classList.contains('service-card')) {
                const cards = Array.from(document.querySelectorAll('.service-card'));
                const index = cards.indexOf(el);
                const delay = Math.min(index * 70, 280);
                setTimeout(() => el.classList.add('revealed'), delay);
                return;
            }
            if (el.hasAttribute('data-count')) {
                animateCounter(el);
                return;
            }
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                reveal(entry);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

        document.querySelectorAll('.service-card').forEach(c => observer.observe(c));
        document.querySelectorAll('.hero__metric-value[data-count]').forEach(c => observer.observe(c));
        fadeTargets.forEach(el => observer.observe(el));
    };

    /* ---- Subtle tilt for project cards (desktop + pointer:fine only) ---- */
    const initProjectTilt = () => {
        if (prefersReducedMotion) return;
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

        document.querySelectorAll('.project-card').forEach(card => {
            let raf = 0;

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const rx = ((y - rect.height / 2) / rect.height) * -4;
                const ry = ((x - rect.width / 2) / rect.width) * 4;

                cancelAnimationFrame(raf);
                raf = requestAnimationFrame(() => {
                    card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
                });
            });

            card.addEventListener('mouseleave', () => {
                cancelAnimationFrame(raf);
                card.style.transform = '';
            });
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
