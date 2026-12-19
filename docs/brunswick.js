// Coordinates are centimetres, with the origin at the centre of the desk top.
function buildBrunswick(){
 if(innerWidth<900||matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent))return mobileDeck()
 const X=-30,Y=110.55,Z=-222,start=scene.childElementCount
 let seed=102
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function surface(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d');draw(c,w,h)
  return 'url('+canvas.toDataURL('image/webp',.94)+') center / 100% 100%'
 }
 const walnut=surface(960,540,(c,w,h)=>{
  let buf=c.createImageData(w,h)
  let grain=Array.from({length:2000},()=>random())
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let v=j+7*Math.sin(i*.006+j*.023)+3*Math.sin(i*.016+j*.008)+Math.cos(i*.032)+14*Math.sin(i*.002-j*.019)
   let b=1+.095*Math.sin(v*.37)+.10*Math.sin(v*.15)+.065*Math.cos(v*.7)+.19*(grain[Math.floor(v+80)]-.5)+.09*Math.cos(i*.023+v*.041)+.23*(random()-.5)
   if(random()<.002)b+=.7
   buf.data.set([91*b,49*b,26*b,255],4*(i+j*w))
  }
  c.putImageData(buf,0,0)
 })
 const wood='linear-gradient(100deg,#11080299,#8d6b4815 34%,#190d0799),'+walnut
 const rim='linear-gradient(#2c170c,#a77146 17%,#714225 25%,#42210f 53%,#1d1009 85%,#110907)'
 const brass='linear-gradient(#ffe2a0,#93603a 22%,#48280e 62%,#db9d4e 83%,#513119)'
 let p=(w,h,x,y,z,bg,ry=0,rx=0,scale=12)=>plane(w,h,X+x,Y+y,Z+z,bg,ry,rx,'',scale)
 function block(w,h,d,x,y,z,front=wood,top=wood,side=wood){
  const el=p(w,h,x,y,z+d/2,front)
  p(w,h,x,y,z-d/2,wood,180)
  p(d,h,x+w/2,y,z,side,90);p(d,h,x-w/2,y,z,side,-90)
  p(w,d,x,y+h/2,z,top,0,90);return el
 }
 // Turned parts around an arbitrary axis. Each strip has its own surface normal.
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=v=>v.map(t=>t/Math.hypot(...v))
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const css=v=>[v[0],-v[1],v[2],0]
 const metal=[]
 function rod(from,to,r,n=12,paint=null){
  if(matchMedia("(pointer:coarse)").matches||innerWidth<700)n=Math.min(n,r>10?24:r>2?12:7)
  let diff=to.map((v,i)=>v-from[i]),h=Math.hypot(...diff),axis=norm(diff)
  let u=norm(cross(axis,Math.abs(axis[1])>.94?[1,0,0]:[0,1,0])),v=cross(axis,u)
  for(let i=0;i<n;i++){
   let a=2*Math.PI*i/n,normal=u.map((t,k)=>t*Math.cos(a)+v[k]*Math.sin(a)),right=cross(axis,normal)
   let pos=to.map((t,k)=>(t+from[k])/2+normal[k]*r*Math.cos(Math.PI/n))
   let strip=p(2*r*Math.sin(Math.PI/n)+.035,h+.04,0,0,0,paint||brass)
   strip.style.transform='matrix3d('+[...css(right),...css(axis.map(t=>-t)),...css(normal),X+pos[0],-Y-pos[1],Z+pos[2],1].join(',')+') scale('+1/12+') translate(-50%,-50%)'
   strip.style.backfaceVisibility='hidden'
   if(!paint)metal.push({strip,normal,pos})
  }
 }
 function circle(r,x,y,z,bg,ry=0,rx=90){
  const el=p(2*r,2*r,x,y,z,bg,ry,rx,20);el.style.borderRadius='50%';return el
 }
 function post(x,y,z,r,h,color,n=16){
  rod([x,y,z],[x,y+h,z],r,n,color)
  return circle(r,x,y+h+.015,z,color||'conic-gradient(#51371e,#f4d29d,#8c5e32,#3b210e,#ca965d,#644126,#51371e)')
 }
 // Contact shadows, feet, turned plinth and acoustic grille
 p(108,89,0,.04,1,'radial-gradient(ellipse,#050302ed 35%,#0a050482 54%,transparent 72%)',0,90)
 p(69,54,0,.09,0,'#100702da',0,90).style.boxShadow='0 0 86px 37px #0b0604d9'
 for(let x of [-28,28])for(let z of [-21,21])block(6,1.45,5,x,.725,z,rim)
 block(69,2,54,0,2.4,0,rim,wood,rim)
 block(67,1,52,0,3.85,0,rim,wood,rim)
 block(65,17.8,50,0,13.2,0,wood,wood,'linear-gradient(#1209059e,transparent 24%,#160b0599),'+walnut)
 let grate=p(56,14,0,13.2,25.08,'repeating-linear-gradient(90deg,#0c0806,#190f09 3px,#301b0e 5px),#120a05')
 grate.style.boxShadow='inset 0 0 22px 9px #050301,0 2px 2px #b78151,0 -5px 4px #140a04'
 for(let i=-8;i<=8;i++){
  let slat=p(1.1,14.05,i*3.15,13.2,25.26,'linear-gradient(90deg,#281307,#97613a 17%,#54331b 34%,#1e0e07 94%)')
  slat.style.boxShadow='5px 0 7px #000b'
 }
 for(let x of [-30.2,30.2])p(2,17.8,x,13.2,25.28,'linear-gradient(90deg,#2f1709,#855638,#45230e 47%,#190b04)')
 block(67,1.1,52,0,22.55,0,rim,wood,rim)
 block(69,2.5,54,0,24.3,0,rim,wood,rim)
 p(67,52,0,25.59,0,'radial-gradient(ellipse at 84% 45%,#ffdea23b,transparent 55%),linear-gradient(#100604df,#27140949 44%,#10060469),'+walnut,0,90)
 for(let k of [-1,1])block(1.45,2.25,53,k*33.7,26.6,0,wood,'#724527',wood)
 block(66,2,1.4,0,26.55,-25.8);block(66,1.15,1.3,0,26.1,26,rim,'#765235',wood)
 // Hinged lid. Local +Y rises from the back edge, +Z points into the room.
 let angle=15,rad=angle*pi/180
 function lid(w,h,x,y,z,bg,back=false){
  const el=p(w,h,x,27+y*Math.cos(rad)-z*Math.sin(rad),-25+y*Math.sin(rad)+z*Math.cos(rad),bg,0,-angle)
  if(back)el.style.backfaceVisibility='visible'
  return el
 }
 lid(69,53,0,26.5,-1.65,'linear-gradient(#0905027a,#28140855),'+walnut,true)
 let inner=lid(68.95,52.96,0,26.5,0,'linear-gradient(120deg,#190803e0,transparent 60%,#1f0d0577),'+walnut)
 inner.style.boxShadow='inset 0 0 29px 12px #190c08'
 let panel=lid(62,45,0,26.5,.09,'radial-gradient(ellipse at 60% 95%,#f8a45824,#0a0504a6 86%),'+walnut)
 panel.style.boxShadow='inset 0 0 48px 22px #0b0503bd,0 4px 3px #875532,0 -9px 6px #190a05'
 for(let k of [-1,1]){let rail=lid(1.75,53,k*34.5,26.5,-.82,wood,true)
 rail.style.transform=rail.style.transform.replace(' scale(',' rotateY('+90*k+'deg) scale(')
 block(6,1.1,2.7,k*22,27,-24,brass,brass,brass)}
 let crown=lid(70,2.5,0,53,-.8,rim,true);crown.style.transform=crown.style.transform.replace(' scale(',' rotateX(90deg) scale(')
 lid(70,1.3,0,52.6,.13,rim)
 const mark=lid(22,5.8,0,10,.25,'transparent');mark.innerHTML='<div class="maker">Brunswick</div>'
 rod([-32,27,-5],[-32,48,-18],.34,7)
 // Platter and shellac with specular reflections independent of label rotation
 circle(22,4.8,25.72,1.4,'#0e0905').style.boxShadow='0 15px 44px 27px #0c0605de'
 post(5,25.9,1,21.4,1.55,'linear-gradient(#dba161,#76421e 42%,#1a110a 88%)',56)
 circle(21.55,5,27.5,1,'conic-gradient(#975921,#ffe7ac,#6b461d,#edc47c,#503313,#ffd298,#865227,#e0ac67,#975921)')
 circle(21.05,5,27.56,1,'#181511')
 const vinyl=circle(20.45,5,27.62,1,'repeating-radial-gradient(#151615 0 1px,#080909 1.8px 3px)')
 vinyl.style.boxShadow='0 3px 3px 2px #040403,inset 0 0 0 4px #302e28'
 let glint=circle(20.36,5,27.66,1,'conic-gradient(transparent,#b87d4333 9deg,transparent 17deg,#fff2d107 42deg,#fbf8de70 68deg,#f9edda88 76deg,#cfcdbb21 90deg,transparent 114deg,#e4a2536e 154deg,transparent 160deg,#48453833 202deg,transparent 217deg,#e5eee864 249deg,#fff5da77 257deg,#b8dce015 268deg,transparent 285deg,#d58f5444 332deg,transparent 340deg)')
 const centerRing=circle(7.65,5,27.7,1,'radial-gradient(#090908 67%,#433d30 68%,#060608 70%)')
 let label=circle(5.9,5,27.75,1,'#821816')
 label.innerHTML='<div class="paper spin"><strong>Brunswick</strong><span>✦ &nbsp; 78 RPM &nbsp; ✦</span><b>SIDE A</b><span>VIENNA • 1924</span></div>'
 vinyl.innerHTML='<div hidden class="spin" id="picture"></div>'
 centerRing.classList.add('originalLabel');label.classList.add('originalLabel')
 post(5,27.8,1,.38,.75,null,8)
 for(let z of [-15,-9]){
  circle(2.12,29.3,25.74,z,'radial-gradient(#100b07 54%,#9f7646 59%,#e7bc7e 64%,#211207 68%)')
 }
 for(let x of [-29,29])post(x,25.64,21,.83,.97,null,8)
 // Brass arm on the left, needle resting over the outer grooves
 circle(6,-24,25.75,-11,'#160e08').style.boxShadow='8px 18px 47px #000'
 post(-24,25.8,-11,5.25,.75);post(-24,26.55,-11,3.9,1.25);post(-24,27.8,-11,2.3,6)
 post(-24,28.4,-11,2.58,.46)
 let joints=[[-24,33.5,-11],[-23.5,34.7,-11],[-22.4,35.25,-11],[-21,35.4,-11],[-9,35.4,-11],[-7.5,35.4,-10.5],[-6,35.4,-8.1]]
 joints.slice(1).forEach((q,i)=>rod(joints[i],q,i<4?1.58:1.12,12))
 rod([-11,35.4,-11],[-10.4,35.4,-11],1.82,12)
 rod([-6,35.4,-8.3],[-6,35.4,-4.8],4.25,28)
 rod([-6,35.4,-6.5],[-6,35.4,-5.5],4.5,26,'#291b0e')
 circle(4.32,-6,35.4,-4.74,'radial-gradient(ellipse at 34% 24%,#f2cf92,#967046 42%,#593a1d 61%,#341a09 62%,#f5c682 67%,#5e3919 70%)',0,0)
 rod([-6,31.4,-5.4],[-6,29.8,-5.4],.65,8)
 rod([-6,29.8,-5.4],[-5.8,27.82,-4.6],.13,6,'#9f9788')
 let parts=[...scene.children].slice(start)
 const cabinet=document.createElement('div')
 cabinet.className='brunswick'
 cabinet.onclick=()=>{if(!dragged)go(1)}
 parts.forEach(el=>{
  el.style.transform=el.style.transform.replace('var(--eye) ','')
  cabinet.append(el)
 })
 scene.append(cabinet)
 const reflection=glint.style.transform
 let lastAngle=100
 return (x,y,z)=>{
  let viewDir=norm([x-X,y-Y-30,z-Z]),angle=Math.atan2(viewDir[0],viewDir[2])
  if(Math.abs(angle-lastAngle)<.012)return
  lastAngle=angle
  glint.style.transform=reflection.replace(' scale(', ' rotateZ('+(-angle*.76)+'rad) scale(')
  for(let {strip,normal} of metal){
   let l=dot(normal,norm([-.38,.87,.29])),s=dot(normal,norm([viewDir[0]-.61,viewDir[1]+.6,viewDir[2]+.32]))
   let k=.16+.43*Math.max(0,l)+.23*Math.pow(1-Math.abs(dot(normal,viewDir)),2)+.86*Math.pow(Math.max(0,s),16)+.29*Math.pow(Math.max(0,-l),6)
   strip.style.background='rgb('+Math.round(245*k)+','+Math.round(168*k)+','+Math.round(89*k)+')'
  }
 }
}


// Project the complete instrument into one layer on mobile.
function mobileDeck(){
 const canvas=document.createElement('canvas')
 canvas.id='deckSurface';view.append(canvas)
 const c=canvas.getContext('2d')
 let dirty=true,chosen=null,cover=null,clock=0,spin=0,hitAreas=[]
 new ResizeObserver(()=>dirty=true).observe(view)
 canvas.addEventListener('contextrestored',()=>dirty=true)
 function change(t){
  chosen=t;cover=null;dirty=true;spin=0
  if(!t)return
  const show=url=>{
   let img=new Image()
   img.onload=()=>{if(t===chosen&&(!cover||url)){cover=img;dirty=true}}
   img.src=url||printFor(t)
  }
  show()
  if(t.id)imageFor(t.id,true).then(url=>{if(url&&chosen===t)show(url)})
 }
 let seed=102
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function surface(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d');draw(c,w,h)
  return canvas
 }
 const walnut=surface(560,320,(c,w,h)=>{
  let buf=c.createImageData(w,h)
  let grain=Array.from({length:2000},()=>random())
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let v=j+7*Math.sin(i*.006+j*.023)+3*Math.sin(i*.016+j*.008)+Math.cos(i*.032)+14*Math.sin(i*.002-j*.019)
   let b=1+.095*Math.sin(v*.37)+.10*Math.sin(v*.15)+.065*Math.cos(v*.7)+.19*(grain[Math.floor(v+80)]-.5)+.09*Math.cos(i*.023+v*.041)+.23*(random()-.5)
   if(random()<.002)b+=.7
   buf.data.set([91*b,49*b,26*b,255],4*(i+j*w))
  }
  c.putImageData(buf,0,0)
 })

 function draw(time){
  let playing=chosen&&document.body.classList.contains('playing')&&!modal.open
  if(!dirty&&(!playing||time-clock<40))return
  if(playing)spin+=Math.min(time-clock,80)*Math.PI/900
  clock=time;dirty=false
  const W=view.clientWidth,H=view.clientHeight,mid=H/2,dpr=Math.min(devicePixelRatio,2,Math.sqrt(1600000/(W*H)))
  if(!W||!H)return
  if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
  }
  c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height)
  c.setTransform(dpr,0,0,dpr,0,0);hitAreas=[]
  const [X,Y,Z,A,B]=cam,sa=Math.sin(A),ca=Math.cos(A),sb=Math.sin(B),cb=Math.cos(B)
 function project([x,y,z]){
  x-=X;y=Y-y;z-=Z
  const v=x*sa+z*ca
  return [x*ca-z*sa,y*cb-v*sb,-v*cb-y*sb]
 }
 function pos([x,y,d]){return [W/2+f*x/d,mid+f*y/d]}
 function clip(points){
  let out=[],p=points.at(-1)
  for(let q of points){
   if((p[2]>=2)!=(q[2]>=2)){
    let k=(2-p[2])/(q[2]-p[2]);out.push(p.map((v,i)=>v+k*(q[i]-v)))
   }
   if(q[2]>=2)out.push(q)
   p=q
  }
  return out.map(pos)
 }
 function visible(q){return q.length>2&&!q.every(p=>p[0]<-3)&&!q.every(p=>p[0]>W+3)&&!q.every(p=>p[1]<-3)&&!q.every(p=>p[1]>H+3)}
 function grad(x,y,u,v,colors){
  let g=c.createLinearGradient(x,y,u,v)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
 }
 function poly(q,color,action){
  if(!visible(q))return
  const path=new Path2D()
  for(let p of q)path.lineTo(...p)
  path.closePath()
  c.fillStyle=Array.isArray(color)?grad(...q[0],...q.at(-1),color):color
  c.fill(path)
  if(action!==undefined)hitAreas.push([path,action])
  return path
 }
 const face=(ps,col,act)=>poly(clip(ps.map(project)),col,act)
 function line(a,b,col,width=1){
  const p=project(a),q=project(b)
  if(p[2]<2&&q[2]<2)return
  let r=clip([p,q]);if(r.length<2)return
  c.beginPath();c.moveTo(...r[0]);for(let v of r.slice(1))c.lineTo(...v)
  c.lineWidth=width;c.strokeStyle=col;c.stroke()
 }
 function rect(x,y,z,w,h,side=false,lean=0){
  let pt=(u,v)=>side?[x+v*lean,y-v*h,z+u*w]:[x+u*w,y-v*h,z+v*lean]
  return [pt(0,0),pt(1,0),pt(1,1),pt(0,1)]
 }
 const top=(x,y,z,w,d)=>[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]]
 function box(x,y,z,w,h,d,front,cap,edge,action){
  if(X<x||X>x+w)face(rect(X<x?x:x+w,y,z,d,h,true),edge,action)
  if(Z<z||Z>z+d)face(rect(x,y,Z<z?z:z+d,w,h),front,action)
  if(Y>y)face(top(x,y,z,w,d),cap,action)
 }
 function glow(pt,r,colors,stretch=1){
  let p=project(pt);if(p[2]<3)return
  let [u,v]=pos(p),s=f*r/p[2]
  if(u+s<0||u-s>W||v+s*stretch<0||v-s*stretch>H)return
  c.save();c.translate(u,v);c.scale(s,s*stretch)
  let g=c.createRadialGradient(0,0,0,0,0,1)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function imageQuad(pts,img,action,sub=1,crop=[0,0,1,1]){
  if(!img)return
  let ps=pts.map(project)
  if(!visible(clip(ps)))return
  if(action)poly(clip(ps),'#1a100b',action)
  const [ox,oy,sw,sh]=crop
  function at(i,j){return ps[0].map((v,k)=>v+((ps[1][k]-v)*i+(ps[3][k]-v)*j)/sub)}
  for(let j=0;j<sub;j++)for(let i=0;i<sub;i++){
   let q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)]
   if(q.some(p=>p[2]<1))continue
   let r=q.map(pos);if(!visible(r))continue
   for(let k=0;k<2;k++){
    let [a,b,d]=k?[r[2],r[3],r[1]]:[r[0],r[1],r[3]]
    c.save()
    c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],...a)
    c.beginPath();c.moveTo(-.018,-.018);c.lineTo(1.055,-.018);c.lineTo(-.018,1.055);c.closePath();c.clip()
    if(k){c.translate(1,1);c.scale(-1,-1)}
    c.drawImage(img,ox*img.width,oy*img.height,img.width*sw,img.height*sh,-i,-j,sub,sub)
    c.restore()
   }
  }
 }
 function word(pt,str,size,col,style='Georgia',side=false){
  const p=project(pt);if(p[2]<2)return
  const [u,v]=pos(p),[u2,v2]=pos(project([pt[0]+(side?0:1),pt[1],pt[2]+(side?1:0)]))
  c.save();c.translate(u,v);c.rotate(Math.atan2(v2-v,u2-u))
  c.fillStyle=col;c.font=size*f/p[2]+'px '+style;c.textAlign='center';c.textBaseline='middle';c.fillText(str,0,0);c.restore()
 }
 function oval(x,y,z,r,color,r2=r,act){
  const ps=[]
  for(let i=0;i<48;i++){let t=i*Math.PI/24;ps.push([x+r*Math.cos(t),y,z+r2*Math.sin(t)])}
  return face(ps,color,act)
 }
 const gold='#eec680',black='#0b0909',brass=['#512b0f','#fdde9d','#a16832','#442712'],wood=['#281005','#743d1d','#321607']
 function veneer(pts,shade){
  imageQuad(pts,walnut,null,3)
  face(pts,shade)
 }
 function deck(){
  let open=()=>go(1)
  const mould=['#251106','#c58a57','#64351d','#381809','#160905']
  for(let i=6;i>=0;i--)oval(-30,110.6,-222,40+i,'#13070019',29+i)
  for(let x of [-61,-5])for(let z of [-246,-203])box(x,112,z,6,1.45,5,mould,wood,mould)
  box(-64.5,115,-249,69,3,54,mould,'#492614','#281507',open)
  box(-63,134,-247,66,19,50,wood,'#5e351e','#33190e',open)
  if(X>3||X<-63)veneer(rect(X>3?3:-63,134,-247,50,19,true),['#190901cc','#29110355','#180905dd'])
  box(-63.5,115.6,-248,67,1,52,mould,wood,mould)
  if(Z>-197){
   face(rect(-59,131,-196.8,58,14),'#0c0704',open)
   for(let i=0;i<18;i++)face(rect(-58+i*3.23,131,-196.6,1.12,14),['#78492b','#392115','#88512b'])
   for(let i=0;i<18;i++)line([-58+i*3.23,131,-196.6],[-58+i*3.23,117,-196.6],'#cf935377',.6)
   for(let y of [131.7,117.3])face(rect(-60,y,-196.4,60,1),mould)
  }
  box(-64.5,137,-249,69,3,54,mould,['#331a10','#71462b','#462616'],'#241308',open)
  veneer(top(-64.5,137,-249,69,54),['#19090399','#ffbc6922','#1b090555'])
  for(let x of [-64.5,3])box(x,138,-249,1.5,1,54,wood,'#915530',wood)
  box(-64.5,137.9,-196.3,69,1,1.3,mould,'#936641',wood)
  const lid=()=>{
   let pts=rect(-64.5,189,-233,69,52,false,-14)
   face(pts,wood,open)
   veneer(pts,['#10060177','#9e451222','#14070299'])
   face(rect(-65,190,-233,70,1.7,false,-.46),mould,open)
   if(Z< -247)return
   face(rect(-61.5,186,-233.8,63,46,false,-12.4),'#200c04')
   veneer(rect(-61,185.5,-233.94,62,45,false,-12.12),['#0f0403bb','#2f0d0555','#ffb27711','#18070488'])
   for(let x of [-52,-8])box(x-3,138.5,-247,6,1.5,2.6,brass,'#b48044',brass)
   word([-30,147,-244],'Brunswick',3.15,'#efca89','bold Georgia')
   line([-62,137,-228],[-62,161,-239.5],gold,1.35)
  }
  if(Z>=-247)lid()
  oval(-25,137.3,-221,22,'#1b1006',22,open)
  oval(-25,138.5,-221,21.7,brass)
  const path=oval(-25,139,-221,21,'#090909',21,open)
  if(path){
   let img=cover
   if(img){
    c.save();c.clip(path)
    let q=top(-45.8,139,-241.8,41.6,41.6).map(([x,y,z])=>[-25+(x+25)*Math.cos(spin)-(z+221)*Math.sin(spin),y,-221+(x+25)*Math.sin(spin)+(z+221)*Math.cos(spin)])
    imageQuad(q,img,null,4);c.restore()
   }else{
    for(let i=8;i<21;i+=.7){let p=oval(-25,139,-221,i,'#0000');if(p){c.strokeStyle='#eeddb621';c.lineWidth=.45;c.stroke(p)}}
    oval(-25,139,-221,6.6,'#bd733e');oval(-25,139,-221,6.2,'#991e17')
    word([-25,139.1,-223],'BRUNSWICK',1.6,'#f3c584')
   }
   c.save();c.clip(path)
   const [u,v]=pos(project([-25,139,-221]))
   if(c.createConicGradient){
    let sheen=c.createConicGradient(A*.5,u,v)
    ;['#fff7d967','#fff0','#fff0','#ffedbd32','#fff0','#fff0','#fff7d967','#fff0','#fff0','#ffedbd2f','#fff0','#fff0','#fff7d967'].forEach((s,i)=>sheen.addColorStop(i/12,s))
    c.fillStyle=sheen;c.fill(path)
   }
   c.restore()
   oval(-25,139.2,-221,.65,gold)
  }
  for(let z of [-238,-232]){oval(-1,137.5,z,2,gold);oval(-1,137.6,z,1.8,black)}
  for(let x of [-60,0])oval(x,137.5,-199,.68,brass)
  for(let i=0;i<6;i++)oval(-54,137.1,-234,5+i*.6,'#14060222')
  oval(-54,138,-234,5,brass)
  oval(-54,138.5,-234,4,brass)
  oval(-54,139,-234,3,brass)
  let arm=[[-54,138,-234],[-54,145,-234],[-52,147,-234],[-37,147,-234],[-36,147,-228]]
  let scale=f/Math.max(3,project(arm[2])[2])
  c.save();c.lineCap='round';for(let i=1;i<arm.length;i++){
   line(arm[i-1],arm[i],'#4b260d',3.8*scale);line(arm[i-1],arm[i],'#b77d3d',2.85*scale);line(arm[i-1],arm[i],'#ffe0a1',.7*scale)
  }
  c.restore();line(arm[4],[-36,139,-227],gold,scale*.35)
  glow(arm[4],4.7,['#ffdfa7','#b5874e','#633719','#d7a053','#271408','#0000'])
  if(Z< -247)lid()
 }

 deck();c.resetTransform()
 }
 const refresh=()=>{dirty=true}
 refresh.draw=draw;refresh.change=change
 refresh.hit=(x,y)=>hitAreas.some(([p])=>c.isPointInPath(p,x,y))
 return refresh
}
