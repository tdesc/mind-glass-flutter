/** Subtle pointer-lit atmosphere for the Mentat hero; no network and no state. */
(function () {
  'use strict';

  const hero = document.querySelector('[data-atmosphere-root]');
  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let targetX = 0;
  let targetY = 0;
  let lightX = 0;
  let lightY = 0;
  let raf = 0;
  let active = true;

  function setTarget(event) {
    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
  }

  function resetTarget() {
    targetX = 0;
    targetY = 0;
  }

  function frame() {
    if (!active) {
      raf = 0;
      return;
    }
    lightX += (targetX - lightX) * 0.045;
    lightY += (targetY - lightY) * 0.045;
    hero.style.setProperty('--atmo-shift-x', `${(lightX * 0.18).toFixed(2)}px`);
    hero.style.setProperty('--atmo-shift-y', `${(lightY * 0.18).toFixed(2)}px`);
    hero.style.setProperty('--atmo-light-x', `${lightX.toFixed(2)}px`);
    hero.style.setProperty('--atmo-light-y', `${lightY.toFixed(2)}px`);
    raf = window.requestAnimationFrame(frame);
  }

  hero.addEventListener('pointermove', setTarget, { passive: true });
  hero.addEventListener('pointerleave', resetTarget, { passive: true });

  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active && !raf) raf = window.requestAnimationFrame(frame);
  }, { threshold: 0.05 });
  observer.observe(hero);
  raf = window.requestAnimationFrame(frame);
})();
