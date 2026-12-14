/** Live English Mentat behind Cloudflare Turnstile. Same-origin /mentat only. */
(function () {
  'use strict';

  const scenarios = {
    work: {
      label: 'Win the room',
      prompt: 'What do you need to say in the room?',
      placeholder: 'I built something complex, but I cannot explain why it matters…',
      title: 'Not: “What is your English level?”',
      question: 'Who is listening, and what should they trust by the end?',
    },
    difficult: {
      label: 'Say the hard thing',
      prompt: 'What are you trying to say without damaging the relationship?',
      placeholder: 'I disagree with this decision, but I do not want to sound hostile…',
      title: 'Not: “Here are ten polite phrases.”',
      question: 'What must remain true between you after you disagree?',
    },
    idea: {
      label: 'Make it travel',
      prompt: 'Which idea becomes smaller when you say it in English?',
      placeholder: 'I can explain why this product matters in Russian, but not in English…',
      title: 'Not: “Translate the whole paragraph.”',
      question: 'What is the one thing they should remember tomorrow?',
    },
  };

  const targetProfiles = {
    learner: {
      label: 'ENGLISH LEARNER',
      title: 'Build range without losing your voice.',
      copy: 'Contrast your L1 patterns with the English move you need next: clearer grammar, stronger retrieval, and one useful artifact.',
      boundary: 'Calibration helps the route. It never invents a CEFR level.',
    },
    native: {
      label: 'NATIVE / NEAR-NATIVE',
      title: 'Stretch fluency into precision.',
      copy: 'The target shifts from basic acquisition to register, rhetoric, technical clarity, audience fit, and deliberate transfer across difficult situations.',
      boundary: 'Native fluency is not a bypass: the mentor still asks for observable work and a useful receipt.',
    },
    bilingual: {
      label: 'BILINGUAL / SWITCHING',
      title: 'Make the switch intentional.',
      copy: 'Use both languages as working material: notice false friends, compress the idea, and choose the English register that carries the intent cleanly.',
      boundary: 'L1 is context for the route, never a score or identity verdict.',
    },
  };

  const buttons = Array.from(document.querySelectorAll('[data-mentat-scenario]'));
  const form = document.querySelector('[data-mentat-form]');
  const input = document.querySelector('[data-mentat-input]');
  const prompt = document.querySelector('[data-scenario-prompt]');
  const mentorTitle = document.querySelector('[data-mentor-title]');
  const mentorQuestion = document.querySelector('[data-mentor-question]');
  const live = document.querySelector('[data-mentat-live]');
  const log = document.querySelector('[data-mentat-log]');
  const statusEl = document.querySelector('[data-mentat-status]');
  const learnerEl = document.querySelector('[data-mentat-learner]');
  const submit = document.querySelector('[data-mentat-submit]');
  const hint = document.querySelector('[data-mentat-hint]');
  const turnstileHost = document.querySelector('[data-mentat-turnstile]');
  const targetButtons = Array.from(document.querySelectorAll('[data-target-option]'));
  const targetLabel = document.querySelector('[data-target-label]');
  const targetTitle = document.querySelector('[data-target-title]');
  const targetCopy = document.querySelector('[data-target-copy]');
  const targetBoundary = document.querySelector('[data-target-boundary]');
  if (!form || !input || !live || !log) return;

  let activeKey = 'work';
  let admitted = false;
  let widgetId = null;
  let sitekey = '';
  let turnstileReady = false;

  window.onloadMentatTurnstile = function () {
    turnstileReady = true;
    mountTurnstile();
  };

  function loadTurnstileScript() {
    if (document.querySelector('script[data-mentat-turnstile-script]')) return;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onloadMentatTurnstile';
    script.async = true;
    script.defer = true;
    script.dataset.mentatTurnstileScript = '';
    document.head.append(script);
  }

  const audition = document.getElementById('audition');
  if (audition && 'IntersectionObserver' in window) {
    const turnstileObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      turnstileObserver.disconnect();
      loadTurnstileScript();
    }, { rootMargin: '50% 0px' });
    turnstileObserver.observe(audition);
  } else {
    loadTurnstileScript();
  }

  function selectTargetProfile(key) {
    const profile = targetProfiles[key];
    if (!profile || !targetLabel || !targetTitle || !targetCopy || !targetBoundary) return;
    targetButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.targetOption === key));
    });
    targetLabel.textContent = profile.label;
    targetTitle.textContent = profile.title;
    targetCopy.textContent = profile.copy;
    targetBoundary.textContent = profile.boundary;
  }

  function selectScenario(key) {
    const scenario = scenarios[key];
    if (!scenario) return;
    activeKey = key;
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.mentatScenario === key));
    });
    prompt.textContent = scenario.prompt;
    input.placeholder = scenario.placeholder;
    if (mentorTitle) mentorTitle.textContent = scenario.title;
    if (mentorQuestion) mentorQuestion.textContent = `“${scenario.question}”`;
  }

  function appendLog(who, text) {
    const item = document.createElement('li');
    item.dataset.who = who;
    const label = document.createElement('span');
    label.textContent = who === 'you' ? 'you' : 'mentat';
    const body = document.createElement('p');
    body.textContent = text;
    item.append(label, body);
    log.append(item);
    live.hidden = false;
    item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function paintEnvelope(envelope) {
    if (!envelope || typeof envelope !== 'object') return;
    const gate = envelope.learner && envelope.learner.current_gate;
    const receipts = envelope.learner && envelope.learner.receipts_count;
    const mode = envelope.envelope_mode || '';
    statusEl.textContent = [
      gate ? `working gate ${gate}` : 'working gate unknown',
      `mode ${mode || '—'}`,
      `receipts ${receipts == null ? 0 : receipts} · CEFR only after a measured exam`,
    ].join(' · ');
    if (envelope.learner && envelope.learner.learner_id && learnerEl) {
      learnerEl.textContent = envelope.learner.learner_id;
    }
  }

  async function api(path, payload) {
    const init = {
      method: payload ? 'POST' : 'GET',
      credentials: 'same-origin',
      headers: { accept: 'application/json' },
    };
    if (payload) {
      init.headers['content-type'] = 'application/json';
      init.body = JSON.stringify(payload);
    }
    const resp = await fetch(path, init);
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const err = new Error(data.error || `http_${resp.status}`);
      err.status = resp.status;
      err.body = data;
      throw err;
    }
    return data;
  }

  function turnstileToken() {
    if (widgetId == null || !window.turnstile) return '';
    return window.turnstile.getResponse(widgetId) || '';
  }

  function resetTurnstile() {
    if (widgetId != null && window.turnstile) window.turnstile.reset(widgetId);
  }

  async function admitIfNeeded() {
    if (admitted) return;
    const token = turnstileToken();
    if (!token) throw new Error('turnstile_required');
    const out = await api('/mentat/admit', { turnstile_token: token });
    admitted = true;
    if (learnerEl) learnerEl.textContent = out.learner_id || '—';
    if (turnstileHost) turnstileHost.hidden = true;
    if (submit) submit.textContent = 'Send to the mentor →';
    if (hint) hint.textContent = 'Session admitted. Same browser cookie. No CEFR without a gate receipt.';
  }

  async function sendTurn(text) {
    const scenario = scenarios[activeKey];
    appendLog('you', text);
    const pageLang = (document.documentElement.lang || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
    const out = await api('/mentat/turn', { text, situation: scenario.label, language: pageLang });
    const envelope = out.envelope || {};
    paintEnvelope(envelope);
    appendLog('mentat', envelope.message || '(no message)');
    if (out.learner_id && learnerEl) learnerEl.textContent = out.learner_id;
  }

  function mountTurnstile() {
    if (!turnstileHost || !sitekey || !window.turnstile || widgetId != null) return;
    turnstileHost.hidden = false;
    widgetId = window.turnstile.render(turnstileHost, {
      sitekey,
      theme: 'light',
      appearance: 'always',
    });
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => selectScenario(button.dataset.mentatScenario));
  });
  targetButtons.forEach((button) => {
    button.addEventListener('click', () => selectTargetProfile(button.dataset.targetOption));
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const scenario = scenarios[activeKey];
    const text = input.value.trim() || scenario.placeholder.replace('…', '.');
    if (submit) submit.disabled = true;
    try {
      await admitIfNeeded();
      await sendTurn(text);
      input.value = '';
    } catch (err) {
      const code = err && err.body && err.body.error;
      appendLog('mentat', code === 'turnstile_required'
        ? 'Complete the Turnstile check first.'
        : code === 'turnstile_failed'
          ? 'Turnstile rejected this request. Refresh and try again.'
          : code === 'rate_limited'
            ? 'Too many attempts from this network. Wait and retry.'
            : 'The mentor did not take that turn. The gate is still on.');
      resetTurnstile();
    } finally {
      if (submit) submit.disabled = false;
    }
  });

  selectScenario(activeKey);
  selectTargetProfile('learner');

  api('/mentat/config').then((cfg) => {
    sitekey = cfg.sitekey || '';
    if (!cfg.turnstile || !sitekey) {
      if (hint) hint.textContent = 'Gate is not configured on this deploy.';
      return;
    }
    if (window.turnstile) {
      turnstileReady = true;
      mountTurnstile();
    }
  }).catch(() => {
    if (hint) hint.textContent = 'Could not reach the mentat gate.';
  });
})();
