import React, { useEffect, useRef, useState } from 'react'
import { Linkedin, Mail, Globe, Check, Copy, X, Menu, MapPin, LayoutGrid, ChevronUp, Send, MessageCircle } from 'lucide-react'
import { masthead } from './masthead'

export const base = import.meta.env.BASE_URL
export const email = 'mobile.mih@gmail.com'
const linkedIn = 'https://www.linkedin.com/in/miheenko/'
const channels = [
  { title: 'Telegram', href: 'https://t.me/miheenko', icon: Send },
  { title: 'WhatsApp', href: 'https://wa.me/m1heenko', icon: MessageCircle },
  { title: 'LinkedIn', href: linkedIn, icon: Linkedin },
]
const maps = 'https://www.google.com/maps/search/?api=1&query=Batumi%2C%20Georgia'
const time = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tbilisi', hour: '2-digit', minute: '2-digit',
})

export function Location() {
  const [now, setNow] = useState(() => time.format(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setNow(time.format(new Date())), 10000)
    return () => clearInterval(timer)
  }, [])
  return <a className="location" href={maps} target="_blank" rel="noreferrer">
    <MapPin size={16} /> Batumi, Georgia <time>{now}</time>
  </a>
}

// Keep whole words together, including while individual letters are entering.
export function Lettering({ text }) {
  let index = 0
  return <span aria-hidden="true" className="lettering">{text.split(' ').map((word, i) =>
    <React.Fragment key={i}>{i > 0 && ' '}<span className="word">{Array.from(word, char =>
      <span key={index} style={{ '--delay': (index++ * 23) + 'ms' }}>{char}</span>
    )}</span></React.Fragment>
  )}</span>
}

export function SectionTitle({ children }) {
  return <h2 className="sectionTitle" data-enter="" aria-label={children}><Lettering text={children} /></h2>
}

export function useEntrance(group) {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('entered')
          observer.unobserve(entry.target)
        }
      }
    }, { rootMargin: '0px 0px -4% 0px' })
    const elements = document.querySelectorAll('[data-enter]:not(.entered)')
    elements.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [group])
}

export function jumpToFragment() {
  const id = location.hash.slice(1)
  if (!id) return
  const target = document.getElementById(id)
  if (!target) return
  if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && window.scrollY) return
  target.scrollIntoView({ behavior: 'instant' })
  if (target.matches('a')) target.focus({ preventScroll: true, focusVisible: false })
}

export function Brand() {
  return <a className="brand" href={base} aria-label="Ilia Mikheenko, home">
    <span className="brandText"><span>Ilia</span> <span>Mikheenko</span></span>
  </a>
}

function MenuLinks({ archive, close }) {
  const items = [
    ['Work', archive ? base + 'work/' : '#work'],
    ['Experience', base + '#experience'],
    ['Skills', base + '#skills'],
    ['Contact', '#contact'],
  ]
  return <>{items.map(([text, href]) =>
    <a key={text} href={href} onClick={close} className="navLink" data-nav={text.toLowerCase()}>{text}</a>
  )}</>
}

export function Navigation({ archive }) {
  const dialog = useRef(null)
  const header = useRef(null)
  useEffect(() => {
    const bar = header.current
    const sections = Array.from(document.querySelectorAll('[data-section]'))
    let frame
    const sync = () => {
      frame = 0
      mast?.sync()
      const section = sections.filter(el => el.getBoundingClientRect().top <= innerHeight * .33).at(-1)
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const active = bottom ? 'contact' : section?.dataset.section
      for (const link of bar.querySelectorAll('[data-nav]')) {
        if (link.dataset.nav === active) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      }
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(sync) }
    const mast = archive ? null : masthead(bar, request)
    sync()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      mast?.destroy()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      cancelAnimationFrame(frame)
    }
  }, [archive])

  const close = () => dialog.current.close()
  return (
    <header className={archive ? 'topbar compact' : 'topbar'} ref={header}>
      <div className="brandArea">
        <Brand /><span className="brandRole">Multidisciplinary Designer</span>
      </div>
      <Location />
      <nav aria-label="Main" className="desktopNav"><MenuLinks archive={archive} /></nav>
      <div className="navTools">
        <a className="inlineLink" href={linkedIn} target="_blank" rel="noreferrer"><Linkedin /> LinkedIn</a>
        <a className="inlineLink" href={'mailto:' + email}><Mail /> Email me</a>
      </div>
      <button className="menuButton" type="button" aria-label="Open menu" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}><Menu /></button>
      <dialog className="mobileMenu" ref={dialog} aria-label="Navigation"
        onClick={e => { if (e.target === dialog.current) close() }}>
        <div>
          <div className="menuHead">
            <Brand />
            <button type="button" aria-label="Close menu" onClick={close}><X /></button>
          </div>
          <nav aria-label="Mobile"><MenuLinks archive={archive} close={close} />
            {!archive && <a className="navLink" href={base + 'work/'}>All work <LayoutGrid /></a>}
          </nav>
          <Location />
          <div className="menuContact">
            <a className="inlineLink" href={'mailto:' + email}><Mail /> {email}</a>
            <a className="inlineLink" href={linkedIn} target="_blank" rel="noreferrer"><Linkedin /> LinkedIn</a>
          </div>
        </div>
      </dialog>
    </header>
  )
}

function CopyAddress() {
  const [status, setStatus] = useState('')
  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 2400)
    return () => clearTimeout(timer)
  }, [status])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Copied')
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(document.getElementById('email'))
      setStatus('Email selected')
    }
  }
  return <button type="button" className="copy" onClick={copy} title="Copy email address" aria-label="Copy email address">
    {status === 'Copied' ? <Check /> : <Copy />}
    <span role="status">{status}</span>
  </button>
}

export function Contact() {
  return (
    <footer id="contact" className="contact" data-section="contact">
      <div className="contactHead">
        <h2 className="eyebrow">Contact</h2>
        <Location />
      </div>
      <div className="contactMain" data-enter="">
        <p>Have a project in mind?</p>
        <div className="emailRow">
          <a id="email" href={'mailto:' + email}>{email}</a>
          <CopyAddress />
        </div>
        <nav className="channels" aria-label="Contact Ilia">
          {channels.map(({ title, href, icon: Icon }) =>
            <a key={title} href={href} target="_blank" rel="noreferrer">
              <Icon /><span>{title}</span>
            </a>)}
        </nav>
      </div>
      <div className="contactFoot">
        <a href="https://new.omburo.com/" target="_blank" rel="noreferrer" className="inlineLink"><Globe /> ombüro</a>
        <a href="#top" className="inlineLink">Back to top <ChevronUp /></a>
      </div>
    </footer>
  )
}
