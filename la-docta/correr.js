// Correr manteniendo Shift, y todo lo que le pasa al cuerpo visto desde los ojos.
// Shift: apretado y caminando, corrés (gasta aire). Dos toques: rodás; si venías corriendo, te deslizás. Quieto: te cubrís, como siempre.
// Ojos: cada movimiento tiene su versión de primera persona. La cabeza baja, se inclina y mira a donde miraría, y los brazos hacen lo suyo.
const Correr={on:0,a:1,k:1,u:0,tq:0,
  // cuánto más rápido voy. Caminar es un poco más lento que antes y correr bastante más
  f(){return this.k},
  puede(){return mode=='play'&&me&&me.dv&&!me.dead&&!me.drive&&!me.ride&&!me.roll&&!me.dash&&!me.hold&&!Gua.on&&!me.a.seated&&!Ruedas.on&&!Vivo.E&&this.sin!=1},
  tick(dt){if(!me?.a)return;const joyR=isTouch&&Math.hypot(joy.x||0,joy.y||0)>.93,w=(keys.Shift||joyR)&&this.puede()?1:0;if(!w&&!keys.Shift&&!joyR)this.sin=0;this.on=w;const peli=mobs.some(m=>m.agg&&m.a&&m.st!='dead'&&dist(m,me)<16);this.a=clamp(this.a+(w?(peli?-dt/7.5:-dt/26):dt/(me.dv?5:3)),0,1);if(this.a<=0&&w){this.sin=1;this.on=0;if(me.a)log('Te quedaste sin aire.','y')}
    const t=this.on?(Mira.on&&!Primera.on?1.18:1.5):Mira.on?.86:.94;this.k+=(t-this.k)*Math.min(1,dt*(this.on?5:9));this.u+=((this.on&&me.mv>.3?1:0)-this.u)*Math.min(1,dt*7);if(this.on&&me.auto)me.auto=0},
  // La tecla: el primer toque no hace nada más que largarte a correr; el segundo, seguido, rueda o desliza
  tecla(){const n=performance.now(),d=n-this.tq;this.tq=n;if(d>340||Gua.on||Pelota.tm>=0)return;this.tq=0;if(Correr.u>.25&&me.dv&&Vivo.desliza())return;roll()},
  hud(){if(this.a>.985||mode!='play'||me.cine||me.drive)return;const x=VW/2,y=Primera.on||Mira.on?VH/2+64:proj(me.x,-.1,me.z).y+12,w=74;ox.fillStyle='rgba(12,10,16,.75)';ox.beginPath();ox.moveTo(x-w/2+4,y);ox.lineTo(x+w/2+4,y);ox.lineTo(x+w/2-4,y+6);ox.lineTo(x-w/2-4,y+6);ox.fill();const q=w*this.a;ox.fillStyle=this.sin?'#ff2f45':'#f3efe4';ox.beginPath();ox.moveTo(x-w/2+4,y);ox.lineTo(x-w/2+4+q,y);ox.lineTo(x-w/2-4+q,y+6);ox.lineTo(x-w/2-4,y+6);ox.fill()}};
const Ojos={run:0,s:{h:0,p:0,z:0,b:0,f:0,l:0},g:0,
  // Brazos: qué clip toca y en qué momento. Los que no son gesto ni golpe
  clips(){const{mano:M,mk}=Actua,V=[.8,.6,0],L=[.2,.2,0];return{
    rueda:mk(1,[[0,{r:M(.34,.86,.72,.6),l:M(.3,.86,.72,.6),w:V,m:'abierta'}],[.26,{r:M(.24,.56,.98,.3),l:M(.24,.56,.98,.3),w:[-.5,0,0],m:'palma'},'o'],[.5,{r:M(.1,.6,.5,1.3),l:M(.1,.56,.5,1.3),w:V,m:'puno'}],[.78,{r:M(.16,.74,.52,1.1),l:M(.14,.7,.52,1.1)}],[1,{r:M(.34,.76,.7,.55),l:M(.2,.82,.7,.55),w:V}]]),
    desliza:mk(1.2,[[0,{r:M(.34,.86,.6,.8),l:M(.5,.6,.5,.6),w:V,m:['puno','palma']}],[.16,{r:M(.4,.96,.62,.9),l:M(.74,.5,.42,.35),w:V},'o'],[1.2,{r:M(.4,.92,.62,.9),l:M(.72,.54,.44,.35)}]]),
    salta:mk(.8,[[0,{r:M(.34,.6,.6,.7),l:M(.34,.6,.6,.7),w:V,m:'puno'}],[.2,{r:M(.42,1.06,.66,.8),l:M(.46,1.02,.66,.8),w:L,m:'abierta'},'o'],[.8,{r:M(.5,.94,.66,.7),l:M(.54,.9,.66,.7)}]]),
    molino:mk(1,[[0,{r:M(.3,.84,.7,.6),l:M(.3,.84,.7,.6),w:V,m:'puno'}],[.4,{r:M(.7,.92,.72,.3),l:M(.05,.82,.7,.9)},'o'],[1,{r:M(.05,.84,.72,.9),l:M(.7,.9,.7,.3)}]],{loop:1}),
    cubre:mk(1,[[0,{r:M(.3,.82,.6,1),l:M(.2,.88,.56,1),w:L,m:'palma'}],[1,{r:M(.34,.76,.62,.9),l:M(.24,.82,.58,.95)}]]),
    hielo:mk(.5,[[0,{r:M(.14,.78,.5,1.2),l:M(.1,.74,.48,1.2),w:V,m:'puno'}],[.25,{r:M(.15,.785,.5,1.2),l:M(.09,.745,.48,1.2)}]],{loop:1}),
    zafa:mk(.4,[[0,{r:M(.26,.8,.66,.8),l:M(.26,.8,.66,.8),w:V,m:'garra'}],[.2,{r:M(.16,.9,.74,.7),l:M(.34,.74,.62,.9)}]],{loop:1})}},
  cual(){const E=Vivo.E;if(me.roll)return['rueda',Math.min(1,me.roll.t/ROLL.t)];if(Vivo.D)return['desliza',Vivo.D.t];if(E?.k=='suelo')return['cubre',Math.min(1,E.T-E.t)];if(E?.k=='hielo')return['hielo',time];if(E?.k=='agarre')return['zafa',time];if(me.a.spin>0)return['molino',time*2.2];if(Vivo.aire&&!(me.a.atk>0))return['salta',Vivo.t||0];return null},
  // Se aplica después de la cámara de siempre
  cam(dt){if(!Primera.on||mode!='play'||me.drive||me.ride)return;const S=this.s,f=OPT.yaw+Math.PI,E=Vivo.E,D=Vivo.D,T0={h:0,p:0,z:0,b:0,f:0,l:0};let v=14,hp=0,hz=0,hh=0;this.run+=(Correr.u-this.run)*Math.min(1,dt*8);T0.f=this.run*8;
    if(me.roll){S.l=0;const u=Math.min(1,me.roll.t/ROLL.t),q=Math.sin(u*3.14159),c=me.roll.x*Math.sin(f)+me.roll.z*Math.cos(f),s=me.roll.x*Math.cos(f)-me.roll.z*Math.sin(f);hp=c>0?-c*Math.sin(Math.min(1,u*1.25)*3.14159)*1.1:-c*q*.55;hz=s*q*.75-.16*q;hh=-.12*q;v=40}
    if(D){T0.h=-1.12;T0.b=.7;T0.z=-.07;T0.p=.05;T0.f=Math.max(6,D.v);T0.l=1;v=16}
    if(Vivo.aire){T0.p=clamp(-(Vivo.vy||0)*.007,-.07,.09);T0.f+=2;if(Vivo.golpeA)T0.p=-.35}
    if(Vivo.ate>0){const q=Math.min(1,Vivo.ate/.17);hh-=.3*Math.sin(q*3.14159)*(Vivo.ate>.18?1.5:1);hp-=.09*q}
    if(E?.k=='suelo'){const t=E.T-E.t,q=Math.min(1,t/.34),w=1-smo(.45,0,E.t);T0.h=-1.92*w;T0.z=1.18*w;T0.p=.32*w;T0.b=.3*w;hh+=t<.5?Math.abs(Math.cos(t*13))*.16*(1-q)*-1:0;hz+=Math.sin(t*22)*.05*Math.max(0,1-t*2.4);v=q<1?11:9}
    if(me.dead){T0.h=-1.95;T0.z=1.25;T0.p=.3;v=5}
    if(E?.k=='agarre'){hz+=Math.sin(time*17)*.035;hp+=Math.sin(time*23)*.02;T0.p=.12;T0.b=.12}
    if(E?.k=='hielo'){hz+=Math.sin(time*46)*.006;hp+=Math.sin(time*51)*.005}
    if(me.a.spin>0){hz+=Math.sin(time*13)*.12;T0.f+=4}
    // el golpe que recibís te corre la cabeza para el lado contrario
    if((me.a.ouch||0)>(this.o0||0)+.05){const m=mobs.filter(m=>m.a&&m.st!='dead'&&dist(m,me)<5).sort((a,b)=>dist(a,me)-dist(b,me))[0];this.og=m?Math.sin(face(me,m)-f):rnd(-1,1)}this.o0=me.a.ouch||0;if(this.o0>0)hz+=(this.og||0)*-.1*Math.min(1,this.o0*2);
    const k=Math.min(1,dt*v);for(const j in S)S[j]+=(T0[j]-S[j])*k;const mvt=Primera.mvt,run=this.run*(Vivo.aire?.2:1);
    cam.position.y=Math.max(.22+(me.y||0),cam.position.y+S.h+hh+Math.abs(Math.cos(mvt))*.045*run);cam.position.x-=Math.sin(f)*S.b;cam.position.z-=Math.cos(f)*S.b;if(blocked(cam.position.x,cam.position.z)){cam.position.x+=Math.sin(f)*S.b;cam.position.z+=Math.cos(f)*S.b}
    cam.rotateX(S.p+hp-run*.012*Math.abs(Math.sin(mvt)));cam.rotateZ(S.z+hz+Math.sin(mvt)*.013*run);const F=Primera.fov()+S.f+(VW<VH?6:16)*(Primera.rk||0);if(Math.abs(cam.fov-F)>.05){cam.fov=F;cam.updateProjectionMatrix()}cam.updateMatrixWorld();
    // las piernas estiradas adelante cuando te deslizás
    if(S.l>.2){const A=me.a;if(A.legL){A.legL.visible=A.legR.visible=true;const e=S.l;A.legL.rotation.set(-.2*e,0,-.16);A.legR.rotation.set(-.5*e,0,.16);A.kneeL?.rotation.set(.12,0,0);A.kneeR?.rotation.set(.5*e,0,0)}}
    this.frio(E?.k=='hielo')},
  frio(v){let e=this.fe;if(!e){if(!v)return;e=this.fe=document.createElement('div');e.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity .2s;background:radial-gradient(ellipse at 50% 50%,transparent 38%,rgba(150,225,255,.5) 78%,rgba(225,248,255,.92) 100%)';document.body.append(e)}const o=v?1:0;if(e.o!==o){e.o=o;e.style.opacity=o}}};
{const k0=Ruedas.k;Ruedas.k=function(){return k0.call(this)*Correr.f()};const cl=Primera.clip;Primera.clip=function(){const n=!this.C,C=cl.call(this);if(n)Object.assign(C,Ojos.clips());return C};
 const pc=Primera.cam;Primera.cam=function(dt){pc.call(this,dt);Ojos.cam(dt);if(!this.on&&Ojos.fe?.o)Ojos.frio(0)};
 const ft=Fis.tick;Fis.tick=function(dt){ft.call(this,dt);if(mode=='play')Correr.tick(dt)};const ov=overlay;overlay=function(dt){ov(dt);if(mode=='play'&&!ui.cur)Correr.hud()};
 TEC[0][1].find(a=>a[0]=='Shift')[1]='Correr (mantener). Dos toques: rodar, o deslizarse si venís corriendo. Quieto: cubrirse'}
