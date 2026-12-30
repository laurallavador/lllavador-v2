/* Focus on scroll. Each piece sharpens the first time you reach it, and stays sharp from then on.
   Without JavaScript, or with "reduce motion" on, nothing here runs and every page stays a plain, fully visible page. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const root = document.documentElement, small = matchMedia('(max-width: 820px)');
  root.classList.add('motion');
  let vh = innerHeight, head = 84;
  const jobs = [];                                   // each: { read(), write() }
  const put = (el, k, v) => { const c = el._m || (el._m = {}); if (c[k] !== v) { c[k] = v; el.style.setProperty(k, v); } };
  const glide = (o, k, to) => { const was = o[k] ?? to; const now = Math.abs(to - was) < .002 ? to : was + (to - was) * .2; o[k] = now; if (now !== to) moving = true; return now; };
  const keep = (o, k, v) => o['max' + k] = Math.max(o['max' + k] || 0, v);      // once in focus, always in focus
  let moving = false;

  /* 0 while something is still at the bottom edge, 1 from the moment it gets near the middle */
  const focus = b => 1 - ease(0, vh * .4, b.top + b.height * .2 - vh * .74);

  /* ---- Decks: each card waits for a while, then the next one slides over it ---- */
  const decks = $$('.card-stack, .kimera-gallery').map(box => ({ box, cards: [...box.children] }));
  // A card taller than the window keeps rising until its last lines have been read, and only then waits for the next one.
  const even = () => { const box = $('.card-stack'); if (!box) return; const cs = [...box.children]; cs.forEach(c => c.style.removeProperty('--even')); if (small.matches) { const h = Math.max(...cs.map(c => c.offsetHeight)); cs.forEach(c => c.style.setProperty('--even', h + 'px')); } };
  const fit = () => decks.forEach(d => d.cards.forEach(c => { const h = c.offsetHeight; const tall = h > vh - head - 14; c._st = Math.round(tall ? vh * .74 - h : head); put(c, '--st', c._st + 'px'); put(c, '--hold', Math.round(vh * (tall ? .36 : .5)) + 'px'); put(c, 'transform-origin', `50% ${Math.max(0, head - c._st)}px`); }));
  const natural = c => { const d = decks.find(d => d.cards.includes(c)); let y = d.box.getBoundingClientRect().top + scrollY; for (const k of d.cards) { if (k === c) break; y += k.offsetHeight + (parseFloat(getComputedStyle(k).marginBottom) || 0); } return y - head; };
  decks.forEach(d => {
    d.box.classList.add('deck');
    d.cards.forEach((c, i) => {
      const next = d.cards[i + 1]; if (!next) return;
      let p = 0;
      jobs.push({ read() { const h = c.offsetHeight; p = clamp((c.offsetTop + h - next.offsetTop) / Math.min(h, c._st + h - head)); }, write() {
        const g = ease(0, 1, p); put(c, 'scale', (1 - g * .05).toFixed(4)); put(c, 'translate', `0 ${(-g * 12).toFixed(1)}px`);
      } });
    });
    // A covered card comes back when a link inside it gets keyboard focus, or a menu points to it.
    d.box.addEventListener('focusin', e => { const c = d.cards.find(c => c.contains(e.target)), n = c && c.nextElementSibling; if (n && e.target.matches(':focus-visible') && n.getBoundingClientRect().top < e.target.getBoundingClientRect().bottom) scrollTo({ top: natural(c) }); });
  });
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="#"]'), t = a && document.getElementById(a.getAttribute('href').slice(1));
    if (t && decks.some(d => d.cards.includes(t))) { e.preventDefault(); history.pushState(null, '', a.getAttribute('href')); scrollTo({ top: natural(t) }); t.querySelector('a')?.focus({ preventScroll: true }); }
  });

  /* ---- Home cards: the screens inside slide into place and sharpen ---- */
  $$('.card').forEach(card => {
    const art = $('.card-art', card), bits = [...art.children].filter(e => !e.matches('.peek,.soon-mascot,.soon-say')), roll = $('.roll img', card), s = {};
    let b, f = 1;
    jobs.push({ read() { b = art.getBoundingClientRect(); }, write() {
      if (b.top > vh * 1.2) return;
      f = glide(s, 'f', keep(s, 'f', ease(vh * 1.02, vh * .5, b.top)));
      bits.forEach((e, i) => { const g = clamp(f * 1.35 - i * .18); put(e, 'translate', `0 ${((1 - g) * (70 + i * 50)).toFixed(1)}px`); put(e, 'scale', (.9 + g * .1).toFixed(4)); put(e, 'filter', g < .98 ? `blur(${((1 - g) * 9).toFixed(1)}px)` : 'none'); });
      if (roll) { const go = glide(s, 'r', clamp((vh * .55 - b.top) / (vh * .9))); put(roll, 'translate', `0 ${(-go * Math.max(0, roll.offsetHeight - roll.parentElement.clientHeight)).toFixed(1)}px`); }
    } });
  });

  /* ---- Reels: phone screens become a filmstrip that you scroll through, one in focus at a time ---- */
  $$('.case-phone-grid').forEach(grid => {
    const figs = [...grid.children]; if (figs.length < 3) return;
    const track = document.createElement('div'), stage = document.createElement('div'), bar = document.createElement('div');
    track.className = 'reel-track'; stage.className = 'reel-stage'; bar.className = 'reel-bar'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = figs.map(() => '<i></i>').join('');
    grid.before(track); track.append(stage); stage.append(grid, bar); grid.classList.add('reel');
    track.style.setProperty('--n', figs.length);
    const s = {}, last = figs.length - 1, marks = [...bar.children];
    let b, w = 1, pos = 0, near = false;
    const span = () => track.offsetHeight - stage.offsetHeight;
    const go = i => scrollTo({ top: track.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top) + span() * clamp(i, 0, last) / last });
    jobs.push({ read() { b = track.getBoundingClientRect(); near = b.top < vh * 1.3 && b.bottom > -vh * .3; if (near) w = figs[0].offsetWidth; }, write() {
      if (!near) return;
      const raw = clamp((head - b.top) / span()) * last, k = Math.floor(raw);
      pos = glide(s, 'p', k + ease(.22, .78, raw - k));
      const seen = keep(s, 'p', pos), step = w * (small.matches ? .92 : 1.06);
      figs.forEach((f, i) => {
        const d = i - pos, a = Math.abs(d), n = Math.min(a, 2.4);
        f.style.transform = `translate(-50%,-50%) translateX(${(d * step * (1 - n * .07)).toFixed(1)}px) perspective(1100px) rotateY(${(-clamp(d, -1.4, 1.4) * 20).toFixed(2)}deg) scale(${(1 - n * .15).toFixed(4)})`;
        put(f, 'filter', i - seen > .04 ? `blur(${(Math.min(i - seen, 2) * 3.4).toFixed(1)}px)` : 'none'); put(f, 'opacity', (1 - clamp(i - seen, 0, 3) * .24).toFixed(3)); put(f, 'z-index', String(50 - Math.round(a * 4)));
        put(f, '--cap', (1 - clamp(a * 2.4)).toFixed(3)); put(marks[i], '--on', (1 - clamp(a)).toFixed(3));
      });
    } });
    figs.forEach((f, i) => {
      f.addEventListener('click', e => { if (vh > 560 && Math.abs(i - pos) > .5) { e.preventDefault(); e.stopPropagation(); go(i); } }, true);
      f.addEventListener('focusin', e => { if (vh > 560 && e.target.matches(':focus-visible') && Math.abs(i - pos) > .4) go(i); });
    });
    let tx = null, ty;
    stage.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (vh > 560 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(Math.round(pos) - Math.sign(dx)); }, { passive: true });
  });

  /* ---- Tour: a full page scrolls inside its window while the notes take turns ---- */
  $$('.tour-track').forEach(track => {
    const stage = $('.tour-stage', track), win = $('.tour-window', track), img = $('img', win), notes = $$('.tour-notes li', track), s = {};
    const stops = [0, .33, .58, .9];                // where each note looks, as a share of the page height
    win.removeAttribute('tabindex'); track.style.setProperty('--n', notes.length);
    let b, H, h, near;
    jobs.push({ read() { b = track.getBoundingClientRect(); near = b.top < vh * 1.3 && b.bottom > -vh * .3; H = img.offsetHeight; h = win.clientHeight; }, write() {
      if (!near) return;
      const last = notes.length - 1, raw = clamp((head - b.top) / (b.height - stage.offsetHeight)) * last, k = Math.min(last - 1, Math.floor(raw)), p = glide(s, 'p', k + ease(.25, .8, raw - k));
      const at = i => clamp(stops[i] * H - (i ? h / 2 : 0), 0, Math.max(0, H - h)), j = Math.min(last - 1, Math.floor(p));
      put(img, 'translate', `0 ${(-(at(j) + (at(j + 1) - at(j)) * (p - j))).toFixed(1)}px`);
      const seen = keep(s, 'p', p); notes.forEach((n, i) => { put(n, '--f', (1 - clamp(Math.abs(i - p) * 1.5)).toFixed(3)); put(n, '--seen', (1 - clamp((i - seen) * 1.5)).toFixed(3)); });
    } });
  });

  /* ---- Big screens lie back and stand up as they arrive ---- */
  $$('.case-cover img, .showcase-stage, .tour-window, .case-video video').forEach(el => {
    el.classList.add('fx-tilt'); const s = {}; let b, host = el.closest('.showcase-panel, .case-cover, .case-video, .tour-screen');
    jobs.push({ read() { b = host.getBoundingClientRect(); }, write() {
      if (!b.height || b.top > vh * 1.2) return;
      const t = 1 - glide(s, 't', keep(s, 't', ease(vh * .98, vh * .38, b.top)));
      put(el, 'transform', t > .003 ? `perspective(1500px) rotateX(${(t * 20).toFixed(2)}deg) scale(${(1 - t * .1).toFixed(4)})` : 'none');
      const blur = t * 5 - 1; put(el, 'filter', blur > .1 ? `blur(${blur.toFixed(1)}px)` : 'none');
    } });
  });

  /* ---- Screens and cards in rows: they come into focus one after another ---- */
  const rowed = (sel, kind) => {
    const by = new Map();
    $$(sel).forEach(el => { if (el.closest('.reel') || el.closest('[data-case-showcase]') || el.closest('.case-video')) return; const p = el.parentElement; by.set(p, [...(by.get(p) || []), el]); });
    by.forEach((els, box) => {
      const set = els.map(el => ({ el, t: kind === 'shot' ? [...el.children].find(c => !c.matches('figcaption')) || el : el, s: {} }));
      set.forEach(o => o.t.classList.add(kind === 'shot' ? 'fx-shot' : 'fx-card'));
      jobs.push({ read() { const bb = box.getBoundingClientRect(); this.near = bb.height && bb.top < vh * 1.15 && bb.bottom > -vh * 2; if (this.near) set.forEach(o => { o.b = o.el.getBoundingClientRect(); }); }, write() {
        if (!this.near) return;
        set.forEach(o => {
          if (!o.b.height) return;
          const row = set.filter(q => q.b.height && Math.min(q.b.bottom, o.b.bottom) - Math.max(q.b.top, o.b.top) > Math.min(q.b.height, o.b.height) * .5).sort((p, q) => p.b.left - q.b.left);
          let f = focus(o.b);
          if (row.length > 1) {
            const c = Math.min(...row.map(q => q.b.top)), h = Math.max(...row.map(q => q.b.bottom)) - c;
            const pos = clamp((vh * .85 - c - h / 2) / (vh * .33)) * (row.length - 1);
            f = Math.min(f, 1 - clamp(Math.max(0, row.indexOf(o) - pos)) * (kind === 'shot' ? .75 : .55));
          }
          f = glide(o.s, 'f', keep(o.s, 'f', f)); put(o.t, '--f', f.toFixed(3));
          if (kind === 'shot') put(o.t, 'filter', f < .72 ? `blur(${((.72 - f) * (small.matches ? 5 : 8)).toFixed(1)}px)` : 'none');
        });
      } });
    });
  };
  rowed('.case-figure, .kimera-shot', 'shot');
  rowed('.insight-card, .process-grid li, .kimera-surface-list li, .skill, .kimera-metrics div', 'card');

  /* ---- Titles come into focus word by word ---- */
  $$('.section-intro h2, .about-lead h2, .about-lead p, .case-section-head h2, .workflow h3, .case-callout p:not(.kind)').forEach(h => {
    if (h.children.length) return;
    const words = h.textContent.trim().split(/\s+/); h.textContent = '';
    const spans = words.map((t, i) => { const w = document.createElement('span'); w.className = 'w'; w.textContent = t; if (i) h.append(' '); h.append(w); return w; });
    const s = {}; let b;
    jobs.push({ read() { b = h.getBoundingClientRect(); }, write() {
      if (b.top > vh * 1.1 && s.q === 0) return; if (b.bottom < 0 && s.q === 1) return;
      const q = glide(s, 'q', keep(s, 'q', clamp((vh * .96 - b.top) / (vh * .34 + b.height * .5)))), n = spans.length;
      spans.forEach((w, i) => { const g = clamp((q * (n + 3) - i) / 3); put(w, 'opacity', (.2 + .8 * g).toFixed(3)); put(w, 'filter', g < .98 ? `blur(${((1 - g) * 5).toFixed(1)}px)` : 'none'); });
    } });
  });

  /* ---- The case cover steps back as you leave it ---- */
  $$('.case-field').forEach(el => { let b; jobs.push({ read() { b = el.parentElement.getBoundingClientRect(); }, write() { const p = clamp((-b.top - 40) / (el.offsetHeight * .9)); put(el, 'scale', (1 - p * .06).toFixed(4)); } }); });

  /* ---- Menu marks the section you are in ---- */
  const nav = $('.main-nav'), spots = nav ? $$('a[href*="#"]', nav).map(a => [a, a.pathname === location.pathname && document.getElementById(a.hash.slice(1))]).filter(p => p[1]) : [];
  if (spots.length) {
    const pill = document.createElement('i'); pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true'); nav.prepend(pill); nav.classList.add('has-pill');
    let on = null, tops = [];
    jobs.push({ read() { tops = spots.map(([, t]) => t.getBoundingClientRect().top); }, write() {
      let now = null; tops.forEach((t, i) => { if (t < vh * .45) now = spots[i][0]; });
      if (now === on) return; on = now;
      spots.forEach(([a]) => a === on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
      pill.style.opacity = on ? 1 : 0; if (on) pill.style.cssText += `;width:${on.offsetWidth}px;height:${on.offsetHeight}px;transform:translate(${on.offsetLeft}px,${on.offsetTop}px)`;
    } });
  }

  /* ---- One loop for everything, asleep when nothing moves ---- */
  let queued = false;
  const tick = () => { queued = false; moving = false; jobs.forEach(j => j.read()); jobs.forEach(j => j.write()); if (moving) wake(); };
  const wake = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  const size = () => { vh = innerHeight; head = ($('.site-header')?.offsetHeight || 76) + 4; root.style.setProperty('--head', head + 'px'); even(); fit(); wake(); };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', size);
  new ResizeObserver(size).observe(document.body); addEventListener('load', () => {
    size(); const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (t && decks.some(d => d.cards.includes(t))) scrollTo({ top: natural(t), behavior: 'instant' });
  }); document.fonts?.ready.then(size);
  size(); tick();
})();
