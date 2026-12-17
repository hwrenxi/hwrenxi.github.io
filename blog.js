const main = document.querySelector('main')
const posts = [...document.querySelector('#posts').content.querySelectorAll('article')]
const nav = document.querySelector('nav')
const menu = {
  home:['首页','M3 11 12 3 21 11M5 10V21H10V14H14V21H19V10'],
  works:['作品','M3 7H21V20H3ZM8 7V4H16V7M3 12H21M12 11V14'],
  course:['课程','M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21'],
  archive:['归档','M3 4H21V9H3ZM5 9V21H19V9M10 13H14'],
  tags:['标签','M3 3H12L22 13 13 22 3 12ZM8 8h.1'],
  categories:['分类','M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'],
  about:['关于','M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21Q4 14 12 14T20 21'],
  search:['搜索','M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21']
}
const icon = d => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`
for (const [id,[label,path]] of Object.entries(menu))
  nav.innerHTML += `<a href="#${id}">${icon(path)}${label}</a>`
const tags = p => p.dataset.tags.split(',')
const groups = {
  tags: [...new Set(posts.flatMap(tags))],
  categories: [...new Set(posts.map(p=>p.dataset.category))]
}
for (const [key,n] of Object.entries({archive:posts.length,tags:groups.tags.length,categories:groups.categories.length}))
  document.querySelector('#counts').innerHTML += `<a href="#${key}"><b>${n}</b>${key==='archive'?'文章':menu[key][0]}</a>`
const postDate = p => p.dataset.date || '2026-12-17'
const list = items => items.map(p=>`<a class="row" href="#${p.id}"><time datetime="${postDate(p)}">${postDate(p).slice(5)}</time>${p.querySelector('h1').textContent}</a>`).join('') || '<p>没有找到相关文章，试试其他关键词。</p>'
function display(post,full) {
  const p = post.cloneNode(true)
  p.removeAttribute('id')
  const h = p.querySelector('h1')
  if (!full) {
    h.innerHTML = `<a href="#${post.id}">${h.textContent}</a>`
    p.querySelector('section').outerHTML = `<a class="more" href="#${post.id}">${post.id==='course'?'查看课程目录':'阅读全文'} »</a>`
  } else {
    if (post.id==='course') {
      p.querySelector(':scope > p').remove()
      const contents=[...p.querySelectorAll('h2')].find(h=>h.textContent==='课程目录')
      const jump=document.createElement('button')
      jump.textContent='跳到章节目录'
      jump.onclick=()=>contents.scrollIntoView()
      p.querySelector('.resources').prepend(jump)
    }
    p.insertAdjacentHTML('beforeend','<div class="links">'+tags(post).map(t=>`<a href="#tags/${t}"># ${t}</a>`).join('')+'</div><a class="more" href="#home">返回首页</a>')
  }
  p.querySelector('h1').insertAdjacentHTML('afterend',`<div class="meta">${icon('M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7')}发表于 ${postDate(post)} <i></i>${icon('M2 5H9L12 8H22V20H2Z')}分类于 <a href="#categories/${post.dataset.category}">${post.dataset.category}</a></div>`)
  main.append(p)
}
function render(){
  let [key,filter] = location.hash.slice(1).split('/')
  try {filter=decodeURIComponent(filter||'')} catch {filter=''}
  const post=posts.find(p=>p.id===key)
  if (!Object.hasOwn(menu,key)) key='home'
  for(const a of nav.children) a.setAttribute('aria-current',a.hash==='#'+(post?.matches('.lesson')?'course':key)?'page':'false')
  document.title=(post?.querySelector('h1').textContent || (key==='home'?'':menu[key][0]))+ (post||key!=='home'?' | ':'')+'Renxi 的技术博客'
  main.replaceChildren()
  if (post) display(post,true)
  else if(key==='home') {
    const works = posts.find(p=>p.id==='works')
    if (works) display(works,false)
    for (const p of posts) {
      if (p!==works && (!p.matches('.lesson') || p.id==='course')) display(p,false)
    }
  }
  else {
    const box=document.createElement('article')
    main.append(box)
    box.innerHTML='<h1>'+menu[key][0]+'</h1>'
    if(key==='archive') box.innerHTML+='<h2>2026</h2>'+list(posts)
    if(key==='about') box.innerHTML+=`
      <img class="cover" style="margin-top:24px" src="dusk.svg" alt="落日下的群山与湖面">
      <h2>你好，我是 Renxi。</h2>
      <p>我在这里记录个人技术输出。我喜欢把复杂的问题画成图，或者用一组能手算的数字讲清楚。</p>
      <p>三人行，必有我师焉</p>
      <div class="links"><a href="#course">模型评测课程</a><a href="#works">我的作品</a><a href="#categories/开源贡献与交流">开源贡献与交流</a><a href="https://github.com/hwrenxi">GitHub</a></div>`
    if(key==='tags'||key==='categories'){
      const match=(p,t)=>key==='tags'?tags(p).includes(t):p.dataset.category===t
      box.innerHTML+='<div class="links">'+groups[key].map(t=>`<a class="${filter===t?'active':''}" href="#${key}/${t}">${t} (${posts.filter(p=>match(p,t)).length})</a>`).join('')+'</div>'+list(posts.filter(p=>!filter||match(p,filter)))
    }
    if(key==='search'){
      box.innerHTML+='<input type="search" aria-label="搜索文章" placeholder="搜索标题、正文或标签"><div aria-live="polite"></div>'
      const input=box.querySelector('input')
      input.oninput=()=>box.lastChild.innerHTML=list(posts.filter(p=>(p.textContent+p.dataset.tags+p.dataset.category).toLowerCase().includes(input.value.trim().toLowerCase())))
      input.oninput()
      input.focus()
    }
  }
  window.scrollTo(0,0)
  if(key==='works' && filter) document.getElementById(filter)?.scrollIntoView()
}
window.onhashchange=render
render()
