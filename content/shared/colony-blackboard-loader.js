const board = document.querySelector('[data-colony-board]');

if (board) {
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    import('./colony-blackboard.js');
  };

  if (window.location.hash.startsWith('#board=')) {
    start();
  } else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    }, { rootMargin: '100% 0px' });
    observer.observe(board);
  } else {
    start();
  }
}
