// Motos: dos 110, una 125 de tierra, una 150 de calle y una 250 grande. Diseño y nombre propios. Se compran en lo de Don Cacho, entre la gente y por los pasillos pasan donde un auto no.
// Usan el mismo manejo que los autos (Fis3.auto) con otra caja de choque. Lo de acá: el modelo, cómo se sube el cuerpo (manos en el manubrio, pies en las pedalinas),
// la inclinación en las curvas, el willy con el turbo, los cortes de escape y salir volando si te la ponés.
// Todo va adentro de o.b: se inclina la moto entera y el que maneja copia esa misma inclinación.
const Dos={
  M:{tripa:{t:'cub',r:.4,F:.94,B:-.84,y:1.0,s:-.3,h:1.5,hz:.62,c:'#c8322f',c2:'#1d1b20',por:1},
    zanelita:{t:'cub',r:.4,F:.92,B:-.82,y:.98,s:-.3,h:1.48,hz:.6,c:'#2f5fb4',c2:'#d8d4ca',can:1},
    equis:{t:'end',r:.46,F:1.06,B:-.9,y:1.14,s:-.28,h:1.66,hz:.6,c:'#e8e2d6',c2:'#a92a22'},
    titana:{t:'cal',r:.42,F:1.02,B:-.88,y:1.04,s:-.34,h:1.52,hz:.56,c:'#23262e',c2:'#c9ccd6'},
    tornada:{t:'end',r:.5,F:1.14,B:-.96,y:1.24,s:-.3,h:1.78,hz:.62,c:'#b8242a',c2:'#17131c',g:1}},
  C:{tripa:{n:'La Tripa 110',lv:1,p:4500,s:'La del delivery, la del primo, la de todos',d:'Gasta nada, va a todos lados y con el escape libre se la escucha de tres cuadras.',mo:2,hz:88,dr:{v:13.5,a:11,t:3.1,g:9,arm:1.15},sz:[1.3,.52]},
    zanelita:{n:'La Zanelita 110',lv:1,p:3600,s:'Con canasto, para los mandados',d:'La de la tía. Entra un kilo de pan, la garrafa y tu prima.',mo:1,hz:82,dr:{v:12.5,a:9,t:3,g:9,arm:1.15},sz:[1.3,.52]},
    equis:{n:'La Equis 125',lv:3,p:8200,s:'Finita, alta y de tierra',d:'Sube cordones, pasa baldíos y se mete por donde no hay calle.',mo:1,hz:76,dr:{v:15.5,a:13,t:3,g:8,arm:1.1},sz:[1.4,.52]},
    titana:{n:'La Titana 150',lv:5,p:9800,s:'La de calle que no falla',d:'Tanque lleno un lunes y todavía sobra el domingo.',mo:1,hz:70,dr:{v:17,a:13,t:2.8,g:11,arm:1.05},sz:[1.38,.54]},
    tornada:{n:'La Tornada 250',lv:8,p:16500,s:'La que todos miran y ninguno encuentra',d:'Alta, colorada y con un pique que te levanta la rueda sola.',mo:1,hz:60,dr:{v:20,a:17,t:2.8,g:10,arm:1},sz:[1.5,.56]}},
  G:{},es:k=>!!CARS[k]?.mo,
  geo(k,col){const key=k+col;if(this.G[key])return this.G[key];const m=this.M[k],c=col||m.c,c2=m.c2,K='#17151a',A='#8d9098',H='#5c5a62',B=S.box,C=S.cyl,Q=S.sph,L=[],F=[],P=[],p=(g,q,x,y,z,a,b,d,rx=0,ry=0,rz=0)=>L.push([g,q,x,y,z,a,b,d,rx,ry,rz]),f=(g,q,x,y,z,a,b,d,rx=0,ry=0,rz=0)=>F.push([g,q,x,y,z,a,b,d,rx,ry,rz]),n=(g,q,x,y,z,a,b,d,rx=0,ry=0,rz=0)=>P.push([g,q,x,y,z,a,b,d,rx,ry,rz]),Y=m.y,r=m.r;
    // un caño entre dos puntos
    const ca=(o,q,a,b,w)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),yz=Math.atan2(dz,dy);o(C,q,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,l,w,yz,0,-Math.asin(dx/l))};
    // motor, cuadro, horquillón y escape: lo que tienen todas
    p(B,'#3a383f',0,r+.02,.02,.24,.26,.42);p(C,H,0,r+.2,.16,.13,.3,.13,m.t=='cub'?1.25:.45);for(let i=0;i<5;i++)p(C,A,0,r+(m.t=='cub'?.16:.1+i*.05),(m.t=='cub'?.14+i*.055:.13+i*.02),.155,.014,.155,m.t=='cub'?1.25:.45);p(C,A,.14,r,.05,.13,.05,.13,0,0,1.571);p(C,A,-.14,r,.02,.11,.05,.11,0,0,1.571);
    for(const s of[-1,1]){ca(p,K,[s*.1,r+.02,-.1],[s*.11,r,m.B],.035);ca(p,c=='#23262e'?A:K,[s*.12,Y-.16,m.B+.16],[s*.13,r+.06,m.B+.06],.03);p(C,c=='#23262e'?A:c2,s*.13,(Y+r)/2-.06,m.B+.11,.05,.24,.05,.2);p(C,K,s*.2,r-.06,-.06,.022,.18,.022,0,0,1.571);p(B,K,s*.27,r-.05,-.06,.11,.025,.06);p(C,K,s*.18,r+.04,-.5,.02,.14,.02,0,0,1.571);p(B,K,s*.25,r+.05,-.5,.09,.022,.05)}
    const ey=m.t=='end'?Y-.3:r-.06;ca(p,A,[.13,r+.02,.24],[.17,r-.12,-.1],.03);ca(p,A,[.17,r-.12,-.1],[.19,ey,-.42],.03);p(C,m.g?K:'#b0b2ba',.2,ey+(m.t=='end'?.05:.01),-.72,.07,.6,.07,1.571-(m.t=='end'?.22:.06));p(C,'#101013',.2,ey+(m.t=='end'?.12:.03),-1.03,.045,.03,.045,1.4);
    // guardabarros de atrás, faro y patente
    const gb=(o,q,y,z,R,a0,a1,w)=>{for(let i=0;i<6;i++){const a=a0+(a1-a0)*i/5;o(B,q,0,y+Math.cos(a)*R,z+Math.sin(a)*R,w,.03,R*(a1-a0)/5*1.15,a)}};
    if(m.t=='end'){n(B,c,0,Y+.01,m.B-.16,.2,.045,.62,-.2);n(B,c,0,Y-.02,m.B+.2,.26,.12,.5)}else gb(p,m.t=='cub'?K:A,r,m.B,r+.07,-1.9,-.1,.17);
    p(B,K,0,Y-.1,m.B-.22,.2,.1,.1);p(B,'#e8e2d6',0,Y-.26,m.B-.3,.2,.13,.015,-.25);p(B,'#17131c',0,Y-.26,m.B-.311,.16,.04,.01,-.25);
    if(m.t=='cub'){ // plástico: escudo, panza, costados y asiento largo
      for(const s of[-1,1]){n(B,c,s*.19,.74,.5,.2,.74,.05,-.22,s*-.35,s*.06);n(B,c,s*.15,Y-.2,-.36,.05,.22,.78,.1);n(B,c2,s*.18,Y-.17,-.4,.012,.06,.6,.14)}n(B,c,0,.8,.47,.14,.7,.1,-.22);n(B,c,0,.66,.08,.18,.14,.62,.34);n(B,c,0,Y-.17,-.72,.24,.18,.36,.12);
      p(B,'#201d22',0,Y-.03,-.34,.3,.1,.66,.02);p(B,'#201d22',0,Y-.0,-.62,.26,.1,.42,.05);if(m.por){p(B,K,0,Y+.05,-1.0,.3,.03,.34);for(const s of[-1,1])ca(p,K,[s*.13,Y+.03,-.86],[s*.13,Y-.18,-.8],.016)}if(m.can){p(B,A,0,Y+.06,-1,.32,.025,.36);for(const s of[-1,1])ca(p,A,[s*.14,Y+.05,-1.1],[s*.12,r+.1,-.84],.016)}}
    else{ // tanque, asiento y costados
      const e=m.t=='end',T=Y+.12;n(Q,c,0,T,.14,e?.17:.2,e?.15:.17,.36,e?-.24:-.08);n(B,c,0,T-.06,.16,e?.26:.3,.12,.42,e?-.24:-.06);p(C,A,0,T+.15,.16,.05,.03,.05);for(const s of[-1,1]){n(B,c2,s*(e?.16:.19),T+.0,.14,.02,.07,.4,e?-.24:-.06);if(e)n(B,c,s*.17,T-.14,.3,.03,.3,.34,-.35,s*.14);else n(B,c2=='#c9ccd6'?c:c2,s*.13,Y-.18,-.24,.05,.2,.3,.1)}
      p(B,'#201d22',0,Y-.01,-.36,e?.22:.28,.09,e?.9:.84,e?-.03:.03);p(B,'#201d22',0,Y+.03,-.66,e?.2:.26,.07,.36,.03);if(!e)p(C,A,0,Y+.06,-.84,.022,.34,.022,0,0,1.571)}
    // ---- lo que dobla: horquilla, guardabarros, faro, tablero y manubrio. El origen está arriba de la rueda de adelante
    const hy=m.h,hz=m.hz-m.F;for(const s of[-1,1]){ca(f,m.t=='end'?c2:A,[s*.11,r,0],[s*.11,hy-.12,hz-.02],.034);f(C,K,s*.11,r+.22,-.1*(r+.22-r)/(hy-r),.048,.3,.048,Math.atan2(hz,hy-r))
      if(m.t=='cub'){ca(f,K,[s*.08,hy,hz-.03],[s*.4,hy+.02,hz-.16],.02)}else{ca(f,m.g?K:A,[s*.06,hy-.02,hz],[s*.24,hy+.1,hz-.02],.018);ca(f,m.g?K:A,[s*.24,hy+.1,hz-.02],[s*.47,hy+.07,hz-.16],.018)}
      const gx=m.t=='cub'?.4:.45,gy=m.t=='cub'?hy+.02:hy+.07;f(C,'#201d22',s*gx,gy,hz-.15,.032,.17,.032,0,s*.35,1.571);ca(f,K,[s*(gx-.1),gy-.01,hz-.08],[s*(gx+.04),gy-.03,hz-.05],.01);
      if(!m.can||s>0){ca(f,K,[s*.24,gy+.02,hz-.1],[s*.36,gy+.26,hz-.06],.01);f(Q,K,s*.37,gy+.3,hz-.06,.085,.06,.02)}f(Q,'#ff9a3c',s*.2,hy-.1,hz+.16,.035,.035,.035)}
    f(C,A,0,hy-.14,hz+.01,.05,.28,.05,-.3);
    if(m.t=='cub'){n(Q,c,0,0,0,.001,.001,.001);f(Q,c,0,hy-.0,hz+.06,.19,.14,.17);f(B,K,0,hy+.08,hz-.04,.22,.05,.12,.5);if(m.can){for(let i=0;i<5;i++){f(B,'#b0b2ba',-.16+i*.08,hy-.2,hz+.48,.012,.26,.012);f(B,'#b0b2ba',-.16+i*.08,hy-.33,hz+.34,.012,.012,.3)}for(const q of[-.33,-.2,-.07])for(const s of[-1,1]){f(B,'#b0b2ba',0,hy+q,hz+.34+s*.15,.34,.012,.012);f(B,'#b0b2ba',s*.17,hy+q,hz+.34,.012,.012,.3)}f(Q,'#c8a070',-.05,hy-.18,hz+.34,.1,.07,.13)}for(let i=0;i<6;i++){const a=-.9+i*.34;f(B,c,0,r+Math.cos(a)*(r+.06),Math.sin(a)*(r+.06),.16,.03,.17,a)}}
    else if(m.t=='end'){f(B,c,0,r+r+.24,.1,.17,.03,.62,.04);f(B,c,0,hy-.14,hz+.17,.28,.34,.05,-.16);f(B,K,0,hy+.02,hz+.05,.22,.1,.04,.5)}
    else{f(C,c,0,hy-.1,hz+.14,.15,.12,.15,1.571);f(C,A,0,hy-.1,hz+.21,.155,.02,.155,1.571);for(const s of[-1,1])f(C,K,s*.07,hy+.02,hz+.04,.06,.06,.06,.6);for(let i=0;i<6;i++){const a=-.8+i*.32;f(B,c,0,r+Math.cos(a)*(r+.06),Math.sin(a)*(r+.06),.15,.025,.17,a)}}
    // faros
    const lf=m.t=='end'?[[B,'#fff1c8',0,hy-.18,hz+.205,.19,.13,.02,-.16]]:m.t=='cub'?[[Q,'#fff1c8',0,hy-.02,hz+.19,.12,.085,.05]]:[[C,'#fff1c8',0,hy-.1,hz+.222,.135,.012,.135,1.571]],lt=[[B,'#ff2a24',0,Y-.09,m.B-.275,.17,.07,.02]];
    // rueda: cubierta, llanta y rayos (o palitos)
    const w=[[new THREE.TorusGeometry(r-.055,.055*(m.t=='end'?1.15:1),8,30),'#1b191c',0,0,0,1,1,1,0,1.571],[new THREE.TorusGeometry(r-.12,.016,6,30),A,0,0,0,1,1,1.6,0,1.571],[C,H,0,0,0,.06,.16,.06,0,0,1.571],[C,A,.05,0,0,.13,.012,.13,0,0,1.571]];if(m.t=='end')for(let i=0;i<22;i++){const a=i*.2856;w.push([B,'#1b191c',0,Math.cos(a)*r,Math.sin(a)*r,.1,.035,.05,a])}const ra=m.t=='cal'?5:14;for(let i=0;i<ra;i++){const a=i*6.2832/ra;w.push([B,m.t=='cal'?'#3a383f':A,(i%2?.02:-.02)*(ra>5?1:0),Math.cos(a)*(r-.12)/2,Math.sin(a)*(r-.12)/2,ra>5?.008:.05,r-.14,ra>5?.008:.06,a])}
    return this.G[key]={p:merge(P),t:merge(L),f:merge(F),w:merge(w),lf:merge(lf),lt:merge(lt)}},
  arma(k,x,z,r,m=[]){const M=Manejo.mats(),D=this.M[k],g=this.geo(k,PAINT[m[0]|0]||''),o=new THREE.Group(),b=o.b=new THREE.Group(),h=o.hq=new THREE.Group(),ad=(q,t,p,s=1)=>{const e=new THREE.Mesh(q,t);e.castShadow=!!s;p.add(e);return e};b.y0=0;o.add(b);ad(g.p,Manejo.fin(0),b);ad(g.t,M.trim,b);o.T=ad(g.lt,M.T,b,0);h.position.z=D.F;b.add(h);ad(g.f,M.trim,h);ad(g.lf,M.F,h,0);o.wf=ad(g.w,M.trim,h);o.wf.position.y=D.r;o.wb=ad(g.w,M.trim,b);o.wb.position.set(0,D.r,D.B);o.w=[];o.k=k;o.dos=1;o.position.set(x,0,z);o.rotation.y=r;scene.add(o);return o},
  // velocidad, dirección, inclinación y willy
  anim(o,dt,my){const D=this.M[o.k],x=o.position.x,z=o.position.z,f=o.rotation.y,p=o.pp;o.pp=[x,z,f];if(!p||dt<=0)return;const vx=(x-p[0])/dt,vz=(z-p[1])/dt;if(Math.hypot(vx,vz)>60)return;const v=vx*Math.sin(f)+vz*Math.cos(f),yr=wrap(f-p[2])/dt;o.v=(o.v||0)+(v-(o.v||0))*Math.min(1,dt*12);o.wf.rotation.x+=v*dt/D.r;o.wb.rotation.x+=v*dt/D.r;
    const su=o.su>time,tb=my&&Manejo.tb&&o.v>1.5,k=Math.min(1,dt*6),st=my?clamp(Manejo.st||0,-1,1)*.34/(1+Math.abs(o.v)*.14):clamp(yr*1.4/(Math.abs(o.v)+2),-.4,.4);o.st=(o.st||0)+(st-(o.st||0))*k;o.hq.rotation.y=su?o.st:.42;
    const L=su?clamp(-yr*o.v*.05,-.62,.62):.13,b=o.b;o.lz=(o.lz||0)+(L-(o.lz||0))*Math.min(1,dt*(su?7:4));const ac=clamp((o.v-(o.lv??o.v))/dt,-20,20);o.lv=o.v;o.ac=(o.ac||0)+(ac-(o.ac||0))*Math.min(1,dt*6);
    const W=tb?(o.v<14?.62:.3):clamp(o.ac*.012,-.05,.07);o.wy=(o.wy||0)+(W-(o.wy||0))*Math.min(1,dt*(tb?3.4:5));b.rotation.set(-o.wy+Math.sin(time*31)*.0025*Math.min(1,Math.abs(o.v)/4),0,o.lz);b.position.y=Math.max(0,o.wy)*-D.B*.92+Math.abs(Math.sin(time*9))*.008*Math.min(1,Math.abs(o.v)/6);b.position.z=0;
    // cortes: al soltar el acelerador, el escape larga un par de tiros
    if(my){const th=keys.w||keys.ArrowUp||Math.hypot(joy.x,joy.y)>.2;if(o.th&&!th&&o.v>7||o.tb&&!Manejo.tb&&o.v>6)o.co=3;o.th=th;o.tb=Manejo.tb;if(o.co>0&&(o.ct=(o.ct||0)-dt)<=0){o.co--;o.ct=rnd(.07,.16);const s=Math.sin(f),c=Math.cos(f);puff(x-s*1.1+c*.2,.5,z-c*1.1-s*.2,['#ffb040','#fff','#8a8690'],3,1.2,.6,.3);if(AU.on&&AU.c)AU.n(AU.c.currentTime,.06,.3,900,1.2)}}},
  // ---- Arriba de la moto
  lug(A){const{o,i}=A.dos,D=this.M[o.k],b=o.b,f=o.rotation.y,z=D.s-i*(i>1?.3:.42);A.root.rotation.set(b.rotation.x,f,b.rotation.z,'YXZ');const v=this.v0||(this.v0=new THREE.Vector3());v.set(0,0,z).applyEuler(A.root.rotation);A.root.position.set(o.position.x+v.x,o.position.y+b.position.y+v.y,o.position.z+v.z);A.face=f;return z},
  monta(A,dt){const{o,i}=A.dos,D=this.M[o.k],z=this.lug(A),R=A.rg,V=Math.abs(o.v||0),q=Math.min(1,V/14),B=A.body,cub=D.t=='cub';if(!A.mf){A.mf=[0,1].map(()=>({p:new THREE.Vector3(),q:new THREE.Quaternion()}));A.mh=[new THREE.Vector3(),new THREE.Vector3()]}
    if(!A.mk1){A.mk1=1;A.mano?.('armL','puno');A.mano?.('armR',i?'abierta':'puno')}A.torso.rotation.set((i?.1:.2)+.16*q,0,-o.lz*.25*(i?1:1));if(A.chest)A.chest.rotation.set(.1+.1*q,0,0);A.head.rotation.set(-.3-.24*q,clamp((o.st||0)*1.6,-.6,.6),-o.lz*.45);A.body.rotation.set(0,0,0);A.body.position.x=0;A.body.position.z=0;
    B.updateMatrix();const pz=i?-.5:-.06,py=i?D.r+.12:D.r+.02,qi=Rig.q[1];for(let k=0;k<2;k++){const s=k?1:-1,pie=!i&&V<.7&&k==0&&o.su>time;A.mf[k].p.set(s*(pie?.46:.27),pie?.15:py+.06,pz-z+(pie?.1:0));A.mf[k].q.setFromEuler(Rig.e.set(pie?0:.16,s*.18,0))}A.pies=A.mf;Rig.pisa(A,R,A.look.scale||1);A.pies=null;
    if(!i){const a=o.hq.rotation.y,c=Math.cos(a),n=Math.sin(a),hx=cub?.4:.45,hy=D.h+(cub?.02:.07)-.08,hz=D.hz-D.F-.21;for(let k=0;k<2;k++){const s=k?1:-1;A.mh[k].set(s*hx*c+hz*n,hy,D.F-s*hx*n+hz*c-z)}}else for(let k=0;k<2;k++)A.mh[k].set((k?1:-1)*.2,D.y+.42,.34);
    A.manos=A.mh;Rig.agarra(A);A.manos=null;if(!i)for(const k of['wriL','wriR'])A[k].rotation.set(-.5,0,0);A.root.updateMatrixWorld(true)},
  baja(A){if(!A?.dos)return;A.dos=null;A.mk1=0;A.root.rotation.set(0,A.root.rotation.y,0,'XYZ');A.mano?.('armL','');A.mano?.('armR','');if(A.h0s){A.head.scale.copy(A.h0s);A.h0s=null}A.root.visible=true},
  // En primera persona se ve el manubrio, tus brazos y las rodillas: se esconde solo la cabeza
  ojos(o,dt){const A=me.a;if(!A.dos)return;this.lug(A);if(!A.h0s){A.h0s=A.head.scale.clone()}A.head.scale.setScalar(.001);A.root.visible=true;const D=this.M[o.k],f=o.rotation.y,i=A.dos.i,q=Math.min(1,Math.abs(o.v||0)/14),v=this.v1||(this.v1=new THREE.Vector3());v.set(0,D.y+1.1-.06*q,.34+.12*q-i*.1);A.root.updateMatrixWorld(true);A.root.localToWorld(v);const e=wrap(OPT.yaw-f-Math.PI),df=clamp(e,-2.3,2.3);if(Math.abs(e)>2.3)OPT.yaw=wrap(f+Math.PI+df);const a=f+df+(o.st||0)*.25,p=-.2-(o.b.rotation.x||0)*.7,sk=shk()*Math.sin(time*37)*(me.shake+.006*q);cam.fov=72+10*q+(Manejo.tb?6:0);cam.near=.04;cam.far=190;cam.position.set(v.x,v.y+sk*.3,v.z);cam.up.set(0,1,0);cam.lookAt(v.x+Math.sin(a)*Math.cos(p),v.y+sk*.3+Math.sin(p),v.z+Math.cos(a)*Math.cos(p));cam.rotateZ((o.lz||0)*-.55);cam.updateProjectionMatrix()},
  // Te la ponés: la moto queda y vos seguís
  vuela(v){const d=me.drive;if(!d||d.rc||!this.es(d.k))return;const f=Math.atan2(d.vx||Math.sin(d.f),d.vz||Math.cos(d.f));carOut();Vivo.tumba(f,clamp(v*.28,1.6,4),1.7);if(!me.safe)hurtMe(D.mhp*clamp(v*.011,.06,.2),{M:{n:'el asfalto'},x:me.x,z:me.z,lv:P.lvl});say(me,pick(['¡La concha de la lora!','¡Uh, la moto!','Me la puse','¡El tobillo, culiado!']),2)},
  pinta(){const m=Cars.my();return`<h3>Pintar ${CARS[P.car].n}, ${money(MODP.c)}</h3><div class="sw">${PAINT.map((c,i)=>`<button data-a="mod" data-v="c:${i}" style="--c:${c||Dos.M[P.car].c}" class="${m[0]==i?'on':''}" aria-label="${i?'Pintura '+i:'Pintura de fábrica'}" ${i&&m[0]!=i&&P.$<MODP.c?'disabled':''}></button>`).join('')}</div><p>Con el turbo levanta la rueda. Si chocás fuerte, salís volando.</p>`}};
for(const k in Dos.C){const C=CARS[k]=Dos.C[k],M=Dos.M[k];C.c=M.c;
  // medidas para las cámaras, las marcas y los choques
  CHP[k]={L:C.sz[0]*2/CS,W:C.sz[1]*2/CS,wz:-M.B/CS,r:M.r/CS,mo:1,b:[[1,.3],[1,.8],[-1,.8]],g:[[M.hz/CS,M.h/CS],[.1,1.1],[-.5,.9]],win:[],door:[.3],lamp:[0,.8,.05,.05],tail:[0,.7,.05,.05]};
  Cars.seats[k]=[1/CS,0,0,M.s/CS,(M.s-.42)/CS];Cars.roof[k]=[1,0];
  CARSVG[k]='<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><circle cx="7" cy="24" r="5"/><circle cx="27" cy="24" r="5"/><path d="M7 24l6-8h9l5 8M13 16l-4-3M22 16l-2-7h4M14 16l4 8h-6"/></svg>'}
LOT.show.push(['tripa',-136.9,71.3],['zanelita',-135.7,71.3],['equis',-134.5,71.3],['titana',-119.6,71.3],['tornada',-118.3,71.3]);
{const pu=Manejo.put;Manejo.put=function(k,x,z,r,m){return Dos.es(k)?Dos.arma(k,x,z,r,m):pu.call(this,k,x,z,r,m)};
 const an=Manejo.anim;Manejo.anim=function(o,dt,my){return o.dos?Dos.anim(o,dt,my&&!!me?.drive):an.call(this,o,dt,my)};
 const si=Cars.sit;Cars.sit=function(A,o,i){if(!o.dos){if(A?.dos)Dos.baja(A);return si.call(this,A,o,i)}if(!A)return;this.now.add(A);o.su=time+.2;A.dos={o,i};A.vol=null;A.car=o;A.sh=Dos.M[o.k].y;A.seated='s';A.root.scale.setScalar(1);A.hand.visible=false;if(A.wings)A.wings.visible=false;Dos.lug(A)};
 const ct=Cars.tick;Cars.tick=function(dt){const a=this.sat;ct.call(this,dt);for(const A of a)if(A.dos&&!this.sat.has(A))Dos.baja(A)};
 const o0=Rig.one;Rig.one=function(A,dt){o0.call(this,A,dt);if(A.dos&&A.chest){if(A.dos.o.parent)Dos.monta(A,dt);else Dos.baja(A)}};
 // la cámara de adentro
 const mc=Manejo.cam;Manejo.cam=function(dt){const o=me?.drive?Cars.m:me?.ride?Cars.o.get(me.ride.id):null,fp=o?.dos&&this.want()&&(OPT.cc|0)==1;if(!fp){if(me?.a?.h0s){me.a.head.scale.copy(me.a.h0s);me.a.h0s=null}return mc.call(this,dt)}if(!this.on){this.on=1;OPT.yaw=wrap(this.f()+Math.PI);this.cf=68}if(Cabina.o)Cabina.drop();if(me.drive){o.position.x=me.x;o.position.z=me.z;o.rotation.y=me.drive.f}Dos.ojos(o,dt);this.clear(2)};
 const ab=Fis3.abolla;Fis3.abolla=function(o,...a){if(o?.dos)return;return ab.call(this,o,...a)};
 const ch=Fis3.choque;Fis3.choque=function(d,nx,nz,v){const c0=this.ct||0;ch.call(this,d,nx,nz,v);if(this.ct!=c0&&v>8.5&&me.drive===d)Dos.vuela(v)};
 const tr=Tun.row;Tun.row=function(){return Dos.es(P.car)?'':tr.call(this)};const tn=Tun.can;Tun.can=function(){return !Dos.es(P.car)&&tn.call(this)};const nr=Tun.near;Tun.near=function(){return Dos.es(me.drive?.k)?null:nr.call(this)}}
