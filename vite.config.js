import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { productStories } from './src/cases.js'

// A case's strongest short clip is not always its opening frame.
const previews = {
  'kicks-spy': 1,
  homesmile: 1,
  'zyxel-keenetic': 1,
  'online-banking': 1,
  belka: 10,
  intosquare: 2,
  intana: 'slideTemplate',
}

export default defineConfig(({ mode, command }) => {
  const drafts = mode === 'drafts'
  const read = file => JSON.parse(readFileSync('src/work/' + file, 'utf8'))
  const projects = read('projects.json')
  const draft = drafts && existsSync('src/work/drafts/everworker.json') && read('drafts/everworker.json')
  if (draft) projects.unshift(draft.project)
  function narratives() {
    const copy = read('narrative.json')
    if (draft) copy[draft.project.slug] = draft.narrative
    return copy
  }
  const portfolio = {
    name: 'portfolio-pages',
    // Vite rebuilds the module tag without the render blocker in production.
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace('<script type="module" crossorigin', '<script type="module" blocking="render" crossorigin')
      },
    },
    resolveId(id) {
      if (id === 'virtual:projects' || id === 'virtual:listing') return '\0' + id
    },
    load(id) {
      if (id !== '\0virtual:listing' && id !== '\0virtual:projects') return
      this.addWatchFile(join(process.cwd(), 'src/work/narrative.json'))
      const copy = narratives()
      if (id === '\0virtual:listing') {
        const cards = projects.map(({ slug, listing, categories, companion, media, cover }) => {
          const { headline, discipline, detail, summary } = copy[slug]
          const frame = media[slug === 'bryan-harwood-branding' ? 11 : cover]
          return {
            slug, categories, companion, title: listing.title, image: listing.image,
            headline, discipline, detail, summary,
            preview: frame.still || { src: frame.video.poster },
            film: media[previews[slug] ?? cover]?.video,
          }
        })
        return 'export default ' + JSON.stringify(cards)
      }
      return 'export default ' + JSON.stringify(projects.map(project => {
        const { chapters, media, ...intro } = copy[project.slug]
        return {
          ...project, ...intro,
          chapters: project.chapters.map((c, i) => ({ ...c, ...chapters?.[i] })),
          media: Object.fromEntries(Object.entries(project.media).map(([key, value]) =>
            [key, { ...value, ...media?.[key] }])),
        }
      }))
    },
    writeBundle({ dir }) {
      cpSync('public', dir, { recursive: true, filter: path => drafts || !/everworker/i.test(path) })
      const html = readFileSync(join(dir, 'index.html'), 'utf8')
      const copy = narratives()
      const stories = productStories.map(item => ({ slug: item.id, title: item.company }))
      for (const item of productStories) copy[item.id] = { headline: item.title, summary: item.summary }
      for (const { slug, title, openGraph } of [{ slug: '', title: 'All work' }, ...projects, ...stories]) {
        const folder = join(dir, 'work', slug)
        mkdirSync(folder, { recursive: true })
        const label = slug ? title + ': ' + copy[slug].headline : title
        const meta = openGraph ? '<meta property="og:image" content="https://miheenko-i.github.io/portfolio/omburo' + openGraph + '">' : ''
        writeFileSync(join(folder, 'index.html'), html.replace('</head>', meta + '</head>')
          .replace(/<title>.*?<\/title>/, '<title>' + label + ' | Ilia Mikheenko</title>')
          .replace(/<meta name="description" content="[^"]*"\s*\/?>/,
            '<meta name="description" content="' + (copy[slug]?.summary || 'Products, websites, identities and presentations by Ilia Mikheenko.') + '">'))
      }
    },
  }
  return {
    plugins: [react(), portfolio],
    base: '/portfolio/',
    publicDir: command === 'build' ? false : 'public',
    build: { outDir: drafts ? 'dist-drafts' : 'dist' },
  }
})
