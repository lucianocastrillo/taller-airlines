// Autos clásicos: los tres modelos, los de exhibición en el lote de Don Cacho y el que usás, estacionado en la vereda del lote.
// Diseños propios de cajas, cilindros y cúpulas con contorno, sin marcas, escudos ni logos. La trompa mira a +z.
const Cars={geo:{},show:null,k:'',m:null,
  parts(k){const c=CARS[k].c,gl='#1c2230',lt='#ffe6ad',rd='#e2352f',ch='#c9ccd6',bk='#2b2631',
      wh=(x,z,r)=>[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>[S.cyl,'#121016',a*x,r,b*z,r,.24,r,0,0,1.571]),two=(g,col,x,y,z,sx,sy,sz,rx)=>[-1,1].map(a=>[g,col,a*x,y,z,sx,sy,sz,rx||0]);
    // El Unito: chiquito y cuadrado, cola cortada
    if(k=='unito')return[[S.box,c,0,.58,0,1.6,.56,3.6],[S.box,gl,0,1.12,-.4,1.5,.52,2.7],[S.box,c,0,1.42,-.45,1.54,.08,2.5],[S.box,bk,0,.62,1.81,.6,.18,.05],...two(S.box,lt,.56,.64,1.81,.34,.22,.05),...two(S.box,rd,.62,.72,-1.81,.2,.3,.05),[S.box,bk,0,.34,1.84,1.62,.14,.1],[S.box,bk,0,.34,-1.84,1.62,.14,.1],...wh(.76,1.12,.3)];
    // El Dunita: tres cajas, capot y baúl largos
    if(k=='dunita')return[[S.box,c,0,.6,0,1.72,.6,4.3],[S.box,dark(c),0,.62,0,1.74,.07,4.1],[S.box,gl,0,1.16,-.15,1.56,.52,1.9],[S.box,c,0,1.45,-.15,1.6,.08,1.8],[S.box,bk,0,.66,2.16,.7,.22,.05],...two(S.box,lt,.6,.68,2.16,.4,.18,.05),...two(S.box,rd,.55,.7,-2.16,.5,.2,.05),[S.box,bk,0,.36,2.19,1.74,.14,.1],[S.box,bk,0,.36,-2.19,1.74,.14,.1],...wh(.8,1.35,.32)];
    // El Doce: más viejo, todo redondeado, faros redondos y paragolpes cromados
    return[[S.box,c,0,.62,0,1.76,.58,4],[S.cyl,c,0,.62,2,.88,.58,.4],[S.cyl,c,0,.62,-2,.88,.58,.4],[S.dome,gl,0,.9,-.1,.82,.58,1.25],[S.dome,c,0,.9,-.1,.7,.66,1],...two(S.cyl,lt,.5,.7,2.3,.16,.08,.16,1.571),...two(S.cyl,rd,.55,.7,-2.3,.12,.08,.12,1.571),[S.box,ch,0,.62,2.37,.5,.2,.06],[S.box,ch,0,.38,2.38,1.5,.12,.12],[S.box,ch,0,.38,-2.38,1.5,.12,.12],...wh(.8,1.4,.33)]},
  put(k,x,z,r){const g=this.geo[k]||(this.geo[k]=merge(this.parts(k))),o=new THREE.Mesh(g,this.mat||(this.mat=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})));o.castShadow=true;o.add(new THREE.Mesh(g,outMat));o.position.set(x,0,z);o.rotation.y=r;scene.add(o);return o},
  // Dónde está el tuyo: abajo tuyo si manejás, donde lo dejaste (P.cp) o en la vereda del lote.
  spot(){return me?.drive?[me.x,me.z,me.drive.f]:P.cp||[...LOT.park,1.571]},
  // El que usás aparece estacionado; cambia al comprar o elegir otro, y se va al volver al menú.
  // Los de los demás llegan en su presencia (cr: modelo, rumbo y bocinazos) y van donde está su dueño, que no se ve mientras maneja.
  o:new Map(),
  tick(){if(!this.show)this.show=LOT.show.map(([k,x,z])=>this.put(k,x,z,0));const k=mode=='play'&&P.car||'';if(k!=this.k){this.k=k;if(this.m)scene.remove(this.m);this.m=k?this.put(k,0,0,0):null}
    if(this.m){const[x,z,f]=this.spot();this.m.position.set(x,0,z);this.m.rotation.y=f}
    const on=new Set();for(const a of mode=='play'?Net.list():[]){const c=a.a&&a.s.cr;if(!c)continue;on.add(a.id);let o=this.o.get(a.id);if(!o||o.k!=c[0]){if(o)scene.remove(o);o=this.put(c[0],0,0,0);o.k=c[0];this.o.set(a.id,o)}
      o.position.set(a.x,0,a.z);o.rotation.y=c[1];a.a.root.visible=false;if(o.hn!=null&&c[2]>o.hn&&dist(a,me)<30){AU.fx('horn');say(a,'¡Piii!',1.2)}o.hn=c[2]}
    for(const[id,o]of this.o)if(!on.has(id)){scene.remove(o);this.o.delete(id);const a=Net.av.get(id);if(a?.a)a.a.root.visible=true}}};

// Manejar. El auto es una caja de medio largo y medio ancho CARS[k].sz con su rumbo f (con f=0 la trompa mira a +z).
// Choca con todo lo sólido y nunca entra a una casa, bar o boliche (roomAt). A la gente, los enemigos y el tránsito los atraviesa sin lastimar a nadie.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function carFits(x,z,f,k){const[L,w]=CARS[k].sz,s=Math.sin(f),c=Math.cos(f);for(const a of[-1,-.5,0,.5,1])for(const b of[-1,1]){const u=a*(L-.4),v=b*(w-.4),X=x+s*u+c*v,Z=z+c*u-s*v;if(blocked(X,Z)||roomAt(X,Z))return false}return true}
// El lugar más cerca de (x,z) donde entra y puede moverse un poco para adelante y para atrás.
function carSpot(x,z,f,k){const ok=(X,Z,F)=>[0,1.5,-1.5].every(e=>carFits(X+Math.sin(F)*e,Z+Math.cos(F)*e,F,k));
  for(let r=0;r<30;r++)for(let i=0,n=Math.max(1,r*8);i<n;i++){const a=i/n*6.283,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;for(const F of[f,f+1.571])if(ok(X,Z,F))return[X,Z,wrap(F)]}return[x,z,f]}
function carIn(){standUp();const[x,z,f]=Cars.spot(),k=P.car,q=carFits(x,z,f,k)?[x,z,f]:carSpot(x,z,f,k);me.auto=0;me.path=[];me.tgt=null;me.goal=null;me.x=q[0];me.z=q[1];P.cp=q;me.drive={k,f:q[2],v:0,vx:0,vz:0};AU.fx('click');ui.dirty=1}
// Al bajar, a un costado, atrás o adelante, en un lugar libre que se alcanza sin pasar paredes; si no hay, donde estaba el auto, que siempre está libre.
function carOut(){const d=me.drive,o={x:me.x,z:me.z};me.drive=null;P.cp=[o.x,o.z,d.f];let q=null;
  for(const r of[1.6,2.3,3.1,4])for(const a of[1.571,-1.571,3.142,0,.785,-.785,2.356,-2.356]){const p={x:o.x+Math.sin(d.f+a)*r,z:o.z+Math.cos(d.f+a)*r};if(!q&&!blocked(p.x,p.z)&&!roomAt(p.x,p.z)&&lineFree(o,p))q=p}
  q=q||o;me.x=q.x;me.z=q.z;me.a.face=d.f;AU.fx('click');ui.dirty=1}
function honk(){if(!me.drive)return;me.hn=(me.hn||0)+1;AU.fx('horn');say(me,'¡Piii!',1.2)}
// T: si el auto quedó trabado, lo pone en el lugar libre más cerca; si no estás adentro, te lo traen al lado. Así nunca se pierde.
function carTow(){if(!P.car||T||me.dead)return;const d=me.drive,q=carSpot(me.x,me.z,d?d.f:me.a.face,P.car);if(d){me.x=q[0];me.z=q[1];d.f=q[2];d.v=d.vx=d.vz=0}P.cp=q;AU.fx('ok');log(d?'Auto destrabado.':'Te trajeron el auto.')}
// Flechas o WASD: adelante y atrás aceleran y frenan, los costados doblan, más rápido cuanto más rápido vas.
// En el teléfono la palanca apunta adonde ir, como al caminar; muy para atrás es marcha atrás.
// El auto patina hasta que el agarre lo lleva hacia la trompa. Contra una pared se desliza, y si no puede, rebota.
function stepCar(dt){const d=me.drive,C=CARS[d.k].dr,k=keys,jl=Math.hypot(joy.x,joy.y);me.path=[];me.tgt=null;me.mv=0;
  let th=(k.w||k.ArrowUp?1:0)-(k.s||k.ArrowDown?1:0),st=(k.a||k.ArrowLeft?1:0)-(k.d||k.ArrowRight?1:0);
  if(jl>.15){const e=wrap(Math.atan2((joy.x+joy.y)*.7071,(joy.y-joy.x)*.7071)-d.f),m=Math.min(1,jl);if(Math.abs(e)<2){th=m;st=clamp(e*2,-1,1)}else{th=-m;st=-clamp(wrap(e+Math.PI)*2,-1,1)}}
  if(th)d.v+=th*C.a*(d.v*th<0?2.5:1)*dt;else d.v-=Math.sign(d.v)*Math.min(Math.abs(d.v),C.a*.7*dt);d.v=clamp(d.v,-C.v*.4,C.v);
  const f=wrap(d.f+st*C.t*dt*clamp(d.v/4,-1,1));if(carFits(me.x,me.z,f,d.k))d.f=f;
  const g=Math.min(1,C.g*dt);d.vx+=(Math.sin(d.f)*d.v-d.vx)*g;d.vz+=(Math.cos(d.f)*d.v-d.vz)*g;
  const n=Math.ceil(Math.hypot(d.vx,d.vz)*dt/.25);for(let i=0;i<n;i++){const x=me.x+d.vx*dt/n,z=me.z+d.vz*dt/n;
    if(carFits(x,z,d.f,d.k)){me.x=x;me.z=z}else if(carFits(x,me.z,d.f,d.k)){me.x=x;d.vz=0;d.v*=.9}else if(carFits(me.x,z,d.f,d.k)){me.z=z;d.vx=0;d.v*=.9}
    else{if(Math.abs(d.v)>5){AU.fx('hit');puff(me.x+Math.sin(d.f)*Math.sign(d.v)*2,.8,me.z+Math.cos(d.f)*Math.sign(d.v)*2,'#c9b8a0',8,2,1)}d.v*=-.3;d.vx=d.vz=0;break}}
  P.cp=[me.x,me.z,d.f];me.a.face=d.f}
