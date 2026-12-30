(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Words the scripts add to the page, in the language of the page.
  const T = document.documentElement.lang === 'es'
    ? { screens: 'Pantallas del producto', shot: 'Captura', close: 'Cerrar', prev: 'Captura anterior', next: 'Captura siguiente', of: 'de' }
    : { screens: 'Product screens', shot: 'Screenshot', close: 'Close', prev: 'Previous screenshot', next: 'Next screenshot', of: 'of' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- Characters look at the pointer ---- */
  const faces = $$('.pal').map(svg => ({ svg, pupils: $$('.pupil', svg), on: false }));
  const seen = new IntersectionObserver(list => list.forEach(e => {
    const f = faces.find(f => f.svg === e.target); f.on = e.isIntersecting; e.target.classList.toggle('is-live', e.isIntersecting);
  }));
  faces.forEach(f => seen.observe(f.svg));
  let mx = 0, my = 0, queued = false;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    if (queued || calm.matches) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const jobs = faces.filter(f => f.on).map(f => {
        const b = f.svg.getBoundingClientRect(), a = Math.atan2(my - b.top - b.height / 2, mx - b.left - b.width / 2);
        const turn = parseFloat(f.svg.parentElement.dataset.angle || 0);
        return [f, a - turn];
      });
      jobs.forEach(([f, a]) => f.pupils.forEach(p => { p.style.transform = `translate(${Math.cos(a) * 4.5}px,${Math.sin(a) * 4.5}px)`; }));
    });
  }, { passive: true });

  /* ---- Mobile menu ---- */
  const menu = $('.mobile-menu'), toggle = $('.menu-toggle');
  toggle.addEventListener('click', () => { menu.showModal(); toggle.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
  menu.addEventListener('click', e => { if (e.target.closest('a:not(.m-work),.menu-close')) menu.close(); });
  matchMedia('(min-width: 821px)').addEventListener('change', e => { if (e.matches && menu.open) menu.close(); });

  /* ---- "Work" opens the list of projects, in the header and in the phone menu ---- */
  const list = $('#work-menu'), opener = $('.main-nav a[href$="#work"]'), phone = $('.m-work');
  if (list && opener) {
    const wire = (link, panel, flip) => { link.setAttribute('role', 'button'); link.setAttribute('aria-controls', panel.id); link.setAttribute('aria-expanded', 'false'); link.addEventListener('click', e => { e.preventDefault(); flip(); }); link.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); flip(); } }); };
    const show = on => { list.hidden = !on; opener.setAttribute('aria-expanded', on); };
    wire(opener, list, () => show(list.hidden));
    addEventListener('pointerdown', e => { if (!list.hidden && !list.contains(e.target) && !opener.contains(e.target)) show(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { show(false); opener.focus(); } });
    list.addEventListener('click', e => { if (e.target.closest('a')) show(false); });
    list.addEventListener('focusout', e => { if (e.relatedTarget && !list.contains(e.relatedTarget) && e.relatedTarget !== opener) show(false); });
    matchMedia('(max-width: 820px)').addEventListener('change', () => show(false));

    const nav = phone.parentElement, copy = document.createElement('div');
    copy.className = 'm-list'; copy.id = 'm-list'; copy.hidden = true; copy.append($('ul', list).cloneNode(true)); phone.after(copy);
    const unfold = on => { copy.hidden = !on; nav.classList.toggle('is-open', on); phone.setAttribute('aria-expanded', on); if (on) requestAnimationFrame(() => { nav.scrollTop = 0; }); };
    wire(phone, copy, () => unfold(copy.hidden));
    menu.addEventListener('close', () => unfold(false));
  }

  /* ---- Changing language keeps your place on the page ---- */
  const PLACE = 'laurallavador-place', page = document.documentElement;
  const saved = (() => { try { const v = sessionStorage.getItem(PLACE); sessionStorage.removeItem(PLACE); return v && JSON.parse(v); } catch { return null; } })();
  const blocks = () => $$('main section, main article, footer');
  if (saved) addEventListener('load', () => {
    const el = blocks()[saved.i]; if (!el) return;
    const b = el.getBoundingClientRect(); scrollTo({ top: scrollY + b.top + b.height * saved.part - 100, behavior: 'instant' });
  });
  $$('.lang a').forEach(a => a.addEventListener('click', e => {
    if (a.hasAttribute('aria-current')) { e.preventDefault(); return; }
    if (scrollY < 200) return;
    const all = blocks(); let i = -1;
    all.forEach((el, n) => { if (el.getBoundingClientRect().top <= 100) i = n; });
    if (i < 0) return;
    const b = all[i].getBoundingClientRect();
    try { sessionStorage.setItem(PLACE, JSON.stringify({ i, part: Math.min(1, (100 - b.top) / b.height) })); } catch {}
  }));

  /* ---- Product preview tabs ---- */
  $$('[data-case-showcase]').forEach(box => {
    const bar = $('[data-showcase-options]', box), tabs = $$('button', bar);
    const panels = tabs.map(t => document.getElementById(t.dataset.showcaseTarget));
    const pill = document.createElement('i'); pill.className = 'tab-pill'; bar.prepend(pill);
    bar.hidden = false; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', T.screens);
    let now = -1;
    const place = () => { const t = tabs[now]; pill.style.cssText = `width:${t.offsetWidth}px;height:${t.offsetHeight}px;transform:translate(${t.offsetLeft}px,${t.offsetTop}px)`; };
    const pick = (i, focus) => {
      box.dataset.dir = i >= now ? 'next' : 'prev'; now = i;
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; panels[j].hidden = j !== i; });
      place(); if (focus) tabs[i].focus({ preventScroll: true });
    };
    tabs.forEach((t, i) => {
      t.setAttribute('role', 'tab'); panels[i].setAttribute('role', 'tabpanel'); panels[i].setAttribute('aria-labelledby', t.id);
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        const n = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
        if (n !== undefined) { e.preventDefault(); pick(n, true); }
      });
    });
    box.classList.add('is-ready'); pick(0);
    new ResizeObserver(place).observe(bar); document.fonts?.ready.then(place);
  });

  /* ---- Screenshot viewer, grouped by section ---- */
  const links = $$('.case-image-link');
  if (links.length) {
    const v = document.createElement('dialog');
    v.className = 'viewer'; v.setAttribute('aria-label', T.shot);
    const x = $('.menu-close').innerHTML;
    const arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    v.innerHTML = `<button type="button" class="v-close" aria-label="${T.close}" autofocus>${x}</button><div class="v-stage"><img alt=""></div><div class="v-bar"><p></p><div><button type="button" class="v-prev" aria-label="${T.prev}">${arrow}</button><span aria-live="polite"></span><button type="button" class="v-next" aria-label="${T.next}">${arrow}</button></div></div>`;
    document.body.append(v);
    const pic = $('img', v), cap = $('p', v), count = $('span', v);
    let set = [], at = 0, from = null;
    const show = (i, d = 0) => {
      at = (i + set.length) % set.length;
      const a = set[at], t = $('img', a);
      pic.src = a.getAttribute('href'); pic.alt = t.alt;
      cap.textContent = ($('figcaption', a.closest('figure'))?.textContent || t.alt).trim();
      count.textContent = `${at + 1} ${T.of} ${set.length}`;
      $('.v-bar div', v).hidden = set.length < 2;
      if (d && !calm.matches) pic.animate([{ opacity: .2, transform: `translateX(${d * 60}px) rotate(${d * 2}deg)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1)' });
    };
    links.forEach(a => a.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); from = a;
      const group = a.closest('.kimera-store, .case-showcase, .case-section') || document;
      set = $$('.case-image-link', group); show(set.indexOf(a)); v.showModal();
    }));
    $('.v-prev', v).addEventListener('click', () => show(at - 1, -1));
    $('.v-next', v).addEventListener('click', () => show(at + 1, 1));
    v.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const d = e.key === 'ArrowLeft' ? -1 : 1; show(at + d, d); } });
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('.v-close') || e.target.classList.contains('v-stage')) v.close(); });
    v.addEventListener('close', () => { from?.focus({ preventScroll: true }); pic.removeAttribute('src'); });
    let tx = null;
    pic.addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    pic.addEventListener('touchend', e => { if (tx === null || (visualViewport?.scale || 1) > 1) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(at - Math.sign(d), -Math.sign(d)); tx = null; }, { passive: true });
  }

  /* ---- Things that play once, when they come into view ---- */
  const once = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); once.unobserve(e.target); } }), { threshold: .35 });
  $$('.crowd, .lift, .toolkit-grid').forEach(el => once.observe(el));

  /* ---- Coming soon: a tiny trailer. It plays a few turns while it is on screen. Nothing in it can be pressed ---- */
  $$('[data-soon]').forEach(card => {
    const mascot = $('.soon-mascot', card), faces = $$('img', mascot), screens = $$('.s2 img', card), say = $('.soon-say', card), says = say.dataset.says.split('¦');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, show = (set, n) => set.forEach((e, k) => e.classList.toggle('is-on', k === n % set.length));
    let n = 0, left = 9, timer;
    const step = () => { n++; show(faces, n); show(screens, n); say.firstElementChild.textContent = says[n % says.length]; if (!calm) [mascot, say].forEach(e => { e.classList.remove('is-hop'); void e.offsetWidth; e.classList.add('is-hop'); }); };
    if (!calm) new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(() => { if (left-- > 0) { step(); } else clearInterval(timer); }, 2400); }, { threshold: .45 }).observe($('.card-art', card));
  });
})();
