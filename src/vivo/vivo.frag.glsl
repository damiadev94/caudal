// Fotos vivas de las escenas 4 a 6: corre el agua y se mueve el viento sobre una foto fija.
//
// uModo 0 = delta visto desde arriba (A4 y A6). Usa los mapas del hero: las tres fotos comparten encuadre.
// uModo 1 = orilla con la regla (A5). Las medidas están tomadas a mano sobre esa foto.
precision highp float;
varying vec2 v;
uniform sampler2D uFoto, uNoche, uRios, uFlujo;
uniform float uTiempo, uModo;
uniform float uMezcla; // 0 = día (uFoto), 1 = noche (uNoche)
uniform float uRevela; // A4: 0 a 1, cuánto se derramó el día
uniform sampler2D uLlega; // cuándo llega la luz a cada punto: sube por los ríos y se abre a la selva
uniform float uNivel;  // cuánto más alta está el agua en la regla, en alto de foto

const vec2 AS=vec2(1.777,1.);
const vec2 BOTE=vec2(.615,.684);  // el bote pintado en A4: no se deforma
const vec2 FAROL=vec2(.6406,.648); // la luz del muelle en A6

float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 foto(vec2 u){
 if(uMezcla<=0.)return texture2D(uFoto,u).rgb;
 if(uMezcla>=1.)return texture2D(uNoche,u).rgb;
 return mix(texture2D(uFoto,u).rgb,texture2D(uNoche,u).rgb,uMezcla);
}

vec3 rio(vec2 u){
 vec3 a=texture2D(uRios,u).rgb;
 vec2 dir=(texture2D(uFlujo,u).rg*255.-128.)/127.; dir/=max(length(dir),.3);
 float dia=1.-uMezcla;
 float libre=mix(1.,smoothstep(.8,1.6,length((u-BOTE)/vec2(.010,.030))),dia);
 // la selva respira con el viento
 vec2 viento=(vec2(n(u*AS*55.+uTiempo*1.0),n(u*AS*55.+9.-uTiempo*.8))-.5)*vec2(.0026,.0036)*(1.-a.r)*libre;
 vec3 base=foto(u+viento);
 vec3 col=base;
 if(a.r>.02){
  float f=uTiempo*.42,p1=fract(f),p2=fract(f+.5),w=abs(p1-.5)*2.;
  vec3 agua=mix(foto(u-dir*(p1-.5)*.017),foto(u-dir*(p2-.5)*.017),w);
  float l1=0.,l2=0.; vec2 g=u*AS*230.;
  for(int i=-2;i<=2;i++){float k=float(i)*1.5; l1+=n(g+dir*(k-(p1-.5)*8.)); l2+=n(g+31.+dir*(k-(p2-.5)*8.));}
  float veta=clamp((mix(l1,l2,w)/5.-.5)*2.+.5,0.,1.);
  agua*=.80+.40*veta;
  float brillo=smoothstep(.58,.95,veta);
  agua+=mix(vec3(1.,.82,.60)*.13,vec3(.62,.72,.86)*.16,uMezcla)*brillo*(.35+1.6*dot(agua,vec3(.3,.59,.11)));
  float pulso=fract(uTiempo*.13-a.g*1.15); // una luz que sube por el cauce
  agua+=mix(vec3(1.,.78,.50)*.20,vec3(.55,.68,.88)*.13,uMezcla)*pow(1.-pulso,6.)*smoothstep(0.,.05,pulso);
  col=mix(base,agua,a.r*libre);
 }
 // sombras de nubes
 float nube=n(u*vec2(2.3,1.9)+vec2(uTiempo*.09,uTiempo*.035))*.65+n(u*vec2(5.1,4.3)+vec2(uTiempo*.14,uTiempo*.06))*.35;
 col*=1.-mix(.38,.26,uMezcla)*smoothstep(.42,.72,nube);
 // el farol titila y se refleja
 float d=length((u-FAROL)*AS), llama=.62+.38*n(vec2(uTiempo*2.3,3.));
 col+=vec3(1.,.55,.20)*uMezcla*llama*(exp(-d*26.)*.20+exp(-d*90.)*.35);
 return col;
}

vec3 orilla(vec2 u){
 float derecha=smoothstep(.40,.62,u.x), linea=.709-uNivel*derecha;
 // el agua: a la derecha empieza en la regla, a la izquierda llega más lejos
 float agua=mix(smoothstep(.44,.54,u.y),smoothstep(linea-.001,linea+.004,u.y),smoothstep(.34,.50,u.x));
 float hondo=smoothstep(0.,.22,u.y-mix(.46,linea,smoothstep(.34,.50,u.x)));
 float regla=smoothstep(.722,.738,u.x)*(1.-smoothstep(.830,.846,u.x));
 vec2 q=vec2(u.x,u.y+uNivel*derecha*smoothstep(linea-.001,linea+.003,u.y));
 vec2 onda=vec2(n(vec2(u.x*16.+uTiempo*.25,u.y*75.-uTiempo*1.1)),n(vec2(u.x*11.-uTiempo*.2,u.y*52.-uTiempo*.9)))-.5;
 // viento: una ráfaga larga y un temblor de hojas
 float rafaga=n(vec2(u.x*3.-uTiempo*.45,u.y*1.6+uTiempo*.08))-.5, hoja=n(u*AS*34.+vec2(uTiempo*1.2,-uTiempo*.7))-.5;
 vec2 viento=vec2(rafaga*.016+hoja*.0030,hoja*.0026)*(1.-regla)*(1.-smoothstep(.56,.70,u.y));
 q+=onda*vec2(.0075,.0085)*agua*(.25+.75*hondo)+viento*(1.-agua);
 vec3 col=texture2D(uFoto,clamp(q,.001,.999)).rgb;
 float luz=dot(col,vec3(.3,.59,.11));
 float destello=smoothstep(.60,.86,n(vec2(u.x*26.+uTiempo*.35,u.y*120.-uTiempo*1.5)));
 col+=vec3(1.,.66,.30)*destello*agua*(.03+luz*.55)*(.3+.7*derecha);
 // el sol entre las ramas
 col*=1.+(.16*n(vec2(u.x*2.5+uTiempo*.12,uTiempo*.22))-.06)*smoothstep(.35,.9,u.x);
 return col;
}

void main(){
 vec2 u=vec2(v.x,1.-v.y);
 float ve=1.; vec3 frente=vec3(0.);
 if(uModo<.5&&uRevela<1.){
  float e=uRevela*1.16-texture2D(uLlega,u).r-(n(u*AS*13.)-.5)*.09-(n(u*AS*70.)-.5)*.03;
  ve=smoothstep(0.,.045,e);
  if(ve<=0.){gl_FragColor=vec4(0.);return;}
  frente=vec3(1.,.70,.36)*exp(-max(e,0.)*22.)*.75*(1.-smoothstep(.85,1.,uRevela));
 }
 vec3 col=(uModo<.5?rio(u):orilla(u))+frente;
 gl_FragColor=vec4((col+(h(v*917.+fract(uTiempo))-.5)*.010)*ve,ve);
}
