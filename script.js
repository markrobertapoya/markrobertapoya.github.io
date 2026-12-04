const $ = (selector, scope = document) => scope.querySelector(selector);

function initContactForm() {
    const form = $('#contact-form');
    if (!form) {
        return;
    }

    const submitButton = $('button[type="submit"]', form);
    const status = $('#form-status');

    const setError = (fieldId, message) => {
        const error = $(`#${fieldId}-error`);
        const input = $(`#${fieldId}`);
        if (error) {
            error.textContent = message;
        }
        if (input) {
            input.setAttribute('aria-invalid', 'true');
        }
    };

    const clearError = (fieldId) => {
        const error = $(`#${fieldId}-error`);
        const input = $(`#${fieldId}`);
        if (error) {
            error.textContent = '';
        }
        if (input) {
            input.removeAttribute('aria-invalid');
        }
    };

    ['name', 'email', 'subject', 'message'].forEach((fieldId) => {
        const input = $(`#${fieldId}`);
        if (input) {
            input.addEventListener('input', () => clearError(fieldId));
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const nameVal = ($('#name')?.value || '').trim();
        const email = ($('#email')?.value || '').trim();
        const subject = ($('#subject')?.value || '').trim();
        const message = ($('#message')?.value || '').trim();

        if (status) {
            status.textContent = '';
            status.className = 'form-status';
        }

        clearError('name');
        clearError('email');
        clearError('subject');
        clearError('message');

        let hasError = false;

        if (!nameVal) {
            setError('name', 'Please enter your name.');
            hasError = true;
        }

        if (!email) {
            setError('email', 'Please enter your email address.');
            hasError = true;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('email', 'Please enter a valid email address.');
            hasError = true;
        }

        if (message.length < 10) {
            setError('message', 'Message must be at least 10 characters long.');
            hasError = true;
        }

        if (subject && subject.length < 3) {
            setError('subject', 'Subject must be at least 3 characters long.');
            hasError = true;
        }

        if (hasError) {
            const firstInvalid = form.querySelector('[aria-invalid="true"]');
            if (firstInvalid && typeof firstInvalid.focus === 'function') {
                firstInvalid.focus();
            }
            return;
        }

        const originalLabel = submitButton ? submitButton.textContent : 'Send Message';
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Sending...';
        }

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: {
                    Accept: 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Request failed');
            }

            form.reset();
            if (status) {
                status.textContent = 'Thanks for your message. I will get back to you soon.';
                status.className = 'form-status success';
            }
        } catch (error) {
            if (status) {
                status.textContent = 'There was a problem sending your message. Please try again or email me directly.';
                status.className = 'form-status error';
            }
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalLabel;
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', initContactForm);

(function () {
    const root = document.documentElement;
    try {
        const saved = localStorage.getItem('theme');
        if (saved) { root.dataset.theme = saved; }
    } catch (e) {}
    const svg = (inner) => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
    const MOON = svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>');
    const SUN = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>');
    document.addEventListener('DOMContentLoaded', () => {
        const nav = document.querySelector('.navbar');
        const shell = document.querySelector('.nav-shell');
        const menu = document.querySelector('.nav-menu');
        if (!nav || !shell || !menu) { return; }
        const current = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

        const theme = document.createElement('button');
        theme.type = 'button';
        theme.className = 'icon-btn';
        const sync = () => {
            const dark = current() === 'dark';
            theme.innerHTML = dark ? SUN : MOON;
            theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
        };
        theme.addEventListener('click', () => {
            const next = current() === 'dark' ? 'light' : 'dark';
            root.dataset.theme = next;
            try { localStorage.setItem('theme', next); } catch (e) {}
            sync();
        });
        sync();

        const burger = document.createElement('button');
        burger.type = 'button';
        burger.className = 'icon-btn burger';
        burger.setAttribute('aria-label', 'Toggle navigation');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-controls', 'nav-menu');
        burger.innerHTML = '<span></span><span></span><span></span>';
        const setOpen = (open) => {
            nav.classList.toggle('open', open);
            burger.setAttribute('aria-expanded', String(open));
        };
        burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
        menu.addEventListener('click', (e) => { if (e.target.closest('a')) { setOpen(false); } });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(false); } });
        addEventListener('resize', () => { if (innerWidth > 760) { setOpen(false); } });

        const actions = document.createElement('div');
        actions.className = 'nav-actions';
        actions.append(theme, burger);
        shell.appendChild(actions);
    });
})();

document.addEventListener('DOMContentLoaded', () => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nav = document.querySelector('.navbar');
    const frame = document.querySelector('.photo-frame');
    const bar = document.createElement('div');
    bar.className = 'progress';
    document.body.prepend(bar);

    let queued = false;
    const update = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - innerHeight;
        if (nav) { nav.classList.toggle('is-scrolled', y > 12); }
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
        if (frame && !reduce) { frame.style.setProperty('--py', Math.min(y * 0.08, 40) + 'px'); }
        queued = false;
    };
    addEventListener('scroll', () => {
        if (!queued) { queued = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();

    const targets = document.querySelectorAll('.sec .head, .pcard, .exp, .sec .tag-row, .cta2, .page-hero .container > *, .card, .project-card, .faq-item, .process-step, .contact-form');
    const seen = new Map();
    targets.forEach((el) => {
        const n = seen.get(el.parentElement) || 0;
        seen.set(el.parentElement, n + 1);
        el.style.setProperty('--d', (n % 4) * 0.09 + 's');
        if (!el.classList.contains('head')) { el.classList.add('rv'); }
    });
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach((el) => { reduce ? el.classList.add('in') : io.observe(el); });
});
