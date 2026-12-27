// Opening a case grows the picture you clicked into the cover of that case, and going back reverses it.
// Browsers without cross-page view transitions just follow the link.
(() => {
  const KEY = 'laurallavador-shot:', here = location.pathname, NAME = 'viewTransitionName';
  const remember = v => { try { sessionStorage.setItem(KEY + here, v); } catch {} };
  const recall = () => { try { return sessionStorage.getItem(KEY + here); } catch { return null; } };
  const cover = () => document.querySelector('.case-shot');
  const shots = () => [...document.querySelectorAll('[data-shot]')];
  const clear = () => { shots().forEach(s => { s.style[NAME] = ''; }); if (cover()) cover().style[NAME] = ''; };
  const lift = shot => { clear(); if (!shot) return; if (cover()) cover().style[NAME] = 'none'; shot.style[NAME] = 'case-shot'; };

  addEventListener('click', e => {
    const a = e.target.closest?.('a[data-case]');
    if (!a) return;
    const box = a.closest('.scene,.spread,.short,.next'), shot = box?.querySelector(`[data-shot="${a.dataset.case}"]`);
    lift(shot); remember(String(shots().indexOf(shot)));
  });
  // Any other way out of the page: only a case cover travels.
  addEventListener('pagereveal', e => {
    const back = globalThis.navigation?.activation?.navigationType === 'traverse';
    if (!e.viewTransition) { clear(); return; }
    const i = back ? Number(recall() ?? -1) : -1;
    if (i >= 0) lift(shots()[i]); else clear();
    e.viewTransition.finished.finally(clear);
  });
})();
