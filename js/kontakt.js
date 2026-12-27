// Kontaktformular: verschickt ueber Web3Forms, ohne die Seite zu verlassen. Ohne JavaScript sendet das Formular normal ab.
{
const form=document.getElementById('formular'),meldung=document.getElementById('meldung'),danke=document.getElementById('danke'),knopf=form.querySelector('button'),wort=knopf.querySelector('span');
const ruhig=matchMedia('(prefers-reduced-motion:reduce)');
// Wenn sich das Formular oeffnet, laeuft eine Welle durch den Hintergrund
const auf=form.querySelector('.blatt').getAnimations()[0];
if(auf&&window.NEBEL)setTimeout(()=>{const r=form.getBoundingClientRect();NEBEL.welle(r.left+r.width/2,r.top+r.height/2)},Math.max(0,760-(auf.currentTime||0)));
form.addEventListener('submit',async e=>{
  e.preventDefault();if(knopf.disabled)return;
  meldung.textContent='';knopf.disabled=true;wort.textContent='Moment';
  const stopp=new AbortController,uhr=setTimeout(()=>stopp.abort(),15000);
  try{
    const antwort=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(form),signal:stopp.signal}),daten=await antwort.json();
    if(!antwort.ok||!daten.success)throw Error(daten.message);
    fertig();
  }catch(f){meldung.textContent='Das hat nicht geklappt. Dein Text ist noch da. Versuch es bitte gleich noch einmal.'}
  clearTimeout(uhr);knopf.disabled=false;wort.textContent='Senden';
});
// Das Formular faellt, die gelbe Platte bleibt, wandert in die Mitte und waechst zur Danke-Kugel
function fertig(){
  const kugel=danke.firstElementChild,k=knopf.getBoundingClientRect();
  danke.hidden=false;const r=kugel.getBoundingClientRect(),nah=r.top>=0&&r.bottom<=innerHeight?0:r.top+r.height/2-innerHeight/2;
  form.reset();danke.focus({preventScroll:true});
  if(ruhig.matches){form.classList.add('weg');scrollBy(0,nah);return}
  knopf.style.visibility='hidden';scrollBy({top:nah,behavior:'smooth'});
  kugel.animate([{transform:`translate(${k.left+k.width/2-r.left-r.width/2}px,${k.top+k.height/2-r.top-r.height/2}px) scale(${k.width/r.width})`},{transform:'none'}],{duration:750,easing:'cubic-bezier(.3,.1,.1,1)'});
  form.animate([{transform:'none',opacity:1},{transform:`translateY(${innerHeight}px)`,opacity:0}],{duration:620,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}).onfinish=()=>form.classList.add('weg');
  setTimeout(()=>{if(window.NEBEL){const m=kugel.getBoundingClientRect();NEBEL.welle(m.left+m.width/2,m.top+m.height/2)}},560);
}
}
