// Resolve only the records on display. A printed sleeve doubles as an offline picture disc.
const prints=new Map(), requests=new Map()
function printFor(t){
 let name=t.album||t.name,k=t.artist+' / '+name
 if(prints.has(k))return prints.get(k)
 let c=document.createElement('canvas');c.width=c.height=512
 let a=c.getContext('2d'),seed=Array.from(k).reduce((v,ch)=>(31*v+ch.charCodeAt(0))>>>0,19)
 const palettes=['112837 e47947 eac99d','80311e f5d79e 201a15','d0b388 141f25 9b351e','122135 7db4b9 ffd9a8','36332a d6ab59 eae4ce','763340 d99372 f8e6cc','142624 75998a ebd097']
 let [bg,fg,ink]=palettes[seed%palettes.length].split(' ').map(s=>'#'+s)
 a.fillStyle=bg;a.fillRect(0,0,512,512)
 a.save();a.translate(256,226);a.rotate(seed%12*Math.PI/12)
 for(let i=0;i<14;i++){
  a.beginPath();a.strokeStyle=i%4?fg:ink;a.lineWidth=5+i%4
  if(seed%3===0){a.rotate(.2244);a.ellipse(0,70,46,112,0,0,Math.PI*2)}
  if(seed%3===1){a.arc(i*4-28,0,172-i*11,0,5.6)}
  if(seed%3===2){a.rotate(.08);a.rect(-144+i*9,-144+i*9,288-i*18,288-i*18)}
  a.stroke()
 }
 a.restore();a.fillStyle=ink;a.textAlign='center';a.font='italic 48px Georgia';a.fillText(t.artist,256,453,450)
 a.font='19px Arial';a.fillText(name,256,485,448)
 a.font='bold 14px Arial';a.fillText('S I D E   A     /     '+String(seed%10000).padStart(4,'0'),256,28)
 let url=c.toDataURL('image/jpeg',.9)
 if(prints.size>90)prints.delete(prints.keys().next().value)
 prints.set(k,url);return url
}
// Spotify answers 429 when one browser asks open.spotify.com for too much at once, and the
// player embed lives on the same host. So covers are asked for slowly, one or two at a time,
// remembered between visits, and paused whenever Spotify says to slow down.
const coverCache=(()=>{try{return JSON.parse(localStorage.getItem('sideA.covers')||'{}')}catch{return {}}})()
let coverSave=0,coverPause=0,coverActive=0
const coverWaiting=[]
function rememberCover(id,u){
 coverCache[id]=u
 clearTimeout(coverSave);coverSave=setTimeout(()=>{try{localStorage.setItem('sideA.covers',JSON.stringify(coverCache))}catch{}},1500)
}
function pumpCovers(){
 while(coverActive<2&&coverWaiting.length&&Date.now()>=coverPause){
  const job=coverWaiting.shift();coverActive++
  fetch('https://open.spotify.com/oembed?url=https://open.spotify.com/track/'+job.id,{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})
   .then(r=>{
    if(r.status===429){
     const wait=Math.min(600,Number(r.headers.get('Retry-After'))||90)
     coverPause=Date.now()+wait*1000;coverWaiting.unshift(job);return undefined
    }
    return r.ok?r.json():null
   })
   .then(data=>{
    if(data===undefined)return
    if(data===null)return job.done(null)
    const u=data.thumbnail_url
    if(u&&/^https:\/\/[\w.-]+\.(scdn\.co|spotifycdn\.com)\//i.test(u)){rememberCover(job.id,u);job.done(u)}
    else{rememberCover(job.id,'');job.done(null)}
   })
   .catch(e=>{console.warn('Cover unavailable',e.message);job.done(null)})
   .finally(()=>{coverActive--;setTimeout(pumpCovers,coverPause>Date.now()?coverPause-Date.now():350)})
 }
}
function imageFor(id,first=false){
 if(!requests.has(id)){
  let req
  if(id in coverCache)req=Promise.resolve(coverCache[id]||null)
  else req=new Promise(done=>{coverWaiting.push({id,done});pumpCovers()}).then(u=>u)
  requests.set(id,req.then(u=>{
   if(!u)return null
   let pic=new Image();pic.src=u;return pic.decode().then(()=>u,()=>null)
  }))
 }
 if(first){let i=coverWaiting.findIndex(j=>j.id===id);if(i>0)coverWaiting.unshift(...coverWaiting.splice(i,1))}
 return requests.get(id)
}
// While a new record starts, let the player have Spotify to itself for a few seconds.
function holdCovers(ms=5000){coverPause=Math.max(coverPause,Date.now()+ms);setTimeout(pumpCovers,ms+50)}
function applyPrint(el,t){
 el.style.backgroundImage='url("'+printFor(t)+'")'
 el.dataset.id=t.id||''
 if(t.id)imageFor(t.id,t===current).then(url=>{if(url&&el.dataset.id===t.id)el.style.backgroundImage='url("'+url+'")'})
}
function art(t){return '<i class="art" data-print="'+tracks.indexOf(t)+'"></i>'}
const printObserver=new IntersectionObserver(entries=>{
 for(let e of entries)if(e.isIntersecting){
  let t=tracks[e.target.dataset.print];if(t)applyPrint(e.target,t)
  printObserver.unobserve(e.target)
 }
})
new MutationObserver(changes=>{
 for(let change of changes){
  for(let n of change.addedNodes)if(n.querySelectorAll)n.querySelectorAll('[data-print]').forEach(el=>printObserver.observe(el))
  for(let n of change.removedNodes)if(n.querySelectorAll)n.querySelectorAll('[data-print]').forEach(el=>printObserver.unobserve(el))
 }
}).observe(document.getElementById('modal'),{childList:true,subtree:true})
function pictureDisc(t){
 if(lightDeck.change)return lightDeck.change(t)

 let disc=$('picture')
 disc.hidden=!t
 if(t)applyPrint(disc,t)
 else disc.dataset.id=''
}
