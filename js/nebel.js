// Zeichnet den Farbnebel aus hintergrund.js hinter die Unterseiten. Ohne WebGL bleibt der CSS-Verlauf stehen.
{
const c=document.getElementById('nebel'),g=c.getContext('webgl',{antialias:false,depth:false});
const ruhig=matchMedia('(prefers-reduced-motion:reduce)');
if(g){
  const teil=(typ,text)=>{const s=g.createShader(typ);g.shaderSource(s,text);g.compileShader(s);return s};
  const p=g.createProgram();
  g.attachShader(p,teil(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p,teil(g.FRAGMENT_SHADER,'precision highp float;'+BG));
  g.linkProgram(p);
  if(g.getProgramParameter(p,g.LINK_STATUS)){
    g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
    const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    const R=g.getUniformLocation(p,'R'),T=g.getUniformLocation(p,'T'),Wl=g.getUniformLocation(p,'W'),Bl=g.getUniformLocation(p,'B');
    // Der Nebel laeuft beim Seitenwechsel genau dort weiter, wo er war
    const von=+(sessionStorage.getItem('zeit')||40),uhr=()=>performance.now()/1000+von,B=new Float32Array(100);let welle=null;
    window.NEBEL={zeit:uhr,welle:(x,y)=>{welle=[x,c.clientHeight-y,performance.now()]},kugel:(x,y,r,h)=>{B[0]=x;B[1]=c.clientHeight-y;B[2]=r;B[3]=h}};
    let raf=0,letzte=0;
    const malen=t=>{raf=0;if(document.hidden)return;
      if(t-letzte>30||ruhig.matches){letzte=t;g.uniform1f(T,ruhig.matches?40:uhr());const wt=welle?(performance.now()-welle[2])/1000:9;g.uniform4f(Wl,welle?welle[0]:0,welle?welle[1]:0,wt*700,wt<1.6?(1-wt/1.6)**2*1.6:0);g.uniform4fv(Bl,B);g.drawArrays(g.TRIANGLES,0,3)}
      if(!ruhig.matches)start()};
    const start=()=>{if(!raf)raf=requestAnimationFrame(malen)};
    new ResizeObserver(()=>{const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;c.width=Math.round(w*.5);c.height=Math.round(h*.5);g.viewport(0,0,c.width,c.height);g.uniform2f(R,w,h);letzte=0;start()}).observe(c);
    addEventListener('pagehide',()=>{try{sessionStorage.setItem('zeit',uhr().toFixed(2))}catch(e){}});
    document.addEventListener('visibilitychange',start);ruhig.addEventListener('change',start);
  }
}
}
