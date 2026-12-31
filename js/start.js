{
// Die feste Gaesteliste im HTML ist fuer Suchmaschinen und Besucher ohne JavaScript, hier uebernehmen die Kugeln
document.querySelectorAll('.ohnejs').forEach(x=>x.remove());
/* ---------- Inhalt ---------- */
// Die Gaeste stehen in gaeste.js
const guests=GAESTE.map(g=>({...g,url:interviewLink(g)}));
// Kugeln auf der Startseite: Handy 14, iPad 20, Computer 24
const anzahl=(breite,flaeche)=>flaeche<330000?14:breite<1200?20:24;
const ALL={name:'Alle Interviews',url:'interviews.html',all:true};
const $=id=>document.getElementById(id),home=$('home'),nav=$('nav'),hits=$('hits'),foot=$('foot');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a)),rnd=(a,b)=>a+Math.random()*(b-a);
const inOut=t=>t<.5?4*t**3:1-((-2*t+2)**3)/2,out=t=>1-(1-t)**3;

/* ---------- Shader ---------- */
const COPY=LIB+`varying vec2 v;uniform sampler2D S;uniform float T,G;void main(){vec3 c=texture2D(S,v).rgb;c+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)*G;gl_FragColor=vec4(c,1.);}`;
const VL=`attribute float part;varying vec3 vN,vO,vP3;varying float vP;void main(){vP=part;vO=normal;vP3=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// Vorderseite bleibt exakt #FFFF00. Innerhalb der gelben Intro-Scheibe dreht sich das Farbpaar um.
const FL=LIB+`varying vec3 vN,vO,vP3;varying float vP;uniform vec3 D;uniform float T;
void main(){float in0=step(length(gl_FragCoord.xy-D.xy),D.z);
 float dark=abs(step(.5,vP)-in0);vec3 face=mix(vec3(1.,1.,0.),vec3(.012,.014,.05),dark);
 // Seiten: dunkler Stahl in Indigo, ein Lichtstreif wandert langsam darueber
 float dp=smoothstep(0.,-TIEFE,vP3.z);vec3 N=normalize(vN);
 float li=.5+.5*dot(N.xy,normalize(vec2(-.45,.9)));
 vec3 m=mix(vec3(.07,.08,.36),vec3(.40,.42,.95),li*li);
 float sweep=exp(-pow((fract((vP3.x+vP3.y*.5)/900.-T*.045)-.5)*9.,2.));
 m+=vec3(.50,.62,.80)*sweep*(.35+.65*li);
 m=mix(m,vec3(.016,.022,.11),dp*.88);
 m=mix(m,vec3(.80,.80,0.),in0);
 gl_FragColor=vec4(mix(m,face,step(.9,vO.z)),1.);}`;
const VB=`varying vec2 p;uniform vec4 B;uniform vec2 R;void main(){p=position.xy;vec2 s=(B.xy+position.xy*B.z)/R*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}`;
// Flache Portraets in Originalfarben, beim Beruehren mit gelbem Ring
const FB=LIB+`varying vec2 p;uniform vec4 B;uniform sampler2D Lb;uniform float T,A,Fl,O,Hv,Nm;
void main(){float r=length(p),aa=fwidth(r);
 float sh=.42*smoothstep(1.24,.94,length(p-vec2(0.,.06)))*(1.-Fl)*O;
 vec4 l=texture2D(Lb,vec2(p.x,-p.y)*.5+.5);vec3 c;
 float ring=smoothstep(1.-3.2/B.z-aa,1.-3.2/B.z,r);
 if(A>.5){
  // Gelbe Platte: feine, leicht wellige Rillen wie Hoehenlinien, die Mitte bleibt frei fuer die Schrift. Beim Beruehren kehrt sie sich um.
  float an=atan(p.y,p.x)+T*.10;vec2 u=vec2(cos(an),sin(an));
  float we=(n(u*1.25+vec2(4.,r*1.1+T*.05))-.5)*.20+(n(u*2.3+vec2(9.,-T*.04))-.5)*.05;
  float f=(r+we*smoothstep(1.02,.80,r)*1.15)*13.,px=13.*aa;
  float br=.075+.05*smoothstep(.7,1.,r),li=1.-smoothstep(br-px*.5,br+px*.5,abs(fract(f)-.5));
  li*=step(9.,f)*smoothstep(.985,.965,r)*Nm;
  vec3 Y=vec3(1.,1.,0.),K=vec3(.012,.014,.05);float inv=Hv*(1.-Fl);
  vec3 grund=mix(Y,K,inv),tinte=mix(K,Y,inv);
  c=mix(grund,tinte,li);c=mix(c,tinte,l.a*Nm);c=mix(c,Y,inv*ring);
 }else{
  c=mix(vec3(.03,.045,.17),l.rgb,l.a);
  c=mix(c,vec3(.70,.72,1.),.40*smoothstep(1.-1.3/B.z-aa,1.-1.3/B.z,r)*(1.-Hv));
  c=mix(c,vec3(1.,1.,0.),Hv*ring);}
 float a=smoothstep(1.+aa*.5,1.-aa*.5,r)*O;
 float al=a+sh*(1.-a);gl_FragColor=vec4(mix(vec3(.004,.006,.03),c,a/max(al,.001)),al);}`;

/* ---------- Szene ---------- */
let gl;
try{gl=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,alpha:false})}catch(e){einfach()}
if(gl)start();
// Ohne WebGL: flaches Logo, Links und ruhige Kugeln als normales HTML
function einfach(){
  home.classList.remove('intro');home.classList.add('einfach');
  const logo=new Image();logo.src='bilder/logo.svg';logo.alt='';logo.id='flach';home.insertBefore(logo,nav);
  const bauen=()=>{const w=home.clientWidth,h=home.clientHeight;if(!w||!h)return;
    const lw=Math.min(w*.86,h*.86,760);logo.style.width=nav.style.width=lw+'px';
    const fokus=[...hits.children].indexOf(document.activeElement);hits.textContent='';
    const list=[ALL,...guests.slice(0,anzahl(w,w*(h-lw*.21-150)))];
    const els=list.map(g=>{const el=document.createElement('a'),s=document.createElement('span');el.href=g.url;if(/^http/.test(g.url)){el.target='_blank';el.rel='noopener'}
      el.setAttribute('aria-label',g.all?g.name:g.label||'Interview mit '+g.name);s.textContent=g.name.replace(' &','\u00a0&');el.append(s);
      if(g.foto){el.classList.add('foto');el.style.backgroundImage=`linear-gradient(#02041400 48%,#020414f2 86%),url("${g.foto}")`}hits.append(el);return el});
    for(let d=190;d>=48;d-=4){els.forEach((el,i)=>{const g=list[i],k=g.all?1.1:g.gross?1.15:.92,px=d*k;el.style.width=el.style.height=px+'px';
        el.style.fontSize=Math.min(26,px*(g.foto?.62:.78)/(Math.max(...g.name.split(' ').map(x=>x.length),4)*.74))+'px'});
      if(hits.scrollHeight<=hits.clientHeight)break}
    if(fokus>=0&&hits.children[fokus])hits.children[fokus].focus()};
  new ResizeObserver(bauen).observe(home);
}
function start(){
gl.autoClear=false;
const V2=THREE.Vector2,V3=THREE.Vector3,V4=THREE.Vector4,u=v=>({value:v});
const quad=new THREE.PlaneGeometry(2,2),flat=new THREE.Camera();
const pass=(fs,un)=>{const s=new THREE.Scene(),m=new THREE.ShaderMaterial({vertexShader:VQ,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false});const q=new THREE.Mesh(quad,m);q.frustumCulled=false;s.add(q);return{s,un}};
const rtBg=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),rt=new THREE.WebGLRenderTarget(4,4,{samples:4});
const time=u(0),bg=pass(BG,{R:u(new V2),T:time,W:u(new V4(0,0,0,0)),B:u(Array.from({length:25},()=>new V4))}),
 copyBg=pass(COPY,{S:u(rtBg.texture),T:time,G:u(.055)}),copy=pass(COPY,{S:u(rt.texture),T:time,G:u(0)});

/* Logo: Formen kommen direkt aus der SVG-Datei */
const TIEFE=34,disc=u(new V3),logoScene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,10,9000),logo=new THREE.Group();logoScene.add(logo);
const paths=new THREE.SVGLoader().parse($('logo').textContent).paths,items=[];
paths.forEach((p,i)=>items.push({shapes:THREE.SVGLoader.createShapes(p),plus:i===paths.length-1}));
const bb=new THREE.Box3();items.forEach(o=>{const g=new THREE.ShapeGeometry(o.shapes);g.computeBoundingBox();bb.union(g.boundingBox)});
const cx=(bb.min.x+bb.max.x)/2,cy=(bb.min.y+bb.max.y)/2,LW=bb.max.x-bb.min.x,LH=bb.max.y-bb.min.y;
const mat=()=>new THREE.ShaderMaterial({vertexShader:VL,fragmentShader:FL.replace('TIEFE',TIEFE+'.'),uniforms:{D:disc,T:time},side:THREE.DoubleSide});
function piece(o,make,z,m){let g=make(o);g.translate(-cx,-cy,z);g.scale(1,-1,1);g.setAttribute('part',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(o.plus?1:0),1));return new THREE.Mesh(g,m)}
const styles=[new THREE.Group()];
{const m=mat();items.forEach(o=>styles[0].add(piece(o,o=>new THREE.ExtrudeGeometry(o.shapes,{depth:o.plus?8:TIEFE,bevelEnabled:false,curveSegments:20}),o.plus?-3:-TIEFE,m)));}
styles.forEach(s=>logo.add(s));

/* Kugel-Motiv: nur der Name, oder Portraet mit Name darunter */
function label(g){
  const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  const t=new THREE.CanvasTexture(c);t.premultiplyAlpha=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;
  const paint=img=>{x.clearRect(0,0,S,S);
    if(img){const k=Math.max(S/img.width,S/img.height),w=img.width*k,h=img.height*k;x.drawImage(img,(S-w)/2,(S-h)*.3,w,h);
      const v=x.createLinearGradient(0,250,0,430);v.addColorStop(0,'#02041400');v.addColorStop(1,'#020414f2');x.fillStyle=v;x.fillRect(0,0,S,S)}
    const w=img?[g.name]:g.name.split(' ').reduce((a,t)=>{if(t==='&')a[a.length-1]+=' &';else a.push(t);return a},[]);
    let f=img?74:112;const font=()=>x.font=`800 ${f}px Archivo, Arial, sans-serif`;if('fontStretch' in x)x.fontStretch='expanded';
    font();while(Math.max(...w.map(t=>x.measureText(t).width))>(img?340:g.all?292:370)&&f>24){f-=2;font()}
    x.textAlign='center';x.textBaseline='middle';x.fillStyle=g.all?'#000':'#fff';if(!g.all){x.shadowColor='#020414';x.shadowBlur=14}
    w.forEach((t,k)=>x.fillText(t,256,(img?398:260)+(k-(w.length-1)/2)*f*.92));x.shadowBlur=0;t.needsUpdate=true;kick()};
  paint();if(g.foto){const i=new Image();i.onload=()=>paint(i);i.src=g.foto}
  return t}

/* ---------- Kugeln ---------- */
const TEMPO=1000; // hoechstes Wurftempo in Pixeln pro Sekunde
let W=0,H=0,dpr=1,bot=0,low=0,L={x:0,y:0,w:0,h:0},Lc={x:0,y:0,s:1},balls=[],held=null,intro=-1,wave={x:0,y:0,t:9};
const ballScene=new THREE.Scene(),oneScene=new THREE.Scene(),ballGeo=new THREE.PlaneGeometry(2.8,2.8);
function build(n){
  balls.forEach(b=>{b.mesh.parent.remove(b.mesh);b.mesh.material.uniforms.Lb.value.dispose();b.mesh.material.dispose()});hits.textContent='';held=null;
  balls=[ALL,...guests.slice(0,n)].map((g,i)=>{
    const m=new THREE.ShaderMaterial({vertexShader:VB,fragmentShader:FB,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,uniforms:{B:u(new V4),R:u(new V2),Lb:u(label(g)),T:time,A:u(g.all?1:0),Fl:u(0),O:u(1),Hv:u(0),Nm:u(1)}});
    const mesh=new THREE.Mesh(ballGeo,m);mesh.frustumCulled=false;mesh.renderOrder=i||99;ballScene.add(mesh);
    const el=document.createElement('a');el.href=g.url;if(/^http/.test(g.url)){el.target='_blank';el.rel='noopener'}el.draggable=false;el.setAttribute('aria-label',g.all?g.name:g.label||'Interview mit '+g.name);const tx=document.createElement('span');tx.textContent=g.name;el.append(tx);hits.append(el);
    const p={g,el,mesh,U:m.uniforms,k:g.all?1.42:g.gross?1.36:[.90,1,.82,.95,.86][i%5],x:0,y:0,hx:0,hy:0,vx:0,vy:0,R:0,r:0,grow:1,age:1,heat:0,ph:i*2.4};
    el.onpointerenter=e=>{if(e.pointerType==='mouse')p.hov=1};el.onpointerleave=()=>p.hov=0;el.onfocus=()=>{p.foc=el.matches(':focus-visible');kick()};el.onblur=()=>{p.foc=false;kick()};grab(p);if(g.all)el.addEventListener('click',e=>{if(calm.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();fallen()});
    else if(/^interview\//.test(g.url)){
      // Seite schon laden, wenn der Finger oder die Maus da ist, dann gibt es beim Wechsel keine Pause
      const vor=()=>{if(p.vor)return;p.vor=true;const l=document.createElement('link');l.rel='prefetch';l.href=g.url;document.head.append(l)};
      el.addEventListener('pointerenter',vor);el.addEventListener('focus',vor);
      el.addEventListener('click',e=>{if(calm.matches||!g.foto||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();fallen(p)})}
    return p});
}
// Feste Plaetze: gleichmaessig verteilt, Gelb in der Mitte. Dorthin gleiten die Kugeln immer zurueck.
const halton=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
function plaetze(){
  const P=balls.map((p,i)=>i?{x:W*halton(i,2),y:low+(bot-low)*halton(i,3),r:p.R}:{x:W/2,y:(low+bot)/2,r:p.R});
  for(let k=0;k<700;k++){const luft=k<500?1.16:1.04;
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,o=(a.r+b.r)*luft-d;if(o<=0)continue;const m=i?.5:0;dx*=o/d*.6;dy*=o/d*.6;a.x-=dx*m;a.y-=dy*m;b.x+=dx*(1-m);b.y+=dy*(1-m)}
    for(const p of P){const rand=Math.min(14,W*.02);p.x=clamp(p.x,p.r+rand,W-p.r-rand);p.y=clamp(p.y,low+p.r+6,Math.max(low+p.r+6,bot-p.r))}}
  balls.forEach((p,i)=>{p.hx=P[i].x;p.hy=P[i].y});
}
function layout(){
  const w=home.clientWidth,h=home.clientHeight;if(!w||!h)return;const ow=W;W=w;H=h;dpr=Math.min(devicePixelRatio||1,W*H>1.6e6?1.25:2);
  gl.setPixelRatio(dpr);gl.setSize(W,H,false);rt.setSize(Math.round(W*dpr),Math.round(H*dpr));rtBg.setSize(Math.round(W*.5),Math.round(H*.5));
  const D=Math.max(W,H)*1.6;cam.fov=2*Math.atan(H/2/D)*180/Math.PI;cam.aspect=W/H;cam.position.z=D;cam.updateProjectionMatrix();
  const lw=Math.min(W*.86,H*.80,640),lh=lw*LH/LW,ty=Math.max(24,H*.045);
  L={x:(W-lw)/2,y:ty,w:lw,h:lh};Lc={x:W/2,y:ty+lh/2,s:lw/LW};
  nav.style.width=lw+'px';nav.style.top=ty+lh+Math.max(16,lh*.16)+'px';
  bot=foot.offsetTop-6;low=nav.offsetTop+nav.offsetHeight+4;L.h=low-ty; // Kugeln prallen an Logo und Kanal-Leiste ab
  const free=W*Math.max(70,bot-low),n=anzahl(W,free),neu=balls.length!==n+1;
  if(neu)build(n);
  const sum=balls.reduce((a,p)=>a+p.k*p.k,0),base=Math.min(Math.max(16,(bot-low)*.23),Math.sqrt(free*.5/(sum*Math.PI)),124);
  balls.forEach(p=>{p.R=base*p.k;p.el.style.width=p.el.style.height=p.R*2+'px'});
  plaetze();
  if(neu||ow!==W||calm.matches)balls.forEach(p=>{p.x=p.hx;p.y=p.hy;p.vx=p.vy=0});
  if(neu&&intro>=0)finish();
}
// Nur ein kurzer Klick ohne Bewegung oeffnet das Interview, Ziehen und Werfen nie.
function grab(p){
  const el=p.el;let sx=0,sy=0,moved=false,trail=[],hold=0,back=0;const off=()=>{moved=true;el.removeAttribute('href')};
  el.addEventListener('dragstart',e=>e.preventDefault());el.addEventListener('contextmenu',e=>{if(held===p)e.preventDefault()});
  el.addEventListener('pointerdown',e=>{if(e.button||held)return;clearTimeout(back);el.href=p.g.url;const x=e.clientX,y=e.clientY;sx=x;sy=y;moved=false;hold=setTimeout(off,280);trail=[[performance.now(),x,y]];p.tx=x;p.ty=y;p.dx=p.x-x;p.dy=p.y-y;held=p;el.classList.add('held');el.setPointerCapture(e.pointerId);kick()});
  el.addEventListener('pointermove',e=>{if(held!==p)return;const x=e.clientX,y=e.clientY;if(!moved&&Math.hypot(x-sx,y-sy)>5)off();p.tx=x;p.ty=y;trail.push([performance.now(),x,y]);while(trail.length>2&&trail[0][0]<performance.now()-90)trail.shift()});
  const end=()=>{if(held!==p)return;held=null;clearTimeout(hold);el.classList.remove('held');const a=trail[0],b=trail[trail.length-1],dt=Math.max(16,performance.now()-a[0])/1000;
    if(moved){p.vx=(b[1]-a[1])/dt;p.vy=(b[2]-a[2])/dt;const s=Math.hypot(p.vx,p.vy);if(s>TEMPO){p.vx*=TEMPO/s;p.vy*=TEMPO/s}back=setTimeout(()=>{el.href=p.g.url;moved=false},400)}else p.vx=p.vy=0;kick()};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation()}},true);
}
function solve(dt){
  for(const p of balls){p.r=p.R*p.grow;if(p===ziel?.p)continue;if(p===held){const nx=p.tx+p.dx,ny=p.ty+p.dy,k=Math.min(1,dt*18);p.vx=clamp((nx-p.x)*9,-TEMPO,TEMPO);p.vy=clamp((ny-p.y)*9,-TEMPO,TEMPO);p.x+=(nx-p.x)*k;p.y+=(ny-p.y)*k}else{p.x+=p.vx*dt;p.y+=p.vy*dt}}
  // Schwere, ruhige Stoesse: wenig Rueckprall, keine Verformung
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],b=balls[j];if(!a.r||!b.r||a===ziel?.p||b===ziel?.p)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,o=a.r+b.r-d;if(o<=0)continue;
    dx/=d;dy/=d;const ma=a===held?0:1/(a.r*a.r),mb=b===held?0:1/(b.r*b.r),m=ma+mb;o*=.4;a.x-=dx*o*ma/m;a.y-=dy*o*ma/m;b.x+=dx*o*mb/m;b.y+=dy*o*mb/m;
    const v=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy;if(v<0){const q=-1.2*v/m;a.vx-=dx*q*ma;a.vy-=dy*q*ma;b.vx+=dx*q*mb;b.vy+=dy*q*mb}}
  for(const p of balls){if(!p.r||p===ziel?.p)continue;
    const qx=clamp(p.x,L.x,L.x+L.w),qy=clamp(p.y,L.y,L.y+L.h);let dx=p.x-qx,dy=p.y-qy,d=Math.hypot(dx,dy);
    if(d<p.r&&intro<0&&fall<0){if(d<.01){dx=0;dy=1;p.y=L.y+L.h+p.r}else{dx/=d;dy/=d;p.x+=dx*(p.r-d);p.y+=dy*(p.r-d)}
      const v=p.vx*dx+p.vy*dy;if(v<0){p.vx-=1.35*v*dx;p.vy-=1.35*v*dy}}
    if(p.x<p.r){p.x=p.r;p.vx=Math.abs(p.vx)*.35}if(p.x>W-p.r){p.x=W-p.r;p.vx=-Math.abs(p.vx)*.35}
    if(p.y<6+p.r){p.y=6+p.r;p.vy=Math.abs(p.vy)*.35}if(fall<0&&p.y>bot-p.r){p.y=bot-p.r;p.vy=-Math.abs(p.vy)*.35}}
}

/* ---------- Intro ----------
   0.0 Logo gelb auf Dunkel, 0.45 gelbe Scheibe waechst und kehrt die Farben um,
   1.9 Gelb zieht sich zur Kugel zusammen, Logo gleitet nach oben, 2.6 Gaeste erscheinen nacheinander */
const END=3.2;let released=true;
function introState(t){
  const a=balls[0],cover=Math.hypot(W,H)/2*1.05,q=inOut(seg(t,1.9,3.1));
  return{r:t<1.9?cover*inOut(seg(t,.45,1.45)):mix(cover,a.R,q),x:mix(W/2,a.hx,q),y:mix(H/2,a.hy,q),q,flat:1-seg(t,2.7,3.1)}}
function play(){
  // Intro nur einmal pro Besuch. Zum Testen: ?intro an die Adresse haengen.
  let seen=false;try{seen=sessionStorage.getItem('intro')==='1'&&!location.search.includes('intro');sessionStorage.setItem('intro','1')}catch(e){}
  let von='';try{von=sessionStorage.getItem('von');sessionStorage.removeItem('von');clock=Math.max(0,+(sessionStorage.getItem('zeit')||40)-40)}catch(e){}
  if(calm.matches||seen){finish();let raus=false;try{raus=sessionStorage.getItem('raus')&&performance.getEntriesByType('navigation')[0]?.type==='back_forward';sessionStorage.removeItem('raus')}catch(e){}
    if((von==='unten'||raus)&&!calm.matches)steigen();return}
  intro=0;released=false;held=null;home.classList.add('intro');balls.forEach((p,i)=>{p.grow=p.age=i?0:1;p.vx=p.vy=0});oneScene.add(balls[0].mesh);kick()}
function release(){released=true;balls.forEach((p,i)=>{if(i)p.age=-i*.035})}
function finish(){intro=-1;if(!released)release();disc.value.set(0,0,0);const a=balls[0];a.x=a.hx;a.y=a.hy;a.vx=a.vy=0;a.grow=a.age=1;ballScene.add(a.mesh);home.classList.remove('intro');kick()}

/* ---------- Schwerkraft ----------
   Klick auf Alle Interviews: kurze Stille, dann faellt alles, dann kommt interviews.html.
   Klick auf einen Gast mit eigener Seite: Alle anderen fallen, seine Kugel wandert in die Mitte und waechst.
   Dort uebernimmt interview.js dieselbe Kugel (sessionStorage 'kugel') und bringt sie an ihren Platz.
   Zurueck steigen die Kugeln wieder auf. */
let fall=-1,steig=-1,ziel=null;
function fallen(p){if(fall>=0||intro>=0)return;fall=0;held=null;steig=-1;
  if(p){const d=Math.min(W*.56,H*.42,360),bild=new Image();bild.src=p.g.foto;bild.alt='';bild.className='flug';bild.style.width=bild.style.height=d+'px';home.append(bild);
    const z=ziel={p,bild,d,x:p.x,y:p.y,ein:0,q:0};p.mesh.renderOrder=200;setTimeout(()=>{if(ziel===z)weiter()},1900)} // falls ein langsames Geraet nicht hinterherkommt
balls.forEach(p=>{p.vx*=.2;p.vy*=.2;p.hov=0});home.classList.add('faellt');kick()}
function weiter(){const z=ziel;if(z?.weg)return;if(z)z.weg=true;
  try{sessionStorage.setItem('raus','1');sessionStorage.removeItem('platz');if(z)sessionStorage.setItem('kugel',JSON.stringify({x:W/2,y:H*.44,d:z.d}));sessionStorage.setItem('zeit',(clock+40).toFixed(2))}catch(e){}
  location.href=z?z.p.g.url:ALL.url}
function fliegen(){const z=ziel,q=z.q=inOut(seg(fall,.14,1));z.ein=seg(fall,.05,.3);
  z.p.vx=z.p.vy=0;z.p.x=mix(z.x,W/2,q);z.p.y=mix(z.y,H*.44,q);z.p.grow=mix(1,z.d/2/z.p.R,q);
  z.bild.style.opacity=z.ein;z.bild.style.transform=`translate(${z.p.x-z.d/2}px,${z.p.y-z.d/2}px) scale(${z.p.R*z.p.grow*2/z.d})`}
function heben(px){nav.style.translate=px?`0 ${-px}px`:''}
function steigen(){if(ziel){ziel.bild.remove();ziel.p.mesh.renderOrder=balls.indexOf(ziel.p);ziel=null}fall=-1;steig=0;home.classList.remove('faellt');heben(0);balls.forEach(p=>{p.vx=p.vy=p.heat=0;p.grow=p.age=1;p.x=p.hx;p.y=p.hy+H*2});kick()}
addEventListener('pageshow',e=>{if(e.persisted&&fall>=0){try{sessionStorage.removeItem('von');sessionStorage.removeItem('raus');sessionStorage.removeItem('kugel')}catch(e){}steigen()}});

/* ---------- Schleife ---------- */
let last=0,raf=0,clock=0;
addEventListener('pagehide',()=>{try{sessionStorage.setItem('zeit',(clock+40).toFixed(2))}catch(e){}});
function frame(now){raf=0;if(document.hidden)return;const raw=(now-last)/1000||.016,dt=Math.min(.04,raw);last=now;clock+=dt;
  time.value=calm.matches?40:clock+40;let st=null,ly=Lc.y,ls=Lc.s,fast=!!held;
  if(intro>=0){intro+=Math.min(.05,raw);if(intro>2.6&&!released)release();if(intro>=END)finish();else{
    st=introState(intro);const a=balls[0],gross=Math.min(1.35,W*.9/L.w);a.x=st.x;a.y=st.y;a.vx=a.vy=0;
    ls=Lc.s*mix(gross*(1+.03*seg(intro,0,1.9)),1,st.q);ly=mix(H/2,Lc.y,st.q);disc.value.set(st.x*dpr,(H-st.y)*dpr,st.r*dpr)}}
  if(released)for(const p of balls)if(p.age<1){p.age=Math.min(1,p.age+dt/.8);p.grow=out(clamp(p.age));fast=true}
  let lift=0;
  if(fall>=0){fall+=dt;if(fall>.16)for(const p of balls)p.vy+=H*4.6*dt;lift=seg(fall,.24,.84)**2*H*.75;heben(lift);
    if(ziel)fliegen();if(fall>(ziel?1.04:.86)){weiter();return}}
  if(steig>=0){steig+=dt;balls.forEach((p,i)=>{const q=out(seg(steig,i*.018,i*.018+.95));p.x=p.hx;p.y=p.hy+(1-q)*H*1.2;p.vx=p.vy=0});lift=(1-out(seg(steig,0,.8)))*H*.35;heben(lift);if(steig>1.5){steig=-1;heben(0)}}
  else if(intro<0||released)for(let i=0;i<4;i++){solve(dt/4);if(st){balls[0].x=st.x;balls[0].y=st.y}}
  const k=Math.exp(-dt*1.7),still=calm.matches?0:1;
  for(const p of balls){const v=Math.hypot(p.vx,p.vy);
    if(p!==held&&fall<0&&steig<0){p.vx*=k;p.vy*=k;
      // sanfter Zug zum eigenen Platz, dazu staendiges ruhiges Schweben: jede Kugel zieht ihre eigene Bahn
      const weg=(14+p.R*.22)*still;
      p.vx+=(p.hx+(Math.sin(clock*.52+p.ph)+.5*Math.sin(clock*.31+p.ph*2.3))*weg-p.x)*.9*dt;p.vy+=(p.hy+(Math.cos(clock*.45+p.ph*1.7)+.5*Math.sin(clock*.27+p.ph*3.1))*weg-p.y)*.9*dt}
    p.heat+=(Math.min(1,v/420)-p.heat)*Math.min(1,dt*(v/420>p.heat?6:.9));
    const hv=p.hov||p.foc||p===held?1:0;p.U.Hv.value+=(hv-p.U.Hv.value)*Math.min(1,dt*9);
    if(v>2||p.heat>.02||Math.abs(hv-p.U.Hv.value)>.01)fast=true}
  // Logo: ein einziges ruhiges Schwingen (rund 3 Grad, 30 Sekunden), unabhaengig von Maus und Kugeln
  logo.position.set(0,H/2-ly+lift,0);logo.scale.setScalar(ls);
  logo.rotation.set(.05,.055*Math.sin(clock*.21)*still,0);
  wave.t+=dt;bg.un.W.value.set(wave.x,H-wave.y,wave.t*420,wave.t<2.2?(1-wave.t/2.2)**2:0);if(wave.t<2.2)fast=true;
  bg.un.R.value.set(W,H);bg.un.B.value.forEach((b,i)=>{const p=balls[i];p?b.set(p.x,H-p.y,p===ziel?.p?p.R*(1-ziel.q):p.R*p.grow*(st&&!i?0:1),p.heat):b.set(0,0,0,0)});
  draw(st);
  if(!calm.matches||fast||intro>=0||steig>=0)raf=requestAnimationFrame(frame);
}
function draw(st){
  balls.forEach((p,i)=>{const one=!i&&st,r=one?st.r:p.R*p.grow;
    p.U.B.value.set(p.x,p.y,Math.max(r,.01),0);p.U.R.value.set(W,H);
    p.U.Fl.value=one?st.flat:0;p.U.Nm.value=one?seg(intro,2.85,3.15):1;p.U.O.value=one?1:p===ziel?.p?+(ziel.ein<1):clamp(p.grow*1.6);p.mesh.visible=r>.5;
    p.el.style.transform=`translate(${p.x-p.R}px,${p.y-p.R}px)`});
  if(!st)disc.value.z=0;
  gl.setRenderTarget(rtBg);gl.render(bg.s,flat);
  gl.setRenderTarget(rt);gl.clear();gl.render(copyBg.s,flat);if(st)gl.render(oneScene,flat);gl.clearDepth();gl.render(logoScene,cam);
  gl.setRenderTarget(null);gl.render(copy.s,flat);gl.render(ballScene,flat);
}
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}

/* ---------- Bedienung ---------- */
home.addEventListener('pointerdown',e=>{if(intro>=0)return finish();
  if(e.target.closest('a,button'))return;wave={x:e.clientX,y:e.clientY,t:0}; // Tippen ins Leere schickt eine ruhige Welle los
  for(const p of balls){const dx=p.x-e.clientX,dy=p.y-e.clientY,d=Math.hypot(dx,dy)||1,f=300*Math.exp(-d/320);p.vx+=dx/d*f;p.vy+=dy/d*f}kick()});
addEventListener('keydown',()=>{if(intro>=0)finish()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
// Erst starten, wenn die Flaeche wirklich eine Groesse hat (eingebettete Ansichten sind anfangs oft 0 x 0)
let started=false;
const ro=new ResizeObserver(()=>{layout();if(!balls.length)return;if(!started){started=true;check();play()}kick()});
function check(){gl.compile(ballScene,flat);if(gl.info.programs.some(p=>p.diagnostics&&!p.diagnostics.runnable))home.classList.add('lite')}
const go=()=>{ro.observe(home)};
Promise.race([document.fonts.load('900 40px Archivo').catch(()=>0),new Promise(r=>setTimeout(r,1200))]).then(go);
}
}
