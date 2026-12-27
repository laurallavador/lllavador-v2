(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const T = document.documentElement.lang === 'es'
    ? { view: 'Captura a pantalla completa', close: 'Cerrar', big: 'Tamaño real', fit: 'Ajustar' }
    : { view: 'Full-screen screenshot', close: 'Close', big: 'Actual size', fit: 'Fit' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const store = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }, drop: k => { try { sessionStorage.removeItem(k); } catch {} } };
  const clamp = v => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  /* ---- Cover: the cart becomes a cargo ship ----
     Everything is drawn from one number, t: 0 is the cart, 1 is the ship.
     The HTML already holds the finished cart, so the cover is complete without this script.
     Clicking again halfway simply sends t back the other way. */
  const scene = $('.scene');
  if (scene) {
    const mover = $('.mover', scene), dock = $('.dock', scene), h1 = $('.hero h1'), line = $('.underline'), words = { cart: $('[data-w=cart]'), ship: $('[data-w=ship]') };
    const part = n => $$('.c-' + n, scene), att = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
    const poly = (a, b, t, close = 'Z') => 'M' + a.map((p, i) => `${mix(p[0], b[i][0], t).toFixed(1)} ${mix(p[1], b[i][1], t).toFixed(1)}`).join('L') + close;
    const hull = [[[62, 96], [214, 96], [196, 158], [84, 158]], [[14, 118], [254, 112], [224, 174], [40, 174]]];
    const rim = [[[62, 95], [214, 95], [212, 102], [64, 102]], [[14, 117], [254, 111], [250, 121], [17, 125]]];
    const handle = [[[64, 96], [46, 60], [18, 60]], [[60, 70], [60, 48], [60, 36]]];
    const leg = [[[86, 160], [94, 180], [194, 180]], [[70, 168], [80, 170], [190, 170]]];
    // x, y, width, height, tilt
    const boxes = [[[82, 54, 42, 44, -7], [86, 78, 54, 32, 0]], [[122, 44, 46, 52, 3], [114, 44, 54, 32, 0]], [[166, 62, 36, 36, 9], [143, 77, 54, 32, 0]]];
    const wheel = (cx, t) => {
      const r = 13, k = 7.2, y = 196, c = [[-r, 0], [-r, -k], [-k, -r], [0, -r], [k, -r], [r, -k], [r, 0], [r, k], [k, r], [0, r], [-k, r], [-r, k], [-r, 0]];
      const w = [[-44, 0], [-30, -16], [-14, -16], [0, 0], [14, 16], [30, 16], [44, 0], [30, 16], [14, 16], [0, 0], [-14, -16], [-30, -16], [-44, 0]];
      const p = c.map((q, i) => `${(cx[0] + (cx[1] - cx[0]) * t + mix(q[0], w[i][0], t)).toFixed(1)} ${(mix(y, 192, t) + mix(q[1], w[i][1], t)).toFixed(1)}`);
      return `M${p[0]}C${p.slice(1, 4)}C${p.slice(4, 7)}C${p.slice(7, 10)}C${p.slice(10, 13)}`;
    };
    let place = null;
    const measure = () => {
      const s = scene.getBoundingClientRect(), d = dock.getBoundingClientRect(), H = h1.getBoundingClientRect();
      const spot = w => { const b = w.getBoundingClientRect(), f = parseFloat(getComputedStyle(h1).fontSize); return { x: b.left - H.left, w: b.width, y: w.closest('.line').offsetTop + w.closest('.line').offsetHeight - f * .15 }; };
      place = { x: d.left - s.left - mover.offsetLeft, y: d.top - s.top - mover.offsetTop, k: d.width / mover.offsetWidth, a: spot(words.cart), b: spot(words.ship) };
    };
    let t = 0;
    const draw = () => {
      if (!place) measure();
      const m = ease(t), sweep = ease(clamp((t - .28) / .72)), ink = ease(clamp(t / .62)), { x, y, k, a, b } = place;
      scene.style.setProperty('--p', m.toFixed(4)); scene.style.setProperty('--w', sweep.toFixed(4)); scene.style.setProperty('--so', sweep > 0 && sweep < 1 ? 1 : 0);
      line.style.transform = `translate(${mix(a.x, b.x, ink)}px,${mix(a.y, b.y, ink)}px)`; line.style.width = mix(a.w, b.w, ink) + 'px';
      mover.style.transform = `translate(${x * m}px,${y * m - Math.sin(Math.PI * m) * 34}px) scale(${mix(1, k, m)}) rotate(${Math.sin(Math.PI * m) * -5}deg)`;
      att(part('hull')[0], { d: poly(...hull, m) }); att(part('rim')[0], { d: poly(...rim, m) });
      att(part('handle')[0], { d: poly(...handle, m, ''), 'stroke-width': mix(10, 17, m) }); att(part('leg')[0], { d: poly(...leg, m, ''), opacity: 1 - m });
      att(part('bridge')[0], { transform: `translate(0 116) scale(1 ${clamp((m - .35) / .65)})` }); att(part('grid')[0], { opacity: clamp(1 - m * 2) });
      att(part('face')[0], { transform: `translate(0 ${mix(0, 12, m)})` });
      part('wheel').forEach((w, i) => att(w, { d: wheel(i ? [184, 180] : [104, 86], m), 'fill-opacity': clamp(1 - m * 3), stroke: m > .5 ? '#10294a' : '#191713' }));
      part('box').forEach((g, i) => {
        const [bx, by, w, h, r] = boxes[i][0].map((v, n) => mix(v, boxes[i][1][n], m));
        att(g, { transform: `translate(${bx} ${by}) rotate(${r} ${w / 2} ${h / 2})` }); att($('rect', g), { width: w, height: h });
        // one strip of tape on a parcel, three ribs on a container
        att($('path', g), { d: [.5, mix(.5, .25, m), mix(.5, .75, m)].map(f => `M${w * f} ${mix(3, 8, m)}V${h - mix(3, 8, m)}`).join('') });
      });
    };
    const links = { kimera: 0, nextport: 1 }, KEY = 'laurallavador-scene';
    let goal = 0, raf = 0, last = 0;
    const step = now => {
      const d = (now - last) / 750; last = now;
      t = goal > t ? Math.min(goal, t + d) : Math.max(goal, t - d); draw();
      raf = t === goal ? 0 : requestAnimationFrame(step);
    };
    const pick = (name, jump) => {
      goal = links[name]; scene.dataset.scene = name; store.set(KEY, name);
      $$('[data-pick]', scene).forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === name));
      $('.plane-k', scene).toggleAttribute('aria-hidden', name !== 'kimera'); if (name !== 'kimera') $('.plane-k', scene).setAttribute('aria-hidden', 'true');
      name === 'nextport' ? $('.plane-n', scene).removeAttribute('aria-hidden') : $('.plane-n', scene).setAttribute('aria-hidden', 'true');
      if (jump || calm.matches) { cancelAnimationFrame(raf); raf = 0; t = goal; draw(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    $$('[data-pick]', scene).forEach(b => b.addEventListener('click', () => pick(b.dataset.pick)));
    // Coming back to the page finds the scene as it was left.
    pick(store.get(KEY) in links ? store.get(KEY) : 'kimera', true); line.classList.add('on');
    const redo = () => { place = null; draw(); };
    new ResizeObserver(redo).observe(scene); document.fonts?.ready.then(redo);

    const pupils = $$('.pupil', scene); let mx, my, queued;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY; if (queued || calm.matches || scrollY > innerHeight) return; queued = true;
      requestAnimationFrame(() => { queued = false; const b = mover.getBoundingClientRect(), a = Math.atan2(my - b.top - b.height * .6, mx - b.left - b.width / 2); pupils.forEach(p => { p.style.translate = `${Math.cos(a) * 4}px ${Math.sin(a) * 4}px`; }); });
    }, { passive: true });
  }

  /* ---- Laura's notes ---- */
  const toggles = $$('.notes-toggle');
  const sketch = () => $$('.annot').forEach(fig => {
    $('.leader', fig)?.remove(); const n = $('.note', fig); if (!n || n.hidden) return;
    const f = fig.getBoundingClientRect(), pic = $$('img', fig).find(i => i.offsetWidth && !i.closest('.off')); if (!pic) return;
    const i = pic.getBoundingClientRect(), b = n.getBoundingClientRect(), narrow = matchMedia('(max-width:900px)').matches;
    const small = narrow && n.dataset.mx && matchMedia('(max-width:700px)').matches;
    let box = i; const mob = $('.flow-mob', fig); if (small && mob) box = mob.getBoundingClientRect();
    const x = box.left - f.left + box.width * (small ? n.dataset.mx : n.dataset.x) / 100, y = box.top - f.top + box.height * (small ? n.dataset.my : n.dataset.y) / 100;
    let d;
    if (narrow) { const nx = b.left - f.left + 14 + 14, ny = b.top - f.top + 34; const side = 14; d = x < side + 12 ? `M${x} ${y + 9}V${ny}H${nx}` : `M${x} ${y + 9}V${box.bottom - f.top + 8}Q${x} ${box.bottom - f.top + 14} ${x - 6} ${box.bottom - f.top + 14}H${side + 6}Q${side} ${box.bottom - f.top + 14} ${side} ${box.bottom - f.top + 20}V${ny}H${nx}`; }
    else if (n.dataset.route) { // round the outside, so the line never runs over the interface
      const ex = b.left - f.left - 10, ey = b.top - f.top + 14, up = n.dataset.route === 'above', gap = i.right - f.left + 12, q = 12;
      const edge = up ? i.top - f.top - 10 : i.bottom - f.top + 10, s = up ? -1 : 1;
      d = `M${x} ${y + 9 * s}V${edge - q * s}Q${x} ${edge} ${x + q} ${edge}H${gap - q}Q${gap} ${edge} ${gap} ${edge - q * s}V${ey + q * s}Q${gap} ${ey} ${Math.min(gap + q, ex)} ${ey}H${ex}`;
    }
    else { const ex = b.left - f.left - 12, ey = b.top - f.top + 14, m = (x + ex) / 2; d = `M${x + 9} ${y}C${m} ${y} ${m} ${ey} ${ex} ${ey}`; }
    fig.insertAdjacentHTML('beforeend', `<svg class="leader" aria-hidden="true"><circle cx="${x}" cy="${y}" r="9"/><path pathLength="1" d="${d}"/></svg>`);
  });
  const notes = on => { toggles.forEach(b => b.setAttribute('aria-pressed', on)); document.body.classList.toggle('notes-on', on); $$('.note').forEach(n => { n.hidden = !on; }); sketch(); };
  if (toggles.length) {
    toggles.forEach(b => { b.hidden = false; b.addEventListener('click', () => notes(b.getAttribute('aria-pressed') !== 'true')); });
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; sketch(); } }); addEventListener('load', sketch);
    $$('.annot img').forEach(i => i.addEventListener('load', sketch));
  }

  /* ---- One search, two stores ---- */
  $$('[data-compare]').forEach(box => {
    const tabs = $$('.compare-pick button', box), layers = $$('.layer', box);
    const show = n => { tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); layers.forEach((l, i) => { l.classList.toggle('off', i > n); l.toggleAttribute('inert', i !== n); }); };
    $('.compare-pick', box).hidden = false; tabs.forEach((b, i) => b.addEventListener('click', () => show(i)));
    const fromHash = () => show(location.hash === '#purplant' ? 0 : 1); fromHash(); addEventListener('hashchange', () => { if (/^#(suarez|purplant)$/.test(location.hash)) fromHash(); });
  });

  /* ---- Full-screen screenshots ---- */
  const zooms = $$('.zoom');
  if (zooms.length) {
    const v = document.createElement('dialog'); v.className = 'viewer'; v.setAttribute('aria-label', T.view);
    v.innerHTML = `<div class="v-stage" tabindex="0"><img alt=""></div><div class="v-bar"><p></p><button type="button" class="v-size" aria-pressed="false">${T.big}</button><button type="button" class="v-close" autofocus>${T.close}</button></div>`;
    document.body.append(v);
    const pic = $('img', v), stage = $('.v-stage', v), size = $('.v-size', v); let from;
    const big = on => { stage.classList.toggle('big', on); size.setAttribute('aria-pressed', on); size.textContent = on ? T.fit : T.big; };
    zooms.forEach(a => a.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); from = a; const i = $('img', a);
      pic.src = a.href; pic.alt = i.alt; $('p', v).textContent = i.alt; big(false); v.showModal();
    }));
    size.addEventListener('click', () => big(!stage.classList.contains('big'))); pic.addEventListener('click', () => big(!stage.classList.contains('big')));
    $('.v-close', v).addEventListener('click', () => v.close()); stage.addEventListener('click', e => { if (e.target === stage) v.close(); });
    v.addEventListener('close', () => { pic.removeAttribute('src'); from?.focus({ preventScroll: true }); });
  }

  /* ---- The hoop ---- */
  const hoop = $('.hoop button');
  if (hoop) {
    const says = $('#hoop-says span'), spin = () => { hoop.classList.add('on'); hoop.setAttribute('aria-expanded', 'true'); says.hidden = false; };
    const rest = () => { hoop.classList.remove('on'); hoop.setAttribute('aria-expanded', 'false'); says.hidden = true; };
    let byFocus = false;
    hoop.addEventListener('focus', () => { byFocus = !hoop.classList.contains('on'); spin(); });
    hoop.addEventListener('click', () => { if (byFocus) { byFocus = false; return; } hoop.classList.contains('on') ? rest() : spin(); });
  }

  /* ---- Copy the address ---- */
  $$('.copy').forEach(b => {
    const label = $('span', b), was = label.textContent; b.hidden = false;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = b.dataset.done; setTimeout(() => { label.textContent = was; }, 2200); }
      catch { const r = document.createRange(); r.selectNodeContents($('.contact-mail a')); getSelection().removeAllRanges(); getSelection().addRange(r); }
    });
  });

  /* ---- Changing language keeps your place on the page ---- */
  const PLACE = 'laurallavador-place', blocks = () => $$('main > section, main > nav, footer'), saved = store.get(PLACE); store.drop(PLACE);
  if (saved) addEventListener('load', () => {
    const { i, part } = JSON.parse(saved), el = blocks()[i]; if (!el) return;
    const b = el.getBoundingClientRect(); scrollTo({ top: scrollY + b.top + b.height * part - 100, behavior: 'instant' });
  });
  $$('.lang a').forEach(a => a.addEventListener('click', e => {
    if (a.hasAttribute('aria-current')) { e.preventDefault(); return; }
    if (scrollY < 200) return;
    const all = blocks(); let i = -1; all.forEach((el, n) => { if (el.getBoundingClientRect().top <= 100) i = n; });
    if (i < 0) return; const b = all[i].getBoundingClientRect();
    store.set(PLACE, JSON.stringify({ i, part: Math.min(1, (100 - b.top) / b.height) }));
  }));
})();
