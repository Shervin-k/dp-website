// Einzelne Interview-Seite: Portraet faellt ins Bild, Player laedt erst nach Klick, Zeitmarken springen im Player.
{
const ruhig=matchMedia('(prefers-reduced-motion:reduce)'),player=document.getElementById('player'),platte=document.querySelector('.platte'),leiste=document.querySelector('.leiste');
const portraet=platte.querySelector('img,b'),lesen=k=>{try{const w=JSON.parse(sessionStorage.getItem(k));sessionStorage.removeItem(k);return w}catch(e){return null}};
if(document.querySelector('meta[name=robots][content=noindex]'))try{sessionStorage.setItem('vorschau','1')}catch(e){}
const welle=()=>{if(window.NEBEL){const r=platte.getBoundingClientRect();NEBEL.welle(r.left+r.width/2,r.top+r.height/2)}};
const kugel=lesen('kugel');
if(!ruhig.matches&&scrollY<40){
  const aus='cubic-bezier(.2,.8,.2,1)';
  if(kugel){
    /* Aus der Uebersicht: Die angeklickte Kugel wandert an ihren Platz, dann waechst die Schallplatte um sie herum */
    const r=portraet.getBoundingClientRect();
    portraet.animate([{transform:`translate(${kugel.x-r.left-r.width/2}px,${kugel.y-r.top-r.height/2}px) scale(${kugel.d/r.width})`},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,.1,.1,1)'});
    platte.querySelector('.rillen').animate([{scale:.55,opacity:0},{scale:1,opacity:1}],{duration:650,delay:380,easing:'cubic-bezier(.2,1.4,.4,1)',fill:'backwards'});
    document.querySelectorAll('.interview header,.vorn,#player,.inhalt').forEach((x,i)=>x.animate([{opacity:0,translate:'0 34px'},{opacity:1,translate:'0 0'}],{duration:520,delay:200+i*70,easing:aus,fill:'backwards'}));
    setTimeout(welle,480);
  }else{
    /* Direkt geoeffnet: Das Portraet faellt mit derselben Schwerkraft wie auf der Startseite ins Bild */
    const h=platte.getBoundingClientRect(),weg=-(h.bottom+40),bilder=[];
    for(let i=0;i<=40;i++){const t=i/40*1.25;bilder.push({transform:`translateY(${t<.55?weg*(1-(t/.55)**2):-Math.abs(Math.sin((t-.55)*9))*26*Math.exp(-(t-.55)*5)}px)`})}
    platte.animate(bilder,{duration:1250,delay:120,fill:'backwards'});setTimeout(welle,670);
  }
}
/* Zurueck zur Uebersicht: Das Portraet wird wieder zur Kugel */
document.querySelectorAll('a[href="../interviews.html"]').forEach(a=>a.addEventListener('click',e=>{
  if(ruhig.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();
  const r=portraet.getBoundingClientRect(),da=r.bottom>0&&r.top<innerHeight;document.body.classList.add('geht');
  setTimeout(()=>{try{sessionStorage.setItem('heim',JSON.stringify({slug:document.body.dataset.gast,da,x:r.left+r.width/2,y:r.top+r.height/2,d:r.width}));if(window.NEBEL)sessionStorage.setItem('zeit',NEBEL.zeit().toFixed(2))}catch(e){}location.href=a.href},260)}));
addEventListener('pageshow',e=>{if(e.persisted)document.body.classList.remove('geht')});
/* Weitere Interviews fallen herein, sobald man dort ankommt */
if(!ruhig.matches){const ul=document.querySelector('.weiter ul'),a=[...ul.querySelectorAll('a')];
  if(ul.getBoundingClientRect().top>innerHeight){a.forEach(x=>x.style.opacity=0);
    new IntersectionObserver((l,o)=>{if(!l[0].isIntersecting)return;o.disconnect();
      a.map(x=>[x,x.getBoundingClientRect().top]).sort((p,q)=>q[1]-p[1]).forEach(([x],i)=>{x.style.opacity='';x.animate([{transform:'translateY(-260px)',opacity:0,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'none',opacity:1,offset:.6,easing:'ease-out'},{transform:'translateY(-12px)',offset:.78,easing:'ease-in'},{transform:'none'}],{duration:760,delay:i*55,fill:'backwards'})})},{rootMargin:'0px 0px -12% 0px'}).observe(ul)}}
/* Player */
const rahmen=src=>{
  const f=document.createElement('iframe');f.src=src;
  f.title=player.getAttribute('aria-label');f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
  player.firstElementChild.replaceWith(f);player.classList.add('an');
};
let spotify=null; // Steuerung des Spotify-Players, wird erst nach dem ersten Klick geladen
const spielen=t=>{
  const {yt,sp}=player.dataset;
  if(yt)return rahmen(`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&start=${t}`);
  if(spotify){spotify.seek(t);spotify.resume();return}
  if(player.classList.contains('an'))return;
  player.classList.add('an');
  let da=false;const einfach=()=>da||(da=true,rahmen(`https://open.spotify.com/embed/episode/${sp}?t=${t}`)),s=document.createElement('script');
  window.onSpotifyIframeApiReady=api=>{if(da)return;da=true;const d=document.createElement('div');player.firstElementChild.replaceWith(d);
    api.createController(d,{uri:'spotify:episode:'+sp,height:232,width:'100%',startAt:t},c=>{let los=false;c.addListener('playback_update',e=>{if(e.data.duration&&!los){los=true;spotify=c;c.play()}})})};
  s.src='https://open.spotify.com/embed/iframe-api/v1';s.onerror=einfach;setTimeout(einfach,4000); // Antwortet Spotify nicht, kommt der einfache Player
  document.head.append(s);
};
const ab=Math.max(0,parseInt(new URLSearchParams(location.search).get('t'))||+player.dataset.ab);
player.querySelector('button').onclick=()=>spielen(ab);
if(location.search.includes('t='))player.scrollIntoView({block:'center'});
document.querySelectorAll('[data-t]').forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();spielen(+a.dataset.t);
  document.querySelectorAll('.zeit.an').forEach(b=>b.classList.remove('an'));document.querySelectorAll(`[data-t="${a.dataset.t}"]`).forEach(b=>b.classList.add('an'));
  player.scrollIntoView({block:'center',behavior:ruhig.matches?'auto':'smooth'})}));
/* Hinter dem Text wird der Hintergrund ruhiger, damit alles gut lesbar bleibt */
const nebel=document.getElementById('nebel'),dimmen=()=>{nebel.style.opacity=(1-.55*Math.min(1,scrollY/innerHeight)).toFixed(2)};
addEventListener('scroll',dimmen,{passive:true});dimmen();
/* Am Handy: Kapitel eingeklappt, unten eine kleine Leiste, solange weder Knoepfe noch Player zu sehen sind */
if(matchMedia('(max-width:900px)').matches)document.querySelector('aside details').open=false;
const da=new Set,seher=new IntersectionObserver(l=>{l.forEach(x=>x.isIntersecting?da.add(x.target):da.delete(x.target));const zu=da.size>0;leiste.classList.toggle('da',!zu);leiste.inert=zu});
for(const x of[document.querySelector('.knoepfe'),player,document.querySelector('.weiter'),document.querySelector('.kanaele')])seher.observe(x);
}
