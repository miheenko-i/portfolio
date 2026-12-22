import React, { useEffect, useRef, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { BookOpen, LayoutGrid } from 'lucide-react'
import { base, Lettering } from '../Interface'
import './cover.css'

const duration = 3000
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const tags = {
  homesmile: 'Web & mobile',
  'zyxel-keenetic': 'Product design',
  'online-banking': 'Fintech UX',
  belka: 'Web & motion',
  intosquare: 'Design tool',
  intana: 'Slide design',
}

function Background({ card, active, playing }) {
  const player = useRef(null)
  const { desktop, mobile, poster } = card.reel
  useEffect(() => {
    const el = player.current
    if (active && playing) el.play().catch(() => {}) // The poster stays visible if autoplay is blocked.
    else el.pause()
    return () => el.pause()
  }, [active, playing])
  return <video ref={player} muted loop playsInline preload="none" poster={poster}
    className={card.slug} data-current={active}>
    <source media="(max-width: 1024px)" src={mobile} type="video/mp4" />
    <source src={desktop} type="video/mp4" />
  </video>
}

function useReel(api, root, initial) {
  const [current, setCurrent] = useState(Math.max(0, initial))
  const [pinned, pin] = useState(initial >= 0)
  const [visible, setVisible] = useState(false)
  const [paused, pause] = useState(() => reduced.matches || !!navigator.connection?.saveData)
  const [dragging, setDragging] = useState(false)
  const playing = visible && !paused

  useEffect(() => {
    let onScreen = false
    const menu = document.querySelector('.mobileMenu')
    const update = () => setVisible(onScreen && !document.hidden && !menu.open)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= .15
      update()
    }, { threshold: .15 })
    const changed = () => pause(reduced.matches)
    observer.observe(root.current)
    document.addEventListener('visibilitychange', update)
    menu.addEventListener('toggle', update)
    reduced.addEventListener('change', changed)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      menu.removeEventListener('toggle', update)
      reduced.removeEventListener('change', changed)
    }
  }, [root])

  useEffect(() => {
    if (!api) return
    const grab = () => setDragging(true)
    const update = () => {
      setDragging(false)
      if (!pinned && !api.slidesInView().includes(current)) setCurrent(api.selectedScrollSnap())
    }
    api.on('pointerDown', grab).on('pointerUp', update).on('settle', update).on('reInit', update)
    return () => {
      api.off('pointerDown', grab).off('pointerUp', update).off('settle', update).off('reInit', update)
    }
  }, [api, current, pinned])

  // Only the visible cards rotate. The strip itself never moves without input.
  useEffect(() => {
    if (!api || !playing || pinned || dragging) return
    const line = api.slideNodes()[current].querySelector('.timeLine')
    const clock = line.animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration, fill: 'forwards' })
    clock.onfinish = () => {
      const visible = api.slidesInView().sort((a, b) =>
        api.slideNodes()[a].getBoundingClientRect().left - api.slideNodes()[b].getBoundingClientRect().left)
      setCurrent(visible[(visible.indexOf(current) + 1) % visible.length] ?? api.selectedScrollSnap())
    }
    return () => {
      clock.onfinish = null
      clock.cancel()
    }
  }, [api, playing, current, pinned, dragging])

  function choose(index) {
    pause(pinned && current === index && !paused)
    pin(true)
    setCurrent(index)
  }
  return { current, choose, playing, pinned, paused }
}

export default function Cover({ projects, workUrl }) {
  const root = useRef(null)
  const [initial] = useState(() => {
    const requested = new URLSearchParams(location.search).get('reel')
    return projects.findIndex(card => card.slug === requested)
  })
  const [viewport, api] = useEmblaCarousel({
    align: 'start', loop: true, duration: 28, inViewThreshold: .6, startIndex: Math.max(0, initial),
    breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
  })
  const { current, choose, playing, pinned, paused } = useReel(api, root, initial)
  const previous = useRef(current)
  useEffect(() => { previous.current = current }, [current])
  const wheelUntil = useRef(0)
  const wheel = e => {
    const x = e.shiftKey ? e.deltaY : e.deltaX
    if (e.ctrlKey || !x || (!e.shiftKey && Math.abs(e.deltaY) >= Math.abs(x))) return
    if (e.timeStamp > wheelUntil.current && Math.abs(x) > 2) {
      if (x > 0) api?.scrollNext()
      else api?.scrollPrev()
    }
    wheelUntil.current = e.timeStamp + 180
  }
  const keyboard = e => {
    if (!api || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
    e.preventDefault()
    const slides = api.slideNodes()
    const next = slides.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : -1)
    slides[(next + slides.length) % slides.length].focus({ preventScroll: true })
  }
  const activeCard = projects[current]
  return (
    <header ref={root} className="cover" data-section="intro" data-pinned={pinned}>
      <div className="coverArt" data-art={activeCard.slug} aria-hidden="true">
        {[...new Set([previous.current, current])].map(i =>
          <Background key={projects[i].slug} card={projects[i]} active={i === current} playing={playing} />)}
      </div>
      <div className="coverStage">
        <h1 aria-label="Ilia Mikheenko">
          <Lettering text="Ilia" />
          <a className="headshot" href="#experience" aria-label="About Ilia Mikheenko">
            <img src={base + 'hero-background.jpg'} alt="Ilia Mikheenko" fetchPriority="high" />
          </a>
          <Lettering text="Mikheenko" />
        </h1>
      </div>
      <div className="coverIndex">
        <div className="signature">
          <p>I design products, websites, brands and presentations. I also build my own software.</p>
          {pinned
            ? <a className="inlineLink reelCase" href={workUrl + activeCard.slug + '/?from=reel'}>
              <BookOpen /> View {activeCard.slug === 'zyxel-keenetic' ? 'Keenetic' : activeCard.title}
            </a>
            : <a className="inlineLink" href="#work"><LayoutGrid /> Selected work</a>}
        </div>
        <nav aria-label="Featured projects" className="coverProjects" ref={viewport} onWheel={wheel}>
          <div className="reelTrack" onKeyDown={keyboard}>
            {projects.map((card, i) => (
              <button type="button" key={card.slug} className="coverChoice" id={'reel-' + card.slug}
                data-current={i === current} aria-pressed={pinned && current === i}
                title={pinned && current === i && !paused ? 'Pause preview' : 'Play preview'}
                onClick={() => choose(i)}>
                <img {...card.image} alt="" sizes="160px" draggable="false" />
                <span className="timeTrack"><span className="timeLine" /></span>
                <span className="choiceTitle">{card.slug === 'zyxel-keenetic' ? 'Keenetic' : card.title}</span>
                <span className="choiceTag">{tags[card.slug] || card.discipline}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}
