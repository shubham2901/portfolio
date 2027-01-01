// Side vision fading: click an underlined phrase, other words blur and fade by
// distance, the phrase's underline stretches into the top edge of a card that
// unrolls below its paragraph. Click the phrase again, empty space, or Esc to close.
(function () {
    const page = document.getElementById('page');
    const card = document.getElementById('card');
    const inner = card.querySelector('.gi');
    const line = page.querySelector('.ln');
    if (!page || !card) return;

    // Split paragraph text into word spans so each word can fade on its own.
    page.querySelectorAll('.p').forEach(p => {
        [...p.childNodes].forEach(n => {
            if (n.nodeType !== 3) return;
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(t => {
                if (!t) return;
                if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
                const s = document.createElement('span');
                s.className = 'wd';
                s.textContent = t;
                frag.appendChild(s);
            });
            p.replaceChild(frag, n);
        });
    });

    const faders = [...page.querySelectorAll('.wd, .k, .pol, .name, .role, .lb, .links, .foot')];
    faders.forEach(e => e.classList.add('fx'));
    page.querySelectorAll('.k').forEach(k => k.setAttribute('aria-expanded', 'false'));

    let current = null;
    let busy = false;

    const centre = e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };

    function fadeAround(k) {
        const [kx, ky] = centre(k);
        faders.forEach(e => {
            if (e === k) { e.style.opacity = ''; e.style.filter = ''; e.style.transitionDelay = ''; return; }
            const [ex, ey] = centre(e);
            const dx = ex - kx, dy = (ey - ky) * 1.6;
            const f = Math.min(Math.sqrt(dx * dx + dy * dy) / 420, 1);
            e.style.transitionDelay = (f * .12).toFixed(3) + 's';
            e.style.opacity = (1 - .72 * (.3 + .7 * f)).toFixed(2);
            e.style.filter = 'grayscale(1) blur(' + (.3 + 2 * f).toFixed(2) + 'px)';
        });
    }

    function clearFade() {
        faders.forEach(e => {
            e.style.transitionDelay = (Math.random() * .1).toFixed(2) + 's';
            e.style.opacity = '';
            e.style.filter = '';
        });
    }

    function open(k) {
        const src = document.getElementById(k.dataset.card);
        if (!src) return;
        busy = true;
        current = k;
        page.querySelectorAll('.k').forEach(x => x.setAttribute('aria-expanded', String(x === k)));
        fadeAround(k);

        const sec = k.closest('.sec');
        const label = sec.querySelector('.lb');
        inner.innerHTML = '';
        if (label) {
            const co = document.createElement('div');
            co.className = 'co';
            co.textContent = label.textContent;
            inner.appendChild(co);
        }
        const hd = document.createElement('div');
        hd.className = 'hd';
        hd.textContent = k.textContent;
        inner.appendChild(hd);
        [...src.children].forEach(c => inner.appendChild(c.cloneNode(true)));
        const cl = document.createElement('div');
        cl.className = 'cl';
        cl.textContent = 'Click anywhere to close';
        inner.appendChild(cl);

        const pr = page.getBoundingClientRect();
        const rects = k.getClientRects();
        const kr = rects[rects.length - 1] || k.getBoundingClientRect();
        const para = k.closest('.p').getBoundingClientRect();
        const top = kr.bottom - pr.top + 14;

        card.style.left = (para.left - pr.left) + 'px';
        card.style.width = para.width + 'px';
        card.style.top = top + 'px';

        // Make sure the page is tall enough for the card.
        const need = top + card.offsetHeight + 48 - page.offsetHeight;
        page.style.paddingBottom = need > 0 ? (96 + need) + 'px' : '';

        line.style.transition = 'none';
        line.style.left = (kr.left - pr.left) + 'px';
        line.style.top = (kr.bottom - pr.top - 1.5) + 'px';
        line.style.width = kr.width + 'px';
        line.style.opacity = 1;
        void line.offsetWidth;
        line.style.transition = '';
        line.style.left = (para.left - pr.left) + 'px';
        line.style.top = top + 'px';
        line.style.width = para.width + 'px';

        requestAnimationFrame(() => page.classList.add('open'));
        setTimeout(() => { busy = false; }, 450);
    }

    function close(next) {
        page.classList.remove('open');
        line.style.opacity = 0;
        if (next) { setTimeout(next, 220); return; }
        clearFade();
        page.querySelectorAll('.k').forEach(x => x.setAttribute('aria-expanded', 'false'));
        page.style.paddingBottom = '';
        if (current) current.focus({ preventScroll: true });
        current = null;
    }

    document.addEventListener('click', e => {
        if (busy) return;
        if (e.target.closest('a')) return; // let links in cards work
        const k = e.target.closest('.k');
        if (current) {
            if (k && k !== current) close(() => open(k));
            else close();
            return;
        }
        if (k) open(k);
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && current) { close(); return; }
        const k = e.target.closest && e.target.closest('.k');
        if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); k.click(); }
    });

    let rw = window.innerWidth;
    window.addEventListener('resize', () => {
        if (window.innerWidth !== rw && current) close();
        rw = window.innerWidth;
    });
})();

// Room light art. Only the image for the visitor's time slot is loaded:
// leaf shadow in the morning and evening, a half coffee ring at noon, nothing at night.
(function () {
    const t = document.documentElement.dataset.light;
    const add = (cls, src, parent) => {
        const im = new Image();
        im.className = cls; im.src = src; im.alt = ''; im.decoding = 'async';
        im.setAttribute('aria-hidden', 'true');
        parent.appendChild(im);
    };
    if (t === 'm' || t === 'e') add('leaf', '/light/leaf.webp', document.querySelector('.room'));
    if (t === 'n') add('ring', '/light/ring.webp', document.body);
})();
