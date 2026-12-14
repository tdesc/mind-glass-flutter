(function () {
  'use strict';

  const THEME_KEY = 'mindglass.theme.v1';
  const root = document.documentElement;
  const pageLang = (root.lang || 'en').toLowerCase();
  const isRussian = pageLang.startsWith('ru');
  const isChinese = pageLang.startsWith('zh');
  const assetPrefix = (isRussian || isChinese) ? '../' : '';
  let storedTheme = null;
  try {
    storedTheme = localStorage.getItem(THEME_KEY);
  } catch (error) {
    // Some local-file/browser privacy modes expose no persistent storage.
  }
  const preferredTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

  function applyTheme(theme) {
    const nextTheme = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;
    const button = document.querySelector('.theme-switch');
    if (button) {
      const nextLabel = nextTheme === 'dark'
        ? (isRussian ? 'Включить светлую тему' : (isChinese ? '使用浅色主题' : 'Use light theme'))
        : (isRussian ? 'Включить тёмную тему' : (isChinese ? '使用深色主题' : 'Use dark theme'));
      button.setAttribute('aria-label', nextLabel);
      button.setAttribute('title', nextLabel);
      button.dataset.theme = nextTheme;
      button.querySelector('[data-theme-icon]').textContent = nextTheme === 'dark' ? '☾' : '☀';
      button.querySelector('[data-theme-label]').textContent = nextTheme === 'dark'
        ? (isRussian ? 'ночь' : (isChinese ? '夜' : 'night'))
        : (isRussian ? 'день' : (isChinese ? '日' : 'day'));
    }
  }

  applyTheme(storedTheme || preferredTheme);

  [
    ['icon', 'image/x-icon', '', `${assetPrefix}assets/brand/favicon-original-v1.ico?v=20260828-logo-original-v1`],
    ['icon', 'image/png', '32x32', `${assetPrefix}assets/brand/favicon-original-32-v1.png?v=20260828-logo-original-v1`],
    ['apple-touch-icon', 'image/png', '180x180', `${assetPrefix}assets/brand/apple-touch-icon-original-v1.png?v=20260828-logo-original-v1`],
  ].forEach(([rel, type, sizes, href]) => {
    const link = document.createElement('link');
    link.rel = rel;
    link.type = type;
    if (sizes) link.sizes = sizes;
    link.href = href;
    link.dataset.mindglassBrand = 'v1';
    document.head.append(link);
  });

  const routes = [
    ['index.html', 'Thought', 'Мысль', '思想', '○'],
    ['threshold.html', 'Threshold', 'Порог', '门槛', '⟡'],
    ['glass-mind.html', 'Glass Mind', 'Glass Mind', 'Glass Mind', '◇'],
    ['society.html', 'Society', 'Общество', '社会', '∷'],
    ['dota-copilot.html', 'Dota 2 Copilot', 'Dota 2 Copilot', 'Dota 2 Copilot', '↗'],
    ['arc-agi-3.html', 'ARC-AGI-3', 'ARC-AGI-3', 'ARC-AGI-3', '▦'],
    ['frontiers.html', 'Frontiers', 'Фронтиры', '前沿', '≋'],
    ['status.html', 'Status', 'Статус', '状态', '·'],
  ];

  function mountShell() {
    const page = location.pathname.split('/').filter(Boolean).pop() || 'index.html';
    let header = document.querySelector('.site-header');
    if (!header) {
      header = document.createElement('header');
      header.className = 'site-header';
      document.body.prepend(header);
      document.body.classList.add('site-shell-injected');
    }
    header.classList.add('site-header--shell');

    const oldBrand = header.querySelector('.brand, .brand-block');
    const brand = document.createElement('a');
    brand.className = 'brand';
    brand.href = 'index.html';
    brand.setAttribute('aria-label', 'mind.glass');
    brand.innerHTML = `<img class="brand-mark" src="${assetPrefix}assets/brand/mind-glass-mark-original-v1.webp" width="40" height="40" alt="" decoding="async" fetchpriority="high"/><span class="brand-word">mind<b>.glass</b></span>`;
    if (oldBrand) oldBrand.replaceWith(brand);
    else header.prepend(brand);

    let nav = header.querySelector('.nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.className = 'nav';
      brand.insertAdjacentElement('afterend', nav);
    }
    nav.className = 'nav nav--site-shell';
    nav.setAttribute('aria-label', isRussian ? 'Основная навигация' : (isChinese ? '主导航' : 'Primary navigation'));
    nav.innerHTML = routes.map(([href, en, ru, zh, mark]) => {
      const active = page === href ? ' class="active" aria-current="page"' : '';
      const label = isRussian ? ru : (isChinese ? zh : en);
      return `<a href="${href}"${active}><i aria-hidden="true">${mark}</i><span>${label}</span></a>`;
    }).join('');

    let tools = header.querySelector('.site-tools');
    if (!tools) {
      tools = document.createElement('div');
      tools.className = 'site-tools';
      header.append(tools);
    }

    const status = header.querySelector('.claim-pill, .header-action');
    if (status && status.parentElement !== tools) tools.append(status);

    const themeButton = document.createElement('button');
    themeButton.className = 'theme-switch';
    themeButton.type = 'button';
    themeButton.innerHTML = '<span data-theme-icon aria-hidden="true"></span><span data-theme-label></span>';
    themeButton.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, nextTheme);
      } catch (error) {
        // The visual switch still works for this page view.
      }
      applyTheme(nextTheme);
    });
    tools.append(themeButton);
    applyTheme(root.dataset.theme);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountShell, { once: true });
  else mountShell();
}());
