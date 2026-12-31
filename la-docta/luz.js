// Luz de cine, sin perder la tinta. Doce técnicas en un solo lugar:
// 1 ruido procedural (una textura hecha al arrancar), 2 mapa de normales, 3 mapa de rugosidad (los tres salen de tNo y del dibujo de cada pared),
// 4 oclusión ambiental y 12 tonos ACES (fx.js), 5 sombras suaves que se abren con la distancia, 6 piel que deja pasar la luz y 9 luz de borde (persona.js),
// 7 reflejo plano y 8 cáusticas en el agua, 10 niebla con volumen y rayos, 11 resplandor en dos anchos.
// OPT.lz=0 apaga lo nuevo. En Baja no corre nada de esto.
const Luz={on:()=>OPT.lz!==0&&OPT.q>0,lw:null,
  u:{tNo:{value:null},uT:{value:0},uEs:{value:0},rTop:{value:new THREE.Color('#4a5a8a')},rHor:{value:new THREE.Color('#8a8aa0')},uLo:LZU.uLo},
  tex(){return this.u.tNo.value||(this.u.tNo.value=Real.tx||Real.noise())},
  // Red de luz del agua: el borde entre celdas que se mueven
  CAU:`vec2 ch(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float cau(vec2 p,float t){p+=(texture2D(tNo,p*.045+t*.004).rg-.5)*2.4;vec2 c=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=ch(c+g);o=.5+.42*sin(t+6.2832*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}float e=b-a;return (1.-smoothstep(.02,.13,e))+.35*(1.-smoothstep(.0,.4,e));}`,
  pat(m,id,V,F,U){const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=s=>{f&&f(s);Object.assign(s.uniforms,this.u,U||{});for(const[a,b]of V)s.vertexShader=s.vertexShader.replace(a,b);for(const[a,b]of F)s.fragmentShader=s.fragmentShader.replace(a,()=>b)};m.customProgramCacheKey=()=>k+id;m.needsUpdate=true;return m},
  // Paredes: relieve fino del ruido, relieve del propio dibujo, y brillo según la rugosidad (los vidrios son lisos y reflejan el cielo)
  pared(m){return this.pat(m,'|luz',[],[['#include <common>','#include <common>\nuniform sampler2D tNo;uniform float uT,uLo,uW;uniform vec3 rTop,rHor;float lzR=1.,lzV=0.;vec3 lzN=vec3(0.,1.,0.);\n'+this.CAU],
    ['#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uLo>.5){lzN=normalize(cross(dFdx(vUw),dFdy(vUw)));if(dot(lzN,cameraPosition-vUw)<0.)lzN=-lzN;vec3 a=abs(lzN);bool fl=a.y>.6;vec2 uv=fl?vUw.xz:a.x>a.z?vUw.zy:vUw.xy;vec4 A=texture2D(tNo,uv*.07),B=texture2D(tNo,uv*.62);float fd=clamp(1.-length(fwidth(uv))*3.,0.,1.);
 float gz=smoothstep(.03,.045,diffuseColor.b-diffuseColor.r)*(1.-smoothstep(.05,.09,dot(diffuseColor.rgb,vec3(.33))))*(fl?0.:1.)*step(abs(mod(vU.w,4.)-0.),.5);
 vec3 U=fl||a.x<=a.z?vec3(1.,0.,0.):vec3(0.,0.,1.),V=fl?vec3(0.,0.,1.):vec3(0.,1.,0.);float ho=abs(mod(vU.w,4.)-3.)<.5?.3:.85;ho*=1.-gz;normal=normalize(normal-(viewMatrix*vec4(U*(B.r-.5)+V*(B.g-.5),0.)).xyz*ho*fd);
 float l=dot(uTc.rgb,vec3(.33));vec3 d1=dFdx(-vViewPosition),d2=dFdy(-vViewPosition),r1=cross(d2,normal),r2=cross(normal,d1);float dt=dot(d1,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(l)*r1+dFdy(l)*r2)*.07*fd);
 lzV=smoothstep(.01,.04,uTc.b-uTc.r)*(1.-smoothstep(.12,.22,l))*(1.-step(.5,uTc.a));lzV=max(lzV,gz);lzR=clamp(.5+.42*A.b+.3*(B.b-.5),.15,1.);lzR=mix(lzR,.06,lzV)*(1.-.45*uW*(fl?1.:.5));}`],
    ['#include <opaque_fragment>',`if(uLo>.5){float kd=mod(vU.w,4.);
 // hojas: cada celda es una hojita girada, más clara o más oscura según le toque
 if(abs(kd-3.)<.5){vec3 a=abs(lzN);vec2 p=(a.y>.6?vUw.xz:a.x>a.z?vUw.zy:vUw.xy)*3.6;float ff=clamp(1.-length(fwidth(p))*1.1,0.,1.);if(ff>.01){float s=0.;for(int k=0;k<5;k++){vec2 c=floor(p),f=fract(p)-.5,o=ch(c+float(k)*17.);float an=o.x*6.2832,ca=cos(an),sa=sin(an);f=mat2(ca,-sa,sa,ca)*(f-(o-.5)*.35);float d=length(f*vec2(1.,2.3));s+=(1.-smoothstep(.4,.47,d))*(o.y-.52)*(1.-.5*step(abs(f.y),.025));p=mat2(.8,.6,-.6,.8)*p*1.06+vec2(4.3,1.7);}outgoingLight*=1.+ff*clamp(s*1.05,-.45,.5);}}if(!(abs(kd-2.)<.5)){vec3 vd=normalize(vViewPosition);float sm=smoothstep(.18,.5,dot(reflectedLight.directDiffuse,vec3(.33))/(dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.33))+1e-4)),gl=1.-lzR;
#if NUM_DIR_LIGHTS > 0
 {vec3 h=normalize(directionalLights[0].direction+vd);outgoingLight+=directionalLights[0].color*pow(max(dot(normal,h),0.),mix(5.,160.,gl*gl))*gl*gl*sm*.8;}
#endif
 if(lzV>.01){vec3 w=normalize(vUw-cameraPosition),r=reflect(w,lzN);float fr=pow(1.-clamp(dot(-w,lzN),0.,1.),3.),nu=texture2D(tNo,r.xz*.35+vUw.xz*.01).b;outgoingLight=mix(outgoingLight,mix(rHor,rTop,clamp(r.y*1.3+nu*.4-.2,0.,1.))*1.1,lzV*(.22+.6*fr));}
 float ba=smoothstep(-.03,-.3,vUw.y);if(ba>0.){vec2 q=abs(lzN.y)>.6?vUw.xz:abs(lzN.x)>abs(lzN.z)?vUw.zy:vUw.xy;outgoingLight+=(rHor*.7+.1)*cau(q*1.1,uT*1.1)*.5*ba;}}}
#include <opaque_fragment>`]],{uW:Manejo.uW})},
  // Agua: se ve el fondo con la red de luz, y de costado refleja lo que hay arriba
  agua(m){return this.pat(m,'|agua',[['void main() {','uniform mat4 uX;varying vec3 vWa;varying vec4 vMa;\nvoid main() {'],['#include <project_vertex>','#include <project_vertex>\n vWa=(modelMatrix*vec4(transformed,1.)).xyz;vMa=uX*vec4(vWa.x,0.,vWa.z,1.);']],
    [['#include <common>','#include <common>\nuniform sampler2D tNo,tMi;uniform float uT,uLo,uEs;uniform vec3 rTop,rHor;varying vec3 vWa;varying vec4 vMa;\n'+this.CAU],
    ['#include <opaque_fragment>',`if(uLo>.5){vec2 p=vWa.xz;vec2 n=texture2D(tNo,p*.09+vec2(uT*.018,uT*.011)).rg+texture2D(tNo,p*.21-vec2(uT*.023,uT*.009)).rg-1.;vec3 v=normalize(cameraPosition-vWa);float or=0.;float fr=.05+.6*pow(1.-clamp(v.y,0.,1.),3.),ca=cau(p*.95+n*.6+v.xz*.3,uT*1.1);
 vec3 sk=mix(rHor*vec3(.62,.86,.95),rTop,clamp(v.y+.25+n.x*1.1,0.,1.)),re=uEs>.5?texture2D(tMi,vMa.xy/vMa.w+n*.035).rgb*1.05:sk;vec3 fo=outgoingLight*.55+vec3(.0,.035,.04);
 // Fondo de verdad: el rayo se dobla al entrar, baja hasta las piedras y el agua se come la luz por el camino
 {vec3 rr=refract(-v,normalize(vec3(n.x*.55,1.,n.y*.55)),.75);float la=1.;{vec2 lq=p-vec2(112.);if(abs(lq.x)<26.&&abs(lq.y)<19.){float an=atan(lq.y/14.,lq.x/20.);float rr2=length(lq)/length(vec2(cos(an)*(20.+3.*sin(an*3.)),sin(an)*(14.+2.*cos(an*2.))));la=smoothstep(1.,.55,rr2);or=smoothstep(.945,.975,rr2+n.x*.03)*step(rr2,1.1);}}float pa=mix(.35,2.6,la)/max(.24,-rr.y);vec2 q=p+rr.xz*pa,g=floor(q*.95),h=fract(q*.95);float d1=9.,d2=9.,id=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 b=vec2(float(i),float(j)),k=g+b,o=fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3))))*43758.5453);float d=length(b+o-h);if(d<d1){d2=d1;d1=d;id=o.x;}else if(d<d2)d2=d;}
  float pi=smoothstep(.02,.2,d2-d1);vec3 lz=vec3(.35)+directLum*1.3;vec3 pd=mix(vec3(.05,.055,.045),mix(vec3(.30,.27,.2),vec3(.42,.40,.33),id),pi)*(.55+.6*(1.-d1));pd=mix(pd,vec3(.07,.16,.05),smoothstep(.52,.7,texture2D(tNo,q*.05).b)*.75);pd*=lz;pd+=lz*vec3(.55,.8,.62)*cau(q*.9+n*.4,uT*1.1)*.55;
  float ab=1.-exp(-pa*.42);fo=mix(pd*vec3(.62,.95,.86),vec3(.008,.115,.135)*(lz+.25),ab);}
 
 float br=smoothstep(.42,.5,n.x+n.y)*smoothstep(.62,.54,n.x+n.y)*(.35+fr);outgoingLight=mix(fo,re,clamp(fr+.12*n.x,0.,.92))+(rHor*.5+.12)*br*.5;float dl=length(cameraPosition-vWa);vec2 lo=texture2D(tNo,vec2(p.x*.03+uT*.012,p.y*.11-uT*.02)).rg;float ol=smoothstep(.56,.6,lo.x)*smoothstep(.68,.62,lo.x),os=smoothstep(.36,.3,lo.y);outgoingLight=mix(outgoingLight,outgoingLight*.62,os*.7);outgoingLight+=(rHor*.6+.1)*ol*.34*smoothstep(3.,16.,dl)+(rHor*.6+.25)*or*.75;}
#include <opaque_fragment>`.replace('directLum','dot(reflectedLight.directDiffuse,vec3(.33))')]],{tMi:Manejo.uM,uX:Manejo.uX})},
  // ¿Hay agua cerca? Solo ahí se prende el espejo
  cerca(){if((this.wT||0)>time)return this.wN;this.wT=time+.6;let n=0;if(mode=='play'&&this.on()&&!In.r&&!T){const z=new Set();for(const[a,b]of[[0,0],[22,0],[-22,0],[0,22],[0,-22]])z.add(zoneAt(me.x+a,me.z+b));n=z.has('canada')||z.has('costanera')||W.fount&&Math.hypot(me.x-W.fount[0],me.z-W.fount[1])<26?1:0;if(!n&&(me.z>105||Math.abs(me.x)>150))try{n=Math.abs(me.x-Mundo.rx(me.z))<32&&me.z>105||Math.abs(me.z-Mundo.rz(me.x))<32?1:0}catch(e){}}return this.wN=n},
  // ---- Niebla con volumen: se camina el rayo y en cada paso se pregunta si llega el sol. Los faroles se integran de una ----
  init(){const T3=THREE,N=8;this.rv=new T3.WebGLRenderTarget(1,1,{type:T3.HalfFloatType});this.rv2=this.rv.clone();this.rw=new T3.WebGLRenderTarget(1,1);this.rw2=this.rw.clone();const L=[],C=[];for(let i=0;i<N;i++){L.push(new T3.Vector3(0,-99,0));C.push(new T3.Color(0,0,0))}
    this.vol=new T3.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',uniforms:{tD:{value:FX.rt.depthTexture},tS:{value:null},tNo:this.u.tNo,uIV:FX.comp.uniforms.uIV,uSM:{value:moon.shadow.matrix},uC:{value:new T3.Vector3()},uS:{value:new T3.Vector3()},uK:{value:new T3.Color()},uA:{value:new T3.Color()},uDn:{value:.02},uT:this.u.uT,uL:{value:L},uQ:{value:C},uHs:{value:0},uMx:{value:.4}},
      fragmentShader:`varying vec2 vU;uniform sampler2D tD,tS,tNo;uniform mat4 uIV,uSM;uniform vec3 uC,uS,uK,uA;uniform float uDn,uT,uHs,uMx;uniform vec3 uL[${N}];uniform vec3 uQ[${N}];
#include <packing>
void main(){float z=texture2D(tD,vU).r;vec4 q=uIV*vec4(vec3(vU,z)*2.-1.,1.);vec3 r=q.xyz/q.w-uC;float L=min(length(r),64.);vec3 d=normalize(r),S=vec3(0.);float T=1.,j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))),co=dot(d,normalize(uS)),ph=min(.32/pow(1.36-1.2*co,1.5)+.1,.8);
 for(int i=0;i<14;i++){float t=(float(i)+j)/14.,l=t*t*L,w=2.*t*L/14.;vec3 p=uC+d*l;if(p.y>26.)continue;float n=texture2D(tNo,p.xz*.012+vec2(uT*.004,p.y*.02)).b*.8+texture2D(tNo,p.xz*.045-vec2(uT*.009,p.y*.05)).b*.5,k=uDn*exp(-max(p.y,0.)*.17)*(.25+1.5*smoothstep(.3,.95,n))*w,li=1.;
  if(uHs>.5){vec4 s=uSM*vec4(p,1.);s.xyz/=s.w;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)li=step(s.z-.002,unpackRGBAToDepth(texture2D(tS,s.xy)));}
  float e=exp(-k);S+=T*(1.-e)*(uK*ph*li+uA);T*=e;}
 S*=uMx;T=1.-(1.-T)*uMx;
 for(int i=0;i<${N};i++){vec3 o=uL[i]-uC;float b=dot(d,o),h=sqrt(max(dot(o,o)-b*b,0.)+.22),f=max(0.,1.-h/6.5);S+=uQ[i]*(atan((L-b)/h)+atan(b/h))/h*f*f*(.016+uDn*.8);}
 gl_FragColor=vec4(S,T);}`});
    this.bl=new T3.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:this.vol.vertexShader,uniforms:{tC:{value:null},uD:{value:new T3.Vector2()}},fragmentShader:'varying vec2 vU;uniform sampler2D tC;uniform vec2 uD;void main(){vec4 c=texture2D(tC,vU)*.294;c+=(texture2D(tC,vU+uD*1.33)+texture2D(tC,vU-uD*1.33))*.353;gl_FragColor=c;}'})},
  faroles(tx,tz){const u=this.vol.uniforms,k=Cielo.out?Cielo.k:0;if(!((this.fn=(this.fn|0)+1)%8)||!this.fl){const L=[];for(const l of W.lamps){const d=Math.hypot(l[0]-tx,l[2]-tz);if(d<40)L.push([d,l])}L.sort((a,b)=>a[0]-b[0]);this.fl=L.slice(0,8)}
    for(let i=0;i<8;i++){const q=this.fl[i],c=u.uQ.value[i];if(!q||!k){c.setRGB(0,0,0);continue}u.uL.value[i].set(q[1][0],q[1][1]-.15,q[1][2]);c.set(q[1][3]).multiplyScalar(3.2*k*clamp((40-q[0])/16,0,1))}},
  // Lo llama FX.render antes de la composición
  pase(pass,w,h){const c=FX.comp.uniforms,on=this.on();c.uVo.value=on&&Cielo.out&&mode=='play'?1:0;c.uWi.value=on?1:0;if(!on)return;if(!this.vol)this.init();const q=w>>2,e=h>>2;if(this.rv.width!=q||this.rv.height!=e){this.rv.setSize(q,e);this.rv2.setSize(q,e);this.rw.setSize(w>>4,h>>4);this.rw2.setSize(w>>4,h>>4)}
    const bl=(a,b,x,y)=>{this.bl.uniforms.tC.value=a.texture;this.bl.uniforms.uD.value.set(x/b.width,y/b.height);pass(this.bl,b)};
    bl(FX.ra,this.rw,1,0);bl(this.rw,this.rw2,0,1);bl(this.rw2,this.rw,2,0);bl(this.rw,this.rw2,0,2);c.tW.value=this.rw2.texture;if(!c.uVo.value)return;
    const u=this.vol.uniforms,dy=1-Cielo.k;u.tS.value=moon.shadow.map?.texture||null;u.uHs.value=u.tS.value?1:0;u.uC.value.copy(cam.position);u.uS.value.copy(moon.position).sub(moon.target.position);u.uK.value.copy(moon.color).multiplyScalar(moon.intensity*(.62+1.3*dy)*(1-.55*Cielo.nb));u.uA.value.copy(scene.fog.color).multiplyScalar(.5);
    u.uMx.value=clamp(.17+.17*Cielo.k+.24*Cielo.fo+.06*Cielo.r,0,.6);u.uDn.value=.0035+.0075*Cielo.k+.022*Cielo.fo+.007*Cielo.r;cam.getWorldDirection(V);const k=Math.min(30,Math.max(6,-cam.position.y/(V.y||-.01)));this.faroles(cam.position.x+V.x*k,cam.position.z+V.z*k);pass(this.vol,this.rv);bl(this.rv,this.rv2,1,0);bl(this.rv2,this.rv,0,1);c.tV.value=this.rv.texture},
  tick(){const u=this.u,o=Cielo.out,C=this.c||(this.c=new THREE.Color());LZU.uLo.value=this.on()?1:0;u.uT.value=time;this.tex();if(Cielo.u){if(o){u.rTop.value.copy(Cielo.u.uTop.value);u.rHor.value.copy(Cielo.u.uHor.value)}else{u.rTop.value.set('#2a2438');u.rHor.value.set('#6a4a5a')}}
    // la luz de borde: de día el cielo, de noche el sodio de la calle, en la cabina el color del show
    const r=LZU.uLr.value;if(typeof Gira!='undefined'&&Gira.S)r.set(Gira.S.g.c).multiplyScalar(1.1);else if(!o)r.set('#c88a6a').multiplyScalar(.6);else r.copy(u.rHor.value).multiplyScalar(.9).lerp(C.set('#ffa860').multiplyScalar(.75),Cielo.k*.75)}};
// 5. Sombras: primero se busca qué tan lejos está lo que tapa, y según eso el borde sale nítido (pegado al piso) o abierto
{const C=THREE.ShaderChunk,k='shadowmap_pars_fragment',s=C[k],a=s.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',a);if(a>0&&b>a)C[k]=s.slice(0,a)+`#if defined( SHADOWMAP_TYPE_PCF )
 vec2 ts=vec2(1.)/shadowMapSize;float ig=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))),bd=0.,bn=0.;
 for(int i=0;i<5;i++){float f=float(i),g=f*2.39996+ig;float dd=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(g),sin(g))*sqrt((f+.5)/5.)*ts*4.5));if(dd<shadowCoord.z){bd+=dd;bn+=1.;}}
 if(bn>.5){float pe=clamp(.7+(shadowCoord.z-bd/bn)*60.*shadowRadius,.7,2.6*shadowRadius);shadow=0.;for(int i=0;i<10;i++){float f=float(i),g=f*2.39996+ig;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(g),sin(g))*sqrt((f+.5)/10.)*ts*pe,shadowCoord.z);}shadow*=.1;}
 `+s.slice(b)}
{const mk=Urbe.make;Urbe.make=function(){const m=mk.call(this);Luz.pared(m);return m};const mm=makeMats;makeMats=function(){mm();Luz.agua(W.mats.water)};const ct=Cielo.tick;Cielo.tick=function(dt){ct.call(this,dt);Luz.tick()};
  const op=WIN.opts;WIN.opts=function(){const r=op.call(this);r[1]=r[1].replace('<h3>Ambiente</h3>',()=>`<h3>Luz</h3><div class="row"><button class="ch ${OPT.lz!==0?'on':''}" data-lz="1">De cine</button><button class="ch ${OPT.lz!==0?'':'on'}" data-lz="0">Simple, para compus lentas</button></div><p>De cine suma niebla con volumen, relieve en las paredes, reflejos y luz en el agua, y luz de borde en la gente. No corre en calidad Baja.</p><h3>Ambiente</h3>`);return r}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-lz]');if(!b)return;OPT.lz=+b.dataset.lz;sOpt();ui.draw()});
