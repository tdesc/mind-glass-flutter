(function () {
  'use strict';

  const script = document.currentScript;
  const locale = script?.dataset.locale || document.documentElement.lang || 'en';
  const page = location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  const isRoot = !location.pathname.includes('/ru/') && !location.pathname.includes('/zh/');

  // Language order: current first (bold), others as links.
  const label = { en: 'EN', ru: 'РУ', zh: '中文' };
  const dir = { en: page, ru: 'ru/' + page, zh: 'zh/' + page };
  const current = locale === 'ru' ? 'ru' : (locale === 'zh' ? 'zh' : 'en');
  const order = [current, ...Object.keys(label).filter((k) => k !== current)];

  const switcher = document.createElement('span');
  switcher.className = 'locale-switch';
  switcher.setAttribute('aria-label', current === 'ru' ? 'Выбор языка' : (current === 'zh' ? '语言选择' : 'Language selector'));
  switcher.innerHTML = order
    .map((lang) =>
      lang === current
        ? `<b aria-current="page">${label[lang]}</b>`
        : `<a href="${isRoot ? '' : '../'}${dir[lang]}">${label[lang]}</a>`
    )
    .join('');

  function mount() {
    const nav = document.querySelector('.site-header .nav');
    const header = document.querySelector('.site-header');
    const tools = document.querySelector('.site-header .site-tools');
    if (tools) tools.prepend(switcher);
    else if (nav) nav.append(switcher);
    else if (header) header.append(switcher);
    else {
      const style = document.createElement('style');
      style.textContent = '.locale-switch{position:fixed;top:12px;right:16px;z-index:9999;display:flex;gap:4px;padding:5px;border:1px solid #a89e86;background:rgba(247,242,228,.92);font:600 11px/1.2 monospace;letter-spacing:.08em}.locale-switch a,.locale-switch b{padding:3px 6px;color:#6d685c;text-decoration:none}.locale-switch b{background:#6d685c;color:#fff}';
      document.head.append(style);
      document.body.prepend(switcher);
    }
  }

  async function keepDynamicCopyTranslated() {
    if (current === 'en') return;
    const dictName = current === 'zh' ? 'zh.json' : 'ru.json';
    let dictionary;
    try {
      const response = await fetch(new URL(dictName, script.src));
      dictionary = await response.json();
    } catch (error) {
      console.warn('[mind.glass] dictionary unavailable', dictName, error);
      return;
    }

    const translateNode = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const match = node.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
        if (match?.[2] && dictionary[match[2]]) {
          node.nodeValue = `${match[1]}${dictionary[match[2]]}${match[3]}`;
        }
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script, style')) return;
      for (const name of ['aria-label', 'alt', 'placeholder', 'title']) {
        const value = node.getAttribute(name);
        if (value && dictionary[value]) node.setAttribute(name, dictionary[value]);
      }
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      let textNode;
      while ((textNode = walker.nextNode())) translateNode(textNode);
    };

    translateNode(document.body);
    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes' || mutation.type === 'characterData') translateNode(mutation.target);
        for (const node of mutation.addedNodes) translateNode(node);
      }
    }).observe(document.body, {
      attributes: true,
      attributeFilter: ['aria-label', 'alt', 'placeholder', 'title'],
      characterData: true,
      childList: true,
      subtree: true,
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', keepDynamicCopyTranslated, { once: true });
  else keepDynamicCopyTranslated();
}());
