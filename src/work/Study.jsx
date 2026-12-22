import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, CirclePlay, Globe, BookOpen, UserRound } from 'lucide-react'
import { Contact, Lettering, useEntrance, jumpToFragment } from '../Interface'
import projects from './load-projects'
import { NextCard, readingPath, titleFor, workUrl } from './Archive'
import { ProjectMedia, ProjectRows } from './components/ProjectMedia'
import './study.css'

const demos = {
  'kicks-catalog': lazy(() => import('./components/KicksCatalog')),
  hotkeys: lazy(() => import('./components/HotkeysDemo')),
  loan: lazy(() => import('./components/LoanDemo')),
}
if (import.meta.env.MODE === 'drafts') {
  const [demo] = Object.values(import.meta.glob('./components/EverWorker*Demo.jsx'))
  if (demo) demos.everworker = lazy(demo)
}

function Comparison({ project, chapter }) {
  const [index, select] = useState(0)
  const views = chapter.views
  return (
    <>
      <div role="group" aria-label={chapter.title} className="viewSwitch">
        {views.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={i === index} onClick={() => select(i)}>
            {label}
          </button>
        ))}
      </div>
      {views.some(v => v.caption) && (
        <div className="viewCaptions" aria-live="polite">
          {views.map(({ label, caption }, i) => (
            <p key={label} style={{ visibility: i === index ? 'visible' : 'hidden' }}>{caption}</p>
          ))}
        </div>
      )}
      <ProjectRows key={index} project={project} rows={[views[index].pair]} />
    </>
  )
}

const chapterId = (chapter, index) => chapter.jump?.id || chapter.demo || 'chapter-' + (index + 1)

function Chapter({ project, chapter, index }) {
  const Demo = demos[chapter.demo]
  return (
    <section id={chapterId(chapter, index)} className="caseChapter">
      <div className="caseCopy" data-enter="">
        <h2>{chapter.title}</h2>
        <div>
          <p>{chapter.body}</p>
          {chapter.systemLink && <a className="workLink" href={chapter.systemLink}><Globe /> Design system</a>}
          {chapter.film && <a className="workLink" href={chapter.film}><CirclePlay /> Watch the film</a>}
        </div>
      </div>
      {chapter.rows && <ProjectRows project={project} rows={chapter.rows} />}
      {chapter.views && <Comparison project={project} chapter={chapter} />}
      {Demo && <Suspense fallback={<p>Loading demo…</p>}><Demo /></Suspense>}
    </section>
  )
}

function StudyBar({ project, back, path }) {
  const menu = useRef(null)
  const close = () => menu.current.hidePopover()
  return (
    <nav className="studyBar" aria-label="Project navigation">
      {back}
      <button type="button" popoverTarget="chapters" className="contentsTrigger" title="Chapters"
        aria-label={titleFor(project) + ', chapters'}>
        <span>{titleFor(project)}</span><span>Chapters</span><ChevronDown size={16} />
      </button>
      <div ref={menu} id="chapters" popover="auto" className="contents">
        <a href="#top" onClick={close}>Overview</a>
        {project.chapters.map((chapter, index) =>
          <a key={index} href={'#' + chapterId(chapter, index)} onClick={close}>
            {chapter.jump?.title || chapter.title}
          </a>)}
        <a href="#contact" onClick={close}>Contact</a>
      </div>
      <a className="workLink" href={workUrl + path.next + '/' + path.origin}>
        Next <ChevronRight />
      </a>
    </nav>
  )
}

export default function Study({ slug }) {
  const project = projects.find(p => p.slug === slug)
  useEntrance()
  useEffect(() => {
    if (!project) return
    document.title = titleFor(project) + ': ' + project.headline + ' | Ilia Mikheenko'
    jumpToFragment()
  }, [project])
  if (!project) return <div className="portfolioWork"><a className="workLink" href={workUrl}>All work</a></div>

  const path = readingPath(slug)
  const companion = projects.find(p => p.id === project.companion)
  const back = <a className="workLink" href={path.back}><ChevronLeft /> {path.label}</a>
  return (
    <>
    <StudyBar project={project} back={back} path={path} />
    <main className="portfolioWork study" data-project={project.id}>
      <header>
        <div className="eyebrow">{project.discipline} / {project.detail}</div>
        <h1 aria-label={titleFor(project)}><Lettering text={titleFor(project)} /></h1>
        <div className="caseCopy">
          <p className="caseDeck">{project.deck}</p>
          <div className="caseRole">
            <h2 className="eyebrow">My contribution</h2>
            <p>{project.role}</p>
            {project.collaborators?.map(person => (
              <p key={person.name}><a className="workLink" href={person.href}><UserRound /> {person.name}</a> · {person.role}</p>
            ))}
            {project.website && <a className="workLink" href={project.website}><Globe /> {new URL(project.website).hostname}</a>}
            {companion && <a className="workLink" href={workUrl + companion.slug + '/'}><BookOpen /> {titleFor(companion)}</a>}
          </div>
        </div>
      </header>
      <ProjectMedia project={project} number={project.cover} cover />
      {project.chapters.map((chapter, i) => <Chapter project={project} chapter={chapter} key={i} index={i} />)}
      <footer className="caseNext">
        <div className="sectionHead"><h2>Next project</h2>{back}</div>
        <NextCard slug={path.next} origin={path.origin} />
      </footer>
    </main>
    <Contact />
    </>
  )
}
