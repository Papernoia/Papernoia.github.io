(() => {
  const root = document.querySelector('#moments')
  const track = root.querySelector('.moment-track')
  const [left, right, close, prev, next] = root.querySelectorAll('button')
  const dialog = root.querySelector('dialog')
  const large = dialog.querySelector('img')
  let slides = [], index = 0
  function show(i) {
    index = (i + slides.length) % slides.length
    const { src, caption } = slides[index]
    large.src = src
    large.alt = caption || '照片 ' + (index + 1)
    dialog.querySelector('div').textContent = `${index + 1} / ${slides.length}　${caption}`
    if (!dialog.open) dialog.showModal()
  }
  close.onclick = () => dialog.close()
  prev.onclick = () => show(index - 1)
  next.onclick = () => show(index + 1)
  dialog.onkeydown = e => {
    if (e.key === 'ArrowLeft') prev.click()
    if (e.key === 'ArrowRight') next.click()
  }
  let startX
  large.ontouchstart = e => { startX = e.touches[0].clientX }
  large.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - startX
    if (Math.abs(dx) > 50) show(index + Math.sign(-dx))
  }
  function update() {
    left.disabled = track.scrollLeft < 1
    right.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1
  }
  function move(direction) {
    track.scrollBy({ left: direction * track.firstElementChild.offsetWidth,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  left.onclick = () => move(-1)
  right.onclick = () => move(1)
  track.onscroll = update
  new ResizeObserver(update).observe(track)
  update()
  function add(parent, tag, text, css) {
    const el = document.createElement(tag)
    if (css) el.className = css
    if (text) el.textContent = text
    parent.append(el)
    return el
  }
  fetch('/data/album.json', { cache: 'no-cache' }).then(r => r.json()).then(entries => {
    track.textContent = entries.length ? '' : '第一张照片，还在路上。'
    for (const { date, caption, photos } of entries) {
      const item = add(track, 'article')
      const label = new Date(date).toLocaleString('zh-CN', { year:'numeric', month:'long', day:'numeric', weekday:'short', hour:'2-digit', minute:'2-digit', hour12:false })
      add(item, 'time', label).dateTime = date
      const card = add(item, 'div', '', 'moment-card')
      if (caption) add(card, 'div', caption, 'moment-text')
      const grid = add(card, 'div', '', 'moment-grid')
      for (const src of photos) {
        const i = slides.push({ src, caption }) - 1
        const btn = add(grid, 'button')
        btn.onclick = () => show(i)
        const img = add(btn, 'img')
        img.loading = 'lazy'
        img.alt = `${label} · 照片 ${i + 1}`
        img.src = src
      }
    }
    prev.hidden = next.hidden = slides.length < 2
    update()
  }).catch(() => { track.textContent = '相册暂时加载失败，请刷新重试。' })
})()
