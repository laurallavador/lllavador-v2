// The hero pit: characters and facts fall around the portrait and can be thrown.
(() => {
  const pit = document.querySelector('[data-pit]');
  if (!pit || !window.Matter) return;
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const els = [...pit.querySelectorAll('.piece')], portrait = pit.querySelector('[data-pit-portrait]');
  let engine, items, raf = 0, visible = false, last = 0, W = 0, H = 0;

  function build() {
    W = pit.clientWidth; H = pit.clientHeight;
    engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    engine.gravity.y = 1.15;
    const wall = { isStatic: true, friction: .6 };
    const P = { x: (W - portrait.offsetWidth) / 2, y: portrait.offsetTop, w: portrait.offsetWidth }, r = P.w / 2;
    // On phones the portrait floats above the pile, so pieces fall behind it.
    const floats = portrait.offsetTop + portrait.offsetHeight < H - 40;
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + 60, W * 3, 120, wall),
      Bodies.rectangle(-60, H / 2 - 1500, 120, H + 3600, wall), Bodies.rectangle(W + 60, H / 2 - 1500, 120, H + 3600, wall)
    ]);
    // The portrait is a round shape resting on the "Currently at" pill.
    const now = pit.querySelector('.nows');
    if (!floats) Composite.add(engine.world, [Bodies.circle(P.x + r, P.y + r, r, wall), Bodies.rectangle(W / 2, (H + now.offsetTop) / 2, now.offsetWidth, H - now.offsetTop, { ...wall, chamfer: { radius: 18 } })]);
    items = els.filter(el => el.offsetParent !== null).map((el, i, all) => {
      const w = el.offsetWidth, h = el.offsetHeight, s = el.dataset.shape;
      const side = i % 2 ? 1 : -1, room = (W - P.w) / 2;
      // alternate left and right of the portrait
      const x = side < 0 ? room * (.25 + .5 * ((i * .37) % 1)) : W - room * (.25 + .5 * ((i * .37) % 1));
      const o = { restitution: .32, friction: .35, frictionAir: .012, density: .0012, angle: ((i * 7) % 5 - 2) * .14, sleepThreshold: 45 };
      const y = -h - i * 95;
      const body = s === 'circle' ? Bodies.circle(x, y, w / 2 * .95, o)
        : Bodies.rectangle(x, y, w * (s === 'box' ? .88 : 1), h * (s === 'box' ? .92 : 1), { ...o, chamfer: { radius: Math.min(w, h) * (s === 'pill' ? .49 : .24) } });
      Composite.add(engine.world, body);
      return { el, body, w, h };
    });
    pit.classList.add('is-ready');
  }
  // A gentle turn towards upright, so words and faces rarely land upside down.
  function upright() {
    for (const { body } of items) if (!body.isSleeping) body.torque -= Math.sin(body.angle / 2) * Math.sign(Math.cos(body.angle / 2)) * body.inertia * .00009;
  }
  function draw() {
    for (const { el, body, w, h } of items) {
      const { x, y } = body.position;
      el.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) rotate(${body.angle}rad)`;
      el.dataset.angle = body.angle;
    }
  }
  function frame(t) {
    raf = 0;
    const steps = Math.min(3, Math.max(1, Math.round((t - (last || t - 16)) / 16.67))); last = t;
    for (let i = 0; i < steps; i++) { upright(); Engine.update(engine, 16.67); }
    for (const it of items) if (it.body.position.y > H + 200 || Math.abs(it.body.position.x - W / 2) > W) { Body.setPosition(it.body, { x: W * .2, y: -100 }); Body.setVelocity(it.body, { x: 0, y: 0 }); }
    draw();
    if (visible && !items.every(i => i.body.isSleeping)) run(); else last = 0;
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function start() {
    build();
    if (calm.matches) { for (let i = 0; i < 700; i++) { upright(); Engine.update(engine, 16.67); } draw(); } else { draw(); if (visible) run(); }
  }
  start();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !calm.matches) run(); }).observe(pit);
  let timer; new ResizeObserver(() => { if (pit.clientWidth === W && pit.clientHeight === H) return; clearTimeout(timer); timer = setTimeout(start, 180); }).observe(pit);
  document.fonts?.ready.then(() => { if (items.some(i => Math.abs(i.el.offsetWidth - i.w) > 3)) start(); });

  /* drag, throw, and a hop on tap */
  let held = null;
  const point = e => { const b = pit.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  els.forEach(el => el.addEventListener('pointerdown', e => {
    const it = items.find(i => i.el === el); if (!it || e.button) return;
    el.setPointerCapture(e.pointerId); const p = point(e);
    Sleeping.set(it.body, false);
    const c = Constraint.create({ pointA: p, bodyB: it.body, pointB: { x: p.x - it.body.position.x, y: p.y - it.body.position.y }, stiffness: .16, damping: .12, length: 0 });
    Composite.add(engine.world, c); held = { it, c, p, moved: false }; el.classList.add('is-held'); run();
  }));
  addEventListener('pointermove', e => {
    if (!held) return; const p = point(e);
    if (Math.hypot(p.x - held.p.x, p.y - held.p.y) > 6) held.moved = true;
    held.c.pointA = { x: Math.max(0, Math.min(W, p.x)), y: Math.min(H - 10, p.y) };
    items.forEach(i => Sleeping.set(i.body, false)); run();
  }, { passive: true });
  const drop = () => {
    if (!held) return;
    Composite.remove(engine.world, held.c); held.it.el.classList.remove('is-held');
    if (!held.moved) { Body.setVelocity(held.it.body, { x: (Math.random() - .5) * 7, y: -13 }); Body.setAngularVelocity(held.it.body, (Math.random() - .5) * .25); }
    held = null; items.forEach(i => Sleeping.set(i.body, false)); run();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
})();
