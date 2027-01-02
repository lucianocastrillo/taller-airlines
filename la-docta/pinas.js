// A las piñas. Con el arma de mano guardada se pelea con los puños: directo, cruzado, gancho, al hígado, de abajo, codo, rodilla y cabezazo.
// Manda el puño: cada golpe es el camino de las dos manos y el cuerpo lo acompaña desde la cadera. Cuando al otro le queda poco, lo agarrás de la ropa y se la das.
// Cuadro: [momento, izq x y z, der x y z, giro, inclinado, ladeado, alto, adelante, cabeza, pierna izq., pierna der.]. El impacto cae en .42. La derecha es +x.
const Pinas={
  G0:[-.15,1.84,.42,.17,1.78,.34,-.22,.15,0,-.07,0,.06,-.24,.28],
  C:{
    directo:[[.16,-.17,1.82,.32,.18,1.8,.32,-.3,.1,0,-.08,-.04,.06,-.2,.3],[.42,-.01,2.0,1.02,.15,1.84,.28,.34,.22,-.04,-.1,.3,.04,-.55,.5],[.56,-.02,1.98,.98,.15,1.84,.28,.3,.2,-.04,-.1,.28,.04,-.5,.48],[1,0]],
    cruzado:[[.2,-.15,1.86,.38,.34,1.74,.06,-.62,.08,.04,-.12,-.1,.05,-.2,.36],[.42,-.17,1.86,.3,.01,2.0,1.08,.72,.3,-.05,-.13,.42,.02,-.7,.62],[.58,-.17,1.84,.3,-.02,1.96,1.02,.76,.32,-.05,-.13,.4,.04,-.66,.6],[1,0]],
    gancho:[[.18,-.5,1.72,.16,.17,1.84,.32,.5,.14,.1,-.16,-.02,.05,-.34,.3],[.32,-.58,1.94,.5,.17,1.84,.3,.1,.16,.06,-.14,.14,.03,-.45,.4],[.42,.02,2.0,.78,.18,1.84,.28,-.66,.16,-.08,-.1,.26,0,-.52,.5],[.56,.3,1.92,.52,.18,1.82,.28,-.86,.14,-.1,-.08,.26,0,-.5,.5],[1,0]],
    ganchoD:[[.18,-.16,1.84,.34,.52,1.72,.14,-.56,.14,-.1,-.16,-.02,.05,-.34,.3],[.32,-.16,1.84,.32,.6,1.94,.5,-.1,.16,-.06,-.14,.16,.03,-.5,.42],[.42,-.17,1.84,.3,-.02,2.0,.8,.72,.16,.08,-.1,.32,0,-.6,.56],[.56,-.17,1.82,.3,-.32,1.9,.5,.94,.14,.1,-.08,.3,0,-.56,.54],[1,0]],
    higado:[[.2,-.44,1.34,.12,.17,1.84,.32,.5,.36,.16,-.34,-.02,-.1,-.6,.3],[.42,.06,1.42,.84,.18,1.84,.3,-.5,.34,.04,-.3,.3,-.1,-.8,.56],[.56,.12,1.44,.78,.18,1.84,.3,-.56,.32,.02,-.28,.28,-.1,-.76,.54],[1,0]],
    abajo:[[.2,-.16,1.86,.36,.26,1.14,.14,-.42,.46,.06,-.36,0,-.16,-.64,.42],[.42,-.17,1.84,.3,.02,1.98,.68,.46,-.06,-.04,.03,.3,-.1,-.34,.4],[.54,-.18,1.82,.3,-.04,2.26,.56,.62,-.14,-.06,.08,.3,-.18,-.28,.36],[1,0]],
    codo:[[.18,-.16,1.84,.36,.4,1.8,.12,-.66,.12,0,-.1,0,.05,-.3,.34],[.42,-.18,1.82,.3,-.28,1.92,.3,.98,.2,.04,-.1,.5,0,-.8,.66],[.56,-.18,1.82,.3,-.34,1.9,.24,1.08,.18,.04,-.1,.48,0,-.76,.62],[1,0]],
    rodilla:[[.18,-.17,1.9,.68,.17,1.9,.68,0,-.06,0,-.04,-.04,0,-.1,.5],[.42,-.16,1.6,.5,.16,1.6,.5,.1,-.2,0,.07,.42,.24,.1,-1.9],[.56,-.16,1.58,.48,.16,1.58,.48,.1,-.16,0,.05,.4,.2,.1,-1.7],[1,0]],
    cabezazo:[[.2,-.2,1.72,.74,.2,1.72,.74,0,-.34,0,0,-.12,-.42,-.2,.3],[.42,-.2,1.62,.5,.2,1.62,.5,0,.52,0,-.1,.44,.34,-.6,.5],[.54,-.2,1.62,.5,.2,1.62,.5,0,.46,0,-.1,.4,.26,-.56,.48],[1,0]]},
  // nombre, cuánto pega, cuánto dura, a la cara o al cuerpo, cuánto empuja
  K:{directo:[.7,.4,1,.3],cruzado:[1.05,.5,1,.7],gancho:[1.1,.5,1,.7],ganchoD:[1.15,.5,1,.8],higado:[1,.5,0,.4],abajo:[1.5,.6,1,1.1],codo:[1.35,.5,1,.8],rodilla:[1.25,.58,0,.9],cabezazo:[1.7,.62,1,1.2]},
  S:[['directo','cruzado','gancho','abajo'],['directo','directo','cruzado','codo'],['directo','higado','ganchoD','cabezazo'],['cruzado','gancho','cruzado','rodilla'],['higado','gancho','abajo','cruzado']],
  ME:['cruzado','ganchoD','directo','gancho','abajo','cabezazo'],
  n:0,sr:0,G:null,v:Array.from({length:6},()=>new THREE.Vector3()),o:new Float32Array(14),
  ok:()=>!!P?.pu,
  // ---- El camino ----
  ev(C,t,o){const G=this.G0;let i=0;while(i<C.length&&C[i][0]<=t)i++;const a=i?C[i-1]:[0,0],b=C[Math.min(i,C.length-1)],va=k=>a.length>2?a[k+1]:G[k],vb=k=>b.length>2?b[k+1]:G[k],h=Math.max(1e-3,b[0]-a[0]);let u=clamp((t-a[0])/h,0,1);const pega=Math.abs(b[0]-.42)<.001;u=pega?u**1.7:u*u*(3-2*u);for(let k=0;k<14;k++)o[k]=mix(va(k),vb(k),u);return o},
  da(A,k,T,m){A.pn={k,C:this.C[k],t:0,T,m:m||null,h:null,hit:0}},
  // ---- Los huesos ---- Después de que el esqueleto hizo lo suyo
  pose(A,dt){const sc=A.look.scale||1,z=A.pn,o=this.o,w=this.w0=z?1:clamp(((A.grd||0)-.2)/.5,0,1);if(w<=0||A.seated||A.ag||A.tb||A.hr||A.manos)return 0;
    if(z)this.ev(z.C,z.t/z.T,o);else{const t=(A.t||0)*3.2,b=Math.sin(t)*.018,c=Math.cos(t*.5)*.02;for(let k=0;k<14;k++)o[k]=this.G0[k];o[0]+=c;o[1]+=b;o[3]-=c;o[4]-=b;o[9]+=Math.abs(Math.sin(t))*.02}
    const fr=A!==me?.a&&Primera.on?.35:1,q=z&&z.h;A.torso.rotation.y+=(o[6]*.45-A.torso.rotation.y)*w;A.chest.rotation.y+=(o[6]*.55-A.chest.rotation.y)*w;A.torso.rotation.x+=(o[7]*.5-A.torso.rotation.x)*w;A.chest.rotation.x+=(o[7]*.5-A.chest.rotation.x)*w;A.chest.rotation.z+=(o[8]-A.chest.rotation.z)*w;A.head.rotation.y=mix(A.head.rotation.y,-o[6]*.8,w);A.head.rotation.x=mix(A.head.rotation.x,o[11]-o[7]*.5,w);
    if(z){A.body.position.y+=o[9]*sc;A.body.position.z+=o[10]*sc*fr}
    const V=A.pv||(A.pv=[new THREE.Vector3(),new THREE.Vector3()]),f=o[10]*fr;V[0].set(o[0],o[1]+o[9]*.4,o[2]+f).multiplyScalar(sc);V[1].set(o[3],o[4]+o[9]*.4,o[5]+f).multiplyScalar(sc);
    // arranca desde donde estaban las manos, para que un golpe salga del otro
    if(z){if(!q){z.h=[A.ph?.[0]?.clone()||V[0].clone(),A.ph?.[1]?.clone()||V[1].clone()]}const k=Math.min(1,z.t/z.T/.16);for(let i=0;i<2;i++)V[i].lerpVectors(z.h[i],V[i],k<1?k*k*(3-2*k):1)}
    (A.ph||(A.ph=[new THREE.Vector3(),new THREE.Vector3()])).forEach((p,i)=>p.copy(V[i]));const sv=w<1?[A.armL,A.elbL,A.armR,A.elbR].map(b=>b.quaternion.clone()):0;A.manos=V;Rig.agarra(A);A.manos=null;if(sv)[A.armL,A.elbL,A.armR,A.elbR].forEach((b,i)=>b.quaternion.copy(sv[i].slerp(b.quaternion,w)));
    if(z&&z.k=='rodilla'&&A.kneeR){const u=z.t/z.T,k=u<.42?smo(.16,.42,u):1-smo(.5,.85,u);A.legR.rotation.x=mix(A.legR.rotation.x,-1.95,k);A.kneeR.rotation.x=mix(A.kneeR.rotation.x,2,k)}
    A.mano?.('armR','puno');A.mano?.('armL','puno');return 1},
  // ---- Pegás ----
  pega(m){if(this.G||me.job)return;const A=me.a,w=me.acd>-.55&&this.n<3?++this.n:(this.n=0,this.sr=Math.random()*this.S.length|0,0),k=this.S[this.sr][w],K=this.K[k],T=K[1]/Math.min(1.35,D.as||1);me.acd=T*.82;me.atN=(me.atN||0)+1;A.face=face(me,m);this.da(A,k,T,m);A.grd=1;A.gua=1;this.silba(.5+K[0]*.3);
    // entra con el golpe
    const d=dist(m,me),q=Math.min(1.1,d-(1.02+(m.r||0)*.5));if(q>.05)this.en={x:Math.sin(A.face)*q,z:Math.cos(A.face)*q,t:0,T:T*.4};
    if(w==2&&m.hp<m.mhp*.5&&this.sirve(m)&&d<2.2&&Math.random()<.75){A.pn=null;this.agarra(m)}},
  sirve:m=>m.a&&m.st!='dead'&&!m.M.boss&&!m.M.obj&&!m.M.huge&&Herida.gente(m.a)&&(m.a.look.scale||1)<1.3&&!m.rn,
  impacto(m,k,fin,f){const K=this.K[k],c=K[2];const kx0=m.kx||0,kz0=m.kz||0;hitMob(m,K[0]*rnd(.9,1.1),{fin,push:K[3]*.4,stun:fin?.7:.34});{const q=this.G?0:fin?.75:.28;m.kx=kx0+((m.kx||0)-kx0)*q;m.kz=kz0+((m.kz||0)-kz0)*q}this.suena(m.x,m.z,K[0]);if(m.a){if(c&&Herida.gente(m.a))Herida.cara(m.a,K[0]*1.25,k=='gancho'?1:k=='ganchoD'||k=='cruzado'?-1:0);Gol3.da(m.a,c?'cabeza':'torso',Math.sin(f)+(k=='gancho'?-1:k=='ganchoD'?1:0)*Math.cos(f)*.9,Math.cos(f),1+K[0]*.7)}if(!fin||this.G&&k!='cabezazo')this.parado(m);const y=(c?2:1.4)*(m.a?.look?.scale||1),x=m.x-Math.sin(f)*.3,z=m.z-Math.cos(f)*.3;if(c&&Gore.ok()&&Math.random()<.6)Gore.spray(x,y,z,4,2.4,f+rnd(-.6,.6));else if(!Primera.on)puff(x,y,z,'#cfc6b4',4,1.6,.8,.4);HS=Math.max(HS,fin?.1:.05+K[0]*.015);if(OPT.shake)me.shake=Math.max(me.shake,.06+K[0]*.06)},
  // un golpe suelto no tira a nadie: eso queda para el último
  parado(m){const B=m.a;m.kd=0;if(B&&m.st!='dead'&&B.pose=='dead'){B.pose='idle';if(B.rg){B.rg.pt=null;B.rg.up=0;B.rg.gb=null}}},
  silba(v){if(!AU.on)return;const t=AU.c.currentTime;AU.n(t,.11,.16*v,900,.8);AU.n(t+.03,.08,.1*v,2200,1.1)},
  // carne contra hueso: golpe seco, grave corto y un chasquido
  suena(x,z,f){if(!AU.on)return;const d=Math.hypot(x-me.x,z-me.z);if(d>22)return;const v=(1-d/24)*Math.min(1.3,f),t=AU.c.currentTime;AU.n(t,.05,.95*v,520,.7,'lowpass');AU.o(118,t,.12,.75*v,'sine',44);AU.n(t+.004,.03,.5*v,2600,1.4);if(f>1.2)AU.n(t+.02,.09,.35*v,1500,2)},
  // ---- Agarrado de la ropa ----
  agarra(m){const f=face(me,m);this.G={m,t:0,n:0,f};m.stun=3;m.wind=null;m.rd0=m.rd;me.a.pn=null;me.acd=2.1;this.silba(.6)},
  G1:[.34,.72,1.1,1.62],
  tickG(dt){const g=this.G,m=g.m,A=me.a,B=m.a;if(!B||m.st=='dead'||me.dead||mode!='play'||me.roll||me.drive){this.suelta();return}g.t+=dt;me.acd=.3;me.a.face=g.f;me.inv=Math.max(me.inv,.1);m.stun=Math.max(m.stun,.4);m.kx=m.kz=0;m.agg=1;this.parado(m);const sc=A.look.scale||1,sb=B.look.scale||1,D0=.98;m.x+=(me.x+Math.sin(g.f)*D0-m.x)*Math.min(1,dt*14);m.z+=(me.z+Math.cos(g.f)*D0-m.z)*Math.min(1,dt*14);B.face=B.root.rotation.y=g.f+3.1416;B.root.position.set(m.x,0,m.z);
    const i=g.n,T=this.G1[i];if(T!==undefined&&g.t>=T){g.n++;const ult=i==3;this.impacto(m,ult?'cabezazo':'cruzado',ult,g.f);if(m.st!='dead'&&!ult)m.stun=1.2;if(ult||m.st=='dead'){if(m.st!='dead'){m.kx=(m.kx||0)+Math.sin(g.f)*9;m.kz=(m.kz||0)+Math.cos(g.f)*9}return this.suelta()}}if(g.t>2.1)this.suelta()},
  poseG(A,dt,yo){const g=this.G,sc=A.look.scale||1,i=g.n,t0=i?this.G1[i-1]:0,T=this.G1[i]??2,u=clamp((g.t-t0)/(T-t0),0,1),cab=i==3,V=A.pv||(A.pv=[new THREE.Vector3(),new THREE.Vector3()]);
    if(yo){const k=u<.55?smo(0,.55,u):1-((u-.55)/.45)**1.8,y=cab?0:mix(.5,-.7,k);A.torso.rotation.y+=y*.45;A.chest.rotation.y+=y*.55;const ln=cab?mix(.5,-.36,k):mix(.26,.05,k);A.chest.rotation.x+=ln;A.head.rotation.x+=cab?mix(.3,-.35,k):-.1;if(cab)A.body.position.z+=mix(.3,-.1,k)*sc;V[0].set(-.1,1.68,cab?.62:.7).multiplyScalar(sc);cab?V[1].set(.14,1.68,.62).multiplyScalar(sc):V[1].set(mix(.02,.4,k),mix(1.98,1.78,k),mix(.92,-.02,k)).multiplyScalar(sc)}
    else{const k=1-clamp((g.t-t0)/.3,0,1);if(i)A.head.rotation.x-=.62*k,A.chest.rotation.x-=.2*k,A.head.rotation.y+=.5*k*(i%2?1:-1);A.head.rotation.z+=Math.sin(g.t*3)*.12;A.chest.rotation.x-=.08;V[0].set(-.12,1.62,.5).multiplyScalar(sc);V[1].set(.16,1.6,.5).multiplyScalar(sc);if(A.rg)A.rg.up=Math.max(A.rg.up||0,.12+.1*i)}
    A.manos=V;Rig.agarra(A);A.manos=null;A.mano?.('armR',yo&&!cab?'puno':'garra');A.mano?.('armL','garra')},
  suelta(){const g=this.G;if(!g)return;this.G=null;me.acd=.35;this.n=0;if(g.m.st!='dead')g.m.stun=Math.min(g.m.stun,.9)},
  // ---- Cada cuadro ----
  tick(dt){if(mode!='play'){this.G=null;return}const A=me.a,z=A?.pn;if(this.G)this.tickG(dt);if(A){const v=!this.ok();if(A.pu!==!v){A.pu=!v}if(A.pu&&A.hand)A.hand.visible=false;else if(A.pu0&&A.hand&&!Mira.on)A.hand.visible=true;A.pu0=A.pu}
    const e=this.en;if(e){const k=Math.min(dt,e.T-e.t)/e.T;e.t+=dt;me.x+=e.x*k;me.z+=e.z*k;collide(me);if(e.t>=e.T)this.en=null}
    if(z){z.t+=dt;if(!z.hit&&z.t>=z.T*.42){z.hit=1;const m=z.m;if(m&&m.a&&m.st!='dead'&&dist(m,me)<1.95+(m.r||0))this.impacto(m,z.k,this.n==3,A.face)}if(z.t>=z.T||me.dead||A.roll||me.drive)A.pn=null}
    // los que pelean con vos a mano limpia también tiran el fierro, y algunos ya vienen así
    for(const m of mobs){const B=m.a;if(!B||m.st=='dead'||!Herida.gente(B))continue;if(m.pu===undefined&&m.agg){m.pu=!m.M.shoot&&!m.M.boss&&!m.M.obj&&!m.M.shield&&!B.look.shield&&B.look.w!='fusil'&&Math.random()<(A?.pu?.8:.3)?1:0}if(!m.pu)continue;B.pu=1;if(B.hand)B.hand.visible=false;const q=B.pn;if(q){if(q.at){if(B.atk>0){const u=1-B.atk;q.t=q.T*(u<.72?.2*smo(0,.72,u):.2+(u-.72)/.28*.22)}else{if(!q.hit){q.hit=1;if(dist(m,me)<2.4)this.suena(m.x,m.z,.8)}q.t+=dt}}else q.t+=dt;if(q.t>=q.T||m.stun>.15&&q.hit)B.pn=null}}}};
{ const o0=Rig.one;Rig.one=function(A,dt){o0.call(this,A,dt);if(!A.pu||!A.chest||A.pose=='dead'||!A.armL)return;const g=Pinas.G;if(g&&A===me?.a)return Pinas.poseG(A,dt,1);if(Pinas.pose(A,dt)){}else if(A.mnL=='puno'&&!A.cmn){A.mano?.('armL','');A.mano?.('armR','')}};
  const o1=Rig.one;Rig.one=function(A,dt){const g=Pinas.G;if(g&&g.m.a===A&&A.pose!='dead'){const p=A.pu;A.pu=0;o1.call(this,A,dt);A.pu=p;return Pinas.poseG(A,dt,0)}return o1.call(this,A,dt)};
  const st=Pelea.start;Pelea.start=function(A){if(A.pu&&A.chest){A.mok=0;A.fol=0;A.mv='';A.rap=0;A.mz=null;if(A!==me?.a){const k=pick(Pinas.ME);Pinas.da(A,k,Pinas.K[k][1]);A.pn.at=1}return}return st.call(this,A)};
  const si=Fierrazo.sirve;Fierrazo.sirve=function(A){return!A.pu&&si.call(this,A)};
  const ba=basic;basic=function(m){if(!Pinas.ok()||Fis.hl||Vivo.E||Vivo.aire||Gua.on||Gua.rt>time)return ba.call(this,m);const h=(!m||dist(m,me)>2.4)&&Herida.cerca(2);if(h){me.a.face=Math.atan2(h.x-me.x,h.z-me.z);me.acd=.5;Pinas.da(me.a,'higado',.5);const f=me.a.face;setTimeout(()=>{if(mode!='play'||!h.A.ago)return;Fis4.golpe(h.A,h.x,.4,h.z,Math.sin(f)*3,2,Math.cos(f)*3,1.1);Herida.cara(h.A,1.6);Pinas.suena(h.x,h.z,1.2);h.pa=(h.pa||0)+1;if(h.pa>2)Herida.remata(h,f)},210);return}
    if(!m)return ba.call(this,m);if(dist(m,me)>3.4){const f=face(me,m);me.a.face=f;me.acd=.28;Pinas.en={x:Math.sin(f)*1.2,z:Math.cos(f)*1.2,t:0,T:.2};return}Pinas.pega(m)};
  const tk=Tiros.tick;Tiros.tick=function(dt){tk.call(this,dt);Pinas.tick(dt)};
  // primera persona: los dos puños, desde los ojos
  const F={g:[-.27,.64,.56,.29,.6,.5],directo:[-.03,.88,1.04,.3,.62,.44],cruzado:[-.3,.64,.46,.03,.88,1.08],gancho:[.1,.86,.84,.3,.62,.44],ganchoD:[-.3,.64,.44,-.08,.86,.86],higado:[.04,.5,.94,.3,.62,.44],abajo:[-.3,.64,.44,.05,.98,.8],codo:[-.3,.64,.44,-.2,.82,.6],rodilla:[-.2,.66,.66,.2,.66,.66],cabezazo:[-.22,.7,.72,.22,.7,.72]},CG={gancho:[-.62,.74,.5,.3,.62,.44],ganchoD:[-.3,.64,.44,.66,.72,.48],cruzado:[-.27,.66,.52,.46,.6,.3],abajo:[-.27,.66,.52,.36,.36,.46],higado:[-.5,.42,.42,.3,.62,.44],codo:[-.27,.66,.5,.6,.72,.4]},p=new THREE.Vector3(),q=new THREE.Vector3(),H=new Float32Array(6).fill(0),H0=F.g.slice();
  const pc=Primera.cam;Primera.cam=function(dt){pc.call(this,dt);const A=me?.a,V=this;if(Pinas.sin||!A?.pu||!V.vm?.visible||FIE.u>.5||!V.R||me.drive||A.ak)return;if(V.Rh)V.Rh.visible=false;const z=A.pn,g=Pinas.G;let T=F.g,k=14,kk=0;if(z){const u=z.t/z.T;if(u<.2&&CG[z.k]){T=CG[z.k];k=26}else if(u<.5){T=F[z.k];k=44;kk=Math.exp(-Math.abs(u-.42)*16)}}else if(g){const i=g.n,t0=i?Pinas.G1[i-1]:0,u=(g.t-t0)/((Pinas.G1[i]??2)-t0);T=i==3?F.rodilla:u<.6?[-.08,.66,.84,.48,.64,.3]:[-.08,.66,.84,.05,.86,1.02];k=u<.6?16:46;kk=u>.9?.6:0}else if(!(A.grd>.3))T=[-.34,.42,.42,.36,.38,.36];
    const b=Math.sin(time*3.4)*.008;for(let i=0;i<6;i++){H0[i]+=(T[i]-H0[i])*Math.min(1,dt*k)}for(const[a,e,w,o,s]of[[V.L,V.Le,V.Lw,0,-1],[V.R,V.Re,V.Rw,3,1]]){p.set(H0[o],H0[o+1]+b*s,H0[o+2]).sub(a.position);Rig.ik(a,e,p,q.set(s*.8,-.6,-.3),AL,-1);w?.rotation.set(-.12,0,0)}V.mano?.('puno','puno');if(kk>.02){cam.rotateX(-kk*.018);cam.rotateZ((z?.k=='gancho'?1:-1)*kk*.02)}};
  // el uno: si ya estás sin fierro, guarda o saca el arma de mano
  const pn=Libre.pone;Libre.pone=function(k){if(!k&&!Mira.on&&mode=='play'&&!me.dead){P.pu=P.pu?0:1;this.t=time;this.k='';AU.fx('click');log(P.pu?'Guardaste el arma de mano. A las piñas.':'Sacaste el arma de mano.');save();return}return pn.call(this,k)}}
// ---- Lo que llevás encima ---- Todos los fierros y el arma de mano, en orden, con guardar, soltar y vender
const Fierros={vta:k=>Math.round(ARM[k].p*.45/50)*50,
  win(){const a=Armas.ar(),L=(Armas.orden||AK).filter(k=>a.own[k]),b=(t,x,v,c='',off)=>`<button class="b ${c}" data-fi="${x}" data-v="${v}" ${off?'disabled':''}>${t}</button>`,w=this.WEN[me.a.look.w]||'Arma de mano';return['Tus armas',`<p>El número de la izquierda es la tecla. Con las flechas cambiás el orden.</p><div class="li"><div style="width:26px;text-align:center"><b>1</b></div><div style="flex:1"><b>${P.pu?'Puños':w}</b><small>${P.pu?'Peleás a mano limpia. El arma está guardada.':'La tenés en la mano.'}</small></div>${b(P.pu?'Sacar '+w.toLowerCase():'Guardar y pelear a mano','pu',0,'g')}</div>${L.map((k,i)=>`<div class="li"><div style="width:26px;text-align:center"><b>${i<8?i+2:''}</b></div><div style="width:52px;color:#cdc7ba">${Libre.dib(k)}</div><div style="flex:1"><b>${ARM[k].n}</b><small>${ARM[k].mag>1?(Armas.am[k]??ARM[k].mag)+' de '+ARM[k].mag+' tiros':'Un tiro'}${Mira.on&&a.sel==k?', en la mano':''}</small></div><div class="row" style="flex:none;gap:4px">${b('▲','up',k,'',!i)}${b('▼','dn',k,'',i==L.length-1)}${Mira.on&&a.sel==k?b('Guardar','gu',k,'g'):b('Sacar','sa',k,'g')}${this.q==k?b('Seguro? '+money(this.vta(k)),'ve2',k,'r'):b('Vender','ve',k)}</div></div>`).join('')||'<p>No tenés fierros. Los vende El Cabo, en Güemes.</p>'}`]},
  act(x,k){const a=Armas.ar(),O=Armas.orden;if(x=='pu')Libre.pone('');if(x=='up'||x=='dn'){const L=O.filter(q=>a.own[q]),i=L.indexOf(k),j=i+(x=='up'?-1:1);if(L[j]){const p=O.indexOf(k),q=O.indexOf(L[j]);O[p]=L[j];O[q]=k;P.ord=O.slice();save()}}if(x=='gu'){Mira.sale()}if(x=='sa'){ui.close();return Libre.pone(k)}if(x=='ve'){this.q=k;return ui.draw()}if(x=='ve2'&&a.own[k]){if(Mira.on&&a.sel==k)Mira.sale();const d=this.vta(k);delete a.own[k];if(a.sel==k)a.sel='';P.$+=d;AU.fx('coin');log(`Vendiste ${ARM[k].n}. ${money(d)}.`,'q');save()}this.q=null;Libre.k='';ui.draw()}},
  WEN={bate:'Bate',cadena:'Cadena',llave:'Llave cruz',tabla:'Tabla',aerosol:'Aerosol',micro:'Micrófono',palo:'Clava'};
Fierros.WEN=WEN;WIN.fierros=()=>Fierros.win();
addEventListener('click',e=>{const b=e.target.closest?.('[data-fi]');if(b&&!b.disabled&&mode=='play')Fierros.act(b.dataset.fi,b.dataset.v)});
{const w=WIN.inv;WIN.inv=()=>{const r=w();r[1]='<div class="row"><button class="b g" data-o="fierros">Tus armas</button></div>'+r[1];return r};
 const en=enter;enter=function(p,s){const r=en.call(this,p,s);if(Array.isArray(p.ord)){const L=p.ord.filter(k=>ARM[k]);Armas.orden=[...L,...Armas.orden.filter(k=>!L.includes(k))]}Pinas.G=null;return r}}

// Con la pantalla limpia no hay estrellas de historieta: pegan los cuerpos, no los dibujitos
for(const k of['burst','glint','sparks']){const f=PUM[k];PUM[k]=function(...a){if(Crudo.on()&&k!='sparks')return;if(k=='sparks'&&Crudo.on()&&a[3]?.includes?.('#ff5a8a'))return;return f.apply(this,a)}}
