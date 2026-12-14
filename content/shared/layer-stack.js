/** Fetch inline SVG layers, drive self-drawing strokes + exploded-stack separation
 *  by chapter-local scroll progress. Production-safe paths. illustration_only. */
(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LAYERS = [
    { id: 'construction', z: 8, start: 0.02, end: 0.3, label: 'I · construction' },
    { id: 'primary_contour', z: 14, start: 0.14, end: 0.42, label: 'II · primary contour' },
    { id: 'hatching', z: 20, start: 0.28, end: 0.56, label: 'III · hatching' },
    { id: 'shadow_mass', z: 24, start: 0.4, end: 0.66, label: 'IV · shadow mass' },
    { id: 'causal_graph', z: 36, start: 0.52, end: 0.8, label: 'V · causal graph' },
    { id: 'memory_archive', z: 48, start: 0.66, end: 0.94, label: 'VI · memory writeback' },
  ];

  const LANDMARK_COPY = {
    spine: {
      intent: 'Establish vertical axis for embodied block-in',
      expected_delta: 'Spine within ±5° of construction guide',
      observed_delta: 'illustration_stub',
      falsifier: 'If axis drifts, reject subsequent hatch pass',
    },
    ribcage: {
      intent: 'Torso width envelope',
      expected_delta: 'Ribcage corners on construction grid',
      observed_delta: 'illustration_stub',
      falsifier: 'Asymmetric block-in without contrast note',
    },
    pelvis: {
      intent: 'Lower mass anchor — weight before gesture',
      expected_delta: 'Pelvis plane parallel to ribcage',
      observed_delta: 'illustration_stub',
      falsifier: 'Floating torso with no ground relation',
    },
    head: {
      intent: 'Orient block-in toward gaze target',
      expected_delta: 'Head unit centered on spine',
      observed_delta: 'illustration_stub',
      falsifier: 'Head offset without construction note',
    },
    torso: {
      intent: 'Single confident contour commits the form',
      expected_delta: 'Contour closes inside construction envelope',
      observed_delta: 'illustration_stub',
      falsifier: 'Contour violates the envelope with no repair note',
    },
    error: {
      intent: 'Mark prediction mismatch',
      expected_delta: 'Hatch follows contour',
      observed_delta: 'Stroke overshoot (illustration)',
      falsifier: 'Silent repair without new branch',
    },
    causal_a: {
      intent: 'Prediction edge — expected sensory afterstate',
      expected_delta: 'Edge lands on node_obs',
      observed_delta: 'illustration_stub',
      falsifier: 'Prediction with no observable target',
    },
    causal_b: {
      intent: 'Observation edge — reality answers back',
      expected_delta: 'Delta within tolerance band',
      observed_delta: 'illustration_stub',
      falsifier: 'Afterstate ignored; no surprise computed',
    },
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function layerProgress(p, start, end) {
    if (end <= start) return p >= end ? 1 : 0;
    return clamp((p - start) / (end - start), 0, 1);
  }

  function showEvidence(landmark) {
    const panel = document.getElementById('evidence-panel');
    if (!panel) return;
    const data = LANDMARK_COPY[landmark] || LANDMARK_COPY.spine;
    panel.querySelector('[data-field="intent"]').textContent = data.intent;
    panel.querySelector('[data-field="expected"]').textContent = data.expected_delta;
    panel.querySelector('[data-field="observed"]').textContent = data.observed_delta;
    panel.querySelector('[data-field="falsifier"]').textContent = data.falsifier;
    panel.hidden = false;
  }

  function bindLandmarks(root) {
    root.querySelectorAll('[data-landmark]').forEach((el) => {
      const lm = el.getAttribute('data-landmark');
      el.style.cursor = 'pointer';
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        showEvidence(lm);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showEvidence(lm);
        }
      });
      if (el.tagName === 'path' || el.tagName === 'circle') {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', `Landmark ${lm}`);
      }
    });
  }

  const chapter = document.querySelector('[data-layer-chapter]');
  const stage = chapter ? chapter.querySelector('.layer-stage') : null;
  const caption = chapter ? chapter.querySelector('[data-layer-caption]') : null;
  let filmP = document.documentElement.classList.contains('film-pending') ? 0 : null;

  window.addEventListener('mindglass-film-p', (event) => {
    const value = Number(event.detail);
    if (Number.isFinite(value)) {
      filmP = clamp(value, 0, 1);
      update();
    }
  });

  function configureLayers() {
    document.querySelectorAll('.layer-svg').forEach((el) => {
      const id = el.dataset.layer;
      const cfg = LAYERS.find((l) => l.id === id);
      if (!cfg) return;
      el.style.setProperty('--layer-z', String(cfg.z));
      const svg = el.querySelector('svg');
      if (svg) {
        bindLandmarks(svg);
        svg.querySelectorAll('.draw-path').forEach((p) => {
          p.style.strokeDasharray = '100';
          p.style.strokeDashoffset = reduced ? '0' : '100';
        });
      }
    });
  }

  function chapterProgress() {
    if (typeof filmP === 'number') return filmP;
    if (!chapter) return 0;
    const rect = chapter.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    if (total <= 0) return 1;
    return clamp(-rect.top / total, 0, 1);
  }

  function update() {
    if (!chapter || !stage) return;
    const cp = reduced ? 1 : chapterProgress();
    stage.style.setProperty('--chapter-p', cp.toFixed(4));
    stage.style.setProperty('--chapter-separation', layerProgress(cp, 0.6, 0.96).toFixed(4));

    let activeLabel = '';
    document.querySelectorAll('.layer-svg').forEach((el) => {
      const cfg = LAYERS.find((l) => l.id === el.dataset.layer);
      if (!cfg) return;
      const lp = layerProgress(cp, cfg.start, cfg.end);
      el.style.setProperty('--layer-p', lp.toFixed(4));
      const fadeIn = layerProgress(cp, cfg.start - 0.06, cfg.start + 0.08);
      el.style.opacity = (reduced ? 1 : fadeIn).toFixed(3);
      const svg = el.querySelector('svg');
      if (svg) {
        svg.querySelectorAll('.draw-path').forEach((p) => {
          p.style.strokeDashoffset = reduced ? '0' : ((1 - lp) * 100).toFixed(2);
        });
      }
      if (lp > 0.02 && lp < 0.98) activeLabel = cfg.label;
      else if (lp >= 0.98 && !activeLabel) activeLabel = cfg.label + ' ✓';
    });
    if (caption) {
      if (cp <= 0.01) caption.textContent = 'a thought, still closed';
      else if (cp >= 0.99) caption.textContent = 'the drawing is residue · inspect a mark';
      else caption.textContent = activeLabel || 'a thought passing through the gates';
    }
  }

  async function loadLayers() {
    const wraps = document.querySelectorAll('.layer-svg[data-src]');
    await Promise.all(
      Array.from(wraps).map(async (el) => {
        try {
          const res = await fetch(el.dataset.src);
          if (!res.ok) return;
          el.innerHTML = await res.text();
        } catch (_) {
          /* static fallback — layers remain empty */
        }
      }),
    );
    configureLayers();
    update();
  }

  if (chapter) {
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  if (document.querySelector('.layer-svg[data-src]')) {
    loadLayers();
  } else {
    configureLayers();
    update();
  }
})();
