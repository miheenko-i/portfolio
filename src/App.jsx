import React, { useEffect } from 'react'
import { BookOpen } from 'lucide-react'
import '@fontsource-variable/stack-sans-headline'
import '@fontsource-variable/tiktok-sans/standard.css'
import './style.css'
import './transitions'
import { base, Contact, Navigation, SectionTitle, jumpToFragment, useEntrance } from './Interface'
import { Archive, Hero, Selection, workUrl } from './work/Archive'
import Study from './work/Study'
import { productStories } from './cases'
import { CaseStudy } from './CaseStudy'

const experience = [
  {
    id: 'mobile', company: 'Simplenight', logo: 'simplenight.svg', role: 'Design Team Lead',
    period: '2025 – 2026', project: 'Travel technology systems',
    text: 'I led design for a white-label booking platform and worked with engineers on voice and chat booking. I rebuilt the CEO’s demo so preparing for a client meeting took about five minutes instead of an hour.',
  },
  {
    id: 'ai', company: 'EverWorker', logo: 'ew.svg', role: 'Product & UI/UX Designer',
    period: '2024 – 2026',
    text: 'I designed the canvas and onboarding for the first version of the AI agent builder. I used language models to automate parts of a 25-page website redesign, cutting the work from a month to three days.',
  },
  {
    id: 'web', company: 'ISDK', logo: 'isdk.svg', role: 'Media Design Lead',
    period: '2022 – 2026', project: 'Digital products and dashboards',
    text: 'I led the media design team, introduced shorter review cycles and designed dashboards. For sales meetings, I built interactive demos and turned product prototypes into pitch decks.',
  },
  {
    id: 'print', company: 'McKinsey & Company', logo: 'mckinsey.svg', role: 'Senior Graphic Designer',
    period: '2019 – 2022', office: true, project: 'Executive communication',
    text: 'I ran daily design reviews and training. I worked on site with client teams, turning early product ideas into flows, wireframes and prototypes.',
  },
  {
    id: 'golbex', company: 'Golbex', logo: 'gx.svg', role: 'Senior Lead Designer',
    period: '2017 – 2018',
    text: 'I designed brand identities, websites and trading interfaces for crypto exchanges on the web, iOS and Android.',
  },
  {
    id: 'app-fields', company: 'App.fields', logo: 'app.png', role: 'Senior Designer',
    period: '2011 – 2013',
    text: 'I designed mobile apps, games and websites, then made the visuals for their launches.',
  },
]

const skills = [
  ['Product & UX', 'Research, user flows, prototypes and design systems for web and mobile', 'Online Banking', 'online-banking'],
  ['Web design & development', 'Art direction, responsive design, React, HubSpot, Tilda and Squarespace', 'Belka Digital', 'belka'],
  ['Media & presentations', 'Executive decks, data visualization, motion and print', 'Intana Legal', 'intana'],
  ['Brand identity', 'Logos, type, color, guidelines and their use across digital and print', 'DI Group', 'di-group'],
  ['AI & automation', 'Working prototypes, plugins, browser extensions and API integrations', 'IntoSquare', 'intosquare'],
  ['Design leadership', 'Team planning, design reviews, training and collaboration with engineers', 'Experience', '#experience'],
]

function CompanyMark({ file }) {
  return <span className="jobMark" aria-hidden="true">
    <img src={base + 'companies/' + file} alt="" loading="lazy" />
  </span>
}

function Profile() {
  return (
    <>
      <section className="section experience" data-section="experience" id="experience">
        <div className="profileHead">
          <SectionTitle>Experience</SectionTitle>
          <p>I started with HTML after school and got my first paid work designing business cards. In 12+ years, I’ve gone from mobile apps to executive presentations at McKinsey. After that, a colleague and I started <a href="https://new.omburo.com/" target="_blank" rel="noreferrer">ombüro</a>.</p>
        </div>
        <article className="job" id="studio" data-enter="">
          <CompanyMark file="omburo.svg" />
          <div className="jobCompany">
            <span className="eyebrow">Design studio</span>
            <h3><a href="https://new.omburo.com/" target="_blank" rel="noreferrer">ombüro</a></h3>
          </div>
          <div className="jobRole">
            <span className="eyebrow">Independent</span>
            <p>Co-founder & Designer</p>
          </div>
          <p className="jobStory">I work directly with founders and their teams on identities, websites and products. I also build my own tools, like <a href="https://intosquare.app/" target="_blank" rel="noreferrer">IntoSquare</a>, <a href="https://kicksspy.com/" target="_blank" rel="noreferrer">Kicks Spy</a> and <a href={workUrl + 'hotkeys/'}>Google Slides Hotkeys</a>.</p>
        </article>
        {experience.map(item => (
          <article className="job" id={item.id} key={item.id} data-enter="">
            <CompanyMark file={item.logo} />
            <div className="jobCompany">
              <span className="eyebrow">{item.period}</span>
              <h3>{item.company}</h3>
            </div>
            <div className="jobRole">
              <span className="eyebrow">Full-time · {item.office ? 'Office' : 'Remote'}</span>
              <p>{item.role}</p>
            </div>
            <p className="jobStory">{item.text}</p>
          </article>
        ))}
        <div className="backgroundInfo">
          <p>Master’s in Law, Tomsk State University, 2004–2009</p>
          <p>Russian (native) · English (highly proficient)</p>
        </div>
      </section>
      <section className="section skills" id="skills" data-section="skills">
        <div className="sectionHead"><SectionTitle>Skills</SectionTitle></div>
        {skills.map(([title, tools, name, project]) => (
          <a className="skill" key={title} href={project.startsWith('#') ? project : workUrl + project + '/?from=skills'} data-enter="">
            <h3>{title}</h3><span>{tools}</span>
            <span className="inlineLink"><BookOpen /> {name}</span>
          </a>
        ))}
      </section>
    </>
  )
}

function Site({ archive }) {
  useEffect(() => {
    if (archive) document.title = 'All work | Ilia Mikheenko'
    jumpToFragment()
  }, [])
  return <>
    <Navigation archive={archive} />
    <main>{archive ? <Archive personal={experience.filter(item => item.project)} />
      : <Home />}</main>
    <Contact />
  </>
}

function Home() {
  useEntrance()
  return <><Hero /><Selection /><Profile /></>
}

export default function App() {
  const [section, slug] = location.pathname.slice(base.length).split('/')
  const archive = section === 'work'
  const story = archive && productStories.find(item => item.id === slug)
  if (story) return <div id="top">
    <Navigation archive />
    <main data-section="work"><CaseStudy item={story} /></main>
    <Contact />
  </div>
  return <div id="top">{archive && slug && slug !== 'index.html'
    ? <Study slug={slug} /> : <Site archive={archive} />}</div>
}
