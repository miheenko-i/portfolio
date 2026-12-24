import React, { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { BookOpen, Layers, LayoutGrid, List, FileClock, UserRound } from 'lucide-react'
import listing from 'virtual:listing'
import { productStories } from '../cases'
import { resolveMedia } from './paths'
import { base, Lettering, SectionTitle, useEntrance } from '../Interface'
import Cover from './Cover'
import WorkStack from './WorkStack'
import { timeline } from './reel.json'
import './work.css'

export const workUrl = base + 'work/'
const cards = resolveMedia(listing)
const categories = ['all', 'products', 'websites', 'branding']
const reel = [...new Set(timeline.map(entry => entry.slug))]
const selected = ['homesmile', 'belka', 'intana', 'intosquare', 'zyxel-keenetic', 'online-banking', 'kicks-spy']
if (import.meta.env.MODE === 'drafts' && cards.some(c => c.slug === 'everworker')) selected.unshift('everworker')
const getCard = slug => cards.find(card => card.slug === slug)
const caseUrl = (slug, origin) => workUrl + slug + '/' + origin

export function titleFor(project) {
  if (!project.companion) return project.title
  return project.title + (project.slug.endsWith('branding') ? ' / Identity' : ' / Website')
}

export function readingPath(slug) {
  const query = new URLSearchParams(location.search)
  const from = query.get('from')
  const category = currentFilter()
  const group = from === 'reel' ? reel : selected
  let sequence = cards.map(card => card.slug)
  let origin = ''
  let label = 'All work'
  let back = workUrl + '#work-' + slug
  if ((from === 'reel' || from === 'home') && group.includes(slug)) {
    const list = from === 'home' && query.get('view') === 'list'
    origin = '?from=' + from + (list ? '&view=list' : '')
    sequence = group
    label = from === 'reel' ? 'Home' : 'Selected work'
    back = from === 'reel' ? base + '?reel=' + slug : base + (list ? '?view=list' : '') + '#work-' + slug
  } else if (from === 'skills') {
    label = 'Skills'
    back = base + '#skills'
  } else if (getCard(slug).categories.includes(category)) {
    origin = '?type=' + category
    label = category[0].toUpperCase() + category.slice(1)
    sequence = cards.filter(card => card.categories.includes(category)).map(card => card.slug)
    back = workUrl + origin + '#work-' + slug
  }
  const next = sequence[(sequence.indexOf(slug) + 1) % sequence.length]
  return { back, label, next, origin }
}

export function Hero() {
  return <Cover getCard={getCard} workUrl={workUrl} />
}

export function WorkCard({ card, origin = '' }) {
  const [peek, setPeek] = useState(false)
  return (
    <a className="caseCard" id={'work-' + card.slug} href={caseUrl(card.slug, origin)}
      data-enter="" onPointerEnter={e => { if (e.pointerType === 'mouse') setPeek(true) }}
      onFocus={() => setPeek(true)}>
      <div className="workInfo">
        <span className="eyebrow">{card.title}</span>
        <h3>{card.headline}</h3>
        <p>{card.summary}</p>
      </div>
      <div className="workMeta eyebrow">
        <span>{card.discipline}</span>
        <span>{card.detail}</span>
      </div>
      <div className="workPreview" data-art={card.slug}>
        <img {...card.image} sizes="(max-width: 740px) 100vw, 50vw" alt="" loading="lazy" />
        {peek && <img {...card.preview} sizes="(max-width: 740px) 100vw, 50vw" alt=""
          className="peek" onLoad={e => e.currentTarget.classList.add('ready')} />}
        <span className="previewIcon"><BookOpen /></span>
      </div>
    </a>
  )
}

export function Selection() {
  const isList = () => new URLSearchParams(location.search).get('view') === 'list'
  const [list, setList] = useState(isList)
  useEffect(() => {
    const restore = () => setList(isList())
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function changeView(showList) {
    if (showList === list) return
    const url = new URL(location.href)
    if (showList) url.searchParams.set('view', 'list')
    else url.searchParams.delete('view')
    history.replaceState(history.state, '', url)
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setList(showList)
      return
    }
    const root = document.documentElement
    const layout = showList ? 'list' : 'stack'
    root.dataset.workSwitch = layout
    const transition = document.startViewTransition(() => flushSync(() => setList(showList)))
    transition.ready.catch(() => {})
    transition.finished.then(() => {
      if (root.dataset.workSwitch === layout) delete root.dataset.workSwitch
    })
  }

  return (
    <section className="section workSection" id="work" data-section="work">
      <div className="sectionHead">
        <SectionTitle>Selected work</SectionTitle>
        <div className="workTools">
          <div role="group" aria-label="Selected work layout" className="workViews">
            <button type="button" title="Stacked cards" aria-label="Stacked cards" aria-pressed={!list}
              onClick={() => changeView(false)}><Layers /></button>
            <button type="button" title="Compact list" aria-label="Compact list" aria-pressed={list}
              onClick={() => changeView(true)}><List /></button>
          </div>
          <a className="inlineLink" href={workUrl}>All projects ({cards.length + productStories.length})</a>
        </div>
      </div>
      <div className="workList">
        <WorkStack projects={selected.map(getCard)} workUrl={workUrl} list={list} />
        <article className="mediaWork" id="presentations" data-enter="">
          <span className="eyebrow">McKinsey &amp; Company</span>
          <span className="eyebrow">Media design / 2019–2022</span>
          <h3>Executive presentations</h3>
          <p>I worked with consultants on strategy decks and workshops. My part was often to find the one comparison that mattered, turn it into a chart and build the story around it.</p>
        </article>
        <div className="upcoming">
          <h3>Slide decks</h3>
          <span className="eyebrow"><FileClock /> Coming soon</span>
        </div>
      </div>
      <a className="allWorkLink" href={workUrl}>View all projects <LayoutGrid /></a>
    </section>
  )
}

function currentFilter() {
  const type = new URLSearchParams(location.search).get('type')
  return categories.includes(type) ? type : 'all'
}

export function Archive({ personal }) {
  const [category, setCategory] = useState(currentFilter)
  useEntrance(category)
  useEffect(() => {
    const sync = () => setCategory(currentFilter())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const visible = category === 'all' ? cards : cards.filter(c => c.categories.includes(category))
  function filter(e, type) {
    if (e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    e.preventDefault()
    if (category !== type) {
      history.pushState(null, '', e.currentTarget.href)
      setCategory(type)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return (
    <section className="portfolioWork archive" data-section="work">
      <header className="archiveHead">
        <h1 aria-label="All work"><Lettering text="All work" /></h1>
        <nav aria-label="Project categories">
          {categories.map(type => (
            <a key={type} aria-current={category === type ? 'page' : undefined}
              onClick={e => filter(e, type)}
              href={workUrl + (type === 'all' ? '' : '?type=' + type)}>{type}</a>
          ))}
        </nav>
      </header>
      <div className="workList" key={category}>
        {visible.map(card => <WorkCard key={card.slug} card={card}
          origin={category === 'all' ? '' : '?type=' + category} />)}
      </div>
      {(category === 'all' || category === 'products') && <section className="otherWork">
        <SectionTitle>Product stories</SectionTitle>
        {productStories.map(item => <a key={item.id} id={'work-' + item.id} href={caseUrl(item.id, '')}>
          <strong>{item.title}</strong><span>{item.company}</span><BookOpen />
        </a>)}
      </section>}
      {category === 'all' && <section className="otherWork">
        <SectionTitle>In-house work</SectionTitle>
        {personal.map(item => <a key={item.id} href={base + '#' + item.id}>
          <strong>{item.company}</strong><span>{item.project}</span><UserRound />
        </a>)}
      </section>}
    </section>
  )
}

export function NextCard({ slug, origin }) {
  return <WorkCard card={getCard(slug)} origin={origin} />
}
