// Plays through the visitor's own Spotify account when they connect it (Spotify Premium).
// There is no server: Spotify's PKCE sign-in runs in the browser and the tokens stay in this browser.
// On a computer the site becomes a Spotify device of its own (Web Playback SDK). Phones can't run that,
// so there the site asks the Spotify app that is open on the phone to play the songs.
// Without a connection, or if anything fails, the public Spotify player is used as before.
const acct=(()=>{
 const id=typeof spotifyClientId==='string'?spotifyClientId.trim():''
 const back=location.origin+location.pathname
 const scopes='streaming user-read-email user-read-private user-read-playback-state user-modify-playback-state'
 const phone=matchMedia('(pointer:coarse)').matches||innerWidth<900
 let tok=null,sdk=null,deviceId='',note='',lastPos=0
 try{tok=JSON.parse(localStorage.getItem('sideA.spotify')||'null')}catch{}
 const save=t=>{tok=t;try{t?localStorage.setItem('sideA.spotify',JSON.stringify(t)):localStorage.removeItem('sideA.spotify')}catch{}}
 const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
 async function login(){
  const v=b64(crypto.getRandomValues(new Uint8Array(48)))
  const challenge=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))
  const state=b64(crypto.getRandomValues(new Uint8Array(12)))
  sessionStorage.setItem('sideA.pkce',JSON.stringify({v,state}))
  location.href='https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:id,response_type:'code',redirect_uri:back,code_challenge_method:'S256',code_challenge:challenge,scope:scopes,state})
 }
 async function tokenCall(body){
  const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:id,...body})})
  if(!r.ok)throw Error('Spotify sign-in did not finish ('+r.status+').')
  const j=await r.json()
  save({access:j.access_token,refresh:j.refresh_token||tok?.refresh,until:Date.now()+(j.expires_in-60)*1000})
 }
 async function finishLogin(){
  const q=new URLSearchParams(location.search),code=q.get('code'),state=q.get('state'),err=q.get('error')
  if(!code&&!err)return
  let p=null;try{p=JSON.parse(sessionStorage.getItem('sideA.pkce')||'null')}catch{}
  sessionStorage.removeItem('sideA.pkce');history.replaceState(null,'',back)
  if(err)return note='Spotify sign-in was cancelled.'
  if(!p||p.state!==state)return note='Spotify sign-in did not match this page. Try again.'
  try{await tokenCall({grant_type:'authorization_code',code,redirect_uri:back,code_verifier:p.v});note='Spotify connected.'}catch(e){note=e.message}
 }
 async function token(){
  if(!tok)return null
  if(Date.now()>tok.until){try{await tokenCall({grant_type:'refresh_token',refresh_token:tok.refresh})}catch{save(null);return null}}
  return tok.access
 }
 async function call(path,opt={}){
  const a=await token();if(!a)throw Error('Spotify is not connected.')
  const r=await fetch('https://api.spotify.com/v1'+path,{...opt,headers:{Authorization:'Bearer '+a,'Content-Type':'application/json'}})
  if(r.status===204||r.status===202)return null
  const j=await r.json().catch(()=>null)
  if(!r.ok)throw Error(j?.error?.reason==='PREMIUM_REQUIRED'?'Playing through your account needs Spotify Premium.':r.status===404?'Open the Spotify app, then press play again.':(j?.error?.message||'Spotify answered '+r.status+'.'))
  return j
 }
 function startSdk(){
  if(phone||sdk||!tok)return
  window.onSpotifyWebPlaybackSDKReady=()=>{
   sdk=new Spotify.Player({name:'Side A · Vienna',getOAuthToken:cb=>token().then(t=>t&&cb(t)),volume:.8})
   sdk.addListener('ready',({device_id})=>{deviceId=device_id})
   sdk.addListener('not_ready',()=>{deviceId=''})
   sdk.addListener('authentication_error',()=>{deviceId='';save(null)})
   sdk.addListener('account_error',()=>{deviceId='';note='Playing through your account needs Spotify Premium.'})
   sdk.addListener('player_state_changed',s=>{
    if(!s||!current)return
    document.body.classList.toggle('playing',!s.paused)
    // A song that ran out leaves the player paused at 0; then the next record on the queue starts.
    if(s.paused&&s.position===0&&lastPos>s.duration-3000&&lastPos>0&&queue[cursor+1]){lastPos=0;nextAt(cursor+1);return}
    lastPos=s.position
   })
   sdk.connect()
  }
  let s=document.createElement('script');s.src='https://sdk.scdn.co/spotify-player.js';document.head.append(s)
 }
 function show(msg,bad){embedBox.innerHTML='<div class="acctNow'+(bad?' bad':'')+'">'+esc(msg)+'</div>'}
 async function play(t){
  sdk?.activateElement?.()
  clearTimeout(busyTimer);controller?.destroy();controller=null;lastPos=0
  show('Starting on your Spotify…')
  try{
   let dev=deviceId,where='in this browser'
   if(!dev){
    const d=await call('/me/player/devices'),pick=d.devices.find(x=>x.is_active)||d.devices.find(x=>!x.is_restricted)
    if(!pick)throw Error('Open the Spotify app on your phone or computer, then press play again.')
    dev=pick.id;where='on '+pick.name
   }
   // A phone's Spotify app plays on by itself, so it gets the songs that follow too.
   const list=dev===deviceId?[t]:queue.slice(cursor,cursor+50).filter(x=>x.id)
   if(!list.includes(t))list.unshift(t)
   await call('/me/player/play?device_id='+encodeURIComponent(dev),{method:'PUT',body:JSON.stringify({uris:list.map(x=>'spotify:track:'+x.id)})})
   if(current===t)show('Playing full songs from your Spotify, '+where+'.')
  }catch(e){
   if(current!==t)return
   embedMount(t);embedBox.insertAdjacentHTML('afterbegin','<div class="acctNow bad">'+esc(e.message)+'</div>')
  }
 }
 function stop(){if(!tok)return;if(sdk&&deviceId)sdk.pause();else call('/me/player/pause',{method:'PUT'}).catch(()=>{})}
 function control(){
  if(!id)return ''
  return tok?'<button id="acctOff" class="meta">Disconnect my Spotify</button>':'<button id="acctOn" class="meta gold">Play full songs from my Spotify</button>'
 }
 function wire(){
  $('acctOn')&&($('acctOn').onclick=login)
  $('acctOff')&&($('acctOff').onclick=()=>{stop();save(null);sdk?.disconnect();sdk=null;deviceId='';if(current)startTrack(current)})
  if(note){$('info')?.insertAdjacentHTML('beforeend','<p class="acctNote">'+esc(note)+'</p>');note=''}
 }
 const ready=finishLogin().then(startSdk)
 return {on:()=>!!(id&&tok),play,stop,control,wire,ready}
})()
