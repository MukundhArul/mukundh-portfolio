import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:4192,strictPort:true}})
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge'})
try{
const p=await browser.newPage({viewport:{width:1366,height:900},deviceScaleFactor:.75})
p.setDefaultTimeout(4500)
p.on('pageerror',console.error)
await p.addInitScript(()=>{
  window.cardFrames=[]
  function sample(){
    const card=document.querySelector('.card')
    if(card) window.cardFrames.push(Number(getComputedStyle(card).opacity))
    if(window.cardFrames.length<90) requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
})
await p.goto('http://127.0.0.1:4192/')
await p.waitForSelector('.card')
await p.waitForTimeout(2100)
const frames=await p.evaluate(()=>window.cardFrames)
assert.ok(frames.length && frames.every((opacity,i)=>i===0 || opacity>=frames[i-1]),'Cards must not flash before fading in')
await p.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await p.waitForTimeout(1200);await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(1100);await p.screenshot({path:'test-results/desktop.png',fullPage:false})
await p.click('nav a[href="#work"]')
await p.waitForTimeout(1100)
await p.hover('.card .nyx')
await p.waitForTimeout(950)
await p.locator('#work').screenshot({path:'test-results/projects.png'})
for(const id of ['slot','tether']){
  assert.equal(await p.locator('.card .'+id+' img').getAttribute('src'),'/previews/'+id+'.svg')
}
const planeX=()=>p.locator('.plane').evaluate(el=>el.getBoundingClientRect().x)
const before=await planeX()
await p.waitForTimeout(250)
assert.notEqual(await planeX(),before)
await p.locator('.aurora').screenshot({path:'test-results/sky.png'})
await p.locator('#activity').scrollIntoViewIfNeeded()
await p.waitForSelector('#heatmap button')
console.log(await p.innerText('#count'))
await p.locator('#activity').screenshot({path:'test-results/heat.png'})
await p.click('#theme')
await p.waitForTimeout(800)
await p.click('nav a[href="#home"]')
await p.waitForTimeout(1000)
await p.locator('.nyx-hero img').evaluate(img=>img.decode())
const [download]=await Promise.all([p.waitForEvent('download'),p.click('a[download]')])
console.log(download.suggestedFilename(),await download.failure())
const previewRequests=[]
p.on('request',request=>{
  if (/\/previews\/(slot|tether)\.png$/.test(request.url())) previewRequests.push(request.url())
})
for(let i of [0,1,2]){
await p.locator('.card').nth(i).click()
if(i!==1){
  const photo=p.locator('dialog .scene img')
  assert.ok(await photo.evaluate(img=>img.complete && img.naturalWidth>0))
  await photo.evaluate(img=>img.decode())
  assert.equal(await photo.getAttribute('src'),i===0?'/previews/slot.png':'/previews/tether.png')
}
console.log(await p.locator('dialog .scene').getAttribute('class'),await p.locator('#story a').getAttribute('href'))
await p.keyboard.press('Escape')
}
assert.deepEqual(previewRequests, [], 'Opening a project should reuse its preloaded screenshot')
await p.locator('summary').nth(1).click()
await p.click('#copy')
await p.waitForTimeout(250)
console.log(await p.innerText('[role=status]'))
await p.emulateMedia({reducedMotion:'reduce'})
for(const id of ['work','about','awards','contact','home']){
  await p.click('nav a[href="#'+id+'"]')
  await p.waitForTimeout(100)
  assert.equal(await p.locator('nav [aria-current]').getAttribute('href'),'#'+id)
  const offset=await p.locator('.dock').evaluate(nav=>{
    const transform=getComputedStyle(nav,'::after').transform
    return new DOMMatrix(transform).m41 - nav.querySelector('[aria-current]').offsetLeft + nav.firstElementChild.offsetLeft
  })
  assert.ok(Math.abs(offset)<1,'Dock highlight should align with '+id)
}
for(let width of [320,375,590,801,1024,390]){
await p.setViewportSize({width,height:860})
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
assert.ok(await p.locator('.dock').evaluate(el=>el.getBoundingClientRect().left>=0))
}
await p.mouse.move(0,0);await p.screenshot({path:'test-results/mobile.png'})
await p.locator('#activity').screenshot({path:'test-results/heat-mobile.png'})
await p.locator('.aurora').screenshot({path:'test-results/sky-mobile.png'})
assert.equal(await p.locator('.plane').evaluate(el=>el.getAnimations().length),0)
}finally{await browser.close();await server.close()}
