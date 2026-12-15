/*
  Anas Khalil — Portfolio interactions
  Vanilla JS. No dependencies.
*/

(() => {
    'use strict';

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const lerp = (a, b, t) => a + (b - a) * t;
    const pad2 = (value) => String(value).padStart(2, '0');

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const reduced = () => motionQuery.matches;
    const smoothBehavior = () => (reduced() ? 'auto' : 'smooth');

    document.documentElement.classList.add('js');

    const posts = $$('.post');
    const postCount = posts.length;

    /* =========================================================
       LOADING SCREEN
    ========================================================= */

    function initLoader() {
        const loader = $('#loader');
        if (!loader) return;

        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            loader.classList.add('is-done');
            window.setTimeout(() => loader.remove(), 1100);
        };

        if (reduced()) {
            finish();
            return;
        }

        const started = performance.now();
        const finishAfter = () => {
            const elapsed = performance.now() - started;
            if (elapsed < 1200) {
                window.setTimeout(finish, 1200 - elapsed);
            } else {
                finish();
            }
        };
        window.setTimeout(finishAfter, 1900);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(finishAfter).catch(finishAfter);
        }
    }

    /* =========================================================
       THEME
    ========================================================= */

    const THEME_KEY = 'ak-theme';

    function applyTheme(theme, persist = false) {
        document.documentElement.dataset.theme = theme;
        const button = $('#theme-toggle');
        if (button) {
            button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        }
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#08080a' : '#f2eee5');
        if (persist) {
            try { localStorage.setItem(THEME_KEY, theme); } catch (error) { /* storage unavailable */ }
        }
    }

    function initTheme() {
        let saved = null;
        try { saved = localStorage.getItem(THEME_KEY); } catch (error) { /* storage unavailable */ }
        applyTheme(saved === 'light' ? 'light' : 'dark');

        const button = $('#theme-toggle');
        if (button) {
            button.addEventListener('click', () => {
                const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
                applyTheme(next, true);
            });
        }
    }

    /* =========================================================
       SCROLL CHROME
    ========================================================= */

    function initScrollChrome() {
        const topbar = $('#topbar');
        const progressBar = $('#scroll-progress');
        const backToTop = $('#back-to-top');
        let ticking = false;

        const update = () => {
            const y = window.scrollY || window.pageYOffset || 0;
            const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

            if (topbar) topbar.classList.toggle('is-scrolled', y > 12);
            if (progressBar) progressBar.style.transform = `scaleX(${clamp(y / max, 0, 1)})`;
            if (backToTop) backToTop.classList.toggle('is-visible', y > 560);

            ticking = false;
        };

        const request = () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        };

        window.addEventListener('scroll', request, { passive: true });
        window.addEventListener('resize', request);
        update();
    }

    function initActiveNav() {
        const links = $$('.nav-link');
        if (!links.length || !('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                links.forEach((link) => {
                    link.classList.toggle('is-active', link.dataset.nav === id);
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

        links.forEach((link) => {
            const target = document.getElementById(link.dataset.nav);
            if (target) observer.observe(target);
        });

        const hero = $('#home');
        if (hero) observer.observe(hero);
    }

    /* =========================================================
       SCROLL REVEALS
    ========================================================= */

    function initReveal() {
        const items = $$('.reveal');
        if (!items.length) return;

        if (reduced() || !('IntersectionObserver' in window)) {
            items.forEach((item) => item.classList.add('is-in'));
            return;
        }

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

        items.forEach((item) => observer.observe(item));
    }

    /* =========================================================
       POINTER ATMOSPHERE
    ========================================================= */

    function initSpotlight() {
        const spotlight = $('#spotlight');
        if (!spotlight || !finePointer.matches) return;

        let x = 0;
        let y = 0;
        let queued = false;

        window.addEventListener('pointermove', (event) => {
            if (event.pointerType === 'touch') return;
            x = event.clientX;
            y = event.clientY;
            if (queued) return;
            queued = true;
            window.requestAnimationFrame(() => {
                spotlight.style.setProperty('--mx', `${x}px`);
                spotlight.style.setProperty('--my', `${y}px`);
                spotlight.classList.add('is-on');
                queued = false;
            });
        }, { passive: true });

        document.addEventListener('mouseleave', () => spotlight.classList.remove('is-on'));
    }

    function initHeroParallax() {
        const visual = $('.hero-visual');
        const stage = $('.portrait-stage');
        if (!visual || !stage || !finePointer.matches || reduced()) return;

        visual.addEventListener('pointermove', (event) => {
            const rect = stage.getBoundingClientRect();
            const dx = (event.clientX - rect.left) / rect.width - 0.5;
            const dy = (event.clientY - rect.top) / rect.height - 0.5;
            stage.style.transform = `translate3d(${(dx * 16).toFixed(2)}px, ${(dy * 12).toFixed(2)}px, 0)`;
        });

        visual.addEventListener('pointerleave', () => {
            stage.style.transform = '';
        });
    }

    function initCardTilt() {
        const stage = $('#designer-card');
        const card = $('.designer-card');
        if (!stage || !card || !finePointer.matches || reduced()) return;

        let px = 0;
        let py = 0;
        let queued = false;

        const apply = () => {
            card.style.transform = `rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 11).toFixed(2)}deg)`;
            queued = false;
        };

        stage.addEventListener('pointermove', (event) => {
            const rect = card.getBoundingClientRect();
            px = (event.clientX - rect.left) / rect.width - 0.5;
            py = (event.clientY - rect.top) / rect.height - 0.5;
            if (queued) return;
            queued = true;
            window.requestAnimationFrame(apply);
        });

        stage.addEventListener('pointerleave', () => {
            card.style.transform = '';
            px = 0;
            py = 0;
        });
    }

    /* =========================================================
       3D WALK-THROUGH
    ========================================================= */

    function initCorridor() {
        const section = $('#work');
        const stage = $('#corridor-stage');
        const world = $('#corridor-world');
        const dotsWrap = $('#corridor-dots');
        const hint = $('#corridor-hint');
        const particlesWrap = $('#corridor-particles');
        const caption = $('#corridor-caption');
        const captionIndex = $('#caption-index');
        const captionTitle = $('#caption-title');
        const captionDesc = $('#caption-desc');

        if (!section || !stage || !world || !posts.length) return;

        const frames = [];

        posts.forEach((post, index) => {
            const poster = post.querySelector('.poster');
            if (!poster) return;
            const frame = document.createElement('div');
            frame.className = 'frame';
            frame.dataset.index = String(index);
            const inner = document.createElement('div');
            inner.className = 'frame-inner';
            inner.innerHTML = poster.outerHTML;
            frame.appendChild(inner);
            world.appendChild(frame);
            frames.push(frame);
        });

        if (!frames.length) return;

        let frameWidth = frames[0].offsetWidth || 560;
        let spacing = frameWidth * 1.7;
        let total = (frames.length - 1) * spacing;
        let progress = 0;
        let camZ = 0;
        let camZTarget = 0;
        let yaw = 0;
        let yawTarget = 0;
        let baseYaw = 0;
        let dragOffset = 0;
        let activeIndex = -1;
        let initialized = false;
        let dragging = false;
        let dragStartX = 0;
        let dragStartOffset = 0;
        let resizeTimer = 0;

        function measure() {
            frameWidth = frames[0].offsetWidth || frameWidth;
            spacing = frameWidth * (window.innerWidth < 720 ? 1.18 : 1.7);
            total = (frames.length - 1) * spacing;
            frames.forEach((frame, index) => {
                frame.style.transform = `translate3d(0, 0, ${(-index * spacing).toFixed(2)}px)`;
            });
        }

        function updateTarget() {
            const rect = section.getBoundingClientRect();
            const scrollable = Math.max(1, rect.height - window.innerHeight);
            progress = clamp(-rect.top / scrollable, 0, 1);
            camZTarget = -0.15 * spacing + progress * (total + 0.3 * spacing);
            baseYaw = Math.sin(progress * Math.PI * 2) * 1.4;
            yawTarget = baseYaw + dragOffset;

            if (!initialized) {
                camZ = camZTarget;
                yaw = yawTarget;
                initialized = true;
            }

            if (hint) hint.classList.toggle('is-hidden', progress > 0.015);
        }

        function setCaption(index) {
            const post = posts[index];
            if (!post || !captionIndex) return;
            captionIndex.textContent = `POST ${pad2(index + 1)}`;
            captionTitle.textContent = post.dataset.title || '';
            captionDesc.textContent = post.dataset.summary || '';
        }

        function updateActive(index) {
            if (index === activeIndex) return;
            activeIndex = index;
            setCaption(index);
            const counter = $('#corridor-index');
            if (counter) counter.textContent = pad2(index + 1);
            $$('.corridor-dot', dotsWrap).forEach((dot, dotIndex) => {
                const active = dotIndex === index;
                dot.classList.toggle('is-active', active);
                dot.setAttribute('aria-current', active ? 'true' : 'false');
            });
        }

        function render() {
            const ease = reduced() ? 1 : 0.13;

            camZ = lerp(camZ, camZTarget, ease);
            yaw = lerp(yaw, yawTarget, ease);
            dragOffset = lerp(dragOffset, 0, ease);
            yawTarget = baseYaw + dragOffset;

            world.style.setProperty('--camz', `${camZ.toFixed(2)}px`);
            world.style.setProperty('--yaw', `${yaw.toFixed(3)}deg`);
            world.style.setProperty('--yaw-neg', `${(-yaw).toFixed(3)}deg`);

            frames.forEach((frame, index) => {
                const relativeZ = camZ - index * spacing;
                const visible = relativeZ < spacing * 1.5 && relativeZ > -spacing * 2.6;
                frame.style.visibility = visible ? 'visible' : 'hidden';
                if (!visible) {
                    frame.style.opacity = '0';
                    return;
                }
                const opacity = relativeZ > 18 ? 0 : clamp(1 - Math.abs(relativeZ) / (spacing * 1.7), 0.12, 1);
                frame.style.opacity = opacity.toFixed(3);
            });

            updateActive(clamp(Math.round(camZ / spacing), 0, frames.length - 1));
            window.requestAnimationFrame(render);
        }

        function scrollToFrame(index) {
            const rect = section.getBoundingClientRect();
            const top = window.scrollY + rect.top;
            const scrollable = Math.max(1, rect.height - window.innerHeight);
            const ratio = frames.length > 1 ? index / (frames.length - 1) : 0;
            window.scrollTo({ top: top + scrollable * ratio, behavior: smoothBehavior() });
        }

        // Build the dots.
        posts.forEach((post, index) => {
            if (!dotsWrap) return;
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'corridor-dot';
            dot.setAttribute('aria-label', `${post.dataset.title || 'Project'} — post ${index + 1}`);
            dot.setAttribute('aria-selected', 'false');
            dot.addEventListener('click', () => scrollToFrame(index));
            dotsWrap.appendChild(dot);
        });

        // Pointer drag orbits the corridor.
        stage.addEventListener('pointerdown', (event) => {
            if (typeof event.button === 'number' && event.button !== 0) return;
            if (event.target.closest('.corridor-dot')) return;
            dragging = true;
            dragStartX = event.clientX;
            dragStartOffset = dragOffset;
            stage.classList.add('is-dragging');
            try { stage.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
        });

        stage.addEventListener('pointermove', (event) => {
            if (!dragging) return;
            const delta = event.clientX - dragStartX;
            const next = clamp(dragStartOffset + delta * 0.32, -22, 22);
            if (Math.abs(next - dragOffset) > 0.05) {
                dragOffset = next;
                yawTarget = baseYaw + dragOffset;
            }
        });

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            stage.classList.remove('is-dragging');
        };

        stage.addEventListener('pointerup', endDrag);
        stage.addEventListener('pointercancel', endDrag);
        stage.addEventListener('lostpointercapture', endDrag);

        // Dust motes.
        if (particlesWrap && !reduced()) {
            for (let i = 0; i < 28; i += 1) {
                const mote = document.createElement('span');
                mote.style.left = `${(Math.random() * 100).toFixed(2)}%`;
                mote.style.top = `${(Math.random() * 100).toFixed(2)}%`;
                mote.style.animationDuration = `${9 + Math.random() * 16}s`;
                mote.style.animationDelay = `${-Math.random() * 20}s`;
                mote.style.opacity = `${0.12 + Math.random() * 0.4}`;
                particlesWrap.appendChild(mote);
            }
        }

        measure();
        updateTarget();
        render();

        window.addEventListener('scroll', updateTarget, { passive: true });
        window.addEventListener('resize', () => {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(() => {
                measure();
                updateTarget();
                initialized = false;
                camZ = camZTarget;
                yaw = yawTarget;
            }, 150);
        });
    }

    /* =========================================================
       POSTS CAROUSEL
    ========================================================= */

    function initPosts() {
        const scroller = $('#posts-scroller');
        const prev = $('#posts-prev');
        const next = $('#posts-next');
        const progressBar = $('#posts-progress-bar');
        if (!scroller || !postCount) return;

        let dragState = null;
        let suppressClick = false;
        let suppressTimer = 0;

        function updateProgress() {
            if (!progressBar) return;
            const max = scroller.scrollWidth - scroller.clientWidth;
            progressBar.style.transform = `scaleX(${max > 0 ? clamp(scroller.scrollLeft / max, 0, 1) : 1})`;
        }

        function scrollByCards(direction) {
            const card = scroller.querySelector('.post');
            const gap = 30;
            const step = card ? card.getBoundingClientRect().width + gap : 360;
            scroller.scrollBy({ left: direction * step * 1.5, behavior: smoothBehavior() });
        }

        if (prev) prev.addEventListener('click', () => scrollByCards(-1));
        if (next) next.addEventListener('click', () => scrollByCards(1));

        scroller.addEventListener('scroll', updateProgress, { passive: true });
        scroller.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                scrollByCards(1);
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                scrollByCards(-1);
            }
        });

        // Mouse drag-to-scroll (touch uses native panning).
        scroller.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'touch') return;
            if (event.target.closest('button, a')) return;
            dragState = { x: event.clientX, start: scroller.scrollLeft, moved: false };
            scroller.classList.add('is-dragging');
        });

        scroller.addEventListener('pointermove', (event) => {
            if (!dragState) return;
            const delta = event.clientX - dragState.x;
            if (Math.abs(delta) > 6) dragState.moved = true;
            if (dragState.moved) {
                scroller.scrollLeft = dragState.start - delta;
                event.preventDefault();
            }
        });

        const endDrag = () => {
            if (!dragState) return;
            if (dragState.moved) {
                suppressClick = true;
                window.clearTimeout(suppressTimer);
                suppressTimer = window.setTimeout(() => { suppressClick = false; }, 260);
            }
            dragState = null;
            scroller.classList.remove('is-dragging');
        };

        scroller.addEventListener('pointerup', endDrag);
        scroller.addEventListener('pointercancel', endDrag);

        posts.forEach((post, index) => {
            post.addEventListener('click', () => {
                if (suppressClick) {
                    suppressClick = false;
                    return;
                }
                lightboxOpen(index);
            });
            post.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    lightboxOpen(index);
                }
            });
        });

        updateProgress();
    }

    /* =========================================================
       LIGHTBOX
    ========================================================= */

    const lightboxState = {
        modal: null,
        media: null,
        title: null,
        summary: null,
        details: null,
        tags: null,
        counter: null,
        indexLabel: null,
        prev: null,
        next: null,
        current: 0,
        lastFocused: null,
        keyHandler: null,
        ready: false
    };

    function lightboxRender() {
        const post = posts[lightboxState.current];
        if (!post) return;

        lightboxState.media.innerHTML = '';
        const poster = post.querySelector('.poster');
        if (poster) lightboxState.media.appendChild(poster.cloneNode(true));

        if (lightboxState.title) lightboxState.title.textContent = post.dataset.title || '';
        if (lightboxState.summary) lightboxState.summary.textContent = post.dataset.summary || '';
        if (lightboxState.indexLabel) lightboxState.indexLabel.textContent = `POST ${pad2(lightboxState.current + 1)}`;
        if (lightboxState.counter) {
            lightboxState.counter.textContent = `${pad2(lightboxState.current + 1)} / ${pad2(postCount)}`;
        }

        if (lightboxState.details) {
            lightboxState.details.innerHTML = '';
            (post.dataset.details || '').split('|').map((line) => line.trim()).filter(Boolean).forEach((line) => {
                const item = document.createElement('li');
                item.textContent = line;
                lightboxState.details.appendChild(item);
            });
        }

        if (lightboxState.tags) {
            lightboxState.tags.innerHTML = '';
            (post.dataset.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean).forEach((tag) => {
                const chip = document.createElement('span');
                chip.textContent = tag;
                lightboxState.tags.appendChild(chip);
            });
        }

        lightboxState.modal.removeAttribute('aria-label');
        lightboxState.modal.setAttribute('aria-labelledby', 'lightbox-title');
    }

    function lightboxOpen(index) {
        if (!lightboxState.ready || index < 0 || index >= postCount) return;
        lightboxState.current = index;
        lightboxState.lastFocused = document.activeElement;
        lightboxRender();
        lightboxState.modal.hidden = false;
        lightboxState.modal.classList.remove('is-image');
        lockScroll(true);
        lightboxState.keyHandler = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                lightboxClose();
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                lightboxState.current = (lightboxState.current + 1) % postCount;
                lightboxRender();
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                lightboxState.current = (lightboxState.current - 1 + postCount) % postCount;
                lightboxRender();
            } else if (event.key === 'Tab') {
                lightboxTrapFocus(event, lightboxState.modal);
            }
        };
        document.addEventListener('keydown', lightboxState.keyHandler);
        const closeButton = $('.modal-close', lightboxState.modal);
        if (closeButton) closeButton.focus({ preventScroll: true });
    }

    function lightboxClose() {
        const modal = lightboxState.modal;
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        modal.classList.remove('is-image');
        lightboxState.media.innerHTML = '';
        lockScroll(false);
        if (lightboxState.keyHandler) {
            document.removeEventListener('keydown', lightboxState.keyHandler);
            lightboxState.keyHandler = null;
        }
        const target = lightboxState.lastFocused;
        if (target && typeof target.focus === 'function' && document.contains(target)) {
            target.focus({ preventScroll: true });
        }
    }

    function lightboxOpenImage(src, alt) {
        if (!lightboxState.ready || !src || !lightboxState.media) return;
        lightboxState.lastFocused = document.activeElement;
        lightboxState.media.innerHTML = '';
        const image = document.createElement('img');
        image.src = src;
        image.alt = alt || 'Certificate document';
        lightboxState.media.appendChild(image);
        lightboxState.modal.hidden = false;
        lightboxState.modal.classList.add('is-image');
        lightboxState.modal.removeAttribute('aria-labelledby');
        lightboxState.modal.setAttribute('aria-label', alt || 'Document');
        lockScroll(true);
        lightboxState.keyHandler = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                lightboxClose();
            } else if (event.key === 'Tab') {
                lightboxTrapFocus(event, lightboxState.modal);
            }
        };
        document.addEventListener('keydown', lightboxState.keyHandler);
        const closeButton = $('.modal-close', lightboxState.modal);
        if (closeButton) closeButton.focus({ preventScroll: true });
    }

    function lightboxTrapFocus(event, container) {
        const focusable = $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', container)
            .filter((element) => element.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    function initLightbox() {
        const modal = $('#lightbox');
        if (!modal) return;

        lightboxState.modal = modal;
        lightboxState.media = $('#lightbox-media');
        lightboxState.title = $('#lightbox-title');
        lightboxState.summary = $('#lightbox-summary');
        lightboxState.details = $('#lightbox-details');
        lightboxState.tags = $('#lightbox-tags');
        lightboxState.counter = $('#lightbox-counter');
        lightboxState.indexLabel = $('#lightbox-index');
        lightboxState.prev = $('#lightbox-prev');
        lightboxState.next = $('#lightbox-next');

        $$('[data-modal-close]', modal).forEach((element) => {
            element.addEventListener('click', lightboxClose);
        });

        if (lightboxState.prev) {
            lightboxState.prev.addEventListener('click', () => {
                lightboxState.current = (lightboxState.current - 1 + postCount) % postCount;
                lightboxRender();
            });
        }
        if (lightboxState.next) {
            lightboxState.next.addEventListener('click', () => {
                lightboxState.current = (lightboxState.current + 1) % postCount;
                lightboxRender();
            });
        }

        $$('.certificate').forEach((certificate) => {
            certificate.addEventListener('click', () => {
                lightboxOpenImage(certificate.dataset.img, certificate.dataset.alt);
            });
        });

        lightboxState.ready = true;
    }

    /* =========================================================
       CV TABS
    ========================================================= */

    function initCvTabs() {
        const tabs = $$('.cv-tab');
        const panels = $$('.tab-panel');
        if (!tabs.length || !panels.length) return;

        function activate(tab) {
            tabs.forEach((item) => {
                const selected = item === tab;
                item.setAttribute('aria-selected', selected ? 'true' : 'false');
                item.tabIndex = selected ? 0 : -1;
            });
            const target = tab.getAttribute('aria-controls');
            panels.forEach((panel) => {
                panel.hidden = panel.id !== target;
            });
        }

        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => activate(tab));
            tab.addEventListener('keydown', (event) => {
                let next = null;
                if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                    next = tabs[(index + 1) % tabs.length];
                } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                    next = tabs[(index - 1 + tabs.length) % tabs.length];
                } else if (event.key === 'Home') {
                    next = tabs[0];
                } else if (event.key === 'End') {
                    next = tabs[tabs.length - 1];
                }
                if (next) {
                    event.preventDefault();
                    next.focus();
                    activate(next);
                }
            });
        });
    }

    /* =========================================================
       SELECTED WORK
    ========================================================= */

    function initSelected() {
        const posterWrap = $('#selected-poster');
        const title = $('#selected-title');
        const summary = $('#selected-summary');
        const details = $('#selected-details');
        const tags = $('#selected-tags');
        const indexLabel = $('#selected-index');
        const prev = $('#selected-prev');
        const next = $('#selected-next');
        if (!posterWrap || !posts.length) return;

        // Featured projects: Club Africain, Hand Drawing Studio, Personal Portfolio.
        const order = [1, 6, 4];
        let current = 0;
        let timer = 0;

        function render(immediate = false) {
            const source = posts[order[current]];
            if (!source) return;
            window.clearTimeout(timer);
            const apply = () => {
                posterWrap.innerHTML = '';
                const poster = source.querySelector('.poster');
                if (poster) posterWrap.appendChild(poster.cloneNode(true));
                if (title) title.textContent = source.dataset.title || '';
                if (summary) summary.textContent = source.dataset.summary || '';
                if (indexLabel) indexLabel.textContent = pad2(current + 1);

                if (details) {
                    details.innerHTML = '';
                    (source.dataset.details || '').split('|').map((line) => line.trim()).filter(Boolean).forEach((line) => {
                        const item = document.createElement('li');
                        item.textContent = line;
                        details.appendChild(item);
                    });
                }

                if (tags) {
                    tags.innerHTML = '';
                    (source.dataset.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean).forEach((tag) => {
                        const chip = document.createElement('span');
                        chip.textContent = tag;
                        tags.appendChild(chip);
                    });
                }
                posterWrap.classList.remove('is-swapping');
            };

            if (immediate || reduced()) {
                apply();
                return;
            }
            posterWrap.classList.add('is-swapping');
            timer = window.setTimeout(apply, 150);
        }

        if (prev) prev.addEventListener('click', () => {
            current = (current - 1 + order.length) % order.length;
            render();
        });
        if (next) next.addEventListener('click', () => {
            current = (current + 1) % order.length;
            render();
        });

        render(true);
    }

    /* =========================================================
       COMMAND PALETTE
    ========================================================= */

    function initSearch() {
        const command = $('#command');
        const input = $('#command-input');
        const results = $('#command-results');
        const openButton = $('#search-btn');
        if (!command || !input || !results) return;

        const sections = [
            { title: 'Designer Card', href: '#card', meta: 'Section' },
            { title: 'Work — Walk-through', href: '#work', meta: 'Section' },
            { title: 'Posts & Media', href: '#posts', meta: 'Section' },
            { title: 'Curriculum Vitae', href: '#cv', meta: 'Section' },
            { title: 'Selected Work', href: '#selected', meta: 'Section' },
            { title: 'Contact', href: '#outro', meta: 'Section' }
        ];

        function render(query = '') {
            const q = query.trim().toLowerCase();
            results.innerHTML = '';

            const sectionMatches = sections.filter((section) => !q || section.title.toLowerCase().includes(q));
            const projectMatches = posts.map((post, index) => ({
                index,
                title: post.dataset.title || '',
                summary: post.dataset.summary || '',
                tags: post.dataset.tags || ''
            })).filter((project) => !q || `${project.title} ${project.summary} ${project.tags}`.toLowerCase().includes(q));

            if (!sectionMatches.length && !projectMatches.length) {
                const empty = document.createElement('div');
                empty.className = 'command-empty';
                empty.textContent = 'No matches. Try “projects”, “CV” or “contact”.';
                results.appendChild(empty);
                return;
            }

            if (sectionMatches.length) {
                const group = document.createElement('div');
                group.className = 'command-group';
                group.textContent = 'Sections';
                results.appendChild(group);
                sectionMatches.forEach((section, sectionIndex) => {
                    const item = document.createElement('button');
                    item.type = 'button';
                    item.className = 'command-item';
                    item.dataset.href = section.href;
                    item.innerHTML = `<span class="item-index">${pad2(sectionIndex + 1)}</span><span class="item-title"></span><span class="item-meta"></span>`;
                    $('.item-title', item).textContent = section.title;
                    $('.item-meta', item).textContent = section.meta;
                    results.appendChild(item);
                });
            }

            if (projectMatches.length) {
                const group = document.createElement('div');
                group.className = 'command-group';
                group.textContent = 'Projects';
                results.appendChild(group);
                projectMatches.forEach((project) => {
                    const item = document.createElement('button');
                    item.type = 'button';
                    item.className = 'command-item';
                    item.dataset.index = String(project.index);
                    item.innerHTML = `<span class="item-index">${pad2(project.index + 1)}</span><span class="item-title"></span><span class="item-meta">Open</span>`;
                    $('.item-title', item).textContent = project.title;
                    results.appendChild(item);
                });
            }
        }

        function open() {
            command.hidden = false;
            lockScroll(true);
            input.value = '';
            render('');
            window.setTimeout(() => input.focus(), 30);
        }

        function close() {
            if (command.hidden) return;
            command.hidden = true;
            lockScroll(false);
            if (openButton) openButton.focus({ preventScroll: true });
        }

        input.addEventListener('input', () => render(input.value));

        input.addEventListener('keydown', (event) => {
            const items = $$('.command-item', results);
            const currentActive = $('.command-item.is-active', results);

            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                if (!items.length) return;
                event.preventDefault();
                let index = currentActive ? items.indexOf(currentActive) : -1;
                index = event.key === 'ArrowDown'
                    ? Math.min(items.length - 1, index + 1)
                    : Math.max(0, index - 1);
                items.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === index));
                items[index].scrollIntoView({ block: 'nearest' });
            } else if (event.key === 'Enter') {
                const target = currentActive || items[0];
                if (target) {
                    event.preventDefault();
                    target.click();
                }
            } else if (event.key === 'Escape') {
                event.preventDefault();
                close();
            }
        });

        results.addEventListener('click', (event) => {
            const item = event.target.closest('.command-item');
            if (!item) return;
            if (item.dataset.href) {
                close();
                window.location.hash = item.dataset.href;
            } else if (item.dataset.index) {
                close();
                lightboxOpen(Number(item.dataset.index));
            }
        });

        command.addEventListener('click', (event) => {
            if (event.target.closest('[data-command-close]')) close();
        });

        if (openButton) openButton.addEventListener('click', open);

        document.addEventListener('keydown', (event) => {
            const tag = document.activeElement ? document.activeElement.tagName : '';
            const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
            const modalOpen = $('#lightbox') && !$('#lightbox').hidden;
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                if (modalOpen) return;
                if (command.hidden) open(); else close();
                return;
            }
            if (event.key === '/' && !typing && command.hidden && !modalOpen) {
                event.preventDefault();
                open();
            }
        });
    }

    /* =========================================================
       MOBILE NAVIGATION
    ========================================================= */

    function initMobileNav() {
        const button = $('#menu-btn');
        const panel = $('#mobile-nav');
        if (!button || !panel) return;

        function setOpen(open) {
            if (panel.classList.contains('is-open') === open) return;
            panel.classList.toggle('is-open', open);
            panel.setAttribute('aria-hidden', open ? 'false' : 'true');
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
            button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            lockScroll(open);
        }

        button.addEventListener('click', () => {
            setOpen(!panel.classList.contains('is-open'));
        });

        $$('a', panel).forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('click', (event) => {
            if (!panel.classList.contains('is-open')) return;
            if (panel.contains(event.target) || button.contains(event.target)) return;
            setOpen(false);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && panel.classList.contains('is-open')) {
                setOpen(false);
                button.focus({ preventScroll: true });
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 920 && panel.classList.contains('is-open')) setOpen(false);
        });
    }

    /* =========================================================
       BACK TO TOP
    ========================================================= */

    function initBackToTop() {
        const button = $('#back-to-top');
        if (!button) return;
        button.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: smoothBehavior() });
        });
    }

    /* =========================================================
       BOOT
    ========================================================= */

    let scrollLocks = 0;

    function lockScroll(locked) {
        scrollLocks = Math.max(0, scrollLocks + (locked ? 1 : -1));
        document.body.classList.toggle('is-locked', scrollLocks > 0);
    }

    function boot() {
        initTheme();
        initLoader();
        initScrollChrome();
        initActiveNav();
        initReveal();
        initSpotlight();
        initHeroParallax();
        initCardTilt();
        initCorridor();
        initLightbox();
        initPosts();
        initCvTabs();
        initSelected();
        initSearch();
        initMobileNav();
        initBackToTop();
        window.__portfolioBooted = true;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
        boot();
    }
})();
