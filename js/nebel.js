// Zeichnet den Farbnebel aus hintergrund.js hinter die Unterseiten. Ohne WebGL bleibt der CSS-Verlauf stehen.
{
const c=document.getElementById('nebel'),g=c.getContext('webgl',{antialias:false,depth:false});
const ruhig=matchMedia('(prefers-reduced-motion:reduce)');
if(g){
  const teil=(typ,text)=>{const s=g.createShader(typ);g.shaderSource(s,text);g.compileShader(s);return s};
  const p=g.createProgram();
  g.attachShader(p,teil(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p,teil(g.FRAGMENT_SHADER,'precision highp float;uniform vec2 G;\n#define FENSTER G\n'+BG));
  g.linkProgram(p);
  if(g.getProgramParameter(p,g.LINK_STATUS)){
    g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
    const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    const R=g.getUniformLocation(p,'R'),G=g.getUniformLocation(p,'G'),T=g.getUniformLocation(p,'T'),Wl=g.getUniformLocation(p,'W'),Bl=g.getUniformLocation(p,'B');
    // Der Nebel laeuft beim Seitenwechsel genau dort weiter, wo er war
    const von=+(sessionStorage.getItem('zeit')||40),jetzt=()=>performance.now(),
      // Auf Handys gehoert der Hintergrund zur Seite und scrollt mit (siehe seiten.css). Beim Scrollen steht er still, damit das Rollen fluessig bleibt
      mit=getComputedStyle(c).position==='absolute',pause=mit&&!document.querySelector('.breit'),uhr=()=>((halt||jetzt())-aus)/1000+von,oben=()=>mit?scrollY:0,B=new Float32Array(100);let welle=null,halt=0,aus=0,ende=0,hoch=0,breit=0;
    window.NEBEL={zeit:uhr,welle:(x,y)=>{welle=[x,hoch-y-oben(),performance.now()]},kugel:(x,y,r,h)=>{B[0]=x;B[1]=hoch-y-oben();B[2]=r;B[3]=h}};
    let raf=0,letzte=0;
    const malen=t=>{raf=0;if(document.hidden||halt)return;
      if(t-letzte>30||ruhig.matches){letzte=t;bild()}
      if(!ruhig.matches)start()};
    const bild=()=>{g.uniform1f(T,ruhig.matches?40:uhr());const wt=welle?(performance.now()-welle[2])/1000:9;g.uniform4f(Wl,welle?welle[0]:0,welle?welle[1]:0,wt*700,wt<1.6?(1-wt/1.6)**2*1.6:0);g.uniform4fv(Bl,B);g.drawArrays(g.TRIANGLES,0,3)};
    if(pause)addEventListener('scroll',()=>{if(!halt)halt=jetzt();clearTimeout(ende);ende=setTimeout(()=>{aus+=jetzt()-halt;halt=0;start()},180)},{passive:true});
    const start=()=>{if(!raf)raf=requestAnimationFrame(malen)};
    new ResizeObserver(()=>{const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;if(w!==breit||!mit){breit=w;hoch=mit?innerHeight:h}const f=mit?.36:.5;c.width=Math.round(w*f);c.height=Math.round(h*f);g.viewport(0,0,c.width,c.height);g.uniform2f(R,w,h);g.uniform2f(G,w,hoch);bild();start()}).observe(c);
    addEventListener('pagehide',()=>{try{sessionStorage.setItem('zeit',uhr().toFixed(2))}catch(e){}});
    document.addEventListener('visibilitychange',start);ruhig.addEventListener('change',start);
  }
}
}
