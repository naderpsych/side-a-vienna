const key=s=>s.trim().toLowerCase().normalize('NFKC')
const who=t=>['فيروز','fairouz','fairuz','fayrouz','fayruz'].includes(key(t.artist))?'fairuz':key(t.artist)
function records(g){
 let artists=new Map()
 for(let t of inGroup(g)){
 let k=who(t)
 if(!artists.has(k))artists.set(k,new Map())
 let albums=artists.get(k),a=t.album?key(t.album):t
 if(!albums.has(a))albums.set(a,{artist:t.artist,k,title:t.album||t.name,tracks:[],art:t.art})
 albums.get(a).tracks.push(t)
 }
 return [...artists.values()].flatMap(a=>[...a.values()]).map(a=>{a.tracks.sort((x,y)=>(x.order||9999)-(y.order||9999));return a})
}
let queue=[],cursor=0,scope='',activeStack='',lastTime=0,total=0,changing=false
function play(t){enqueue([t],'Single track',genre(t))}
function enqueue(tracksToPlay,label,g){
 let playable=tracksToPlay.filter(t=>t.id)
 queue=playable.length?playable:tracksToPlay.slice(0,1);scope=label;activeStack=g;nextAt(0)
}
function nextAt(i){
 if(!queue[i])return
 cursor=i;lastTime=total=0;changing=false;startTrack(queue[i])
}
function progress(d,t,c){
 if(controller!==c||current!==t||changing)return
 document.body.classList.toggle('playing',!d.isPaused&&!d.isBuffering)
 if(d.duration>0)total=d.duration
 let end=total>0&&(d.position>=total-120||d.isPaused&&d.position===0&&lastTime>total-1600&&lastTime>0)
 lastTime=d.position
 if(end&&queue[cursor+1]){
 changing=true;setTimeout(()=>{if(current===t&&controller===c&&changing)nextAt(cursor+1)},170)
 }
}
function shelfTracks(g){return records(g).flatMap(r=>r.tracks).filter(t=>t.id)}
// Keep the record that is playing and let the rest of its shelf follow it.
function playShelf(){
 let all=shelfTracks(activeStack),i=all.indexOf(current)
 if(i<0)return enqueue(all,'Shelf',activeStack)
 queue=all.slice(i).concat(all.slice(0,i));cursor=0;scope='Shelf'
 $('queueBar')?.remove();queueUI();deskPile()
}
function showQueue(){
 if(queue.length<2)return openStack(activeStack,current)
 openBox('Play queue',queue.map((t,i)=>'<button class="row '+(i===cursor?'now':'')+'">'+(i+1)+'<span>'+esc(t.name)+'<small>'+esc(t.artist)+' · '+esc(t.album||'Single track')+'</small></span>'+icon('play')+'</button>').join(''));body.querySelectorAll('.row').forEach((b,i)=>b.onclick=()=>nextAt(i));body.querySelector('.now')?.scrollIntoView({block:'center'})
}
function queueUI(){
 let whole=scope!=='Shelf'&&shelfTracks(activeStack).length>1
 $('info').insertAdjacentHTML('beforeend','<div id="queueBar"><button id="returnStack">'+icon('library')+' '+esc(activeStack)+'</button>'+(whole?'<button id="playShelf">'+icon('play')+' Play whole shelf</button>':'')+(queue.length>1?'<button id="prevTrack" aria-label="Previous track" '+(!cursor?'disabled':'')+'>⏮</button><button id="showQueue">'+esc(scope)+' · '+(cursor+1)+' / '+queue.length+'</button><button id="nextTrack" aria-label="Next track" '+(cursor===queue.length-1?'disabled':'')+'>⏭</button>':'')+'</div>')
 $('returnStack').onclick=()=>openStack(activeStack,current)
 if(whole)$('playShelf').onclick=playShelf
 if(queue.length>1){
 $('prevTrack').onclick=()=>nextAt(cursor-1);$('nextTrack').onclick=()=>nextAt(cursor+1)
 $('showQueue').onclick=showQueue
 }
}
let browseState
function openStack(g,t){
 let albums=records(g)
 if(!albums.length)return
 browseState={g,albums,i:Math.max(0,albums.findIndex(a=>a.tracks.includes(t))),selected:t}
 openBox(g,'<div id="stack"></div>');showRecord(0)
}
function showRecord(dir){
 let b=browseState,{g,albums}=b,n=albums.length
 b.i=(b.i+dir+n)%n
 let {i}=b,a=albums[i],all=albums.flatMap(r=>r.tracks),artists=[...new Map(albums.map(r=>[r.k,r.artist])).entries()]
 let album=a.tracks[0].album
 $('stack').innerHTML='<div class="line"><button id="stacks" class="action">'+icon('library')+'Stacks</button><button class="action" id="dates">Track list</button><button class="action gold" id="stackPlay">'+icon('play')+'Play shelf · '+all.filter(t=>t.id).length+'</button></div>'+
 sleeveMarkup(albums,i,b.expanded)+
 '<div class="flips"><button id="previous" aria-label="Previous record">‹</button><div><select aria-label="Choose artist" id="artistPick">'+artists.map(([k,name],idx)=>'<option value="'+idx+'" '+(k===a.k?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select><h3 dir="auto">'+esc(a.title)+'</h3><small>Record '+(i+1)+' of '+n+' · '+(album?a.tracks.length+(a.tracks.length===1?' track':' tracks'):'Album unknown')+'</small></div><button aria-label="Next record" id="following">›</button></div>'+
 '<div class="line playLine"><button id="albumPlay" class="action primary">'+icon('play')+(album?'Play album':'Play track')+'</button><button class="action" id="artistPlay">Play artist</button>'+(!demo?'<button class="action" id="editAlbum">Edit albums</button>':'')+'</div>'+
 a.tracks.map((t,j)=>'<button class="row '+(t===b.selected?'now':'')+'"><small>'+String(j+1).padStart(2,'0')+'</small><span dir="auto">'+esc(t.name)+(t.uncertain?' ?':'')+'</span><small>'+esc(t.date||'')+'</small>'+icon('play')+'</button>').join('')+
 (all.some(t=>!t.id)?'<p>Tracks without Spotify IDs can be searched individually and are skipped in queues.</p>':'')
 modal.scrollTop=0
 $('artistPick').onchange=e=>{b.i=albums.findIndex(r=>r.k===artists[e.target.value][0]);showRecord(0)}
 $('previous').disabled=$('following').disabled=n===1
 $('previous').onclick=()=>showRecord(-1);$('following').onclick=()=>showRecord(1)
 bindSleeves(b)
 $('stacks').onclick=library;$('dates').onclick=()=>list(g)
 $('stackPlay').disabled=!all.some(t=>t.id)
 $('stackPlay').onclick=()=>enqueue(all,'Shelf',g)
 $('albumPlay').onclick=()=>enqueue(a.tracks,'Album',g)
 $('artistPlay').onclick=()=>enqueue(albums.filter(r=>r.k===a.k).flatMap(r=>r.tracks),'Artist',g)
 body.querySelectorAll('.row').forEach((el,j)=>el.onclick=()=>enqueue([a.tracks[j]],'Track',g))
 if(!demo)$('editAlbum').onclick=()=>editAlbums(a,g)
}
function editAlbums(a,g){
 let arr=tracks.filter(t=>who(t)===a.k),names=[...new Set(arr.map(t=>t.album).filter(Boolean))]
 openBox(a.artist,'<p>Give songs the same album name to file them together. Leave a field blank to keep that song separate.</p><datalist id="albums">'+names.map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>'+arr.map(t=>'<label><span dir="auto">'+esc(t.name)+'</span><input list="albums" placeholder="Album title" value="'+esc(t.album||'')+'"></label>').join('')+'<button class="action primary" id="keep">Save albums</button>')
 $('keep').onclick=()=>{body.querySelectorAll('input').forEach((el,i)=>arr[i].album=el.value.trim());try{localStorage.setItem('sideA',JSON.stringify({tracks,labels}))}catch{alert('Changes are available for this session only.')};shelves();openStack(g,a.tracks[0])}
}
document.addEventListener('keydown',e=>{if(modal.open&&$('stack')&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();browseState.turn(e.key==='ArrowLeft'?-1:1)}})

function sleeveMarkup(albums,index,expanded){
 let cards=''
 for(let k=Math.min(albums.length,5)-1;k>=0;k--){
  let album=albums[(index+k)%albums.length]
  cards+='<button class="jacket" data-offset="'+k+'" aria-label="'+(k?'Select '+esc(album.title):expanded?'Reduce cover':'Enlarge cover')+'"><i class="art"></i></button>'
 }
 return '<div class="recordStage'+(expanded?' inspecting':'')+'">'+cards+'</div><div class="gestureHint">'+(albums.length>1?'Slide a sleeve aside or tap its edge · ':'')+(expanded?'Tap to reduce':'Tap to enlarge')+'</div>'
}
function bindSleeves(state){
 const stage=body.querySelector('.recordStage')
 const pile=[...stage.querySelectorAll('.jacket')].reverse(),front=pile[0],n=pile.length
 let start=null,skip=0,sign=1
 function rest(k){
  return 'translate3d('+(4.2*(n-1)-k*8.4)+'%,'+(-k*1.4)+'%,'+(-k*8)+'px) rotateY(-9deg) rotateX(3deg) scale('+(1-.012*k)+')'
 }
 function pose(p){
  return 'translate3d('+(4.2*(n-1)+p*96)+'%,'+(-12*Math.abs(p))+'%,'+(65*Math.abs(p))+'px) rotateY('+(-9-p*23)+'deg) rotateX(3deg) rotateZ('+(p*8)+'deg)'
 }
 pile.forEach((el,k)=>{
  el.style.transform=rest(k);el.style.zIndex=10-k;el.style.filter='brightness('+(1-k*.095)+')'
  applyPrint(el.firstChild,state.albums[(state.i+k)%state.albums.length].tracks[0])
  el.onclick=e=>{
   if(state.busy||e.detail&&performance.now()<skip)return
   if(k)turn(k)
   else {state.expanded=!state.expanded;showRecord(0)}
  }
 })
 function reveal(dir){
  if(sign===dir)return
  sign=dir
  for(let k=1;k<n;k++)applyPrint(pile[k].firstChild,state.albums[(state.i+dir+k-1+state.albums.length)%state.albums.length].tracks[0])
 }
 function turn(dir,p=0){
  if(n<2||state.busy)return
  state.busy=true
  reveal(dir)
  let side=-Math.sign(dir)
  function finish(){
   state.busy=false
   if(stage.isConnected&&modal.open)showRecord(dir)
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return finish()
  const timing={duration:440,easing:'cubic-bezier(.23,.65,.33,1)',fill:'forwards'}
  for(let k=1;k<n;k++)pile[k].animate([{transform:rest(k),filter:pile[k].style.filter},{transform:rest(k-1),filter:'brightness('+(1-(k-1)*.095)+')'}],timing)
  front.animate([{transform:pose(p),zIndex:11},{transform:pose(side*1.06),zIndex:11,offset:.49},{transform:pose(side*1.08),zIndex:1,offset:.52},{transform:rest(n-1),zIndex:1}],timing).onfinish=finish
 }
 state.turn=turn
 $('previous').onclick=()=>turn(-1);$('following').onclick=()=>turn(1)
 stage.onpointerdown=e=>{if(!state.busy&&e.button===0)start=e.clientX}
 stage.onpointermove=e=>{
  if(start==null||n<2)return
  let dx=e.clientX-start
  if(Math.abs(dx)<5)return
  stage.setPointerCapture(e.pointerId);skip=performance.now()+350
  reveal(dx<0?1:-1)
  front.style.transform=pose(Math.max(-1,Math.min(1,dx/front.offsetWidth)))
 }
 stage.onpointercancel=stage.onpointerup=e=>{
  if(start==null)return
  let p=Math.max(-1,Math.min(1,(e.clientX-start)/front.offsetWidth));start=null
  if(state.busy||n<2)return
  if(e.type==='pointerup'&&Math.abs(p)>.15){skip=performance.now()+450;turn(p<0?1:-1,p)}
  else {reveal(1);front.animate([{transform:front.style.transform},{transform:rest(0)}],{duration:160});front.style.transform=rest(0)}
 }
}

