// Baut die Kacheln aus gaeste.js, neueste Interviews zuerst
{
const liste=document.getElementById('kacheln');
const link=(href,text,label)=>{const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener';a.textContent=text;if(label)a.setAttribute('aria-label',label);return a};
[...GAESTE].sort((a,b)=>(b.datum||'').localeCompare(a.datum||'')).forEach(g=>{
  const li=document.createElement('li'),h=document.createElement('h2'),l=document.createElement('div');
  li.className='kachel';li.id=g.slug;l.className='links';
  if(g.foto){const i=new Image();i.loading='lazy';i.alt='';i.onerror=()=>{i.remove();li.classList.remove('foto')};i.src=g.foto;li.classList.add('foto');li.append(i)}
  h.append(link(interviewLink(g),g.name,'Interview mit '+g.name));
  if(g.youtube)l.append(link(g.youtube,'YouTube',g.name+' auf YouTube'));
  if(g.spotify)l.append(link(g.spotify,'Spotify',g.name+' auf Spotify'));
  li.append(h,l);liste.append(li)});
}
