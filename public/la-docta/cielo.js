// El cielo: hora, clima y todo lo que cambia con eso (luces, niebla, faroles, asfalto, sonido de fondo).
// Sale del reloj, así todos los conectados ven la misma hora y el mismo clima. Un día dura 48 minutos y el clima cambia cada 9.
// En raids, interiores y el título queda la noche de siempre: esas luces están pensadas para eso.
const CDIA=48*60,CSLOT=9*60,CLIM={claro:['Despejado',0,0,0],nubes:['Nublado',.75,0,0],garua:['Garuando',.85,.55,.1],tormenta:['Tormenta',1,1,.25],niebla:['Niebla',.6,0,1]};
// hora, cielo arriba, horizonte, niebla, luz de cielo, luz de piso, fuerza, sol o luna, fuerza, faroles
const CKEY=[[0,'#0d0a22','#3a2650','#2a1d38','#b7a8ff','#5a3a3a',1.3,'#c4ceff',2.3,1],[5.2,'#1c1840','#5a3a66','#3a2848','#b7a8ff','#5a3a3a',1.3,'#c4ceff',2.1,1],[6.6,'#5a5aa0','#ffa67a','#b57a80','#ffd0c0','#6a4a4a',1.55,'#ffb080',2.2,.55],[8.2,'#4d94de','#ffe0b8','#b9cfdc','#e4efff','#8a7560',1.75,'#ffe6c0',2.7,.06],[13,'#2f82da','#bfe2f6','#b4d6ea','#e2f0ff','#94846a',1.9,'#fff4dc',3,0],[17.2,'#3f7ed0','#ffdca0','#d0c4b4','#fff0dc','#8a7058',1.75,'#ffdca0',2.9,.05],[19.2,'#4a3a8a','#ff8648','#b8646a','#ffc0a8','#6a4048',1.45,'#ff9850',2.7,.6],[20.6,'#1e1844','#7a3a66','#46304e','#c0a8f0','#5a3a40',1.3,'#c0b8f0',2,1],[24,'#0d0a22','#3a2650','#2a1d38','#b7a8ff','#5a3a3a',1.3,'#c4ceff',2.3,1]];
const Cielo={c:[0,.0],r:0,nb:0,fo:0,k:1,fl:0,out:0,slot:-1,ho:null,cl:null,
  now:()=>Date.now()/1000,
  h(){return this.ho??(this.now()/CDIA*24+20)%24},
  kind(i){const x=Math.imul((i|0)^0x5bd1,2654435761)>>>0,v=(x^x>>>13)%100;return v<48?'claro':v<68?'nubes':v<84?'garua':v<92?'tormenta':'niebla'},
  w(){return this.cl||this.kind(Math.floor(this.now()/CSLOT))},
  txt(){const h=this.h(),m=Math.floor(h%1*6)*10;return`${String(h|0).padStart(2,'0')}:${String(m).padStart(2,'0')} · ${CLIM[this.w()][0]}`},
  init(){const M=W.mats;this.base=['centro','brick','casa','deco','colonial','modern','shop','sign','sign2','neon','name'].filter(k=>M[k]?.emissive).map(k=>[M[k],M[k].emissiveIntensity]);this.pool=M.pool.opacity;this.halo=scene.children.find(o=>o.isPoints&&o.material.map==W.poolTex);
    this.A=new THREE.Color();this.B=new THREE.Color();
    this.u={uT:{value:0},uTop:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uSun:{value:new THREE.Vector3()},uSc:{value:new THREE.Color()},uN:{value:1},uC:{value:0},uF:{value:0}};
    this.dome=new THREE.Mesh(new THREE.SphereGeometry(84,40,24),new THREE.ShaderMaterial({uniforms:this.u,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 vD;uniform float uT,uN,uC,uF;uniform vec3 uTop,uHor,uSun,uSc;
float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+3.)*.27+n2(p*4.3+7.)*.15+n2(p*8.7)*.08;}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
void main(){vec3 d=normalize(vD);float y=d.y,az=atan(d.x,d.z);vec3 c=mix(uHor,uTop,pow(clamp(y*1.25,0.,1.),.55));float al=1.;
 vec2 sp=vec2(az*38.,y*62.);vec2 sc=floor(sp);float s=h2(sc),tw=.6+.4*sin(uT*2.+s*90.);if(s>.965&&y>.05){float r=length(fract(sp)-.5);c+=vec3(1.,.95,.85)*uN*(1.-uC)*tw*smoothstep(.16+.2*(s-.965)*20.,.0,r)*smoothstep(.05,.3,y);}
 float sd=dot(d,normalize(uSun));vec3 su=uSc*(1.-uC*.8);c+=su*pow(max(sd,0.),24.)*.35*(1.-uN*.6);float disc=smoothstep(.9965,.9972,sd);float cr=uN>.5?smoothstep(.9972,.9962,dot(d,normalize(uSun+vec3(.035,.02,0.)*length(uSun)))):1.;c=mix(c,uN>.5?vec3(1.,.97,.86):vec3(1.,.93,.7)*1.2,disc*cr*(1.-uC*.9));
 if(y>.015){vec2 p=d.xz/(y+.12)*1.1+vec2(uT*.012,uT*.004);float f=fb(p),e=mix(.56,.2,uC),k=smoothstep(e,e+.07,f)*smoothstep(.015,.14,y),k2=smoothstep(e+.1,e+.17,f);vec3 lit=mix(uHor*1.05+uSc*.12,vec3(1.)*max(max(uTop.r,uTop.g),uTop.b)*1.15+uSc*.14,.45*(1.-uN)),sh=mix(uTop,uHor,.45)*(.95-.35*uC);c=mix(c,mix(sh,lit,k2*.8+.2),k*.92);}
 float m=.075+.05*n1(az*2.2+4.)+.022*n1(az*7.)+.008*n1(az*22.),m2=.03+.035*n1(az*3.4+11.)+.012*n1(az*13.);m*=.55+.45*smoothstep(-1.,.4,sin(az+1.2));
 if(y<m)c=mix(uTop*.55+uHor*.25,uHor,.45+.3*uF);if(y<m2){c=mix(uTop*.3+uHor*.14,uHor,.2+.4*uF);vec2 q=vec2(az*150.,y*260.);if(uN>.3&&h2(floor(q))>.86&&y>.0&&y<m2-.01)c+=vec3(1.,.75,.4)*.7*uN*step(length(fract(q)-.5),.3);}
 c=mix(c,uHor,uF*(1.-smoothstep(0.,.5,y))*.9);gl_FragColor=vec4(c,al);
 #include <colorspace_fragment>
}`}));this.dome.renderOrder=-20;this.dome.frustumCulled=false;scene.add(this.dome);
    // pétalos de jacarandá y hojas, llevados por el viento en el shader
    const N=260,p=[],s=[];for(let i=0;i<N;i++){p.push(Math.random()*44,Math.random()*9,Math.random()*44);s.push(Math.random())}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('s',new THREE.Float32BufferAttribute(s,1));
    this.pet=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:this.u.uT,uC:{value:new THREE.Vector3()},uL:{value:1},uA:{value:new THREE.Color('#b48ae0')},uB:{value:new THREE.Color('#d8a04a')},uP:{value:1}},vertexShader:'attribute float s;uniform float uT,uP;uniform vec3 uC;varying float vS,vR;void main(){vec3 p=position;p.y=mod(p.y-uT*(.35+s*.4),9.);p.x+=uT*(.5+s*.5)+sin(uT*1.3+s*40.)*.7;p.z+=sin(uT*.9+s*70.)*.8;p.x=uC.x+mod(p.x-uC.x,44.)-22.;p.z=uC.z+mod(p.z-uC.z,44.)-22.;vS=s;vR=uT*(1.+s*3.)+s*50.;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uP*(.10+s*.07)/max(.6,-m.z);}',fragmentShader:'uniform vec3 uA,uB;uniform float uL;varying float vS,vR;void main(){vec2 q=gl_PointCoord-.5;float c=cos(vR),n=sin(vR);q=vec2(c*q.x-n*q.y,n*q.x+c*q.y);q.y*=1.6+abs(sin(vR*1.7))*2.;if(dot(q,q)>.22)discard;gl_FragColor=vec4(mix(uA,uB,step(.72,vS))*uL,1.);\n#include <colorspace_fragment>\n}'}));this.pet.frustumCulled=false;scene.add(this.pet)},
  pal(h){let i=0;while(CKEY[i+1][0]<h)i++;const a=CKEY[i],b=CKEY[i+1],k=(h-a[0])/(b[0]-a[0]),u=k*k*(3-2*k),n=j=>a[j]+(b[j]-a[j])*u,c=(j,o)=>o.set(a[j]).lerp(this.A.set(b[j]),u);return{n,c}},
  // Vuelve a la noche de siempre: adentro, en las raids y en el título
  night(){this.out=0;scene.fog.color.set('#2a1d38');scene.background.set('#2a1d38');FX.sky.color.set(0xb7a8ff);FX.sky.groundColor.set(0x5a3a3a);moon.color.set(0xc4ceff);FX.sky.intensity=OPT.q?1.3:1.75;moon.intensity=OPT.q?2.3:1.5;warm.intensity=60;this.lamps(1);Primera.lens();this.dome.visible=this.pet.visible=false;this.snd(0)},
  lamps(k){if(Math.abs((this.lk??-1)-k)<.004)return;this.lk=k;for(const[m,b]of this.base)m.emissiveIntensity=b*(.06+.94*k);W.mats.glow.color.setScalar(.5+.5*k);W.mats.pool.opacity=this.pool*k;if(this.halo)this.halo.material.opacity=.75*k},
  sun(h){const d=h>6&&h<20,a=d?(h-6)/14*Math.PI:((h+4)%24-0)/10*Math.PI;return this.u.uSun.value.set(-Math.cos(a)*.9,Math.max(.12,Math.sin(a)*.8),.55)},
  tick(dt){if(!this.dome){if(!FX.sky)return;this.init();this.night()}const o=mode=='play'&&!T&&!In.r&&!me.cine;if(!o){if(this.out)this.night();return}
    const w=CLIM[this.w()],q=this.out?Math.min(1,dt/14):1;this.out=1;this.nb+=(w[1]-this.nb)*q;this.r+=(w[2]-this.r)*q;this.fo+=(w[3]-this.fo)*q;const h=this.h(),p=this.pal(h),u=this.u,nb=this.nb,day=1-p.n(9);u.uT.value=time;
    p.c(1,u.uTop.value);p.c(2,u.uHor.value);const fg=p.c(3,scene.fog.color),gr=this.B.set('#8a90a0').multiplyScalar(.12+.88*day);u.uTop.value.lerp(gr,nb*.72);u.uHor.value.lerp(gr,nb*.6);fg.lerp(gr,nb*.55);scene.background.copy(fg);
    p.c(4,FX.sky.color);p.c(5,FX.sky.groundColor);p.c(7,moon.color);p.c(7,u.uSc.value);const lo=OPT.q?0:1,rl=REAL&&!lo?1:0;FX.sky.intensity=(p.n(6)*(1+day*.85)+lo*.4)*(1-.2*rl);moon.intensity=p.n(8)*(1+day*.35)*(1+.28*rl)*(1-.66*nb*day-.3*nb*(1-day))*(lo?.68:1);
    const kl=clamp(p.n(9)+nb*.45*day,0,1);this.k=kl;this.lamps(kl);warm.intensity=60*(.12+.88*kl)*(Primera.on?.35:1);u.uN.value=1-day;u.uC.value=nb;u.uF.value=this.fo;this.sun(h);
    // la sombra sigue al sol: FX.render le suma esto a lo que mira la cámara
    const s=u.uSun.value,y=Math.max(.5,s.y);this.dir=[s.x*34/y*.62,34,Math.max(12,s.z*34)];
    // rayos
    if(this.r>.8&&Math.random()<dt/11){this.fl=1;this.tr=rnd(.4,2.2)}if(this.fl>0){this.fl-=dt*2.6;const f=Math.max(0,this.fl)*(Math.sin(time*50)>-.3?1:.3);FX.sky.intensity+=f*2.4;u.uHor.value.lerp(this.A.set('#dfe6ff'),f*.7)}if(this.tr>0&&(this.tr-=dt)<=0&&AU.on){const t=AU.c.currentTime;AU.n(t,2.2,.5,110,.6,'lowpass');AU.n(t+.12,1.4,.35,220,.5,'lowpass')}
    const f=1-.72*this.fo-.12*nb;scene.fog.near=(Primera.on||Manejo.on?26:OPT.view?80:46)*f;scene.fog.far=(Manejo.on?125:Primera.on?88:OPT.view?150:105)*(1-.45*this.fo);
    this.dome.visible=true;this.dome.position.copy(cam.position);const z=me.zone,pt=this.r<.2&&OPT.q>0&&['plaza','parque','nueva','jardin','guemes','cerro','costanera','uni','canada'].includes(z);this.pet.visible=pt;if(pt){const U=this.pet.material.uniforms;U.uC.value.set(me.x,0,me.z);U.uL.value=.35+.65*day;U.uP.value=VH*R.getPixelRatio()/2/Math.tan(cam.fov*Math.PI/360)}
    const R0=W.mats.road,v=clamp(this.r*1.6,0,1);R0.color.setScalar(1-.28*v);R0.shininess=(L3.on()?26:55)+40*v;R0.specular.set(L3.on()?0x12100f:0x5a4a42).lerp(this.A.set(day>.5?0x8a96a6:0xc08a60),v);
    this.snd(dt);if((this.ut=(this.ut||0)-dt)<=0){this.ut=1;const e=$('#hz');if(e)e.textContent=this.txt()}},
  // Lluvia, grillos de noche y pájaros de día, bajito
  snd(dt){if(!AU.on)return;const A=AU.c;if(!this.rg){const s=A.createBufferSource(),b=A.createBiquadFilter(),g=this.rg=A.createGain();s.buffer=AU.nb;s.loop=true;b.type='highpass';b.frequency.value=1400;g.gain.value=0;s.connect(b);b.connect(g);g.connect(AU.sg);s.start()}this.rg.gain.setTargetAtTime(this.out&&dt?this.r*.09:0,A.currentTime,.8);if(!dt||!this.out||(this.st=(this.st||2)-dt)>0)return;const t=A.currentTime,day=this.k<.4;this.st=day?rnd(2.5,8):rnd(.9,2.2);if(this.r>.3)return;if(day){const n=2+Math.random()*4|0,f=rnd(2400,3600);for(let i=0;i<n;i++)AU.o(f*rnd(.95,1.1),t+i*.13,.09,.03,'sine',f*rnd(1.1,1.35))}else for(let i=0;i<3;i++)AU.o(4300,t+i*.055,.035,.014,'sine')}};
Object.defineProperty(FX,'wet',{get:()=>Cielo.r>.18});
{const d=document.createElement('div');d.id='hz';d.style.cssText='font-size:13px;font-weight:600;text-shadow:0 1px 3px #000,0 0 4px #000;opacity:.92';$('#mm').append(d)}
