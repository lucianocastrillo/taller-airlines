// Ciudad nueva (A): la ciudad como un afiche callejero que se mueve, serigrafiado y con aerosol.
// Pocas tintas por hora (sol blanco de siesta, naranja de atardecer sobre las sierras, sodio y violeta de noche, verde mojado de tormenta),
// contorno de tinta que respira, sombras pintadas con rayado, trama de puntos y grano de papel sólo en las sombras y el cielo.
// Lo mismo pasa sobre la gente, los perros y los autos, así parece todo del mismo dibujante. Sólo cambia cómo se ve.
const Tinta={
  INK:[29,21,23],
  // serigrafía sobre los dibujos de la ciudad: la luz en pocos escalones, contorno grueso y desparejo donde cambia el color
  print(c,lv=5,th=34){const g=c.getContext('2d',{willReadFrequently:true}),w=c.width,h=c.height,d=g.getImageData(0,0,w,h),a=d.data,L=new Float32Array(w*h),Q=new Float32Array(w*h),I=this.INK;
    for(let i=0;i<w*h;i++){const o=i*4,l=(a[o]*.3+a[o+1]*.59+a[o+2]*.11)/255;L[i]=l;const q=Math.round(l*lv)/lv,s=l>.01?Math.min(2.2,(q*.75+l*.25)/l):1;Q[i]=q;for(let k=0;k<3;k++)a[o+k]=Math.min(255,a[o+k]*s)}
    const q0=(x,y)=>Q[((y+h)%h)*w+(x+w)%w],at=(x,y)=>(q0(x,y)*4+q0(x+1,y)+q0(x-1,y)+q0(x,y+1)+q0(x,y-1))/8;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const gx=at(x+1,y)-at(x-1,y),gy=at(x,y+1)-at(x,y-1),e=Math.hypot(gx,gy)*255,wob=HSH(x*.13|0,y*.11|0,5);
      if(e>th*(.75+wob*.6)){const o=(y*w+x)*4,k=Math.min(1,(e-th*.6)/th)*(.7+.25*wob);for(let j=0;j<3;j++)a[o+j]=a[o+j]*(1-k)+I[j]*k}}
    // pincel seco: vetas cortas que siguen la pared, apenas más oscuras
    for(let y=0;y<h;y++){const r=HSH(y,w,7);if(r<.82)continue;const x0=HSH(y,h,8)*w|0,n=8+HSH(w,y,9)*w*.3|0;for(let x=x0;x<x0+n;x++){const o=(y*w+(x%w))*4;for(let j=0;j<3;j++)a[o+j]*=.9}}
    g.putImageData(d,0,0)},
  // la luz de los faroles es una forma dibujada: dos anillos de color plano con el borde salpicado
  pool(c){const g=c.getContext('2d'),n=c.width,m=n/2;g.clearRect(0,0,n,n);for(const[r,a]of[[1,.13],[.62,.3],[.3,.55]]){g.fillStyle=`rgba(255,170,80,${a})`;g.beginPath();for(let i=0;i<=40;i++){const t=i/40*6.283,q=m*r*(.92+.08*HSH(i,r*9,3));g.lineTo(m+Math.cos(t)*q,m+Math.sin(t)*q)}g.fill()}
    for(let i=0;i<160;i++){const t=HSH(i,1,4)*6.283,q=m*(.85+.15*HSH(i,2,4));g.fillStyle='rgba(255,170,80,.25)';g.fillRect(m+Math.cos(t)*q,m+Math.sin(t)*q,2,2)}},
  // tintas por hora: sombra, medio, luz (en el color de pantalla)
  PAL:{siesta:['#1f4a63','#e6cf9e','#fffdf4'],tarde:['#3a1d55','#e0703f','#ffe0a6'],noche:['#140c2c','#5b3a86','#ffb85a'],tormenta:['#0b2a22','#3f7a5c','#cfe8c0'],mojada:['#03211a','#2c7052','#c4f2b0']},st:0,
  C:{},ink(){const h=Cielo.dome&&Cielo.out?Cielo.h():22,P=this.PAL,C=this.C,cl=x=>Math.max(0,Math.min(1,x));
    if(!C.s){for(const k in P)C[k]=P[k].map(c=>new THREE.Color(c));C.s=[new THREE.Color(),new THREE.Color(),new THREE.Color()]}
    const nt=Cielo.out?cl(Cielo.k*1.25-.15):1,ts=Math.max(Math.exp(-(((h-19.4)/1.1)**2)),Math.exp(-(((h-6.7)/.8)**2)))*(1-nt*.5),st=Cielo.out?cl(Cielo.r*1.3+Cielo.nb*.35):0;
    for(let i=0;i<3;i++){const o=C.s[i].copy(C.siesta[i]).lerp(C.noche[i],nt).lerp(C.tarde[i],ts).lerp(C.tormenta[i],st*.8).lerp(C.mojada[i],st*nt)}this.st=st*nt;return C.s},
  // pincel de la ciudad: sombra rayada que tiembla cuatro veces por segundo, grano de pincel en lo iluminado
  GLSL:`float uh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float un(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(uh(i),uh(i+vec2(1.,0.)),f.x),mix(uh(i+vec2(0.,1.)),uh(i+vec2(1.,1.)),f.x),f.y);}
vec3 urbeTinta(vec3 o,vec3 b,vec3 e,vec3 w,vec3 ld,vec3 li){
 vec3 wn=normalize(cross(dFdx(w),dFdy(w))),an=abs(wn);vec2 p=an.y>.6?w.xz:an.x>an.z?w.zy:w.xy;
 float bt=floor(uTi*4.),sd=dot(ld,vec3(.3,.59,.11))/(dot(ld+li,vec3(.3,.59,.11))+1e-4),sh=1.-smoothstep(.1,.28,sd);
 float fw=clamp(1.-length(fwidth(p))*3.,0.,1.),gr=un(p*2.3+bt*3.1)*.55+un(p*9.+vec2(bt))*.45;
 float hx=(p.x+p.y)*3.4+(un(p*.9+bt*1.7)-.5)*.9,ha=smoothstep(.42,.5,abs(fract(hx)-.5))*fw;
 o*=1.-sh*ha*.07;o*=mix(1.,.94+.1*gr,.6*fw);
 return o+e*.0;}`,
  // el afiche: tinta gruesa que respira, luz en escalones con las tintas de la hora, trama de puntos y grano en sombras y cielo
  COMP:`{float dz=texture2D(tD,vU).r;bool sky=dz>.99999;float bt=floor(uUT*4.);
 float L0=dot(g,vec3(.3,.59,.11));
 {vec2 jo=(vec2(fract(sin(dot(floor(vU*40.)+bt,vec2(12.9,78.2)))*43758.5),fract(sin(dot(floor(vU*40.)-bt,vec2(39.3,11.1)))*43758.5))-.5)*uTi*1.6;
  float w0=1./lin(texture2D(tD,vU+jo).r),k=0.;for(int i=0;i<4;i++){float an=float(i)*.785;vec2 d=vec2(cos(an),sin(an))*uTi*1.7;float a=1./lin(texture2D(tD,vU+jo+d).r),b=1./lin(texture2D(tD,vU+jo-d).r);k=max(k,(2.*w0-a-b)/w0);}
  k=smoothstep(.03,.09,k)*(1.-smoothstep(45.,100.,1./w0));g=mix(g,uK0*.35,k*.9);}
 g=clamp((g-.45)*1.18+.45,0.,1.);float L=dot(g,vec3(.3,.59,.11)),lq=floor(L*4.+.5)/4.,Lp=mix(L,lq,uPo),sat=max(g.r,max(g.g,g.b))-min(g.r,min(g.g,g.b));
 vec3 gp=g*(Lp/max(L,.002)),rp=Lp<.5?mix(uK0,uK1,Lp*2.):mix(uK1,uK2,Lp*2.-1.);
 g=mix(gp,rp*mix(vec3(1.),gp/max(Lp,.002),.35),uMx*(1.-clamp(sat*1.4,0.,.8)*(1.-smoothstep(.42,.75,uMx)*.6)));
 float px=uPx*4.5;vec2 hp=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/px;float dd=length(fract(hp)-.5),pg=fract(sin(dot(floor(gl_FragCoord.xy/max(1.,uPx*1.5)),vec2(12.9898,78.233)))*43758.5453);
 if(sky){float t=smoothstep(.5,0.,vU.y-.35)*.55+.12;g=mix(g,g*.86+uK0*.08,step(dd,.5*sqrt(t))*.55);g*=1.-pg*.06;}
 else{float dk=1.-smoothstep(.1,.36,Lp);g=mix(g,g*.55+uK0*.25,step(dd,.6*sqrt(dk))*dk*.75);g*=1.-pg*.09*dk;}}
`,
  // el cielo pintado: el degradé en franjas, nubes de borde duro y las sierras con contorno
  sky(m){m.fragmentShader=m.fragmentShader.replace('pow(clamp(y*1.25,0.,1.),.55)','floor(pow(clamp(y*1.25,0.,1.),.55)*5.+.5)/5.')
    .replace('k=smoothstep(e,e+.07,f)*smoothstep(.015,.14,y),k2=smoothstep(e+.1,e+.17,f)','k=smoothstep(e,e+.012,f)*step(.04,y),k2=smoothstep(e+.13,e+.14,f)')
    .replace('c=mix(c,uHor,uF*(1.-smoothstep(0.,.5,y))*.9);','if(abs(y-m)<.0035&&y>m2||abs(y-m2)<.0035)c=vec3(.11,.08,.1);c=mix(c,uHor,uF*(1.-smoothstep(0.,.5,y))*.9);');m.needsUpdate=true},
};
Urbe.GLSL=Tinta.GLSL;
// autos y cabina con el mismo pincel: luz en escalones y el rayado de la ciudad sobre la chapa
Tinta.uT={value:0};
Tinta.car=function(m){if(!m||m.uTc||m.isMeshBasicMaterial)return m;m.uTc=1;const ob=m.onBeforeCompile,k0=m.customProgramCacheKey();
  m.onBeforeCompile=function(s,r){ob&&ob.call(this,s,r);s.uniforms.uTi=Tinta.uT;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vUtw;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvUtw=(modelMatrix*q).xyz;}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTi;varying vec3 vUtw;\n'+Tinta.GLSL).replace('#include <opaque_fragment>','{float L=dot(outgoingLight,vec3(.3,.59,.11)),q=L<.16?.1:L<.42?.3:L<.78?.6:.92;outgoingLight=mix(outgoingLight,outgoingLight*q/max(L,.002),.16);outgoingLight=urbeTinta(outgoingLight,diffuseColor.rgb,totalEmissiveRadiance,vUtw,reflectedLight.directDiffuse,reflectedLight.indirectDiffuse);}\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>k0+'|tc';m.needsUpdate=true;return m};
{const mm=Manejo.mat;Manejo.mat=function(...a){return Tinta.car(mm.apply(this,a))}}
{const ms=Manejo.mats;Manejo.mats=function(...a){const f=!this.M,M=ms.apply(this,a);if(f&&M)Tinta.car(M.trim);return M}}
{const cp=Cars.put;Cars.put=function(...a){const o=cp.apply(this,a);Tinta.car(this.mat);Tinta.car(this.glass);return o}}
{const cm=Cabina.mats;Cabina.mats=function(...a){const M=cm.apply(this,a);Tinta.car(M.in);Tinta.car(M.lin);return M}}
{const mm=makeMats;makeMats=function(){mm();const M=W.mats;for(const k of['centro','brick','casa','deco','colonial','modern','piedra','shop','road','walk','grass','awn'])if(M[k]?.map?.image?.getContext){Tinta.print(M[k].map.image,k=='road'||k=='walk'||k=='grass'?4:5,k=='grass'?60:34);M[k].map.needsUpdate=true}
  if(W.poolTex){Tinta.pool(W.poolTex.image);W.poolTex.needsUpdate=true}}}
{const fi=FX.init;FX.init=function(...a){fi.apply(this,a);const m=this.comp;Object.assign(m.uniforms,{uUT:{value:0},uPx:{value:1},uPo:{value:.6},uMx:{value:.42},uK0:{value:new THREE.Color()},uK1:{value:new THREE.Color()},uK2:{value:new THREE.Color()}});
  m.fragmentShader=m.fragmentShader.replace('uniform vec4 uCa;','uniform vec4 uCa;uniform float uUT,uPx,uPo,uMx;uniform vec3 uK0,uK1,uK2;').replace('gl_FragColor=vec4(g,1.);}',Tinta.COMP+'gl_FragColor=vec4(g,1.);}');m.needsUpdate=true}}
{const r=FX.render;FX.render=function(...a){const u=this.comp?.uniforms;if(u?.uK0){const k=Tinta.ink();u.uK0.value.copy(k[0]);u.uK1.value.copy(k[1]);u.uK2.value.copy(k[2]);u.uUT.value=time;Tinta.uT.value=time;u.uMx.value=.42+.33*Tinta.st;u.uPx.value=Math.max(1,R.getDrawingBufferSize(Tinta.v2||(Tinta.v2=new THREE.Vector2())).y/720)}return r.apply(this,a)}}
{const ci=Cielo.init;Cielo.init=function(...a){ci.apply(this,a);Tinta.sky(this.dome.material)}}
