// Farbnebel im Hintergrund, gemeinsam genutzt von Startseite und Interview-Uebersicht
const LIB=`
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
#define smoothstep ss
vec3 film(float t){vec3 c=.5+.5*cos(6.2832*(t+vec3(.0,.28,.55)));return mix(vec3(.62,.80,1.),c,.62);}
vec3 env(vec3 d){float y=d.y+.10*sin(d.x*3.);
 vec3 c=mix(vec3(.01,.03,.20),vec3(.08,.22,.95),smoothstep(-.95,-.04,y));
 c=mix(c,vec3(.72,.96,1.),smoothstep(-.03,.05,y));
 c=mix(c,vec3(.70,.62,1.),smoothstep(.06,.42,y));
 c=mix(c,vec3(.16,.26,.85),smoothstep(.45,.80,y));
 c+=vec3(1.)*smoothstep(.62,.70,y)*smoothstep(.92,.84,y)*smoothstep(.75,.6,abs(d.x+.15));
 return c;}`;
const VQ='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const BG=LIB+`varying vec2 v;uniform vec2 R;uniform float T;uniform vec4 W;uniform vec3 M;
void main(){float s=min(R.x,R.y)*.8+max(R.x,R.y)*.2;vec2 p=v*R/s;
 vec2 e=v*R-W.xy;float d=length(e);float ring=exp(-pow((d-W.z)/70.,2.))*W.w;p-=e/(d+1.)*ring*.10;
 vec2 q=p*.85+vec2(T*.018,-T*.012);
 vec2 w=vec2(n(q*1.3+T*.05),n(q*1.2+7.3-T*.04));
 float f=n(q*.9+w*1.7),g=n(q*1.7-w*1.5+11.);
 float a=f*.75+g*.25;
 // fliessende, weich geschichtete Baender
 float b=a*4.6+T*.03;float k=fract(b),id=floor(b);
 float fold=pow(k,1.8)*smoothstep(1.,.93,k);
 float y=v.y;
 float glow=smoothstep(.98,.50,y)*smoothstep(-.35,.35,y);
 vec3 c=mix(vec3(.012,.03,.16),vec3(.03,.10,.52),glow);
 float hue=n(q*1.25+20.+id*3.1);
 vec3 t=mix(vec3(.05,.30,1.),vec3(.25,.80,1.),smoothstep(.25,.55,hue));
 t=mix(t,vec3(.72,.55,1.),smoothstep(.58,.74,hue));t=mix(t,vec3(.45,1.,.82),smoothstep(.80,.92,hue));
 c+=t*fold*(.08+.78*glow);
 c+=vec3(.45,.75,.85)*pow(max(0.,k-.2)/.8,7.)*smoothstep(1.,.94,k)*.55*glow;
 c+=vec3(.55,.75,1.)*pow(max(0.,1.-abs(k-.93)*16.),2.)*.20*glow;
 vec2 m=(v-M.xy)*R/s;c+=vec3(.12,.24,.60)*exp(-dot(m,m)*7.)*M.z;
 c+=vec3(.45,.65,1.)*ring*.35;
 gl_FragColor=vec4(c,1.);}`;
