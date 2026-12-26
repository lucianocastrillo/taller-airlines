// Pelea con peso: cada golpe se carga, sale de una y se acompaña con todo el cuerpo. Guardia, pasos al costado, esquive justo y caídas distintas.
// Son poses puestas encima de anim(): el daño y los tiempos salen de donde siempre. El golpe del enemigo cae justo al terminar el aviso (TELL).
// Una pose es {r: brazo derecho, l: izquierdo, t: torso, b: [alto, adelante, inclinación, giro], p: [pierna izq., der.]}
const MOV={
  tajo:[{r:[-1.5,1.75,.35],l:[-.7,0,-.75],t:[-.08,.85,.05],b:[-.1,-.22,0,0],p:[-.3,.4]},{r:[-1.35,-1.5,.1],l:[.5,0,-.8],t:[.3,-1,-.08],b:[-.24,.5,0,0],p:[-.95,.75]}],
  reves:[{r:[-1.4,-1.6,.1],l:[-.9,0,.3],t:[.12,-.95,0],b:[-.16,-.12,0,0],p:[.35,-.3]},{r:[-1.55,1.6,.5],l:[.3,0,-1],t:[.1,1,.1],b:[-.16,.42,0,0],p:[.65,-.9]}],
  hachazo:[{r:[-3.15,.1,.05],l:[-3,0,-.05],t:[-.5,.15,0],b:[.12,-.3,-.1,0],p:[.25,-.35]},{r:[-.45,-.1,0],l:[-.5,0,.1],t:[.85,-.1,0],b:[-.42,.62,.12,0],p:[-1.15,.7]}],
  estocada:[{r:[-.35,.2,.25],l:[-1.5,0,.1],t:[.05,.95,0],b:[-.2,-.4,0,0],p:[-.4,.5]},{r:[-1.6,-.05,0],l:[.7,0,-.5],t:[.35,-.75,0],b:[-.32,.95,0,0],p:[-1.2,.95]}],
  upper:[{r:[.55,.3,.35],l:[-1.1,0,-.2],t:[.55,.55,0],b:[-.5,-.1,0,0],p:[-.95,.5]},{r:[-2.75,-.2,.15],l:[.2,0,-.7],t:[-.4,-.6,0],b:[.32,.4,-.05,0],p:[.15,.3]}],
  giro:[{r:[-1.4,1.2,1.1],l:[-1.2,0,-1.1],t:[.1,.7,0],b:[-.3,-.1,0,.5],p:[-.5,.5]},{r:[-1.5,0,1.45],l:[-1.5,0,-1.45],t:[.18,0,0],b:[-.1,.35,0,-6.283],p:[-.35,.35]}],
  salto:[{r:[-2.2,.2,.4],l:[-2,0,-.3],t:[.4,.1,0],b:[-.55,-.15,0,0],p:[-1.1,-.8]},{r:[-.3,0,0],l:[-.4,0,.1],t:[.95,0,0],b:[-.5,.75,.15,0],p:[-1.3,.6],up:1.15}],
  patada:[{r:[-.9,.2,.4],l:[-1.1,0,-.3],t:[.15,.35,0],b:[-.12,-.2,0,0],p:[.1,.75]},{r:[.5,0,.8],l:[-.5,0,-1],t:[-.5,-.25,0],b:[.04,.4,-.12,0],p:[.12,-1.75]}],
  disparo:[{r:[-1,.3,.1],l:[-1.1,0,.35],t:[.1,.45,0],b:[-.12,-.12,0,0],p:[-.3,.35]},{r:[-1.65,-.05,0],l:[-.3,0,-.7],t:[.2,-.4,0],b:[-.14,.28,0,0],p:[-.5,.45]}]};
const GUA={r:[-1.05,.25,.2],l:[-1.25,0,.2],t:[.16,.28,0]};
const MOVP={bate:['tajo','reves','hachazo','tajo','reves','salto'],cadena:['tajo','reves','giro','upper','tajo','giro'],tabla:['estocada','upper','hachazo','reves','tajo','salto'],llave:['tajo','upper','hachazo','reves','estocada','salto'],aerosol:['disparo','reves','disparo','disparo','estocada','giro'],micro:['disparo','reves','upper','disparo','tajo','giro']},
  MOVE=['tajo','reves','hachazo','estocada','patada','upper','salto'],MOVB=['hachazo','giro','tajo','salto','estocada'];
const Pelea={jc:0,n:0,
  // Elige el movimiento cuando arranca un golpe. rap: golpe propio (pega a la mitad); si no, es el aviso de un enemigo (pega al final)
  start(A){const w=A.look.w,h=A.ck!=null&&MOVP[w];A.rap=!!h||(A.as||3.2)>2.3;if(h){A.vu=A.ck==0?((A.vu||0)+1)%2:A.vu||0;A.mv=h[A.ck+(A.vu?3:0)]}else{const L=(A.look.scale||1)>1.35?MOVB:MOVE;let k;do k=L[Math.random()*L.length|0];while(k==A.mv);A.mv=k}A.sf=0;A.fol=0;A.mok=w!='fusil'&&!A.moto&&!A.seated&&A.pose!='sit'&&A.pose!='floor'&&A.pose!='floor'},
  mix:(a,b,e)=>a.map((v,i)=>v+(b[i]-v)*e),
  post(A,dt,mv){if(!A.armL||!A.hand||A.look.dog||A.look.obj)return;const sc=A.look.scale||1;if(A.atk>(A.pa||0)+.01)this.start(A);const was=A.pa||0;A.pa=A.atk;
    // Guardia: rodillas flojas, manos arriba y balanceo
    const G=A.gua>0&&!A.roll&&!A.seated&&A.pose=='idle'&&!A.moto&&!A.stunC&&!(A.spin>0)&&!(A.cheer>0);A.gk=(A.gk||0)+((G?1:0)-(A.gk||0))*Math.min(1,dt*9);A.gua=Math.max(0,(A.gua||0)-dt);
    if(A.gk>.02&&A.look.w!='fusil'){const e=A.gk*(A.atk>0?0:1),t=A.t*3.4,o=Math.sin(t),L=(o1,p,k=1)=>{o1.x+=(p[0]-o1.x)*e*k;o1.y+=(p[1]-o1.y)*e*k;o1.z+=(p[2]-o1.z)*e*k};L(A.armR.rotation,[GUA.r[0]+o*.07,GUA.r[1],GUA.r[2]]);L(A.armL.rotation,[GUA.l[0]-o*.07,0,GUA.l[2]]);
      if(!mv){A.torso.rotation.x+=GUA.t[0]*e;A.torso.rotation.y+=(GUA.t[1]+o*.05)*e;A.legL.rotation.x-=.38*e;A.legR.rotation.x+=.34*e;A.legL.rotation.z-=.1*e;A.legR.rotation.z+=.1*e;A.body.position.y-=(.085+Math.abs(o)*.03)*e*sc}else{A.torso.rotation.x+=.16*e;A.body.position.y-=.03*e*sc}}
    if(!A.mok||!A.mv)return;let k=-1,out=0;if(A.atk>0)k=1-A.atk;else if(was>0){A.fol=A.rap?0:.42}
    if(A.fol>0){A.fol-=dt;k=1;out=1-Math.max(0,A.fol)/.42}if(k<0||A.roll||A.pose=='dead')return;
    const[W,S]=MOV[A.mv],Z={r:[-.15,0,.2],l:[0,0,-.2],t:[.03,0,0],b:[0,0,0,0],p:[0,0]};let P0,w=1,up=0;
    if(A.rap){const a=.24,b=.46;if(k<a){const e=1-(1-k/a)**2;P0=q=>this.mix(Z[q],W[q],e)}else if(k<b){const e=((k-a)/(b-a))**1.7;P0=q=>this.mix(W[q],S[q],e);up=Math.sin((k-a)/(b-a)*3.14)}else{const e=(k-b)/(1-b),o=1+.12*Math.sin(Math.min(1,e*2.2)*3.14);P0=q=>S[q].map(v=>v*o);w=1-Math.max(0,(e-.3)/.7)**1.5}}
    else{const a=.55,b=.8;if(k<a){const e=1-(1-k/a)**2;P0=q=>this.mix(Z[q],W[q],e)}else if(k<b){const j=Math.sin(k*160)*.035;P0=q=>W[q].map(v=>v*1.06+(q=='r'||q=='t'?j:0))}else{const e=Math.min(1,((k-b)/(1-b)))**2;P0=q=>this.mix(W[q],S[q],e);up=Math.sin((k-b)/(1-b)*3.14)}if(A.fol>0)w=1-Math.max(0,(out-.35)/.65)**2}
    if(!A.sf&&k>=(A.rap?.3:.86)){A.sf=1;this.strike(A,sc)}
    if(Primera.on&&A!=me.a){const f=P0;P0=q=>{const v=f(q);if(q=='b'&&v[1]>0)v[1]*=.3;return v}}const B=(o,p)=>{o.x+=(p[0]-o.x)*w;o.y+=(p[1]-o.y)*w;o.z+=(p[2]-o.z)*w},b=P0('b'),p=P0('p');B(A.armR.rotation,P0('r'));B(A.armL.rotation,P0('l'));B(A.torso.rotation,P0('t'));
    if(b[3]<=-6.2&&w<1)b[3]=0;A.body.position.y+=(b[0]+up*(S.up||0))*w*sc;A.body.position.z+=b[1]*w*sc-(A.body.position.z>.05?A.body.position.z*w:0);A.body.rotation.x+=b[2]*w;A.body.rotation.y+=b[3]*w;const m=mv?.55:1;A.legL.rotation.x+=(p[0]-A.legL.rotation.x)*w*m;A.legR.rotation.x+=(p[1]-A.legR.rotation.x)*w*m},
  // El instante en que sale el golpe: polvo, estela y silbido del arma
  strike(A,sc){if(mode!='play'||!A.root.visible)return;const x=A.root.position.x,z=A.root.position.z,d=Math.hypot(x-me.x,z-me.z);if(d>24)return;const F=A.root.rotation.y,big=['hachazo','salto','giro'].includes(A.mv);if(OPT.q)puff(x-Math.sin(F)*.4,.25,z-Math.cos(F)*.4,'#c9b8a0',big?6:3,big?2:1.2,.7,.4);if(A!=me.a&&!A.rap){PUM.arc({x,z,a:{face:F}},(big?2.5:2.05)*sc,sc>1.35?'#ff5a3a':'#ffd9b0',A.mv=='reves'?-1:1,A.mv=='giro',1.2*sc,big?.75:.3,.2);if(d<9)AU.fx('swing');if(A.mv=='salto'||sc>1.35&&big){ring(x+Math.sin(F)*1.2,z+Math.cos(F)*1.2,1.7*sc,'#ffd9b0',.3);if(OPT.shake&&d<10)me.shake=Math.max(me.shake,.1*sc)}}},
  // Mientras espera para volver a pegar, el enemigo no se queda parado: te rodea, se abre y vuelve
  rodear(m,t,dt,reach){const M=m.M;if(M.obj||M.shoot&&dist(m,t)>5||m.a?.look.dog||m.stun>0||(M.boss&&M.huge))return 0;m.a.gua=.5;if(m.sd===undefined||(m.sw=(m.sw||0)-dt)<=0){m.sw=rnd(.7,1.9);m.sd=pick([-1,1,-1,1,0])}
    const d=dist(m,t)||1,ux=(m.x-t.x)/d,uz=(m.z-t.z)/d,want=Math.max(reach*(m.cd>.75?.97:.68),Primera.on&&t.x==me.x?2.05:0),r=clamp((want-d)*1.6,-1,1),s=M.sp*(m.slow>0?.3:.62),x=m.x,z=m.z,vx=ux*r+uz*m.sd*.75,vz=uz*r-ux*m.sd*.75,l=Math.hypot(vx,vz);if(l<.12)return 0;m.x+=vx*s*dt;m.z+=vz*s*dt;collide(m,m.r);if(safeAt(m.x,m.z)||m.rd&&(Math.abs(m.x-RX)>RW-.6||Math.abs(m.z)>RH-.6)){m.x=x;m.z=z;m.sd*=-1;return 0}return Math.min(1,l*s/3.2)},
  // Rodar justo cuando te iban a pegar: el tiempo se frena un instante y el próximo golpe sale más fuerte
  justo(m){if(time<this.jc)return;this.jc=time+1.1;SKX.slow=Math.max(SKX.slow||0,.3);me.buff({n:'Contra',dmg:.35,crit:.35,t:2.6});num(me.x,3,me.z,'¡Esquive justo!','#7fd8ff',1);ring(me.x,me.z,2.6,'#7fd8ff',.35);PUM.glint(me.x,1.5,me.z,3.4,'#7fd8ff',.35);AU.fx('ting');me.rcd=Math.min(me.rcd,.35);P.mp=Math.min(D.mmp,P.mp+D.mmp*.06)},
  // Tres formas de caer. kd avanza de 0 a 1
  caer(A,dt){if(A.kt===undefined){A.kt=0;A.kk=A.hurt>.2||A.ouch>.3?pick([0,1,2]):0;A.ks=pick([-1,1])}A.kt+=dt;const k=Math.min(1,A.kt/.5),e=1-(1-k)**2,sc=A.look.scale||1,B=A.body,h=Math.sin(k*3.14);
    if(A.kk==0){B.rotation.set(-1.5*e,0,0);B.position.set(0,.2+h*.55*sc,-.9*e*sc)}
    else if(A.kk==1){B.rotation.set(1.52*Math.max(0,(k-.35)/.65)**2,0,A.ks*.12*h);B.position.set(0,.22-.25*Math.min(1,k/.35)*(1-k),.15*e)}
    else{B.rotation.set(-1.5*e,A.ks*6.283*e,0);B.position.set(0,.2+h*1.1*sc,-1.7*e*sc)}
    const q=k<1?h:0;A.armL.rotation.set(-2.4*e+q*.4,0,-.9*e);A.armR.rotation.set(-2.2*e-q*.4,0,1*e);A.legL.rotation.set(-.35*q+.12*e,0,-.22*e);A.legR.rotation.set(-.6*q-.1*e,0,.26*e);if(k>=1&&!A.kp){A.kp=1;if(A!=me?.a&&mode=='play')puff(A.root.position.x,.25,A.root.position.z,'#c9b8a0',5,1.6,.6,.45)}},
  tick(){if(mode!='play')return;let c=0;for(const m of mobs)if(m.a&&m.st!='dead'&&(m.agg||m.rd)){const d=dist(m,me);if(d<11){m.a.gua=.4;if(d<7&&!me.safe)c=1}}if(c||me.last<2.5)me.a.gua=.6;for(const a of Net.list())if(a.a&&a.a.atk>0)a.a.gua=2.5}};
