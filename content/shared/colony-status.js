const root = document.documentElement;
const isRussian = (root.lang || 'en').toLowerCase().startsWith('ru');
const text = isRussian ? {
  observed: 'наблюдается', waiting: 'последняя квитанция', unavailable: 'не наблюдается', unavailableDetail: 'хранилище не подтвердило данные',
  emptyPaths: 'Пока нет наблюдаемых переходов.', emptyMessages: 'Публичных сообщений пока нет. Pending-сообщение не показывается молча.',
  anonymous: 'анонимный посетитель', requests: 'запросов',
} : {
  observed: 'observed', waiting: 'latest edge receipt', unavailable: 'not observed', unavailableDetail: 'the aggregate store did not attest data',
  emptyPaths: 'No document traffic observed yet.', emptyMessages: 'No public notes yet. A pending note is not silently shown.',
  anonymous: 'anonymous visitor', requests: 'requests',
};

const observation = document.querySelector('[data-observation-state]');

function number(value) {
  return Number.isFinite(Number(value)) ? new Intl.NumberFormat(isRussian ? 'ru-RU' : 'en-US').format(Number(value)) : '—';
}

function setObservation(status, detail) {
  observation.dataset.observationState = status;
  observation.querySelector('[data-status-label]').textContent = status === 'observed' ? text.observed : text.unavailable;
  observation.querySelector('[data-status-time]').textContent = detail;
}

function renderStatus(data) {
  if (!data || data.status !== 'observed') {
    setObservation('not_observed', text.unavailableDetail);
    return;
  }
  const date = new Date(data.observed_at);
  setObservation('observed', `${text.waiting} · ${date.toLocaleTimeString(isRussian ? 'ru-RU' : 'en-US', { hour: '2-digit', minute: '2-digit' })}`);
  document.querySelector('[data-visits-24]').textContent = number(data.visits?.last_24h);
  document.querySelector('[data-visits-7]').textContent = number(data.visits?.last_7d);
  document.querySelector('[data-mcp-24]').textContent = number(data.mcp?.last_24h?.requests);
  document.querySelector('[data-mcp-connector]').textContent = number(data.mcp?.last_24h?.by_surface?.connector);
  document.querySelector('[data-mcp-mentat]').textContent = number(data.mcp?.last_24h?.by_surface?.mentat_bridge);
  const cursorNode = document.querySelector('[data-mcp-cursor]');
  if (cursorNode) cursorNode.textContent = number(data.mcp?.last_24h?.by_surface?.cursor_cloud);
  document.querySelector('[data-mcp-errors]').textContent = number(data.mcp?.last_24h?.errors);
  document.querySelector('[data-mcp-429]').textContent = number(data.mcp?.last_24h?.rate_limited);
  document.querySelector('[data-mcp-latency]').textContent = data.mcp?.last_24h?.average_latency_ms == null ? '—' : `${number(data.mcp.last_24h.average_latency_ms)} ms`;
  document.querySelector('[data-board-received]').textContent = number(data.board?.received_last_7d);
  document.querySelector('[data-board-published]').textContent = number(data.board?.published_total);
  const paths = document.querySelector('[data-status-paths]');
  paths.replaceChildren();
  const rows = data.visits?.top_paths_7d || [];
  if (!rows.length) {
    const item = document.createElement('li');
    item.className = 'status-empty';
    item.textContent = text.emptyPaths;
    paths.append(item);
  } else {
    rows.forEach((row) => {
      const item = document.createElement('li');
      const path = document.createElement('span');
      const count = document.createElement('strong');
      path.textContent = row.path;
      count.textContent = `${number(row.requests)} ${text.requests}`;
      item.append(path, count);
      paths.append(item);
    });
  }
}

function renderMessages(data) {
  const host = document.querySelector('[data-status-messages]');
  host.replaceChildren();
  if (!data || data.status !== 'observed' || !data.messages?.length) {
    const empty = document.createElement('p');
    empty.className = 'status-empty';
    empty.textContent = text.emptyMessages;
    host.append(empty);
    return;
  }
  data.messages.forEach((message) => {
    const note = document.createElement('blockquote');
    note.className = 'status-message';
    const body = document.createElement('p');
    const footer = document.createElement('footer');
    body.textContent = message.body;
    footer.textContent = `${message.display_name || text.anonymous} · visitor-supplied, unverified`;
    note.append(body, footer);
    host.append(note);
  });
}

Promise.all([
  fetch('/colony/status', { headers: { accept: 'application/json' } }).then((response) => response.json()),
  fetch('/colony/board?limit=8', { headers: { accept: 'application/json' } }).then((response) => response.json()),
]).then(([status, board]) => {
  renderStatus(status);
  renderMessages(board);
}).catch(() => {
  setObservation('not_observed', text.unavailableDetail);
  renderMessages(null);
});
