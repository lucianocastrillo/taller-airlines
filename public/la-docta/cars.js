// Autos clásicos: los tres modelos, los de exhibición en el lote de Don Cacho y el que usás, estacionado en la vereda del lote.
// Diseños propios de cajas, cilindros y cúpulas con contorno, sin marcas, escudos ni logos. La trompa mira a +z.
// Bajos: tope del golpe grave, antes del volumen de efectos de Opciones.
const BASS=.4;
const Cars={geo:{},show:null,k:'',km:'',m:null,bv:0,
  // El tuneo del auto que usás, como [pintura, polarizado, calco, bajo, bajos]
  my(){const o=P.mods?.[P.car]||{};return[o.c|0,o.t|0,o.s|0,o.low|0,o.spk|0]},
  roof:{unito:[1.46,-.45],dunita:[1.49,-.15],doce:[1.56,-.1]},
  // Pintura y vidrios van en el modelo; los calcos van a los dos costados, los bajos en el techo; el bajo baja todo menos las ruedas.
  parts(k,m=[0,0,0,0,0]){const c=PAINT[m[0]]||CARS[k].c,L=this.shape(k,c,GLASS[m[1]][1]),[,,,by,,w,h,l]=L[0],X=w/2+.012,sc=new THREE.Color(c).getHSL({}).l>.5?'#17131c':'#fff3dc',R=this.roof[k];
    for(const a of[-1,1]){if(m[2]==1)L.push([S.box,sc,a*X,by+h*.15,0,.02,.1,l*.8]);if(m[2]==2)for(const z of[-l/4,0,l/4])L.push([S.cyl,sc,a*X,by,z,.17,.02,.17,0,0,1.571]);if(m[2]==3)[-.5,0,.5].forEach((z,i)=>L.push([S.box,sc,a*X,by,z,.02,.08,.62,i%2?.6:-.6]));
      if(m[4])L.push([S.cyl,'#17131c',a*.36,R[0]+.06,R[1],.24,.12,.24],[S.cyl,'#ff9a3c',a*.36,R[0]+.13,R[1],.1,.02,.1])}
    return m[3]?L.map(p=>p[1]=='#121016'?p:(p=[...p],p[3]-=.12,p)):L},
  shape(k,c,gl){const lt='#ffe6ad',rd='#e2352f',ch='#c9ccd6',bk='#2b2631',
      wh=(x,z,r)=>[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>[S.cyl,'#121016',a*x,r,b*z,r,.24,r,0,0,1.571]),two=(g,col,x,y,z,sx,sy,sz,rx)=>[-1,1].map(a=>[g,col,a*x,y,z,sx,sy,sz,rx||0]);
    // El Unito: chiquito y cuadrado, cola cortada
    if(k=='unito')return[[S.box,c,0,.58,0,1.6,.56,3.6],[S.box,gl,0,1.12,-.4,1.5,.52,2.7],[S.box,c,0,1.42,-.45,1.54,.08,2.5],[S.box,bk,0,.62,1.81,.6,.18,.05],...two(S.box,lt,.56,.64,1.81,.34,.22,.05),...two(S.box,rd,.62,.72,-1.81,.2,.3,.05),[S.box,bk,0,.34,1.84,1.62,.14,.1],[S.box,bk,0,.34,-1.84,1.62,.14,.1],...wh(.76,1.12,.3)];
    // El Dunita: tres cajas, capot y baúl largos
    if(k=='dunita')return[[S.box,c,0,.6,0,1.72,.6,4.3],[S.box,dark(c),0,.62,0,1.74,.07,4.1],[S.box,gl,0,1.16,-.15,1.56,.52,1.9],[S.box,c,0,1.45,-.15,1.6,.08,1.8],[S.box,bk,0,.66,2.16,.7,.22,.05],...two(S.box,lt,.6,.68,2.16,.4,.18,.05),...two(S.box,rd,.55,.7,-2.16,.5,.2,.05),[S.box,bk,0,.36,2.19,1.74,.14,.1],[S.box,bk,0,.36,-2.19,1.74,.14,.1],...wh(.8,1.35,.32)];
    // El Doce: más viejo, todo redondeado, faros redondos y paragolpes cromados
    return[[S.box,c,0,.62,0,1.76,.58,4],[S.cyl,c,0,.62,2,.88,.58,.4],[S.cyl,c,0,.62,-2,.88,.58,.4],[S.dome,gl,0,.9,-.1,.82,.58,1.25],[S.dome,c,0,.9,-.1,.7,.66,1],...two(S.cyl,lt,.5,.7,2.3,.16,.08,.16,1.571),...two(S.cyl,rd,.55,.7,-2.3,.12,.08,.12,1.571),[S.box,ch,0,.62,2.37,.5,.2,.06],[S.box,ch,0,.38,2.38,1.5,.12,.12],[S.box,ch,0,.38,-2.38,1.5,.12,.12],...wh(.8,1.4,.33)]},
  // Los vidrios van aparte y se ven a medias, para ver adentro al que maneja y a los que viajan.
  put(k,x,z,r,m=[0,0,0,0,0]){const gl=GLASS[m[1]][1],[g,q]=this.geo[k+m]||(this.geo[k+m]=[0,1].map(i=>merge(this.parts(k,m).filter(p=>(p[1]==gl)==!!i)))),o=new THREE.Mesh(g,this.mat||(this.mat=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})));o.castShadow=true;o.add(new THREE.Mesh(g,outMat));
    const w=new THREE.Mesh(q,this.glass||(this.glass=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad,transparent:true,opacity:.3})));w.add(new THREE.Mesh(q,outMat));o.add(w);o.k=k;o.position.set(x,0,z);o.rotation.y=r;scene.add(o);return o},
  // Asientos (de costado, de frente) con la trompa a +z: el que maneja adelante a la izquierda, hasta 3 que viajan.
  // Por modelo (tamaño, altura, de costado, adelante, atrás): sentados van más chicos y sin alas ni arma, con la cabeza bajo el techo; al bajar vuelven.
  seats:{unito:[.45,.08,.28,.35,-.4],dunita:[.47,.08,.3,.25,-.5],doce:[.43,-.02,.28,.25,-.4]},sat:new Set(),
  sit(A,o,i){if(!A)return;this.now.add(A);const[k,y,v,a,b]=this.seats[o.k],u=i%2?-v:v,w=i<2?a:b,f=o.rotation.y,s=Math.sin(f),c=Math.cos(f);A.root.scale.setScalar(k);A.hand.visible=false;if(A.wings)A.wings.visible=false;A.root.position.set(o.position.x+s*w+c*u,y,o.position.z+c*w-s*u);A.root.rotation.y=A.face=f},
  // Dónde está el tuyo: abajo tuyo si manejás, donde lo dejaste (P.cp) o en la vereda del lote.
  spot(){return me?.drive?[me.x,me.z,me.drive.f]:P.cp||[...LOT.park,1.571]},
  // El que usás aparece estacionado; cambia al comprar, elegir otro o tunearlo, y se va al volver al menú.
  // Los de los demás llegan en su presencia (cr: modelo, rumbo y bocinazos; md: su tuneo menos los bajos) y van donde está su dueño (net.js lo mueve suave), que va sentado al volante.
  // Los que viajan (pa en la presencia del que maneja, rd en la de cada uno) van sentados en sus asientos.
  // Los estacionados de los demás (pk: modelo y dónde lo dejaron) se ven ahí, si quedan cerca.
  o:new Map(),
  tick(dt){this.now=new Set();if(!this.show)this.show=LOT.show.map(([k,x,z])=>this.put(k,x,z,0));const rc=mode=='play'&&me.drive?.rc,k=rc?me.drive.k:mode=='play'&&P.car||'',m=rc?Race.md():k?this.my():null,km=k+m;if(km!=this.km){this.k=k;this.km=km;if(this.m)scene.remove(this.m);this.m=k?this.put(k,0,0,0,m):null}
    if(this.m){const[x,z,f]=this.spot();this.m.position.set(x,0,z);this.m.rotation.y=f;if(me.drive){this.sit(me.a,this.m,0);(me.pa||[]).forEach((p,i)=>{const r=Net.av.get(p.id);if(r?.s.rd==Net.id)this.sit(r.a,this.m,i+1)})}}
    const on=new Set();for(const a of mode=='play'?Net.list():[]){const c=a.a&&a.s.cr,p=!a.s.cr&&a.s.pk,k=c?c[0]:p&&Math.hypot(p[1]-me.x,p[2]-me.z)<48&&p[0];if(!k)continue;on.add(a.id);const md=[...a.s.md||[0,0,0,0],0],key=k+md;let o=this.o.get(a.id);if(!o||o.key!=key){if(o)scene.remove(o);o=this.put(k,0,0,0,md);o.key=key;o.rotation.y=c?c[1]:0;this.o.set(a.id,o)}
      if(p){o.position.set(p[1],0,p[2]);o.rotation.y=p[3];continue}
      o.position.set(a.x,0,a.z);o.rotation.y+=wrap(c[1]-o.rotation.y)*Math.min(1,dt*9);this.sit(a.a,o,0);(a.s.pa||[]).forEach((id,i)=>{const r=id==Net.id?me.ride?.id==a.id&&me:Net.av.get(id);if(r&&(r==me||r.s.rd==a.id))this.sit(r.a,o,i+1)})
      if(o.hn!=null&&c[2]>o.hn&&dist(a,me)<30){AU.fx('horn');say(a,'¡Piii!',1.2)}o.hn=c[2]}
    for(const[id,o]of this.o)if(!on.has(id)){scene.remove(o);this.o.delete(id)}
    for(const A of this.sat)if(!this.now.has(A)){A.root.scale.setScalar(1);A.root.position.y=0;A.hand.visible=true;if(A.wings)A.wings.visible=true}this.sat=this.now;
    // Bajos: un golpe grave cada 0,6 s cerca del auto, más fuerte cuanto más cerca, con tope y por el volumen de efectos.
    const d=this.m&&m[4]&&AU.on&&!T?Math.hypot(me.x-this.m.position.x,me.z-this.m.position.z):99;this.bv=d<16?BASS*(1-d/16):0;
    if(this.bv&&AU.c.currentTime>=(this.bt||0)){this.bt=AU.c.currentTime+.6;AU.thump(this.bv)}}};

// Manejar. El auto es una caja de medio largo y medio ancho CARS[k].sz con su rumbo f (con f=0 la trompa mira a +z).
// Choca con todo lo sólido y nunca entra a una casa, bar o boliche (roomAt). A la gente, los enemigos y el tránsito los atraviesa sin lastimar a nadie.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function carFits(x,z,f,k){const[L,w]=CARS[k].sz,s=Math.sin(f),c=Math.cos(f);for(const a of[-1,-.5,0,.5,1])for(const b of[-1,1]){const u=a*(L-.4),v=b*(w-.4),X=x+s*u+c*v,Z=z+c*u-s*v;if(blocked(X,Z)||roomAt(X,Z))return false}return true}
// El lugar más cerca de (x,z) donde entra y puede moverse un poco para adelante y para atrás.
function carSpot(x,z,f,k){const ok=(X,Z,F)=>[0,1.5,-1.5].every(e=>carFits(X+Math.sin(F)*e,Z+Math.cos(F)*e,F,k));
  for(let r=0;r<30;r++)for(let i=0,n=Math.max(1,r*8);i<n;i++){const a=i/n*6.283,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;for(const F of[f,f+1.571])if(ok(X,Z,F))return[X,Z,wrap(F)]}return[x,z,f]}
function carIn(){if(OPT.fp)OPT.cc=1;else if(OPT.cv!=2){OPT.cc=OPT.cc==2?3:OPT.cc==1?2:0;OPT.cv=2}standUp();const[x,z,f]=Cars.spot(),k=P.car,q=carFits(x,z,f,k)?[x,z,f]:carSpot(x,z,f,k);me.auto=0;me.path=[];me.tgt=null;me.goal=null;me.x=q[0];me.z=q[1];P.cp=q;me.drive={k,f:q[2],v:0,vx:0,vz:0};me.pa=[];me.a.seated='s';me.a.sh=.5;AU.fx('click');ui.dirty=1}
// Al bajar, a un costado, atrás o adelante, en un lugar libre que se alcanza sin pasar paredes; si no hay, donde estaba el auto, que siempre está libre.
// Los que viajan se bajan igual, cuando el que maneja se baja (pa vacío) o se va.
function outSpot(o,f){for(const r of[1.6,2.3,3.1,4])for(const a of[1.571,-1.571,3.142,0,.785,-.785,2.356,-2.356]){const p={x:o.x+Math.sin(f+a)*r,z:o.z+Math.cos(f+a)*r};if(!blocked(p.x,p.z)&&!roomAt(p.x,p.z)&&lineFree(o,p))return p}return free(o.x,o.z)}
function carOut(){if(me.drive.rc)return me.drive.rc>1?Juego.car():Race.quit();const d=me.drive,q=outSpot({x:me.x,z:me.z},d.f);me.drive=null;me.pa=null;P.cp=[me.x,me.z,d.f];me.x=q.x;me.z=q.z;me.a.face=d.f;standUp();AU.fx('click');ui.dirty=1}

// Viajar en el auto de otro: E al lado pide subir; a los de tu banda los sube solo, a los demás el que maneja los acepta (Net.seat).
// Arriba no manejás: vas donde va el auto. E te baja en un lugar libre, y te bajás solo si el que maneja se baja, se desconecta o ya no te lleva.
function rideIn(a){if(OPT.fp)OPT.cc=1;standUp();me.auto=0;me.path=[];me.tgt=null;me.goal=null;me.ride={id:a.id,x:+me.x.toFixed(1),z:+me.z.toFixed(1)};me.x=a.x;me.z=a.z;me.a.seated='s';me.a.sh=.5;AU.fx('click');log('Te subiste al auto de '+a.s.n+'.','q');ui.dirty=1}
function rideOut(){const a=Net.av.get(me.ride.id),f=a?.s.cr?.[1]??me.a.face,q=outSpot({x:me.x,z:me.z},f);me.ride=null;Net.out=null;me.x=q.x;me.z=q.z;me.a.face=f;standUp();AU.fx('click');ui.dirty=1}
function stepRide(){const a=Net.av.get(me.ride.id);if(!a?.s.cr||!a.s.pa?.includes(Net.id))return rideOut();me.x=a.x;me.z=a.z;me.path=[];me.tgt=null;me.mv=0}
function honk(){if(!me.drive)return;me.hn=(me.hn||0)+1;AU.fx('horn');say(me,'¡Piii!',1.2)}
// T: si el auto quedó trabado, lo pone en el lugar libre más cerca; si no estás adentro, te lo traen al lado. Así nunca se pierde.
function carTow(){const d=me.drive;if(!P.car&&!d?.rc||T||In.r||me.dead)return;const q=carSpot(me.x,me.z,d?d.f:me.a.face,d?d.k:P.car);if(d){me.x=q[0];me.z=q[1];d.f=q[2];d.v=d.vx=d.vz=0}if(!d?.rc)P.cp=q;AU.fx('ok');log(d?'Auto destrabado.':'Te trajeron el auto.')}
// Flechas o WASD: adelante y atrás aceleran y frenan, los costados doblan, más rápido cuanto más rápido vas.
// En el teléfono la palanca apunta adonde ir según lo que se ve, como al caminar (el ángulo de cuando se empujó, que la cámara gira detrás del auto); muy para atrás es marcha atrás.
// El auto patina hasta que el agarre lo lleva hacia la trompa. Contra una pared se desliza, y si no puede, rebota.
function stepCar(dt){const d=me.drive,C=CARS[d.k].dr,k=keys,jl=Math.hypot(joy.x,joy.y);me.path=[];me.tgt=null;me.mv=0;
  let th=(k.w||k.ArrowUp?1:0)-(k.s||k.ArrowDown?1:0),st=(k.a||k.ArrowLeft?1:0)-(k.d||k.ArrowRight?1:0);
  if(jl<=.15)d.jy=null;else{d.jy??=CY;const yc=Math.cos(d.jy),ys=Math.sin(d.jy),e=wrap(Math.atan2(joy.x*yc+joy.y*ys,joy.y*yc-joy.x*ys)-d.f),m=Math.min(1,jl);if(Math.abs(e)<2){th=m;st=clamp(e*2,-1,1)}else{th=-m;st=-clamp(wrap(e+Math.PI)*2,-1,1)}}
  Manejo.step(dt);Manejo.st=st;if(Manejo.br)d.v-=Math.sign(d.v)*Math.min(Math.abs(d.v),C.a*.9*dt);else if(th)d.v+=th*C.a*(d.v*th<0?2.5:1)*Manejo.boost()*dt;else d.v-=Math.sign(d.v)*Math.min(Math.abs(d.v),C.a*.7*dt);{const mx=C.v*Manejo.boost();d.v=Math.max(d.v,-C.v*.4);if(d.v>mx)d.v=Math.max(mx,d.v-C.a*1.4*dt)}
  const f=wrap(d.f+st*C.t*(Manejo.br?1.3:1)*dt*clamp(d.v/4,-1,1));if(carFits(me.x,me.z,f,d.k))d.f=f;
  const g=Math.min(1,C.g*(Manejo.br?.28:1)*dt);d.vx+=(Math.sin(d.f)*d.v-d.vx)*g;d.vz+=(Math.cos(d.f)*d.v-d.vz)*g;
  const n=Math.ceil(Math.hypot(d.vx,d.vz)*dt/.25);for(let i=0;i<n;i++){const x=me.x+d.vx*dt/n,z=me.z+d.vz*dt/n;
    if(carFits(x,z,d.f,d.k)){me.x=x;me.z=z}else if(carFits(x,me.z,d.f,d.k)){me.x=x;d.vz=0;d.v*=.9}else if(carFits(me.x,z,d.f,d.k)){me.z=z;d.vx=0;d.v*=.9}
    else{if(Math.abs(d.v)>5){AU.fx('hit');puff(me.x+Math.sin(d.f)*Math.sign(d.v)*2,.8,me.z+Math.cos(d.f)*Math.sign(d.v)*2,'#c9b8a0',8,2,1)}d.v*=-.3;d.vx=d.vz=0;break}}
  if(!d.rc)P.cp=[me.x,me.z,d.f];me.a.face=d.f}
