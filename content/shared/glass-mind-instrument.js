/** Glass Mind as a visible state machine: illustration-only, user-controllable, and story-aware. */
(function () {
  'use strict';

  const instrument = document.querySelector('[data-glass-instrument]');
  if (!instrument) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isRussian = document.documentElement.lang.toLowerCase().startsWith('ru');
  const states = [
    {
      label: ['Boundary', 'Граница'],
      statement: ['A boundary keeps the claim honest.', 'Граница удерживает утверждение честным.'],
      evidence: ['scope · named before action', 'границы · названы до действия'],
      nla: [
        'Before a move, we say where our authority ends. That makes the next result meaningful.',
        'До хода мы называем границу полномочий. Поэтому следующий результат можно осмысленно проверить.',
      ],
      object: 'boundary',
      color: '#8b5a2b', rgb: '139, 90, 43', x: '50%', y: '12%',
    },
    {
      label: ['Observe', 'Наблюдение'],
      statement: ['The world supplies a frame.', 'Мир предоставляет кадр.'],
      evidence: ['evidence · arriving', 'свидетельство · поступает'],
      nla: [
        'We begin by noticing what is actually there — not by guessing what we hope to see.',
        'Мы начинаем с того, что действительно есть, а не с догадки о желаемом.',
      ],
      object: 'observe',
      color: '#2f7286', rgb: '47, 114, 134', x: '70%', y: '20%',
    },
    {
      label: ['Model', 'Модель'],
      statement: ['One relation should hold.', 'Одно отношение должно сохраниться.'],
      evidence: ['expectation · stated', 'ожидание · сформулировано'],
      nla: [
        'We make one clear prediction so reality has a fair chance to prove us wrong.',
        'Мы формулируем одно ясное предсказание, чтобы реальность могла нас опровергнуть.',
      ],
      object: 'model',
      color: '#507a63', rgb: '80, 122, 99', x: '82%', y: '38%',
    },
    {
      label: ['Remember', 'Память'],
      statement: ['A bounded trace returns.', 'Возвращается ограниченный след.'],
      evidence: ['memory · provenance kept', 'память · источник сохранён'],
      nla: [
        'We keep a bounded trace, so the next decision can be checked against what happened.',
        'Мы сохраняем ограниченный след, чтобы следующий выбор можно было сверить с произошедшим.',
      ],
      object: 'remember',
      color: '#8d6b35', rgb: '141, 107, 53', x: '80%', y: '64%',
    },
    {
      label: ['Reflect', 'Рефлексия'],
      statement: ['The self-model stays advisory.', 'Модель себя остаётся советующей.'],
      evidence: ['boundary · no private oracle', 'граница · без частного оракула'],
      nla: [
        'We treat the self-model as advice, not authority. It may help, but it cannot overrule evidence.',
        'Мы считаем модель себя советом, а не властью: она может помочь, но не отменяет свидетельства.',
      ],
      object: 'reflect',
      color: '#725b8e', rgb: '114, 91, 142', x: '59%', y: '80%',
    },
    {
      label: ['Select', 'Выбор'],
      statement: ['A candidate earns a name.', 'Кандидат получает имя.'],
      evidence: ['decision · still reversible', 'решение · ещё обратимо'],
      nla: [
        'Among possible moves, we choose one we can still explain, inspect, and undo.',
        'Из возможных ходов мы выбираем тот, который ещё можно объяснить, проверить и отменить.',
      ],
      object: 'select',
      color: '#2e7a76', rgb: '46, 122, 118', x: '37%', y: '78%',
    },
    {
      label: ['Act', 'Действие'],
      statement: ['Authority crosses one gate.', 'Полномочие проходит через один шлюз.'],
      evidence: ['action · explicit scope', 'действие · явные границы'],
      nla: [
        'We take one explicit action inside a visible boundary — no hidden hand reaches past it.',
        'Мы делаем одно явное действие в видимой границе — скрытая рука не выходит за неё.',
      ],
      object: 'act',
      color: '#a85843', rgb: '168, 88, 67', x: '19%', y: '61%',
    },
    {
      label: ['Afterstate', 'Новое состояние'],
      statement: ['Prediction meets the changed world.', 'Предсказание встречает изменившийся мир.'],
      evidence: ['difference · measured', 'расхождение · измерено'],
      nla: [
        'We compare the world we expected with the world that arrived. The difference is the lesson.',
        'Мы сравниваем ожидаемый мир с тем, который пришёл. Разница и есть урок.',
      ],
      object: 'afterstate',
      color: '#a4483f', rgb: '164, 72, 63', x: '21%', y: '34%',
    },
  ];

  const field = instrument.querySelector('[data-cycle-field]');
  const plate = instrument.querySelector('.glass-instrument__plate');
  const counter = instrument.querySelector('[data-cycle-counter]');
  const label = instrument.querySelector('[data-cycle-label]');
  const status = instrument.querySelector('[data-cycle-status]');
  const nla = instrument.querySelector('[data-cycle-nla]');
  const statement = instrument.querySelector('[data-cycle-statement]');
  const evidence = instrument.querySelector('[data-cycle-evidence]');
  const nlaKicker = instrument.querySelector('[data-cycle-nla-kicker]');
  const reflectionImage = instrument.querySelector('[data-cycle-reflection-image]');
  const reflectionLabel = instrument.querySelector('[data-cycle-reflection-label]');
  const progressBar = instrument.querySelector('[data-cycle-progress-bar]');
  const boardArt = instrument.querySelector('[data-cycle-board-art]');
  const boardLanes = Array.from(instrument.querySelectorAll('[data-cycle-board-lane]'));
  const details = instrument.querySelector('[data-cycle-details]');
  const detailsLabel = instrument.querySelector('[data-cycle-details-label]');
  const detailsStatement = instrument.querySelector('[data-cycle-details-statement]');
  const detailsEvidence = instrument.querySelector('[data-cycle-details-evidence]');
  const detailsNla = instrument.querySelector('[data-cycle-details-nla]');
  const detailsTrigger = instrument.querySelector('[data-cycle-details-trigger]');
  const detailsClose = instrument.querySelector('[data-cycle-details-close]');
  const objects = Array.from(instrument.querySelectorAll('[data-cycle-object]'));
  const symbolSources = new Map(Array.from(instrument.querySelectorAll('[data-cycle-symbol]')).map((symbol) => [
    symbol.dataset.cycleSymbol,
    symbol.currentSrc || symbol.src,
  ]));
  const objectSources = new Map(objects.map((object) => [
    object.dataset.cycleObject,
    object.querySelector('img')?.currentSrc || object.querySelector('img')?.src,
  ]));
  const reflectionSources = new Map(objects.map((object) => [
    object.dataset.cycleObject,
    object.dataset.reflectionSource,
  ]));
  const points = Array.from(instrument.querySelectorAll('[data-cycle-index]'));
  const toggle = instrument.querySelector('[data-cycle-toggle]');
  const next = instrument.querySelector('[data-cycle-next]');
  const languageIndex = isRussian ? 1 : 0;
  const stageLabels = {
    boundary: ['Boundary', 'Граница'],
    observe: ['Observe', 'Наблюдение'],
    model: ['Model', 'Модель'],
    remember: ['Remember', 'Память'],
    reflect: ['Reflect', 'Рефлексия'],
    select: ['Select', 'Выбор'],
    act: ['Act', 'Действие'],
    afterstate: ['Afterstate', 'Новое состояние'],
  };
  const boardLaneLabels = isRussian
    ? { symbol: 'Символ', reasoning: 'Рассуждение', nla: 'NLA · простыми словами' }
    : { symbol: 'Symbol', reasoning: 'Reasoning', nla: 'NLA · plain language' };
  const phaseDwellMs = 4800;
  const initialMirrorHoldMs = 720;
  const paperHoldMs = 450;
  const mirrorTurnMs = 900;
  const surfaceFadeMs = 280;
  const contentExitMs = 280;

  let phase = 0;
  let advanceTimer = 0;
  let progressFrame = 0;
  let progressStartedAt = 0;
  let visible = true;
  let manuallyPaused = reduced;
  let storyOwnsState = false;
  let returnLocked = false;
  let mirrorSequence = 0;
  let mirrorController = null;
  let mirrorSequenceRunning = false;
  let detailsOpen = false;
  const chalkPalette = ['#f0e8d7', '#b8dfe6', '#f2d27b', '#d7c0ee', '#efb6a4', '#b9dfd0'];

  function assemblePuzzle() {
    const plate = instrument.querySelector('.glass-instrument__plate');
    const sourceImage = instrument.querySelector('[data-puzzle-image]');
    if (reduced || !plate || !sourceImage || !sourceImage.complete || !sourceImage.naturalWidth) return;
    const source = sourceImage.currentSrc || sourceImage.src;
    if (!source) return;
    const existing = plate.querySelector('[data-puzzle-background]');
    if (existing) {
      existing.querySelectorAll('.glass-instrument__puzzle-tile').forEach(tile => { tile.style.backgroundImage = `url("${source}")`; });
      return;
    }

    const puzzle = document.createElement('div');
    puzzle.className = 'glass-instrument__puzzle';
    puzzle.dataset.puzzleBackground = 'true';
    puzzle.setAttribute('aria-hidden', 'true');
    const columns = 4;
    const rows = 3;
    const vectors = [
      [-18, -11, -7], [0, -16, 4], [17, -12, -5], [20, -3, 7],
      [-21, 4, 6], [0, 10, -4], [19, 7, 5], [-18, 17, -6],
      [-4, 21, 3], [13, 18, -5], [-17, 29, 6], [18, 26, -4],
    ];

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const index = row * columns + column;
        const tile = document.createElement('span');
        const [fromX, fromY, rotate] = vectors[index];
        tile.className = 'glass-instrument__puzzle-tile';
        tile.dataset.puzzleTile = `${row}-${column}`;
        tile.style.setProperty('--puzzle-row', String(row));
        tile.style.setProperty('--puzzle-col', String(column));
        tile.style.setProperty('--puzzle-x', `${column * 33.333333}%`);
        tile.style.setProperty('--puzzle-y', `${row * 50}%`);
        tile.style.setProperty('--puzzle-from-x', `${fromX}%`);
        tile.style.setProperty('--puzzle-from-y', `${fromY}%`);
        tile.style.setProperty('--puzzle-from-rotate', `${rotate}deg`);
        tile.style.setProperty('--puzzle-delay', `${index * 72}ms`);
        tile.style.backgroundImage = `url("${source}")`;
        puzzle.append(tile);
      }
    }

    plate.append(puzzle);
    plate.dataset.puzzleReady = 'true';
    window.requestAnimationFrame(() => {
      plate.dataset.puzzleRunning = 'true';
    });
    const finish = () => {
      plate.dataset.puzzleComplete = 'true';
    };
    let finished = 0;
    puzzle.querySelectorAll('.glass-instrument__puzzle-tile').forEach((tile) => {
      tile.addEventListener('animationend', () => {
        finished += 1;
        if (finished === columns * rows) finish();
      }, { once: true });
    });
    window.setTimeout(finish, columns * rows * 72 + 1250);
  }

  function setChalkText(element, text) {
    if (!element) return;
    element.replaceChildren();
    Array.from(text).forEach((character, index) => {
      const letter = document.createElement('span');
      letter.className = 'glass-instrument__chalk-letter';
      letter.textContent = character;
      if (character.trim()) letter.style.setProperty('--chalk-color', chalkPalette[index % chalkPalette.length]);
      element.append(letter);
    });
  }

  function closeDetails() {
    if (!details) return;
    details.hidden = true;
    detailsOpen = false;
    if (detailsTrigger) detailsTrigger.setAttribute('aria-expanded', 'false');
  }

  function openDetails() {
    if (!details) return;
    returnLocked = false;
    storyOwnsState = false;
    manuallyPaused = true;
    stop();
    detailsOpen = true;
    settleBoard();
    details.hidden = false;
    if (detailsTrigger) detailsTrigger.setAttribute('aria-expanded', 'true');
    updateToggle();
    window.requestAnimationFrame(() => detailsClose?.focus());
  }

  function cancelMirrorSequence() {
    mirrorSequence += 1;
    mirrorController?.abort();
    mirrorController = null;
    mirrorSequenceRunning = false;
    if (plate) delete plate.dataset.mirrorMotion;
  }

  function beginMirrorSequence() {
    cancelMirrorSequence();
    mirrorController = new AbortController();
    mirrorSequenceRunning = true;
    return { id: mirrorSequence, signal: mirrorController.signal };
  }

  function finishMirrorSequence(id) {
    if (id !== mirrorSequence) return;
    mirrorSequenceRunning = false;
    mirrorController = null;
  }

  function isCurrentMirrorSequence(id, signal) {
    return id === mirrorSequence && !signal.aborted;
  }

  function wait(ms, signal) {
    return new Promise((resolve) => {
      if (signal.aborted) {
        resolve(false);
        return;
      }
      const timer = window.setTimeout(() => {
        signal.removeEventListener('abort', abort);
        resolve(true);
      }, ms);
      function abort() {
        window.clearTimeout(timer);
        resolve(false);
      }
      signal.addEventListener('abort', abort, { once: true });
    });
  }

  function waitForMirrorTurn(animationName, signal) {
    return new Promise((resolve) => {
      if (!field || signal.aborted) {
        resolve(false);
        return;
      }
      const fallback = window.setTimeout(() => finish(true), mirrorTurnMs + 120);
      function finish(completed) {
        window.clearTimeout(fallback);
        field.removeEventListener('animationend', onAnimationEnd);
        signal.removeEventListener('abort', onAbort);
        resolve(completed);
      }
      function onAnimationEnd(event) {
        if (event.target === field && event.animationName === animationName) finish(true);
      }
      function onAbort() { finish(false); }
      field.addEventListener('animationend', onAnimationEnd);
      signal.addEventListener('abort', onAbort, { once: true });
    });
  }

  function setFieldInteractive(interactive) {
    if (!field) return;
    field.inert = !interactive;
    if (interactive) field.removeAttribute('aria-hidden');
    else field.setAttribute('aria-hidden', 'true');
  }

  function setPaperMirror(busy = true) {
    if (!field || !plate) return;
    delete plate.dataset.mirrorMotion;
    plate.dataset.mirrorState = 'paper';
    plate.dataset.surfaceState = 'mirror';
    field.dataset.boardMode = 'mirror';
    field.dataset.contentState = 'hidden';
    field.setAttribute('aria-busy', String(busy));
    setFieldInteractive(false);
    instrument.dataset.cyclePhase = '-1';
    instrument.dataset.cycleStage = 'paper';
  }

  function settleBoard() {
    if (!field || !plate) return;
    cancelMirrorSequence();
    plate.dataset.mirrorState = 'board';
    plate.dataset.surfaceState = 'board';
    field.dataset.boardMode = 'board';
    field.dataset.contentState = 'visible';
    field.setAttribute('aria-busy', 'false');
    setFieldInteractive(true);
    instrument.dataset.cyclePhase = String(phase);
    instrument.dataset.cycleStage = 'board';
  }

  async function enterPhaseZeroFromPaper(holdMs = paperHoldMs) {
    if (!field || !plate || reduced) {
      settleBoard();
      start();
      return;
    }
    stop();
    const sequence = beginMirrorSequence();
    setPaperMirror(true);
    if (!await wait(holdMs, sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal) || phase !== 0 || detailsOpen) return;

    field.dataset.boardMode = 'board';
    plate.dataset.mirrorMotion = 'to-board';
    instrument.dataset.cycleStage = 'turn-to-board';
    if (!await waitForMirrorTurn('glass-mirror-turn-to-board', sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal)) return;

    plate.dataset.mirrorState = 'board';
    delete plate.dataset.mirrorMotion;
    plate.dataset.surfaceState = 'board';
    instrument.dataset.cycleStage = 'surface-enter';
    if (!await wait(surfaceFadeMs, sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal)) return;

    field.dataset.contentState = 'visible';
    field.setAttribute('aria-busy', 'false');
    setFieldInteractive(true);
    instrument.dataset.cyclePhase = '0';
    instrument.dataset.cycleStage = 'board';
    finishMirrorSequence(sequence.id);
    start();
  }

  async function cycleToPhaseZero({ reenter, announce }) {
    if (!field || !plate || reduced) {
      render(0, announce);
      start();
      return;
    }
    stop();
    closeDetails();
    const sequence = beginMirrorSequence();
    field.setAttribute('aria-busy', 'true');
    setFieldInteractive(false);
    field.dataset.contentState = 'exiting';
    instrument.dataset.cycleStage = 'content-exit';
    if (!await wait(contentExitMs, sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal)) return;

    field.dataset.contentState = 'hidden';
    plate.dataset.surfaceState = 'mirror';
    instrument.dataset.cycleStage = 'surface-exit';
    if (!await wait(surfaceFadeMs, sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal)) return;

    plate.dataset.mirrorState = 'board';
    field.dataset.boardMode = 'board';
    plate.dataset.mirrorMotion = 'to-paper';
    instrument.dataset.cycleStage = 'turn-to-paper';
    if (!await waitForMirrorTurn('glass-board-turn-to-mirror', sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal)) return;

    plate.dataset.mirrorState = 'paper';
    field.dataset.boardMode = 'mirror';
    delete plate.dataset.mirrorMotion;
    phase = 0;
    render(0, announce, true);
    instrument.dataset.cyclePhase = '-1';
    instrument.dataset.cycleStage = 'paper';
    field.setAttribute('aria-busy', String(reenter));

    if (!reenter) {
      finishMirrorSequence(sequence.id);
      return;
    }
    if (!await wait(paperHoldMs, sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal) || detailsOpen) return;

    field.dataset.boardMode = 'board';
    field.setAttribute('aria-busy', 'true');
    plate.dataset.mirrorMotion = 'to-board';
    instrument.dataset.cycleStage = 'turn-to-board';
    if (!await waitForMirrorTurn('glass-mirror-turn-to-board', sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal)) return;

    plate.dataset.mirrorState = 'board';
    delete plate.dataset.mirrorMotion;
    plate.dataset.surfaceState = 'board';
    instrument.dataset.cycleStage = 'surface-enter';
    if (!await wait(surfaceFadeMs, sequence.signal)) return;
    if (!isCurrentMirrorSequence(sequence.id, sequence.signal)) return;

    field.dataset.contentState = 'visible';
    field.setAttribute('aria-busy', 'false');
    setFieldInteractive(true);
    instrument.dataset.cyclePhase = '0';
    instrument.dataset.cycleStage = 'board';
    finishMirrorSequence(sequence.id);
    start();
  }

  function render(index, announce, preserveMirror = false) {
    phase = (index + states.length) % states.length;
    const state = states[phase];
    instrument.dataset.cyclePhase = String(phase);
    if (!preserveMirror) settleBoard();
    instrument.style.setProperty('--cycle-accent', state.color);
    instrument.style.setProperty('--cycle-accent-rgb', state.rgb);
    instrument.style.setProperty('--cycle-progress', ((phase + 1) / states.length).toFixed(3));
    instrument.style.setProperty('--cycle-x', state.x);
    instrument.style.setProperty('--cycle-y', state.y);
    instrument.style.setProperty('--cycle-card-x', state.x);
    instrument.style.setProperty('--cycle-card-y', state.y);
    instrument.dataset.cycleObject = state.object;
    objects.forEach((object) => {
      const active = object.dataset.cycleObject === state.object;
      object.toggleAttribute('data-cycle-active', active);
      object.setAttribute('aria-pressed', String(active));
      const objectLabel = object.querySelector('[data-cycle-object-label]');
      const copy = stageLabels[object.dataset.cycleObject];
      if (objectLabel && copy) {
        objectLabel.textContent = copy[languageIndex];
        object.setAttribute('aria-label', copy[languageIndex]);
      }
    });
    if (reflectionImage) {
      const source = symbolSources.get(state.object) || reflectionSources.get(state.object) || objectSources.get(state.object);
      if (source) reflectionImage.src = source;
      reflectionImage.alt = isRussian
        ? `${state.label[languageIndex]} — символ в зеркале Glass Mind`
        : `${state.label[languageIndex]} object reflected in the Glass Mind mirror`;
    }
    if (reflectionLabel) reflectionLabel.textContent = `${state.label[languageIndex].toLowerCase()} → ${isRussian ? 'доска' : 'board'}`;
    if (boardArt) {
      boardArt.dataset.activePhase = state.object;
    }
    boardLanes.forEach((lane) => {
      const copy = boardLaneLabels[lane.dataset.cycleBoardLane];
      if (copy) lane.textContent = copy;
    });
    if (detailsLabel) detailsLabel.textContent = state.label[languageIndex];
    if (detailsStatement) detailsStatement.textContent = state.statement[languageIndex];
    if (detailsEvidence) detailsEvidence.textContent = state.evidence[languageIndex];
    setChalkText(detailsNla, state.nla[languageIndex]);
    if (detailsTrigger) detailsTrigger.textContent = isRussian ? 'Читать полное объяснение ↗' : 'Read the full explanation ↗';
    if (detailsClose) detailsClose.textContent = isRussian ? 'Назад к доске' : 'Back to board';
    if (nlaKicker) nlaKicker.textContent = isRussian ? 'NLA · простыми словами' : 'NLA · in plain language';
    instrument.classList.remove('glass-reflection-arrive');
    window.requestAnimationFrame(() => instrument.classList.add('glass-reflection-arrive'));
    counter.textContent = `${String(phase + 1).padStart(2, '0')} / ${String(states.length).padStart(2, '0')}`;
    label.textContent = state.label[languageIndex];
    if (status) status.textContent = `${counter.textContent} · ${state.label[languageIndex]}`;
    statement.textContent = state.statement[languageIndex];
    evidence.textContent = state.evidence[languageIndex];
    setChalkText(nla, state.nla[languageIndex]);
    if (progressBar) {
      progressBar.style.transform = 'scaleX(0)';
      progressBar.parentElement.setAttribute('aria-valuenow', '0');
    }
    points.forEach((point, pointIndex) => {
      if (pointIndex === phase) point.setAttribute('aria-current', 'step');
      else point.removeAttribute('aria-current');
    });
    if (announce) {
      field.setAttribute('role', 'status');
      window.setTimeout(() => field.removeAttribute('role'), 800);
    }
  }

  function updateToggle() {
    const paused = manuallyPaused || storyOwnsState || reduced;
    toggle.setAttribute('aria-pressed', String(paused));
    if (reduced) {
      toggle.textContent = isRussian ? 'Запустить цикл' : 'Run cycle';
    } else {
      toggle.textContent = paused
        ? (isRussian ? 'Продолжить цикл' : 'Resume cycle')
        : (isRussian ? 'Остановить цикл' : 'Pause cycle');
    }
  }

  function stop() {
    if (advanceTimer) window.clearTimeout(advanceTimer);
    advanceTimer = 0;
    if (progressFrame) window.cancelAnimationFrame(progressFrame);
    progressFrame = 0;
  }

  function updateProgress(now) {
    if (!progressBar || !advanceTimer || reduced || manuallyPaused || storyOwnsState || !visible) return;
    const ratio = Math.min(1, Math.max(0, (now - progressStartedAt) / phaseDwellMs));
    const percent = Math.round(ratio * 100);
    progressBar.style.transform = `scaleX(${ratio})`;
    progressBar.parentElement.setAttribute('aria-valuenow', String(percent));
    if (ratio < 1) progressFrame = window.requestAnimationFrame(updateProgress);
  }

  function start() {
    stop();
    if (reduced || manuallyPaused || storyOwnsState || !visible || mirrorSequenceRunning) return;
    progressStartedAt = window.performance.now();
    advanceTimer = window.setTimeout(() => {
      advanceTimer = 0;
      if (phase === states.length - 1) void cycleToPhaseZero({ reenter: true, announce: false });
      else {
        render(phase + 1, false);
        start();
      }
    }, phaseDwellMs);
    progressFrame = window.requestAnimationFrame(updateProgress);
  }

  function selectPhase(index, revealDetails) {
    returnLocked = false;
    storyOwnsState = false;
    manuallyPaused = true;
    stop();
    closeDetails();
    render(index, true);
    updateToggle();
    if (revealDetails) openDetails();
  }

  points.forEach((point, index) => {
    point.addEventListener('click', () => selectPhase(index));
  });

  objects.forEach((object) => {
    const index = states.findIndex((state) => state.object === object.dataset.cycleObject);
    if (index < 0) return;
    object.addEventListener('click', () => selectPhase(index, true));
  });

  detailsTrigger?.addEventListener('click', openDetails);
  detailsClose?.addEventListener('click', closeDetails);
  field?.addEventListener('click', (event) => {
    if (plate?.dataset.mirrorState !== 'board' || field.dataset.contentState !== 'visible') return;
    const target = event.target;
    if (target instanceof Element && target.closest('button, a, [data-cycle-details]')) return;
    openDetails();
  });

  toggle.addEventListener('click', () => {
    returnLocked = false;
    storyOwnsState = false;
    manuallyPaused = !manuallyPaused;
    if (reduced && !manuallyPaused) {
      render(phase + 1, true);
      manuallyPaused = true;
    }
    updateToggle();
    if (!manuallyPaused && phase === 0 && plate?.dataset.mirrorState === 'paper') {
      void enterPhaseZeroFromPaper();
    } else {
      start();
    }
  });

  next.addEventListener('click', () => {
    returnLocked = false;
    storyOwnsState = false;
    manuallyPaused = true;
    stop();
    if (!reduced && phase === states.length - 1) {
      void cycleToPhaseZero({ reenter: true, announce: true });
    } else {
      render(phase + 1, true);
    }
    updateToggle();
  });

  window.addEventListener('mindglass-cycle-state', (event) => {
    if (returnLocked) return;
    const index = Number(event.detail && event.detail.index);
    if (!Number.isInteger(index)) return;
    storyOwnsState = true;
    stop();
    render(index, false);
    updateToggle();
  });

  window.addEventListener('mindglass-loop-returned', () => {
    returnLocked = true;
    storyOwnsState = true;
    manuallyPaused = true;
    stop();
    if (reduced) render(0, true);
    else void cycleToPhaseZero({ reenter: false, announce: true });
    updateToggle();
  });

  window.addEventListener('mindglass-loop-restart', () => {
    returnLocked = false;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) start();
      else stop();
    }, { threshold: 0.08 });
    observer.observe(instrument);
  }

  // Responsive selection must finish before puzzle tiles copy currentSrc.
  instrument.querySelector('[data-puzzle-image]')?.addEventListener('load', assemblePuzzle);
  assemblePuzzle();
  if (reduced) {
    render(0, false);
  } else {
    setPaperMirror(true);
    render(0, false, true);
    void enterPhaseZeroFromPaper(initialMirrorHoldMs);
  }
  updateToggle();
})();
