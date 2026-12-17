const page = document.body.dataset.page
const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const params = new URLSearchParams(location.search)

function legacy() {
  if (page !== 'index' || !location.hash) return
  let [id, filter] = location.hash.slice(1).split('/')
  if (id === 'works' && ['atlas', 'inspect', 'bench'].includes(filter)) {
    id = filter
    filter = ''
  }
  if (id === 'categories' && ['工程实践', encodeURIComponent('工程实践')].includes(filter)) {
    id = 'works'
    filter = ''
  }
  if (!/^[a-z0-9-]+$/.test(id) || id === 'home') return
  location.replace(id + '.html' + (filter ? '?filter=' + filter : ''))
}
legacy()
window.addEventListener('hashchange', legacy)

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}
$('#theme').onclick = () => {
  const root = document.documentElement
  const theme = getComputedStyle(root).colorScheme === 'dark' ? 'light' : 'dark'
  root.dataset.theme = theme
  try { localStorage.theme = theme } catch {}
}

function filterItems(value) {
  for (const button of all('[data-filter]')) button.setAttribute('aria-pressed', button.dataset.filter === value)
  for (const row of all('[data-category]')) {
    row.hidden = !!value && (page === 'tags' ? !JSON.parse(row.dataset.tags).includes(value) : row.dataset.category !== value)
  }
}
if ($('[data-filter]')) {
  const buttons = all('[data-filter]')
  const apply = () => filterItems(buttons.find(b => b.dataset.filter === new URLSearchParams(location.search).get('filter'))?.dataset.filter || '')
  for (const button of buttons) button.onclick = () => {
    history.pushState(null, '', location.pathname + '?filter=' + encodeURIComponent(button.dataset.filter))
    apply()
  }
  apply()
  window.addEventListener('popstate', apply)
}

if (page === 'search') {
  const input = $('#query')
  input.value = params.get('q') || ''
  input.oninput = () => {
    const query = input.value.trim().toLowerCase()
    history.replaceState(null, '', '?q=' + encodeURIComponent(input.value))
    const result = $('#results')
    result.replaceChildren()
    for (const entry of entries) {
      const match = [entry.title, entry.category, ...entry.tags, entry.text].join(' ').toLowerCase()
      if (!query.split(/\s+/).every(word => match.includes(word))) continue
      const link = document.createElement('a')
      link.href = entry.id + '.html'
      link.className = 'row'
      for (const [type, value] of [['time',entry.updated], ['strong',entry.title], ['small',entry.category]]) {
        const node = document.createElement(type)
        node.textContent = value
        link.append(node)
      }
      result.append(link)
    }
    $('#count').textContent = result.childElementCount ? '共 ' + result.childElementCount + ' 条结果' : '没有找到相关内容，试试其他关键词。'
  }
  input.oninput()
}

const video = $('video')
if (video) {
  const key = 'lesson:' + page
  const state = read(key, {})
  const button = $('#complete')
  const update = () => {
    button.textContent = state.done ? '已学完 ✓ · 撤销' : '标为已学完'
    store(key, state)
  }
  store('lastLesson', page)
  button.onclick = () => { state.done = !state.done; update() }
  update()
  const resume = () => {
    if (state.time > 2 && state.time < video.duration-2) video.currentTime = state.time
  }
  if (video.readyState) resume()
  else video.addEventListener('loadedmetadata', resume, {once:true})
  const save = () => {
    if (!video.readyState) return
    state.time = Math.floor(video.currentTime)
    store(key, state)
  }
  video.ontimeupdate = () => { if (!video.paused && Math.abs(video.currentTime-(state.time || 0))>4) save() }
  video.onpause = save
  window.addEventListener('pagehide', save)
  video.onended = () => { state.done = true; state.time = 0; update() }
}

function showProgress() {
  const progress = $('.progress')
  if (!progress) return
  const lessons = progress.dataset.chapters.split(',')
  let done = 0
  for (const id of lessons) {
    const state = read('lesson:' + id, {})
    if (state.done) done++
    const status = document.querySelector('[data-id="' + id + '"] small')
    if (status) status.textContent = state.done ? '已学完 ✓' : state.time ? '已看 ' + Math.floor(state.time/60) + ':' + String(state.time%60).padStart(2,'0') : ''
  }
  const last = read('lastLesson', '')
  const resume = lessons.includes(last) && !read('lesson:' + last, {}).done ? last : lessons.find(id => !read('lesson:' + id, {}).done)
  const target = resume ? resume + '.html' : 'course.html'
  progress.textContent = page === 'index' ? '' : '已学完 ' + done + ' / ' + lessons.length
  if (resume) {
    const action = document.createElement(page === 'index' ? 'span' : 'a')
    action.textContent = (last ? '继续学习' : '开始学习') + ' · 第 ' + Number(resume) + ' 章 →'
    if (page === 'index') $('.course').href = target
    else action.href = target
    progress.append(action)
  }
}
window.addEventListener('pageshow', showProgress)

if ($('#reading')) {
  const section = $('article section')
  const meter = $('#reading progress')
  const button = $('#reading button')
  const key = 'read:' + page
  const position = read(key, 0)
  if (position > .03 && position < .98) {
    button.hidden = false
    button.textContent = '继续上次阅读 · ' + Math.round(position * 100) + '%'
    button.onclick = () => {
      button.hidden = true
      window.scrollTo(0, section.offsetTop + position * Math.max(0, section.offsetHeight - innerHeight))
    }
  }
  let timer
  function measure() {
    const height = section.offsetHeight - innerHeight
    meter.value = height > 0 ? (scrollY - section.offsetTop) / height : 0
    if (meter.value > 0) {
      button.hidden = true
      clearTimeout(timer)
      timer = setTimeout(() => store(key, meter.value), 200)
    }
  }
  window.addEventListener('scroll', measure, {passive:true})
  window.addEventListener('pagehide', () => { if (meter.value > 0) store(key, meter.value) })
}
