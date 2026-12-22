// Shared with the offline case. Shortcuts are scoped to the focused example.
export function mountHotkeysDemo(root) {
  const events = new AbortController();
  const opts = { signal: events.signal };
  const mac = /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform);
  const status = root.querySelector('[role="status"]');
  const labels = { top: 'Aligned along the top.', space: 'Spaced evenly.', reset: 'Original positions restored.' };
  const timers = new Map();

  function run(action) {
    const button = root.querySelector('[data-action="' + action + '"]');
    if (action === 'reset') {
      root.removeAttribute('data-top');
      root.removeAttribute('data-space');
    } else {
      root.setAttribute('data-' + action, '');
    }
    status.textContent = root.hasAttribute('data-top') && root.hasAttribute('data-space')
      ? 'All three objects are aligned and spaced evenly.' : labels[action];
    button.setAttribute('data-down', '');
    clearTimeout(timers.get(button));
    timers.set(button, setTimeout(() => button.removeAttribute('data-down'), 185));
  }

  root.querySelectorAll('[data-modifier]').forEach(key => { key.textContent = mac ? 'Option' : 'Alt'; });
  root.querySelectorAll('[data-action]').forEach(button => {
    button.addEventListener('click', () => run(button.dataset.action), opts);
  });
  root.addEventListener('keydown', event => {
    if (!event.shiftKey || !event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const action = { KeyT: 'top', KeyH: 'space' }[event.code];
    if (action) {
      event.preventDefault();
      if (!event.repeat) run(action);
    }
  }, opts);
  return () => {
    events.abort();
    timers.forEach(clearTimeout);
  };
}
