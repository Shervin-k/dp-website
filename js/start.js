{
/* ---------- Inhalt ---------- */
// Die Gaeste stehen in gaeste.js
const guests=GAESTE.map(g=>({...g,url:interviewLink(g)}));
// Kugeln auf der Startseite: Handy 14, iPad 20, Computer 24
const anzahl=(breite,flaeche)=>flaeche<330000?14:breite<1200?20:24;
const ALL={name:'Alle Interviews',url:'interviews.html',all:true};
const $=id=>document.getElementById(id),home=$('home'),nav=$('nav'),hits=$('hits'),foot=$('foot');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a)),rnd=(a,b)=>a+Math.random()*(b-a);
const inOut=t=>t<.5?16*t**5:1-((-2*t+2)**5)/2,out=t=>1-(1-t)**4;
const spring=t=>t>=1?1:1-Math.exp(-6*t)*Math.cos(13*t);

/* ---------- Shader ---------- */
const COPY=LIB+`varying vec2 v;uniform sampler2D S;uniform float T,G;void main(){vec3 c=texture2D(S,v).rgb;c+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)*G;gl_FragColor=vec4(c,1.);}`;
const VL=`attribute float part;varying vec3 vN,vO,vV;varying float vP,vZ;void main(){vP=part;vO=normal;vZ=position.z;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
// Vorderseite bleibt exakt #FFFF00. Innerhalb der gelben Intro-Kugel dreht sich das Farbpaar um.
const FL=LIB+`varying vec3 vN,vO,vV;varying float vP,vZ;uniform vec3 D;uniform float T,F;
void main(){float in0=step(length(gl_FragCoord.xy-D.xy),D.z);
 vec3 Y=vec3(1.,1.,0.),B=vec3(.012,.02,.09);float dark=abs(step(.5,vP)-in0);
 vec3 face=mix(Y,B,dark);vec3 N=normalize(vN);if(dot(N,vV)<0.)N=-N;vec3 r=reflect(-vV,N);
 vec3 c;
 { // Chrom
  vec3 m=env(normalize(r+vec3(0.,.12*sin(vZ*.12+T),0.)));float dp=smoothstep(0.,-70.,vZ);vec3 fi=film(r.x*.6+r.y*.4+dp*.9+T*.05);m=mix(m*1.05,fi,.30);
  m=mix(m,vec3(.03,.10,.70),dp*.72);m*=smoothstep(-.4,-3.,vZ)*.85+.15;
  m=mix(m,vec3(.70,.68,0.),in0);
  c=mix(m,face,step(.9,vO.z));c+=F*vec3(.5,.7,1.)*(1.-step(.9,vO.z));
 }
 gl_FragColor=vec4(c,1.);}`;
const VB=`varying vec2 p;uniform vec4 B;uniform vec2 R;uniform mat2 Q;void main(){p=position.xy;vec2 s=(B.xy+Q*(position.xy*B.z))/R*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}`;
const FB=LIB+`varying vec2 p;uniform vec4 B;uniform vec2 R;uniform sampler2D S,Lb;uniform float T,A,Fl,O,Se,Hv,Nm;
vec3 scene(vec2 q){vec2 u=(B.xy+q*B.z)/R;return texture2D(S,vec2(clamp(u.x,0.,1.),1.-clamp(u.y,0.,1.))).rgb;}
void main(){float r=length(p);float aa=fwidth(r);vec2 P=vec2(p.x,-p.y);
 if(r>1.){float g=exp(-(r-1.)*9.);vec3 gc=A>.5?vec3(1.,1.,0.):vec3(.35,.65,1.);gl_FragColor=vec4(gc,g*(A>.5?.30:.22)*(1.-Fl)*O*smoothstep(1.34,1.1,r)*step(1.-aa,r));if(r>1.+aa)return;}
 float rr=min(r,.999),z=sqrt(1.-rr*rr);vec3 N=vec3(P,z);vec3 X=2.*z*N-vec3(0.,0.,1.);
 float fr=pow(1.-z,2.2);vec3 c;
 vec2 q=p*(asin(rr)/max(rr,.001))*.82;vec4 lab=texture2D(Lb,vec2(q.x,-q.y)*.5+.5);if(A>.5)lab.a*=Nm;
 float ang=atan(P.y,P.x);
 float key=smoothstep(.76,.79,r)*smoothstep(.90,.87,r)*smoothstep(.62,.50,abs(ang-2.25));
 key+=smoothstep(.045,.03,length(P-vec2(-.12,.82)));
 float low=smoothstep(.84,.90,r)*smoothstep(.96,.93,r)*smoothstep(.85,.2,abs(ang+.85));
 if(A>.5){
  c=vec3(1.,1.,0.);c*=mix(1.,.80,smoothstep(.1,-1.,P.y)*smoothstep(.45,1.,r));
  c=mix(c,vec3(.62,1.,.45),fr*.55*smoothstep(.3,-.8,P.y));c=mix(c,vec3(1.),key*.95+low*.35+fr*.18);
  c=mix(c,vec3(1.,1.,0.),Fl);c=mix(c,lab.rgb,lab.a*(1.-Fl));
 }else{
  float s=mix(.62,-.55,smoothstep(.45,1.,r));
  c=vec3(scene(p*(s+.05)).r,scene(p*s).g,scene(p*(s-.06)).b);
  c=mix(c,vec3(.02,.06,.36),.50*smoothstep(1.,.35,r));
  vec3 fi=film(z*1.15+P.x*.18-P.y*.22+.25*n(P*1.6+Se+T*.12)+Se*.17);
  c=mix(c,fi,clamp(fr*.95,0.,.88));c+=env(X)*fr*.35;
  c+=fi*.10*smoothstep(.2,.9,r);
  c=mix(c,lab.rgb,lab.a);c=mix(c,fi,clamp(fr*.9,0.,.8)*lab.a);
  c=mix(c,vec3(1.),key*.92+low*.45);
  c+=vec3(1.)*smoothstep(.965,.995,r)*.25;
  c=mix(c,vec3(1.,1.,0.),Hv*smoothstep(.90,.93,r));
 }
 gl_FragColor=vec4(c,smoothstep(1.+aa,1.-aa,r)*O);}`;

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
    const els=list.map(g=>{const el=document.createElement('a'),s=document.createElement('span');el.href=g.url;if(!g.all){el.target='_blank';el.rel='noopener'}
      el.setAttribute('aria-label',g.all?g.name:'Interview mit '+g.name);s.textContent=g.name.replace(' &','\u00a0&');el.append(s);
      if(g.foto){el.classList.add('foto');el.style.backgroundImage=`linear-gradient(#050f5000 50%,#050f50e6 88%),url("${g.foto}")`}hits.append(el);return el});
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
const time=u(0),bg=pass(BG,{R:u(new V2),T:time,W:u(new V4(0,0,0,0)),M:u(new V3(.5,.5,0))}),
 copyBg=pass(COPY,{S:u(rtBg.texture),T:time,G:u(.045)}),copy=pass(COPY,{S:u(rt.texture),T:time,G:u(0)});

/* Logo: Formen kommen direkt aus der SVG-Datei */
const disc=u(new V3),flash=u(0),logoScene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,10,9000),logo=new THREE.Group();logoScene.add(logo);
const paths=new THREE.SVGLoader().parse($('logo').textContent).paths,items=[];
paths.forEach((p,i)=>items.push({shapes:THREE.SVGLoader.createShapes(p),plus:i===paths.length-1}));
const bb=new THREE.Box3();items.forEach(o=>{const g=new THREE.ShapeGeometry(o.shapes);g.computeBoundingBox();bb.union(g.boundingBox)});
const cx=(bb.min.x+bb.max.x)/2,cy=(bb.min.y+bb.max.y)/2,LW=bb.max.x-bb.min.x,LH=bb.max.y-bb.min.y;
const mat=()=>new THREE.ShaderMaterial({vertexShader:VL,fragmentShader:FL,uniforms:{D:disc,T:time,F:flash},side:THREE.DoubleSide});
function piece(o,make,z,m){let g=make(o);g.translate(-cx,-cy,z);g.scale(1,-1,1);g.setAttribute('part',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(o.plus?1:0),1));return new THREE.Mesh(g,m)}
const styles=[new THREE.Group()];
{const m=mat();items.forEach(o=>styles[0].add(piece(o,o=>new THREE.ExtrudeGeometry(o.shapes,{depth:o.plus?8:70,bevelEnabled:false,curveSegments:10}),o.plus?-3:-70,m)));}
styles.forEach(s=>logo.add(s));

/* Kugel-Motiv: nur der Name, oder Portraet mit Name darunter */
function label(g){
  const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  const t=new THREE.CanvasTexture(c);t.premultiplyAlpha=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;
  const paint=img=>{x.clearRect(0,0,S,S);
    if(img){const k=Math.max(S/img.width,S/img.height),w=img.width*k,h=img.height*k;x.drawImage(img,(S-w)/2,(S-h)*.3,w,h);
      const v=x.createLinearGradient(0,270,0,450);v.addColorStop(0,'#050f5000');v.addColorStop(1,'#050f50e6');x.fillStyle=v;x.fillRect(0,0,S,S)}
    const w=img?[g.name]:g.name.split(' ').reduce((a,t)=>{if(t==='&')a[a.length-1]+=' &';else a.push(t);return a},[]);
    let f=img?84:132;const font=()=>x.font=`900 ${f}px Archivo, Arial, sans-serif`;if('fontStretch' in x)x.fontStretch='expanded';
    font();while(Math.max(...w.map(t=>x.measureText(t).width))>(img?330:350)&&f>24){f-=2;font()}
    x.textAlign='center';x.textBaseline='middle';x.fillStyle=g.all?'#000':'#fff';if(!g.all){x.shadowColor='#04104acc';x.shadowBlur=16}
    w.forEach((t,k)=>x.fillText(t,256,(img?378:260)+(k-(w.length-1)/2)*f*.92));x.shadowBlur=0;t.needsUpdate=true;kick()};
  paint();if(g.foto){const i=new Image();i.onload=()=>paint(i);i.src=g.foto}
  return t}

/* ---------- Kugeln ---------- */
let W=0,H=0,dpr=1,bot=0,L={x:0,y:0,w:0,h:0},Lc={x:0,y:0,s:1},balls=[],held=null,intro=-1,hit={x:0,y:0,vx:0,vy:0},wave={x:0,y:0,t:9},ptr={x:.5,y:.4,on:0},shake=0;
const ballScene=new THREE.Scene(),oneScene=new THREE.Scene(),ballGeo=new THREE.PlaneGeometry(2.7,2.7);
function build(n){
  balls.forEach(b=>{b.mesh.parent.remove(b.mesh);b.mesh.material.uniforms.Lb.value.dispose();b.mesh.material.dispose()});hits.textContent='';held=null;
  balls=[ALL,...guests.slice(0,n)].map((g,i)=>{
    const m=new THREE.ShaderMaterial({vertexShader:VB,fragmentShader:FB,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,uniforms:{B:u(new V4),R:u(new V2),Q:u([1,0,0,1]),S:u(rt.texture),Lb:u(label(g)),T:time,A:u(g.all?1:0),Fl:u(0),O:u(1),Se:u(i*.61),Hv:u(0),Nm:u(1)}});
    m.uniforms.Q.value=[1,0,0,1];
    const mesh=new THREE.Mesh(ballGeo,m);mesh.frustumCulled=false;mesh.renderOrder=i;ballScene.add(mesh);
    const el=document.createElement('a');el.href=g.url;if(!g.all){el.target='_blank';el.rel='noopener'}el.draggable=false;el.setAttribute('aria-label',g.all?g.name:'Interview mit '+g.name);const tx=document.createElement('span');tx.textContent=g.name;el.append(tx);hits.append(el);
    const p={g,el,mesh,U:m.uniforms,k:g.all?1.22:g.gross?1.42:[.86,.98,.76,.92,.82][i%5],x:0,y:0,vx:0,vy:0,R:0,r:0,grow:1,wob:0,wa:0,ph:rnd(0,6.28)};
    el.onpointerenter=()=>p.hov=1;el.onpointerleave=()=>p.hov=0;grab(p);return p});
}
function layout(){
  const w=home.clientWidth,h=home.clientHeight;if(!w||!h)return;const ow=W,oh=H;W=w;H=h;dpr=Math.min(devicePixelRatio||1,W*H>1.6e6?1:1.75);
  gl.setPixelRatio(dpr);gl.setSize(W,H,false);rt.setSize(Math.round(W*dpr),Math.round(H*dpr));rtBg.setSize(Math.round(W*.5),Math.round(H*.5));
  const D=Math.max(W,H)*1.15;cam.fov=2*Math.atan(H/2/D)*180/Math.PI;cam.aspect=W/H;cam.position.z=D;cam.updateProjectionMatrix();
  const lw=Math.min(W*.86,H*.86,760),lh=lw*LH/LW,ty=Math.max(22,H*.045);
  L={x:(W-lw)/2,y:ty,w:lw,h:lh};Lc={x:W/2,y:ty+lh/2,s:lw/LW};
  nav.style.width=lw+'px';nav.style.top=ty+lh+Math.max(10,lh*.14)+'px';
  bot=foot.offsetTop-8;L.h=nav.offsetTop+42-ty; // Kugeln prallen an Logo und Kanal-Links ab
  const low=nav.offsetTop+44,free=W*Math.max(70,bot-low),n=anzahl(W,free);
  if(balls.length!==n+1){build(n);if(intro>=0){oneScene.add(balls[0].mesh);released=false;balls.forEach((p,i)=>p.grow=i?0:1);if(intro>2.7)intro=2.7}balls.forEach(p=>{p.x=rnd(W*.15,W*.85);p.y=rnd(low+40,bot-40)})}
  else if(ow)balls.forEach(p=>{p.x*=W/ow;p.y*=H/oh});
  const sum=balls.reduce((a,p)=>a+p.k*p.k,0),base=Math.min(Math.max(16,(bot-low)*.23),Math.sqrt(free*.5/(sum*Math.PI)),128);
  balls.forEach(p=>{p.R=base*p.k;p.el.style.width=p.el.style.height=p.R*2+'px'});
  if(intro<0)for(let i=0;i<200;i++)solve(0);
}
// Nur ein kurzer Klick ohne Bewegung oeffnet das Interview, Ziehen und Werfen nie.
function grab(p){
  const el=p.el;let sx=0,sy=0,moved=false,trail=[],hold=0,back=0;const off=()=>{moved=true;el.removeAttribute('href')};
  el.addEventListener('dragstart',e=>e.preventDefault());el.addEventListener('contextmenu',e=>{if(held===p)e.preventDefault()});
  el.addEventListener('pointerdown',e=>{if(e.button||held)return;clearTimeout(back);el.href=p.g.url;const x=e.clientX,y=e.clientY;sx=x;sy=y;moved=false;hold=setTimeout(off,280);trail=[[performance.now(),x,y]];p.tx=x;p.ty=y;p.dx=p.x-x;p.dy=p.y-y;held=p;el.classList.add('held');el.setPointerCapture(e.pointerId);p.wob=.12;p.wa=0;kick()});
  el.addEventListener('pointermove',e=>{if(held!==p)return;const x=e.clientX,y=e.clientY;if(!moved&&Math.hypot(x-sx,y-sy)>5)off();p.tx=x;p.ty=y;trail.push([performance.now(),x,y]);while(trail.length>2&&trail[0][0]<performance.now()-90)trail.shift()});
  const end=()=>{if(held!==p)return;held=null;clearTimeout(hold);el.classList.remove('held');const a=trail[0],b=trail[trail.length-1],dt=Math.max(16,performance.now()-a[0])/1000;
    if(moved){p.vx=(b[1]-a[1])/dt;p.vy=(b[2]-a[2])/dt;const s=Math.hypot(p.vx,p.vy);if(s>2600){p.vx*=2600/s;p.vy*=2600/s}back=setTimeout(()=>{el.href=p.g.url;moved=false},400)}else p.vx=p.vy=0;kick()};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation()}},true);
}
const wob=(p,v,a)=>{const w=Math.min(.22,v/3200);if(w>Math.abs(p.wob)){p.wob=w;p.wa=a;p.wt=0}};
function solve(dt){
  for(const p of balls){p.r=p.R*p.grow;if(p===held){const nx=p.tx+p.dx,ny=p.ty+p.dy;if(dt){p.vx=(nx-p.x)*14;p.vy=(ny-p.y)*14;const k=Math.min(1,dt*30);p.x+=(nx-p.x)*k;p.y+=(ny-p.y)*k}}else{p.x+=p.vx*dt;p.y+=p.vy*dt}}
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],b=balls[j];if(!a.r||!b.r)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,o=a.r+b.r-d;if(o<=0)continue;
    dx/=d;dy/=d;const ma=a===held?0:1/(a.r*a.r),mb=b===held?0:1/(b.r*b.r),m=ma+mb;a.x-=dx*o*ma/m;a.y-=dy*o*ma/m;b.x+=dx*o*mb/m;b.y+=dy*o*mb/m;
    const v=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy;if(v<0&&dt){const q=-1.7*v/m;a.vx-=dx*q*ma;a.vy-=dy*q*ma;b.vx+=dx*q*mb;b.vy+=dy*q*mb;const g=Math.atan2(dy,dx);wob(a,-v,g);wob(b,-v,g)}}
  for(const p of balls){if(!p.r)continue;
    const qx=clamp(p.x,L.x,L.x+L.w),qy=clamp(p.y,L.y,L.y+L.h);let dx=p.x-qx,dy=p.y-qy,d=Math.hypot(dx,dy);
    if(d<p.r&&intro<0){if(d<.01){dx=0;dy=1;p.y=L.y+L.h+p.r}else{dx/=d;dy/=d;p.x+=dx*(p.r-d);p.y+=dy*(p.r-d)}
      const v=p.vx*dx+p.vy*dy;if(v<0){p.vx-=1.9*v*dx;p.vy-=1.9*v*dy;wob(p,-v,Math.atan2(dy,dx));
        // Treffer: das Logo kippt am Aufprallpunkt weg
        const f=Math.min(1,-v/900);hit.vy+=(qx-Lc.x)/L.w*f*9;hit.vx+=(dy>0?-1:1)*f*3.4;flash.value=Math.max(flash.value,f)}}
    const e=(s,a)=>wob(p,Math.abs(s),a);
    if(p.x<p.r){e(p.vx,0);p.x=p.r;p.vx=Math.abs(p.vx)*.72}if(p.x>W-p.r){e(p.vx,0);p.x=W-p.r;p.vx=-Math.abs(p.vx)*.72}
    if(p.y<6+p.r){e(p.vy,1.57);p.y=6+p.r;p.vy=Math.abs(p.vy)*.72}if(p.y>bot-p.r){e(p.vy,1.57);p.y=bot-p.r;p.vy=-Math.abs(p.vy)*.72}}
}

/* ---------- Intro ----------
   0.0 Kugel faellt rein, 0.5 / 0.85 / 1.2 drei Pumpstoesse, 1.55 Bildschirm gelb,
   1.7 Logo schlaegt schwarz ein, 2.35 Gelb zieht sich zur Kugel zusammen, Gaeste platzen raus */
const END=3.25;let released=false;
function introState(t){
  const a=balls[0],m=Math.min(W,H),cover=Math.hypot(W,H)/2*1.12,mx=W/2,my=H/2;
  let r=m*.085,y=my,sq=0;
  y=mix(-m*.1,my,1-(1-seg(t,0,.32))**2);sq=t<.32?-.12:0;
  const P=[[.5,.05],[.85,.075],[1.2,.11]];for(const[s,d]of P)if(t>s){const q=spring(seg(t,s,s+.34));r+=m*d*q;sq+=Math.sin(seg(t,s,s+.3)*9.4)*.10*(1-seg(t,s,s+.3))}
  if(t>1.48)r=mix(r,cover,seg(t,1.48,1.72)**3);
  let x=mx;if(t>2.35){const q=inOut(seg(t,2.35,3.05));r=mix(cover,a.R,q);x=mix(mx,W/2,q);y=mix(my,mix(L.y+L.h,bot,.62),q)}
  return{r,x,y,sq,flat:seg(t,1.45,1.62)*(1-seg(t,2.75,3.0))}}
function play(){
  // Intro nur einmal pro Besuch. Zum Testen: ?intro an die Adresse haengen.
  let seen=false;try{seen=sessionStorage.getItem('intro')==='1'&&!location.search.includes('intro');sessionStorage.setItem('intro','1')}catch(e){}
  if(calm.matches||seen)return finish();
  intro=0;released=false;held=null;home.classList.add('intro');balls.forEach((p,i)=>{p.grow=i?0:1;p.vx=p.vy=0});oneScene.add(balls[0].mesh);kick()}
function finish(){intro=-1;disc.value.set(0,0,0);balls.forEach(p=>p.grow=p.grow||1);ballScene.add(balls[0].mesh);home.classList.remove('intro');kick()}
function release(x,y){released=true;const n=balls.length-1;balls.forEach((p,i)=>{if(!i)return;const a=i/n*6.283+rnd(-.2,.2),s=rnd(500,1150);p.x=x+Math.cos(a)*balls[0].R;p.y=y+Math.sin(a)*balls[0].R;p.vx=Math.cos(a)*s*Math.min(1.3,W/900+.35);p.vy=Math.sin(a)*s*.7;p.grow=.02})}

/* ---------- Schleife ---------- */
let last=0,raf=0,clock=0;
function frame(now){raf=0;if(document.hidden)return;const raw=(now-last)/1000||.016,dt=Math.min(.04,raw);last=now;clock+=dt;
  time.value=calm.matches?6:clock+6;let st=null,lx=Lc.x,ly=Lc.y,ls=Lc.s,vis=true;
  if(intro>=0){const was=intro;intro+=Math.min(.1,raw);const t=intro;st=introState(t);const a=balls[0];a.x=st.x;a.y=st.y;a.vx=a.vy=0;
    vis=t>1.7;const s=seg(t,1.7,1.88),q=inOut(seg(t,2.35,3.05)),big=Math.min(1.35,W*.9/L.w);
    ls=Lc.s*mix(mix(3.4,1,s*s)*big*(1+.05*seg(t,1.88,2.35)),1,q);ly=mix(H/2,Lc.y,q);
    if(t>1.88&&was<=1.88){shake=1;hit.vx+=1.6;hit.vy+=2.2}
    if(t>2.72&&!released)release(st.x,st.y);
    disc.value.set(st.x*dpr,(H-st.y)*dpr,t>1.6?st.r*dpr:0);
    if(t>=END)finish()}
  for(const p of balls){if(p.grow<1&&(intro<0||released)&&p.grow>0)p.grow=Math.min(1,p.grow+dt*2.6)}
  if(intro<0||released)for(let i=0;i<4;i++){solve(dt/4);if(intro>=0){balls[0].x=st.x;balls[0].y=st.y}}
  const low=nav.offsetTop+44;let fast=!!held;
  for(const p of balls){if(p!==held&&(intro<0||released)){const v=Math.hypot(p.vx,p.vy),k=Math.exp(-dt*(v>300?1.7:.9)*(p.hov?3:1));p.vx*=k;p.vy*=k;
      if(!calm.matches){const t=clock,rest=low+(bot-low)*(.55+.3*Math.sin(t*.2+p.ph*2));p.vy+=((rest-p.y)*.5+Math.sin(t*.8+p.ph)*26)*dt;p.vx+=((W/2-p.x)*.05+Math.sin(t*.37+p.ph*1.7)*34)*dt}
      if(v>4)fast=true}
    p.wt=(p.wt||0)+dt;p.wob*=Math.exp(-dt*5);}
  // Logo federt zurueck und folgt leicht dem Zeiger
  hit.vx+=(-hit.x*150-hit.vx*9)*dt;hit.vy+=(-hit.y*150-hit.vy*9)*dt;hit.x+=hit.vx*dt;hit.y+=hit.vy*dt;flash.value*=Math.exp(-dt*5);shake*=Math.exp(-dt*9);
  const sway=calm.matches?0:1,px=(ptr.x-.5)*ptr.on,py=(ptr.y-.3)*ptr.on;
  const sx=shake*Math.sin(clock*90)*9,sy=shake*Math.cos(clock*77)*9;
  logo.visible=vis;logo.position.set(lx-W/2+sx,H/2-ly+sy,0);logo.scale.setScalar(ls);
  logo.rotation.set(clamp(.02+.07*Math.sin(clock*.9)*sway+py*.25+hit.x,-.7,.7),clamp(.27*Math.sin(clock*.55)*sway+px*.5+hit.y,-.75,.75),.012*Math.sin(clock*.7)*sway);
  wave.t+=dt;bg.un.W.value.set(wave.x,H-wave.y,wave.t*900,Math.max(0,1-wave.t/1.1)*(wave.t<1.1?1:0));
  bg.un.R.value.set(W,H);bg.un.M.value.lerp(new V3(ptr.x,1-ptr.y,ptr.on),Math.min(1,dt*5));
  draw(st);
  if(!calm.matches||fast||intro>=0||Math.abs(hit.x)+Math.abs(hit.y)>.002)raf=requestAnimationFrame(frame);
}
function draw(st){
  balls.forEach((p,i)=>{const one=!i&&st,r=one?st.r:p.R*p.grow,v=Math.hypot(p.vx,p.vy);
    let s=clamp(v/9000,0,.12),a=Math.atan2(p.vy,p.vx);const w=p.wob*Math.cos(p.wt*26);if(Math.abs(w)>s){s=-w;a=p.wa}if(one){s=st.sq;a=0}
    const c=Math.cos(a),n=Math.sin(a),e=1+s,f=1-s;
    p.U.Q.value=[c*c*e+n*n*f,c*n*(e-f),c*n*(e-f),n*n*e+c*c*f];p.U.B.value.set(p.x,p.y,r,0);p.U.R.value.set(W,H);
    p.U.Fl.value=one?st.flat:0;p.U.Nm.value=one?seg(intro,2.95,3.2):1;p.U.O.value=clamp(p.grow*3);p.U.Hv.value+=((p.hov||p===held?1:0)-p.U.Hv.value)*.25;p.mesh.visible=r>.5;
    p.el.style.transform=`translate(${p.x-p.R}px,${p.y-p.R}px)`});
  if(!st)disc.value.z=0;
  gl.setRenderTarget(rtBg);gl.render(bg.s,flat);
  gl.setRenderTarget(rt);gl.clear();gl.render(copyBg.s,flat);if(st){const S=balls[0].U.S;S.value=rtBg.texture;gl.render(oneScene,flat);S.value=rt.texture}gl.clearDepth();gl.render(logoScene,cam);
  gl.setRenderTarget(null);gl.render(copy.s,flat);gl.render(ballScene,flat);
}
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}

/* ---------- Bedienung ---------- */
home.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){ptr.x=e.clientX/W;ptr.y=e.clientY/H;ptr.on=1;kick()}});
home.addEventListener('pointerleave',()=>ptr.on=0);
home.addEventListener('pointerdown',e=>{if(intro>=0){if(intro<2.3)intro=2.3;return}
  if(e.target.closest('a,button'))return;wave={x:e.clientX,y:e.clientY,t:0}; // Tippen ins Leere schickt eine Druckwelle los
  for(const p of balls){const dx=p.x-e.clientX,dy=p.y-e.clientY,d=Math.hypot(dx,dy)||1,f=950*Math.exp(-d/300);p.vx+=dx/d*f;p.vy+=dy/d*f;wob(p,f,Math.atan2(dy,dx))}
  const lx=(e.clientX-Lc.x)/L.w,ly=e.clientY-Lc.y;if(Math.abs(ly)<L.h){hit.vy+=lx*7;hit.vx+=ly/L.h*4;flash.value=1}kick()});
addEventListener('keydown',e=>{if(intro>=0&&intro<2.3)intro=2.3});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
// Erst starten, wenn die Flaeche wirklich eine Groesse hat (eingebettete Ansichten sind anfangs oft 0 x 0)
let started=false;
const ro=new ResizeObserver(()=>{layout();if(!balls.length)return;if(!started){started=true;check();play()}kick()});
function check(){gl.compile(ballScene,flat);if(gl.info.programs.some(p=>p.diagnostics&&!p.diagnostics.runnable))home.classList.add('lite')}
const go=()=>{ro.observe(home)};
Promise.race([document.fonts.load('900 40px Archivo').catch(()=>0),new Promise(r=>setTimeout(r,1200))]).then(go);
}
}
