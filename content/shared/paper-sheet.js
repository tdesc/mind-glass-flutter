/** Must Have — 10 living sheet. Source: atelier wunderkammer flipbook. illustration_only. */
(function () {
  'use strict';

  const S = (inner) => `<svg viewBox="0 0 200 150">${inner}</svg>`;
  const ITEMS = {
    drafting_sheet: S(`
      <g>
        <rect class="st a-draw" x="40" y="22" width="120" height="106" transform="rotate(-2 100 75)"/>
        <g class="seq thin">
          ${[...Array(7)].map((_, i) => `<line class="d${Math.min(5, i + 1)}" x1="${48 + i * 16}" y1="26" x2="${46 + i * 16}" y2="124" />`).join('')}
          ${[...Array(5)].map((_, i) => `<line class="d${Math.min(5, i + 1)}" x1="44" y1="${34 + i * 18}" x2="156" y2="${32 + i * 18}" />`).join('')}
        </g>
      </g>`),
    wireframe_box: S(`
      <g class="idle" style="--idle:wkBoxSpin">
        <g class="st">
          <path d="M60 55 L140 55 L140 120 L60 120 Z"/>
          <path d="M85 30 L165 30 L165 95 L140 120 M140 55 L165 30 M60 55 L85 30 M85 30 L85 95 L60 120 M85 95 L165 95"/>
          <path d="M60 55 L85 30" opacity=".5"/>
        </g>
      </g>
      <style>@keyframes wkBoxSpin{0%,100%{transform:rotateY(0deg) rotateX(8deg)}50%{transform:rotateY(180deg) rotateX(8deg)}}
      .idle{transform-origin:center; transform-box:fill-box}</style>`),
    hippo_blocks: S(`
      <g class="st">
        ${[0, 1, 2, 3].map((i) => `<g class="bob" style="animation-delay:${i * 0.35}s,${1 + i * 0.35}s">
          <rect x="${34 + i * 36}" y="${64 - (i % 2) * 8}" width="30" height="52" rx="3"/>
          <path d="M${44 + i * 36} ${78 - (i % 2) * 8} q6 -8 12 0 q-6 8 -12 0" />
          <circle cx="${49 + i * 36}" cy="${72 - (i % 2) * 8}" r="1.6" class="fill-d"/>
        </g>`).join('')}
        ${[0, 1, 2].map((i) => `<path d="M${64 + i * 36} 96 h6" stroke-dasharray="2 2"/>`).join('')}
      </g>`),
    optic_circle: S(`
      <g>
        <circle class="st thin spin" cx="100" cy="75" r="46" stroke-dasharray="5 7"/>
        <circle class="fill-d idle" cx="100" cy="75" r="14"/>
        ${[...Array(24)].map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return `<line class="st thin idle" x1="${100 + Math.cos(a) * 20}" y1="${75 + Math.sin(a) * 20}" x2="${100 + Math.cos(a) * 46}" y2="${75 + Math.sin(a) * 46}"/>`;
        }).join('')}
      </g>`),
    prism: S(`
      <g>
        <ellipse class="lift-shadow" cx="100" cy="122" rx="42" ry="7" fill="rgba(80,70,50,.4)"/>
        <g class="lift">
          <path class="st" d="M100 28 L138 78 L100 118 L62 78 Z"/>
          <path class="st thin" d="M100 28 L100 118 M62 78 L138 78 M100 28 L119 78 L100 118 L81 78 Z"/>
          <path class="st thin" d="M81 78 L62 78 M119 78 L138 78" opacity=".6"/>
        </g>
      </g>`),
    sheet_peel: S(`
      <g>
        <path class="st" d="M45 30 L155 26 L158 118 L52 122 Z"/>
        <path class="st thin" d="M52 122 Q80 96 108 104 T158 118"/>
        <g class="peel">
          <path class="st" d="M60 40 L140 36 L142 100 L66 104 Z" fill="#f1ecdd"/>
          ${[...Array(6)].map((_, i) => `<line class="st thin" x1="${68 + i * 12}" y1="46" x2="${64 + i * 12}" y2="94"/>`).join('')}
        </g>
      </g>`),
    causal_ribbon: S(`<path class="st flow" d="M30 110 C60 40 90 40 100 75 C110 110 140 110 170 45"/>`),
    mirror: S(`
      <defs><linearGradient id="wk-glint" x1="0" x2="1">
        <stop offset="0" stop-color="rgba(255,255,255,0)"/><stop offset=".5" stop-color="rgba(255,255,255,.85)"/>
        <stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient></defs>
      <g>
        <path class="st" d="M100 18 C138 22 150 52 148 84 C146 116 126 132 100 132 C74 132 54 116 52 84 C50 52 62 22 100 18 Z"/>
        <ellipse class="st thin" cx="100" cy="76" rx="34" ry="46"/>
        <path class="st" d="M74 30 q10 -14 26 -12 M126 30 q-8 -12 -22 -12" />
        <rect class="sheen" x="62" y="26" width="26" height="112" fill="url(#wk-glint)" transform="rotate(18 100 76)"/>
        <g class="idle" opacity=".55">
          <path class="st thin" d="M92 96 q8 -12 16 0 M96 90 a5 5 0 1 0 8 0" />
        </g>
      </g>`),
    phosphor_card: S(`
      <g>
        <rect class="st" x="36" y="30" width="128" height="92" rx="2"/>
        <path class="st thin" d="M52 58 H84 M116 58 H148 M84 58 V92 M116 58 V92 M84 92 H116"/>
        <path class="st thin" d="M92 50 l8 8 l-8 8 l-8 -8 Z"/>
        <circle cx="100" cy="75" r="7" class="st"/>
        <text x="100" y="79" text-anchor="middle" font-size="9" fill="#43413c">P</text>
        <path class="st flow thin" d="M52 58 H148" opacity=".9"/>
        <text x="46" y="112" font-size="9" fill="#8b8577" font-style="italic">Fig. 7</text>
        <text x="140" y="112" font-size="9" fill="#8b8577">Δt</text>
      </g>`),
    wax_seal: S(`
      <g class="stamp">
        <path class="st" d="M100 30 C136 30 158 52 156 78 C160 104 134 124 100 122 C66 124 40 104 44 78 C42 52 64 30 100 30 Z"/>
        <circle class="st thin" cx="100" cy="76" r="34"/>
        <circle class="st thin" cx="100" cy="76" r="28" opacity=".6"/>
        <path class="st thin" d="M78 60 q22 -14 44 0 M76 92 q24 14 48 0" opacity=".7"/>
      </g>`),
  };

  const ORDER = [
    ['drafting_sheet', 'Empty drafting sheet'],
    ['wireframe_box', 'Architectural wireframe box'],
    ['hippo_blocks', 'Four linked hippocampus blocks'],
    ['optic_circle', 'Dashed optic-nerve circle with dark core'],
    ['prism', 'Diamond glass prism lifting off the page'],
    ['sheet_peel', 'Second paper sheet peeling with hatch strokes'],
    ['causal_ribbon', 'Thin causal ribbon / error stroke'],
    ['mirror', 'Art-nouveau ignorance mirror'],
    ['phosphor_card', 'Phosphor wire schematic card'],
    ['wax_seal', 'Uninked wax seal token'],
  ];

  const THESES = {
    drafting_sheet: {
      title: 'Empty drafting sheet',
      thesis: 'A thought begins as a grid — not a picture.',
      why: 'The envelope has to exist before any form is allowed to appear.',
      next: 'The wireframe box earns volume.',
    },
    wireframe_box: {
      title: 'Architectural wireframe box',
      thesis: 'Construction lines are the honesty envelope.',
      why: 'Volume is earned. If a plane leaves the axis, the pass is rejected.',
      next: 'The linked hippocampus is a chain.',
    },
    hippo_blocks: {
      title: 'Four linked hippocampus blocks',
      thesis: 'Memory is a chain: four tokens, one receipt path.',
      why: 'Cited or demoted. The sheet stays; the blocks bob.',
      next: 'The optic-nerve circle is a delta you can see.',
    },
    optic_circle: {
      title: 'Dashed optic-nerve circle',
      thesis: 'Predict, act, observe. Error is a delta you can see.',
      why: 'A miss becomes the next stroke.',
      next: 'The prism lifts off the page.',
    },
    prism: {
      title: 'Diamond glass prism',
      thesis: 'Lift is a shadow that shrinks, not a HUD.',
      why: 'The object stays on the paper. The ellipse under it tells Z.',
      next: 'The second sheet peels; it does not erase.',
    },
    sheet_peel: {
      title: 'Peeling hatch sheet',
      thesis: 'Hatch is Z, not fade.',
      why: 'A second pass is a second sheet. It peels.',
      next: 'The ribbon is a stroke you can pick up.',
    },
    causal_ribbon: {
      title: 'Causal ribbon',
      thesis: 'An error is a stroke you can pick up.',
      why: 'Surprise is not denied. It becomes a line with a next pass.',
      next: 'The ignorance mirror stays uninked.',
    },
    mirror: {
      title: 'Ignorance mirror',
      thesis: 'Not-knowing is typed, not hidden.',
      why: 'The glass can stay uninked. That is the honest surface.',
      next: 'Abstain writes a schematic, not a badge.',
    },
    phosphor_card: {
      title: 'Phosphor schematic card',
      thesis: 'Abstain is a move, not a badge.',
      why: 'Refusal writes a receipt. It does not pretend to be a win.',
      next: 'The seal stays empty until proof exists.',
    },
    wax_seal: {
      title: 'Uninked wax seal',
      thesis: 'The stamp is withheld until proof exists.',
      why: 'Honesty is the luxury feature. The seal stays empty.',
      next: 'Paper and thought still share one sheet.',
    },
  };

  const REPLAY = '.a-draw, .a-fade, .idle, .spin, .bob, .flow, .peel, .stamp, .lift, .lift-shadow, .sheen, .seq line, .seq path, .seq polyline';

  const grid = document.querySelector('[data-wk-grid]');
  const sheet = document.querySelector('[data-wk-sheet]');
  const panel = document.getElementById('thesis-panel');
  if (!grid || !sheet) return;

  function replay(root) {
    root.querySelectorAll(REPLAY).forEach((el) => {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    });
  }

  function setField(name, value) {
    const el = panel && panel.querySelector(`[data-field="${name}"]`);
    if (el) el.textContent = value;
  }

  function openThesis(key) {
    const data = THESES[key];
    if (!panel || !data) return;
    setField('title', data.title);
    setField('thesis', data.thesis);
    setField('why', data.why);
    setField('next', data.next);
    panel.hidden = false;
  }

  grid.innerHTML = ORDER.map(([key, cap], i) => `
    <button type="button" class="wk-item" data-key="${key}" aria-label="${cap}">
      <span class="num">${i + 1}.</span>
      <div class="art">${ITEMS[key]}</div>
      <div class="cap">${cap}</div>
    </button>`).join('');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) sheet.classList.add('alive');

  grid.querySelectorAll('.wk-item').forEach((item) => {
    item.addEventListener('pointerenter', () => {
      if (!reduced) replay(item);
    });
    item.addEventListener('click', () => {
      grid.querySelectorAll('.wk-item').forEach((el) => el.classList.toggle('is-on', el === item));
      if (!reduced) replay(item);
      openThesis(item.dataset.key);
    });
  });
})();
