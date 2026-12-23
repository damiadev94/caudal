// Hero de Caudal: todo el movimiento sale de una sola foto y dos mapas.
//
// uRios  : R = cauce principal, G = orden en que llega el agua (0 dedos, 1 rodilla), B = ancho del brazo desviado
// uFlujo : RG = dirección de la corriente, B = orden en que baja el brazo desviado
// uBote  : el bote como cociente de luz (1 = sin cambio, guardado dividido 2.5)
//
// uCerca : A2, el mismo brazo visto desde abajo. Se calza con la curva del brazo en A1 (ver CERCA en motor.ts)
//
// Los mapas están calzados con delta.jpg. Si cambia la foto, hay que rehacerlos.
precision highp float;
varying vec2 v;

uniform sampler2D uFoto, uRios, uFlujo, uBote, uCerca;
uniform vec4 uEncuadre;      // ventana de la foto que se ve: x, y, ancho, alto
uniform vec2 uCamara;        // punto de la foto en el que mira la cámara
uniform vec2 uAncla;         // lugar de la pantalla donde cae ese punto
uniform float uZoom;
uniform float uTiempo;
uniform float uAvanceRio;    // 0 a 1.1: cuánto subió el agua
uniform float uAvanceDesvio; // 0 a 1.1: cuánto bajó el brazo
uniform float uAnchoDesvio;  // 0 a 1: cuánto se hinchó
uniform float uDia, uBruma, uLuz;
uniform vec2 uLente;         // ecodoppler: centro
uniform float uLenteOn, uLenteRadio, uHallazgo;
uniform vec4 uBotePos;       // x, y, cos, sin
uniform float uBoteEscala;
uniform vec2 uGarzas;
uniform float uFundido;      // 0 = solo A1, 1 = solo A2
uniform vec2 uAnclaPantalla; // uAncla, pero de 0 a 1 sobre la pantalla
uniform vec2 uCercaFoco;     // punto de A2 que cae en el ancla
uniform vec2 uCercaVentana;  // cuánto de A2 entra en pantalla, por la escala
uniform float uCercaLuz;
uniform float uMapa;         // escena 3: 0 = foto, 1 = estudio
uniform float uBarrido;      // altura de la línea que barre, de 1 (abajo) a 0 (arriba)
uniform float uColor;        // 0 a 1: vuelve el color del paisaje

float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f4(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
// A1: el delta desde arriba
vec3 lejos(out vec2 cauces){ // cauces: x = brazo desviado, y = río sano
 vec2 u=uEncuadre.xy+vec2(v.x,1.-v.y)*uEncuadre.zw; u=uCamara+(u-uAncla)/uZoom;
 vec2 as=vec2(1.777,1.); float dm=length((u-uLente)*as); float aa=.0022/uZoom;
 float ln=1.-smoothstep(uLenteRadio-aa,uLenteRadio,dm), ring=smoothstep(uLenteRadio-aa*2.6,uLenteRadio-aa*1.4,dm)*(1.-smoothstep(uLenteRadio,uLenteRadio+aa,dm))*step(.004,uLenteRadio);
 if(dm<uLenteRadio)u=uLente+(u-uLente)*mix(.70,.86,pow(dm/uLenteRadio,3.));
 vec3 a=texture2D(uRios,u).rgb; vec3 b=texture2D(uFlujo,u).rgb;
 vec2 dir=(b.rg*255.-128.)/127.; dir/=max(length(dir),.3);
 float ph=uTiempo*.5,p1=fract(ph),p2=fract(ph+.5),w=abs(p1-.5)*2.;
 vec2 o1=dir*(p1-.5),o2=dir*(p2-.5);
 vec2 wi=(vec2(n(u*as*70.+uTiempo*1.1),n(u*as*70.+9.-uTiempo*.9))-.5)*vec2(.0020,.0030)*(1.-a.r);
 vec3 base=texture2D(uFoto,u+wi).rgb;
 vec3 wat=mix(texture2D(uFoto,u-o1*.019).rgb,texture2D(uFoto,u-o2*.019).rgb,w);
 // vetas: ruido promediado a lo largo de la corriente
 float l1=0.,l2=0.; vec2 gp=u*as*250.; if(a.r>.02){for(int i=-3;i<=3;i++){float f=float(i)*1.15; l1+=n(gp+dir*(f-(p1-.5)*8.)); l2+=n(gp+31.+dir*(f-(p2-.5)*8.));}}
 float g1=clamp((mix(l1,l2,w)/7.-.5)*2.1+.5,0.,1.); float gn=g1*.7+.3*n(u*as*34.-dir*uTiempo*.9);
 float sun=smoothstep(.35,1.,u.x*.8+(1.-u.y)*.35);
 float wl=dot(wat,vec3(.3,.59,.11));
 wat*=.76+.48*gn; wat=mix(wat,mix(vec3(wl),wat,1.22)*vec3(.92,.86,.76),uDia);
 wat+=vec3(1.,.74,.46)*smoothstep(.56,.92,g1)*(.07+.24*sun+.10*(1.-uDia))*smoothstep(.75,1.,a.r);
 float wv=fract(uTiempo*.17-a.g*1.15); wat+=vec3(1.,.66,.32)*pow(1.-wv,7.)*smoothstep(0.,.05,wv)*.42*uDia;
 // bote: cociente de luz, se apoya en cualquier agua
 vec2 bq=(u-uBotePos.xy)*vec2(1672.,941.); bq=vec2(uBotePos.z*bq.x+uBotePos.w*bq.y,-uBotePos.w*bq.x+uBotePos.z*bq.y)/uBoteEscala; vec2 bu=(bq+vec2(36.,36.))/vec2(72.,128.);
 if(bu.x>0.&&bu.y>0.&&bu.x<1.&&bu.y<1.)wat*=mix(vec3(1.),texture2D(uBote,bu).rgb*2.5,smoothstep(.2,1.,uBoteEscala));
 // frente de agua
 float fill=1.-smoothstep(uAvanceRio-.035,uAvanceRio,a.g+(gn-.5)*.03);
 float fr=smoothstep(uAvanceRio-.16,uAvanceRio-.02,a.g)*fill*(1.-smoothstep(.98,1.06,uAvanceRio));
 vec3 bed=base*vec3(.20,.26,.22)+vec3(.006,.010,.006);
 wat+=vec3(1.,.62,.26)*fr*(.55+.45*g1);
 vec3 col=mix(base,mix(bed,wat,fill),a.r);
 // brazo desbordado: baja y despues se ensancha
 float qa=(1.-smoothstep(uAvanceDesvio-.07,uAvanceDesvio,b.b))*step(.001,uAvanceDesvio);
 float tl=dot(base,vec3(.3,.59,.11)); float ab=a.b+(tl-.20)*-.55*(1.-smoothstep(.45,.8,a.b)); float qm=smoothstep(1.-uAnchoDesvio+.06,1.-uAnchoDesvio+.17,ab)*qa*step(.02,a.b);
 float slow=f4(vec2(b.b*20.-uTiempo*.35,dot(u*as,vec2(.6,.8))*30.));
 float beat=.5+.5*sin(uTiempo*1.5-b.b*7.); float sl=dot(base,vec3(.3,.59,.11)); float full=smoothstep(.6,1.,uAnchoDesvio);
 vec3 stag=mix(vec3(.15,.05,.09),vec3(.36,.15,.23),smoothstep(.30,.72,slow))*(.75+.8*sl)+vec3(.62,.45,.50)*smoothstep(.57,.66,slow)*smoothstep(.45,.85,a.b)*.34;
 float e1=.0042; vec2 gr=vec2(texture2D(uRios,u+vec2(e1,0.)).b-texture2D(uRios,u-vec2(e1,0.)).b,texture2D(uRios,u+vec2(0.,e1*1.8)).b-texture2D(uRios,u-vec2(0.,e1*1.8)).b);
 float lit=dot(gr,normalize(vec2(-.75,.65)));
 float rp=sin(length((u-vec2(.70,.36))*as)*420.-uTiempo*1.6+slow*5.);
 stag*=1.+.8*clamp(lit,-.4,.9); stag+=vec3(.95,.52,.46)*smoothstep(.16,.50,lit)*(.13+.13*beat)*(.55+.45*rp);
 stag+=vec3(.50,.36,.42)*smoothstep(.55,1.,rp)*smoothstep(.5,.9,a.b)*.20;
 stag*=1.+.30*beat*full;
 float qf=smoothstep(uAvanceDesvio-.18,uAvanceDesvio-.02,b.b)*qa*(1.-smoothstep(1.,1.08,uAvanceDesvio));
 stag+=vec3(.90,.42,.20)*qf*.7; float edge=qm*(1.-smoothstep(.25,.62,a.b)); stag=mix(stag,stag*.55,edge*.7);
 col=mix(col,mix(base*vec3(.34,.42,.34),stag,qm),smoothstep(.0,.12,a.b));
 // luz del dia
 float keep=max(a.r*fill,0.);
 float lum=dot(col,vec3(.3,.59,.11));
 vec3 night=mix(vec3(lum),col,.45)*vec3(.34,.44,.50)*.62;
 float cs=n(u*vec2(2.3,1.9)+vec2(uTiempo*.075,uTiempo*.03))*.65+n(u*vec2(5.1,4.3)+vec2(uTiempo*.12,uTiempo*.05))*.35; col*=1.-.46*smoothstep(.44,.72,cs)*uDia*(1.-.55*keep);
 float d=clamp(uDia+(.35*sun-.1)*(1.-uDia),0.,1.);
 float glow=keep*(1.-uDia)*.75; 
 col=mix(night,col,clamp(d+glow,0.,1.));
 col+=vec3(1.,.55,.22)*pow(sun,3.)*.10*uDia;
 // bruma
 vec2 mp=(u+(uCamara-uAncla)*.9)*vec2(3.1,2.6)+vec2(uTiempo*.045,-uTiempo*.014); mp+=(f4(mp*1.7+uTiempo*.02)-.5)*.9;
 float mi=smoothstep(.40,.86,f4(mp)+uBruma*.34);
 mi*=clamp(uBruma*1.15+.10,0.,1.);
 mi*=1.-.8*a.r*fill;
 col=mix(col,mix(vec3(.10,.135,.14),vec3(.72,.60,.48),clamp(uDia*.55+sun*.35*uDia,0.,1.)),mi*.78);
 // bandada de garzas con su sombra
 vec2 bf=(u-uGarzas)*as; bf=vec2(dot(bf,vec2(-.80,-.60)),dot(bf,vec2(.60,-.80))); float ve=1.-smoothstep(1.25,1.7,uZoom); if(ve>0.&&abs(bf.x)<.14&&abs(bf.y)<.10){for(int k=0;k<7;k++){float f=float(k); vec2 o=vec2(-abs(f-3.)*.017-h(vec2(f,2.))*.008,(f-3.)*.013+h(vec2(f,5.))*.006); o.y+=sin(uTiempo*1.3+f)*.0015;
  float fl=sin(uTiempo*(8.+h(vec2(f,1.))*2.)+f*2.); for(int z=0;z<2;z++){vec2 q=bf-o-(z==1?vec2(-.010,-.030):vec2(0.)); float wy=abs(q.y); float sw=q.x+wy*(.34+.22*fl)-.0005; float w2=1.-smoothstep(.0007,.0017,abs(sw)+max(0.,wy-.0062-.0012*fl)*2.); w2=max(w2,1.-smoothstep(.0008,.0017,length(q*vec2(.32,1.))));
  col=z==1?col*(1.-.45*w2*uDia*ve):mix(col,vec3(1.,.93,.82)*(.45+.55*uDia),w2*.95*ve);}}}
 // ecodoppler: celeste sube, rojo vuelve
 float pr=pow(1.-fract(uTiempo*.42-b.b*7.+(slow-.5)*.5),2.2), pa=pow(1.-fract(uTiempo*.75-a.g*16.+(gn-.5)*.5),2.2);
 pr*=smoothstep(0.,.30,fract(uTiempo*.42-b.b*7.+(slow-.5)*.5)); pa*=smoothstep(0.,.30,fract(uTiempo*.75-a.g*16.+(gn-.5)*.5));
 vec3 red=mix(vec3(.50,.06,.05),vec3(1.,.50,.30),pr)*(.78+.5*slow), blu=mix(vec3(.05,.23,.38),vec3(.52,.88,1.),pa)*(.78+.5*gn);
 col*=1.-.42*uLenteOn*(1.-ln);
 col=mix(col,red*.8,qm*uHallazgo*(1.-ln)*.72);
 float sp=h(floor(v*vec2(620.,350.))+floor(uTiempo*9.)), bw=dot(base,vec3(.3,.59,.11));
 vec3 eco=vec3(.62,.74,.78)*(.05+bw*.62)*(.72+.5*sp); eco*=.88+.12*sin(dm*900.*uZoom);
 eco=mix(eco,blu*(.86+.2*sp),a.r*fill); eco=mix(eco,red*(.9+.2*sp),qm); eco*=1.-.45*pow(clamp(dm/max(uLenteRadio,.001),0.,1.),4.);
 col=mix(col,eco,ln); col=mix(col,mix(vec3(.80,.93,.97),vec3(1.,.62,.48),uHallazgo),ring*.9);
 // escena 3: la línea sube y deja marcado el mapa
 if(uMapa>0.){
  float hecho=smoothstep(-.006,.006,u.y-uBarrido), costado=.35+.65*smoothstep(.1,.5,u.x);
  vec3 apagado=vec3(bw)*vec3(.40,.46,.45);
  vec3 estudio=mix(vec3(.62,.74,.78)*(.03+bw*.52)*(.86+.2*sp),col*.82,uColor);
  estudio=mix(estudio,blu*(.9+.15*sp),a.r*fill); estudio=mix(estudio,red*(.95+.15*sp),qm);
  vec3 r=mix(apagado,estudio,hecho);
  float enMarcha=smoothstep(1.02,.97,uBarrido)*smoothstep(-.02,.03,uBarrido);
  r+=vec3(.80,.93,.97)*(exp(-abs(u.y-uBarrido)*620.)*.9+exp(-max(u.y-uBarrido,0.)*38.)*hecho*.16)*enMarcha*costado;
  col=mix(col,r,uMapa);
 }
 cauces=a.br;
 return col*uLuz;}

// A2: el agua quieta, de cerca
vec2 espejo(vec2 p){return 1.-abs(1.-abs(p));}
vec3 cerca(vec2 p){
 vec2 as=vec2(1.777,1.);
 vec3 c=texture2D(uCerca,espejo(p)).rgb;
 float agua=smoothstep(.0,.05,min(c.r,c.b)-c.g+.01); // el agua es lo único violeta
 vec2 onda=vec2(n(p*as*vec2(16.,38.)+vec2(0.,uTiempo*.35)),n(p*as*vec2(13.,30.)+vec2(5.,-uTiempo*.28)))-.5;
 vec2 hoja=(vec2(n(p*as*22.+uTiempo*.8),n(p*as*22.+9.-uTiempo*.7))-.5)*.0016;
 c=texture2D(uCerca,espejo(p+mix(hoja,onda*vec2(.0030,.0045),agua))).rgb;
 float brillo=smoothstep(.50,.72,f4(p*as*vec2(3.,6.)+vec2(uTiempo*.03,uTiempo*.05)));
 c*=1.+agua*(.16*brillo+.07*sin(uTiempo*1.5-p.y*5.));
 return c*uCercaLuz;
}
void main(){
 vec2 s=vec2(v.x,1.-v.y)-uAnclaPantalla, p=uCercaFoco+s*uCercaVentana;
 vec2 cauces=vec2(0.); vec3 col=vec3(0.);
 if(uFundido<1.)col=lejos(cauces);
 if(uFundido>0.){
  vec3 c=cerca(p);
  // primero cambia el agua, después la selva de alrededor
  float lejosDelAncla=length(s*vec2(uEncuadre.z*1.777,uEncuadre.w)), borra=f4(p*vec2(1.777,1.)*9.)-.5;
  float m=uFundido*2.1-lejosDelAncla*.75-borra*.5-.45*(1.-smoothstep(.1,.6,cauces.x));
  // el río sano se pierde en la bruma antes de que A2 lo tape: si no, se ve cortado
  vec3 bruma=vec3(.31,.265,.215)*(.8+.5*v.x);
  col=mix(col,bruma*.42,cauces.y*smoothstep(.0,.30,uFundido)*.86);
  // mientras A2 no llena la pantalla, más allá de su borde sigue A1.
  // A la izquierda puede pasarse: es follaje oscuro y el espejo no se nota
  vec2 b2=min(p,1.-p); float borde=smoothstep(0.,.26,min(p.x<.5?p.x+.3:b2.x,b2.y)+borra*.16);
  col=mix(col,c,max(smoothstep(0.,.5,m)*borde,smoothstep(.80,1.,uFundido)));
  // la cámara atraviesa una capa de bruma: cubre las dos fotos por igual
  float paso=sin(3.1416*pow(uFundido,.8));
  float nube=smoothstep(.25,.80,f4(s*vec2(uEncuadre.z*1.777,uEncuadre.w)*(3.4-2.2*uFundido)+vec2(uTiempo*.03+4.,uTiempo*.012)));
  col=mix(col,bruma,paso*(.18+.46*nube));
 }
 col+=(h(v*917.+fract(uTiempo))-.5)*.012;
 gl_FragColor=vec4(col,1.);}
