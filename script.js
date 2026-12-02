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
    document.addEventListener('DOMContentLoaded', () => {
        const menu = document.querySelector('.nav-menu');
        if (!menu) { return; }
        const current = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-toggle';
        const sync = () => {
            const next = current() === 'dark' ? 'light' : 'dark';
            btn.textContent = next === 'dark' ? 'Dark' : 'Light';
            btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
        };
        btn.addEventListener('click', () => {
            const next = current() === 'dark' ? 'light' : 'dark';
            root.dataset.theme = next;
            try { localStorage.setItem('theme', next); } catch (e) {}
            sync();
        });
        sync();
        const li = document.createElement('li');
        li.appendChild(btn);
        menu.appendChild(li);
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
