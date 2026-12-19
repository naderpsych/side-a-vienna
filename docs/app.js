const $=id=>document.getElementById(id),modal=$('modal'),body=modal.querySelector('section'),player=$('player')
const paths={upload:'M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',library:'M3 4v16M7 4v16M11 4v16M15 5l5 15M3 8h4m-4 9h4',search:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',bell:'M2 19h20M4 16a8 8 0 0 1 16 0zM12 8V5m-2 0h4',home:'M3 11l9-8 9 8v10h-7v-7h-4v7H3z',disc:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M5 12a7 7 0 0 1 7-7m7 7a7 7 0 0 1-7 7',mouse:'M6 9a6 6 0 0 1 12 0v6a6 6 0 0 1-12 0zM12 7v3',close:'M5 5l14 14M5 19L19 5',play:'M6 3v18l14-9z'}
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
function esc(x){return String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function openBox(title,html){keys={};hold=null;modal.querySelector('h2').textContent=title;body.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
$('exit').onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()}
function update(){$('collection').innerHTML=icon('upload')+(demo?'Demo collection':'My collection · '+tracks.length)}
update()
function library(){
 let gs=genres().sort((a,b)=>inGroup(b).length-inGroup(a).length)
 openBox('Record stacks','<div class="line"><button class="action" id="all">'+icon('search')+'All tracks ('+tracks.length+')</button><button class="action" id="load">'+icon('upload')+(demo?'Import collection':'Manage collection')+'</button></div><div class="grid">'+gs.map((g,i)=>'<button class="genre '+(records(g).length>1?'pile':'')+'">'+art(inGroup(g)[0])+'<b>'+esc(g)+'</b><small>'+inGroup(g).length+' '+(inGroup(g).length===1?'track':'tracks')+'</small></button>').join('')+'</div>')
 $('all').onclick=()=>list();$('load').onclick=manage
 body.querySelectorAll('.genre').forEach((b,i)=>b.onclick=()=>{page=Math.floor(genres().indexOf(gs[i])/perPage);drawWall();openStack(gs[i])})
}
function list(g,first){
 openBox(g||'Search collection','<div class="line"><button class="action" id="back">'+icon('library')+'Stacks</button><input type="search" id="q" placeholder="Track, artist or album" aria-label="Track, artist or album"><select id="sort" aria-label="Sort"><option>Collection order</option><option>Oldest Shazam first</option><option>Newest Shazam first</option><option>Artist A–Z</option></select></div><div id="rows"></div>')
 $('back').onclick=library
 function display(){
 let q=$('q').value.trim().toLowerCase(),a=inGroup(g).filter(t=>(t.name+' '+t.artist+' '+(t.album||'')+' '+genre(t)).toLowerCase().includes(q)),s=$('sort').selectedIndex
 if(s===1||s===2)a.sort((x,y)=>!x.date-!y.date||(s===1?1:-1)*x.date.localeCompare(y.date))
 if(s===3)a.sort((x,y)=>x.artist.localeCompare(y.artist))
 if(first&&!s)a.sort((x,y)=>Number(y===first)-Number(x===first))
 $('rows').innerHTML=a.length?'':'No matching tracks'
 let n=0
 function more(){let part=a.slice(n,n+80);n+=part.length;part.forEach(t=>{
 let el=document.createElement('button');el.className='row';el.innerHTML=art(t)+'<span dir="auto"><b>'+esc(t.name)+'</b><small dir="auto">'+esc(t.artist)+'</small></span><small>'+esc(t.date?.split('-').reverse().join('.')||genre(t))+(t.uncertain?' ?':'')+'</small>'+icon('play');el.onclick=()=>openStack(g||genre(t),t);$('rows').append(el)})
 if(n<a.length){let b=document.createElement('button');b.className='action';b.textContent='More tracks';b.onclick=()=>{b.remove();more()};$('rows').append(b)}}
 more()}
 $('q').oninput=$('sort').onchange=display;display();if(!g)$('q').focus()
}
function manage(){
 openBox('My collection','<p>Choose both files. Your collection and album edits are saved in this browser.</p><label>Shazam tracks<input type="file" id="csv" accept=".csv,.txt"></label><small>CSV · Number, title, artist, genre, first Shazam date. Optional columns: album, track_number, count.</small><label>Spotify IDs<input type="file" id="tsv" accept=".tsv,.txt"></label><small>TSV · Matching number, Spotify ID, title, optional album</small><p style="margin-top:18px">Repeated detections or a count column create an On Repeat stack. A question mark marks an uncertain genre. Tracks without album details stay separate until you assign an album.</p><div class="line"><button id="import" class="action primary">Check matches</button>'+(!demo?'<button class="action" id="edit">Edit stack names</button>':'')+'</div><p id="msg" role="status"></p>')
 if(!demo)$('edit').onclick=()=>mapping(tracks,labels)
 $('import').onclick=async()=>{try{
 let c=$('csv').files[0],t=$('tsv').files[0];if(!c||!t)throw Error('Choose both files first.')
 mapping(importRows(await c.text(),await t.text()),{})
 }catch(e){$('msg').textContent=e.message}}
}
function mapping(a,names){
 let gs=[...new Set(a.map(t=>t.code))]
 openBox('Match genres','<p>'+a.length+' tracks · '+a.filter(t=>t.id).length+' Spotify matches · '+a.filter(t=>t.count>1).length+' repeat discoveries</p><p>Choose a genre for each group or type a name.</p><datalist id="names">'+styles.map(([g])=>'<option value="'+esc(g)+'">').join('')+'</datalist>'+gs.map(g=>'<label><div style="min-width:0;overflow-wrap:anywhere">'+esc(g)+'<br><small>'+esc(a.filter(t=>t.code===g).slice(0,3).map(t=>t.artist).join(' · '))+'</small></div><input list="names" value="'+esc(Object.hasOwn(names,g)?names[g]:guess(g))+'"></label>').join('')+'<button class="action primary" id="save">Save & build stacks</button>')
 $('save').onclick=()=>{let inputs=body.querySelectorAll('input');labels=Object.fromEntries(gs.map((g,i)=>[g,inputs[i].value.trim()||g]));tracks=a;demo=false;try{localStorage.setItem('sideA',JSON.stringify({tracks,labels}))}catch{alert('This browser could not save the collection. It is available for this session only.')};stop();shelves();update();library()}
}
let current,api,controller
window.onSpotifyIframeApiReady=val=>{api=val;if(current?.id)mount(current)}
// One Spotify player for the whole visit. Switching songs tells it to load the next song,
// instead of tearing it down and opening a new player page on open.spotify.com each time.
const embedBox=document.createElement('div');embedBox.id='embed'
let switchedAt=0,heard=false,busyTimer=0,loadedId=''
// "One player" is an extra mode: one Spotify player for the whole visit, switching songs inside it.
// The normal mode, a fresh Spotify player for each song, stays the default.
let onePlayer=false
try{onePlayer=localStorage.getItem('sideA.onePlayer')==='1'}catch{}
function busyWatch(t){
 heard=false;clearTimeout(busyTimer)
 embedBox.querySelector('.spotBusy')?.remove()
 busyTimer=setTimeout(()=>{if(current===t&&!heard&&!embedBox.querySelector('.spotBusy')){embedBox.insertAdjacentHTML('beforeend','<p class="spotBusy">Spotify is busy right now. <button id="spotRetry">Try again</button></p>');$('spotRetry').onclick=()=>{controller?.destroy();controller=null;mount(t)}}},12000)
}
function mount(t){
 if(!embedBox.isConnected)return
 switchedAt=Date.now();busyWatch(t)
 if(controller&&!onePlayer){controller.destroy();controller=null}
 if(controller){
  // The player says 'ready' again once the new song has loaded, and starts it then;
  // one late play() covers a player that stays quiet.
  loadedId=t.id;controller.loadUri('spotify:track:'+t.id)
  setTimeout(()=>{if(current===t&&!heard)controller?.play()},2500)
  return
 }
 if(!api){embedBox.innerHTML='<iframe title="Spotify" height="80" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" src="https://open.spotify.com/embed/track/'+t.id+'?theme=0"></iframe>';return}
 embedBox.innerHTML='<div id="spot"></div>';loadedId=t.id
 api.createController($('spot'),{width:'100%',height:80,uri:'spotify:track:'+t.id},c=>{
  controller=c
  c.addListener('ready',()=>{if(!current?.id)return;if(loadedId!==current.id){loadedId=current.id;c.loadUri('spotify:track:'+current.id);return};c.play()})
  c.addListener('playback_update',e=>{
   if(controller!==c||!current||Date.now()-switchedAt<1500)return
   if(!e.data.isPaused||e.data.position>0){heard=true;embedBox.querySelector('.spotBusy')?.remove()}
   progress(e.data,current,c)
  })
 })
}
function stop(keep){
 pictureDisc(null);current=null;deskPile?.()
 if(!keep){clearTimeout(busyTimer);controller?.destroy();controller=null;embedBox.innerHTML='';player.replaceChildren();player.hidden=true}
 document.body.classList.remove('playing');render()
}
function startTrack(t){
 modal.close();stop(onePlayer);current=t;pictureDisc(t);go(1);document.body.classList.add('playing')
 let info=styles.find(s=>s[0]===genre(t)),bio=t.bio||samples.find(s=>s.artist.toLowerCase()===t.artist.toLowerCase())?.bio,by=tracks.filter(x=>x.artist===t.artist),url='https://open.spotify.com/'+(t.id?'track/'+t.id:'search/'+encodeURIComponent(t.artist+' '+t.name))
 let shelf=activeStack||genre(t)
 player.hidden=false;
 [...player.children].forEach(c=>{if(c!==embedBox)c.remove()})
 if(embedBox.parentNode!==player)player.append(embedBox)
 embedBox.insertAdjacentHTML('beforebegin','<div id="info"><div class="shelfName">Shelf · '+esc(shelf)+(genre(t)!==shelf?' · '+esc(genre(t)):'')+'</div><h3 dir="auto">'+esc(t.name)+' · '+esc(t.artist)+'</h3><p>'+esc(bio||(''+by.length+' tracks in this collection · '+[...new Set(by.map(genre))].join(', ')))+'</p><small>'+esc(t.album?t.album+' · ':'')+esc(genre(t))+(t.uncertain?' (uncertain genre)':'')+(info?' · '+info[1]:'')+'<br>'+(demo?'Demo collection':t.date?'First Shazam · '+t.date.split('-').reverse().join('.'):'Shazam date unknown')+'</small></div>')
 embedBox.insertAdjacentHTML('afterend','<div style="display:grid;gap:8px"><button class="round" aria-label="Close player" id="stop">'+icon('close')+'</button><button class="round" id="again" aria-label="Surprise me">'+icon('bell')+'</button></div>')
 let link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.className='meta';link.textContent=t.id?'Open in Spotify':'Find on Spotify';link.style.display='flex';$('info').append(link)
 $('info').insertAdjacentHTML('beforeend','<label class="oneP" dir="rtl"><input type="checkbox" id="oneP"'+(onePlayer?' checked':'')+'> נגן בנגן אחד</label>')
 $('oneP').onchange=e=>{onePlayer=e.target.checked;try{localStorage.setItem('sideA.onePlayer',onePlayer?'1':'0')}catch{}}
 $('stop').onclick=()=>{queue=[];stop();go(0)};$('again').onclick=ring;queueUI();deskPile?.();if(t.id)mount(t);else controller?.pause()
 if(!bio){fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(t.artist)).then(r=>r.json()).then(r=>{if(current===t&&r.type==='standard'&&r.extract&&/musician|singer|composer|band|artist|rapper|duo/.test(r.extract.slice(0,180))){let p=$('info').querySelector('p');p.textContent=r.extract.split('. ')[0].slice(0,195)+' ';let a=document.createElement('a');a.href='https://en.wikipedia.org/wiki/'+encodeURIComponent(t.artist);a.target='_blank';a.textContent='Wikipedia';a.className='meta';p.append(a)}}).catch(()=>{})}
}
function ring(){let a=tracks.filter(t=>t!==current&&t.id);play(a[Math.floor(Math.random()*a.length)]||tracks[0])}
$('home').onclick=$('brand').onclick=()=>go(0);$('browse').onclick=library;$('collection').onclick=manage;$('random').onclick=ring;$('deck').onclick=()=>go(1);$('search').onclick=()=>list();$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>alert('Full screen is not available in this browser.'))
let script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';document.head.append(script)
