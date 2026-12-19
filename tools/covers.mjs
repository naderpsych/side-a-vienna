// Finds a sleeve for every record from Deezer's public catalogue (iTunes as a second try),
// so the site never asks Spotify for artwork. Writes docs/covers.js: Spotify track id -> image URL.
import fs from 'node:fs'
import vm from 'node:vm'

const box={};vm.runInNewContext(fs.readFileSync('docs/collection.js','utf8')+';this.list=myCollection',box)
const old=fs.existsSync('docs/covers.js')?(()=>{const b={};vm.runInNewContext(fs.readFileSync('docs/covers.js','utf8')+';this.c=coverArt',b);return b.c})():{}
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const plain=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\(.*?\)|\[.*?\]| - .*$|feat\..*$/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const firstArtist=a=>String(a).split(/,|&| and | x | feat\.?/i)[0].trim()
const same=(a,b)=>{a=plain(a);b=plain(b);return a&&b&&(a===b||a.includes(b)||b.includes(a))}

async function get(url,tries=4){
 for(let i=0;i<tries;i++){
  try{const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(r.status===429||r.status>=500){await sleep(4000*(i+1));continue};if(!r.ok)return null;return await r.json()}
  catch{await sleep(2000*(i+1))}
 }
 return null
}
async function deezer(t){
 const artist=firstArtist(t.artist),title=String(t.name).replace(/ - .*$|\(.*?\)/g,'').trim()
 for(const q of ['artist:"'+artist+'" track:"'+title+'"',artist+' '+title]){
  const d=await get('https://api.deezer.com/search?limit=10&q='+encodeURIComponent(q));await sleep(130)
  const hit=d?.data?.find(x=>same(x.artist?.name,artist)&&same(x.title,title))||d?.data?.find(x=>same(x.artist?.name,artist))
  if(hit?.album?.cover_big)return hit.album.cover_big
 }
 return null
}
async function itunes(t){
 const artist=firstArtist(t.artist),title=String(t.name).replace(/ - .*$|\(.*?\)/g,'').trim()
 const d=await get('https://itunes.apple.com/search?entity=song&limit=10&term='+encodeURIComponent(artist+' '+title));await sleep(3200)
 const hit=d?.results?.find(x=>same(x.artistName,artist)&&same(x.trackName,title))||d?.results?.find(x=>same(x.artistName,artist))
 return hit?.artworkUrl100?.replace('100x100bb','500x500bb')||null
}

const out={...old};let found=0,missing=[],n=0
const todo=box.list.filter(t=>t.id&&!(t.id in out))
for(const t of todo){
 n++;let u=await deezer(t)
 if(!u)missing.push(t);else out[t.id]=u
 if(n%100===0)console.log(n,'/',todo.length)
}
const budget=Number(process.env.ITUNES_LIMIT||250)
for(const t of missing.slice(0,budget)){const u=await itunes(t);if(u)out[t.id]=u}
for(const t of box.list)if(t.id&&out[t.id])found++
const ids=box.list.filter(t=>t.id).length
fs.writeFileSync('docs/covers.js','// Sleeve images for the collection, found on Deezer and iTunes by tools/covers.mjs. Spotify is used for playback only.\nconst coverArt='+JSON.stringify(out)+'\n')
console.log('covers found',found,'of',ids)
