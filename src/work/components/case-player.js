export function mountCasePlayer(root) {
  const video = root.querySelector('video');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const listen = (el, name, fn) => el.addEventListener(name, fn, { signal: events.signal });
  const makeButton = name => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'case-player-' + name;
    root.append(button);
    return button;
  };
  const toggle = makeButton('toggle');
  const expand = makeButton('expand');
  const label = video.getAttribute('aria-label') || 'video';
  let visible = false;
  let pausedByUser = false;
  let manualPlay = false;
  let fallback = false;
  const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;
  const isExpanded = () => fallback || fullscreenElement() === root;

  function render() {
    root.classList.toggle('is-playing', !video.paused);
    toggle.setAttribute('aria-label', (video.paused ? 'Play ' : 'Pause ') + label);
    expand.setAttribute('aria-label', isExpanded() ? 'Exit fullscreen' : 'Enter fullscreen');
    root.classList.toggle('is-expanded', isExpanded());
  }

  function sync() {
    const active = isExpanded() || (visible && !fullscreenElement() && !document.querySelector('.case-player.is-windowed'));
    if (events.signal.aborted || !active || document.hidden || pausedByUser || (motion.matches && !manualPlay)) {
      video.pause();
    } else if (video.paused) {
      video.muted = true;
      video.play().catch(render);
    }
    render();
  }

  function windowMode(enabled) {
    fallback = enabled;
    root.classList.toggle('is-windowed', enabled);
    document.dispatchEvent(new Event('casewindowchange'));
  }
  async function fullscreen() {
    if (fallback) {
      windowMode(false);
    } else if (fullscreenElement() === root) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      await exit.call(document);
    } else {
      const request = root.requestFullscreen || root.webkitRequestFullscreen;
      if (!request) return windowMode(true);
      try {
        await request.call(root);
      } catch {
        if (root.isConnected) windowMode(true);
      }
    }
  }

  listen(toggle, 'click', () => {
    pausedByUser = !video.paused;
    manualPlay = !pausedByUser;
    sync();
  });
  listen(expand, 'click', fullscreen);
  listen(root, 'keydown', event => {
    if (event.key === 'Escape' && fallback) windowMode(false);
  });
  listen(video, 'play', render);
  listen(video, 'pause', render);
  listen(motion, 'change', () => { manualPlay = false; sync(); });
  for (const event of ['visibilitychange', 'fullscreenchange', 'webkitfullscreenchange', 'casewindowchange']) {
    listen(document, event, sync);
  }
  // Video preload="none" still downloads every poster. Load nearby stills first.
  const poster = video.dataset.poster;
  let preview;
  if (poster) {
    preview = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        video.poster = poster;
        preview.disconnect();
      }
    }, { rootMargin: '800px 0px' });
    preview.observe(root);
  }
  const observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.01;
    sync();
  }, { threshold: 0.01 });
  observer.observe(root);
  render();
  return () => {
    observer.disconnect();
    preview?.disconnect();
    events.abort();
    if (fallback) windowMode(false);
    video.pause();
    toggle.remove();
    expand.remove();
  };
}
