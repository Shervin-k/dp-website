// Hoehenlinien-Nebel in Galactic Blue, gemeinsam genutzt von Startseite und Unterseiten.
// B = Kugeln (x, y von unten, Radius, Tempo): Jede Kugel ist ein Berg auf der Karte, Bewegung faerbt die Linien um.
const LIB=`
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
#define smoothstep ss
`;
const VQ='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
// FENSTER = sichtbare Groesse. Ist die Flaeche hoeher als das Fenster (Handy), bleibt das Muster gleich gross und laeuft nach unten weiter.
const BG=LIB+`
#ifndef FENSTER
#define FENSTER R
#endif
varying vec2 v;uniform vec2 R;uniform float T;uniform vec4 W;uniform vec4 B[25];
void main(){vec2 F=FENSTER,o=v*R;o.y+=F.y-R.y;float vy=o.y/F.y,s=min(F.x,F.y)*.75+max(F.x,F.y)*.25;
 vec2 e=o-W.xy;float d=length(e);float ring=exp(-pow((d-W.z)/110.,2.))*W.w;
 vec2 q=o/s;
 vec2 w=vec2(n(q*1.5+T*.022),n(q*1.4+7.3-T*.018))-.5;
 float hill=0.,heat=0.;
 for(int i=0;i<25;i++){float r=B[i].z;if(r>0.){vec2 a=(o-B[i].xy)/r+w*1.9;float g=exp(-dot(a,a)*.42);hill+=g;heat+=g*B[i].w;}}
 hill=hill/(1.+.22*hill);heat=min(heat,1.);
 float f=n(q*vec2(1.1,1.5)+w*2.2+vec2(T*.012,-T*.008))*1.15+hill*.62+ring*.10+heat*.12;
 // Wo leuchtet die Karte, wo bleibt sie fast schwarz
 float zone=smoothstep(.26,.66,n(q*.95+w*1.1+vec2(3.7,T*.014)));
 float on=(.20+zone*.74+heat*.75+ring*.35)*mix(1.,.26,smoothstep(.66,.86,vy));
 float k=fract(f*2.35-T*.010);
 // Ein Band: dunkel, Indigo, Kobalt, Eisblau, Flieder, dunkel
 float body=smoothstep(.10,.52,k)*smoothstep(1.,.70,k);
 float core=smoothstep(.46,.62,k)*smoothstep(.76,.63,k);
 float rim=smoothstep(.66,.78,k)*smoothstep(.96,.80,k);
 float hue=clamp(n(q*1.1+31.)*.9+heat*.7,0.,1.);
 vec3 c=mix(vec3(.010,.012,.050),vec3(.016,.026,.125),smoothstep(1.,.15,vy));
 // Dunkles Pflaume-Violett zieht langsam durch das Blau
 float lila=smoothstep(.36,.70,n(q*.90+w*.9+vec2(17.3-T*.010,T*.012))*.5+.5*(.5+.5*sin((v.x*1.1-vy*.5)*3.1416-1.5+T*.008)));
 c=mix(c,vec3(.062,.010,.105),lila*.80);
 c+=mix(vec3(.012,.022,.11),vec3(.060,.010,.095),lila)*hill;
 vec3 deep=mix(vec3(.05,.07,.62),vec3(.20,.07,.60),smoothstep(.35,.75,hue));
 vec3 ice=mix(vec3(.30,.62,1.),vec3(.45,.95,.78),smoothstep(.62,.95,hue));
 deep=mix(deep,vec3(.40,.04,.52),lila*.85);ice=mix(ice,vec3(.96,.40,.80),lila*.80);
 c+=deep*body*on*.85;
 c=mix(c,ice,core*on*.62);
 c+=mix(vec3(.44,.30,.92),vec3(.62,.16,.62),lila)*rim*on*.55;
 gl_FragColor=vec4(c,1.);}`;
