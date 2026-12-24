import test, { before, after, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { writeFile, unlink, readFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { JSDOM } from 'jsdom'
import { fileURLToPath } from 'node:url'
import { productCases, productStories, caseFromHash } from '../src/cases.js'
import { everworker } from '../src/everworker.js'
import config from '../vite.config.js'

const dom = new JSDOM('<!doctype html><html><body><div id="test-root"></div></body></html>', { url: 'https://portfolio.test/portfolio/', pretendToBeVisual: true })
Object.assign(globalThis, {
  window: dom.window, document: dom.window.document,
  location: dom.window.location, history: dom.window.history,
  innerHeight: 844, innerWidth: 390, scrollY: 0,
  getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
  ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
  AbortController: dom.window.AbortController,
  MutationObserver: dom.window.MutationObserver,
  HTMLElement: dom.window.HTMLElement,
  IS_REACT_ACT_ENVIRONMENT: true,
  requestAnimationFrame: (fn) => setTimeout(fn, 0), cancelAnimationFrame: clearTimeout,
  IntersectionObserver: class { observe(el) { el.classList.add('is-visible') } unobserve() {} disconnect() {} },
})
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator })
dom.window.scrollTo = () => {}
dom.window.matchMedia = globalThis.matchMedia = () => ({
  matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
})
dom.window.HTMLMediaElement.prototype.pause = () => {}
// jsdom exposes the open attribute but not the browser's dialog methods.
dom.window.HTMLDialogElement.prototype.showModal ??= function () { this.open = true }
dom.window.HTMLDialogElement.prototype.close ??= function () { this.open = false }
dom.window.ResizeObserver = globalThis.ResizeObserver
dom.window.IntersectionObserver = globalThis.IntersectionObserver
dom.window.HTMLElement.prototype.scrollIntoView = () => {}
const { default: React, act } = await import('react')
const { createRoot } = await import('react-dom/client')
let App, CaseStudy, CaseImage, root
const container = document.getElementById('test-root')
const appBundle = new URL('.app-test.mjs', import.meta.url)
const imageBundle = new URL('.image-test.mjs', import.meta.url)
const settle = () => new Promise((resolve) => setTimeout(resolve, 40))
async function mount(path = '/portfolio/') {
  window.history.replaceState({}, '', path)
  await act(async () => { root.render(React.createElement(App, { key: path })); await settle() })
}
async function mountStory(item) {
  await act(async () => { root.render(React.createElement(CaseStudy, { item })); await settle() })
}
async function click(el) { assert.ok(el, 'Expected a clickable element'); await act(async () => { el.click(); await settle() }) }

before(async () => {
  const portfolio = config({ mode: 'production', command: 'build' }).plugins.find(plugin => plugin.name === 'portfolio-pages')
  for (const [entry, output] of [['../src/App.jsx', appBundle], ['../src/CaseStudy.jsx', imageBundle]]) {
    const result = await build({
      entryPoints: [fileURLToPath(new URL(entry, import.meta.url))], bundle: true, write: false,
      format: 'esm', platform: 'node', packages: 'external', loader: { '.css': 'empty' },
      define: { 'import.meta.env.BASE_URL': JSON.stringify('/portfolio/'), 'import.meta.env.MODE': '"production"' },
      plugins: [{
        name: 'portfolio-test',
        setup(builder) {
          builder.onResolve({ filter: /^virtual:|^@fontsource-variable/ }, args => ({ path: args.path, namespace: 'portfolio' }))
          builder.onLoad({ filter: /.*/, namespace: 'portfolio' }, ({ path }) => ({
            contents: path.startsWith('virtual:') ? portfolio.load.call({ addWatchFile() {} }, portfolio.resolveId(path)) : '',
          }))
        },
      }],
    })
    await writeFile(output, result.outputFiles[0].text)
  }
  ;({ default: App } = await import(appBundle.href))
  ;({ CaseImage, CaseStudy } = await import(imageBundle.href))
})
beforeEach(() => { window.history.replaceState({}, '', '/portfolio/'); root = createRoot(container) })
afterEach(async () => { await act(async () => root.unmount()); container.innerHTML = '' })
after(async () => { await unlink(appBundle); await unlink(imageBundle); dom.window.close() })

test('five public legacy routes and no private source URLs', () => {
  assert.equal(productCases.length, 5)
  assert.equal(new Set(productCases.map((item) => item.id)).size, 5)
  for (const item of productCases) {
    for (const key of (item.story ? ['id', 'company', 'title', 'role', 'story'] : ['id', 'company', 'title', 'role', 'problem', 'contribution', 'outcome', 'limit'])) assert.ok(item[key], `${item.id}: ${key}`)
    assert.ok(item.images.length)
    assert.ok(item.story ? item.story.sections.length >= 2 : item.decisions.length >= 2)
    assert.doesNotMatch(JSON.stringify(item), /mail\.google|chatgpt\.com\/c\/|drive\.google|figma\.com\/file|[—–·]/)
  }
})

test('EverWorker keeps the interview chronology and contribution boundaries', () => {
  const item = everworker
  assert.equal(item.id, 'everworker')
  assert.match(item.intro, /developer-built/)
  assert.match(item.period, /2022/)
  assert.match(JSON.stringify(item.story), /another studio/)
  assert.match(item.story.period, /2025.*2026/)
  const copy = JSON.stringify(item.story)
  assert.match(copy, /already connected visual nodes/)
  assert.match(copy, /chat for testing existing agents/)
  assert.match(copy, /proposed a setup wizard/)
  assert.match(copy, /before applying them/)
  assert.match(copy, /paying customers/)
  assert.doesNotMatch(copy, /3×|3x|threefold|shut down|everyone/)
})

test('hash parsing is bounded and unknown cases fail safely', () => {
  assert.equal(caseFromHash('#case/travel-ai')?.id, 'travel-ai')
  for (const hash of ['', '#work', '#case/everworker', '#case/not-found', '#case/%3Cscript%3E', '#case/travel-ai/extra']) assert.equal(caseFromHash(hash), null)
})

test('home links to the complete archive and keeps unpublished work out of the selection', async () => {
  await mount()
  assert.equal(container.querySelectorAll('#work .caseCard').length, 7)
  assert.equal(container.querySelectorAll('#work .stackCard video[loop][playsinline][data-poster]').length, 7)
  assert.equal(container.querySelectorAll('.jobMark img').length, 7)
  assert.ok(container.querySelector('#work-kicks-spy[href="/portfolio/work/kicks-spy/?from=home"]'))
  assert.ok(container.querySelector('#work a[href="/portfolio/work/"]'))
  assert.equal(container.querySelector('a[href*="everworker"]'), null)
  await mount('/portfolio/work/')
  const links = container.querySelectorAll('a[id^="work-"]')
  assert.equal(links.length, 19)
  assert.equal(new Set([...links].map(link => link.href)).size, 19)
  assert.equal(container.querySelector('a[href*="everworker"]'), null)
  for (const item of productCases) assert.ok(container.querySelector(`#work-${item.id}[href="/portfolio/work/${item.id}/"]`))
})

test('the compact selection preserves previews and returns to the chosen row', async () => {
  await mount('/portfolio/#work')
  const buttons = container.querySelectorAll('.workViews button')
  const preview = container.querySelector('#work-kicks-spy video')
  await click(buttons[1])
  assert.equal(buttons[1].getAttribute('aria-pressed'), 'true')
  assert.equal(container.querySelector('#work-kicks-spy video'), preview)
  assert.equal(container.querySelectorAll('.rowCopy').length, 7)
  const link = container.querySelector('#work-kicks-spy').getAttribute('href')
  assert.equal(link, '/portfolio/work/kicks-spy/?from=home&view=list')
  await mount(link)
  const back = container.querySelector('.studyBar a').getAttribute('href')
  assert.equal(back, '/portfolio/?view=list#work-kicks-spy')
  assert.equal(container.querySelector('.studyBar > a:last-child').getAttribute('href'), '/portfolio/work/homesmile/?from=home&view=list')
  await mount(back)
  assert.ok(container.querySelector('#work-kicks-spy .rowCopy'))
  await click(container.querySelector('.workViews button'))
  assert.equal(location.search, '')
  assert.equal(location.hash, '#work-kicks-spy')
  assert.ok(container.querySelector('#work-kicks-spy .stackStory'))
})

test('the two reel cuts share the same public case links and loop back to Kicks Spy', async () => {
  const { duration, fps, timeline } = JSON.parse(await readFile(new URL('../src/work/reel.json', import.meta.url)))
  assert.equal(timeline[0].frame, 0)
  assert.equal(timeline[0].slug, timeline.at(-1).slug)
  const projects = new Set()
  for (const [i, item] of timeline.entries()) {
    assert.ok(item.frame < duration && (!i || item.frame > timeline[i - 1].frame))
    if (projects.has(item.slug)) continue
    projects.add(item.slug)
    await mount('/portfolio/?reel=' + item.slug)
    assert.equal(container.querySelectorAll('.cover video').length, 1)
    assert.equal(container.querySelector('.reelCase').getAttribute('href'), '/portfolio/work/' + item.slug + '/?from=reel')
    assert.equal(Number(container.querySelector('.reelTransport input').value), item.frame / fps)
  }
  assert.equal(projects.size, 14)
  assert.ok(!projects.has('everworker'))
})

test('Kicks Spy preserves paired scenes, the catalog and the return path', async () => {
  await mount('/portfolio/work/kicks-spy/?from=home')
  assert.equal(container.querySelector('.studyBar a').getAttribute('href'), '/portfolio/#work-kicks-spy')
  assert.equal(container.querySelectorAll('.project-frame').length, 19)
  assert.equal(container.querySelectorAll('.project-frame video').length, 14)
  assert.equal(container.querySelectorAll('.project-row .project-frame + .project-frame').length, 2)
  assert.ok(container.querySelector('a[href="https://kicksspy.com/design-system"]'))
  const table = container.querySelector('.s-kicks-catalog')
  assert.equal(table.querySelectorAll('tbody tr').length, 8)
  assert.equal(table.querySelector('thead th:last-child').textContent, 'Offers')
  await click(table.querySelector('button:last-child'))
  assert.equal(table.querySelector('thead th:last-child').textContent, 'Share')
  assert.match(table.querySelector('tbody tr').textContent, /41\.6%/)
})

test('product stories open with focus and return to the exact archive row', async () => {
  for (const item of productStories) {
    await mount(`/portfolio/work/${item.id}/`)
    assert.equal(container.querySelector('#case-title').textContent, item.title)
    assert.equal(document.title, `${item.title} | Ilia Mikheenko`)
    assert.equal(document.activeElement.id, 'case-title')
    assert.ok(container.textContent.includes(item.story ? 'Impact & Learnings' : 'Outcome and limits'))
    assert.equal(container.querySelector('.caseBack').getAttribute('href'), '/portfolio/work/#work-' + item.id)
  }
})

test('visual cases replace the old IntoSquare and Verger text placeholders', async () => {
  for (const id of ['intosquare', 'verger']) {
    await mount('/portfolio/work/' + id + '/')
    assert.ok(container.querySelector('.study h1'))
    assert.ok(container.querySelector('.project-frame'))
    assert.equal(container.querySelector('.imagePlaceholder'), null)
  }
})

test('next-story navigation cycles through public stories only', async () => {
  const seen = new Set()
  let url = '/portfolio/work/travel-ai/'
  for (const _ of productStories) {
    await mount(url)
    seen.add(url)
    url = container.querySelector('.nextCase').getAttribute('href')
  }
  assert.equal(seen.size, 3)
  assert.equal(url, '/portfolio/work/travel-ai/')
})

test('mobile menu opens, closes and dismisses on navigation', async () => {
  await mount()
  const menu = container.querySelector('.mobileMenu')
  await click(container.querySelector('.menuButton'))
  assert.equal(menu.open, true)
  await click(menu.querySelector('button'))
  assert.equal(menu.open, false)
  await click(container.querySelector('.menuButton'))
  await click(menu.querySelector('a[href="/portfolio/#experience"]'))
  assert.equal(menu.open, false)
})

test('missing images are honest placeholders and failed replacements remain useful', async () => {
  const item = { title: 'Test screen', caption: 'Screenshot caption', src: 'cases/test.webp', alt: 'A real approved screen' }
  await act(async () => root.render(React.createElement(CaseImage, { image: item })))
  let img = container.querySelector('img')
  assert.equal(img.getAttribute('src'), '/portfolio/cases/test.webp')
  assert.equal(img.alt, item.alt)
  await act(async () => img.dispatchEvent(new dom.window.Event('error')))
  assert.equal(container.querySelector('img'), null)
  assert.match(container.textContent, /Image unavailable/)
  await act(async () => root.render(React.createElement(CaseImage, { image: { ...item, src: 'cases/fixed.webp' } })))
  img = container.querySelector('img')
  assert.equal(img.getAttribute('src'), '/portfolio/cases/fixed.webp')
})

test('unpublished and unknown case links never render a private story', async () => {
  for (const url of ['/portfolio/#case/missing', '/portfolio/#case/everworker', '/portfolio/work/everworker/']) {
    await mount(url)
    assert.equal(container.querySelector('.caseStudy, .study'), null)
    assert.equal(container.querySelector('img[src*="everworker"]'), null)
  }
})

test('reduced motion disables transitions and mobile stories use one column', async () => {
  const css = await readFile(new URL('../src/style.css', import.meta.url), 'utf8')
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*animation: none !important/)
  assert.match(css, /@media \(max-width: 820px\)[\s\S]*\.caseSection \{ grid-template-columns: 1fr/)
})

test('quick contact stays inside the mobile navigation', async () => {
  await mount()
  const menu = container.querySelector('.mobileMenu')
  for (const href of ['mailto:', 'https://www.linkedin.com/', 'https://www.google.com/maps/']) {
    assert.ok(menu.querySelector('a[href^="' + href + '"]'))
  }
  const css = await readFile(new URL('../src/style.css', import.meta.url), 'utf8')
  assert.match(css, /@media \(max-width: 890px\)[\s\S]*\.desktopNav, \.navTools \{ display: none/)
})

test('Archived EverWorker retains the original source files without download links', async () => {
  await mountStory(everworker)
  assert.equal(container.querySelector('.caseDownloads'), null)
  assert.equal(container.querySelectorAll('a[download]').length, 0)
  assert.doesNotMatch(container.querySelector('.caseStudy').textContent, /Russian|DOCX|ZIP|[\u0400-\u04ff]/)
  for (const name of ['EverWorker_Product_Case_RU.pdf', 'EverWorker_Product_Case_RU.docx', 'EverWorker_Design_Screenshots.zip']) {
    const bytes = await readFile(new URL(`../public/downloads/everworker/${name}`, import.meta.url))
    assert.ok(bytes.length > 1000)
  }
})

test('EverWorker renders seventeen original screenshots in coherent groups with full-size links', async () => {
  await mountStory(everworker)
  const sections = [...container.querySelectorAll('.caseStorySection')]
  assert.equal(sections.length, 9)
  const groups = [...container.querySelectorAll('.caseScreenGroup')]
  assert.deepEqual(groups.map(group => group.querySelectorAll('img').length), [4, 3, 4, 3, 3])
  assert.equal(container.querySelectorAll('.imagePlaceholder').length, 0)
  const images = [...container.querySelectorAll('.caseStory img')]
  assert.equal(images.length, 17)
  assert.equal(new Set(images.map(image => image.src)).size, 17)
  for (const image of images) {
    const link = image.closest('.caseImageLink')
    assert.ok(image.alt.length > 30)
    assert.equal(link.getAttribute('href'), image.getAttribute('src'))
    assert.equal(link.target, '_blank')
    assert.ok(image.getAttribute('width') && image.getAttribute('height'))
    assert.equal(image.style.aspectRatio, `${image.getAttribute('width')} / ${image.getAttribute('height')}`)
    const bytes = await readFile(new URL(`../public/${image.getAttribute('src').replace('/portfolio/', '')}`, import.meta.url))
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG')
    assert.equal(bytes.readUInt32BE(16), Number(image.getAttribute('width')))
    assert.equal(bytes.readUInt32BE(20), Number(image.getAttribute('height')))
  }
  assert.match(images[0].src, /early-studio/)
  assert.match(images[1].src, /first-studio\.png$/, 'Keep the original first-version After screen')
  assert.deepEqual([...groups[1].querySelectorAll('img')].map(image => image.src.split('/').pop()), ['canvas-settings.png', 'node-guidance.png', 'agent-library.png'])
  assert.match(images[16].src, /catalog-home/)
  const words = container.querySelector('.caseStudy').textContent.trim().split(/\s+/).length
  assert.ok(words >= 1300 && words <= 1800, `Keep the expanded case readable: ${words} words`)
  const css = await readFile(new URL('../src/style.css', import.meta.url), 'utf8')
  assert.match(css, /\.caseScreenGroup \{ display: grid; grid-template-columns: minmax\(0, 1fr\)/)
  assert.doesNotMatch(css, /caseScreenGroup[^}]*repeat\(2/)
  assert.doesNotMatch(css, /hasLeadScreen/)

})

test('Other cases retain their original layout without story-specific content', async () => {
  for (const item of productCases.filter(item => !item.story)) {
    await mountStory(item)
    assert.equal(container.querySelector('.caseStory'), null)
    assert.equal(container.querySelectorAll('.caseDownloadList').length, 0)
    assert.equal(container.querySelectorAll('.caseImage').length, item.images.filter(image => image.src).length)
    assert.ok(container.textContent.includes(item.problem))
  }
})


test('EverWorker metadata describes the role and scope, and section navigation keeps its route', async () => {
  await mountStory(everworker)
  const facts = container.querySelector('.caseFacts').textContent
  assert.match(facts, /interaction design and customer feedback/)
  assert.match(facts, /guided setup and AI-assisted authoring/)
  assert.doesNotMatch(facts, /another studio|Stage|Context/)
  await act(async () => { await settle() })
  const buttons = [...container.querySelectorAll('.caseStoryNav button')]
  assert.equal(buttons.length, 4)
  await click(buttons[3])
  assert.equal(document.activeElement.id, 'story-impact')
  assert.equal(window.location.hash, '')
  assert.ok(container.querySelector('#story-process'))
  assert.match(container.querySelector('.caseStory').textContent, /n8n and Glean/)
})


test('Long-form cases use unquoted editorial takeaways and selective emphasis', async () => {
  for (const id of ['everworker', 'travel-ai']) {
    await mountStory(id === 'everworker' ? everworker : caseFromHash('#case/' + id))
    assert.equal(container.querySelectorAll('.caseTakeaway').length, 3)
    assert.equal(container.querySelectorAll('blockquote').length, 0)
    assert.ok(container.querySelectorAll('.caseStory strong').length >= 3)
    for (const takeaway of container.querySelectorAll('.caseTakeaway')) {
      assert.ok(takeaway.getAttribute('aria-label'))
      assert.ok(takeaway.querySelector('p').textContent.length > 40)
    }
  }
})

test('Travel keeps the team, implementation and reported checkout outcome precise', async () => {
  await mount('/portfolio/work/travel-ai/')
  const facts = container.querySelector('.caseFacts').textContent
  assert.match(facts, /Lead designer/)
  assert.match(facts, /Two developers/)
  const copy = container.querySelector('.caseStory').textContent
  assert.match(copy, /Layla and Tripadvisor/)
  assert.match(copy, /team implemented additional queries, hints, clearer actions and manual management/)
  const result = container.querySelector('.caseOutcomeCallout').textContent
  assert.match(result, /90-95%/)
  assert.match(result, /around 100 test participants/)
  assert.match(result, /Philippines/)
  assert.match(result, /analytics I recall/)
  assert.match(result, /checkout reach, not completed payment/)
  assert.doesNotMatch(copy, /revenue|A\/B|doubled|original report|shut down/)
  assert.doesNotMatch(copy, /[\u0400-\u04ff]/)
  assert.equal(container.querySelector('.caseDownloads'), null)
  const words = copy.trim().split(/\s+/).length
  assert.ok(words >= 1000 && words <= 1600, `Travel story length: ${words}`)
})

test('Travel separates original audit evidence from the interactive reconstruction', async () => {
  await mount('/portfolio/work/travel-ai/')
  const reconstruction = container.querySelector('[aria-labelledby="story-reconstruction"]')
  assert.match(reconstruction.textContent, /new interactive reconstruction/)
  assert.match(reconstruction.textContent, /mock travel data/)
  assert.match(reconstruction.textContent, /not screenshots of the historical deployed chat/)
  const link = reconstruction.querySelector('.caseStoryLink')
  assert.equal(link.href, 'https://simplenight-travel-assistant.miheenko.chatgpt.site/')
  assert.equal(link.target, '_blank')
  const images = [...container.querySelectorAll('.caseStory img')]
  assert.ok(images.length === 13)
  assert.equal(new Set(images.map(image => image.src)).size, images.length)
  assert.equal(container.querySelectorAll('.imagePlaceholder').length, 0)
  for (const image of images) {
    assert.ok(image.alt.length > 30)
    assert.equal(image.closest('a').href, image.src)
    const bytes = await readFile(new URL(`../public/${image.getAttribute('src').replace('/portfolio/', '')}`, import.meta.url))
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG')
    assert.equal(bytes.readUInt32BE(16), Number(image.getAttribute('width')))
    assert.equal(bytes.readUInt32BE(20), Number(image.getAttribute('height')))
  }
  for (const figure of reconstruction.querySelectorAll('figure')) assert.match(figure.textContent, /Reconstruction/)
  assert.ok(reconstruction.querySelectorAll('img').length === 6)
  assert.equal(container.querySelectorAll('.caseStoryNav button').length, 4)
})


test('homepage presents six disciplines without ratings or a separate Studio Range', async () => {
  await mount()
  assert.equal(container.querySelector('a[href="#studio"]'), null)
  assert.equal(container.querySelector('.studioSection'), null)
  assert.deepEqual([...container.querySelectorAll('.skill h3')].map(h => h.textContent),
    ['Product & UX', 'Web design & development', 'Media & presentations', 'Brand identity', 'AI & automation', 'Design leadership'])
  const skills = container.querySelector('#skills').textContent
  assert.match(skills, /HubSpot/)
  assert.match(skills, /Executive decks/)
  assert.doesNotMatch(skills, /%/)
})
