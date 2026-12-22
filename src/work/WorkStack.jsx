import React, { useEffect, useRef } from 'react'
import { BookOpen } from 'lucide-react'
import './stack.css'

export default function WorkStack({ projects, workUrl }) {
  const stack = useRef(null)
  useEffect(() => {
    const root = stack.current
    const cards = Array.from(root.children)
    const videos = cards.map(card => card.querySelector('video'))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const menu = document.querySelector('.mobileMenu')
    let frame = 0

    // Sticky cards remain in the viewport even when another card covers them.
    function update() {
      frame = 0
      const rects = cards.map(card => card.getBoundingClientRect())
      const motion = !reduced.matches && !navigator.connection?.saveData
      cards.forEach((card, i) => {
        const rect = rects[i]
        const next = rects[i + 1]
        const overlap = next ? Math.max(0, (rect.bottom - next.top) / rect.height) : 0
        const depth = motion ? Math.min(1, overlap * 1.12) : 0
        const value = depth.toFixed(3)
        if (card.style.getPropertyValue('--depth') !== value) card.style.setProperty('--depth', value)
        const video = videos[i]
        if (!video) return
        const visible = rect.top < innerHeight && rect.bottom > 0 && overlap < .8
        if (!video.poster && rect.top < innerHeight + 500 && rect.bottom > -500) video.poster = video.dataset.poster
        const play = motion && visible && !document.hidden && !menu?.open
        if (play === (video.dataset.active === 'true')) return
        video.dataset.active = play
        if (play) video.play().catch(() => {})
        else video.pause()
      })
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    const resize = new ResizeObserver(() => {
      // On short screens let tall cards scroll past the bar until their end is readable.
      for (const card of cards) card.style.setProperty('--card-height', card.offsetHeight + 'px')
      request()
    })
    cards.forEach(card => resize.observe(card))
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    document.addEventListener('visibilitychange', request)
    menu?.addEventListener('toggle', request)
    reduced.addEventListener('change', request)
    request()
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      document.removeEventListener('visibilitychange', request)
      menu?.removeEventListener('toggle', request)
      reduced.removeEventListener('change', request)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={stack} className="workStack">
    {projects.map(({ slug, title, headline, summary, discipline, detail, film, image }, index) =>
      <a className="caseCard stackCard" key={slug} id={'work-' + slug}
        style={{ '--level': index }} href={workUrl + slug + '/?from=home'}>
        <div className="stackFace">
          <div className="stackCopy">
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
          </div>
          <div className="stackFilm" data-art={slug}>
            {film ? <video muted playsInline loop preload="none" data-poster={film.poster} aria-hidden="true">
              <source media="(max-width: 1600px)" src={film.mobile} type="video/mp4" />
              <source src={film.desktop} type="video/mp4" />
            </video> : <img {...image} loading="lazy" alt="" />}
          </div>
        </div>
      </a>
    )}
  </div>
}
