/** First-viewport prologue: the sheet appears, then Walk opens the living gates. */
(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const greet = document.getElementById('greet');
  const rabbitHole = document.getElementById('rabbit-hole');
  if (!greet) {
    document.documentElement.classList.remove('film-pending');
    return;
  }

  const timers = [];
  const at = (ms, fn) => {
    timers.push(window.setTimeout(fn, ms));
  };

  function setBeat(n) {
    greet.dataset.beat = String(n);
  }

  function emitP(p) {
    window.dispatchEvent(new CustomEvent('mindglass-film-p', { detail: p }));
  }

  function unlock(target) {
    document.body.dataset.film = 'done';
    document.documentElement.classList.remove('film-pending', 'film-lock');
    emitP(1);
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }

  let entered = false;

  function enterWalk(moveToRabbit) {
    if (entered) {
      window.dispatchEvent(new CustomEvent('mindglass-loop-restart'));
      if (moveToRabbit && rabbitHole) {
        rabbitHole.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
      }
      return;
    }
    entered = true;
    timers.forEach((id) => window.clearTimeout(id));
    timers.length = 0;
    setBeat(6);
    unlock(moveToRabbit ? rabbitHole : null);
  }

  if (reduced) {
    document.body.dataset.film = 'done';
    document.body.dataset.titles = '1';
    setBeat(5);
    document.documentElement.classList.remove('film-pending', 'film-lock');
    emitP(1);
  } else {
    document.documentElement.classList.remove('film-pending');
    document.body.dataset.film = 'table';
    setBeat(0);
    emitP(0);

    at(220, () => setBeat(1));
    at(620, () => setBeat(2));
    at(980, () => setBeat(3));
    at(1340, () => setBeat(4));
    at(1780, () => {
      setBeat(5);
      document.body.dataset.titles = '1';
    });
  }
  const walk = greet.querySelector('a[data-enter-walk]');
  if (walk) {
    walk.addEventListener('click', (event) => {
      event.preventDefault();
      enterWalk(true);
    });
  }

  const spring = { position: 0, velocity: 0, target: 0, frame: 0 };
  function paintSpring() {
    const pull = (spring.target - spring.position) * 0.11;
    spring.velocity = (spring.velocity + pull) * 0.76;
    spring.position += spring.velocity;
    greet.style.setProperty('--hero-scroll', spring.position.toFixed(4));
    if (Math.abs(spring.target - spring.position) > 0.001 || Math.abs(spring.velocity) > 0.001) {
      spring.frame = window.requestAnimationFrame(paintSpring);
    } else {
      spring.frame = 0;
    }
  }

  function onScroll() {
    spring.target = Math.max(0, Math.min(1, window.scrollY / (window.innerHeight * 0.72)));
    if (!spring.frame && !reduced) spring.frame = window.requestAnimationFrame(paintSpring);
    if (!entered && window.scrollY > 4) enterWalk(false);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  window.addEventListener('mindglass-loop-returned', () => {
    const solution = greet.querySelector('[data-loop-solution]');
    const lead = greet.querySelector('[data-loop-lead]');
    const mark = greet.querySelector('[data-loop-mark]');
    const caption = greet.querySelector('[data-loop-caption]');
    if (solution) solution.textContent = 'The same thought, now challengeable.';
    if (lead) {
      lead.textContent =
        'Same sheet. The scar remains, the seal is still uninked, and one missing stair keeps the thought from becoming inevitable.';
    }
    if (mark) mark.textContent = 'I CAN BE CHALLENGED';
    if (caption) caption.textContent = 'The first frame returned with a trace';
    if (walk) {
      walk.textContent = 'Walk it again ↻';
      walk.focus({ preventScroll: true });
    }
  });

  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && document.body.dataset.film !== 'done') {
        enterWalk(true);
      }
    },
    { once: true },
  );
})();
