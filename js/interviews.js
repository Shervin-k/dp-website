// Interview-Uebersicht als Wabe. Alle Gaeste sind gleich gross, Groesse entsteht nur durch die Lupe
// (Maus am Computer, Bildschirmmitte beim Scrollen am Handy). Daten kommen aus gaeste.js.
{
// Die feste Gaesteliste im HTML ist fuer Suchmaschinen und Besucher ohne JavaScript, hier uebernehmen die Kugeln
document.querySelector('.ohnejs').remove();
const wabe=document.getElementById('wabe'),suche=document.getElementById('suche'),leer=document.getElementById('leer'),kopf=document.querySelector('header');
const ruhig=matchMedia('(prefers-reduced-motion:reduce)'),maus=matchMedia('(hover:hover) and (pointer:fine)');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)};
const GROSS=1.3; // so gross wird eine Kugel unter der Lupe. Sie ist in dieser Groesse angelegt und sonst verkleinert, damit alles scharf bleibt

/* ---------- Kugeln ---------- */
// Wellige Rillen fuer Gaeste ohne Foto und fuer die Schallplatten, die Luecken fuellen
function rillen(seed,farbe,von,anzahl){
  let d='';for(let k=0;k<anzahl;k++){const r=von+(47.5-von)*k/(anzahl-1),a=(1-k/anzahl)*3.2;
    for(let i=0;i<=48;i++){const w=i/48*6.2832,q=r+a*(Math.sin(w*2+seed)+.6*Math.sin(w*3+seed*2.3+k*.25));d+=(i?'L':'M')+(50+q*Math.cos(w)).toFixed(1)+' '+(50+q*Math.sin(w)).toFixed(1)}d+='Z'}
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${d}" fill="none" stroke="${farbe}" stroke-width=".7"/></svg>`)}")`;
}
const woerter=name=>name.split(' ').reduce((a,t)=>{if(t==='&')a[a.length-1]+=' &';else a.push(t);return a},[]);
const messer=document.createElement('canvas').getContext('2d');
const breite=t=>{messer.font='800 100px Archivo, Arial, sans-serif';return messer.measureText(t).width*1.2/100};
let heimkehr='';try{heimkehr=JSON.parse(sessionStorage.getItem('heim')).slug}catch(e){}
const kugeln=GAESTE.map((g,i)=>{
  const li=document.createElement('li'),a=document.createElement('a'),s=document.createElement('span');
  a.href=interviewLink(g);const eigen=!/^http/.test(interviewLink(g));if(!eigen){a.target='_blank';a.rel='noopener'}a.draggable=false;a.setAttribute('aria-label',g.label||'Interview mit '+g.name);
  const ohneFoto=()=>{li.className='ohne';s.textContent='';woerter(g.name).forEach(t=>{const w=document.createElement('b');w.textContent=t;s.append(w,' ')});a.style.backgroundImage=rillen(i*1.7,'#8b7dff',30,7)};
  if(g.foto){const b=new Image();b.alt='';b.decoding='sync';b.draggable=false;b.onerror=()=>{b.remove();ohneFoto()};b.src=g.foto;
    // Erst entpacken, dann einsetzen: Mit decoding=async bleibt in Chrome sonst ab und zu eine Kugel leer
    if(g.slug===heimkehr)a.append(b);else b.decode().then(()=>a.prepend(b),()=>{if(b.naturalWidth)a.prepend(b)})}else ohneFoto();
  if(!s.firstChild)s.textContent=g.name;a.append(s);li.append(a);li.id=g.slug;wabe.append(li);
  const p={g,li,a,s,i,x:0,y:0,tx:0,ty:0,ox:0,oy:0,vx:0,vy:0,zoom:1,da:1,ziel:1,ph:i*2.4,regen:null};griff(p);if(eigen)oeffnen(p);return p});
const platten=[];
function platte(k){
  if(!platten[k]){const li=document.createElement('li');li.className='platte';li.setAttribute('aria-hidden','true');li.style.backgroundImage=rillen(k*2.1+1,'#5a55a8',17,9);wabe.append(li);
    platten[k]={li,platte:true,i:100+k,x:0,y:0,tx:0,ty:0,ox:0,oy:0,vx:0,vy:0,zoom:1,da:0,ziel:0,ph:k*1.9,regen:null}}
  return platten[k];
}

/* ---------- Reihenfolge und Suche ---------- */
const neu=[...kugeln].sort((a,b)=>(b.g.datum||'').localeCompare(a.g.datum||'')),abc=[...kugeln].sort((a,b)=>a.g.name.localeCompare(b.g.name,'de'));
// Mix: abwechselnd ein bekanntes Gesicht (Reihenfolge in gaeste.js) und ein neues Interview
const bunt=[];for(let i=0;i<kugeln.length;i++)for(const p of[kugeln[i],neu[i]])if(!bunt.includes(p))bunt.push(p);
const ORDNUNG={mix:bunt,neu,abc};let ordnung='mix';
const glatt=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');

/* ---------- Wabe ---------- */
let W=0,D=0,G=0,oben=0,sichtbar=[],zeilen=0;
function legen(sofort){
  W=wabe.clientWidth;if(!W)return;
  const n=Math.max(3,Math.round(W/(W<560?130:W<1100?165:185))),rand=W<560?10:Math.max(16,W*.015);
  G=W<560?8:12;D=(W-2*rand-(n-1)*G)/n;const schritt=D+G,hoch=schritt*.866;
  const f=glatt(suche.value),liste=ORDNUNG[ordnung].filter(p=>!f||glatt(p.g.name).includes(f));
  for(const p of kugeln)p.ziel=0;for(const p of platten)p.ziel=0;
  let i=0,z=0,k=0;const setzen=(p,x,y)=>{p.tx=x;p.ty=y;p.ziel=1;p.zeile=z;if(p.da<.01||sofort){p.x=x;p.y=y}if(sofort)p.da=1};
  while(i<liste.length||z<1){
    const voll=z%2===0,m=voll?n:n-1,x0=W/2-(m-1)/2*schritt,y=D*GROSS/2+z*hoch,rest=Math.min(m,liste.length-i);
    // Unvollstaendige Zeilen von der Mitte aus fuellen, der Rest sind Schallplatten
    const plaetze=[...Array(m).keys()].sort((a,b)=>Math.abs(a-(m-1)/2)-Math.abs(b-(m-1)/2)),gast=plaetze.slice(0,rest).sort((a,b)=>a-b);
    for(let q=0;q<m;q++)setzen(gast.includes(q)?liste[i++]:platte(k++),x0+q*schritt,y);
    if(!voll){setzen(platte(k++),x0-schritt,y);setzen(platte(k++),x0+m*schritt,y)}
    z++}
  zeilen=z;leer.hidden=liste.length>0;
  wabe.style.height=(z-1)*hoch+D*GROSS+'px';
  const gr=D*GROSS;for(const p of[...kugeln,...platten]){p.li.style.width=p.li.style.height=gr+'px';p.li.style.margin=-gr/2+'px';
    if(!p.platte){const w=woerter(p.g.name),ohne=p.li.className==='ohne';
      p.s.style.fontSize=Math.min(gr*(ohne?.17:.145),gr*(ohne?.68:.76)/(ohne?Math.max(...w.map(breite)):breite(p.g.name)))+'px'}
    p.a?.setAttribute('tabindex',p.ziel?0:-1);p.a?.toggleAttribute('inert',!p.ziel)}
  // Tab-Reihenfolge folgt der sichtbaren Reihenfolge
  const hat=document.activeElement;if(!wabe.contains(hat))liste.forEach(p=>wabe.append(p.li));
  oben=wabe.getBoundingClientRect().top+scrollY;los();
}
/* ---------- Regen, Lupe, Anfassen ---------- */
let zeit=0,letzte=0,raf=0,lupe={x:0,y:0,k:0},zeiger=null,scrollAlt=0,start=0,auf=-1,gehalten=null,gelandet=false;
const FALL=.52,GEHT=.6,sanft=x=>{x=clamp(x);return x*x*(3-2*x)};let gehe=null,heim=null;
function hinein(g){if(g.weg||g!==gehe)return;g.weg=true;sessionStorage.setItem('kugel',JSON.stringify({x:W/2,y:innerHeight*.44,d:g.gross}));sessionStorage.setItem('platz',scrollY);merken();location.href=g.p.a.href}
function oeffnen(p){
  // Seite schon laden, wenn der Finger oder die Maus da ist, dann gibt es beim Wechsel keine Pause
  const vor=()=>{if(p.vor)return;p.vor=true;const l=document.createElement('link');l.rel='prefetch';l.href=p.a.href;document.head.append(l)};
  p.a.addEventListener('pointerenter',vor);p.a.addEventListener('focus',vor);
  p.a.addEventListener('click',e=>{if(e.defaultPrevented||ruhig.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();if(gehe||auf>=0)return;fertig();heim=null;
    gehe={p,t:0,x:p.px,y:p.py,s:p.s0,gross:Math.min(W*.56,innerHeight*.42,360)};p.li.classList.add('gross');document.body.classList.add('geht');los();
    const g=gehe;setTimeout(()=>hinein(g),1500)}); // falls ein langsames Geraet mit der Animation nicht hinterherkommt
}

function regnen(){
  start=0;gelandet=false;const h=innerHeight,letzteZeile=Math.min(zeilen-1,Math.floor((h-oben+scrollY)/(D*.9)));
  for(const p of[...kugeln,...platten]){p.regen=null;if(!p.ziel||p===heim?.p)continue;p.da=1;const y=p.ty+oben-scrollY;if(y<h+D&&y>-D)p.regen={warten:(letzteZeile-p.zeile)*.075+rnd(p.i)*.09,hoehe:y+D*(1+rnd(p.i+50)*.8),seite:(rnd(p.i+9)-.5)*D*.5}}
}
const fertig=()=>{for(const p of[...kugeln,...platten])p.regen=null};
function bild(jetzt){
  raf=0;if(document.hidden)return;const dt=Math.min(.04,(jetzt-letzte)/1000||.016);letzte=jetzt;zeit+=dt;start+=dt;
  const still=ruhig.matches,h=innerHeight,sy=scrollY,ds=clamp(sy-scrollAlt,-60,60);scrollAlt=sy;let laeuft=!still;
  // Lupe: am Computer unter der Maus, am Handy wandert sie mit dem Scrollen von der ersten bis zur letzten Zeile
  let zx,zy,zk=0;
  if(maus.matches){if(zeiger){zx=zeiger.x;zy=zeiger.y+sy-oben;zk=1}}
  else{const mehr=document.documentElement.scrollHeight-h,q=mehr>40?clamp(sy/mehr):.5,a=Math.max(D*GROSS/2,sy-oben+D*.6),b=Math.min(wabe.offsetHeight-D*GROSS/2,sy-oben+h-D*.8);zx=W/2;zy=a+(b-a)*(.12+.76*q);zk=1}
  if(still)zk=0;if(suche.value||gehalten||gehe||heim)zk=0;
  if(zk){const k=lupe.k<.05?1:Math.min(1,dt*10);lupe.x+=(zx-lupe.x)*k;lupe.y+=(zy-lupe.y)*k}
  lupe.k+=(zk*(start>1.1?1:0)-lupe.k)*Math.min(1,dt*6);
  let nah=null,nahD=1e9;
  for(const p of[...kugeln,...platten]){
    if(p.da<.004&&!p.ziel){if(p.weg!==true){p.weg=true;p.li.style.visibility='hidden'}continue}
    if(p.weg){p.weg=false;p.li.style.visibility=''}
    const k=still?1:Math.min(1,dt*7);p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;p.da+=(p.ziel-p.da)*(still?1:Math.min(1,dt*9));
    if(Math.abs(p.tx-p.x)+Math.abs(p.ty-p.y)>.3||Math.abs(p.ziel-p.da)>.004)laeuft=true;
    // Feder um den eigenen Platz, Scrollen gibt etwas Traegheit
    if(p!==gehalten){if(!still)p.vy-=ds*(.4+rnd(p.i+7)*1.1);p.vx+=(-p.ox*95-p.vx*13)*dt;p.vy+=(-p.oy*95-p.vy*13)*dt;p.ox+=p.vx*dt;p.oy+=p.vy*dt;if(maus.matches===false)p.oy=clamp(p.oy,-G*.6,G*.6)}
    let x=p.x+p.ox,y=p.y+p.oy,s=1,vy=y+oben-sy;
    if(!still&&auf<0){x+=Math.sin(zeit*.7+p.ph)*G*.22;y+=Math.cos(zeit*.6+p.ph*1.7)*G*.22}
    if(lupe.k>.004){const dx=x-lupe.x,dy=y-lupe.y,q=Math.hypot(dx,dy)/D,e=Math.exp(-q*q*1.25)*lupe.k;s=1+(W<560?.17:GROSS-1)*e; // am Handy ist seitlich weniger Platz
     
      const schub=D*.24*(1-Math.exp(-q*q*1.7))*Math.exp(-q*q*.15)*lupe.k/(q*D||1);x+=dx*schub;y+=dy*schub;if(!p.platte&&q<nahD){nahD=q;nah=p}}
    if(!p.platte){const r=D*s/2+3;x=clamp(x,r,W-r)}
    if(p.regen){const t=start-p.regen.warten;
      if(t<FALL){const q=clamp(t/FALL);y-=p.regen.hoehe*(1-q*q);x+=p.regen.seite*(1-q)}
      else{if(!gelandet){gelandet=true;if(window.NEBEL)NEBEL.welle(W/2,Math.min(h,vy+D/2))}
        const u=t-FALL;if(u>.7)p.regen=null;else y+=D*.075*Math.exp(-u*8)*Math.sin(u*19)}}
    // Angeklickter Gast mit eigener Seite: Er waechst in die Mitte, alle anderen fallen. Auf dem Rueckweg fliegt er an seinen Platz.
    if(gehe){if(p===gehe.p){const q=sanft(gehe.t/GEHT);x=gehe.x+(W/2-gehe.x)*q;y=gehe.y+(sy-oben+h*.44-gehe.y)*q;s=gehe.s+(gehe.gross/D-gehe.s)*q}
      else{const t=Math.max(0,gehe.t-Math.max(0,1-vy/h)*.14-rnd(p.i)*.05);y+=h*3.4*t*t}}
    else if(heim&&p===heim.p){const q=sanft(heim.t/.75);x=heim.x+(x-heim.x)*q;y=heim.y+sy-oben+(y-heim.y-sy+oben)*q;s=heim.d/D+(s-heim.d/D)*q}
    p.s0=s;
    if(auf>=0){const t=Math.max(0,auf-Math.max(0,vy/h)*.16-rnd(p.i)*.05);y-=h*3.6*t*t}
    {p.li.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(s*p.da/GROSS).toFixed(4)})`;
      const zi=p===gehe?.p||p===heim?.p?5:p===gehalten?3:s>1.12?2:p.platte?0:1;if(zi!==p.zi)p.li.style.zIndex=p.zi=zi}
    p.px=x;p.py=y}
  if(window.NEBEL)NEBEL.kugel(lupe.x,lupe.y+oben-sy,nah?D*.62:0,lupe.k*.6);
  if(auf>=0){auf+=dt;if(auf>.72){sessionStorage.setItem('von','unten');merken();location.href='./';return}laeuft=true}
  if(gehe){gehe.t+=dt;laeuft=true;if(gehe.t>GEHT){gehe.t=GEHT;hinein(gehe);return}}
  if(heim){heim.t+=dt;laeuft=true;if(heim.t>.35)heim.p.li.classList.remove('gross','sofort');if(heim.t>.75)heim=null}
  if(gehalten||lupe.k>.01)laeuft=true;
  if(laeuft)los();
}
function los(){if(!raf){if(performance.now()-letzte>200)letzte=performance.now();raf=requestAnimationFrame(bild)}}
const merken=()=>{if(window.NEBEL)sessionStorage.setItem('zeit',NEBEL.zeit().toFixed(2))};
// Mit der Maus lassen sich Kugeln anfassen und schubsen, sie rutschen danach an ihren Platz. Am Handy gehoert der Finger dem Scrollen.
function griff(p){
  let sx=0,sy=0,weit=false;
  p.a.addEventListener('dragstart',e=>e.preventDefault());
  p.a.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button||ruhig.matches)return;sx=e.clientX-p.ox;sy=e.clientY-p.oy;weit=false;p.sx=e.clientX;p.sy=e.clientY;
    const zieh=m=>{if(!weit&&Math.hypot(m.clientX-p.sx,m.clientY-p.sy)<6)return;if(!weit){weit=true;gehalten=p;p.a.setPointerCapture(e.pointerId)}
        p.vx=(m.clientX-sx-p.ox)*20;p.vy=(m.clientY-sy-p.oy)*20;p.ox=m.clientX-sx;p.oy=m.clientY-sy;
        for(const b of[...kugeln,...platten]){if(b===p||!b.ziel)continue;const dx=b.px-p.px,dy=b.py-p.py,d=Math.hypot(dx,dy)||1,o=D+G-d;if(o>0){b.vx+=dx/d*o*9;b.vy+=dy/d*o*9}}los()},
      ende=()=>{gehalten=null;p.vx=clamp(p.vx,-900,900);p.vy=clamp(p.vy,-900,900);removeEventListener('pointermove',zieh);removeEventListener('pointerup',ende);removeEventListener('pointercancel',ende);setTimeout(()=>weit=false,50);los()};
    addEventListener('pointermove',zieh);addEventListener('pointerup',ende);addEventListener('pointercancel',ende)});
  p.a.addEventListener('click',e=>{if(weit)e.preventDefault()},true);
}

/* ---------- Bedienung ---------- */
suche.addEventListener('input',()=>legen());
document.getElementById('filter').addEventListener('submit',e=>{e.preventDefault();suche.blur()});
document.querySelectorAll('[data-ordnung]').forEach(b=>b.onclick=()=>{ordnung=b.dataset.ordnung;document.querySelectorAll('[data-ordnung]').forEach(c=>c.setAttribute('aria-pressed',c===b));legen()});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const r=wabe.getBoundingClientRect();zeiger=e.clientY>r.top&&e.clientY<r.bottom?{x:e.clientX,y:e.clientY}:null;los()}});
document.documentElement.addEventListener('pointerleave',()=>{zeiger=null});
addEventListener('scroll',()=>{if(start>.2&&Math.abs(scrollY-scrollAlt)>4)fertig();los()},{passive:true});
addEventListener('pointerdown',()=>{if(start>.2)fertig()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)los()});
// Zurueck zur Startseite: Die Schwerkraft kehrt sich um
kopf.querySelector('a').addEventListener('click',e=>{if(ruhig.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();if(auf>=0)return;fertig();auf=0;document.body.classList.add('geht');los()});
addEventListener('pageshow',e=>{if(e.persisted){gehe?.p.li.classList.remove('gross');gehe=null;auf=-1;document.body.classList.remove('geht');legen(true);if(!ruhig.matches&&scrollY<innerHeight)regnen();los()}});
// Rueckkehr von einer Interview-Seite: gleiche Stelle, und das Portraet wird wieder zur Kugel
function zurueck(){
  let d=null;try{d=JSON.parse(sessionStorage.getItem('heim'));sessionStorage.removeItem('heim');sessionStorage.removeItem('kugel')}catch(e){}
  if(!d||ruhig.matches)return false;scrollTo(0,+sessionStorage.getItem('platz')||0);scrollAlt=scrollY;
  const p=kugeln.find(k=>k.g.slug===d.slug);if(p&&d.da){heim={p,t:0,x:d.x,y:d.y,d:d.d};p.li.classList.add('gross','sofort')}
  return true}
let alt=0;new ResizeObserver(()=>{const w=wabe.clientWidth;if(w&&w!==alt){const erst=!alt;alt=w;legen(true);if(erst&&zurueck())regnen();else if(erst&&!ruhig.matches&&scrollY<40)regnen();else if(erst)start=2}}).observe(wabe);
document.fonts.load('800 40px Archivo').then(()=>legen()).catch(()=>{});
}
