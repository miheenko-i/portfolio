import { springValue } from 'motion'

// Keep the two words independent: on phones they start on different lines.
export function masthead(bar, request) {
  const title = document.querySelector('.cover h1')
  const cover = title.closest('.cover')
  const stage = title.parentElement
  const portrait = title.querySelector('.headshot')
  const role = bar.querySelector('.brandRole')
  const logo = bar.querySelector('.brandArea .brandText')
  const targets = logo.querySelectorAll('span')
  const words = title.querySelectorAll('.lettering')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const rest = springValue(0, { stiffness: 104, damping: 16, mass: 1 })
  let distance, origin, pieces, picture, restingScale
  let ready = false, hover = false, focused = false, wasDocked = false
  let settle

  // Fit the two words using TikTok Sans' width axis. Keep the portrait and both gaps fixed.
  function fitName(width) {
    if (innerWidth <= 640) {
      title.style.removeProperty('--width-axis')
      return
    }
    const gap = parseFloat(getComputedStyle(title).columnGap)
    const available = width - portrait.offsetWidth - 2 * gap
    const measureAt = axis => {
      title.style.setProperty('--width-axis', axis)
      return words[0].offsetWidth + words[1].offsetWidth
    }
    const normal = measureAt(100)
    const other = available < normal ? 90 : 125
    const difference = measureAt(other) - normal
    const axis = difference ? 100 + (available - normal) * (other - 100) / difference : 94
    title.style.setProperty('--width-axis', Math.max(88, Math.min(127, axis)))
  }

  function measure() {
    const rect = stage.getBoundingClientRect()
    fitName(rect.width)
    origin = rect.top + scrollY
    distance = Math.max(160, Math.min(360, innerHeight * .36))
    const gap = parseFloat(getComputedStyle(bar).columnGap)
    const columns = innerWidth <= 1110 ? 2 : 4
    restingScale = innerWidth <= 640 ? .62 : ((rect.width + gap) / columns - gap) / rect.width
    picture = { x: portrait.offsetLeft, y: portrait.offsetTop }
    pieces = [...words].map((word, i) => {
      const target = targets[i].getBoundingClientRect()
      return {
        word, x: word.offsetLeft, y: word.offsetTop, width: word.offsetWidth,
        endX: target.left - rect.left, endY: target.top - origin + (target.height - target.width / word.offsetWidth * word.offsetHeight) / 2,
        endScale: target.width / word.offsetWidth,
      }
    })
    request()
  }

  function sync() {
    const progress = Math.max(0, Math.min(1, scrollY / distance))
    const docked = reduce.matches ? scrollY > 42 : progress >= 1
    const shrink = reduce.matches ? 0 : rest.get()
    if (docked && wasDocked) return
    wasDocked = docked
    const scale = 1 - shrink * (1 - restingScale)
    const t = reduce.matches ? 0 : 1 - (1 - progress) ** 2
    const vertical = t ** 2.6
    const compensation = reduce.matches ? 0 : Math.min(scrollY, distance)
    const hidden = docked && !reduce.matches
    const shade = Math.max(0, 1 - shrink)
    cover.style.setProperty('--shade', shade)
    bar.classList.toggle('compact', docked)
    role.style.opacity = reduce.matches ? (docked ? 0 : 1) : Math.max(0, 1 - progress * 6)
    logo.style.opacity = docked ? 1 : 0
    for (const { word, x, y, endX, endY, endScale } of pieces) {
      // Bring the surname past the first name before aligning their baselines.
      const around = y > 0 ? t * (1 - t) * (pieces[0].width * scale + endX) : 0
      const left = x * scale * (1 - t) + endX * t + around
      const top = y * scale * (1 - vertical) + endY * vertical
      const size = scale * (1 - t) + endScale * t
      word.style.visibility = hidden ? 'hidden' : ''
      word.style.pointerEvents = progress > .1 ? 'none' : ''
      word.style.transform = 'translate3d(' + (left - x) + 'px,' + (compensation + top - y) + 'px,0) scale(' + size + ')'
    }
    const size = scale * (1 - t)
    const left = picture.x * (size - 1)
    const top = compensation + picture.y * (size - 1) - origin * vertical
    portrait.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0) scale(' + size + ')'
    portrait.style.opacity = Math.max(0, 1 - progress * 2.5)
    portrait.style.pointerEvents = progress > .3 ? 'none' : ''
    portrait.tabIndex = progress > .3 ? -1 : 0
  }

  const resize = new ResizeObserver(measure)
  resize.observe(stage)
  resize.observe(logo)
  resize.observe(title)
  document.fonts?.addEventListener('loadingdone', measure)
  const update = () => {
    clearTimeout(settle)
    if (focused || hover || reduce.matches) rest.set(0)
    else if (ready) {
      rest.set(-.035)
      settle = setTimeout(() => rest.set(1), 115)
    }
  }
  const enter = event => { if (event.pointerType === 'mouse') { hover = true; update() } }
  const leave = () => { hover = false; update() }
  const focus = () => { focused = true; update() }
  const blur = () => { focused = false; update() }
  const prepare = setTimeout(() => { ready = true; update() }, 3500)
  rest.on('change', request)
  reduce.addEventListener('change', measure)
  title.addEventListener('pointerenter', enter)
  title.addEventListener('pointerleave', leave)
  title.addEventListener('focusin', focus)
  title.addEventListener('focusout', blur)
  measure()
  return {
    sync,
    destroy() {
      clearTimeout(prepare)
      clearTimeout(settle)
      rest.destroy()
      resize.disconnect()
      document.fonts?.removeEventListener('loadingdone', measure)
      reduce.removeEventListener('change', measure)
      title.removeEventListener('pointerenter', enter)
      title.removeEventListener('pointerleave', leave)
      title.removeEventListener('focusin', focus)
      title.removeEventListener('focusout', blur)
    },
  }
}
