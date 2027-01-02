// Fumar. Se ve siempre que fumás: con la tecla, desde la mochila, en la Junta o en la rueda de la X. Saca el pucho, lo prende con el encendedor, da dos pitadas largas,
// larga el humo, tira la ceniza y al final lo revolea. Sentado (banco, sillón o piso) hace lo mismo sin pararse. Si caminás o manejás queda en la boca, prendido. En primera persona la mano sube hasta tus ojos.
const Pitada={
  T:15.6,H:[],mia:null,g:null,v:Array.from({length:4},()=>new THREE.Vector3()),
  // En qué anda a cada momento: b lo tiene en la boca, f llama, br brasa, x humo que larga, no: ya no está
  fase(t){const w=(a,b,c=.12)=>t<a||t>b?0:Math.min(1,(t-a)/c,(b-t)/c),r={b:t>.62&&t<2.72?1:0,f:w(1.32,2.3,.06),br:w(1.7,2.6,.25),x:w(3.05,3.95,.2),no:t>14.72||t<.3};
    for(const c of[3.7,9.1]){if(t>c+.62&&t<c+2.02)r.b=1;r.br=Math.max(r.br,w(c+.85,c+1.95,.3));r.x=Math.max(r.x,w(c+2.35,c+3.55,.25))}return r},
  clips(){const{mano:M,mk}=Actua,bo=(p=.32)=>M(.02,.93,.27,.5,p),K=[];
    // de afuera
    const ciclo=(c)=>[[c+.05,{r:M(.34,.38,.36,.5,.3)}],[c+.58,{r:bo(),h:[.08,-.05,0],b:[.05,-.03,.05,.02,.04,0]}],[c+1.9,{r:bo(),h:[.0,0,0],b:[.05,0,.05,-.07,.04,0]}],[c+2.3,{r:M(.42,.5,.36,.8,.3),b:[.06,-.02,.1,-.08,.04,.12]},'o'],[c+2.6,{h:[-.36,.3,.05]}],[c+3.5,{h:[-.32,.35,.05],b:[.06,-.03,.1,-.1,.04,.12]}],[c+4,{h:[.16,-.15,0],r:M(.45,.28,.34,.7,.3),b:[.05,-.03,.05,.04,.04,.05]}],[c+4.7,{r:M(.36,.36,.36,.5,.3)}]];
    const A0=[[0,{m:['pinza','puno'],b:[.04,-.03,.05,.02,.03,.05]}],[.55,{r:bo(),h:[.05,0,0]},'o'],[.8,{r:bo()}],[1.18,{r:M(.24,.6,.4,.9,.2),l:M(-.02,.76,.44,.8,.24),h:[.2,.04,.04],b:[.03,-.05,.04,.09,.03,0],m:['palma','puno']}],[2.3,{r:M(.24,.6,.4,.9,.2),l:M(-.02,.76,.44,.8,.24),h:[.14,.04,.04]}],[2.6,{r:bo(),l:M(-.1,.34,.24,.5),h:[0,0,0],b:[.05,0,.05,-.05,.04,0],R:[.24,0,.1,.5],m:['pinza','puno']}],[2.9,{r:M(.42,.5,.36,.8,.3)},'o'],[3.1,{h:[-.34,-.2,-.05]}],[3.68,{h:[-.3,-.24,-.05]}],
      ...ciclo(3.7),...ciclo(9.1),[14.1,{r:M(.3,.5,.34,.6,.3),h:[.1,-.1,0],m:['pinza','puno']}],[14.55,{r:M(.16,.74,.3,1.1,.3),h:[0,-.1,0]}],[14.75,{r:M(.38,.72,.86,.5,.2),h:[-.05,-.15,0],m:['abierta','puno']},'k'],[15.1,{r:M(.38,.6,.74,.5,.2)}],[this.T,{r:0,l:0,b:0,h:0,R:0,m:'abierta'}]];
    const f=(t,o)=>{for(const c of[3.7,9.1]){const w=t>c+4.05&&t<c+4.5?1:0;o.w[0]+=Math.max(0,Math.sin((t-c-4.05)*28))*.3*w;if(t>c+2.8&&t<c+3.9)o.R[1]+=Math.max(0,Math.sin(t*6))*.03}if(t>1.18&&t<1.5)o.d[1][0]-=Math.max(0,Math.sin((t-1.18)*20))*.05};
    // desde los ojos
    const re=M(.36,.68,.72,.7,.26),bk=M(.13,.78,.56,.9,.26),V=[.5,.35,0],c1=c=>[[c+.05,{r:re,w:V}],[c+.58,{r:bk,w:[.3,.2,0]}],[c+1.9,{r:bk}],[c+2.35,{r:M(.42,.72,.72,.8,.26),w:V},'o'],[c+3.9,{r:M(.42,.72,.72,.8,.26)}],[c+4.1,{r:M(.46,.6,.7,.8,.26)}],[c+4.7,{r:re}]];
    const O0=[[0,{r:M(.5,.3,.5,.7,.26),l:M(.5,.2,.4,.7),w:V,m:['pinza','puno']}],[.55,{r:bk,w:[.3,.2,0]},'o'],[.8,{r:bk}],[1.18,{r:M(.24,.84,.72,.9,.16),l:M(.1,.7,.66,.6,.2),w:[.2,.5,0],m:['palma','puno']}],[2.3,{r:M(.24,.84,.72,.9,.16),l:M(.1,.7,.66,.6,.2)}],[2.6,{r:bk,l:M(.5,.2,.4,.7),w:[.3,.2,0],m:['pinza','puno']}],[2.95,{r:re,w:V},'o'],...c1(3.7),...c1(9.1),[14.1,{r:re,m:['pinza','puno']}],[14.55,{r:M(.3,.8,.56,1,.26)}],[14.75,{r:M(.34,.84,.96,.6,.2),m:['abierta','puno']},'k'],[15.1,{r:M(.4,.7,.8,.6,.2)}],[this.T,{r:M(.4,.5,.5,.6),l:M(.4,.5,.5,.6),w:V}]];
    return[mk(this.T,A0,{mala:1,f}),mk(this.T,O0,{f:(t,o)=>{for(const c of[3.7,9.1])if(t>c+4.05&&t<c+4.5)o.w[0]+=Math.max(0,Math.sin((t-c-4.05)*28))*.4}})]},
  init(){if(this.tx)return;const c=(w,h,f)=>{const q=document.createElement('canvas');q.width=w;q.height=h;f(q.getContext('2d'));const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;return t};
    // tres nubecitas deshilachadas
    this.tx=[1,2,3].map(s=>c(128,128,g=>{const r=Evento.rnd(s*37);for(let i=0;i<26;i++){const a=r()*6.283,d=r()*r()*34,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,R=9+r()*20,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(255,255,255,${.24+r()*.2})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}g.globalCompositeOperation='destination-out';for(let i=0;i<9;i++){g.strokeStyle=`rgba(0,0,0,${.12+r()*.2})`;g.lineWidth=2+r()*5;g.beginPath();let x=r()*128,y=r()*128;g.moveTo(x,y);g.bezierCurveTo(r()*128,r()*128,r()*128,r()*128,r()*128,r()*128);g.stroke()}}));
    this.gl=c(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,240,200,1)');q.addColorStop(.3,'rgba(255,150,50,.75)');q.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
    this.fl=c(32,64,g=>{const q=g.createRadialGradient(16,44,1,16,40,24);q.addColorStop(0,'#fffbe0');q.addColorStop(.35,'#ffd050');q.addColorStop(.75,'#ff7a20');q.addColorStop(1,'rgba(255,80,0,0)');g.fillStyle=q;g.beginPath();g.moveTo(16,2);g.bezierCurveTo(22,20,30,32,28,46);g.bezierCurveTo(26,62,6,62,4,46);g.bezierCurveTo(2,32,12,22,16,2);g.fill()});
    this.gp=merge([[S.cyl,'#e8973c',0,0,.028,.0165,.056,.0165,1.571],[S.cyl,'#fffaf0',0,0,.117,.0155,.122,.0155,1.571],[S.cyl,'#8f8a86',0,0,.183,.0145,.012,.0145,1.571]]);
    this.gq=merge([[taper(.021,.009,.19),'#efe6cc',0,0,.095,1,1,1,1.571],[S.cyl,'#d8caa0',0,0,.012,.008,.03,.008,1.571],[S.cyl,'#8f8a86',0,0,.19,.02,.01,.02,1.571]]);
    this.ge=merge([[S.box,'#c8322f',0,0,0,.05,.1,.026],[S.box,'#d8dce6',0,.06,0,.05,.028,.026],[S.cyl,'#5a5560',.012,.08,0,.012,.026,.012,1.571]]);
    this.mt=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})},
  // Un pucho con su brasa y su resplandor
  pucho(k){this.init();const g=new THREE.Group(),m=new THREE.Mesh(k=='porro'?this.gq:this.gp,this.mt),b=new THREE.Mesh(S.sph,new THREE.MeshBasicMaterial({color:'#ff6a20'})),s=new THREE.Sprite(new THREE.SpriteMaterial({map:this.gl,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));b.scale.set(.0165,.0165,.012);b.position.z=s.position.z=k=='porro'?.198:.192;s.scale.setScalar(.12);g.add(m,b,s);g.userData={b,s,k};m.frustumCulled=false;return g},
  briq(){this.init();const g=new THREE.Group(),m=new THREE.Mesh(this.ge,this.mt),f=new THREE.Sprite(new THREE.SpriteMaterial({map:this.fl,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));f.center.set(.5,.12);f.position.y=.085;f.scale.set(.05,.1,1);const r=new THREE.Sprite(new THREE.SpriteMaterial({map:this.gl,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}));r.position.y=.12;r.scale.setScalar(.34);g.add(m,f,r);g.userData={f,r};return g},
  // Cada uno lleva dos juegos: el del cuerpo y, si soy yo en primera persona, el de los ojos
  juego(o,k){if(o.pi&&o.pi.k!=k)this.saca(o);if(!o.pi){o.pi={k,c:this.pucho(k),e:this.briq()}}return o.pi},
  saca(o){const p=o.pi;if(!p)return;p.c.parent?.remove(p.c);p.e.parent?.remove(p.e);for(const g of[p.c,p.e])g.traverse(m=>{if(m.material&&m.material!=this.mt)m.material.dispose()});o.pi=null},
  humo(x,y,z,vx,vy,vz,s0,s1,a,T){this.init();let o=this.H.find(o=>o.t<=0);if(!o){if(this.H.length>=(OPT.q?64:30))return;o={m:new THREE.Sprite(new THREE.SpriteMaterial({map:this.tx[this.H.length%3],transparent:true,depthWrite:false,color:'#ddd8e2'})),t:0};o.m.renderOrder=5;scene.add(o.m);this.H.push(o)}
    o.m.visible=true;o.m.position.set(x,y,z);Object.assign(o,{vx,vy,vz,s0,s1,a,T,t:T,r:rnd(-.8,.8),w:rnd(0,6)});o.m.material.rotation=rnd(0,6);o.m.scale.setScalar(s0);o.m.material.opacity=0},
  suena(k){if(!AU.on||!AU.c)return;const t=AU.c.currentTime;if(k=='click'){AU.n(t,.025,.35,5200,1.2,'highpass');AU.n(t+.03,.5,.05,900,.6)}else if(k=='pita')AU.n(t,.9,.045,5200,2.2);else AU.n(t,1,.05,1100,.7)},
  // Uno que fuma: r fase, dt. mb: lo lleva en la boca caminando
  uno(A,r,k,dt,mb,o=A){const yo=!!me&&A===me.a,ojo=yo&&Primera.on&&!me.drive&&!me.ride&&Primera.vm?.visible,J=this.juego(o,k),V=Primera,c=J.c,e=J.e,q=this.v[0],d=this.v[1];
    if(r.no){c.visible=e.visible=false;return}c.visible=true;
    if(ojo){if(r.b){if(c.parent!=V.vm)V.vm.add(c);c.position.set(.012,.845,.4);c.rotation.set(.1,-.1,0);c.scale.set(.5,.5,.7)}else{if(c.parent!=V.Rw)V.Rw.add(c);this.dedos(c)}}
    else if(r.b){if(c.parent!=A.hd)A.hd.add(c);const J=this.jb(A);c.position.set(.008,J[0]+.0005,J[1]-.01);c.rotation.set(.1,.08,0);c.scale.set(.6,.6,.84)}
    else{if(c.parent!=A.wriR)A.wriR.add(c);this.dedos(c)}
    if(!ojo&&!mb)this.lleva(A,c,e);
    e.visible=r.f>0||r.e;if(e.visible){const L=ojo?V.Lw:A.wriL;if(e.parent!=L)L.add(e);if(ojo){e.position.set(.07,-.2,.16);e.rotation.set(1.45,0,0);e.scale.setScalar(.6)}else{e.position.set(.038,-.112,.05);e.rotation.set(1.5708,0,0);e.scale.setScalar(.62)}const f=e.userData.f,h=1+Math.sin(time*31)*.12+Math.sin(time*53)*.08;f.visible=e.userData.r.visible=r.f>0;f.scale.set(.05*r.f,.11*r.f*h,1);e.userData.r.material.opacity=.55*r.f*h}
    const u=c.userData,g=.35+.65*r.br;u.b.material.color.setRGB(1,.18+.4*r.br,.05+.12*r.br);u.s.material.opacity=.28+.7*r.br;u.s.scale.setScalar(.07+.1*r.br+Math.sin(time*9)*.004);
    // hilo de humo de la brasa
    if((J.h=(J.h||0)-dt)<=0){J.h=OPT.q?.13:.3;u.b.updateWorldMatrix(true,false);q.setFromMatrixPosition(u.b.matrixWorld);this.humo(q.x,q.y+.01,q.z,rnd(-.03,.03),.34,rnd(-.03,.03),ojo?.02:.035,ojo?.12:.24,ojo?.5:.7,ojo?1.1:1.7)}
    // lo que larga por la boca
    if(r.x>0&&(J.x=(J.x||0)-dt)<=0){J.x=.045;if(ojo){cam.getWorldDirection(d);q.copy(cam.position).addScaledVector(d,.3);q.y-=.13;this.humo(q.x,q.y,q.z,d.x*rnd(.8,1.3)+rnd(-.12,.12),d.y+rnd(.05,.22),d.z*rnd(.8,1.3)+rnd(-.12,.12),.05,rnd(.5,.8),.6*r.x,1.6)}
      else{A.hd.updateWorldMatrix(true,false);q.set(0,this.bo(A),.27).applyMatrix4(A.hd.matrixWorld);d.set(0,.05,1).transformDirection(A.hd.matrixWorld);const s=rnd(.7,1.25);this.humo(q.x,q.y,q.z,d.x*s+rnd(-.1,.1),d.y*s+.12,d.z*s+rnd(-.1,.1),.07,rnd(.55,.95),.85*r.x,2.1)}}},
  bo(A){return this.jb(A)[0]},
  // labios de esta cara: alto y cuánto sale
  jb(A){const J=A.jbo;if(J&&J.l===A.look)return J;const h=CARNE.h[Carne.cabeza(A.look)]||CARNE.h.a0,o=[h[5],h[6]];o.l=A.look;return A.jbo=o},
  // entre el pulgar y el índice, cerca del filtro
  PP:[-.092,-.138,.037],
  dedos(c){const P=this.PP;c.position.set(P[0],P[1],P[2]+.042);c.rotation.set(0,Math.PI,0);c.scale.set(.6,.6,.84)},
  // Las manos van solas a donde tienen que ir: la derecha agarra el pucho en los labios, la izquierda arrima la llama a la punta
  lleva(A,c,e){const t=A.a_t,S=(a,b)=>smo(a,b,t);let w=S(.28,.6)*(1-S(.85,1.15));w=Math.max(w,S(2.35,2.62)*(1-S(2.76,3.15)));for(const q of[3.7,9.1])w=Math.max(w,S(q+.12,q+.6)*(1-S(q+2.04,q+2.5)));const l=S(1,1.32)*(1-S(2.32,2.62));if(w<=0&&l<=0)return;
    const o=this.o||(this.o={p:new THREE.Vector3(),z:new THREE.Vector3(),y:new THREE.Vector3(),q:[0,1,2].map(()=>new THREE.Quaternion()),m:new THREE.Matrix4(),i:new THREE.Matrix4(),b:new THREE.Vector3(),f:new THREE.Vector3(),r:new THREE.Vector3(),u:new THREE.Vector3()}),J=this.jb(A),P=this.PP;
    A.hd.updateWorldMatrix(true,false);A.chest.updateWorldMatrix(true,false);const M=o.m.copy(A.chest.matrixWorld).invert().multiply(A.hd.matrixWorld),b=o.b.set(.008,J[0],J[1]-.01).applyMatrix4(M),f=o.f.set(.08,-.1,1).transformDirection(M),R=o.r.set(1,0,0).transformDirection(M),U=o.u.set(0,1,0).transformDirection(M);
    const go=(a,el,wr,s,hp,k,jx)=>{const q=o.q;q[0].copy(a.quaternion);q[1].copy(el.quaternion);q[2].copy(wr.quaternion);A3.va(a,el,wr,o,s,hp,jx);a.quaternion.slerp(q[0],1-k);el.quaternion.slerp(q[1],1-k);wr.quaternion.slerp(q[2],1-k)};
    if(w>0){o.p.copy(b).addScaledVector(f,.042);o.z.copy(f).negate();o.y.set(0,0,0).addScaledVector(R,-.5).addScaledVector(U,.85);go(A.armR,A.elbR,A.wriR,1,P,w,A3.v6.set(.55,-1,.1))}
    if(l>0){o.p.copy(b).addScaledVector(f,.142).addScaledVector(U,-.088);o.z.copy(U).addScaledVector(f,.08);o.y.set(0,0,0).addScaledVector(R,.85).addScaledVector(f,-.35);go(A.armL,A.elbL,A.wriL,-1,[.038,-.112,.05],l,A3.v6.set(-.7,-1,.15))}},
  tira(A){const c=A.pi?.c;if(!c)return;const q=this.v[2],f=A.root.rotation.y;c.updateWorldMatrix(true,false);q.setFromMatrixPosition(c.matrixWorld);if(!(q.y>.3))return;const o=this.co||(this.co={m:this.pucho('pucho')});if(!o.m.parent)scene.add(o.m);o.m.position.copy(q);o.m.visible=true;o.t=5;o.vx=Math.sin(f)*3.4+rnd(-.5,.5);o.vz=Math.cos(f)*3.4+rnd(-.5,.5);o.vy=2.2;o.p=0;o.m.userData.s.material.opacity=.5},
  // Arranca. Si estás en algo que no te deja pararte, va a la boca y listo
  prende(k){this.mia={k,t:75,u:0};if(!me.drive&&!me.ride&&!me.job&&!(me.mv>.1)&&!(me.a.atk>0)&&!Mira.on&&!me.dead&&!In.gira){me.path=[];me.a.pose='fumar';me.a.ak='';me.emT=this.T}else this.mia.b=1},
  tick(dt){for(const o of this.H){if(o.t<=0)continue;o.t-=dt;const u=1-o.t/o.T,p=o.m.position;if(o.t<=0){o.m.visible=false;continue}const f=Math.exp(-dt*1.9);o.vx*=f;o.vz*=f;o.vy+=(.32-o.vy)*Math.min(1,dt*1.6);p.x+=(o.vx+Math.sin(o.w+u*5)*.07)*dt;p.y+=o.vy*dt;p.z+=(o.vz+Math.cos(o.w+u*4)*.07)*dt;o.m.scale.setScalar(o.s0+(o.s1-o.s0)*(1-(1-u)**2));o.m.material.opacity=o.a*Math.min(1,u*9)*(1-u)**1.2;o.m.material.rotation+=o.r*dt}
    const c=this.co;if(c&&c.t>0){c.t-=dt;const p=c.m.position;if(c.p<3){c.vy-=9.8*dt;p.x+=c.vx*dt;p.y+=c.vy*dt;p.z+=c.vz*dt;c.m.rotation.x+=dt*(14-c.p*5);if(p.y<.19){p.y=.19;c.p++;c.vy*=-.35;c.vx*=.5;c.vz*=.5;if(c.p>2)c.m.rotation.x=0;else PUM.sparks?.(p.x,.25,p.z,['#ffb040'],4,2,0,0,.8)}}c.m.visible=c.t>0;c.m.userData.s.material.opacity=Math.min(.5,c.t*.2)}
    if(mode!='play'){this.mia=null;return}const yo=me.a,cp=cam.position;
    for(const A of Rig.live){const f=A.ak=='fumar'||A.ak=='fumarS';if(!f){if(A.pi&&A!==yo)this.saca(A);continue}if(A.pr2)A.pr2.visible=false;const q=A.root.position;if((q.x-cp.x)**2+(q.z-cp.z)**2>1600)continue;if(A!==yo&&A.a_t>14)A.a_t=3.7;const t=A.a_t,r=this.fase(t);r.e=t>1&&t<2.45;const k=A===yo?this.mia?.k||'pucho':'pucho',b=A.pit||0;A.pit=t;this.uno(A,r,k,dt,0);
      if(A===yo){if(b<1.32&&t>=1.32)this.suena('click');for(const x of[1.75,4.6,10])if(b<x&&t>=x)this.suena('pita');for(const x of[3.05,6.05,11.45])if(b<x&&t>=x)this.suena('sale')}if(b<14.7&&t>=14.7){this.tira(A);if(A===yo)this.mia=null}}
    const m=this.mia;if(m&&yo.ak!='fumar'&&yo.ak!='fumarS'){m.t-=dt;if(m.t<=0||me.dead||yo.ag){this.mia=null;this.saca(yo);return}if(me.a.pose=='fumar')return;m.u=(m.u+dt)%6.5;const u=m.u,r={b:1,f:0,br:u>4&&u<5?Math.sin((u-4)*3.14):0,x:u>5.4&&u<6.1?.8:0};if(me.drive&&Primera.on)return void(yo.pi&&(yo.pi.c.visible=yo.pi.e.visible=false));this.uno(yo,r,m.k,dt,1)}else if(!m&&yo.pi&&yo.ak!='fumar'&&yo.ak!='fumarS')this.saca(yo)}};
{ const[a,b]=Pitada.clips();Actua.C.fumar=a;Actua.C.fumarS={...a,sit:1}; // sentado: los mismos brazos, con las piernas como estaban

  const oc=Ojos.clips;Ojos.clips=function(){return{...oc.call(this),fumar1:b}};Primera.C=null;
  const cu=Ojos.cual;Ojos.cual=function(){return me.a.ak=='fumar'||me.a.ak=='fumarS'?['fumar1',me.a.a_t]:cu.call(this)};
  const us=use;use=function(k){const n=P.it[k]||0,r=us(k);if((k=='pucho'||k=='porro')&&(P.it[k]||0)<n)Pitada.prende(k);return r};
  const pc=Primera.cam;Primera.cam=function(dt){pc.call(this,dt);if((me.a.ak=='fumar'||me.a.ak=='fumarS')&&this.p1)this.p1.visible=false};
  const tk=Tiros.tick;Tiros.tick=function(dt){tk.call(this,dt);Pitada.tick(dt)};
  // los brazos de primera persona son una copia: que no se copie también el pucho
  const ar=Primera.arms;Primera.arms=function(){const p=me.a.pi,L=[];if(p&&p.c.parent===me.a.wriR){me.a.wriR.remove(p.c);L.push([me.a.wriR,p.c])}if(p&&p.e.parent===me.a.wriL){me.a.wriL.remove(p.e);L.push([me.a.wriL,p.e])}const r=ar.call(this);for(const[a,b]of L)a.add(b);return r};
  // En la rueda de acciones: fumar y el guiño, que antes salía al subir de nivel
  const rl=Rueda.L;Rueda.L=function(){const L=rl.call(this),n=(P.it.pucho||0)+(P.it.porro||0),x=[['Fumar','fumar',n?`Te quedan ${n}`:'No tenés'],['Guiño','guino','']];const i=L.findIndex(l=>l[1]=='tomar');if(i<0)return L.length<8?[...L,x[0]]:L;L.splice(i,0,x[0]);L.push(x[1]);return L.slice(0,8)};
  const rh=Rueda.haz;Rueda.haz=function(k){if(k=='fumar'){ui.close();return emote('fumar')}if(k=='guino'){ui.close();if(!me.drive&&!me.ride){me.cq=1;me.cr=1}return}return rh.call(this,k)};
  const ci=cine;cine=function(l){ci(l);$('#cn b').textContent=me.gv||P.name;$('#cn span').textContent=me.gv?P.name:CLASSES[P.cls].n;me.gv=''};
  // y también cuando bajás a un jefe en la calle
  const km=killMob;killMob=function(m){const r=km(m);if(m.M?.boss&&!T&&!m.gui&&dist(m,me)<30){m.gui=1;const n=m.M.n;setTimeout(()=>{if(mode=='play'&&!me.dead&&!mobs.some(o=>o.agg&&o.st!='dead'&&dist(o,me)<14)){me.gv='Cayó '+n;me.cq=1}},2600)}return r}}
