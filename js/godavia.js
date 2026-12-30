/* GoDavia case: the real prototype runs in the phone, and the page takes it from screen to screen while you scroll.
   Without JavaScript the phone shows a picture of the first screen and every text is still there. */
(() => {
  const APP = new URL('../asset/godavia/app/index.html', document.currentScript.src).href;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const tour = $('.gv-tour'), root = document.documentElement, small = matchMedia('(max-width: 820px)');

  if (tour) {
    const phone = $('.gv-phone', tour), screen = $('.gv-screen', tour), steps = $$('.gv-step', tour), stage = $('.gv-stage', tour);
    const openApp = $('.gv-open', tour), closeApp = $('.gv-close', tour);
    let frame, ready = false, waiting, current = -1, lastFocus;
    const send = data => { if (ready) frame.contentWindow.postMessage(data, '*'); else waiting = data; };
    const go = (scene, mood) => send(mood ? { godavia: scene, mood } : { godavia: scene });
    const load = () => {
      if (frame) return;
      frame = document.createElement('iframe'); frame.title = phone.dataset.title; frame.src = APP; if (small.matches) frame.tabIndex = -1; screen.append(frame);
    };
    const paint = color => { tour.dataset.color = color; };
    addEventListener('message', e => {
      const m = e.data && e.data.godavia; if (!frame || e.source !== frame.contentWindow || !m) return;
      if (m.type === 'color') paint(m.color);
      else if (m.type === 'wheel') scrollBy({ top: m.by, behavior: 'instant' });
      else if (m.type === 'unfocus') { frame.blur(); focus(); if (lastFocus && lastFocus.isConnected && lastFocus !== frame) lastFocus.focus({ preventScroll: true }); }
      else if (m.type === 'touched') phone.classList.add('is-touched');
      else if (m.type === 'ready') { ready = true; phone.classList.add('is-ready'); if (waiting) { send(waiting); waiting = null; } }
    });
    document.addEventListener('focusin', e => { if (e.target !== frame) lastFocus = e.target; });
    document.addEventListener('focusout', () => { lastFocus = null; });

    const size = () => {
      if (root.classList.contains('gv-full')) return;
      const box = stage.getBoundingClientRect();
      phone.style.setProperty('--s', Math.min(1, (stage.clientHeight - (small.matches ? 88 : 40)) / 988, (box.width - 16) / 472).toFixed(4));
    };
    addEventListener('resize', size); size();

    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { load(); o.disconnect(); } }, { rootMargin: '900px 0px' }).observe(tour);

    // The step in the reading area decides the screen. On phones that area is under the device.
    const mark = i => {
      if (i === current) return; current = i;
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      const b = $('[aria-pressed=true]', steps[i]) || steps[i]; go(b.dataset.scene || steps[i].dataset.scene, b.dataset.mood || steps[i].dataset.mood);
    };
    let tick = 0;
    const read = () => {
      tick = 0; if (root.classList.contains('gv-full')) return;
      const t = tour.getBoundingClientRect(); if (t.bottom < 0 || t.top > innerHeight) return;
      const y = small.matches ? stage.getBoundingClientRect().bottom + (innerHeight - stage.getBoundingClientRect().bottom) * .45 : innerHeight * .52;
      let best = 0, gap = 1e9; steps.forEach((s, i) => { const b = s.getBoundingClientRect(), d = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0; if (d < gap) { gap = d; best = i; } });
      // Passing quickly through a step does not start its scene.
      clearTimeout(read.t); read.t = setTimeout(mark, current < 0 ? 0 : 160, best);
    };
    addEventListener('scroll', () => { tick ||= requestAnimationFrame(read); }, { passive: true }); read();

    $$('.gv-acts', tour).forEach(g => { g.hidden = false; });
    tour.addEventListener('click', e => {
      const b = e.target.closest('button[data-scene]'); if (!b) return;
      if (b.hasAttribute('aria-pressed')) $$('button', b.parentElement).forEach(o => o.setAttribute('aria-pressed', o === b));
      current = steps.indexOf(b.closest('.gv-step')); load(); go(b.dataset.scene, b.dataset.mood);
    });

    /* On phones the app opens full screen, at its real size */
    let y = 0;
    const full = on => {
      if (on) { load(); y = scrollY; }
      root.classList.toggle('gv-full', on); frame.tabIndex = on || !small.matches ? 0 : -1; send({ godavia: on ? 'full' : 'framed' });
      $$('body > :not(main), main > *').forEach(n => { if (!n.contains(phone)) n.inert = on; }); steps.forEach(n => { n.inert = on; });
      if (on) { history.pushState({ gv: 1 }, ''); closeApp.focus(); } else { scrollTo({ top: y, behavior: 'instant' }); size(); openApp.focus({ preventScroll: true }); }
    };
    openApp.addEventListener('click', () => full(true));
    closeApp.addEventListener('click', () => history.back());
    addEventListener('popstate', () => { if (root.classList.contains('gv-full')) full(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('gv-full')) history.back(); });
  }

  /* The suitcase: stickers you can move, Davi’s faces and the day colours */
  const bag = $('.gv-bag');
  if (bag) {
    let top = 5;
    $$('.gv-sticker', bag).forEach(s => {
      let x = 0, y = 0, from;
      s.addEventListener('pointerdown', e => { from = { x: e.clientX - x, y: e.clientY - y }; s.setPointerCapture(e.pointerId); s.style.zIndex = ++top; s.classList.add('is-held'); });
      s.addEventListener('pointermove', e => {
        if (!from) return;
        const b = bag.getBoundingClientRect(), w = s.offsetWidth / 2;
        x = Math.min(b.width - s.offsetLeft - w, Math.max(-s.offsetLeft - w, e.clientX - from.x)); y = Math.min(b.height - s.offsetTop - w, Math.max(-s.offsetTop - w, e.clientY - from.y));
        s.style.translate = `${x}px ${y}px`;
      });
      const drop = () => { from = null; s.classList.remove('is-held'); }; s.addEventListener('pointerup', drop); s.addEventListener('pointercancel', drop);
    });
    const davi = $('.gv-davi', bag), word = $('.gv-word', bag);
    const press = b => $$('button', b.parentElement).forEach(o => o.setAttribute('aria-pressed', o === b));
    $$('.gv-faces button').forEach(b => b.addEventListener('click', () => {
      press(b); davi.src = $('img', b).src; davi.classList.remove('is-jumping'); void davi.offsetWidth; davi.classList.add('is-jumping');
      word.textContent = b.dataset.word; if (b.dataset.color) { bag.dataset.color = b.dataset.color; $$('.gv-colors button').forEach(o => o.setAttribute('aria-pressed', o.dataset.color === b.dataset.color)); }
    }));
    $$('.gv-colors button').forEach(b => b.addEventListener('click', () => { press(b); bag.dataset.color = b.dataset.color; }));
    $$('.gv-faces, .gv-colors').forEach(g => { g.hidden = false; });
  }
})();
