// Raids: se describen en RAIDS, piso por piso. Para sumar una, agregar otra entrada y su NPC en data.js.
// Quien entró primero lleva los enemigos y los demás reciben su estado.
const RX=1000,RW=21,RH=15;
const RAIDS={torre:{n:'La Torre Tomada',min:8,lv0:1,t:'15 a 25',d:'Seis pisos, tres jefes y una azotea.',fl:[
  {n:'Piso 1: Seguridad',d:'Limpiá las tres oleadas',c:'#8a90b0',waves:[['guardia','guardia','guardia','guardia','inspector'],['guardia','guardia','urbano','urbano','guardia'],['urbano','urbano','urbano','guardia','guardia','moto']],props:[[-10,-5,4,1.4],[10,-5,4,1.4],[-10,6,4,1.4],[10,6,4,1.4],[0,0,2.4,2.4]]},
  {n:'Piso 2: Cámaras',d:'Rompé las 4 consolas mientras llegan refuerzos',c:'#6a9ab0',consoles:[[-16,-10],[16,-10],[-16,10],[16,10]],flow:['urbano','guardia','urbano','moto'],every:13,cap:7,props:[[-8,0,1.6,9],[8,0,1.6,9],[0,-6,5,1.4],[0,6,5,1.4]]},
  {n:'Piso 3: El canil',d:'Aguantá a los perros y vencé a El Entrenador',c:'#b08a5a',sw:[[-8,11],[8,11]],waves:[['perro','perro','perro','perro','perro'],['perro','perro','perro','perro','perro','perro','urbano']],boss:'entrenador',adds:'perro',props:[[-14,-6,5,.8],[-14,0,5,.8],[-14,6,5,.8],[14,-6,5,.8],[14,0,5,.8],[14,6,5,.8]]},
  {n:'Piso 4: Gas',d:'Esquivá el gas y vencé a El Muro. De frente bloquea todo',c:'#7aa06a',waves:[['infante','infante','infante','urbano'],['infante','infante','infante','infante','guardia','guardia']],boss:'muro',adds:'infante',gas:5.5,props:[[-7,-6,2,2],[7,-6,2,2],[-7,6,2,2],[7,6,2,2]]},
  {n:'Piso 5: Armería',d:'Resistí 80 segundos hasta que abra el ascensor',c:'#8a8456',carry:[[-17,12],[0,-9]],hold:80,flow:['militar','infante','militar','perro','urbano'],every:5.5,cap:9,start:['militar','militar','infante'],props:[[-12,-4,3,1.4],[-4,4,3,1.4],[4,-4,3,1.4],[12,4,3,1.4],[-12,8,2,2],[12,-9,2,2]]},
  {n:'Azotea: El Patrón',d:'Vencé a El Patrón de la Torre',c:'#a05a90',waves:[['militar','militar','infante','infante']],boss:'patron',adds:'militar',roof:1,gas:9,props:[[-15,-9,3,3],[15,-9,3,3],[-15,9,3,3],[15,9,3,3]]}]},
 tuneles:{n:'Los Túneles',min:5,lv0:0,t:'6 a 12',d:'Cuatro tramos bajo la Plaza San Martín, con la leyenda más vieja de la ciudad al fondo.',fl:[
  {n:'Tramo 1: La bajada',d:'Limpiá las ratas y lo que venga atrás',c:'#8a7a68',k:6,waves:[['rata','rata','rata','rata','rata','rata'],['rata','rata','rata','sombra','sombra'],['sombra','sombra','sombra','sombra']],props:[[-12,-6,1.8,1.8],[-4,-6,1.8,1.8],[4,-6,1.8,1.8],[12,-6,1.8,1.8],[-12,6,1.8,1.8],[-4,6,1.8,1.8],[4,6,1.8,1.8],[12,6,1.8,1.8]]},
  {n:'Tramo 2: El sereno',d:'Vencé a El Sereno del Túnel',c:'#7a6a78',sw:[[-16,10],[16,10]],k:6,waves:[['sombra','sombra','sombra','rata','rata','rata']],boss:'capataz',adds:'rata',props:[[-10,-5,2,2],[10,-5,2,2],[-10,6,2,2],[10,6,2,2]]},
  {n:'Tramo 3: Se inunda',d:'Resistí 60 segundos hasta que baje el agua',c:'#5a8088',carry:[[-16,10],[0,-9]],k:6,hold:60,flow:['rata','sombra','rata','sombra'],every:5,cap:9,start:['sombra','sombra','rata','rata'],gas:7,props:[[-13,0,1.8,1.8],[-5,-5,1.8,1.8],[5,-5,1.8,1.8],[13,0,1.8,1.8],[-5,6,1.8,1.8],[5,6,1.8,1.8]]},
  {n:'La cripta',d:'Vencé a La Pelada de la Cañada',c:'#7a78a8',k:6,waves:[['sombra','sombra','sombra','sombra','sombra']],boss:'pelada',adds:'sombra',props:[[-15,-8,2,2],[15,-8,2,2],[-15,8,2,2],[15,8,2,2]]}]},
 galpon:{n:'El Galpón de los Fisuras',min:16,lv0:2,t:'15 a 25',d:'Cinco naves llenas de mutantes gigantes pasados de turbina.',fl:[
  {n:'Nave 1: La cola',d:'Limpiá las tres oleadas',c:'#8a8070',k:4,waves:[['fisura','fisura','fisura','fisura'],['fisura','fisura','fisura','fisura','fisura'],['fisuron','fisura','fisura','fisura']],props:[[-12,-5,4,2],[0,-3,4,2],[12,-5,4,2],[-7,6,4,2],[7,6,4,2]]},
  {n:'Nave 2: La cocina',d:'Rompé las 4 consolas de la turbina',c:'#6a9a70',k:0,consoles:[[-16,-10],[16,-10],[-16,10],[16,10]],flow:['fisura','fisura','fisura','fisura','fisuron'],every:15,cap:7,gas:6,props:[[-6,-4,5,1.6],[6,-4,5,1.6],[-6,5,5,1.6],[6,5,5,1.6]]},
  {n:'Nave 3: Los Mellizos',d:'Son dos y vienen juntos',c:'#9a7058',sw:[[-17,0],[17,0]],k:4,waves:[['fisuron','fisuron','fisura','fisura']],boss:'mellizo',two:1,adds:'fisura',props:[[-14,-7,3,3],[14,-7,3,3],[-14,7,3,3],[14,7,3,3]]},
  {n:'Nave 4: Abstinencia',d:'Resistí 90 segundos',c:'#7a6a90',carry:[[17,11],[0,-9]],k:4,hold:90,flow:['fisura','fisura','fisura','fisuron'],every:7,cap:8,start:['fisuron','fisura','fisura'],props:[[-9,-5,3,2],[9,-5,3,2],[0,4,4,2]]},
  {n:'El fondo: El Fisura Mayor',d:'Vencé a El Fisura Mayor. Es enorme',c:'#8aa050',k:4,waves:[['fisuron','fisuron','fisuron']],boss:'mayor',adds:'fisura',gas:7,props:[[-17,-10,2,2],[17,-10,2,2],[-17,10,2,2],[17,10,2,2]]}]},
 hospital:{n:'El Hospital Abandonado',min:14,lv0:1,t:'12 a 20',d:'Cinco pisos de un hospital de Alta Córdoba cerrado hace treinta años. La guardia sigue atendiendo.',fl:[
  {n:'Planta baja: La guardia',d:'Vaciá la sala de espera. Tres oleadas',c:'#7aa08a',k:0,waves:[['paciente','paciente','paciente','enfermera'],['enfermera','enfermera','paciente','paciente','camillero'],['camillero','camillero','enfermera','enfermera','paciente','paciente']],props:[[-10,-5,4,1.4],[10,-5,4,1.4],[-10,6,4,1.4],[10,6,4,1.4],[0,0,2.4,2.4]]},
  {n:'Piso 1: Rayos',d:'Limpiá el piso y destrabá las dos puertas plomadas',c:'#6a8aa0',k:5,sw:[[-16,10],[16,10]],waves:[['camillero','enfermera','enfermera','paciente','paciente'],['camillero','camillero','enfermera','enfermera','enfermera','paciente']],props:[[-10,-5,2,2],[10,-5,2,2],[-10,6,2,2],[10,6,2,2]]},
  {n:'Piso 2: Terapia intensiva',d:'Resistí 75 segundos y llevá la garrafa al generador',c:'#8a7aa0',k:5,carry:[[-16,10],[0,-9]],hold:75,flow:['paciente','enfermera','camillero','paciente'],every:6,cap:8,start:['enfermera','enfermera','paciente'],props:[[-13,0,1.8,1.8],[-5,-5,1.8,1.8],[5,-5,1.8,1.8],[13,0,1.8,1.8],[-5,6,1.8,1.8],[5,6,1.8,1.8]]},
  {n:'Piso 3: La morgue',d:'Que no te agarre el formol. Tres oleadas',c:'#5a8078',k:2,waves:[['enfermera','enfermera','camillero','camillero'],['paciente','paciente','paciente','paciente','camillero','camillero'],['camillero','camillero','camillero','enfermera','enfermera']],gas:6,props:[[-12,-6,4,1.4],[-4,-6,4,1.4],[4,-6,4,1.4],[12,-6,4,1.4],[-12,6,4,1.4],[12,6,4,1.4]]},
  {n:'Azotea: La Jefa de Guardia',d:'Vencé a La Jefa de Guardia en el helipuerto',c:'#a05a6a',k:5,roof:1,waves:[['enfermera','enfermera','camillero','camillero']],boss:'jefa',adds:'enfermera',props:[[-15,-9,3,3],[15,-9,3,3],[-15,9,3,3],[15,9,3,3]]}]},
 estadio:{n:'El Estadio Olvidado',min:16,lv0:1,t:'14 a 22',d:'Un estadio de Alberdi que nadie usa hace años. La tropa de El Coronel se quedó con la cancha.',fl:[
  {n:'Los molinetes',d:'Pasá la entrada. Tres oleadas',c:'#8a8a70',k:4,waves:[['conscripto','conscripto','conscripto','tambor'],['conscripto','conscripto','bengalero','tambor','tambor'],['tambor','tambor','bengalero','bengalero','conscripto','conscripto']],props:[[-10,-5,4,1.4],[10,-5,4,1.4],[-10,6,4,1.4],[10,6,4,1.4],[0,0,2.4,2.4]]},
  {n:'La popular',d:'Limpiá la tribuna y prendé las dos torres de luz',c:'#5a7aa0',k:2,sw:[[-16,10],[16,10]],waves:[['tambor','bengalero','conscripto','conscripto','infante'],['tambor','tambor','bengalero','bengalero','conscripto','conscripto']],props:[[-10,-5,2,2],[10,-5,2,2],[-10,6,2,2],[10,6,2,2]]},
  {n:'Los vestuarios',d:'Resistí 75 segundos y llevá la garrafa al termotanque',c:'#8a7a6a',k:5,carry:[[-16,10],[0,-9]],hold:75,flow:['conscripto','bengalero','tambor','conscripto'],every:6,cap:8,start:['tambor','conscripto','conscripto'],props:[[-13,0,1.8,1.8],[-5,-5,1.8,1.8],[5,-5,1.8,1.8],[13,0,1.8,1.8],[-5,6,1.8,1.8],[5,6,1.8,1.8]]},
  {n:'La platea',d:'Que no te agarre el humo de las bengalas. Tres oleadas',c:'#7a6a90',k:2,waves:[['bengalero','bengalero','tambor','tambor'],['conscripto','conscripto','conscripto','conscripto','tambor','militar'],['tambor','tambor','tambor','bengalero','bengalero']],gas:6,props:[[-12,-6,4,1.4],[-4,-6,4,1.4],[4,-6,4,1.4],[12,-6,4,1.4],[-12,6,4,1.4],[12,6,4,1.4]]},
  {n:'La cancha: El Sargento Bombo',d:'Vencé a El Sargento Bombo en el círculo central',c:'#4f8a4c',k:4,waves:[['conscripto','conscripto','tambor','tambor']],boss:'sargento',adds:'conscripto',props:[[-15,-9,3,3],[15,-9,3,3],[-15,9,3,3],[15,9,3,3]]}]}};
const RD={get floors(){return RAIDS[T.rk].fl},diff:[{n:'Normal',hp:1.4,dm:.95,loot:0},{n:'Pesada',hp:2.4,dm:1.4,loot:1}]};
const RK=Object.keys(RAIDS);
let T=null; // estado de la raid en curso

function towerStart(id,lv,df,fl,t0,rk='torre'){if(T||me.dead)return;if(me.drive||me.ride)return log('Bajate del auto para entrar.');if(Net.duel)duelEnd(0);if(In.r)In.exit();me.ret={x:me.x,z:me.z};T={rk,id,lv,df,fl:-1,t0:t0||Date.now(),nid:1,seen:{},dmg:{},deaths:0,aoN:0,ao:[],aoSeen:0,g:null,tm:0,xpT:0};me.auto=0;me.tgt=null;me.path=[];P.heat=0;ui.close();towerFloor(fl||0);log('Entraste a '+RAIDS[rk].n+'. Dificultad '+RD.diff[df].n.toLowerCase()+'.','q')}
function towerFloor(k){const F=RD.floors[k];T.fl=k;clearRaidMobs();if(T.g){scene.remove(T.g);T.g.traverse(o=>o.geometry?.dispose())}T.g=new THREE.Group();scene.add(T.g);W.lamps0=W.lamps;W.lamps=[];const keep=W.solids;W.solids=[];reseed(900+k%6);
  const x0=RX-RW,x1=RX+RW,z0=-RH,z1=RH,c=F.c,dk=dark(c,.55);
  flat(F.roof?'road':'walk',x0,z0,x1,z1,.15,F.roof?8:4,c);
  for(let q=x0+3;q<x1;q+=6)flat('flat',q,z0,q+.12,z1,.16,1,dk);
  if(F.roof){for(const[a,b,e,f]of[[x0-1,z0-1,x1+1,z0],[x0-1,z1,x1+1,z1+1],[x0-1,z0,x0,z1],[x1,z0,x1+1,z1]])box('centro',a,b,e,f,-6,1.2,10,12,'#8878a0','#5a4a68');cyl(RX,.17,0,5,'#e8b92f');cyl(RX,.18,0,4.5,dk);cube(RX-1.2,.19,0,.5,.02,4,'#fff');cube(RX+1.2,.19,0,.5,.02,4,'#fff');cube(RX,.19,0,2,.02,.5,'#fff');
    for(let i=0;i<34;i++){const a=RND()*6.283,r=42+RND()*34;box('centro',RX+Math.cos(a)*r-4,Math.sin(a)*r-4,RX+Math.cos(a)*r+4,Math.sin(a)*r+4,-40,-12+RND()*8,10,12,'#8a8090','#3a3244')}}
  else{box('shop',x0-1,z0-1,x1+1,z0,.15,4.4,10,4.2,c,'#2a2230');box('shop',x0-1,z0,x0,z1,.15,4.4,10,4.2,c,'#2a2230');for(const[a,b,e,f]of[[x0-1,z1,x1+1,z1+1],[x1,z0-1,x1+1,z1+1]])box('flat',a,b,e,f,.15,1.1,1,1,dk,dk)}
  solid(x0-2,z0-2,x1+2,z0);solid(x0-2,z1,x1+2,z1+2);solid(x0-2,z0,x0,z1);solid(x1,z0,x1+2,z1);
  // ascensor
  cube(RX,.15,z0+.25,3.6,3.6,.5,'#2e2438');cube(RX-.75,.15,z0+.55,1.4,3.1,.08,'#b8bcc8');cube(RX+.75,.15,z0+.55,1.4,3.1,.08,'#b8bcc8');cube(RX,3.9,z0+.3,2.6,.5,.4,'#ff5a8a','glow');
  for(const[x,z,w,d]of F.props){const X=RX+x,k2=F.k??k;if(k2==6){cube(X,.15,z,w,.5,d,'#6a5c50');geo('piedra',G.cyl,X,2.3,z,'#c8b498',w*.36,3.8,w*.36);cube(X,4.1,z,w,.4,d,'#6a5c50');solid(X-w/2,z-d/2,X+w/2,z+d/2);continue}if(k2==2){cube(X,.15,z,w,1.5,d,'#8a8f9c');for(let q=-w/2+.3;q<w/2;q+=.5)cube(X+q,1.65,z,.08,.7,.08,'#c9ccd6')}else if(k2==4){cube(X,.15,z,w,.8,d,'#6b7050');cube(X,.95,z,w*.7,.5,d*.8,'#8a7f5c')}else if(k2==5){cube(X,.15,z,w,1.6,d,'#6b6078');geo('flat',G.cyl,X,2,z,'#c9ccd6',.9,.6,.9)}else{cube(X,.15,z,w,1.05,d,'#5a4a42');cube(X,1.2,z,w+.2,.12,d+.2,'#8a6a4a');if(w>2)cube(X,1.32,z,.9,.6,.12,'#8fe0ff','glow')}solid(X-w/2,z-d/2,X+w/2,z+d/2,1)}
  for(const[a,b]of[[-18,-13],[18,-13],[-18,13],[18,13],[-7,-13],[7,-13],[0,12]])flatUV('pool',RX+a-7,b-7,RX+a+7,b+7,.2,['#ffb060','#9fd8ff','#ffb060','#b8ff9a','#ffd080','#ff8ac8'][k%6]);
  if(F.deco)After.deco(F.deco);flush(T.g);coopFloor(F);T.map=hashSolids(W.solids,RX-26,-20,52,40);W.solids=keep;W.lamps=W.lamps0;useMap(T.map);
  T.st={ph:-1,w:-1,t:0,done:0,q:1.5,g:4};T.open=0;T.looted=0;T.dmg={};T.seen={};const q=free(RX+rnd(-2,2),z0+3.4);me.x=q.x;me.z=q.z;me.home={x:RX,z:0};standUp();me.path=[];me.tgt=null;me.inv=3;cinit=0;me.zone=T.rk;ui.banner(F.n,F.d);AU.fx('bus')}
function cyl(x,y,z,r,c){geo('flat',G.cyl,x,y,z,c,r,.02,r)}
// Mecánicas de a dos: sw son dos botones que hay que pisar a la vez, carry lleva la garrafa hasta la bomba. Hasta resolverla el ascensor no abre.
// Solo: un botón pisado aguanta 10 s, y la garrafa la levanta uno. Piezas sueltas con contorno, para que se muevan y cambien de color.
function coopFloor(F){T.cm=null;T.okS=0;T.self=0;me.hold=0;if(!F.sw&&!F.carry)return;const tm=c=>new THREE.MeshToonMaterial({color:c,gradientMap:toonGrad}),part=(g,c,x,y,z,par=T.g)=>{const o=new THREE.Mesh(g,tm(c));o.position.set(x,y,z);o.add(new THREE.Mesh(g,outMat));par.add(o);return o},cy=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,14);
  if(F.sw){T.cm=F.sw.map(([x,z])=>{part(cy(1.4,1.5,.12),'#3a3240',RX+x,.21,z);return part(cy(1.05,1.2,.22),'#c8322f',RX+x,.38,z)});return}
  const[[x,z],[sx,sz]]=F.carry,g=new THREE.Group();part(cy(1.3,1.4,.12),'#25d0b5',RX+sx,.21,sz);part(cy(.42,.42,.9),'#ff9a3c',0,.45,0,g);part(cy(.14,.14,.25),'#c9ccd6',0,1.02,0,g);g.position.set(RX+x,.15,z);T.g.add(g);T.cm=g}
function coop(F,s,pl,dt){const two=pl.length>1;
  if(F.sw){s.sw=s.sw||[0,0];F.sw.forEach(([x,z],i)=>{s.sw[i]=pl.some(p=>Math.hypot(p.x-RX-x,p.z-z)<1.4)?two?1:10:Math.max(0,s.sw[i]-dt)});if(s.sw[0]>0&&s.sw[1]>0)s.ok=1;s.mc=[s.sw[0]>0?1:0,s.sw[1]>0?1:0,0,0,s.ok?1:0,0];return}
  const o=s.o=s.o||{x:F.carry[0][0],z:F.carry[0][1]},h=pl.filter(p=>p.ca),up=!s.ok&&h.length>=(two?2:1);
  if(up){o.x=h.reduce((a,p)=>a+p.x-RX,0)/h.length;o.z=h.reduce((a,p)=>a+p.z,0)/h.length;if(Math.hypot(o.x-F.carry[1][0],o.z-F.carry[1][1])<1.6){s.ok=1;o.x=F.carry[1][0];o.z=F.carry[1][1]}}
  s.mc=[0,0,Math.round(o.x*10),Math.round(o.z*10),s.ok?1:0,up?1:0]}
// Solo, una vez por piso: te levantás solo en 4 s sin gastar una vida
function towerSelf(){if(!T||!me.dead||T.self||me.up>0||mates().some(p=>p.s.i[1]==T.fl&&p.s.h>0))return;T.self=1;me.up=4;me.dead=Math.max(me.dead,4.5)}
function clearRaidMobs(){for(let i=mobs.length;i--;)if(mobs[i].rd){mobs[i].a?.dispose();mobs.splice(i,1)}for(const s of shots)scene.remove(s.m);shots.length=0;zonesFx.length=0;for(const d of drops.splice(0))if(d.x>600)d.g||d.it||d.$?take2(d):0;else drops.push(d)}
const take2=d=>{scene.remove(d.m);if(d.g){if(P.inv.length<30)P.inv.push(d.g)}else if(d.$)P.$+=d.$;else give(d.it,d.n)};
function towerExit(msg){if(!T)return;me.hold=0;me.up=0;clearRaidMobs();scene.remove(T.g);T.g.traverse(o=>o.geometry?.dispose());T=null;useMap(W.city);const q=free(me.ret?.x??44,me.ret?.z??131);me.x=q.x;me.z=q.z;cinit=0;me.path=[];me.tgt=null;me.auto=0;me.dead=0;me.a.pose='idle';$('#dead').hidden=true;P.hp=Math.max(P.hp,D.mhp*.5);if(msg)log(msg,'w');save();ui.dirty=1}

// Quiénes están conmigo en este piso (yo primero)
const mates=()=>T?Net.list().filter(p=>p.s.i&&p.s.i[0]==T.id):[];
const isHost=()=>!mates().some(p=>p.s.i[2]<T.t0||p.s.i[2]==T.t0&&p.id<Net.id);
const lives=()=>4+2*mates().length, used=()=>T.deaths+mates().reduce((a,p)=>a+(p.s.i[3]|0),0);
function rmob(k,x,z){const n=1+mates().length,df=RD.diff[T.df],m=Nave.tune(mkMob(k,Nave.lv()+(MOBS[k].boss?1:0),RX+x,z,0));m.rd=1;m.id=T.nid++;m.s=m.id;m.mhp=m.hp=Math.round(m.hp*df.hp*(1+.6*(n-1)));m.dm*=df.dm;m.ac=0;m.tp='';mobs.push(m);puff(m.x,.8,m.z,'#d58aff',10,2,3);return m}
const edge=()=>{const s=Math.random()*3|0;return s==0?[rnd(-17,17),12.5]:s==1?[-18.5,rnd(-9,11)]:[18.5,rnd(-9,11)]};
function aoe(x,z,r,t,ty=0){T.ao.push([++T.aoN,Math.round(x*10),Math.round(z*10),Math.round(r*10),Math.round(t*100),ty]);if(T.ao.length>24)T.ao.shift()}

function towerHost(dt){const F=RD.floors[T.fl],s=T.st,live=mobs.filter(m=>m.rd&&m.st!='dead'),pl=[{id:Net.id,x:me.x,z:me.z,ok:!me.dead,ca:me.hold},...mates().filter(p=>p.s.i[1]==T.fl).map(p=>({id:p.id,x:p.x,z:p.z,ok:p.s.h>0,ca:p.s.ca}))].filter(p=>p.ok);
  if(!s.done){s.q-=dt;s.t+=dt;
    if(F.consoles){if(!s.ini){s.ini=1;for(const[x,z]of F.consoles)rmob('consola',x,z);for(let i=0;i<4;i++)rmob(pick(F.flow),...edge())}const cs=mobs.filter(m=>m.rd&&m.st!='dead'&&m.k=='consola').length;s.txt=`${F.cn||"Consolas"}: ${4-cs} de 4`;if(cs&&s.q<=0&&(s.rn=s.rn||0)<8){s.q=F.every+3;if(live.length-cs<F.cap-2+pl.length&&++s.rn)for(let i=0;i<1+Math.min(3,pl.length);i++)rmob(pick(F.flow),...edge())}if(!cs){s.txt='Limpiá lo que queda';if(!live.length)s.done=1}}
    else if(F.hold){if(!s.ini){s.ini=1;for(const k of F.start)rmob(k,...edge())}const r=Math.max(0,F.hold-s.t);s.txt=r?`La puerta abre en ${Math.ceil(r)} s`:'Limpiá lo que queda';if(r&&s.q<=0){s.q=F.every;if(live.length<F.cap+pl.length)for(let i=0;i<2;i++)rmob(pick(F.flow),...edge())}if(!r&&!live.length)s.done=1}
    else{const nW=F.waves.length;if(!live.length&&s.q<=0){if(s.w<nW-1){s.w++;for(const k of F.waves[s.w])rmob(k,...edge());s.q=2.5}else if(F.boss&&!s.b){s.b=1;const bs=F.two?[rmob(F.boss,-6,3),rmob(F.boss,6,3)]:[rmob(F.boss,0,3)];s.bm=bs.reduce((a,m)=>a+m.mhp,0);s.ph=0;s.q=9}else s.done=1}
      s.txt=s.b?`${MOBS[F.boss].n} · Fase ${s.ph+1} de 3`:`Oleada ${Math.max(1,s.w+1)} de ${nW}`;const b=live.find(m=>m.M.boss);if(b){const bs=live.filter(m=>m.M.boss),f=bs.reduce((a,m)=>a+Math.max(0,m.hp),0)/s.bm,ph=f<.34?2:f<.67?1:0;if(ph>s.ph){s.ph=ph;for(const m of bs){m.wl=1.4;m.cd=1.6;m.dash=null}}}if(b&&s.q<=0){s.q=b.hp<b.mhp*.5?11:16;if(live.length<5)for(let i=0;i<2+(b.hp<b.mhp*.4?1:0);i++)rmob(F.adds,...edge())}}
    if(F.gas&&pl.length&&(s.g-=dt)<=0){s.g=F.gas*rnd(.8,1.2);const p=pick(pl);aoe(p.x-RX+rnd(-2,2),p.z+rnd(-2,2),3.4,1.3,1)}
    if(F.sw||F.carry){coop(F,s,pl,dt);if(s.done&&!s.ok){s.done=0;s.txt=F.sw?pl.length>1?'Pisen los dos botones a la vez':'Pisá un botón y corré al otro: aguanta 10 s':pl.length>1?'Lleven la garrafa entre dos hasta la bomba':'Llevá la garrafa hasta la bomba'}}
    if(s.done){s.txt='Limpio. Andá a la puerta del fondo';for(const m of live)m.hp=0}}
  // golpes que mandan los demás
  for(const p of mates()){const d=p.s.d||{},sn=T.seen[p.id]=T.seen[p.id]||{};for(const m of live){const v=+d[m.id]||0,o=sn[m.id]||0;if(v>o){sn[m.id]=v;m.hp-=Jefe.take(m,Math.min(v-o,m.mhp*.4));if(m.a)m.a.hit(blow((v-o)/m.mhp));m.agg=1;if(m.hp<=0&&m.st!='dead')killMob(m)}}}
  for(const m of live){if(m.st=='dead')continue;const M=m.M;m.cd-=dt;m.stun-=dt;m.slow-=dt;m.mv=0;if(M.boss)Jefe.step(m,dt);if(M.obj||!pl.length||m.stun>0)continue;let t=pl[0],bd=1e9;for(const p of pl){const d=dist(p,m);if(d<bd){bd=d;t=p}}if(!(m.wl>0&&m.wl<.24)&&!m.ma)m.f=face(m,t);if(t.id==Net.id&&!(m.wl>0)&&!m.dash&&Vivo.mob(m,dt,bd,1))continue;if(m.wl>0){m.wl-=dt;continue}
    if(m.dash){const g=m.dash,d=dist(g,m),k=g.j?1:Math.min(1,26*dt/(d||1));m.x+=(g.x-m.x)*k;m.z+=(g.z-m.z)*k;collide(m,m.r);m.x=clamp(m.x,RX-RW+.6,RX+RW-.6);m.z=clamp(m.z,-RH+.6,RH-.6);m.mv=g.j?0:3;if(g.j||d<.3||(g.t-=dt)<=0)m.dash=null;continue}
    const reach=M.r+(M.boss?.6:0);
    if(M.boss&&m.cd<=0&&Math.random()<.5){m.cd=(s.ph>1?1.6:2.3)/Jefe.rage(m);m.wl=.75;m.ac++;m.tp='';bossAct(m,FASES[m.k]?.[Math.max(0,s.ph)]?.[2],pl,F,live)}
    else if(bd<=reach&&(!M.shoot||lineFree(m,t))){if(m.cd<=0&&!(m.gb>0)){m.cd=rnd(1.3,1.8);m.wl=M.shoot?TELL.tiro:TELL.golpe;m.ac++;m.tp=t.id}else m.mv=Pelea.rodear(m,t,dt,reach)}
    else if(M.boss&&!M.huge&&Jefe.dash(m,t,Math.max(0,s.ph),dt,(X,Z)=>[clamp(X,RX-RW+1,RX+RW-1),clamp(Z,-RH+1,RH-1)])){}
    else{let g=t;if(!lineFree(m,t)){if((m.pt=(m.pt||0)-dt)<=0){m.pt=.7;m.pa=findPath(m,t)}while(m.pa?.length>1&&dist(m,m.pa[0])<.5)m.pa.shift();if(m.pa?.[0])g=m.pa[0]}let sp=M.sp*(m.slow>0?.45:1)*(M.boss?Jefe.sp(m,s.ph):1);if(M.charge&&bd>4&&bd<9)sp*=1.6;const d=dist(g,m)||1;let vx=(g.x-m.x)/d,vz=(g.z-m.z)/d;for(const q of live){if(q==m||q.st=='dead')continue;const a=m.x-q.x,b=m.z-q.z,e=a*a+b*b;if(e<2&&e>.001){vx+=a/e*.5;vz+=b/e*.5}}const l=Math.hypot(vx,vz)||1;m.x+=vx/l*sp*dt;m.z+=vz/l*sp*dt;collide(m,m.r);m.x=clamp(m.x,RX-RW+.6,RX+RW-.6);m.z=clamp(m.z,-RH+.6,RH-.6);m.mv=sp/3.2}}
}
// Lo que hace un jefe en su fase (FASES en data.js). Todo lo que pega pasa por aoe, así los demás lo ven igual.
function bossAct(m,k,pl,F,live){const X=m.x-RX,p=pick(pl);
  if(k=='linea')for(let i=1;i<4;i++)aoe(X+Math.sin(m.f)*i*3.2,m.z+Math.cos(m.f)*i*3.2,2.2,.7+i*.22);
  else if(k=='anillo')aoe(X,m.z,6,1.3);
  else if(k=='gas')for(const q of pl)aoe(q.x-RX,q.z,3.4,1.3,1);
  else if(k=='lluvia'){for(let i=0;i<5+2*pl.length;i++)aoe(rnd(-18,18),rnd(-12,12),2.4,rnd(1.1,1.7));aoe(p.x-RX,p.z,2.4,1.3)}
  else if(k=='jauria'){if(live.length<9)for(let i=0;i<1+pl.length;i++)rmob(F.adds,...edge());m.wl=.4}
  else if(k=='carga'){const d=dist(p,m),n=Math.max(1,Math.min(10,Math.ceil(d/2.6)));for(let i=1;i<=n;i++)aoe(X+(p.x-m.x)*i/n,m.z+(p.z-m.z)*i/n,Math.max(2,d/n*.55),.9+i*.06);m.dash={x:p.x,z:p.z,t:1.4}}
  else if(k=='salto'){aoe(p.x-RX,p.z,3,1.2);m.wl=1.15;m.dash={x:p.x,z:p.z,j:1}}
  else for(const q of pl)aoe(q.x-RX,q.z,4.2,1.3)}
function towerGuest(dt){const h=mates().filter(p=>p.s.m).sort((a,b)=>a.s.i[2]-b.s.i[2])[0];if(!h||h.s.i[1]!=T.fl)return;const st=h.s.st||[];T.st.txt=String(st[0]||'').slice(0,60);T.st.done=st[1]?1:0;T.st.ph=Number.isFinite(st[2])?clamp(st[2],-1,2):-1;T.st.mc=Array.isArray(st[3])?st[3].slice(0,6).map(v=>+v||0):null;const got=new Set();
  for(const r of(Array.isArray(h.s.m)?h.s.m:[]).slice(0,30)){const[id,ki,x,z,f,hp,mhp,ac,tp]=r,k=MK[ki];if(!k||![id,x,z,f,hp,mhp].every(Number.isFinite))continue;got.add(id);let m=mobs.find(q=>q.rd&&q.id==id);if(!m){if(hp<=0)continue;m=Nave.tune(mkMob(k,Nave.lv(),RX+x/10,z/10,0));m.rd=1;m.id=id;m.s=id;m.x=RX+x/10;m.z=z/10;m.ac=m.acS=ac;m.dm*=RD.diff[T.df].dm;mobs.push(m)}
    if(m.st=='dead')continue;const nx=RX+x/10,nz=z/10,l=Math.hypot(nx-m.x,nz-m.z);m.mv=l>.12?m.M.sp/3.2:0;const q=Math.min(1,dt*9);m.x+=(nx-m.x)*q;m.z+=(nz-m.z)*q;m.f=f/10;m.mhp=mhp;m.hp=Math.min(m.hp,hp)<=0&&hp>0?1:hp;m.ac=ac;m.tp=tp===undefined?'':(h.s.pl||[])[tp]||'';m.sgF=r[9]|0;m.nid=1;T.nid=Math.max(T.nid,id+1);if(hp<=0)killMob(m)}
  for(const m of mobs)if(m.rd&&m.st!='dead'&&!got.has(m.id))killMob(m);
  for(const a of(Array.isArray(h.s.ao)?h.s.ao:[]))if(Array.isArray(a)&&a[0]>T.aoN){T.aoN=a[0];T.ao.push(a.map(Number));if(T.ao.length>24)T.ao.shift()}}
const MK=Object.keys(MOBS);
function towerTick(dt){if(!T)return;const F=RD.floors[T.fl],host=isHost();
  for(const p of mates())if(p.s.i[1]>T.fl&&p.s.i[1]<RD.floors.length)return towerFloor(p.s.i[1]);
  host?towerHost(dt):towerGuest(dt);T.host=host;
  // cambio de fase: el anfitrión la manda en st, así todos la ven a la vez
  const ph=T.st.ph,bo=mobs.find(m=>m.rd&&m.M.boss&&m.st!='dead');T.huge=!!bo?.M.huge;
  if(F.boss&&ph>(T.st.phS??-1)){T.st.phS=ph;const f=FASES[F.boss][ph];ui.banner(`${MOBS[F.boss].n} · Fase ${ph+1} de 3`,`${f[0]}: ${f[1]}`);if(ph&&bo){AU.fx('boom');if(OPT.shake)me.shake=.35;ring(bo.x,bo.z,7,'#ffd23f',.8);puff(bo.x,2,bo.z,['#ffd23f','#ff4a3a','#fff'],[12,30,50][OPT.q],6,4);say(bo,pick(bo.M.say),2.5)}}
  // de a dos: botones, garrafa, levantar al caído
  const mc=T.st.mc;if(T.cm&&mc){if(F.sw)T.cm.forEach((o,i)=>o.material.color.set(mc[i]?'#25d0b5':'#c8322f'));else T.cm.position.set(RX+mc[2]/10,mc[5]?2.3:.15,mc[3]/10);if(mc[4]&&!T.okS){T.okS=1;AU.fx('ok');log(F.sw?'¡Se abrió la puerta del ascensor!':'¡La bomba arrancó! El ascensor tiene corriente.','q')}}
  if(me.hold&&(me.dead||!mc||mc[4]||Math.hypot(RX+mc[2]/10-me.x,mc[3]/10-me.z)>2.6))me.hold=0;
  if(me.dead){const r=mates().find(p=>p.s.rv?.[0]==Net.id&&p.s.rv[1]!=T.rvS&&dist(p,me)<3);if(r){T.rvS=r.s.rv[1];log(r.s.n+' te levantó.','q');towerRevive(1)}
    else if(me.up>0&&(me.up-=dt)<=0)towerRevive(1);
    else{const solo=!mates().some(p=>p.s.i[1]==T.fl&&p.s.h>0),b=$('#dead button'),tx=me.up>0?`Te estás levantando... ${Math.ceil(me.up)} s`:solo&&!T.self?'Apretá E para levantarte solo.':solo?`Volvés por el ascensor en ${Math.ceil(me.dead)} s.`:`Que alguien te levante: ${Math.ceil(me.dead)} s`;b.hidden=!solo||T.self||me.up>0;if($('#dead p').textContent!=tx)$('#dead p').textContent=tx}}
  // todos: animar, recibir golpes, zonas marcadas
  for(const m of mobs){if(!m.rd)continue;if(!m.a&&m.st!='dead'){m.a=new Actor(lookOf(m),keyOf(m));m.a.root.rotation.y=m.f;scene.add(m.a.root)}if(!m.a)continue;
    if(m.st=='dead'){m.dt-=dt;m.a.anim(dt,0);if(m.dt<.5)m.a.root.position.y=-(.5-m.dt)*2;if(m.dt<=0){m.a.dispose();m.a=null;m.gone=1}continue}
    if(m.acS===undefined)m.acS=0;if(m.ac!=m.acS){m.acS=m.ac;const M=m.M,w=M.shoot?TELL.tiro:TELL.golpe,R=M.r+1.1+(M.boss?.6:0);if(m.tp){m.tl=w;m.a.as=1/w;if(!M.shoot)ring(m.x,m.z,R,'#ff3a2a',w,1)}else m.a.as=2.6;m.a.atk=1;if(Math.random()<.12)say(m,pick(M.say),2);if(m.tp==Net.id){const p={x:me.x,z:me.z};if(M.shoot)ring(p.x,p.z,1.2,'#ff3a2a',w+dist(m,p)/15,1);setTimeout(()=>{if(!T||m.st=='dead'||me.dead)return;if(M.shoot)shoot(m,p,'#ffb52e',q=>{if(dist(q,me)<1.2)hurtMe(m.dm*.8,m)},15);else if(dist(m,me)<R){hurtMe(m.dm,m);if(M.slow)me.slow=1.5}},w*1000)}}
    if(m.M.huge&&m.mv>0&&(m.stp=(m.stp||0)-dt)<=0){m.stp=.5;const d=dist(m,me);if(OPT.shake&&d<24)me.shake=Math.min(.35,me.shake+.04*(1-d/24));if(OPT.q)puff(m.x,.3,m.z,'#b8a888',OPT.q*8,3,.8,.7)}
    m.tl-=dt;
    m.a.stunC=m.stun>0;m.a.face=m.f;m.a.root.position.set(m.x,m.ma&&m.y||0,m.z);m.a.anim(dt,m.mv||0)}
  for(let i=mobs.length;i--;)if(mobs[i].gone&&mobs[i].rd)mobs.splice(i,1);
  for(const a of T.ao)if(a[0]>T.aoSeen){T.aoSeen=a[0];const x=RX+a[1]/10,z=a[2]/10,r=clamp(a[3]/10,.5,6),t=clamp(a[4]/100,.2,3),gas=a[5]==1,dm=(5+Nave.lv()*2.1)*RD.diff[T.df].dm;a[5]==2?Marca.pon(0,x,z,r,Marca.C.hielo,t):ring(x,z,r,gas?'#b8e04a':'#ff3a2a',t,1);T.pend=T.pend||[];T.pend.push({x,z,r,t,gas,dm,fl:T.fl,hi:a[5]==2})}
  for(let i=(T.pend||[]).length;i--;){const a=T.pend[i];a.t-=dt;if(a.fl!=T.fl){T.pend.splice(i,1);continue}if(a.t>0)continue;if(a.hi){Vivo.quiebra(a.x,a.z,a.dm*.7);T.pend.splice(i,1);continue}if(a.on===undefined){a.on=a.gas?5:0;if(a.gas)ring(a.x,a.z,a.r,'#9ad03a',5,1);else{ring(a.x,a.z,a.r,'#ff4a3a');puff(a.x,.5,a.z,['#ff4a3a','#ffb52e'],22,5,3);AU.fx('boom');if(dist(a,me)<a.r)hurtMe(a.dm*2.1)}a.k=0}if(!a.gas){T.pend.splice(i,1);continue}a.on-=dt;a.k-=dt;puff(a.x+rnd(-a.r,a.r)*.7,.4,a.z+rnd(-a.r,a.r)*.7,'#b8e04a',1,.4,1,1);if(a.k<=0){a.k=.6;if(dist(a,me)<a.r)hurtMe(a.dm*.55)}if(a.on<=0)T.pend.splice(i,1)}
  if(T.st.done&&!T.looted){T.looted=1;towerLoot()}
  if(used()>=lives()&&!T.st.done){towerExit('Se quedaron sin vidas. Esta vez no se pudo.');ui.banner('Los sacaron cagando','Mejorá el equipo y volvé');return}
  const h=$('#rh');h.hidden=false;const tx=`<b>${F.n}</b>${esc(T.st.txt||F.d)}<br>Vidas de la banda: ${Math.max(0,lives()-used())}`;if(h._t!=tx){h._t=tx;h.firstElementChild.innerHTML=tx}}
function towerLoot(){const k=T.fl,last=k==RD.floors.length-1,L=T.lv,df=RD.diff[T.df].loot,dr=o=>drops.push(mkDrop(o,RX+rnd(-3,3),-RH+4+rnd(0,3)));AU.fx('lvl');ring(RX,-RH+3,5,'#ffd23f',1);
  gainXp(Math.round((13+L*7.5)*(last?RAIDS[T.rk].xl||90:14+k*5)*(1+df*.6)));dr({$:Math.round((40+L*14)*(last?5:1+k*.4))});dr({it:'chapa',n:3+k+(last?8:0)});dr({it:'criollo',n:3});dr({it:'mate',n:2});if(k%2)dr({it:'lata',n:1+df});
  dr({g:mkGear(L+1,Math.random()<.18+df*.2?2:1,T.rk)});if(last){dr({it:'lata',n:4+df*2});const g=mkGear(L+3,df||Math.random()<.4?3:2,T.rk);g.up=df?3:2;dr({g});dr({g:mkGear(L+2,2,T.rk)});P.raids=(P.raids||0)+1;emit('raid:'+T.rk);ui.banner('Raid completa','Agarrá todo y salí por la puerta');log('¡Limpiaron '+RAIDS[T.rk].n+'!','q')}else ui.banner('Piso limpio','La puerta está abierta')}
function towerUp(){if(!T.st.done)return log('La puerta está trabada hasta limpiar todo.');if(T.fl==RD.floors.length-1){for(const d of [...drops])if(d.x>600)take(d);towerExit();return ui.banner('Afuera','Buen laburo')}towerFloor(T.fl+1)}
function towerRevive(here){me.dead=0;me.up=0;if(!here){T.deaths++;const q=free(RX+rnd(-2,2),-RH+3.4);me.x=q.x;me.z=q.z}P.hp=D.mhp*(here?.5:.7);P.mp=D.mmp*.7;me.inv=3;me.a.pose='idle';me.auto=0;calc();$('#dead').hidden=true;ui.dirty=1}
