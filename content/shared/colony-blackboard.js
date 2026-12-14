(function () {
  'use strict';

  const board = document.querySelector('[data-colony-board]');
  if (!board) return;

  const canvas = board.querySelector('[data-board-canvas]');
  const surface = board.querySelector('.blackboard-surface');
  const context = canvas.getContext('2d');
  const widthInput = board.querySelector('[data-chalk-width]');
  const symbolInput = board.querySelector('[data-board-symbol]');
  const undoButton = board.querySelector('[data-board-undo]');
  const clearButton = board.querySelector('[data-board-clear]');
  const downloadButton = board.querySelector('[data-board-download]');
  const messageForm = board.querySelector('[data-board-message]');
  const messageInput = messageForm.querySelector('textarea');
  const nameInput = messageForm.querySelector('[data-board-name]');
  const sendButton = messageForm.querySelector('[data-board-send]');
  const honeypot = messageForm.querySelector('[name="website"]');
  const shareButton = board.querySelector('[data-board-share]');
  const copyButton = board.querySelector('[data-board-copy]');
  const status = board.querySelector('[data-board-status]');
  const storageKey = 'mindglass.colony.blackboard.v1';
  const palette = ['#f6f0df', '#f6c85f', '#73d9e8', '#f38a77', '#c8adff'];
  const symbols = ['hypothesis', 'evidence', 'contradiction', 'memory', 'gate', 'unknown'];
  const isRussian = document.documentElement.lang.toLowerCase().startsWith('ru');
  const state = { actions: [], colour: palette[0], width: 5, tool: 'draw', symbol: 'hypothesis' };
  let activeStroke = null;
  let cssWidth = 1;
  let cssHeight = 1;
  let resizeFrame = 0;

  const copy = {
    empty: isRussian ? 'Доска очищена · ничего не отправлено.' : 'Clean board · nothing has been sent.',
    local: isRussian ? 'Сохранено в этом браузере · ничего не отправлено.' : 'Saved in this browser · nothing has been sent.',
    note: isRussian ? 'Надпись оставлена локально · ничего не отправлено.' : 'Note written locally · nothing has been sent.',
    symbol: isRussian ? 'Нейросимвол поставлен · выберите другой или продолжайте ставить этот.' : 'Neurosymbol placed · choose another or keep stamping this one.',
    freeDrawing: isRussian ? 'Свободный рисунок · ведите мелом по доске.' : 'Free drawing · move the chalk across the board.',
    symbolMode: isRussian ? 'Нейросимвол выбран · коснитесь доски, чтобы поставить его.' : 'Neurosymbol selected · touch the board to place it.',
    undone: isRussian ? 'Последний след снят.' : 'Last trace removed.',
    copied: isRussian ? 'Ссылка на доску скопирована. Вы сами выбираете, кому её отправить.' : 'Board link copied. You choose who receives it.',
    noteCopied: isRussian ? 'Текст скопирован. Выберите канал Колонии сами.' : 'Note copied. Choose the Colony channel yourself.',
    noNote: isRussian ? 'Сначала напишите послание.' : 'Write a note first.',
    shared: isRussian ? 'Открыто системное меню «Поделиться» · получателя выбираете вы.' : 'System share opened · you choose the recipient.',
    downloaded: isRussian ? 'Рисунок сохранён как PNG.' : 'Drawing saved as a PNG.',
    shareFailed: isRussian ? 'Не удалось открыть обмен. Ссылка оставлена в адресной строке.' : 'Sharing was unavailable. The link remains in the address bar.',
    confirmClear: isRussian ? 'Стереть все ваши линии и надписи с этой локальной доски?' : 'Erase all your lines and notes from this local board?',
    sending: isRussian ? 'Отправляю текст · рисунок остаётся в вашем браузере…' : 'Sending the text · the drawing stays in your browser…',
    delivered: isRussian ? 'Получено Колонией · квитанция {id} · ожидает модерации.' : 'Received by the Colony · receipt {id} · awaiting moderation.',
    sendUnavailable: isRussian ? 'Доставка сейчас не наблюдается · текст и рисунок остались локальными.' : 'Delivery is not observed right now · text and drawing remain local.',
    sendRateLimited: isRussian ? 'Слишком много записок с этого входа · попробуйте позже.' : 'Too many notes from this entrance · try again later.',
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function normalisePoint(event) {
    const rect = canvas.getBoundingClientRect();
    return [
      clamp((event.clientX - rect.left) / rect.width, 0, 1),
      clamp((event.clientY - rect.top) / rect.height, 0, 1),
    ];
  }

  function denormalise(point) {
    return [point[0] * cssWidth, point[1] * cssHeight];
  }

  function chalkLine(points, colour, width, seed) {
    if (!points.length) return;
    const scaled = points.map(denormalise);
    context.save();
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = colour;
    context.lineWidth = width;
    context.globalAlpha = 0.78;
    context.beginPath();
    context.moveTo(scaled[0][0], scaled[0][1]);
    for (let index = 1; index < scaled.length; index += 1) {
      const previous = scaled[index - 1];
      const current = scaled[index];
      const midpointX = (previous[0] + current[0]) / 2;
      const midpointY = (previous[1] + current[1]) / 2;
      context.quadraticCurveTo(previous[0], previous[1], midpointX, midpointY);
    }
    if (scaled.length === 1) context.lineTo(scaled[0][0] + 0.1, scaled[0][1] + 0.1);
    context.stroke();

    context.globalAlpha = 0.16;
    context.lineWidth = Math.max(1, width * 0.34);
    for (let pass = 0; pass < 2; pass += 1) {
      context.beginPath();
      scaled.forEach((point, index) => {
        const jitterX = Math.sin((index + 1) * (seed + 3 + pass)) * width * 0.17;
        const jitterY = Math.cos((index + 2) * (seed + 5 + pass)) * width * 0.17;
        if (index === 0) context.moveTo(point[0] + jitterX, point[1] + jitterY);
        else context.lineTo(point[0] + jitterX, point[1] + jitterY);
      });
      context.stroke();
    }
    context.restore();
  }

  function chalkText(text, point, colour, size, angle) {
    const [x, y] = denormalise(point);
    context.save();
    context.translate(x, y);
    context.rotate(angle || 0);
    context.fillStyle = colour;
    context.globalAlpha = 0.82;
    context.font = `${size}px "Chalkboard SE", "Bradley Hand", "Segoe Print", sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const maxWidth = cssWidth * 0.72;
    const words = text.trim().split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;
      if (context.measureText(candidate).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    if (line) lines.push(line);
    lines.slice(0, 4).forEach((value, index) => {
      const offset = (index - (Math.min(lines.length, 4) - 1) / 2) * size * 1.22;
      context.fillText(value, 0, offset);
      context.globalAlpha = 0.11;
      context.fillText(value, 1.1, offset - 0.7);
      context.globalAlpha = 0.82;
    });
    context.restore();
  }

  function drawArrow(from, to, colour) {
    chalkLine([from, to], colour, 1.6, Math.round(from[0] * 100));
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const length = 0.017;
    chalkLine([
      to,
      [to[0] - Math.cos(angle - 0.55) * length, to[1] - Math.sin(angle - 0.55) * length],
    ], colour, 1.6, 11);
    chalkLine([
      to,
      [to[0] - Math.cos(angle + 0.55) * length, to[1] - Math.sin(angle + 0.55) * length],
    ], colour, 1.6, 17);
  }

  function drawSeed() {
    const white = 'rgba(246,240,223,0.55)';
    const gold = 'rgba(246,200,95,0.7)';
    const cyan = 'rgba(115,217,232,0.66)';
    const coral = 'rgba(243,138,119,0.68)';
    const labels = isRussian
      ? ['НАБЛЮДАТЬ', 'ПРЕДСКАЗАТЬ', 'ДЕЙСТВОВАТЬ', 'ПОСЛЕСОСТОЯНИЕ', 'ИЗМЕНИТЬСЯ']
      : ['OBSERVE', 'PREDICT', 'ACT', 'AFTERSTATE', 'REVISE'];
    const nodes = [[0.2,0.34],[0.41,0.2],[0.68,0.26],[0.78,0.57],[0.48,0.72]];
    const colours = [white, gold, cyan, coral, '#c8adffaa'];
    nodes.forEach((point, index) => {
      const radiusX = 0.065;
      const radiusY = 0.045;
      const ring = [];
      for (let step = 0; step <= 28; step += 1) {
        const a = (Math.PI * 2 * step) / 28;
        ring.push([point[0] + Math.cos(a) * radiusX, point[1] + Math.sin(a) * radiusY]);
      }
      chalkLine(ring, colours[index], 1.55, index + 7);
      chalkText(labels[index], point, colours[index], clamp(cssWidth / 78, 10, 16), index % 2 ? -0.025 : 0.018);
      drawArrow(point, nodes[(index + 1) % nodes.length], colours[(index + 1) % nodes.length]);
    });
    chalkText(isRussian ? 'ПРОТИВОРЕЧИЕ ДОЛЖНО ИЗМЕНИТЬ СЛЕДУЮЩИЙ ХОД' : 'CONTRADICTION MUST CHANGE THE NEXT MOVE', [0.5, 0.9], white, clamp(cssWidth / 57, 13, 22), -0.012);
    chalkText(isRussian ? 'оставьте недостающую связь ↗' : 'leave the missing relation ↗', [0.19, 0.78], gold, clamp(cssWidth / 78, 10, 16), 0.035);
  }

  function drawNeurosymbol(action, seed) {
    const [x, y] = denormalise(action.point);
    const size = action.size * Math.min(cssWidth, cssHeight);
    const paint = {
      hypothesis(ctx) {
        ctx.moveTo(0, -0.9); ctx.lineTo(0.82, 0); ctx.lineTo(0, 0.9); ctx.lineTo(-0.82, 0); ctx.closePath();
        ctx.moveTo(0, 0.9); ctx.lineTo(0, 1.25); ctx.moveTo(0, 1.25); ctx.lineTo(-0.4, 1.55); ctx.moveTo(0, 1.25); ctx.lineTo(0.4, 1.55);
      },
      evidence(ctx) {
        ctx.arc(0, 0, 0.92, 0, Math.PI * 2); ctx.moveTo(0.52, 0); ctx.arc(0, 0, 0.52, 0, Math.PI * 2);
        ctx.moveTo(-0.38, 0.03); ctx.lineTo(-0.08, 0.34); ctx.lineTo(0.5, -0.35);
      },
      contradiction(ctx) {
        ctx.rect(-0.92, -0.62, 0.72, 1.24); ctx.rect(0.2, -0.62, 0.72, 1.24);
        ctx.moveTo(-1.04, 0.88); ctx.lineTo(1.04, -0.88);
      },
      memory(ctx) {
        ctx.rect(-0.78, -0.78, 1.56, 1.22); ctx.rect(-0.58, -0.52, 1.56, 1.22); ctx.rect(-0.38, -0.26, 1.56, 1.22);
        ctx.moveTo(-0.08, 0.08); ctx.lineTo(0.78, 0.08); ctx.moveTo(-0.08, 0.4); ctx.lineTo(0.62, 0.4);
      },
      gate(ctx) {
        ctx.moveTo(-0.9, 0.92); ctx.lineTo(-0.9, -0.92); ctx.lineTo(-0.28, -0.92); ctx.lineTo(-0.28, 0.32);
        ctx.moveTo(0.9, 0.92); ctx.lineTo(0.9, -0.92); ctx.lineTo(0.28, -0.92); ctx.lineTo(0.28, 0.32);
        ctx.moveTo(-0.2, 0.58); ctx.lineTo(0.46, 0.58); ctx.moveTo(0.46, 0.58); ctx.lineTo(0.18, 0.3); ctx.moveTo(0.46, 0.58); ctx.lineTo(0.18, 0.86);
      },
      unknown(ctx) {
        ctx.arc(0, 0, 0.96, 0, Math.PI * 2);
        ctx.moveTo(-0.38, -0.28); ctx.bezierCurveTo(-0.3, -0.9, 0.58, -0.88, 0.5, -0.23); ctx.bezierCurveTo(0.46, 0.08, 0.06, 0.08, 0.04, 0.48);
        ctx.moveTo(0.04, 0.72); ctx.lineTo(0.04, 0.76);
      },
    }[action.symbol];
    if (!paint) return;

    for (let pass = 0; pass < 3; pass += 1) {
      context.save();
      context.translate(x + Math.sin(seed + pass * 3) * 0.8, y + Math.cos(seed + pass * 5) * 0.8);
      context.rotate(action.angle || 0);
      context.scale(size, size);
      context.beginPath();
      paint(context);
      context.strokeStyle = action.colour;
      context.lineWidth = pass === 0 ? 0.075 : 0.025;
      context.globalAlpha = pass === 0 ? 0.82 : 0.16;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.stroke();
      context.restore();
    }
  }

  function drawAction(action, index) {
    if (action.type === 'stroke') chalkLine(action.points, action.colour, action.width, index + 31);
    if (action.type === 'note') chalkText(action.text, action.point, action.colour, action.size * Math.min(cssWidth, cssHeight), action.angle);
    if (action.type === 'symbol') drawNeurosymbol(action, index + 53);
  }

  function redraw() {
    context.clearRect(0, 0, cssWidth, cssHeight);
    drawSeed();
    state.actions.forEach(drawAction);
    if (activeStroke) drawAction(activeStroke, state.actions.length);
    undoButton.disabled = state.actions.length === 0;
  }

  function resizeCanvas() {
    const rect = surface.getBoundingClientRect();
    cssWidth = Math.max(1, Math.round(rect.width));
    cssHeight = Math.max(1, Math.round(rect.height));
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssWidth * ratio);
    canvas.height = Math.round(cssHeight * ratio);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    redraw();
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: 1, actions: state.actions.slice(-80) }));
    } catch (_) {
      /* The board remains useful even when storage is unavailable. */
    }
    undoButton.disabled = state.actions.length === 0;
  }

  function cleanAction(candidate) {
    if (!candidate || typeof candidate !== 'object') return null;
    if (candidate.type === 'stroke' && Array.isArray(candidate.points)) {
      const points = candidate.points.slice(0, 180).map((point) => [
        clamp(Number(point[0]) || 0, 0, 1),
        clamp(Number(point[1]) || 0, 0, 1),
      ]);
      if (!points.length) return null;
      return {
        type: 'stroke',
        points,
        colour: palette.includes(candidate.colour) ? candidate.colour : palette[0],
        width: clamp(Number(candidate.width) || 5, 2, 12),
      };
    }
    if (candidate.type === 'note' && typeof candidate.text === 'string') {
      return {
        type: 'note',
        text: candidate.text.trim().slice(0, 220),
        point: [clamp(Number(candidate.point?.[0]) || 0.5, 0.08, 0.92), clamp(Number(candidate.point?.[1]) || 0.5, 0.08, 0.92)],
        colour: palette.includes(candidate.colour) ? candidate.colour : palette[0],
        size: clamp(Number(candidate.size) || 0.026, 0.016, 0.045),
        angle: clamp(Number(candidate.angle) || 0, -0.08, 0.08),
      };
    }
    if (candidate.type === 'symbol' && symbols.includes(candidate.symbol)) {
      return {
        type: 'symbol',
        symbol: candidate.symbol,
        point: [clamp(Number(candidate.point?.[0]) || 0.5, 0.04, 0.96), clamp(Number(candidate.point?.[1]) || 0.5, 0.05, 0.95)],
        colour: palette.includes(candidate.colour) ? candidate.colour : palette[0],
        size: clamp(Number(candidate.size) || 0.058, 0.035, 0.09),
        angle: clamp(Number(candidate.angle) || 0, -0.14, 0.14),
      };
    }
    return null;
  }

  function installActions(actions) {
    if (!Array.isArray(actions)) return false;
    state.actions = actions.slice(-80).map(cleanAction).filter(Boolean);
    save();
    redraw();
    return true;
  }

  function loadLocal() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));
      if (stored?.version === 1) installActions(stored.actions);
    } catch (_) {
      /* Ignore damaged or blocked local storage. */
    }
  }

  function bytesToBase64(bytes) {
    let binary = '';
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64ToBytes(value) {
    const padding = '='.repeat((4 - (value.length % 4)) % 4);
    const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/') + padding);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  }

  async function serialise() {
    const json = JSON.stringify({ version: 1, actions: state.actions.slice(-80) });
    const bytes = new TextEncoder().encode(json);
    if ('CompressionStream' in window) {
      try {
        const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
        return `z.${bytesToBase64(new Uint8Array(await new Response(stream).arrayBuffer()))}`;
      } catch (_) {
        /* A few browsers expose CompressionStream without deflate-raw. */
      }
    }
    return `j.${bytesToBase64(bytes)}`;
  }

  async function deserialise(value) {
    const [kind, payload] = value.split('.', 2);
    if (!payload || !['z', 'j'].includes(kind)) return null;
    let bytes = base64ToBytes(payload);
    if (kind === 'z') {
      if (!('DecompressionStream' in window)) return null;
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    }
    if (bytes.byteLength > 180000) return null;
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  async function makeShareUrl() {
    const encoded = await serialise();
    const url = new URL(window.location.href);
    url.hash = `board=${encoded}`;
    history.replaceState(null, '', url);
    return url.href;
  }

  async function copyText(value) {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
    const helper = document.createElement('textarea');
    helper.value = value;
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.append(helper);
    helper.select();
    document.execCommand('copy');
    helper.remove();
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
    if (state.tool === 'symbol') {
      const symbolCount = state.actions.filter((action) => action.type === 'symbol').length;
      state.actions.push({
        type: 'symbol',
        symbol: state.symbol,
        point: normalisePoint(event),
        colour: state.colour,
        size: 0.058,
        angle: ((symbolCount % 5) - 2) * 0.012,
      });
      state.actions = state.actions.slice(-80);
      save();
      redraw();
      setStatus(copy.symbol);
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    activeStroke = { type: 'stroke', points: [normalisePoint(event)], colour: state.colour, width: state.width };
    redraw();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!activeStroke) return;
    const point = normalisePoint(event);
    const last = activeStroke.points[activeStroke.points.length - 1];
    const distance = Math.hypot(point[0] - last[0], point[1] - last[1]);
    if (distance < 0.0025) return;
    if (activeStroke.points.length < 180) activeStroke.points.push(point);
    redraw();
  });

  function finishStroke(event) {
    if (!activeStroke) return;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    state.actions.push(activeStroke);
    state.actions = state.actions.slice(-80);
    activeStroke = null;
    save();
    redraw();
    setStatus(copy.local);
  }

  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);

  board.querySelectorAll('[data-chalk]').forEach((button) => {
    button.addEventListener('click', () => {
      state.colour = button.dataset.chalk;
      board.querySelectorAll('[data-chalk]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
    });
  });

  widthInput.addEventListener('input', () => { state.width = Number(widthInput.value); });

  symbolInput.addEventListener('change', () => {
    if (symbolInput.value === 'draw') {
      state.tool = 'draw';
      canvas.dataset.tool = 'draw';
      setStatus(copy.freeDrawing);
      return;
    }
    state.tool = 'symbol';
    state.symbol = symbols.includes(symbolInput.value) ? symbolInput.value : symbols[0];
    canvas.dataset.tool = 'symbol';
    setStatus(copy.symbolMode);
  });

  undoButton.addEventListener('click', () => {
    state.actions.pop();
    save();
    redraw();
    setStatus(copy.undone);
  });

  clearButton.addEventListener('click', () => {
    if (state.actions.length && !window.confirm(copy.confirmClear)) return;
    state.actions = [];
    save();
    redraw();
    setStatus(copy.empty);
  });

  messageForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = messageInput.value.trim();
    if (!text) {
      messageInput.focus();
      setStatus(copy.noNote);
      return;
    }
    const noteCount = state.actions.filter((action) => action.type === 'note').length;
    state.actions.push({
      type: 'note',
      text,
      point: [0.5, clamp(0.14 + (noteCount % 4) * 0.18, 0.14, 0.72)],
      colour: state.colour,
      size: 0.027,
      angle: ((noteCount % 3) - 1) * 0.018,
    });
    state.actions = state.actions.slice(-80);
    save();
    redraw();
    setStatus(copy.note);
  });

  sendButton.addEventListener('click', async () => {
    const text = messageInput.value.trim();
    if (!text) {
      messageInput.focus();
      setStatus(copy.noNote);
      return;
    }
    sendButton.disabled = true;
    setStatus(copy.sending);
    try {
      const response = await fetch('/colony/board', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          body: text,
          display_name: nameInput.value.trim(),
          locale: isRussian ? 'ru' : 'en',
          website: honeypot.value,
        }),
      });
      const envelope = await response.json().catch(() => ({}));
      if (response.status === 202 && envelope.receipt_id) {
        messageInput.value = '';
        setStatus(copy.delivered.replace('{id}', envelope.receipt_id.slice(0, 8)));
      } else if (response.status === 429) {
        setStatus(copy.sendRateLimited);
      } else {
        setStatus(copy.sendUnavailable);
      }
    } catch (_) {
      setStatus(copy.sendUnavailable);
    } finally {
      sendButton.disabled = false;
    }
  });

  shareButton.addEventListener('click', async () => {
    try {
      const url = await makeShareUrl();
      const text = messageInput.value.trim() || (isRussian ? 'След для Колонии mind.glass' : 'A trace for the mind.glass Colony');
      if (navigator.share) {
        try {
          await navigator.share({ title: 'mind.glass · Colony blackboard', text, url });
          setStatus(copy.shared);
        } catch (error) {
          if (error?.name === 'AbortError') return;
          await copyText(url);
          setStatus(copy.copied);
        }
      } else {
        await copyText(url);
        setStatus(copy.copied);
      }
    } catch (_) {
      setStatus(copy.shareFailed);
    }
  });

  copyButton.addEventListener('click', async () => {
    const text = messageInput.value.trim();
    if (!text) {
      messageInput.focus();
      setStatus(copy.noNote);
      return;
    }
    await copyText(text);
    setStatus(copy.noteCopied);
  });

  downloadButton.addEventListener('click', () => {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'mind-glass-colony-blackboard.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      setStatus(copy.downloaded);
    }, 'image/png');
  });

  async function loadShared() {
    const match = window.location.hash.match(/^#board=(.+)$/);
    if (!match) return false;
    try {
      const payload = await deserialise(match[1]);
      if (payload?.version === 1 && installActions(payload.actions)) {
        board.scrollIntoView({ block: 'start' });
        setStatus(isRussian ? 'Открыт общий след · сохранён в этом браузере.' : 'Shared trace opened · saved in this browser.');
        return true;
      }
    } catch (_) {
      setStatus(isRussian ? 'Ссылка на доску повреждена; открыта локальная версия.' : 'The board link was damaged; the local version is open.');
    }
    return false;
  }

  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resizeCanvas);
  });
  observer.observe(surface);
  loadLocal();
  loadShared();
  resizeCanvas();
})();
