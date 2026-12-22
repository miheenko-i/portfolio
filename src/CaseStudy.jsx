import React, { useEffect, useState } from 'react'
import { BookOpen, ChevronLeft, Globe } from 'lucide-react'
import { productStories } from './cases.js'

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

export function CaseImage({ image, compact = false, fullSize = false }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [image.src])
  return (
    <figure className={`caseImage${compact ? ' caseImageCompact' : ''}`} style={!compact && image.displayWidth ? { maxWidth: image.displayWidth, width: '100%', justifySelf: 'center' } : undefined}>
      {image.src && !failed ? (
        fullSize ? (
          <a className="caseImageLink" href={asset(image.src)} target="_blank" rel="noreferrer" aria-label={`${image.title}, open full-size screenshot in a new tab`}>
            <img src={asset(image.src)} width={image.width} height={image.height} style={{ aspectRatio: `${image.width} / ${image.height}` }} alt={image.alt || image.title} loading="lazy" onError={() => setFailed(true)} />
          </a>
        ) : <img src={asset(image.src)} alt={image.alt || image.title} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className="imagePlaceholder">
          <span className="placeholderLabel">Image placeholder</span>
          <span className="placeholderTitle">{image.title}</span>
          <span className="placeholderNote">{failed ? 'Image unavailable. Approved screen to follow.' : 'Approved project screen to follow.'}</span>
        </div>
      )}
      {!compact && <figcaption>{image.caption}{fullSize && image.src && !failed && <span className="caseImageHint">Select image to view full size.</span>}</figcaption>}
    </figure>
  )
}

function CaseDownloads({ item }) {
  return (
    <>
      {item.downloads?.length > 0 && (
        <section className="caseSection caseDownloads" aria-labelledby="case-downloads-title">
          <h2 id="case-downloads-title">Case materials</h2>
          <div className="caseBody">
            <p>Russian case document and screenshot archive.</p>
            <ul className="caseDownloadList">
              {item.downloads.map((file) => (
                <li key={file.path}>
                  <a href={asset(file.path)} download={file.path.split('/').pop()}>
                    <span>{file.label}</span>
                    <span className="caseDownloadFormat">{file.format}</span>
                    <span aria-hidden="true">↓</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}

function CaseCopy({ text, emphasis = [] }) {
  if (!emphasis.length) return text
  const terms = emphasis.filter(Boolean).sort((a, b) => b.length - a.length)
  const pattern = new RegExp(`(${terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g')
  return text.split(pattern).map((part, index) => terms.includes(part) ? <strong key={index}>{part}</strong> : part)
}

function StorySection({ section, item }) {
  return (
    <section className={`caseStorySection${section.imageKeys ? ' hasScreens' : ''}`} aria-labelledby={`story-${section.id}`}>
      <div className="caseSection">
        <div className="caseSectionHeading">
          {section.label && <p className="casePhaseLabel">{section.label}</p>}
          <h2 id={`story-${section.id}`} tabIndex="-1">{section.title}</h2>
        </div>
        <div className="caseBody">
          {section.paragraphs.map((paragraph) => <p key={paragraph}><CaseCopy text={paragraph} emphasis={section.emphasis} /></p>)}
          {section.blocks?.map((block) => <div className={`caseStoryBlock${block.tone === 'outcome' ? ' caseOutcomeBlock' : ''}`} key={block.title}><h3>{block.title}</h3><p><CaseCopy text={block.text} emphasis={section.emphasis} /></p></div>)}
          {section.callout && <aside className="caseOutcomeCallout" aria-label={section.callout.label}>
            <span className="caseEditorialLabel">{section.callout.label}</span>
            <p className="caseOutcomeValue">{section.callout.value}</p>
            <p className="caseOutcomeContext">{section.callout.text}</p>
          </aside>}
          {section.link && <a className="textLink caseStoryLink" href={section.link.url} target="_blank" rel="noreferrer">{section.link.label} <Globe size={16} /></a>}
        </div>
      </div>
      {section.takeaway && <aside className="caseTakeaway" aria-label={section.takeaway.label}>
        <span className="caseEditorialLabel">{section.takeaway.label}</span>
        <p>{section.takeaway.text}</p>
      </aside>}
      {section.visualNote && <p className="caseNote caseVisualCredit">{section.visualNote}</p>}
      {section.id === 'foundation' && <p className="caseNote caseVisualCredit">{item.story.visualNote}</p>}
      {section.imageKeys && <div className="caseScreenGroup">
        {section.imageKeys.map((key) => <CaseImage image={item.images.find((image) => image.key === key)} fullSize key={key} />)}
      </div>}
    </section>
  )
}

export function CaseStudy({ item }) {
  const index = productStories.findIndex(story => story.id === item.id)
  const next = productStories[(index + 1) % productStories.length]
  const back = asset('work/#work-' + item.id)
  const screens = item.images.filter(image => image.src)
  useEffect(() => {
    document.title = item.title + ' | Ilia Mikheenko'
    if (!location.hash) document.getElementById('case-title')?.focus({ preventScroll: true })
  }, [item])
  return (
    <article className="caseStudy" aria-labelledby="case-title">
      <header className="caseHeader">
        <a className="workLink caseBack" href={back}><ChevronLeft /> All work</a>
        <p className="caseCompany">{item.company}</p>
        <h1 id="case-title" tabIndex="-1">{item.title}</h1>
        <p className="caseIntro">{item.intro}</p>
        <dl className="caseFacts">
          {item.facts ? item.facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.text}</dd></div>) : <>
            <div><dt>My role</dt><dd>{item.role}</dd></div>
            <div><dt>Context</dt><dd>{item.category}<br />{item.period}</dd></div>
            <div><dt>Stage</dt><dd>{item.stage}</dd></div>
          </>}
        </dl>
      </header>

      {!item.story && <CaseDownloads item={item} />}

      {item.story ? (
        <div className="caseStory">
          <p className="caseNote caseStoryPeriod">{item.story.period}</p>
          <nav className="caseStoryNav" aria-label="Case study sections">
            {item.story.sections.filter((section) => !section.label).map((section) => (
              <button type="button" key={section.id} onClick={() => {
                const target = document.getElementById(`story-${section.id}`)
                target?.focus({ preventScroll: true })
                target?.scrollIntoView({ behavior: 'auto', block: 'start' })
              }}>{section.title}</button>
            ))}
          </nav>
          {item.story.sections.map((section) => <StorySection section={section} item={item} key={section.id} />)}
        </div>
      ) : (
        <>
      <section className="caseSection">
        <h2>The problem</h2>
        <div className="caseBody"><p>{item.problem}</p></div>
      </section>

      <section className="caseSection">
        <h2>My contribution</h2>
        <div className="caseBody"><p>{item.contribution}</p></div>
      </section>

      {item.evolution && (
        <section className="caseSection">
          <h2>Across three versions</h2>
          <ol className="caseEvolution caseBody">
            {item.evolution.map((version) => <li key={version.title}><h3>{version.title}</h3><p>{version.text}</p></li>)}
          </ol>
        </section>
      )}

      {item.flow && (
        <section className="caseSection">
          <h2>The workflow</h2>
          <div className="caseBody">
            <ol className="caseFlow">{item.flow.map((step) => <li key={step}>{step}</li>)}</ol>
            {item.flowNote && <p className="caseNote">{item.flowNote}</p>}
          </div>
        </section>
      )}

      {screens.length > 0 && <div className="caseHeroImage"><CaseImage image={screens[0]} /></div>}

      <section className="caseSection">
        <h2>Design decisions</h2>
        <div className="caseBody caseDecisions">
          {item.decisions.map((decision) => <div key={decision.title}><h3>{decision.title}</h3><p>{decision.text}</p></div>)}
        </div>
      </section>

      {screens.length > 1 && <div className="caseGallery">{screens.slice(1).map((image) => <CaseImage image={image} key={image.key} />)}</div>}

      <section className="caseSection caseOutcome">
        <h2>Outcome and limits</h2>
        <div className="caseBody"><p>{item.outcome}</p><p className="caseNote">{item.limit}</p></div>
      </section>
        </>
      )}

      <footer className="caseFooter">
        <a className="workLink" href={back}><ChevronLeft /> All work</a>
        <a className="nextCase" href={asset('work/' + next.id + '/')}><span>Next case</span><strong>{next.title}</strong><BookOpen /></a>
      </footer>
    </article>
  )
}

