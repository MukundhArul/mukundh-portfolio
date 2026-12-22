const map = document.querySelector('#heatmap')
const count = document.querySelector('#count')
const format = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
const describe = n => n.toLocaleString()+' contribution'+(n===1?'':'s')

function render(days){
  const total = days.reduce((sum,day)=>sum+day[1],0)
  const summary = describe(total)+' · '+format.format(new Date(days[0][0]))+' – '+format.format(new Date(days.at(-1)[0]))
  count.textContent = summary
  const cells = []
  const offset = new Date(days[0][0]).getUTCDay()
  const weeks = Math.ceil((days.length+offset)/7)
  map.style.setProperty('--weeks',weeks)
  days.forEach(([date,n,level],i)=>{
    const week = Math.floor((offset+i)/7)+1
    const weekday = (offset+i)%7
    if(weekday===0 && Number(date.slice(-2))<=7 && week<weeks){
      const label = document.createElement('span')
      label.style.gridArea = '1 / '+week
      label.textContent = format.format(new Date(date)).slice(0,3)
      map.append(label)
    }
    const cell = document.createElement('button')
    const text = describe(n)+' on '+format.format(new Date(date))
    cell.style.gridArea = (weekday+2)+' / '+week
    cell.dataset.level = level
    cell.setAttribute('aria-label',text)
    cell.tabIndex = i===days.length-1?0:-1
    cell.onpointerenter = cell.onfocus = cell.onclick = ()=>count.textContent=text
    cell.onkeydown = event=>{
      const step = {ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7}[event.key]
      if(!step) return
      event.preventDefault()
      cells[i+step]?.focus()
    }
    cells.push(cell)
    map.append(cell)
  })
  map.onpointerleave = map.onfocusout = ()=>count.textContent=summary
  const viewport = map.parentElement
  new ResizeObserver(()=>{ viewport.scrollLeft = map.scrollWidth }).observe(viewport)
}
async function load(){
  for(const url of ['/api/github','/contributions.json']){
    try{
      const response = await fetch(url,{signal:AbortSignal.timeout(7000)})
      if(!response.ok) continue
      const data = await response.json()
      if(Array.isArray(data) && data.length>=365) return render(data)
    }catch{ /* Static hosts can use the bundled snapshot. */ }
  }
  count.textContent='Calendar unavailable. View activity on GitHub ↗'
  count.onclick=()=>document.querySelector('.activity-head a').click()
}
load()
