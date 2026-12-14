/** A native-scroll film: one thought crosses five gates and a missing stair. */
(function () {
  'use strict';

  const walk = document.querySelector('[data-backward-walk]');
  if (!walk) return;

  const greet = document.getElementById('greet');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = [
    {
      kicker: '01 / surface',
      title: 'A thought has to take a surface.',
      body: 'Until it leaves the voice, confidence has no edge you can touch.',
      status: 'the first risk · becoming visible',
      claim: 'a line has begun',
      source: 'the sheet keeps its origin',
      boundary: 'shape not yet earned',
      afterstate: 'visible · unresolved',
    },
    {
      kicker: '02 / form',
      title: 'Then it accepts a cage.',
      body: 'Axis, rib and constraint give the line somewhere definite to fail.',
      status: 'form is a promise that can be refused',
      claim: 'a contour is proposed',
      source: 'construction lines stay visible',
      boundary: 'outside the cage is not the same answer',
      afterstate: 'testable · unfinished',
    },
    {
      kicker: '03 / strange finds',
      title: 'The seal stays uninked.',
      body: 'The thought may gather beautiful instruments. It may not award itself proof.',
      status: 'wonder is allowed · self-certification is not',
      claim: 'the necessary tools are named',
      source: 'artifacts present · proof withheld',
      boundary: 'no encounter · no seal',
      afterstate: 'candidate only',
    },
    {
      kicker: '04 / scar',
      title: 'Reality leaves a scar.',
      body: 'A failed branch is not cleaned away. The repair has to carry the miss that caused it.',
      status: 'surprise becomes structure',
      claim: 'prediction met resistance',
      source: 'the break and repair share one trace',
      boundary: 'the failed branch remains inspectable',
      afterstate: 'changed · not erased',
    },
    {
      kicker: '05 / glass',
      title: 'It gives up privacy.',
      body: 'Lineage, joints and veto become visible through the answer. Less magic; more room to disagree.',
      status: 'beauty that survives inspection',
      claim: 'open to challenge',
      source: 'origin, joins and scar travel together',
      boundary: 'a receipt is not certainty',
      afterstate: 'survived five gates',
    },
    {
      kicker: '06 / might not',
      title: 'This thought might never have happened.',
      body: 'The way home almost closes. One missing step keeps the answer from pretending it was inevitable.',
      status: 'after glass · an organ for absence · not consciousness',
      claim: 'the thought survived without becoming fate',
      source: 'five risks remain in its body',
      boundary: 'illustration_only · not consciousness',
      afterstate: 'return path open · one stair missing',
    },
  ];

  const title = walk.querySelector('[data-walk-title]');
  const body = walk.querySelector('[data-walk-body]');
  const status = walk.querySelector('[data-walk-status]');
  const kicker = walk.querySelector('[data-walk-kicker]');
  const arrival = walk.querySelector('[data-walk-arrival]');
  const scenes = Array.from(walk.querySelectorAll('[data-gate-scene]'));
  const gateSources = [
  {
    "variants": [
      {
        "width": 640,
        "src": "/assets/illustrations/optimized-v1/gate-surface-640.webp"
      },
      {
        "width": 1280,
        "src": "/assets/illustrations/optimized-v1/gate-surface-1280.webp"
      },
      {
        "width": 1820,
        "src": "/assets/illustrations/optimized-v1/gate-surface-1820.webp"
      }
    ],
    "preview": "data:image/webp;base64,UklGRhACAABXRUJQVlA4IAQCAABwFACdASqAAEgAPwFusVKrJaUrqnJ8cXAgCWUAzFhM9adk95E7CQ1ey95qPxmP/EIDgDOlsVVTZVQmphg5mY4FHDblJNu1yZk8q2xgEOPseLW7YOaAW2/DndtQPE92C5VzAz09zyP4j+efYhZF6KMCAKehO3CDBQgcszr62iPa9szTAnPxUIWTUWGo+ubxE96o0r/rfeeOCFhTajXoFkAe4+rd/o95z3sLCiuAAP7zttqUR3xXQ0/8PnC2FKDQVbFLCzfKV4sZn8KDoUua4CIyn65nFOfEXY4czmfnUSJsIO+gnDcvx6qmuWxCmH9bxCqqVlZhNr4D1u0C79Ss06DwzxURxNNtQdjnJnmUtmmlvQPkHmYOAGNtzyXdoN+j3RoWD/N0DJgt0FcUOyC6ybueex0QmaSbq77bCjLvCa3+AeJ2/YXTblc3cSjZTkQpWaR55chsejhMW+ywLzxrruz5NirNCJvHl3HKPImxAq3A81xPXK/2UWPywxD9xZmhMZoyrHYR27DQ1Z3620KpjI/gyNqcbF4b6/SLbmvd1dHauuPyvVUz11+AkXMynfdw3sO64N3xLuUyetYge0G94CXQenAPoBQXZ3jKD/reO89aSldAzqAPGxaDeVap07olDmFmQur22Lf1sxIGdW+ZDl1OmaX4xlqHVRroIgxe5w+cBE8oAAA="
  },
  {
    "variants": [
      {
        "width": 640,
        "src": "/assets/illustrations/optimized-v1/gate-form-640.webp"
      },
      {
        "width": 1280,
        "src": "/assets/illustrations/optimized-v1/gate-form-1280.webp"
      },
      {
        "width": 1820,
        "src": "/assets/illustrations/optimized-v1/gate-form-1820.webp"
      }
    ],
    "preview": "data:image/webp;base64,UklGRogBAABXRUJQVlA4IHwBAAAQEACdASqAAEgAPwFwrVCrP7cnLZS70/AgCWcG+OUB2EzFaKfjIMyT4APO+4c3SwDQAFNohbjawFZYRFKnzbMkJM34CoAWgLO77yUMvYNaNgCnA7LpeuO8g9hsshHJ0t3LsmGLFBK1NlhkI4UhAnnqLe31VU7tOJdxpCFC88ceA1+MrnSsd6hl4AD+9TZgnV3gVoyDOH+Nx63KYh9Uxpws3OEVm0o9rb8oWqaPZMLWqXdJTSbz9VWkfkKHw+xcKJAkdfaET2YGrvpfcwA5AdTOMfVfweP/78fO6UInPhM73fmKIGTJy5gyCp1xh4+wpsUN2N2+hPCTU8pizDLTABdRBhE3sbtN+zq9ZPf/fNAjtNiCXfbyvDqvqa1K4ycEDxTDeCWxx4oPv5kX7aaakcFkiWmnSToGOAhvB7h3szyDGpUE++jQb19dn7EAoSK/b8m8SRprVFHw1NUaA/bST0FxrP7ytgwpBSKlNsCHBnungyGlJLqf2uZv14AAAA=="
  },
  {
    "variants": [
      {
        "width": 640,
        "src": "/assets/illustrations/optimized-v1/gate-finds-640.webp"
      },
      {
        "width": 1280,
        "src": "/assets/illustrations/optimized-v1/gate-finds-1280.webp"
      },
      {
        "width": 1820,
        "src": "/assets/illustrations/optimized-v1/gate-finds-1820.webp"
      }
    ],
    "preview": "data:image/webp;base64,UklGRtYCAABXRUJQVlA4IMoCAACwEgCdASqAAEgAPwFysFMrJiQkKbFcSWAgCWMAzu+Czt7MBKJ5zWbfhNmyg4nufMjQPoW29nvxBEjvRRhB+Qmj1qP/ndniuICPF2onP5BvYy7k2p/87SzYbUVB6SwgOU11qUommT8bDYA78+qAR+YTYe+i7qObVzKXurHWh0iz7Be/6l6J76SxA2M03Gd/OM/0Q/T52xpEJ3PyZVz3wAD++ABrJOYbnzpakyXrE3mIEfQSOAUgbxtQY8/Txg9P7ywhcNYUyIsNxTxj4b1i/vWwTg+rVqgICb3BCKpczTJ0v4EsukfLVJF0z0UwxmbFSHTJvCSBH1TUhyXV9xGzAYvZ8o3DjLtJNAqlvruMzR78A+fLxZ3jbqmjk3J5ZhF64nd73zP8Ce3VRoEjk/I0aIF2pESWem3nhVYGKvyHKS/yl9YlbQferNUW06Qv888ZrTpXJEoVvK9vE2R7t6IzCaEBZMLbPKUFELq64Gq4GbeiI4Zmfp6jCqNnEXvy7l5ZWKOk31THvz48d19wI8fPgP/W4xF/C8vjNgK4YGt0bB0CpXgesCdAjF5jossoGmIYvweD943Ic2Q/h7i8vJLRCqmRIyWULHvNj8vJRduCoqWW7vMEuz2hJxDDNW8RVndH54LWWU09RjV1/SC+rpQPmte712EKbw8/tT67lBvC/IqOZKkm0Y1sbLhbjZN+Kt10vDm2TrOnPzvzjjrAuzrVLeFJ0vJxK0JXtCMXpYByN0jxiXYVFGgUy22kLZX5evD0ptwNq6l2+qu+tycMnFG/5f73q9F6z3IxHVXUzRljP41GKS+GuW5RRNuTYDd8EgItEh/F+6023iV9jo0QmQaN1nfYhNyW+crtkOQWEYIVb7UwXm5S/7fzcQxbEma8+P7ksUBAj5TK6RFAW6DT6Icp/Y904s7g8yeBvYearGCbYteyKQYKZQErO2mRAAA="
  },
  {
    "variants": [
      {
        "width": 640,
        "src": "/assets/illustrations/optimized-v1/gate-scar-640.webp"
      },
      {
        "width": 1280,
        "src": "/assets/illustrations/optimized-v1/gate-scar-1280.webp"
      },
      {
        "width": 1820,
        "src": "/assets/illustrations/optimized-v1/gate-scar-1820.webp"
      }
    ],
    "preview": "data:image/webp;base64,UklGRooBAABXRUJQVlA4IH4BAACwDACdASqAAEgAPwF4slMrJySsJzcbGYAgCWcGcA1xQ9Fy3zCUwGlUPTcuxMqm2MeZd+TeHPWs+Tb95nEH8DwzsQMayqLj6FZ6PiQkIId2QaK8q7le+uNQ48+LVbKcx7hMp5Flm0NOtYzRTcEjgAD+8wA/gVElykluXv1/BMHEvxGeobxza9+psEXjk7rJib7gl4LRxIK1Q1l6lpgYBXJk6pxWRMvl9pA/S6s9NEBmQ00omZCR/9tHHRcmqLIYuV+3GPISVnk/LyaL2+xf/V8e65Ty4qca0O6TWXbF/HM0YYEQnK57rw7KbmxClLN2xCvgwftWKj4o30mp1UggQ9Pm9nwOE6jOVAgXQBNEAn8YlUJiTu1X8lPswQImuSD22TveBoxy8G/IxgR51i6WiI5X2MhTNKIDnj5ZAfmbAB5sFFP7Ifn7qIDgNl0A7NhiG0+OhHOTk8D4wudQA8DhUv3WCTmW9vNU3SrOr+Dd1uKK6OtTJom9VPoqLtGY8AAA"
  },
  {
    "variants": [
      {
        "width": 640,
        "src": "/assets/illustrations/optimized-v1/gate-glass-640.webp"
      },
      {
        "width": 1280,
        "src": "/assets/illustrations/optimized-v1/gate-glass-1280.webp"
      },
      {
        "width": 1820,
        "src": "/assets/illustrations/optimized-v1/gate-glass-1820.webp"
      }
    ],
    "preview": "data:image/webp;base64,UklGRj4CAABXRUJQVlA4IDICAACQEQCdASqAAEgAPwFyr1MrJiOoKzN7EWAgCWcAz2gSAtJuDd46TsXRpj4M9rb0jJZxvqBPBbsvEE08Or0GI9XL/kEi9a4jR10hEO2BXfhEuQpT1l8o3skYbyrivjxuO6x24VBvZ+xh2jwawBplIt6cjjVXXeH7dMKLysq8EX7KR1wXh1dCv3nJQJFDSfFOrAaSAdhOAAD+9Cpde+uy6Wds97Tw5y/sr0HAOFoFH49LNAwRVUxT8iWx4cKX2AZEGqcwGe6Gvl57u6cfpAGL8ap1oX5KtcHdCXnGI2lfSOX3Mwd4Ez9OlDenwX14hGk2Jvqwh9uVzmhtQIJPzMBl+syy6VJc5yhlsDlKv2NQkJs2PKbCleV6iHOehVYrjSVFquCoTktRpHILSflG8qMrdxBN4jkzJwrfl+sI7cIVxc8ciqi0isXQ0VoLT10lBde+miHyGbWz1dGibStYQdI0HW517tN/h60glRgwxfWENuc4J7xJfQ0WxxN1o2hreRyqJjRqOKbtnebOTiRHY2A93ch+79W2lJ07nqolD1awQMAYEzaPDqEMcWOyB2LenqKVyB6K2qGZtoqHqB3z2z2AY49d9D9da5Oxm2oY+vVVT9P6xHjpjutxS15+PpSPfvDD8Q1XlCt8wA0uicJJp6TWxudeGPo8xOEFP+08nliyJB42E7Zm41MXfZ3qmn6jJV1I8XRcZTbW33cpuM4Y1hzTRXgIJlRDDBZT2MqELqyHQb8+gAAA"
  },
  {
    "variants": [
      {
        "width": 640,
        "src": "/assets/illustrations/optimized-v1/gate-gap-640.webp"
      },
      {
        "width": 1280,
        "src": "/assets/illustrations/optimized-v1/gate-gap-1280.webp"
      },
      {
        "width": 1820,
        "src": "/assets/illustrations/optimized-v1/gate-gap-1820.webp"
      }
    ],
    "preview": "data:image/webp;base64,UklGRmICAABXRUJQVlA4IFYCAADQEgCdASqAAEgAPwF2sVCrKCSnKndrQWAgCWUAzJcy86+Zt+AFum3oZxSZFuJ2DLid/t0rw0Ul+xK3TGW+1VTlpAV7SV0QoZWvzD+pq0pQrh87/bCR/MnZ5aMIf/M0ocMZMBmAqJuqXcLjYxDw7RO07x03Fewh7kEK7WQeZNBbi2EbAXvrz5LLgdPaWo1pnAtKL2douWyQm1xhzW9f0wAA/vN8XsSleTcTtwfBBPQdZZ3tvOZMkKmUX7dmmHzAAXesJcy0wJPA/EOzPsiJtylTOiGFBTugIogy9zs+ve3gr5km/ivU4Yd9QvLogkMKGtvoSq/utuLmUccSapunF91lbHU8gB+wdeq9IT1A7xut2DydHAw45IeywW0qgqPxKGNjxX+gKh7bN/9q4uFt0s1hrPG97tI9XWsfty0anJnLmF5HoK5sY8H9fB3hgVm1oZ9nnmiOx4eIPJ9zZ+xEVq2fuRWXzuUdT5No7o6g68rArIc1yPDA4+TOnzG0t5sZ8jOOI35KG8a5fRiNNjpFKnKlUPJj5np8x4lYNhuG0eGCNQAX3vgiqalMpPtTjr8tx/Y0h19hP0QdC+B8LkVz371+UvZIo1b3K1RBInnLsU5HB0xpZO6eOo+K9r2+zcmdPcZDnH/USnZz2vwAiY4bgfEkhna8Olu3xD2xJnqb1GornNPXk9T0kQqliTUqItbeEKBYmYH90WCcrp40jAFuEectGOZjHM3oyJRkMBtBKMMrIp2QQDrtgx8dz6rxFSmoHnPXqBOLM947P3TykPJgbhZau08ZMAAA"
  }
];
  const indexes = Array.from(walk.querySelectorAll('[data-gate-index]'));
  const fields = {
    claim: walk.querySelector('[data-receipt-claim]'),
    source: walk.querySelector('[data-receipt-source]'),
    boundary: walk.querySelector('[data-receipt-boundary]'),
    afterstate: walk.querySelector('[data-receipt-afterstate]'),
  };
  let step = -1;
  let frame = 0;
  let gateReady = false;
  const cyclePhaseByGate = [0, 1, 2, 6, 3, 7];

  function loadScene(index) {
    const scene = scenes[index];
    const image = scene && scene.querySelector('.gate-scene__image');
    if (!image) return;
    const source = gateSources[index];
    const density = navigator.connection?.saveData ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const width = (image.clientWidth || window.innerWidth) * density;
    const variant = source.variants.find(item => item.width >= width) || source.variants[source.variants.length - 1];
    if (image.dataset.loadedSource === variant.src) return;
    // A small inlined layer is visible while the detailed layer downloads.
    image.style.backgroundImage = `url("${variant.src}"), url("${source.preview}")`;
    image.dataset.loadedSource = variant.src;
    image.dataset.loaded = 'true';
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function emitCycleState(gate) {
    window.dispatchEvent(new CustomEvent('mindglass-cycle-state', {
      detail: { index: cyclePhaseByGate[gate], source: 'backward-walk', gate },
    }));
  }

  function render(next) {
    if (gateReady) {
      loadScene(next);
      loadScene(Math.min(next + 1, scenes.length - 1));
    }
    if (next === step) return;
    step = next;
    const current = steps[step];
    walk.dataset.step = String(step);
    kicker.textContent = current.kicker;
    title.textContent = current.title;
    body.textContent = current.body;
    status.textContent = current.status;
    Object.entries(fields).forEach(([key, node]) => {
      node.textContent = current[key];
    });
    indexes.forEach((node, index) => {
      if (index === step) node.setAttribute('aria-current', 'step');
      else node.removeAttribute('aria-current');
    });
    arrival.hidden = step !== steps.length - 1;
    if (gateReady) emitCycleState(step);
  }

  function paint() {
    frame = 0;
    const rect = walk.getBoundingClientRect();
    const range = Math.max(1, walk.offsetHeight - window.innerHeight);
    const progress = clamp(-rect.top / range, 0, 1);
    const position = progress * (steps.length - 1);
    const next = clamp(Math.round(position), 0, steps.length - 1);

    walk.style.setProperty('--walk-progress', progress.toFixed(4));
    scenes.forEach((scene, index) => {
      const distance = Math.abs(index - position);
      const opacity = clamp(1 - distance * 1.22, 0, 1);
      const scale = 1 + clamp(distance, 0, 1) * 0.045;
      scene.style.setProperty('--scene-opacity', opacity.toFixed(3));
      scene.style.setProperty('--scene-scale', scale.toFixed(3));
    });
    render(next);
  }

  function requestPaint() {
    if (!frame) frame = window.requestAnimationFrame(paint);
  }

  indexes.forEach((node, index) => {
    node.addEventListener('click', () => {
      const range = Math.max(1, walk.offsetHeight - window.innerHeight);
      const target = walk.offsetTop + (index / (steps.length - 1)) * range;
      window.scrollTo({ top: target, behavior: reduced ? 'instant' : 'smooth' });
    });
  });

  arrival.addEventListener('click', (event) => {
    event.preventDefault();
    document.body.dataset.loopReturned = 'true';
    window.dispatchEvent(new CustomEvent('mindglass-loop-returned'));
    if (greet) greet.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  });

  window.addEventListener('mindglass-loop-restart', () => {
    window.scrollTo({ top: walk.offsetTop, behavior: reduced ? 'instant' : 'smooth' });
  });
  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint, { passive: true });

  if ('IntersectionObserver' in window) {
    const gateObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      gateReady = true;
      loadScene(Math.max(step, 0));
      emitCycleState(Math.max(step, 0));
      gateObserver.disconnect();
    }, { rootMargin: '-10% 0px' });
    gateObserver.observe(walk);
  } else {
    gateReady = true;
    loadScene(0);
    loadScene(1);
  }

  paint();
})();
