import '@fontsource/pixelify-sans/latin-700.css'
import './pocket.css'

const unit = document.querySelector('#pocket')
const panel = unit.querySelector('.panel')
const hint = document.querySelector('#hint')
const canvas = unit.querySelector('canvas')
const ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const keys = new Set()
const arcade = unit.closest('.arcade')
const room = document.querySelector('#playroom')
const sound = document.querySelector('#sound')
const expand = document.querySelector('#expand')
const anchor = document.createComment('handheld')
arcade.before(anchor)
let muted = localStorage.getItem('pocket-muted')==='true'
let audio, output
function syncSound(){
  sound.setAttribute('aria-pressed',String(muted))
  sound.querySelector('span').textContent=muted?'Muted':'Sound on'
  if(output) output.gain.value=muted?0:0.045
}
function unlock(){
  if(muted || !window.AudioContext)return
  if(!audio){
    audio=new AudioContext()
    output=audio.createGain()
    output.connect(audio.destination)
    syncSound()
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
}
function beep(notes,step=.065){
  if(muted || !output)return
  notes.forEach((hz,i)=>{
    const at=audio.currentTime+step*i
    const wave=audio.createOscillator()
    const env=audio.createGain()
    wave.type='square'
    wave.frequency.value=hz
    env.gain.setValueAtTime(0,at)
    env.gain.linearRampToValueAtTime(1,at+.004)
    env.gain.exponentialRampToValueAtTime(.001,at+step)
    wave.connect(env).connect(output)
    wave.start(at)
    wave.stop(at+step)
  })
}
syncSound()
sound.onclick=()=>{
  muted=!muted
  localStorage.setItem('pocket-muted',String(muted))
  syncSound()
  unlock()
  beep([523,784])
  unit.focus({preventScroll:true})
}
function openRoom(){
  if(room.open)return
  unlock()
  room.append(arcade)
  room.showModal()
  unit.focus({preventScroll:true})
  if(state==='home')beep([392,523,784])
}
function closeRoom(){
  if(!room.open)return
  blur()
  room.close()
  anchor.after(arcade)
  expand.focus({preventScroll:true})
}
expand.onclick=openRoom
unit.addEventListener('click',openRoom)
unit.addEventListener('pointerdown',unlock,true)
unit.addEventListener('keydown',unlock,true)
document.querySelector('#shrink').onclick=closeRoom
room.onclick=e=>{if(e.target===room)closeRoom()}
room.oncancel=e=>{e.preventDefault();closeRoom()}
arcade.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='m' && !e.ctrlKey && !e.metaKey && !e.repeat){
    e.preventDefault()
    sound.click()
  }
})
const titles = ['Star Catch','Roof Hop']
const info = [
  ['Mukundh A P','AI & full-stack developer. I build desktop tools and web apps.'],
  ['Experience','AI Solution Engineer Intern at GAIL, New Delhi · 2025'],
  ['Highlights','Smart India Hackathon winner · 2024']
]
let state, index, actions, game, page, score, player, target, time=0, last=0, frame
const ink = '#302432'
function rect(x,y,w,h,color){
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),w,h)
}
function sprite(rows,x,y,size,colors){
  rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if(colors[ch]) rect(x+i*size,y+j*size,size,size,colors[ch])
  }))
}
function cat(x,y,s=1){
  const blink=time%3.6>3.44
  sprite(['.#.....#..','.##...##..','.#######..','#########.',blink?'#########.':'##g###g##.','####p####.','.#######..','..#####..#','..#####..#','..#####.#.','..######..','..##.##...'],x,y,s,{'#':ink,g:'#d0ed83',p:'#ed9984'})
}
function star(x,y){
  sprite(['...x...','..xxx..','xxxxxxx','.xxxxx.','..xxx..','.xx.xx.','.x...x.'],x,y,1,{x:'#fff6a2'})
}
function sky(){
  const night=document.documentElement.dataset.theme==='night'
  const g=ctx.createLinearGradient(0,0,0,110)
  g.addColorStop(0,night?'#504464':'#f3a36e')
  g.addColorStop(1,night?'#e78f70':'#ffe8af')
  rect(0,0,160,120,g)
  for(let j=-12;j<=12;j++){
    const w=Math.round(Math.sqrt(150-j*j))
    rect(123-w,25+j,2*w,1,'#fff3bb')
  }
  for(const [x,y] of [[28,19],[91,32],[152,9]]){
    const left=(x+time*2)%204-26
    rect(left,y,29,3,'#fff4d6bb')
    rect(left+6,y-3,15,4,'#fff4d6bb')
    rect(left+11,y-6,7,4,'#fff4d6bb')
  }
  for(let i=0;i<2;i++){
    for(let x=0;x<160;x+=2){
      const y=48+i*14+10*Math.sin(x*.055+i*4)+4*Math.sin(x*.12)
      rect(x,y,2,90,i?'#71856a':'#a6aa78')
    }
  }
  for(const x of [2,12,23,134,148,157]){
    const top=42+(x%7)*3
    for(let n=0;n<4;n++) rect(x-2-n*2,top+n*5,5+n*4,9,'#405c50')
    rect(x,top+22,2,12,'#405c50')
  }
}
function ground(y){
  rect(0,y,160,120-y,'#513a37')
  rect(0,y,160,3,'#e1a367')
  for(let x=0;x<160;x+=10) rect(x,y+4,7,2,'#915449')
}
function paint(){
  sky()
  if(!['play','paused','over'].includes(state)){
    ground(55)
    cat(64,19,3)
    sprite(['xx.xx','xxxxx','.xxx.','..x..'],94,15+Math.sin(time*3)*2,2,{x:'#c94e31'})
    return
  }
  ground(103)
  cat(player.x,player.y)
  if(game===0){
    rect(target.x-1,target.y-1,9,9,'#ab5729')
    star(target.x,target.y)
  }else{
    rect(target.x,93,10,10,'#723b28')
    rect(target.x+1,94,8,8,'#de8151')
    rect(target.x+3,95,4,3,'#ffcf77')
  }
  rect(0,0,160,14,ink)
  ctx.fillStyle='#fff4d2'
  ctx.font='bold 10px monospace'
  ctx.fillText('SCORE '+score,5,10)
  ctx.fillText(game===0?'LIVES '+player.lives:'ROOF HOP',105,10)
}
function loop(now){
  const dt=Math.min(.04,(now-last)/1000)
  last=now
  if(state==='play') update(dt)
  time+=dt
  paint()
  frame=0
  if(state==='play'||(!reduced.matches && state==='home')) frame=requestAnimationFrame(loop)
}
function refresh(){
  cancelAnimationFrame(frame)
  last=performance.now()
  frame=requestAnimationFrame(loop)
}
function choose(i){
  index=i
  panel.querySelectorAll('button').forEach((b,n)=>b.classList.toggle('selected',n===i))
}
function menu(mode,heading,body,items,help){
  if(mode!==state && state && mode!=='over')beep(mode==='play'?[392,523,784]:mode==='paused'?[523,392]:[660,880])
  state=mode
  actions=items.map(item=>item[1])
  panel.className='panel '+mode
  panel.replaceChildren()
  for(const [tag,text] of [['strong',heading],['span',body]]){
    if(!text) continue
    const el=document.createElement(tag)
    el.textContent=text
    panel.append(el)
  }
  items.forEach(([label,run],i)=>{
    const b=document.createElement('button')
    b.textContent=label
    b.onpointerenter=()=>choose(i)
    b.onfocus=()=>choose(i)
    b.onclick=()=>{unit.focus({preventScroll:true});run()}
    panel.append(b)
  })
  hint.textContent=help
  choose(0)
  refresh()
}
function home(){
  menu('home','','',[['Play games',library],['About me',()=>profile(0)]],'↑ ↓ Choose  ·  A Select  ·  B Back')
}
function profile(n){
  page=n
  menu('profile',...info[n],[[n===2?'Home':'Next →',()=>n===2?home():profile(n+1)]],'← → Browse  ·  B Back')
}
function library(){
  menu('library','Arcade','',titles.map((title,i)=>[title,()=>ready(i)]),'↑ ↓ Choose  ·  A Select  ·  B Back')
}
function ready(i){
  game=i
  menu('ready',titles[i],i===0?'Move left or right to catch stars. Three misses end the game.':'Jump over crates. Press A, ↑ or tap the screen.',[['Start',start]],'A Start  ·  B Back')
}
function start(){
  player={x:game===0?75:24,y:91,vy:0,lives:3}
  target={x:game===0?77:160,y:15}
  score=0
  resume()
}
function resume(){
  menu('play','','',[],game===0?'← → Move  ·  Start pauses  ·  B Exit':'A or tap to jump  ·  Start pauses  ·  B Exit')
}
function pause(){
  keys.clear()
  menu('paused','Paused','',[['Resume',resume],['Quit',library]],'A Select  ·  B Exit')
}
function finish(){
  beep([392,330,262,196,131],.14)
  const key='pocket-best-'+game
  const best=Math.max(score,Number(localStorage.getItem(key))||0)
  localStorage.setItem(key,best)
  menu('over','Game over','Score '+score+' · Best '+best,[['Retry',start],['Games',library]],'A Select  ·  B Back')
}
function move(dx){
  player.x=Math.max(0,Math.min(150,player.x+dx))
}
function update(dt){
  if(game===0){
    move((Number(keys.has('right'))-Number(keys.has('left')))*dt*114)
    target.y+=dt*Math.min(108,36+score*4)
    const caught=target.y>=85 && target.y<=102 && Math.abs(target.x+3-player.x-5)<9
    if(caught || target.y>=103){
      if(caught){score++;beep([784,1047,1568])}
      else if(--player.lives===0) return finish()
      else beep([247,165],.1)
      target={x:Math.random()*151,y:15}
    }
  }else{
    player.vy+=315*dt
    player.y+=player.vy*dt
    if(player.y>=91){player.y=91;player.vy=0}
    target.x-=Math.min(143,68+score*4)*dt
    if(target.x<32 && target.x>15 && player.y>82) return finish()
    if(target.x < -10){score++;beep([880,1175]);target.x=160+Math.random()*52}
  }
}
function input(key){
  if(key==='menu') return home()
  if(key==='b'){
    if(state==='profile' && page) return profile(page-1)
    return ['profile','library','home'].includes(state)?home():library()
  }
  if(state==='play'){
    if(key==='pause') return pause()
    if(game===1 && ['a','up'].includes(key) && player.y===91){player.vy=-134;beep([262,392,523,659],.037)}
    if(game===0 && ['left','right'].includes(key)) move(key==='left'?-7:7)
    return
  }
  if(state==='profile' && ['left','right'].includes(key)) return profile((page+(key==='left'?2:1))%3)
  if(key==='pause' && state==='paused') return resume()
  if(key==='pause'||key==='a') return actions[index]()
  beep([494],.05)
  choose((index+(['up','left'].includes(key)?-1:1)+actions.length)%actions.length)
}
for(const button of unit.querySelectorAll('[data-key]')){
  const key=button.dataset.key
  button.onpointerdown=e=>{
    button.focus({preventScroll:true})
    button.setPointerCapture(e.pointerId)
    keys.add(key)
    input(key)
  }
  button.onlostpointercapture=()=>keys.delete(key)
  button.onclick=e=>{if(e.detail===0)input(key)}
}
canvas.onpointerdown=e=>{
  if(state!=='play')return
  if(game===1)input('a')
  else move(e.offsetX/canvas.clientWidth*160-5-player.x)
}
const mapping={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'a',' ':'a',a:'a',b:'b',Escape:'b',p:'pause'}
unit.onkeydown=e=>{
  if(room.open && e.key==='Escape')return
  const key=mapping[e.key]
  if(!key||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.target.tagName==='BUTTON' && ['Enter',' '].includes(e.key) && state!=='play')return
  e.preventDefault()
  if(e.repeat)return
  if(!room.open)openRoom()
  keys.add(key)
  input(key)
}
unit.onkeyup=e=>keys.delete(mapping[e.key])
function blur(){keys.clear();if(state==='play')pause()}
unit.onfocusout=e=>{if(!arcade.contains(e.relatedTarget))blur()}
window.addEventListener('blur',blur)
new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting){blur();cancelAnimationFrame(frame)}
  else refresh()
}).observe(unit)
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
reduced.addEventListener('change',refresh)
home()
