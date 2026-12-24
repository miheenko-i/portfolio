import React, { useLayoutEffect, useRef } from 'react'
import { BookOpen } from 'lucide-react'
import './stack.css'

function moveCue(event) {
  if (event.pointerType !== 'mouse') return
  const film = event.currentTarget
  const cue = film.lastElementChild
  const size = cue.offsetWidth
  if (!size) return
  const box = film.getBoundingClientRect()
  cue.style.setProperty('--cue-x', Math.min(box.width - size - 10, event.clientX - box.left + 12) + 'px')
  cue.style.setProperty('--cue-y', Math.min(box.height - size - 10, event.clientY - box.top + 12) + 'px')
  cue.toggleAttribute('data-visible', true)
}

export default function WorkStack({ projects, workUrl, list }) {
  const stack = useRef(null)
  useLayoutEffect(() => {
    const root = stack.current
    const cards = Array.from(root.children)
    const videos = cards.map(card => card.querySelector('video'))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const hover = matchMedia('(hover: hover) and (pointer: fine)')
    const menu = document.querySelector('.mobileMenu')
    let frame = 0

    // Sticky cards remain in the viewport even when another card covers them.
    function update() {
      frame = 0
      const rects = cards.map(card => card.getBoundingClientRect())
      const motion = !reduced.matches && !navigator.connection?.saveData
      const preview = list && (root.querySelector('.stackCard:focus-visible') ||
        (hover.matches && root.querySelector('.stackCard:hover')))
      cards.forEach((card, i) => {
        const rect = rects[i]
        const next = rects[i + 1]
        const overlap = next ? Math.max(0, (rect.bottom - next.top) / rect.height) : 0
        const depth = motion && !list ? Math.min(1, overlap * 1.12) : 0
        const value = depth.toFixed(3)
        if (card.style.getPropertyValue('--depth') !== value) card.style.setProperty('--depth', value)
        const video = videos[i]
        if (!video) return
        const visible = rect.top < innerHeight && rect.bottom > 0 && overlap < .8
        if (!video.poster && rect.top < innerHeight + 500 && rect.bottom > -500) video.poster = video.dataset.poster
        const play = motion && visible && !document.hidden && !menu?.open && (!list || card === preview)
        if (play === (video.dataset.active === 'true')) return
        video.dataset.active = play
        if (play) video.play().catch(() => {})
        else video.pause()
      })
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    const section = root.closest('.workSection')
    function measure() {
      const top = list ? section.getBoundingClientRect().top : 0
      const boxes = cards.map(card => card.getBoundingClientRect())
      cards.forEach((card, i) => {
        card.style.setProperty('--card-height', boxes[i].height + 'px')
        // Return links keep the list heading in sight whenever the target fits below it.
        if (list) card.style.setProperty('--row-offset', boxes[i].top - top + 'px')
      })
      request()
    }
    const resize = new ResizeObserver(measure)
    if (list) resize.observe(section)
    cards.forEach(card => resize.observe(card))
    const previewEvents = list ? ['pointerover', 'pointerout', 'focusin', 'focusout'] : []
    previewEvents.forEach(type => root.addEventListener(type, request))
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    document.addEventListener('visibilitychange', request)
    menu?.addEventListener('toggle', request)
    reduced.addEventListener('change', request)
    measure()
    return () => {
      resize.disconnect()
      previewEvents.forEach(type => root.removeEventListener(type, request))
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      document.removeEventListener('visibilitychange', request)
      menu?.removeEventListener('toggle', request)
      reduced.removeEventListener('change', request)
      cancelAnimationFrame(frame)
    }
  }, [list])

  return <div ref={stack} className="workStack" data-layout={list ? 'list' : 'stack'}>
    {projects.map(({ slug, title, headline, summary, discipline, detail, film, image }, index) =>
      <a className="caseCard stackCard" key={slug} id={'work-' + slug}
        style={{ '--level': index, '--preview': 'preview-' + slug }}
        href={workUrl + slug + '/?from=home' + (list ? '&view=list' : '')}>
        <div className="stackFace">
          {list ? <div className="rowCopy">
            <h3>{title}</h3>
            <span className="rowSummary">{headline}</span>
            <span className="eyebrow">{discipline}</span>
            <BookOpen aria-hidden="true" />
          </div> : <div className="stackCopy">
            <div className="stackTop">
              <strong>{title}</strong>
              <span className="eyebrow">{discipline}</span>
            </div>
            <div className="stackStory">
              <h3>{headline}</h3>
              <p>{summary}</p>
            </div>
            <div className="stackFoot">
              <span className="inlineLink"><BookOpen /> View case</span>
              <span>{detail}</span>
            </div>
          </div>}
          <div className="stackFilm" data-art={slug} onPointerMove={list ? undefined : moveCue}
            onPointerLeave={list ? undefined : e => e.currentTarget.lastElementChild.removeAttribute('data-visible')}>
            {film ? <video muted playsInline loop preload="none" data-poster={film.poster} aria-hidden="true">
              <source media="(max-width: 1600px)" src={film.mobile} type="video/mp4" />
              <source src={film.desktop} type="video/mp4" />
            </video> : <img {...image} loading="lazy" alt="" />}
            {!list && <span className="filmCue" aria-hidden="true"><BookOpen /></span>}
          </div>
        </div>
      </a>
    )}
  </div>
}
