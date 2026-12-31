// Baut aus texte/*.json und gaeste.js die fertigen Interview-Seiten in interview/, die Gaesteliste in index.html und interviews.html,
// die Fehlerseite 404.html und sitemap.xml. Aufruf: node bauen.js (version.sh macht das automatisch)
// Der ganze Text steht fest im HTML, damit Google und KI-Suchen ihn ohne JavaScript lesen koennen.
const fs=require('fs'),path=require('path');process.chdir(__dirname);
const {GAESTE,interviewLink}=new Function(fs.readFileSync('gaeste.js','utf8')+';return{GAESTE,interviewLink}')();
const URL_='https://deutschrap-plus.de/';
const e=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const sek=z=>z.split(':').reduce((a,b)=>a*60+ +b,0);
const tag=d=>new Date(d+'T12:00:00Z').toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const iso=s=>`PT${Math.floor(s/3600)}H${Math.floor(s%3600/60)}M${s%60}S`;
const texte=Object.fromEntries(fs.readdirSync('texte').filter(f=>f.endsWith('.json')).map(f=>[f.slice(0,-5),JSON.parse(fs.readFileSync('texte/'+f,'utf8'))]));
const start=fs.readFileSync('index.html','utf8'),kanaele=start.match(/<nav[^>]*id="nav"[^>]*>([\s\S]*?)<\/nav>/)[1].trim();
const symbol=name=>kanaele.match(new RegExp(`(<svg(?:(?!<svg)[\\s\\S])*?</svg>)<span>${name}`))[1];
// Dieselben welligen Rillen wie in der Uebersicht
function rillen(seed,von,anzahl,welle=3.2){let d='';for(let k=0;k<anzahl;k++){const r=von+(48-von)*k/(anzahl-1),a=(1-k/anzahl)*welle;
  for(let i=0;i<=72;i++){const w=i/72*6.2832,q=r+a*(Math.sin(w*2+seed)+.6*Math.sin(w*3+seed*2.3+k*.25));d+=(i?'L':'M')+(50+q*Math.cos(w)).toFixed(1)+' '+(50+q*Math.sin(w)).toFixed(1)}d+='Z'}
  return `<svg class="rillen" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}"/></svg>`}
// Kurze Woerter mit Bindestrich in Ueberschriften nicht trennen
const titel=t=>e(t).replace(/[^\s]{1,12}-[^\s]{1,9}(?=\s|$)/g,'<span>$&</span>');
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500Z"/></svg>';
// Breite des Namens in der Titelschrift (gemessen, in em), damit er in jeder Groesse ins Bild passt.
// Kurze Namen stehen in einer Zeile, lange in zwei moeglichst gleich breiten.
const BREITEN=[['MWmw',1.2],['&',1.1],['AGHKNOQUXÄÖÜ',1],['BCDEPRSVZÇ',.9],['sz1',.7],['frt',.5],['I-.',.4],['ijl ',.3]];
const breite=s=>[...s].reduce((n,z)=>n+(BREITEN.find(([b])=>b.includes(z))?.[1]??.8),0);
const namensmass=name=>{const w=name.split(' ');const zeilen=name.length<10||w.length<2?[breite(name)]:w.slice(1).map((_,i)=>Math.max(breite(w.slice(0,i+1).join(' ')),breite(w.slice(i+1).join(' '))));return Math.max(4.8,Math.min(...zeilen)*1.31).toFixed(1)};
// Bildmasse aus WebP oder JPG lesen, damit beim Laden nichts springt
const bildmass=f=>{const b=fs.readFileSync(f);if(b.toString('latin1',8,16)==='WEBPVP8 ')return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];let i=2;while(i<b.length){const m=b[i+1],l=b.readUInt16BE(i+2);if(m>=0xc0&&m<=0xc3)return[b.readUInt16BE(i+7),b.readUInt16BE(i+5)];i+=2+l}return[1,1]};

/* Weitere Interviews: lockerer Haufen wie auf der Startseite, die gelbe Kugel in der Mitte. Masse in Prozent der Breite. */
function haufen(radien,flach,abstand,breit){let best=null;for(let s=0;s<60;s++){const h=versuch(radien,flach,abstand,s);
    // Gut ist: niedrig, links und rechts gleich schwer, gewuenschte Breite ausgefuellt
    const m=h.orte.reduce((a,o)=>a+o.d*o.d,0),x=h.orte.reduce((a,o)=>a+(o.x+o.d/2)*o.d*o.d,0)/m,y=h.orte.reduce((a,o)=>a+o.y+o.d/h.hoch*50,0)/h.orte.length,w=Math.max(...h.orte.map(o=>o.x+o.d))-Math.min(...h.orte.map(o=>o.x));
    h.wert=h.hoch+Math.abs(x-50)*3+Math.abs(y-50)*.6+Math.max(0,breit-w)*2+h.fehler*20;if(!best||h.wert<best.wert)best=h}return best}
function versuch(radien,flach,abstand,saat){
  const z=i=>{const s=Math.sin(i*91.7+4.1+saat*17.3)*43758.5453;return s-Math.floor(s)};
  const o=radien.map((r,i)=>({r,x:i?50+Math.cos(i*2.4+saat)*(20+z(i)*25):50,y:i?Math.sin(i*2.4+saat)*(20+z(i+30)*20)/flach:0}));
  for(let n=0;n<1500;n++){const zug=.012*(1-n/1500);
    for(const p of o.slice(1)){p.x+=(50-p.x)*zug/flach;p.y-=p.y*zug*flach*2}
    for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++){const a=o[i],b=o[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,u=a.r+b.r+abstand-d;if(u>0){const k=i?.5:0;a.x-=dx/d*u*k;a.y-=dy/d*u*k;b.x+=dx/d*u*(1-k);b.y+=dy/d*u*(1-k)}}
    for(const p of o){p.x=Math.max(p.r+1,Math.min(99-p.r,p.x))}}
  const oben=Math.min(...o.map(p=>p.y-p.r)),hoch=Math.max(...o.map(p=>p.y+p.r))-oben,f=x=>+x.toFixed(2);
  let fehler=0;for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++)fehler+=Math.max(0,o[i].r+o[j].r+abstand*.8-Math.hypot(o[i].x-o[j].x,o[i].y-o[j].y));
  return {fehler,hoch:f(hoch),orte:o.map(p=>({x:f(p.x-p.r),y:f((p.y-p.r-oben)/hoch*100),d:f(2*p.r)}))};
}
const HANDY=haufen([17,18,13.5,15.5,12.5,17,13,15,12.5,16.5,13.5,14.5],1,1.8,98),BREIT=haufen([6.4,7.6,5,6.6,5.2,7.2,5.4,6.2,4.8,7,5.6,6.4],3,.8,94);
// Jede Seite zeigt 4 sehr bekannte Gaeste und 7 aus der ganzen Liste, sodass jeder Gast mehrfach verlinkt ist
function nachbarn(slug){const mit=GAESTE.filter(g=>g.foto&&g.slug!==slug),k=Math.max(0,GAESTE.findIndex(g=>g.slug===slug)),aus=[];
  const dazu=g=>{if(!aus.includes(g))aus.push(g)};for(let i=0;i<8&&aus.length<4;i++)dazu(mit[(k+i*3)%8]);for(let i=0;i<mit.length&&aus.length<11;i++)dazu(mit[(k+1+i)%mit.length]);
  return aus.sort((a,b)=>(a.name.length*7+a.slug.charCodeAt(1))%11-(b.name.length*7+b.slug.charCodeAt(1))%11)}

// Eine Kugel im Haufen. pfad fuehrt von der jeweiligen Seite zum Hauptordner
const stil=i=>[HANDY,BREIT].map((l,k)=>{const o=l.orte[i],p='hb'[k];return `--${p}x:${o.x};--${p}y:${o.y};--${p}d:${o.d}`}).join(';')+`;--i:${i}`;
const kugel=(v,i,pfad)=>{const eigen=texte[v.slug];
  return `<li style="${stil(i)}"><a href="${eigen?(pfad==='../'?'':pfad+'interview/')+eigen.datei+'.html':e(interviewLink(v))}"${eigen?'':' target="_blank" rel="noopener"'} aria-label="${e(v.label||'Interview mit '+v.name)}"><img src="${pfad+v.foto}" alt="" width="512" height="512" loading="lazy" decoding="sync"><span style="--n:${Math.max(7,v.name.length)}">${e(v.name)}</span></a></li>`};
const haufenListe=(gaeste,pfad)=>`<ul style="--hh:${HANDY.hoch};--bh:${BREIT.hoch}">
${[`<li style="${stil(0)}"><a class="alle" href="${pfad}interviews.html">${rillen(1.4,27,8)}<span>Alle<br>Interviews</span></a></li>`,...gaeste.map((g,i)=>kugel(g,i+1,pfad))].join('\n')}
</ul>`;
// Angaben zur Marke fuer Suchmaschinen, auf allen Seiten gleich
const org={'@type':'Organization','@id':URL_+'#organisation',name:'Deutschrap Plus',url:URL_,logo:{'@type':'ImageObject',url:URL_+'android-chrome-512x512.png',width:512,height:512},sameAs:[...kanaele.matchAll(/href="([^"]+)"/g)].map(m=>m[1])};
const podcast={'@type':'PodcastSeries','@id':URL_+'#podcast',name:'Deutschrap Plus',url:org.sameAs.find(u=>u.includes('spotify')),inLanguage:'de',publisher:{'@id':org['@id']}};
const ld=graph=>`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script>`;

for(const [slug,t] of Object.entries(texte)){
  const g=GAESTE.find(g=>g.slug===slug);if(!g)throw Error('Nicht in gaeste.js: '+slug);
  const yt=g.youtube&&g.youtube.match(/v=([\w-]{11})/)[1],sp=t.spotify||g.spotify,spId=sp&&sp.match(/episode\/(\w+)/)[1],foto=g.foto&&(fs.existsSync(g.foto.replace('bilder/','bilder/gross/'))?g.foto.replace('bilder/','bilder/gross/'):g.foto);
  const muster=t.status!=='live',seite=URL_+'interview/'+t.datei+'.html',ab=t.start?sek(t.start):0,min=Math.round((t.dauer-ab)/60);
  for(const k of t.themen)if(!t.kapitel.some(([z])=>z===k.zeit))throw Error(`${t.datei}: Zu „${k.frage}“ gibt es kein Kapitel bei ${k.zeit}`);
  // Sprungmarke: Ohne JavaScript oeffnet sie YouTube oder Spotify an der richtigen Stelle
  const sprung=z=>yt?`${g.youtube}&amp;t=${sek(z)}s`:`${sp}?t=${sek(z)}`;
  const zeit=z=>`<a class="zeit" target="_blank" rel="noopener" data-t="${sek(z)}" href="${sprung(z)}"`;
  const kap=t.kapitel.map(([z,n],i)=>({'@type':'Clip',name:n,startOffset:sek(z),endOffset:t.kapitel[i+1]?sek(t.kapitel[i+1][0]):t.dauer,url:`${seite}?t=${sek(z)}`}));
  const gemeinsam={'@id':seite+'#interview',name:t.titel,description:t.beschreibung,inLanguage:'de',about:{'@type':t.typ||'Person',name:g.name},publisher:{'@id':org['@id']}};
  const daten=ld([org,
    {'@type':'BreadcrumbList',itemListElement:[['Deutschrap Plus',URL_],['Alle Interviews',URL_+'interviews.html'],[g.name,seite]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))},
    yt?{'@type':'VideoObject',...gemeinsam,thumbnailUrl:[URL_+t.vorschaubild],uploadDate:g.datum+'T12:00:00+01:00',duration:iso(t.dauer),embedUrl:'https://www.youtube-nocookie.com/embed/'+yt,hasPart:kap}
      :{'@type':'PodcastEpisode',...gemeinsam,image:URL_+t.vorschaubild,datePublished:g.datum,timeRequired:iso(t.dauer),url:sp,partOfSeries:podcast}]);
  const knopf=(klasse,href,name,text)=>`<a class="knopf ${klasse}" target="_blank" rel="noopener" href="${e(href)}">${symbol(name)}<span>${text}</span></a>`;
  const knoepfe=[yt&&knopf('gelb',g.youtube,'YouTube','Auf YouTube ansehen'),sp&&knopf(yt?'':'gelb',sp+(ab?'?t='+ab:''),'Podcast','Auf Spotify anhören')].filter(Boolean).join('\n');
  const bild=(f,alt)=>{const [w,h]=bildmass(f);return `<img src="../${f}" alt="${e(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">`};
  fs.writeFileSync(`interview/${t.datei}.html`,`<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>${e(t.titel)} | Deutschrap Plus</title>
<meta name="description" content="${e(t.beschreibung)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#03040f">
${muster?'<meta name="robots" content="noindex">':'<meta name="robots" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1">'}
<link rel="canonical" href="${seite}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Deutschrap Plus">
<meta property="og:locale" content="de_DE">
<meta property="og:title" content="${e(t.titel)}">
<meta property="og:description" content="${e(t.beschreibung)}">
<meta property="og:url" content="${seite}">
<meta property="og:image" content="${URL_+t.vorschaubild}">
<meta property="og:image:width" content="${bildmass(t.vorschaubild)[0]}">
<meta property="og:image:height" content="${bildmass(t.vorschaubild)[1]}">
<meta property="og:image:alt" content="${e(t.titel)}">
<meta name="twitter:card" content="${yt?'summary_large_image':'summary'}">
<link rel="icon" href="../favicon.ico?v=2" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="../favicon-32x32.png?v=2">
<link rel="icon" type="image/png" sizes="16x16" href="../favicon-16x16.png?v=2">
<link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png?v=2">
<link rel="manifest" href="../site.webmanifest?v=2">
<link rel="preload" href="../schrift/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../css/schrift.css">
<link rel="stylesheet" href="../css/seiten.css">
<link rel="stylesheet" href="../css/interview.css">
${daten}
</head>
<body class="interview" data-gast="${slug}">
<canvas id="nebel" aria-hidden="true"></canvas>
<header><a href="../" aria-label="Deutschrap Plus, zur Startseite"><img src="../bilder/logo.svg" alt="" width="564" height="119"></a><a class="zurueck" href="../interviews.html"><i aria-hidden="true"></i>Alle Interviews</a></header>
<main>
<article>
<section class="buehne">
<div class="vorn">
<h1><span style="--n:${namensmass(g.name)}">${e(g.name)}</span> <small>${e(t.unterzeile||'im Interview')}</small></h1>
<p class="wann"><time datetime="${g.datum}">${tag(g.datum)}</time><span>${min} Minuten</span></p>
<p class="kurz">${e(t.kurz)}</p>
<div class="knoepfe">
${knoepfe}
</div>
</div>
<div class="platte">${rillen(slug.length*1.3,30,13,2.200)}${foto?`<img src="../${foto}" alt="${e(g.name)}" width="640" height="640" fetchpriority="high">`:`<b>${e(g.name)}</b>`}</div>
</section>
<section id="player" class="${yt?'video':'ton'}" data-${yt?'yt="'+yt:'sp="'+spId}" data-ab="${ab}" aria-label="${yt?'Video':'Podcast-Folge'}">
<button type="button"><img src="../${t.vorschaubild}" alt="" width="${bildmass(t.vorschaubild)[0]}" height="${bildmass(t.vorschaubild)[1]}">${yt?'':`<span class="folge"><b>${e(t.titel)}</b><span>Deutschrap Plus Podcast</span></span>`}<span class="los">${PLAY}</span><span class="weg">${yt?'Video':'Folge'} hier abspielen</span></button>
<p>Beim Abspielen werden Daten an ${yt?'YouTube':'Spotify'} übertragen.</p>
</section>
<div class="inhalt">
<aside>
<details open>
<summary>Alle Kapitel</summary>
<ol>
${t.kapitel.map(([z,n])=>`<li>${zeit(z)}><span>${z}</span>${e(n)}</a></li>`).join('\n')}
</ol>
</details>
</aside>
<div class="themen">
${t.themen.map((k,i)=>`<section>
<h2>${titel(k.frage)}</h2>
<p>${e(k.text)}</p>
${zeit(k.zeit)}>${PLAY}<span>${e(k.teaser)}</span><b>${k.zeit}</b></a>${k.bild?`\n<figure>${bild(k.bild,k.alt)}</figure>`:''}
</section>${t.zitat&&t.zitat.nach===i+1?`\n<blockquote><p><span>„${e(t.zitat.text)}“</span></p><cite>${e(t.zitat.von||g.name)}</cite></blockquote>`:''}`).join('\n')}
<section class="ueber">
<h2>${e(t.ueberTitel||'Über '+g.name)}</h2>
<p>${e(t.ueber)}</p>
<h3>Themen im Interview</h3>
<ul>
${t.punkte.map(p=>`<li>${e(p)}</li>`).join('\n')}
</ul>
</section>
</div>
</div>
</article>
<section class="weiter">
<h2>Weitere Interviews</h2>
${haufenListe(nachbarn(slug),'../')}
</section>
<nav class="kanaele" aria-label="Kanäle"><h2>Deutschrap Plus folgen</h2><div>${kanaele}</div></nav>
</main>
<footer><a href="../kontakt.html">Kontakt</a><a href="../impressum.html">Impressum</a><a href="../datenschutz.html">Datenschutz</a><a href="../bildnachweise.html">Bildnachweise</a></footer>
<div class="leiste" inert>${foto?`<img src="../${g.foto}" alt="" width="512" height="512" loading="lazy">`:''}<span>${e(g.name)}</span>${yt?knopf('gelb',g.youtube,'YouTube','Ansehen'):knopf('gelb',sp,'Podcast','Anhören')}</div>
<script src="../js/hintergrund.js"></script>
<script src="../js/nebel.js"></script>
<script src="../js/interview.js"></script>
</body>
</html>
`);
  console.log('interview/'+t.datei+'.html'+(muster?'  (Muster, fuer Google gesperrt)':''));
}

/* ---------- Gaesteliste fest im Code von Startseite und Uebersicht ---------- */
// Mit JavaScript ersetzen start.js und interviews.js sie durch die Kugeln, ohne JavaScript bleibt sie stehen
const live=GAESTE.filter(g=>texte[g.slug]?.status==='live'),adresse=g=>URL_+'interview/'+texte[g.slug].datei+'.html';
const einsetzen=(datei,teile)=>{let s=fs.readFileSync(datei,'utf8');for(const [marke,inhalt] of Object.entries(teile)){const m=new RegExp(`(<!-- ${marke} -->)[\\s\\S]*?(<!-- /${marke} -->)`);if(!m.test(s))throw Error(`${datei}: Marke ${marke} fehlt`);s=s.replace(m,(_,a,b)=>a+'\n'+inhalt+'\n'+b)}fs.writeFileSync(datei,s)};
const eintrag=(g,text)=>`<li><a href="${e(interviewLink(g))}"><img src="${g.foto}" alt="" width="512" height="512" loading="lazy">${text}</a></li>`;
einsetzen('index.html',{
  daten:ld([org,{'@type':'WebSite','@id':URL_+'#website',name:'Deutschrap Plus',alternateName:'deutschrap-plus.de',url:URL_,inLanguage:'de',publisher:{'@id':org['@id']}},podcast]),
  gaeste:`<ul class="ohnejs">\n<li><a class="alle" href="interviews.html">Alle Interviews</a></li>\n${GAESTE.slice(0,24).map(g=>eintrag(g,`<span>${e(g.label||'Interview mit '+g.name)}</span>`)).join('\n')}\n</ul>`});
einsetzen('interviews.html',{
  daten:ld([org,{'@type':'CollectionPage','@id':URL_+'interviews.html',url:URL_+'interviews.html',name:'Alle Interviews',inLanguage:'de',publisher:{'@id':org['@id']},
    mainEntity:{'@type':'ItemList',itemListElement:live.map((g,i)=>({'@type':'ListItem',position:i+1,name:texte[g.slug].titel,url:adresse(g)}))}},
    {'@type':'BreadcrumbList',itemListElement:[['Deutschrap Plus',URL_],['Alle Interviews',URL_+'interviews.html']].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}]),
  gaeste:`<ul class="ohnejs">\n${GAESTE.map(g=>eintrag(g,`<span>${e(texte[g.slug]?.titel||g.label||'Interview mit '+g.name)}</span><time datetime="${g.datum}">${tag(g.datum)}</time>`)).join('\n')}\n</ul>`});

/* ---------- Fehlerseite ---------- */
// GitHub zeigt sie unter jeder falschen Adresse, deshalb beginnen hier alle Pfade mit /
fs.writeFileSync('404.html',`<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Seite nicht gefunden | Deutschrap Plus</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#03040f">
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=2">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2">
<link rel="manifest" href="/site.webmanifest?v=2">
<link rel="preload" href="/schrift/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/schrift.css">
<link rel="stylesheet" href="/css/seiten.css">
<link rel="stylesheet" href="/css/interview.css">
</head>
<body class="fehlt">
<canvas id="nebel" aria-hidden="true"></canvas>
<header><a href="/" aria-label="Deutschrap Plus, zur Startseite"><img src="/bilder/logo.svg" alt="" width="564" height="119"></a></header>
<main>
<h1>Diese Seite gibt es nicht</h1>
<p>Vielleicht findest du hier, was du suchst.</p>
<nav class="weiter" aria-label="Interviews">
${haufenListe(nachbarn(''),'/')}
</nav>
</main>
<footer><a href="/kontakt.html">Kontakt</a><a href="/impressum.html">Impressum</a><a href="/datenschutz.html">Datenschutz</a><a href="/bildnachweise.html">Bildnachweise</a></footer>
<script src="/js/hintergrund.js"></script>
<script src="/js/nebel.js"></script>
</body>
</html>
`);

/* ---------- Sitemap ---------- */
// Datum = letzte Aenderung am Inhalt laut Git, noch nicht gespeicherte Aenderungen zaehlen als heute
const git=(...a)=>require('child_process').execFileSync('git',a,{encoding:'utf8'}),stand={};let tagX='';
for(const z of git('log','--format=@%cs','--name-only','--','texte','gaeste.js').split('\n')){if(z[0]==='@')tagX=z.slice(1);else if(z)stand[z]??=tagX}
for(const z of git('status','--porcelain','--','texte','gaeste.js').split('\n'))if(z)stand[z.slice(3)]=new Date().toLocaleDateString('sv-SE');
const neuste=Object.values(stand).sort().pop();
const seiten=[[URL_,neuste],[URL_+'interviews.html',neuste],...live.map(g=>[adresse(g),stand[`texte/${g.slug}.json`]]),[URL_+'kontakt.html']];
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${seiten.map(([u,d])=>`<url><loc>${u}</loc>${d?`<lastmod>${d}</lastmod>`:''}</url>`).join('\n')}
</urlset>
`);
console.log(`sitemap.xml mit ${seiten.length} Seiten, 404.html, Gaesteliste in index.html und interviews.html`);
