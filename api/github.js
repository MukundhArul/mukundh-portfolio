let cached, expires = 0
export async function contributions(){
  if(Date.now() < expires) return cached
  const response = await fetch('https://github.com/users/MukundhArul/contributions',{
    headers:{'Accept-Language':'en-US'},signal:AbortSignal.timeout(6000)
  })
  if(!response.ok) throw Error('GitHub calendar unavailable')
  const html = await response.text()
  const counts = new Map()
  for(const [,id,n] of html.matchAll(/<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g)){
    counts.set(id,n==='No'?0:Number(n.replaceAll(',','')))
  }
  const days = []
  for(const [cell] of html.matchAll(/<td [^>]*data-date="[^"]+"[^>]*>/g)){
    const date = cell.match(/data-date="([\d-]+)"/)?.[1]
    const level = cell.match(/data-level="([0-4])"/)?.[1]
    const count = counts.get(cell.match(/id="([^"]+)"/)?.[1])
    if(date && level && count!==undefined) days.push([date,count,+level])
  }
  days.sort((a,b)=>a[0].localeCompare(b[0]))
  if(days.length<365 || days.some(([date],i)=>i && Date.parse(date)-Date.parse(days[i-1][0])!==86400000))
    throw Error('Incomplete GitHub calendar')
  cached = days
  expires = Date.now()+3600000
  return days
}
export default async function handler(req,res){
  try{
    const data = await contributions()
    res.setHeader('Cache-Control','public, max-age=3600, s-maxage=3600')
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify(data))
  }catch{
    res.statusCode=503
    res.end()
  }
}
