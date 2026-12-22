import './transitions.css'

const work = import.meta.env.BASE_URL + 'work/'
function caseSlug(url) {
  if (!url?.pathname.startsWith(work)) return ''
  return url.pathname.slice(work.length).split('/')[0]
}

function pair(transition, oldUrl, newUrl) {
  if (!transition) return
  // A skipped transition (e.g. a rotation during navigation) rejects ready, not the navigation.
  transition.ready.catch(() => {})
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    transition.skipTransition()
    return
  }
  const from = oldUrl && new URL(oldUrl)
  const to = newUrl && new URL(newUrl)
  const previous = caseSlug(from)
  const next = caseSlug(to)
  const root = document.documentElement
  root.toggleAttribute('data-return', !!previous && !next)

  // Do not match unrelated thumbnails, e.g. "Next project" far below the fold.
  const project = next || previous
  const reel = (next ? to : from)?.searchParams.get('from') === 'reel'
  const selector = project && '[data-art="' + CSS.escape(project) + '"]'
  const art = selector && [...document.querySelectorAll(selector)].find(el => {
    if (el.classList.contains('coverArt') !== reel && !el.classList.contains('project-frame')) return false
    const rect = el.getBoundingClientRect()
    return rect.top < innerHeight && rect.bottom > 0
  })
  if (art) art.style.viewTransitionName = 'project'
  function clear() {
    if (art) art.style.viewTransitionName = ''
    root.removeAttribute('data-return')
  }
  transition.finished.then(clear, clear)
}

window.addEventListener('pageswap', event => {
  pair(event.viewTransition, location.href, event.activation?.entry.url)
})
window.addEventListener('pagereveal', event => {
  pair(event.viewTransition, window.navigation?.activation?.from?.url, location.href)
})
