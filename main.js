import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'


import {createIcons, Sun, Moon, ArrowDown, ArrowUpRight, ArrowUp, Mail, Download, Copy, Trophy, House, PanelsTopLeft, UserRound, Globe, Award, X} from 'lucide'
import './style.css'
import './heatmap.js'

const $ = selector => document.querySelector(selector)
const projects = [
  {name:'Slot',label:'Offline planner & focus timer',date:'Dec 2026',preview:'slot',alt:'Slot’s weekly time-blocking calendar and notebook in the paper theme',
   stack:['Tauri 2','React','TypeScript','Vite','Tailwind CSS'],
   story:['I built Slot to plan my day without switching between a calendar, a notebook, and a timer. I can turn a task into a time block, start a focus session, and keep Markdown notes beside the schedule.','Everything stays on the desktop and works without an account. The timer catches up after sleep, and the planner supports undo, redo, and local JSON backups.'],
   link:'https://github.com/MukundhArul/slot'},
  {name:'Nyx',label:'Interactive desktop companion',date:'Jun 2026',preview:'nyx',alt:'Nyx, a black pixel cat with green eyes',
   stack:['Python','PyQt6','Windows API'],
   story:['Nyx is a tiny companion that lives on a transparent desktop overlay. I built a renderer that turns grids of text characters into animated pixel art in real time.','Nyx reacts when you switch to apps like Spotify or YouTube. A built-in Pomodoro timer and wellness reminders help you take breaks.'],
   link:'https://github.com/MukundhArul/Nyx'},
  {name:'Tether CRM',label:'Client relationship platform',date:'Dec 2025',preview:'tether',alt:'Tether sales dashboard with analytics and pipeline charts',
   stack:['Next.js','FastAPI','Clerk','PostgreSQL','Supabase'],
   story:['I built Tether to keep customer records, conversations, and sales stages in one place and automate routine tracking.','I used Clerk to manage sessions across user roles and designed the PostgreSQL schema and indexes around the connections between accounts, interactions, and pipeline stages.'],
   link:'https://tether-crm.vercel.app/'}
]
const tags = list => list.map(skill=>`<span>${skill}</span>`).join('')
const dialog = $('dialog'), storyPanel = $('#story')
projects.forEach(({name,label,preview,alt,stack,story,date,link}) => {
  const card = document.createElement('button')
  card.className = 'card'
  const media = preview === 'nyx'
    ? `<span class="sprite" role="img" aria-label="${alt}"></span>`
    : `<img src="/previews/${preview}.svg" alt="">`
  card.innerHTML = `<div class="scene ${preview}">${media}</div><div class="caption"><div><h3>${name}</h3>${label}</div><i data-lucide="arrow-up-right"></i></div>`
  card.onclick = () => {
    const scene = $('dialog .scene')
    scene.className = 'scene ' + preview
    scene.innerHTML = preview === 'nyx' ? media : `<img src="/previews/${preview}.png" alt="${alt}">`
    $('#title').textContent = name
    storyPanel.innerHTML = `<small>${date}</small><div class="tags">${tags(stack)}</div>
      ${story.map(text=>`<p>${text}</p>`).join('')}
      <a class="primary" href="${link}" target="_blank" rel="noopener">${link.includes('github.com')?'View on GitHub':'Open Tether'} ↗</a>`
    dialog.showModal()
  }
  $('.cards').append(card)
})
createIcons({icons:{Sun,Moon,ArrowDown,ArrowUpRight,ArrowUp,Mail,Download,Copy,Trophy,House,PanelsTopLeft,UserRound,Globe,Award,X}})
dialog.onclick = event => {
  if(event.target === dialog) dialog.close()
}
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const sky = $('.aurora')
new ResizeObserver(([entry])=>{
  const {width:w,height:h} = entry.contentRect
  const route = `M-40 ${h*.68} C${w*.18} ${h*.95} ${w*.22} ${h*.05} ${w*.43} ${h*.43}
    S${w*.76} ${h*.94} ${w+40} ${h*.18}`.replace(/\s+/g,' ')
  sky.style.setProperty('--route',`path("${route}")`)
  sky.querySelector('path').setAttribute('d',route)
}).observe(sky)
$('#theme').onclick = event => {
  const toggle = () => {
    localStorage.theme = root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night'
  }
  if(reduced.matches || !document.startViewTransition) return toggle()
  const {clientX:x,clientY:y} = event
  document.startViewTransition(toggle).ready.then(() => {
    root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(150vmax at ${x}px ${y}px)`]},
      {duration:660,easing:'ease-out',pseudoElement:'::view-transition-new(root)'})
  })
}
const links = [...document.querySelectorAll('nav a')]
function highlight(){
  let current = links.findLast(a => $(a.hash).getBoundingClientRect().top <= innerHeight*.32) || links[0]
  if(scrollY + innerHeight >= root.scrollHeight-2) current = links.at(-1)
  if(current.hasAttribute('aria-current')) return
  links.forEach(a=>a.removeAttribute('aria-current'))
  current.setAttribute('aria-current','location')
}
addEventListener('scroll', highlight, {passive:true})
highlight()


let reset
$('#copy').onclick = async () => {
  const status = $('.email span')
  const address = $('.email a')
  try {
    await navigator.clipboard.writeText(address.textContent.trim())
    status.textContent = 'Copied!'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(address)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    status.textContent = 'Email selected'
  }
  clearTimeout(reset)
  reset = setTimeout(()=>status.textContent='',2400)
}

const reveals = new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting) continue
    reveals.unobserve(target)
    if(!reduced.matches) target.animate(
      [{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],
      {duration:680,delay:80*(target.dataset.order||0),easing:'cubic-bezier(.18,.8,.24,1)',fill:'backwards'})
  }
},{rootMargin:'0px 0px -4% 0px'})
for(const selector of ['.card','.columns>div','#awards details','#contact']){
  document.querySelectorAll(selector).forEach((el,i)=>{
    el.dataset.order = i
    reveals.observe(el)
  })
}



const clock = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})
function showTime(){ $('time').textContent = clock.format(new Date()) }
showTime()
setInterval(showTime,10000)

const dock = $('.dock')
const controls = [...dock.children]
dock.onpointermove = event => {
  if(reduced.matches || event.pointerType !== 'mouse') return
  for(const item of controls){
    const box = item.getBoundingClientRect()
    const distance = Math.abs(event.clientX - box.left - box.width/2)
    item.style.setProperty('--lift',Math.max(0,1-distance/85)**2)
  }
}
dock.onpointerleave = () => controls.forEach(item=>item.style.removeProperty('--lift'))








