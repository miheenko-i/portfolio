import React, { useEffect, useRef, useState } from 'react'
import { BookOpen, LayoutGrid, Maximize, Pause, Play } from 'lucide-react'
import { base, Lettering } from '../Interface'
import { duration, fps, timeline } from './reel.json'
import './cover.css'

const length = duration / fps
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-aspect-ratio: 4/5)')
const formatTime = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')

// Extend only the outer pixels into any letterboxing. The film itself stays uncropped.
function extendEdges(video, matte) {
  let frame
  const paint = () => {
    const { videoWidth: w, videoHeight: h, clientWidth, clientHeight } = video
    if (video.readyState < 2 || !w || !h || !clientHeight) return
    const ctx = matte.getContext('2d')
    if (!ctx) return
    const { width, height } = matte
    if (clientWidth / clientHeight > w / h) {
      ctx.drawImage(video, 0, 0, 2, h, 0, 0, width / 2, height)
      ctx.drawImage(video, w - 2, 0, 2, h, width / 2, 0, width / 2, height)
    } else {
      ctx.drawImage(video, 0, 0, w, 2, 0, 0, width, height / 2)
      ctx.drawImage(video, 0, h - 2, w, 2, 0, height / 2, width, height / 2)
    }
  }
  const update = () => {
    paint()
    frame = video.requestVideoFrameCallback(update)
  }
  const resize = new ResizeObserver(paint)
  resize.observe(video)
  video.addEventListener('seeked', paint)
  if (video.requestVideoFrameCallback) frame = video.requestVideoFrameCallback(update)
  else video.addEventListener('timeupdate', paint)
  return () => {
    resize.disconnect()
    video.removeEventListener('seeked', paint)
    if (frame != null) video.cancelVideoFrameCallback(frame)
    video.removeEventListener('timeupdate', paint)
  }
}

export default function Cover({ getCard, workUrl }) {
  const root = useRef(null)
  const player = useRef(null)
  const matte = useRef(null)
  const [vertical, setVertical] = useState(portrait.matches)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(() => reduced.matches || !!navigator.connection?.saveData)
  const [reading, setReading] = useState(false)
  const [time, setTime] = useState(() => {
    const slug = new URLSearchParams(location.search).get('reel')
    return (timeline.find(item => item.slug === slug)?.frame || 0) / fps
  })
  const position = useRef(time)
  const current = timeline.findLast(item => item.frame <= Math.round(time * fps))
  const card = getCard(current.slug)
  const file = base + 'reel/' + (vertical ? 'portrait' : 'wide')

  useEffect(() => extendEdges(player.current, matte.current), [vertical])

  useEffect(() => {
    let onScreen = false
    const menu = document.querySelector('.mobileMenu')
    const sync = () => setVisible(onScreen && !document.hidden && !menu.open)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= .15
      sync()
    }, { threshold: .15 })
    const rotate = () => setVertical(portrait.matches)
    const motion = () => setPaused(reduced.matches)
    observer.observe(root.current)
    document.addEventListener('visibilitychange', sync)
    menu.addEventListener('toggle', sync)
    portrait.addEventListener('change', rotate)
    reduced.addEventListener('change', motion)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      menu.removeEventListener('toggle', sync)
      portrait.removeEventListener('change', rotate)
      reduced.removeEventListener('change', motion)
    }
  }, [])

  useEffect(() => {
    const el = player.current
    if (visible && !paused && !reading) {
      el.play().catch(error => {
        if (error.name !== 'AbortError') setPaused(true)
      })
    } else el.pause()
    return () => el.pause()
  }, [visible, paused, reading, vertical])

  function track(value) {
    position.current = value
    setTime(value)
  }

  async function expand() {
    const el = player.current
    const top = window.scrollY
    el.controls = true
    function reset() {
      el.controls = false
      setPaused(el.paused)
      el.removeEventListener('fullscreenchange', exit)
      el.removeEventListener('webkitendfullscreen', reset)
      window.scrollTo({ top, behavior: 'instant' })
    }
    function exit() {
      if (!document.fullscreenElement) reset()
    }
    try {
      if (el.requestFullscreen) {
        el.addEventListener('fullscreenchange', exit)
        await el.requestFullscreen()
      } else {
        el.addEventListener('webkitendfullscreen', reset)
        el.webkitEnterFullscreen()
      }
    } catch {
      reset()
      window.open(el.currentSrc || el.src, '_blank', 'noopener')
    }
  }

  return (
    <header ref={root} className="cover" data-section="intro">
      <div className="coverArt" data-art={card.slug}>
        <canvas ref={matte} width="160" height="160" aria-hidden="true" />
        <video key={file} ref={player} src={file + '.mp4'} poster={file + '.webp'}
          muted loop playsInline preload="none" aria-label="Ilia Mikheenko design reel"
          onLoadedMetadata={e => { if (position.current) e.currentTarget.currentTime = position.current }}
          onTimeUpdate={e => { if (e.currentTarget.readyState) track(e.currentTarget.currentTime) }} />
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
          <p>I build my own products, too. As your design partner, I’ll ask why, speak up and stay involved after launch to learn what works.</p>
          <a className="inlineLink" href="#work"><LayoutGrid /> Selected work</a>
        </div>
        <div className="reelPlayer">
          <div className="reelCaption">
            <a className="inlineLink reelCase" href={workUrl + card.slug + '/?from=reel'}
              onPointerEnter={e => { if (e.pointerType === 'mouse') setReading(true) }}
              onPointerLeave={() => setReading(false)}
              onFocus={() => setReading(true)} onBlur={() => setReading(false)}>
              <BookOpen /> <span key={card.slug}>{card.title}</span>
            </a>
            <span>{formatTime(time)} / {formatTime(length)}</span>
          </div>
          <div className="reelTransport">
            <button type="button" aria-label={paused ? 'Play reel' : 'Pause reel'} title={paused ? 'Play reel' : 'Pause reel'}
              onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
            <input type="range" min="0" max={length} step="0.1" aria-label="Reel position"
              aria-valuetext={formatTime(time)} value={time} style={{ '--played': time / length * 100 + '%' }}
              onChange={e => {
                const value = e.currentTarget.valueAsNumber
                if (!player.current.readyState) player.current.preload = 'auto'
                player.current.currentTime = value
                track(value)
              }} />
            <button type="button" aria-label="Full screen" title="Full screen" onClick={expand}><Maximize /></button>
          </div>
        </div>
      </div>
    </header>
  )
}
