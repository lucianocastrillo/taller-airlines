// Motor: jugador, enemigos, combate, botín, cámara.
const $=s=>document.querySelector(s), GL=$('#gl'), OV=$('#ov'), ox=OV.getContext('2d');
const R=new THREE.WebGLRenderer({canvas:GL,antialias:true,powerPreference:'high-performance'});
const scene=new THREE.Scene();scene.background=new THREE.Color('#2a1d38');scene.fog=new THREE.Fog('#2a1d38',46,105);
const cam=new THREE.PerspectiveCamera(30,1,.5,170);
scene.add(new THREE.HemisphereLight(0xb7a8ff,0x5a3a3a,1.75));const moon=new THREE.DirectionalLight(0xc4ceff,1.5);moon.position.set(4,9,7);scene.add(moon);
const warm=new THREE.PointLight(0xffa860,60,17,1.7);scene.add(warm);
const isTouch=matchMedia('(pointer:coarse)').matches;
let OPT={mus:.5,sfx:.7,q:isTouch?1:2,zoom:32,yaw:.785,shake:matchMedia('(prefers-reduced-motion: reduce)').matches?0:1};try{Object.assign(OPT,JSON.parse(localStorage['docta.opt']||'{}'))}catch(e){}
AU.mus=OPT.mus;AU.sfx=OPT.sfx;
let P=null,slot=0,mode='title',D={},me=null,VW=1,VH=1,time=0,paused=false,HS=0;
const mobs=[],drops=[],shots=[],zonesFx=[],nums=[],rings=[],bubbles=[],npcs=[];

function resize(){VW=innerWidth;VH=innerHeight;const dpr=Math.min(devicePixelRatio||1,[1,1.5,2][OPT.q]);R.setPixelRatio(dpr);R.setSize(VW,VH,false);OV.width=VW*dpr;OV.height=VH*dpr;ox.setTransform(dpr,0,0,dpr,0,0);cam.aspect=VW/VH;cam.fov=(VW<VH?40:30)/(OPT.view?2.08:1);cam.far=OPT.view?260:170;scene.fog.near=OPT.view?80:46;scene.fog.far=OPT.view?150:105;document.documentElement.classList.toggle('zv',!!OPT.view);cam.updateProjectionMatrix()}
addEventListener('resize',resize);

// Guardado: tres personajes en este navegador
const saves=()=>{try{return JSON.parse(localStorage['docta.v1']||'[]')}catch(e){return[]}};
function save(){if(!P)return;const o=T?me.ret:me;P.x=o.x;P.z=o.z;P.ts=Date.now();try{const s=saves();s[slot]=P;localStorage['docta.v1']=JSON.stringify(s)}catch(e){}}
setInterval(()=>mode=='play'&&save(),5000);addEventListener('pagehide',()=>mode=='play'&&save());

function newP(name,cls,look){const s=CLASSES[cls].st;return{name,cls,look,lvl:1,xp:0,$:80,st:{...s},pts:0,inv:[],eq:{},it:{criollo:5,mate:3,fernet:1,chapa:3},hp:999,mp:999,res:0,heat:0,q:0,qn:0,stops:{plaza:1},walls:{},kills:0,wing:'',tag:{t:name.slice(0,8).toUpperCase(),c:0,f:0},last:'fernet',boss:{},up:{},x:3,z:9}}
const itemVal=g=>Math.round((g.slot=='arma'?(5+g.lv*1.7):(2+g.lv*.55))*QUAL[g.q].m*(1+.13*g.up));
const gearName=g=>g.n+(g.up?' +'+g.up:'');
function mkGear(lv,q,set){const slot=pick(['arma','arma','gorra','buzo','pant','zapas','cadena']),S=SETS[set];if(S)return{id:Math.random().toString(36).slice(2,9),slot,b:S.p[slot][0],n:S.p[slot][1],q,lv,up:0,c:S.c,set};const b=pick(GEAR[slot]);return{id:Math.random().toString(36).slice(2,9),slot,b,n:b+(q>1?' '+pick(SUFFIX):''),q,lv,up:0,c:pick(COLORS)}}
const setOn=k=>Object.values(P.eq).filter(g=>g?.set==k).length;
// Lo que suman los conjuntos puestos: el de 2 piezas y, con 4, también el de 4
function setBonus(){const o={};for(const k in SETS){const n=setOn(k),S=SETS[k];for(const b of n>=4?[S.b2,S.b4]:n>=2?[S.b2]:[])for(const s in b)o[s]=(o[s]||0)+b[s]}return o}
const buffs=[];const bsum=k=>buffs.reduce((a,b)=>a+(b[k]||0),0);
// En el aguante todos pelean al mismo nivel (T.lv): puntos base de la clase repartidos parejo y equipo común de ese nivel, sin alas ni conjuntos
function calc(){const C=CLASSES[P.cls],ev=T?.rk=='aguante',L=ev?T.lv:P.lvl,s=ev?Object.fromEntries(Object.entries(C.st).map(([k,v])=>[k,v+(L-1)*1.25])):P.st,E=ev?Object.fromEntries(['arma','gorra','buzo','pant','zapas','cadena'].map(k=>[k,{slot:k,lv:L,q:0,up:0}])):P.eq;let def=s.cal*.25+s.agu*.3,atk=0,hp=0,up=0;for(const k in E){const g=E[k];if(!g)continue;if(k=='arma')atk=itemVal(g);else{def+=itemVal(g);hp+=itemVal(g)*3}if(g.up>=7)up++}
  const dr=ev?1:P.res>80?.65:P.res>50?.85:1,w=P.wing&&!ev?1:0,terr=0;
  D={mhp:Math.round((90+L*15+s.agu*7+hp)*(w?1.15:1)),mmp:Math.round(45+L*3+s.flo*3.2),dmg:(9+L*1.7+s[C.main]*1.05+s.fue*.25+atk)*(1+bsum('dmg'))*(w?1.2:1)*dr,def:def*(1+bsum('def'))*dr*(w?1.15:1),crit:.05+s.cal*.003,spd:(5.6+s.cal*.012)*(1+bsum('spd')+(w?.12:0))*(dr<1?.93:1),as:(1.15+s.cal*.005)*(1+bsum('as'))*dr,range:C.range};
  const sb=ev?{}:setBonus();for(const k of['mhp','mmp'])D[k]=Math.round(D[k]*(1+(sb[k]||0)));for(const k of['dmg','def','spd','as'])D[k]*=1+(sb[k]||0);D.crit+=sb.crit||0;
  P.hp=Math.min(P.hp,D.mhp);P.mp=Math.min(P.mp,D.mmp)}

// Cada casillero se ve en el cuerpo: forma según la prenda, su color, y un detalle del color de su calidad. Sin cadena puesta, no hay cadena.
function dressed(){const l={...P.look},e=P.eq,q=g=>QUAL[g.q].c;if(e.buzo){l.hood=e.buzo.c;l.top=GLOOK[e.buzo.b];l.tq=q(e.buzo)}if(e.pant){l.pants=e.pant.c;l.legs=GLOOK[e.pant.b];l.lq=q(e.pant)}if(e.zapas){l.shoe=e.zapas.c;l.feet=GLOOK[e.zapas.b];l.fq=q(e.zapas)}
  if(e.gorra){l.cap=e.gorra.c;const h=GLOOK[e.gorra.b];l.hat=h!='flat'?h||'flat':['flat','back','side'].includes(l.hat)?l.hat:'flat';l.hq=q(e.gorra)}l.pend=e.cadena?GLOOK[e.cadena.b]||'gruesa':'no';if(e.cadena)l.chain=q(e.cadena);l.w=e.arma?WTYPE[e.arma.b]:CLASSES[P.cls].w;l.cls=P.cls;return l}
function rebuild(){const sd=me.a?.seated,sh=me.a?.sh,ps=me.a?.pose;const pos=me.a?me.a.root.position.clone():null,f=me.a?.face||0;me.a?.dispose();me.a=new Actor(dressed());me.a.face=f;me.a.root.rotation.y=f;const g=P.eq.arma;me.a.setWeapon(me.a.look.w,g?.up||0);me.a.setWings(P.wing);if(pos)me.a.root.position.copy(pos);scene.add(me.a.root);if(sd){me.a.seated=sd;me.a.sh=sh;me.a.pose=ps}
  if(me.aura){scene.remove(me.aura);me.aura=null}const mx=Math.max(0,...['zapas','cadena'].map(k=>P.eq[k]?.up||0));if(mx>3){me.aura=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:glowCol(mx),transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));me.aura.rotation.x=-1.571;scene.add(me.aura)}}

// Partículas y efectos
const NP=500,pp=new Float32Array(NP*3),pc=new Float32Array(NP*3),pd=Array.from({length:NP},()=>({l:0}));let pi=0;pp.fill(-99);
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
const dotT=tex(cv(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.4,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)}),0);
const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.42,map:dotT,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;scene.add(pts);
const tc=new THREE.Color();
function puff(x,y,z,c,n=8,s=3,up=2,life=.6){for(let i=0;i<n;i++){const k=pi=(pi+1)%NP,d=pd[k];pp[k*3]=x;pp[k*3+1]=y;pp[k*3+2]=z;tc.set(Array.isArray(c)?pick(c):c);d.r=tc.r;d.g=tc.g;d.b=tc.b;d.vx=rnd(-s,s);d.vz=rnd(-s,s);d.vy=rnd(0,up*2);d.l=d.m=life*rnd(.6,1.2)}}
const ringG=new THREE.RingGeometry(.82,1,36),discG=new THREE.CircleGeometry(1,36);
function ring(x,z,r,c,t=.45,fill){const m=new THREE.Mesh(fill?discG:ringG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:fill?.3:.9,depthWrite:false,blending:fill?THREE.NormalBlending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.x=-1.571;m.position.set(x,.26,z);scene.add(m);const o={m,r,t,T:t,fill};if(fill)m.scale.setScalar(r);rings.push(o);return o}
// Franja roja en el piso de (x,z) hacia (dx,dz): por dónde va a pasar una carga.
const laneG=new THREE.PlaneGeometry(1,1);
function lane(x,z,dx,dz,l,w,c,t){const m=new THREE.Mesh(laneG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));m.rotation.set(-1.571,0,Math.atan2(dx,dz));m.scale.set(w*2,l,1);m.position.set(x+dx*l/2,.26,z+dz*l/2);scene.add(m);rings.push({m,t,T:t,fill:1})}
const num=(x,y,z,t,c,b)=>nums.push({x:x+rnd(-.3,.3),y,z,t,c,b,l:.95});
const say=(o,t,l=2.8)=>{if(o.a)o.a.talk=Math.min(l,1.6);for(let i=bubbles.length;i--;)if(bubbles[i].o==o)bubbles.splice(i,1);bubbles.push({o,t,l})};

// Enemigos
function mkMob(k,lv,x,z,tmp){const M=MOBS[k],p=free(x,z);const hp=Math.round((ENEMY.hp[0]+lv*ENEMY.hp[1]+lv*lv*ENEMY.hp[2])*M.hp*(M.boss?1.25:1));return{k,M,lv,x:p.x,z:p.z,hx:p.x,hz:p.z,hp,mhp:hp,dm:(ENEMY.dm[0]+lv*ENEMY.dm[1])*M.dm,cd:rnd(0,1),sh:M.shield||0,wind:null,jump:null,ch:null,cov:null,y:0,st:'idle',f:rnd(0,6.28),wt:0,stun:0,slow:0,tmp,s:Math.random()*99|0,r:M.rad||(M.boss?.8:.45)}}
// Arranque suave: cerca de Plaza San Martín los de nivel 1 van solos o de a dos, a 12 pasos o más de cualquier otro grupo, y no llaman a nadie (calm: su grupo).
// Más lejos, y los de nivel más alto, siguen en sus grupos.
const GENTLE=80,groups=[];
function spawnAll(){const put=(x,z,n)=>{const zo=zoneAt(x,z),Z=ZONES[zo];if(NPCS.some(n=>n.rk&&Math.hypot(n.x-x,n.z-z)<17))return;if(Z.safe||[[7,0],[-7,0],[0,7],[0,-7]].some(([a,b])=>safeAt(x+a,z+b)))return;const d=clamp(Math.hypot(x,z)/{centro:75,canada:140,nueva:170,obs:290,uni:265,altalb:270,alta:215,vicente:290,cerro:310,parque:230,costanera:180,alberdi:170,cuartel:180}[zo],0,1),lv=Math.round(Z.lv[0]+(Z.lv[1]-Z.lv[0])*clamp((d-.4)*1.7+rnd(-.12,.12),0,1));const g=Math.max(1,lv)==1&&Math.hypot(x,z)<GENTLE;if(groups.some(o=>(g||o[2])&&Math.hypot(o[0]-x,o[1]-z)<12))return;groups.push([x,z,g]);if(g)n=Math.min(n,1+(Math.random()<.5));const k0=pick(Z.mobs),same=MOBS[k0].band;for(let i=0;i<n;i++){const m=mkMob(same?k0:pick(Z.mobs.filter(k=>!MOBS[k].band)),Math.max(1,lv),x+rnd(-3.4,3.4),z+rnd(-3.4,3.4));if(g)m.calm=groups.length;mobs.push(m)}};
  // más inspectores cerca de la plaza para arrancar, solos o de a dos
  for(const[x,z]of[[25,16],[16,26],[-16,26],[26,-16],[-16,-25]]){groups.push([x,z,1]);for(let i=0,n=1+(Math.random()<.5);i<n;i++){const m=mkMob('inspector',1,x+rnd(-3,3),z+rnd(-2,2));m.calm=groups.length;mobs.push(m)}}
  for(let j=MAP.j0;j<=MAP.j1;j++)for(let i=MAP.i0;i<=MAP.i1;i++){if(j==-3)continue;const z=zoneAt(i*B,j*B);if(z=='parque'){put(i*B+rnd(-9,9),j*B+rnd(-9,9),4);continue}if(i<MAP.i1)put(i*B+16,j*B+rnd(-6,6),3);if(j<MAP.j1)put(i*B+rnd(-6,6),j*B+16,Math.random()<.6?3:2)}
  for(let x=-256;x<260;x+=24)put(x,-89,4);
  mobs.push(mkMob('comisario',8,50,-48),mkMob('intendente',17,136,132),mkMob('coronel',28,152,-20))}
function killMob(m){m.st='dead';m.rt=m.M.boss?100:m.tmp?1e9:rnd(12,18);m.dt=1.6;if(m.a)m.a.pose='dead';PUM.kill(m);AU.fx(m.M.boss?'boom':'hit');puff(m.x,1,m.z,['#ffd23f','#ff7a3c','#fff'],m.M.boss?50:10,m.M.boss?7:3,3);const ag=m.rd&&T?.rk=='aguante';
  if(!ag){const df=P.lvl-m.lv,xp=Math.round((13+m.lv*7.5)*(m.M.boss?14:1)*(df>6?Math.max(.08,1-(df-6)*.14):1)*(1+terr(m.x,m.z)));gainXp(xp);if(!m.rd&&Net.party)Net.xs+=xp;num(m.x,2.9,m.z,'+'+xp+' exp','#c9f58a');P.kills++;emit('kill:'+m.k);if(m.M.band&&m.k!='rival')emit('kill:rival')}
  if(!m.M.band&&!m.rd)addHeat(m.M.boss?1.2:.065);
  if(me.tgt==m)me.tgt=null;if(m.M.obj||m.rd&&m.tmp||ag)return;
  const dr=(o)=>drops.push(mkDrop(o,m.x+rnd(-1,1),m.z+rnd(-1,1)));
  if(Math.random()<.65||m.M.boss)dr({$:Math.round((3+m.lv*2.2)*rnd(.7,1.4)*(m.M.boss?14:1))});
  const it=(k,p,n=1)=>Math.random()<p&&dr({it:k,n});it('criollo',.1);it('mate',.08);it('chapa',.24);it('agua',.04);it(pick(VICES),.06);it('lata',.02);
  const set=m.rd&&T?.rk;
  if(m.M.boss){dr({it:'lata',n:2});dr({it:'chapa',n:6});dr({g:mkGear(m.lv+1,Math.random()<.3?3:2,set)});dr({g:mkGear(m.lv,1+(Math.random()<.4),set)});log(`Cayó ${m.M.n}.`,'q')}
  else if(Math.random()<.13)dr({g:mkGear(Math.max(1,m.lv+(Math.random()*3-1|0)),Math.random()<.015?3:Math.random()<.09?2:Math.random()<.35?1:0,set)});
  if(me.tgt==m)me.tgt=null}
const dropG=new THREE.BoxGeometry(.42,.42,.42),beamG=new THREE.CylinderGeometry(.09,.2,3.4,8,1,true);
function mkDrop(o,x,z){const p=free(x,z),c=o.g?QUAL[o.g.q].c:o.$?'#ffc93c':o.it=='lata'?'#ffd23f':ITEMS[o.it].v?'#d58aff':'#8fe0c8',m=new THREE.Group();m.add(new THREE.Mesh(dropG,new THREE.MeshBasicMaterial({color:c})));if(o.g?.q>0||o.it=='lata'){const b=new THREE.Mesh(beamG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));b.position.y=1.7;m.add(b)}
  m.position.set(p.x,.5,p.z);scene.add(m);if(o.g?.q>1)AU.fx('drop');return{...o,x:p.x,z:p.z,m,c,l:50,n:o.n||1,t:o.g?gearName(o.g):o.$?'$'+o.$:ITEMS[o.it].n+(o.n>1?' x'+o.n:'')}}
function take(d){if(d.g){if(P.inv.length>=30){if(!d.w){d.w=1;log('Mochila llena. Vendé algo en el kiosco.')}return}P.inv.push(d.g);log('Agarraste: '+gearName(d.g),'g'+d.g.q)}else if(d.$){P.$+=d.$;num(me.x,2.6,me.z,'+$'+d.$,'#ffd23f')}else{give(d.it,d.n);num(me.x,2.9,me.z,'+'+ITEMS[d.it].n,'#8fe0c8')}
  AU.fx('coin');scene.remove(d.m);drops.splice(drops.indexOf(d),1);ui.dirty=1}
const give=(k,n=1)=>P.it[k]=(P.it[k]||0)+n;
const terr=(x,z)=>{const zo=zoneAt(x,z),w=W.walls.filter(a=>a.zone==zo);return w.length&&w.every(a=>P.walls[a.id])?.15:0};
function gainXp(n){if(P.lvl>=MAXLV)return;n=Math.round(n*(1+bsum('xp')));P.xp+=n;while(P.lvl<MAXLV&&P.xp>=need(P.lvl)){P.xp-=need(P.lvl);P.lvl++;P.pts+=5;calc();{const C=CLASSES[P.cls].sk,i=C.findIndex(s=>s.lv==P.lvl),j=P.bar.findLastIndex(b=>C[b].lv>P.lvl);if(i>=0&&!P.bar.includes(i)&&j>=0)P.bar[j]=i}P.hp=D.mhp;P.mp=D.mmp;if(P.lvl==5||P.lvl%10==0)me.cq=P.lvl;else{me.a.cheer=1.2;AU.fx('ting');ring(me.x,me.z,2.2,'#fff3c4',.7);puff(me.x,.4,me.z,['#ffd23f','#fff'],[8,16,24][OPT.q],.45,5,1.1);if(OPT.shake)me.shake=Math.max(me.shake,.12)}AU.fx('lvl');ring(me.x,me.z,4,'#ffd23f',.9);puff(me.x,.5,me.z,['#ffd23f','#25e0c4','#fff'],40,3,5,1.1);ui.banner('Nivel '+P.lvl,CLASSES[P.cls].sk.find(s=>s.lv==P.lvl)?'Habilidad nueva: '+CLASSES[P.cls].sk.find(s=>s.lv==P.lvl).n:'5 puntos para repartir');if(P.lvl==WING_LV)log('Ya podés fabricar alas en el taller de Güemes.','q')}ui.dirty=1}
function addHeat(n){const a=Math.floor(P.heat);P.heat=clamp(P.heat+n,0,5);if(Math.floor(P.heat)>a){AU.fx('siren');log('Te están buscando más fuerte.','w')}}
function emit(k,n=1){const q=QUESTS[P.q];if(!q||q.k!=k||P.qn>=q.n)return;P.qn=Math.min(q.n,P.qn+n);if(P.qn>=q.n){log('Misión lista: '+q.t+'. Cobrala en la ventana Misiones.','q');AU.fx('ok')}ui.dirty=1}

// Combate
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function hitMob(m,mult,o={}){if(m.st=='dead'||m.st=='down')return;let c=Math.random()<D.crit+(o.crit||0),d=D.dmg*mult*rnd(.88,1.12)*(c?1.85:1),k=c?'crit':mult>=HIT.heavy.from||o.fin?'heavy':'light',w=HIT[k];
  if(m.rn&&(Net.duel?.id!=m.id||Net.duel.t>0))return;HS=Math.max(HS,w.stop);if(OPT.shake)me.shake=Math.min(.35,me.shake+w.shake);
  if(m.rn){const u=Net.duel;d=Math.max(1,Math.round(d*.38*100/(100+m.lv*2.2)));u.dealt+=d;if(m.a)m.a.hit(k);PUM.hit(m,k);num(m.x,2.2,m.z,d,c?'#ffd23f':'#fff',c);puff(m.x,1.2,m.z,'#ff9a5a',5,2.6,1.5,.35);AU.fx(k);return}
  if(m.sh&&!o.area&&!m.stun){const a=Math.atan2(me.x-m.x,me.z-m.z)-m.f;if(Math.cos(a)>.35){m.agg=1;if(--m.sh){num(m.x,2.6,m.z,'Bloqueo','#b8c8d8');puff(m.x,1.3,m.z,'#c9ccd6',4,2,1,.3);return}if(m.a?.shield)m.a.shield.visible=false;num(m.x,2.9,m.z,'¡Escudo roto!','#ffd23f',1);puff(m.x,1.3,m.z,['#c9ccd6','#7d8290'],18,4,2.5);AU.fx('boom')}}
  if(o.pay&&m.mk?.k==o.pay.mk){d*=o.pay.m;o={...o,stun:Math.max(o.stun||0,o.pay.stun||0),push:(o.push||0)+(o.pay.push||0)};m.mk=null;SKX.combo(m,o.pay)}
  if(m.a?.duck){d*=COVER.dm;num(m.x,2.6,m.z,'Cubierto','#b8c8d8')}
  d=Math.max(1,Math.round(d*100/(100+m.lv*2.2)));const gst=m.rd&&!T?.host;if(gst){T.dmg[m.id]=(T.dmg[m.id]||0)+d;m.hp=Math.max(1,m.hp-d)}else m.hp-=d;if(m.a)m.a.hit(k);m.agg=1;PUM.hit(m,k);num(m.x,2.2+(m.M.boss?1.4:0),m.z,d,c?'#ffd23f':'#fff',c);puff(m.x,1.2,m.z,c?'#ffd23f':'#ff9a5a',c?9:4,2.6,1.5,.35);AU.fx(k);
  if(o.stun)m.stun=Math.max(m.stun,m.M.boss?o.stun*.3:o.stun);if(!m.M.boss&&!m.M.obj&&!gst){const l=dist(m,me)||1,pu=(o.push||0)+w.push;m.x+=(m.x-me.x)/l*pu;m.z+=(m.z-me.z)/l*pu;collide(m,m.r)}
  if(m.M.call&&!m.calm&&!m.called&&m.hp<m.mhp*.5){m.called=1;AU.fx('whistle');for(const q of mobs)if(q!=m&&q.st!='dead'&&dist(q,m)<13)q.agg=1}
  if(o.mk&&m.hp>0)SKX.mark(m,o.mk);if(m.hp<=0)killMob(m)}
const foes=()=>{const f=duelFoe();return f?[f]:mobs};
const near=(r,p=me)=>foes().filter(m=>m.st!='dead'&&dist(m,p)<r+m.r);
function closest(r,p=me){let b=null,bd=r;for(const m of foes()){if(m.st=='dead'||m.a==null)continue;const d=dist(m,p);if(d<bd){bd=d;b=m}}return b}
function hurtMe(d,m,duel){if(me.dead||me.cine||me.inv>0&&!duel||me.safe&&!duel||Net.duel&&!duel)return;d=Math.max(1,Math.round(d*rnd(.88,1.12)*100/(100+D.def*2.4)*(me.drive?CARS[me.drive.k].dr.arm:1)));P.hp-=d;me.a.hit(blow(d/D.mhp));PUM.hurt(m,d/D.mhp);me.last=0;num(me.x,2.4,me.z,d,'#ff6a5a');AU.fx('hurt');if(OPT.shake)me.shake=Math.min(.35,me.shake+.1);if(P.hp<=0&&duel){P.hp=1;return duelEnd(0)}if(P.hp<=0){P.hp=0;standUp();me.hold=0;me.dead=T?mates().length?15:8:3.4;me.a.pose='dead';me.path=[];me.tgt=null;const l=T?0:Math.round(need(P.lvl)*.03);P.xp=Math.max(0,P.xp-l);ui.dead(m?.M.n)}}
function respawn(){if(T)return towerRevive();me.dead=0;me.x=2;me.z=8;P.hp=D.mhp*.6;P.mp=D.mmp*.6;P.heat=0;buffs.length=0;me.a.pose='idle';me.alc=0;me.auto=0;calc();$('#dead').hidden=true;for(const m of mobs)m.agg=0;ui.dirty=1}
const face=(o,t)=>Math.atan2(t.x-o.x,t.z-o.z);
function basic(m){const C=CLASSES[P.cls],n=me.cb=me.acd>-COMBO_WIN&&me.cb<2?me.cb+1:0,cm=COMBO[me.a.look.w][n],o={fin:n==2};me.atN=(me.atN||0)+1;me.acd=1/D.as;me.a.as=D.as*2.4;me.a.ck=n;me.a.atk=1;me.a.face=face(me,m);PUM.swing(n,C.range,SKX.col());AU.fx('swing');if(C.range>3)setTimeout(()=>m.st!='dead'&&shoot(me,m,P.cls=='mc'?'#ffd23f':'#25e0c4',()=>hitMob(m,cm,o)),160/D.as);else setTimeout(()=>{if(dist(m,me)<D.range+m.r+1.2){hitMob(m,1.12*cm,o);for(const q of near(1.5,m))if(q!=m)hitMob(q,.35,{area:1})}},190/D.as)}
// Rodada: hacia donde caminás, o para atrás si estás quieto. Invulnerable mientras dura y después espera ROLL.cd.
// me.roN cuenta las rodadas para los demás: impar si fue para atrás.
function roll(){if(mode!='play'||me.dead||me.drive||me.ride||me.cine||me.dash||me.roll||me.rcd>0)return;if(me.seat||me.a.seated||me.job)standUp();
  const f=me.a.face,d=me.dv||{x:-Math.sin(f),z:-Math.cos(f)};me.roll={x:d.x,z:d.z,t:0};me.rcd=ROLL.cd;me.inv=Math.max(me.inv,ROLL.inv);me.path=[];me.tgt=null;me.goal=null;me.want=null;
  if(me.dv)me.a.face=Math.atan2(d.x,d.z);me.a.roll=me.dv?1:-1;me.a.atk=me.a.spin=0;const n=(me.roN||0)+1;me.roN=n+(n%2!=(me.dv?0:1));AU.fx('swing')}
const shotG=new THREE.SphereGeometry(.2,8,6);
function shoot(a,b,c,cb,sp=17){const m=new THREE.Mesh(shotG,new THREE.MeshBasicMaterial({color:c}));m.position.set(a.x,1.4,a.z);scene.add(m);shots.push({m,b,c,cb,sp,l:2})}
// P.bar: las cinco habilidades (índices de sk) en las teclas 1, 2, 3, Z y X. Al aprender una nueva ocupa el último lugar que tenga una sin aprender.
// La habilidad i con la mejora que eligió el jugador (P.up[i] es 0 o 1; sin elegir, como viene).
const skill=i=>{const s=CLASSES[P.cls].sk[i],u=s?.u?.[P.up[i]];return u?{...s,...u.x}:s};
function cast(i){const s=skill(i);if(!s||me.dead||mode!='play'||me.drive||me.ride)return;if(P.lvl<s.lv)return log(`${s.n} se aprende en el nivel ${s.lv}.`);if(me.cds[i]>0)return;if(P.mp<s.mp)return log('Te falta flow. Tomate un mate.');if(me.safe&&!duelFoe()&&!['heal','buff'].includes(s.k))return log('Acá no se pelea, es zona segura.');
  let t=me.tgt&&me.tgt.st!='dead'&&dist(me.tgt,me)<11?me.tgt:closest(9.5);if(['hit','dash','bomb','zone'].includes(s.k)&&!t)return log('No hay nadie cerca.');if(s.k=='hit'&&dist(t,me)>3.4){me.tgt=t;me.want=i;return}
  P.mp-=s.mp;me.atN=(me.atN||0)+1;me.cds[i]=s.cd;me.want=null;if(t&&!['buff','heal','ult'].includes(s.k))me.a.face=face(me,t);me.a.as=4;ui.dirty=1;SKX.wind(i,s,()=>fire(i,s,t))}
// El golpe de la habilidad, después de la anticipación. o lleva las marcas de los combos (mk pone, pay cobra).
function fire(i,s,t){const X=me.x,Z=me.z,F=me.a.face,fx=Math.sin(F),fz=Math.cos(F),o={mk:s.mk,pay:s.pay},sx=(x,z,r)=>SKX.hit(i,s,x,z,r,F);
  if(s.k=='cone'){me.a.atk=1;ring(X+fx*2,Z+fz*2,2.6,'#ff9a3c');for(const m of near(s.r))if(dist(m,me)<1.4||Math.cos(face(me,m)-F)>.25)hitMob(m,s.m,{...o,push:s.push,stun:s.stun,area:1});sx(X+fx*2.4,Z+fz*2.4,s.r*.6)}
  if(s.k=='aoe'){if(s.stun){me.a.atk=1;for(let q=0;q<3;q++)setTimeout(()=>ring(me.x,me.z,s.r*(.6+q*.2),'#ffd23f',.5),q*90)}else me.a.spin=.55;ring(X,Z,s.r,s.stun?'#ffd23f':'#c9ccd6');for(const m of near(s.r))hitMob(m,s.m,{...o,stun:s.stun,area:1});sx(X,Z,s.r*.8)}
  if(s.k=='buff'){me.buff({...s.b});ring(X,Z,2.4,'#25e0c4',.8);sx(X,Z,1.8)}
  if(s.k=='heal'){const h=Math.round(D.mhp*s.m);P.hp=Math.min(D.mhp,P.hp+h);num(X,2.6,Z,'+'+h,'#8af58a',1);ring(X,Z,2.4,'#8af58a',.8);puff(X,.4,Z,'#8af58a',24,1.5,4,1);sx(X,Z,1.8)}
  if(s.k=='hit'){me.a.atk=1;hitMob(t,s.m,{...o,crit:s.crit,stun:s.stun,push:1.2,area:1});ring(t.x,t.z,1.8,'#ffd23f');sx(t.x,t.z,1.4)}
  if(s.k=='dash'||s.k=='leap'){const d=Math.min(s.k=='dash'?7:6,dist(me,t&&t.st!='dead'?t:{x:X+fx*4,z:Z+fz*4}));let k=0;for(;k<d;k+=.3)if(blocked(X+fx*k,Z+fz*k))break;k=Math.max(0,k-.3);if(s.k=='dash')lane(X,Z,fx,fz,k+1,.8,SKX.col(),.5);me.dash={x:X,z:Z,X:X+fx*k,Z:Z+fz*k,t:0,T:s.k=='dash'?.2:.42,j:s.k=='leap',cb:()=>{ring(me.x,me.z,s.r,'#ff9a3c');for(const m of near(s.r))hitMob(m,s.m,{...o,area:1,stun:s.stun||(s.k=='leap'?.6:0)});sx(me.x,me.z,s.r*.8)}};me.path=[]}
  if(s.k=='bomb'){me.a.atk=1;AU.fx('spray');shoot(me,{x:t.x,z:t.z},SKX.col(),p=>{ring(p.x,p.z,s.r,'#ff5a8a');puff(p.x,.8,p.z,['#ff5a8a','#25e0c4','#ffd23f'],OPT.q?34:12,5,3);for(const m of near(s.r,p))hitMob(m,s.m,{...o,area:1,stun:s.stun});sx(p.x,p.z,s.r)},14)}
  if(s.k=='zone'){me.a.atk=1;const c=s.slow?'#ff5a8a':'#25d0b5';ring(t.x,t.z,s.r,c,s.t,1);zonesFx.push({x:t.x,z:t.z,r:s.r,t:s.t,k:0,c,m:s.m,slow:s.slow,mk:s.mk});sx(t.x,t.z,s.r)}
  if(s.k=='ult'){me.a.spin=.8;me.a.atk=1;SKX.ult(i,s);for(const m of near(s.r))hitMob(m,s.m,{...o,stun:s.stun,area:1,fin:1});for(const m of near(s.r))SKX.throw(m,X,Z,1.4);if(s.hl){const h=Math.round(D.mhp*s.hl);P.hp=Math.min(D.mhp,P.hp+h);num(X,3,Z,'+'+h,'#8af58a',1)}if(s.b)me.buff({...s.b})}ui.dirty=1}

function use(k){const I=ITEMS[k];if(!P.it[k])return log('No te queda '+I.n.toLowerCase()+'.');if(me.dead)return;
  if(k=='criollo'){if(P.hp>=D.mhp)return;P.hp=Math.min(D.mhp,P.hp+D.mhp*.4);num(me.x,2.6,me.z,'+'+Math.round(D.mhp*.4),'#8af58a')}
  if(k=='mate'){if(P.mp>=D.mmp)return;P.mp=Math.min(D.mmp,P.mp+D.mmp*.5)}if(k=='agua')P.res=Math.max(0,P.res-30);if(k=='birra')P.hp=Math.min(D.mhp,P.hp+D.mhp*.25);if(k=='pucho')P.heat=Math.max(0,P.heat-1);
  if(['chapa','lata','tabaco','flores','botella'].includes(k))return;P.it[k]--;if(I.v){P.last=k;P.res=clamp(P.res+I.res,0,100);if(P.res>80)log('Estás hecho pelota. Tomá agua o dormí en el club.','w')}if(I.b)me.buff({...I.b});if(k=='fernet'||k=='birra')me.alc=Math.min(100,(me.alc||0)+(k=='fernet'?22:13));if(k=='coca')P.res=Math.max(0,P.res-10);if(k=='caramelo')ui.banner('Uh...','¿La pared recién respiró?');AU.fx('drink');emit('use:'+k);calc();ui.dirty=1}

// Mejora de equipo
function tryUp(id){const g=[...Object.values(P.eq),...P.inv].find(x=>x&&x.id==id);if(!g||g.up>=9)return;const c=1+(g.up/2|0);if((P.it.chapa||0)<c)return log('Te faltan chapas.');P.it.chapa-=c;const ok=Math.random()<UP[g.up];if(ok)g.up++;else g.up=upFail(g.up);emit('up');calc();rebuild();save();return ok}

// Entrada al mundo
function enter(p,s){P=p;slot=s;P.up=P.up||{};P.bar=P.bar||[0,1,2,3,4];{const o=Object.keys(P.walls).filter(k=>k[0]!='w'),c=W.walls.filter(w=>w.zone=='centro');o.forEach((k,i)=>{if(c[i])P.walls[c[i].id]=P.walls[k];delete P.walls[k]})}me={x:p.x,z:p.z,path:[],cds:Array(11).fill(0),rcd:0,acd:0,inv:2,shake:0,alc:P.alc||0,zone:'',auto:0,last:9,buff(b){const i=buffs.findIndex(q=>q.n==b.n);if(i>=0)buffs.splice(i,1);b.T=b.t;buffs.push(b);calc()}};buffs.length=0;
  const q=free(p.x,p.z);me.x=q.x;me.z=q.z;calc();P.hp=P.hp>0?Math.min(P.hp,D.mhp):D.mhp;rebuild();mode='play';title.hide();document.body.className='play';ui.start();for(const w of W.walls)paintWall(w);AU.start();save();if(FRIEND){Net.meet={n:FRIEND,t:14};FRIEND=''}}
function leave(){if(Race.R)Race.quit();if(Juego.G)Juego.quit();Radio.stop();Radio.show(null);for(const o of Radio.meshes.values())scene.remove(o);Radio.meshes.clear();if(T)towerExit();if(Net.duel)duelEnd(0);save();Net.lj='';Net.r?.presence({v1:null}).catch(()=>{});for(const a of Net.list()){a.a?.dispose();a.a=null}mode='title';me.a.dispose();if(me.aura)scene.remove(me.aura);document.body.className='';ui.close();P=null;title.show()}

// Paredes
const wallG=new THREE.PlaneGeometry(5,2.7);
function wallTex(tag){return tex(cv(320,172,g=>{if(!tag){g.setLineDash([12,9]);g.strokeStyle='rgba(255,210,63,.85)';g.lineWidth=5;g.strokeRect(8,8,304,156);g.font='34px "Sedgwick Ave Display",cursive';g.textAlign='center';g.fillStyle='rgba(255,210,63,.95)';g.fillText('pared libre',160,98)}else if(tag.d)drawFree(g,tag.d,320,172);else drawTag(g,tag,320,172)}),0)}
// Dibujo libre: trazos como texto corto. color y grosor, después pares de coordenadas en base 36
const PAL=['#17131c','#fff3dc','#d8392f','#ff7a3c','#ffd23f','#3f9a55','#25d0b5','#2f6fc4','#6b4bb0','#ff5a8a'],BR0=[5,11,22];
function drawFree(g,d,w,h){g.save();g.lineCap=g.lineJoin='round';for(const s of String(d).split('.').slice(0,120)){const c=PAL[+s[0]]||PAL[0],b=BR0[+s[1]]||11;g.strokeStyle=c;g.lineWidth=b*w/640;g.beginPath();for(let i=2;i+3<s.length;i+=4){const x=parseInt(s.slice(i,i+2),36)/1295*w,y=parseInt(s.slice(i+2,i+4),36)/1295*h;if(!Number.isFinite(x+y))break;i==2?(g.moveTo(x,y),g.lineTo(x+.1,y)):g.lineTo(x,y)}g.stroke()}g.restore()}
const TAGC=[['#25d0b5','#ff5a8a','#17131c'],['#ffb52e','#c8322f','#17131c'],['#fff3d8','#2f6fc4','#17131c'],['#c8f542','#6b4bb0','#17131c'],['#ff7ab0','#ffd23f','#1a1040']],TAGF=['"Sedgwick Ave Display",cursive','"Rubik Wet Paint",system-ui','"Rubik Mono One",sans-serif'];
function drawTag(g,t,w,h){const[a,b,k]=TAGC[t.c%5];g.save();g.translate(w/2,h/2);for(let i=0;i<7;i++){g.fillStyle=b;g.globalAlpha=.85;g.beginPath();g.ellipse((i-3)*w*.13,Math.sin(i*2.2)*h*.1,w*.13,h*.3,i,0,7);g.fill()}g.globalAlpha=1;g.rotate(-.06);g.textAlign='center';g.textBaseline='middle';let s=h*.66;do g.font=`${s-=3}px ${TAGF[t.f%3]}`;while(g.measureText(t.t).width>w*.84&&s>12);g.lineJoin='round';g.lineWidth=s*.24;g.strokeStyle=k;g.strokeText(t.t,3,5);g.lineWidth=s*.09;g.strokeStyle='#fff';g.strokeText(t.t,0,0);const gr=g.createLinearGradient(0,-s/2,0,s/2);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillText(t.t,0,0);g.strokeStyle=a;g.lineWidth=4;for(let i=0;i<5;i++){const x=(i-2)*w*.15;g.beginPath();g.moveTo(x,s*.38);g.lineTo(x,s*.38+10+i%3*9);g.stroke()}g.restore()}
function paintWall(w){const t=Net.wl[w.id]||P?.walls[w.id];if(!w.m){w.m=new THREE.Mesh(wallG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));w.m.position.set(w.x+(w.ax=='x'?.06:0),1.95,w.z+(w.ax=='z'?.06:0));if(w.ax=='x')w.m.rotation.y=1.571;scene.add(w.m)}
  w.m.material.map?.dispose();w.m.material.map=wallTex(t);w.m.material.needsUpdate=true}
const wallPos=w=>({x:w.x+(w.ax=='x'?1.2:0),z:w.z+(w.ax=='z'?1.2:0)});

// Qué hay para hacer cerca
function nearby(){if(me.drive)return{k:'out',t:me.drive.rc>1?'Bajarse del patrullero':me.drive.rc?'Dejar la carrera':'Bajarse del auto'};if(me.ride)return{k:'off',t:'Bajarse del auto'};if(me.seat||me.a.seated)return{k:'up',t:'Levantarse'};if(me.job)return null;{const m=Radio.mine;if(m&&!m.c&&m.sp==Radio.space()&&Math.hypot(m.x-me.x,m.z-me.z)<1.5)return{k:'radio',t:'Levantar parlante'}}if(T){const f=mates().find(p=>p.s.i[1]==T.fl&&p.s.h<=0&&dist(p,me)<2),mc=T.st.mc;if(f)return{k:'rev',o:f,t:'Levantar a '+f.s.n};if(RD.floors[T.fl].carry&&mc&&!mc[4]&&Math.hypot(RX+mc[2]/10-me.x,mc[3]/10-me.z)<1.8)return{k:'carry',t:me.hold?'Soltar la garrafa':'Agarrar la garrafa'}}if(T)return T.st.done&&Math.hypot(me.x-RX,me.z+RH-1.5)<3.4?{k:'lift',t:T.fl==RD.floors.length-1?'Bajar con el botín':'Subir al piso '+(T.fl+2)}:null;let b=null,bd=3;for(const n of npcs){if(!n.job)continue;const d=dist(n,me);if(d<bd){bd=d;b={k:'npc',o:n,t:'Hablar con '+n.n}}}if(b)return b;for(const a of Net.list())if(a.a&&a.s.cr&&dist(a,me)<2.8)return{k:'ride',o:a,t:a.s.pa?.length>=3?'El auto de '+a.s.n+' va lleno':'Subirse al auto de '+a.s.n};if(P.car){const c=Cars.spot();if(Math.hypot(c[0]-me.x,c[1]-me.z)<2.8)return{k:'car',t:'Manejar '+CARS[P.car].n}}
  bd=1.7;for(const l of W.loot){const d=dist(l,me);if(d<bd&&me.room){bd=d;b={k:'loot',o:l,t:'Revisar '+l.k}}}for(const s of W.seats){if(s.tk)continue;const d=dist(s,me);if(d<Math.min(bd,1.25)){bd=d;b={k:'seat',o:s,t:'Sentarse'}}}for(const d of W.doors){const q=dist(d,me);if(q<Math.min(bd,1.6)){bd=q;b={k:'door',o:d,t:d.open?'Cerrar puerta':d.lock?'Forzar puerta':'Abrir puerta'}}}for(const g of W.glass){const q=dist(g,me);if(q<Math.min(bd,1.5)){bd=q;b={k:'glass',o:g,t:g.broke?'Saltar por la ventana':'Romper vidrio'}}}if(b)return b;bd=3;for(const w of W.walls){const p=wallPos(w),d=dist(p,me);if(d<bd){bd=d;b={k:'wall',o:w,t:P.walls[w.id]?'Volver a pintar':'Pintar pared'}}}if(b)return b;for(const s of STOPS){const d=Math.hypot(s[1]-me.x,s[2]-me.z);if(d<2.8)return{k:'stop',o:s,t:'Tomar el colectivo'}}return null}
function interact(){if(me.dead)return towerSelf();const n=me.near;if(!n)return;me.path=[];me.tgt=null;AU.fx('click');if(n.k=='lift')return towerUp();if(n.k=='rev')return job('Levantando a '+n.o.s.n,2,'armar',()=>{Net.rv=[n.o.id,Date.now()]});if(n.k=='carry'){me.hold=me.hold?0:1;if(me.hold&&mates().some(p=>p.s.i[1]==T.fl&&p.s.h>0)&&!mates().some(p=>p.s.ca))log('Pesa mucho: que otro la agarre también.','w');return}if(n.k=='up')return standUp();if(n.k=='car')return carIn();if(n.k=='out')return carOut();if(n.k=='off')return rideOut();if(n.k=='ride')return n.o.s.pa?.length>=3?log('Ya van cuatro en el auto de '+n.o.s.n+'.'):Net.invite(n.o.id,'c');if(n.k=='radio')return Radio.place();if(n.k=='seat')return sit(n.o);if(n.k=='door')return useDoor(n.o);if(n.k=='glass')return useGlass(n.o);if(n.k=='loot')return useLoot(n.o);if(n.k=='npc'){me.a.face=face(me,n.o);n.o.a.face=face(n.o,me);say(n.o,pick(n.o.say));ui.rk=n.o.rk;ui.nb=n.o.bar;ui.rum='';ui.open(n.o.id)}else if(n.k=='wall'){me.a.face=n.o.ax=='x'?-1.571:3.1416;ui.paint(n.o)}else ui.open('stop')}

// Sentarse, gestos y cosas que llevan tiempo
function standUp(){if(!me)return;if(me.seat){const s=me.seat;me.seat=null;const q=free(s.x+Math.sin(s.f)*.8,s.z+Math.cos(s.f)*.8);me.x=q.x;me.z=q.z}me.job=null;if(me.a){me.a.seated=0;if(me.a.pose!='dead')me.a.pose='idle'}}
function sit(s){me.path=[];me.tgt=null;me.auto=0;me.seat=s;me.x=s.x;me.z=s.z;me.a.seated='s';me.a.sh=s.h;me.a.face=s.f;me.a.pose='sit'}
function emote(k){if(me.dead||me.cine)return;me.path=[];me.tgt=null;me.auto=0;if(k=='floor'){me.a.seated='f';me.a.pose='floor';return}if(k=='fumar'){if(!P.it.pucho&&!P.it.porro)return log('No tenés nada para fumar. Armate uno.');use(P.it.pucho?'pucho':'porro')}if(k=='brindar'){if(!P.it.fernet&&!P.it.birra)return log('Con el vaso vacío no se brinda.');use(P.it.fernet?'fernet':'birra')}me.a.pose=k;me.emT=k=='dance'?1e9:k=='fumar'?14:k=='laugh'||k=='brindar'?4:3;if(k=='laugh')AU.fx('drink')}
function job(n,t,pose,cb){me.path=[];me.tgt=null;me.auto=0;me.job={n,t:0,T:t,cb};if(pose)me.a.pose=pose}
function craft(i){const R0=RECIPES[i];for(const k in R0.i)if((P.it[k]||0)<R0.i[k])return log('Te falta '+ITEMS[k].n.toLowerCase()+'.');ui.close();job(R0.n,R0.t,R0.e,()=>{for(const k in R0.i)P.it[k]-=R0.i[k];give(R0.o,R0.q);AU.fx('ok');log('Listo: '+ITEMS[R0.o].n+(R0.q>1?' x'+R0.q:'')+'.','q');emit('craft:'+R0.o)})}
function useDoor(d){if(d.lock&&!d.open)return job('Forzando la puerta',2.6,'armar',()=>{if(Math.random()<.65){d.lock=0;d.open=1;setDoor(d);AU.fx('boom');addHeat(.12)}else{AU.fx('fail');log('No cede. Probá de nuevo o por la ventana.')}});d.open=d.open?0:1;setDoor(d);AU.fx('click')}
function useGlass(g){if(!g.broke)return job('Rompiendo el vidrio',.8,'point',()=>{g.broke=1;setGlass(g);puff(g.x,1.7,g.z,['#bfe8ff','#fff'],24,3,2);AU.fx('crit');addHeat(.22);for(const m of mobs)if(m.a&&!m.M.pas&&dist(m,g)<12)m.agg=1});
  const a=g.hz?{x:g.x,z:g.z+(me.z>g.z?-1.1:1.1)}:{x:g.x+(me.x>g.x?-1.1:1.1),z:g.z};me.dash={x:me.x,z:me.z,X:a.x,Z:a.z,t:0,T:.45,j:1,cb(){AU.fx('hit');if(Math.random()<.25){P.hp=Math.max(1,P.hp-D.mhp*.04);log('Te cortaste con un vidrio.','w')}}}}
const LT={heladera:['birra','agua','criollo','criollo','fernet','coca','mate'],ropero:['chapa','tabaco','gear','$'],cajonera:['$','chapa','tabaco','flores','pucho','caramelo','lata']};
function useLoot(l){const t=(P.loot=P.loot||{})[l.id]||0;if(Date.now()-t<6e5)return log('Ya la vaciaste. Fijate más tarde.');job('Revisando la '+l.k,1.8,'armar',()=>{P.loot[l.id]=Date.now();const ks=Object.keys(P.loot);if(ks.length>200)delete P.loot[ks[0]];let n=0;for(let i=0;i<3;i++){if(Math.random()<.3)continue;const k=pick(LT[l.k]);n++;if(k=='$'){const m=Math.round((8+P.lvl*3)*rnd(.6,1.5));P.$+=m;num(me.x,2.6+i*.4,me.z,'+$'+m,'#ffd23f')}else if(k=='gear'){if(P.inv.length<30&&Math.random()<.5){const g=mkGear(P.lvl,Math.random()<.3?1:0);P.inv.push(g);log('Encontraste: '+gearName(g),'g'+g.q)}else n--}else{give(k);num(me.x,2.6+i*.4,me.z,'+'+ITEMS[k].n,'#8fe0c8')}}AU.fx(n?'coin':'fail');if(!n)log('No había nada.');addHeat(.05);emit('loot')})}
function drunk(dt){P.alc=me.alc=Math.max(0,(me.alc||0)-dt*.45);if(me.alc>88&&!me.puke){me.puke=1;setTimeout(()=>{if(mode!='play')return;puff(me.x+Math.sin(me.a.face)*.6,1.6,me.z+Math.cos(me.a.face)*.6,['#9ab84a','#c8d86a'],26,1.4,.6,.8);say(me,pick(['Uh... perdón','Nunca más, culiado','Me cayó mal el hielo']),3);me.alc=60;AU.fx('fail')},900)}if(me.alc<50)me.puke=0}
const slur=t=>me.alc>45?t.replace(/s\b/g,'').replace(/r(?=[aeiou])/g,m=>Math.random()<.4?'rr':m).replace(/([aeiou])(?=\s|$)/g,m=>Math.random()<.3?m+m+m:m):t;

// Bucle
function stepPlayer(dt){me.inv-=dt;me.rcd=Math.max(0,me.rcd-dt);me.last+=dt;me.acd-=dt;for(let i=0;i<me.cds.length;i++)me.cds[i]=Math.max(0,me.cds[i]-dt);
  for(let i=buffs.length;i--;){const b=buffs[i];b.t-=dt;if(b.reg)P.hp=Math.min(D.mhp,P.hp+D.mhp*b.reg*dt);if(b.t<=0){buffs.splice(i,1);if(b.crash){me.buff({n:'Bajón',dmg:-.3,spd:-.22,as:-.2,t:16});log('Llegó el bajón.','w')}calc()}}
  if(me.dead){if(me.drive)carOut();if(me.ride)rideOut();me.dead-=dt;if(me.dead<=0)respawn();return}
  const safe=me.safe&&!Net.duel;P.hp=Math.min(D.mhp,P.hp+D.mhp*(safe?.05:me.last>6?.012:.002)*dt);P.mp=Math.min(D.mmp,P.mp+D.mmp*(safe?.06:.018)*dt);P.res=Math.max(0,P.res-dt*(safe?.5:.16));P.heat=Math.max(0,P.heat-dt*(safe?.09:.011));if((me.ct=(me.ct||0)+dt)>1){me.ct=0;calc()}
  if(me.drive)return Race.R?.ph=='cd'?0:stepCar(dt);if(me.ride)return;
  let vx=0,vz=0,man=0;const k=keys;let ix=(k.d||k.ArrowRight?1:0)-(k.a||k.ArrowLeft?1:0)+joy.x,iy=(k.w||k.ArrowUp?1:0)-(k.s||k.ArrowDown?1:0)-joy.y;
  const il=Math.hypot(ix,iy);if(il>.15){if(me.seat||me.a.seated||me.job)standUp();const n=Math.max(1,il);ix/=n;iy/=n;const dz=me.alc>40?Math.sin(time*1.7)*(me.alc-40)*.011:0,cs=Math.cos(dz),sn=Math.sin(dz);{const yc=Math.cos(CY),ys=Math.sin(CY),X=ix*yc-iy*ys,Z=-ix*ys-iy*yc;vx=X*cs-Z*sn;vz=X*sn+Z*cs}man=1;me.path=[];me.tgt=null;me.goal=null;me.want=null;if(me.auto)me.home={x:me.x,z:me.z}}
  if(me.dash){const d=me.dash;d.t+=dt;const q=Math.min(1,d.t/d.T);me.x=d.x+(d.X-d.x)*q;me.z=d.z+(d.Z-d.z)*q;me.y=d.j?Math.sin(q*3.14)*2.4:0;puff(me.x,.4,me.z,'#ff9a3c',2,1,1,.3);if(q>=1){me.dash=null;me.y=0;collide(me);d.cb()}return}
  if(me.roll){const r=me.roll,s=Math.min(dt,ROLL.t-r.t),n=Math.ceil(s*ROLL.d/ROLL.t/.2);r.t+=dt;for(let i=0;i<n;i++){const x=me.x,z=me.z;me.x+=r.x*s*ROLL.d/ROLL.t/n;me.z+=r.z*s*ROLL.d/ROLL.t/n;collide(me);if(blocked(me.x,me.z)){me.x=x;me.z=z;break}}puff(me.x,.3,me.z,'#c9b8a0',1,1,.6,.4);if(r.t>=ROLL.t)me.roll=null;return}
  if(me.auto&&!man)autoStep();
  if(me.path.length&&(me.a.seated||me.job))standUp();
  if(me.job){const j=me.job;j.t+=dt;if(j.t>=j.T){me.job=null;me.a.pose=me.a.seated?(me.a.seated=='f'?'floor':'sit'):'idle';j.cb();ui.dirty=1}}
  if(me.emT>0&&(me.emT-=dt)<=0&&!me.job)me.a.pose=me.a.seated?(me.a.seated=='f'?'floor':'sit'):'idle';
  drunk(dt);if(me.a.seated){P.hp=Math.min(D.mhp,P.hp+D.mhp*.02*dt);me.junta=(me.junta||0)+dt;const c=Net.list().filter(a=>a.a&&dist(a,me)<5&&['sit','floor'].includes(EM[a.s.e])).length;if(c&&me.junta>15){me.junta=0;me.buff({n:'Buena junta',xp:.1,t:300})}}
  const t=me.tgt;if(t&&!man){if(t.st=='dead'||(safe&&!me.goal)&&safeAt(t.x,t.z))me.tgt=null;else{const d=dist(t,me),r=me.want!=null?2.6:D.range+t.r;if(d<=r&&(D.range<3||lineFree(me,t))){me.path=[];if(me.want!=null)cast(me.want);else if(me.acd<=0&&!safe)basic(t);else if(me.acd<.1)me.a.face=face(me,t)}else if((me.pt=(me.pt||0)-dt)<=0){me.pt=.35;me.path=findPath(me,t)}}}
  if(!man&&me.path.length){let w=me.path[0],d=dist(me,w);while(me.path.length>1&&d<.3){me.path.shift();w=me.path[0];d=dist(me,w)}if(d<.15){me.path.shift();if(!me.path.length&&me.goal){me.goal=null;me.near=nearby();if(me.near)interact()}}else{vx=(w.x-me.x)/d;vz=(w.z-me.z)/d;const s=Math.min(1,d/(D.spd*dt));vx*=s;vz*=s}}
  let sp=D.spd*(me.slow>0?.6:1)*(me.hold?.6:1);me.slow-=dt;const l=Math.hypot(vx,vz);me.dv=l>.02?{x:vx/l,z:vz/l}:null;if(l>.02){me.x+=vx*sp*dt;me.z+=vz*sp*dt;collide(me);if(me.a.atk<=0||man)me.a.face=Math.atan2(vx,vz);me.mv=sp/5.6*1.25*Math.min(1,l);if(me.a.pose!='idle'&&!me.job){me.a.pose='idle';me.emT=0}}else me.mv=0;
  if(man&&keys[' ']&&me.acd<=0){const m=closest(D.range+1);m&&!safe&&basic(m)}}
function autoStep(){if(P.hp<D.mhp*.42&&P.it.criollo)use('criollo');if(P.mp<D.mmp*.25&&P.it.mate)use('mate');const dr=drops.find(d=>dist(d,me)<9&&!(d.w)&&lineFree(me,d));if(dr&&!near(4).length){me.tgt=null;if(!me.path.length)me.path=[{x:dr.x,z:dr.z}];return}
  if(!me.tgt||me.tgt.st=='dead'){let b=null,bd=1e9;for(const m of mobs){if(m.st=='dead'||!m.a||(m.lv>P.lvl+6||m.M.boss&&!m.agg)&&!m.rd)continue;const d=dist(m,me);if(dist(m,me.home)<24&&d<bd){bd=d;b=m}}if(T&&(!b||bd>5)){const c=mobs.find(m=>m.rd&&m.M.obj&&m.st!='dead');if(c)b=c}me.tgt=b;if(!b&&!me.path.length&&dist(me,me.home)>3)me.path=findPath(me,me.home)}
  const t=me.tgt;if(t&&dist(t,me)<Math.max(4,D.range)&&P.mp>D.mmp*.3)for(const i of[...P.bar].reverse()){const s=skill(i);if(P.lvl>=s.lv&&me.cds[i]<=0&&P.mp>=s.mp){if(s.k=='heal'&&P.hp>D.mhp*.65)continue;cast(i);break}}}
const lookOf=m=>m.k=='perro'?{dog:1,scale:1.1}:m.k=='rata'?{dog:1,scale:.72}:bandLook(m.k,m.s)||mobLook(m.k);
const keyOf=m=>m.M.band&&m.k!='rata'?m.k+m.s%12:m.k;
// Militar: un lugar cerca que no se vea desde el jugador; si no hay, se agacha donde está.
function cover(m){let b=null;for(let r=1.5;r<=4.5&&!b;r+=1.5)for(let a=0;a<12;a++){const p={x:m.x+Math.sin(a*.524)*r,z:m.z+Math.cos(a*.524)*r};if(!blocked(p.x,p.z)&&!safeAt(p.x,p.z)&&lineFree(m,p)&&!lineFree(p,me)){b=p;break}}return{...(b||{x:m.x,z:m.z}),t:rnd(COVER.t[0],COVER.t[1]),w:1.5}}
let live=[];function stepMobs(dt){let act=0;live=mobs.filter(q=>q.a&&!q.rd&&q.st!='dead');const R0=isTouch?30:36;for(let i=mobs.length;i--;){const m=mobs[i];if(m.rd)continue;const d=dist(m,me),M=m.M;
  if(m.st=='dead'){m.dt-=dt;m.rt-=dt;if(m.a){m.a.anim(dt,0);if(m.dt<.5)m.a.root.position.y=-(.5-m.dt)*2;if(m.dt<=0){m.a.dispose();m.a=null;if(m.tmp){mobs.splice(i,1);continue}}}if(m.rt<=0&&d>9){const n=mkMob(m.k,m.lv,m.hx,m.hz);Object.assign(m,n)}continue}
  if(d>R0){if(m.a){m.a.dispose();m.a=null}if(m.tmp){mobs.splice(i,1)}else if(m.agg){m.agg=0;m.x=m.hx;m.z=m.hz;m.hp=m.mhp}continue}
  if(!m.a){m.a=new Actor(lookOf(m),keyOf(m));m.a.face=m.f;m.a.root.rotation.y=m.f;scene.add(m.a.root);if(m.a.shield&&!m.sh)m.a.shield.visible=false}
  act++;if(M.pas&&m.agg&&m.hp<m.mhp&&!m.cl){m.cl=1;if(!m.calm)for(const q of live)if(q.M.pas&&dist(q,m)<8)q.agg=1}m.cd-=dt;m.stun-=dt;m.slow-=dt;m.a.stunC=m.stun>0;m.a.duck=0;let mv=0;const safe=me.safe,home=Math.hypot(m.x-m.hx,m.z-m.hz);
  if(m.jump){const j=m.jump;j.t+=dt;const q=Math.min(1,j.t/LEAP.t);m.x=j.x+(j.X-j.x)*q;m.z=j.z+(j.Z-j.z)*q;m.y=Math.sin(q*3.14)*1.6;if(q>=1){m.jump=null;m.y=0;collide(m,m.r);puff(m.x,.3,m.z,'#c9b8a0',8,2,1);if(Math.hypot(me.x-m.x,me.z-m.z)<LEAP.hit)hurtMe(m.dm*1.3,m)}}
  else if(m.ch){const c=m.ch,s=Math.min(c.l,CHARGE.sp*dt),x=m.x,z=m.z;c.l-=s;m.f=Math.atan2(c.x,c.z);m.x+=c.x*s;m.z+=c.z*s;mv=2;if(blocked(m.x,m.z)||safeAt(m.x,m.z)){m.x=x;m.z=z;c.l=0}puff(m.x,.3,m.z,'#c9b8a0',1,1,.6,.4);if(!c.hit&&dist(m,me)<CHARGE.w+.4){c.hit=1;hurtMe(m.dm*1.6,m)}if(c.l<=0)m.ch=null}
  else if(m.stun>0){}
  else if(m.wind){m.wind.t-=dt;if(m.wind.t<=0){const w=m.wind;m.wind=null;if(w.leap)m.jump={x:m.x,z:m.z,X:w.x,Z:w.z,t:0};else if(w.ch)m.ch={x:w.dx,z:w.dz,l:CHARGE.d};else if(w.at){shoot(m,{x:w.x,z:w.z},'#ffb52e',p=>{if(Math.hypot(me.x-p.x,me.z-p.z)<1.2)hurtMe(m.dm*.8,m)},15);if(M.cover)m.cov=cover(m)}else if(w.r){ring(w.x,w.z,w.r,'#ff4a3a');puff(w.x,.5,w.z,['#ff4a3a','#ffb52e'],26,5,3);AU.fx('boom');if(Math.hypot(me.x-w.x,me.z-w.z)<w.r)hurtMe(m.dm*1.8,m)}else if(M.shoot||m.k=='coronel'&&d>4)shoot(m,me,'#ffb52e',()=>hurtMe(m.dm*.8,m),15);else if(dist(m,me)<M.r+1){hurtMe(m.dm,m);if(M.slow)me.slow=1.5}}}
  else if(M.pas&&!m.agg){ // los de la esquina: miran, hablan y saltan si los buscás
    m.sy=(m.sy||rnd(1,6))-dt;if(d<9&&!me.dead){m.f=face(m,me);if(m.sy<0){m.sy=rnd(5,11);say(m,pick(M.say),2.6)}if(d<1.9&&!safe){m.bug=(m.bug||0)+dt;if(m.bug>3.5){m.agg=1;say(m,'¡Ah, te hacé el malo!',2);if(!m.calm)for(const q of live)if(q.M.pas&&dist(q,m)<8)q.agg=1}}else m.bug=0}else{m.f+=dt*.1}}
  else if(me.dead||safe||!(m.agg||d<(m.tmp?30:6+P.heat*1.3)&&(P.lvl<m.lv+9||P.heat>=1))||!m.tmp&&home>22){m.agg=0;if(home>2.5&&!m.wd){const l=home||1;mv=1;m.f=Math.atan2(m.hx-m.x,m.hz-m.z);m.x+=(m.hx-m.x)/l*M.sp*dt;m.z+=(m.hz-m.z)/l*M.sp*dt;m.hp=Math.min(m.mhp,m.hp+m.mhp*.15*dt)}else{m.wt-=dt;if(m.wt<0){m.wt=rnd(1.5,5);m.wd=Math.random()<.45?rnd(0,6.28):0}if(m.wd&&m.wt>.3){m.f=m.wd;mv=.5;m.x+=Math.sin(m.f)*M.sp*.35*dt;m.z+=Math.cos(m.f)*M.sp*.35*dt;if(home>4)m.wd=0}}collide(m,m.r)}
  else{if(!m.agg){m.agg=1;if(Math.random()<.4)say(m,pick(M.say),2)}m.f=face(m,me);const reach=M.r+(m.M.boss?.6:0);
    if(m.cov){const c=m.cov,e=dist(m,c);if(e>.4&&c.w>0){c.w-=dt;mv=1;m.x+=(c.x-m.x)/e*M.sp*dt;m.z+=(c.z-m.z)/e*M.sp*dt;collide(m,m.r)}else{m.a.duck=1;if((c.t-=dt)<=0)m.cov=null}}
    else if(M.leap&&m.cd<=0&&d>2.5&&d<LEAP.r&&lineFree(m,me)){m.wind={t:TELL.salto,leap:1,x:me.x,z:me.z};ring(me.x,me.z,LEAP.hit,'#ff3a2a',TELL.salto+LEAP.t,1);m.cd=rnd(2.5,3.5);m.a.atk=1}
    else if(M.charge&&m.cd<=0&&d>4&&d<CHARGE.d-2&&lineFree(m,me)){const x=(me.x-m.x)/d,z=(me.z-m.z)/d;m.wind={t:TELL.carga,ch:1,dx:x,dz:z};lane(m.x,m.z,x,z,CHARGE.d,CHARGE.w,'#ff3a2a',TELL.carga);m.cd=rnd(3,4)}
    else if(M.boss&&m.cd<=0&&Math.random()<.4){const r=m.k=='coronel'?4.2:3.6;m.wind={t:1.15,x:me.x,z:me.z,r};ring(me.x,me.z,r,'#ff3a2a',1.15,1);m.cd=2.4;m.a.as=1.4;m.a.atk=1;if(Math.random()<.4)say(m,pick(M.say),2);if(m.hp<m.mhp*.5&&mobs.filter(q=>q.tmp).length<4&&m.k!='intendente')for(let q=0;q<2;q++)mobs.push(mkMob(m.k=='coronel'?'militar':'urbano',m.lv-2,m.x+rnd(-3,3),m.z+rnd(-3,3),1))}
    else if(d<=reach&&(!M.shoot||lineFree(m,me))){if(m.cd<=0){if(M.shoot){m.wind={t:TELL.tiro,at:1,x:me.x,z:me.z};ring(me.x,me.z,1.2,'#ff3a2a',TELL.tiro+d/15,1)}else{m.wind={t:TELL.golpe};ring(m.x,m.z,M.r+1,'#ff3a2a',TELL.golpe,1)}m.cd=rnd(1.3,1.8);m.a.as=1/m.wind.t;m.a.atk=1}}
    else{let s=M.sp*(m.slow>0?.45:1);let vx=(me.x-m.x)/d,vz=(me.z-m.z)/d;for(const q of live){if(q==m||!q.a||q.st=='dead')continue;const a=m.x-q.x,b=m.z-q.z,e=a*a+b*b;if(e<1.7&&e>.001){vx+=a/e*.5;vz+=b/e*.5}}const l=Math.hypot(vx,vz)||1,ox0=m.x,oz0=m.z;m.x+=vx/l*s*dt;m.z+=vz/l*s*dt;collide(m,m.r);if(safeAt(m.x,m.z)){m.x=ox0;m.z=oz0}mv=s/3.2}}
  if(m.k=='perro'&&m.a.atk>0){}
  if(m.agg&&!(m.stun>0)&&!m.ch&&!m.jump){for(const q of live){if(q==m||!q.a||q.st=='dead')continue;const a=m.x-q.x,b=m.z-q.z,e=Math.hypot(a,b);if(e<1.15&&e>.01){m.x+=a/e*dt*2.2;m.z+=b/e*dt*2.2}}const e=dist(m,me),n=.95+m.r*.5;if(e<n&&e>.01){m.x+=(m.x-me.x)/e*dt*4;m.z+=(m.z-me.z)/e*dt*4}collide(m,m.r)}
  const a=m.a;a.face=m.f;a.root.position.set(m.x,m.y||0,m.z);a.anim(dt,mv)}
  // refuerzos según las luces de búsqueda
  if(P.heat>=2&&!T&&!me.safe&&!me.dead){me.rf=(me.rf||12)-dt;if(me.rf<=0){me.rf=22-P.heat*2;const n=Math.floor(P.heat);if(mobs.filter(m=>m.tmp).length<n+1){AU.fx('siren');for(let q=0;q<n;q++){const a=Math.random()*6.28;const lv=clamp(P.lvl+n-2,1,MAXLV);mobs.push(mkMob(n>3?pick(['infante','militar','moto']):n>2?pick(['moto','infante','urbano']):pick(['urbano','guardia']),lv,me.x+Math.sin(a)*15,me.z+Math.cos(a)*15,1))}log('Llegaron refuerzos.','w')}}}}
function stepFx(dt){for(let i=shots.length;i--;){const s=shots[i],p=s.m.position,dx=s.b.x-p.x,dz=s.b.z-p.z,d=Math.hypot(dx,dz);s.l-=dt;if(d<s.sp*dt+.3||s.l<0){scene.remove(s.m);shots.splice(i,1);if(s.l>0)s.cb({x:p.x,z:p.z})}else{p.x+=dx/d*s.sp*dt;p.z+=dz/d*s.sp*dt;puff(p.x,p.y,p.z,s.c,1,.4,.3,.25)}}
  for(let i=zonesFx.length;i--;){const z=zonesFx[i];z.t-=dt;z.k-=dt;puff(z.x+rnd(-z.r,z.r)*.7,.3,z.z+rnd(-z.r,z.r)*.7,z.c,1,.4,1.2,.8);if(z.k<=0){z.k=.6;for(const m of near(z.r,z)){hitMob(m,z.m,{area:1,mk:z.mk});if(z.slow)m.slow=1.2}}if(z.t<=0)zonesFx.splice(i,1)}
  for(let i=rings.length;i--;){const r=rings[i];r.t-=dt;const k=1-r.t/r.T;if(!r.fill){r.m.scale.setScalar(r.r*(r.inv?1.3-k:.3+.7*k));r.m.material.opacity=.9*(1-k)}else r.m.material.opacity=.22+.14*Math.sin(time*12);if(r.t<=0){scene.remove(r.m);r.m.material.dispose();rings.splice(i,1)}}
  for(let i=0;i<NP;i++){const d=pd[i];if(d.l<=0)continue;d.l-=dt;d.vy-=7*dt;pp[i*3]+=d.vx*dt;pp[i*3+1]=Math.max(.1,pp[i*3+1]+d.vy*dt);pp[i*3+2]+=d.vz*dt;const k=Math.max(0,d.l/d.m);pc[i*3]=d.r*k;pc[i*3+1]=d.g*k;pc[i*3+2]=d.b*k;if(d.l<=0)pp[i*3+1]=-99}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
  for(let i=drops.length;i--;){const d=drops[i];d.l-=dt;d.m.rotation.y+=dt*2;d.m.position.y=.55+Math.sin(time*3+i)*.1;if(!me.dead&&dist(d,me)<1.7)take(d);else if(d.l<0){scene.remove(d.m);drops.splice(i,1)}}
  SKX.step(dt);PUM.step(dt);
  if(W.fount&&Math.hypot(me.x-W.fount[0],me.z-W.fount[1])<40)for(let i=0;i<2;i++)puff(W.fount[0]+rnd(-3,3),.8,W.fount[1],'#9fe8ff',1,.5,3.4,.9)}

// Primer plano al llegar a nivel 5 y a cada nivel múltiplo de 10 (en los otros niveles, puño arriba con sonrisa y chispas). Sin sacudida, la cámara no se mueve sola
function cine(l){me.cq=0;me.cine={t:0,l,r:me.cr};me.cr=0;{const a=me.a,g=a.g.torso,k=a.look.scale||1;if(!g.boundingBox)g.computeBoundingBox();me.cine.top=(.92+g.boundingBox.max.y)*k;me.cine.chin=(.92+HY+(.97-HY)*HK)*k}me.path=[];me.tgt=null;me.mv=0;me.a.wink();me.a.face=me.a.root.rotation.y=.785;me.a.atk=me.a.spin=0;document.body.classList.add('cine');$('#cn b').textContent='Nivel '+l;$('#cn span').textContent=P.name+', '+CLASSES[P.cls].n}
function cineEnd(){if(!me.cine)return;const c=me.cine;me.a.unwink();me.cine=null;for(const m of mobs)if(m.a)m.a.root.visible=true;for(const q of Net.list())if(q.a)q.a.root.visible=true;if(!c.r)me.inv=2.5;document.body.classList.remove('cine')}
function cineCam(dt){const c=me.cine,o=c.t;c.t+=dt;const t=c.t;for(const k of[.95,1.65,2.45])if(o<k&&t>=k)AU.fx('ting');if(t>3.5)return cineEnd();me.a.winkAt(t);const e=clamp(t/.7,0,1),k=1-(1-e)**3,z=OPT.shake&&t>1.4&&t<2.3?.25*Math.sin((t-1.4)/.9*Math.PI):0,ly=(c.top+c.chin)/2-.1,tn=Math.tan(.2618),d=Math.max(VW<VH?3.3:3.5,(c.top-ly+.3)/(.78*tn),.62*(me.a.look.scale||1)/(tn*Math.min(1,VW/VH)))+(1-k)*6-z,q=.785+(1-k)*.8+Math.sin(t*.7)*.12*OPT.shake;cam.position.set(me.x+Math.sin(q)*d,ly+.33+(1-k)*4,me.z+Math.cos(q)*d);cam.lookAt(me.x,ly,me.z);warm.position.set(me.x+2.2,3.2,me.z+2.2);W.cut.value.set(VW,VH,1e5,d-.9)}
// Experiencia psicodélica: colores, respiración de la cámara y visiones
const ghosts=[];function trip(dt){const b=buffs.find(b=>b.trip),k=b?Math.min(1,b.t/6,(b.T-b.t)/4):0;GL.style.filter=k?`hue-rotate(${Math.sin(time*.5)*140*k}deg) saturate(${1+k*1.1}) contrast(${1+k*.12})`:'';if(k){cam.fov=((VW<VH?40:30)/(OPT.view?2.08:1))*(1+Math.sin(time*1.1)*.13*k);cam.rotation.z+=Math.sin(time*.7)*.07*k;cam.updateProjectionMatrix();me.tr=1;if(Math.random()<.5)puff(me.x+rnd(-6,6),rnd(.3,4),me.z+rnd(-6,6),['#ff3fa4','#25e0c4','#ffd23f','#7a6bff'],1,.5,1.4,1.6);
    if(!ghosts.length)for(let i=0;i<6;i++){const a=new Actor(i%3==2?{dog:1,scale:2.2,ghost:1}:{...P.look,hood:pick(COLORS),pants:pick(COLORS),ghost:1,w:'micro',scale:i%2?1.7:.7},null);a.pose='dance';scene.add(a.root);ghosts.push(a)}
    ghosts.forEach((g,i)=>{const q=time*.35+i*1.047,r=4.5+Math.sin(time*.8+i)*1.2;g.root.position.set(me.x+Math.cos(q)*r,.4+Math.abs(Math.sin(time*2+i))*.9,me.z+Math.sin(q)*r);g.face=-q;g.anim(dt,.4*(i%3==2));g.mat.opacity=.55*k})}
  else if(me.tr){me.tr=0;cam.fov=(VW<VH?40:30)/(OPT.view?2.08:1);cam.updateProjectionMatrix();for(const g of ghosts.splice(0))g.dispose()}}
const V=new THREE.Vector3();function proj(x,y,z){V.set(x,y,z).project(cam);return{x:(V.x+1)/2*VW,y:(1-V.y)/2*VH,on:V.z<1&&Math.abs(V.x)<1.1&&Math.abs(V.y)<1.15}}
function txt(t,x,y,c,f,o=3.5){ox.font=f;ox.lineWidth=o;ox.strokeStyle='rgba(16,10,20,.9)';ox.lineJoin='round';ox.strokeText(t,x,y);ox.fillStyle=c;ox.fillText(t,x,y)}
const F='"Barlow Condensed",sans-serif';
function overlay(dt){ox.clearRect(0,0,VW,VH);ox.textAlign='center';ox.textBaseline='alphabetic';
  Guia.hud();if(mode=='play'&&!me.cine){for(const d of drops){const p=proj(d.x,1.15,d.z);p.on&&txt(d.t,p.x,p.y,d.c,`600 13px ${F}`,3)}
  for(const m of mobs){if(!m.a||m.st=='dead')continue;if(!m.M.boss&&!m.agg&&me.tgt!=m&&dist(m,me)>13)continue;const p=proj(m.x,(m.M.boss?m.M.tall||(m.M.shield?5.45:4.95):m.k=='perro'?1.7:m.k=='moto'?3.3:2.85),m.z);if(!p.on){if(m.wind)txt('!',clamp(p.x,16,VW-16),clamp(p.y,40,VH-16),'#ff4a3a',`800 26px ${F}`,4);continue}const t=me.tgt==m,w=m.M.boss?120:46;if(m.agg||t||m.hp<m.mhp||m.M.boss){ox.fillStyle='rgba(16,10,20,.85)';ox.fillRect(p.x-w/2-1,p.y-1,w+2,m.M.boss?9:6);ox.fillStyle=m.M.boss?'#ffb52e':'#e8432f';ox.fillRect(p.x-w/2,p.y,w*Math.max(0,m.hp/m.mhp),m.M.boss?7:4)}
    const hard=m.lv-P.lvl;if(m.wind||m.tl>0)txt('!',p.x,p.y-24-Math.abs(Math.sin(time*14))*3,'#ff4a3a',`800 26px ${F}`,4);if(m.mk){const k=MARKS[m.mk.k];txt('✸ '+k.n,p.x,p.y-(m.wind||m.tl>0?48:24),k.c,`800 15px ${F}`,3.5)}txt(`${m.M.n}  ${m.lv}`,p.x,p.y-6,m.M.crown?'#ffd23f':hard>4?'#ff7a6a':hard>1?'#ffc76a':t?'#fff':'#e6dccb',`${m.M.boss?700:600} ${m.M.boss?17:13}px ${F}`);if(t){ox.strokeStyle='#ffd23f';ox.lineWidth=2;const q=proj(m.x,.1,m.z);ox.beginPath();ox.ellipse(q.x,q.y,m.M.boss?38:20,m.M.boss?20:11,0,0,7);ox.stroke()}}
  for(const n of npcs){if(!n.a.root.visible)continue;const p=proj(n.x,2.95,n.z);if(!p.on)continue;if(n.job){txt(n.n,p.x,p.y-14,'#8ff0dc',`700 15px ${F}`);txt(n.job,p.x,p.y,'#ffd98a',`600 13px ${F}`);}else txt(n.n,p.x,p.y,'#d8cfe0',`600 12px ${F}`)}
  for(const a of Net.list()){if(!a.a)continue;const p=proj(a.x,2.95,a.z);if(!p.on)continue;const f=Net.duel?.id==a.id,b=Net.party&&a.s.p==Net.party;txt(`${a.s.n}  ${a.s.lv}`,p.x,p.y-7,f?'#ff7a6a':b?'#8af58a':'#8fd0ff',`700 15px ${F}`);if(f||b||a.s.h<100){ox.fillStyle='rgba(16,10,20,.85)';ox.fillRect(p.x-26,p.y-3,52,6);ox.fillStyle=f?'#e8432f':'#5fd06a';ox.fillRect(p.x-25,p.y-2,a.s.h/2,4)}}
  if(!me.dead){const p=proj(me.x,2.95+(me.y||0),me.z);txt(P.name,p.x,p.y,'#ffe9b8',`700 15px ${F}`)}
  for(let i=nums.length;i--;){const n=nums[i];n.l-=dt;if(n.l<=0){nums.splice(i,1);continue}n.y+=dt*1.7;const p=proj(n.x,n.y,n.z);if(!p.on)continue;ox.globalAlpha=Math.min(1,n.l*2.4);txt(n.t,p.x,p.y,n.c,`800 ${n.b?28:19}px ${F}`,4);ox.globalAlpha=1}
  if(me.job){const p=proj(me.x,3.35,me.z),j=me.job;txt(j.n,p.x,p.y-6,'#fff3dc',`700 15px ${F}`);ox.fillStyle='rgba(16,10,20,.9)';ox.fillRect(p.x-42,p.y,84,9);ox.fillStyle='#ffd23f';ox.fillRect(p.x-40,p.y+2,80*Math.min(1,j.t/j.T),5)}
  if(me.click&&(me.click.t-=dt)>0){const p=proj(me.click.x,.1,me.click.z),k=me.click.t*2;ox.strokeStyle=`rgba(255,210,63,${k})`;ox.lineWidth=2.5;ox.beginPath();ox.ellipse(p.x,p.y,16*(1.4-k),9*(1.4-k),0,0,7);ox.stroke()}}
  for(let i=bubbles.length;i--;){const b=bubbles[i];b.l-=dt;if(b.l<=0){bubbles.splice(i,1);continue}if(mode!='play'||me.cine||b.o.rn&&!b.o.a)continue;const p=proj(b.o.x,b.o.job?3.6:b.o.M?.boss?5.65:3.35,b.o.z);if(!p.on)continue;ox.font=`600 14px ${F}`;const L=[];let c='';for(const w of b.t.split(' ')){if(ox.measureText(c+w).width>170){L.push(c);c=''}c+=w+' '}L.push(c);const w=Math.max(...L.map(l=>ox.measureText(l).width))+18,h=L.length*17+10,y=p.y-h-12;ox.fillStyle='#fff6e2';ox.strokeStyle='#17131c';ox.lineWidth=2.5;ox.beginPath();ox.roundRect(p.x-w/2,y,w,h,9);ox.moveTo(p.x-6,y+h);ox.lineTo(p.x,y+h+8);ox.lineTo(p.x+6,y+h);ox.stroke();ox.fill();ox.fillStyle='#17131c';L.forEach((l,k)=>ox.fillText(l.trim(),p.x,y+19+k*17))}}

const keys={},joy={x:0,y:0};let cx=0,cz=0,cinit=0;
// Cámara libre: OPT.yaw gira alrededor del jugador, OPT.tilt es la altura en grados (12 casi a ras de la calle, 60 desde arriba) y OPT.zoom la distancia, que se acerca suave.
// CY es hacia dónde mira de verdad este cuadro: las flechas, la palanca y el minimapa se guían por ella.
let CY=OPT.yaw,zs=OPT.zoom,camHeld=0;const tilt0=()=>OPT.far?49:40;
// No queda adentro de una pared ni de un edificio: si cae adentro, se acerca al jugador hasta salir. Lo que tapa en el medio lo recorta el shader.
function camFree(x,y,z,dx,dy,dz,d){const inS=s=>{const X=x+dx*s,Y=y+dy*s,Z=z+dz*s,L=W.hash.get(Math.floor(X/8)*1000+Math.floor(Z/8));return L&&L.some(o=>!o.off&&!o.low&&Y<(o.h||16)&&X>o.x0-.3&&X<o.x1+.3&&Z>o.z0-.3&&Z<o.z1+.3)};while(d>.9&&inS(d))d-=.2;return d}
function frame(dt){time+=dt;const g=HS>0?0:dt*SKX.ts(dt);HS=Math.max(0,HS-dt);W.water.offset.y=time*.05;W.water.offset.x=Math.sin(time*.4)*.04;
  for(const n of npcs){const d=mode=='play'?dist(n,me):Math.hypot(n.x+128,n.z-94),v=mode=='play'&&d<38;n.a.root.visible=v;if(!v)continue;n.a.anim(dt,0);if(n.st)n.a.root.position.set(n.x,0,n.z);if(mode=='play'&&(n.sayT-=dt)<0){n.sayT=rnd(9,24);if(d<16&&!ui.cur)say(n,Math.random()<.55&&n.say?pick(n.say):pick(CHAT.g))}}
  if(mode=='play'){const z=zoneAt(me.x,me.z),sf=safeAt(me.x,me.z);if(sf!=me.safe){me.safe=sf;if(sf){me.auto=0;me.tgt=null}}{const rm=T?null:roomAt(me.x,me.z);if(rm!=me.room){me.room=rm;if(rm)W.room.value.set(rm.x0,rm.z0,rm.x1,rm.z1);else W.room.value.set(1e6,0,1e6,0);if(rm?.n)ui.banner(rm.n,'Zona segura. Sentate y pedite algo');AU.zone(rm?.k=='club'?'club':rm?.k=='bar'?'bar':z);me.lz=1}}if(z!=me.zone){const o=me.zone;me.zone=z;const Z=ZONES[z];ui.banner(Z.n,Z.sub||`Niveles ${Z.lv[0]} a ${Z.lv[1]}`);ui.dirty=1;if(!me.room)AU.zone(z)}if(!me.room&&me.lz){me.lz=0;AU.zone(z)}
    if(me.cq&&!T&&!Net.duel&&!me.dead&&!ui.cur&&!me.dash&&!me.drive&&!me.ride)cine(me.cq);
    if(me.cine)stepFx(dt);else if(!paused||T||Net.duel){if(!ui.cur||T||Net.duel)stepPlayer(g);stepMobs(g);if(T)towerTick(g);stepFx(g)}
    if(!T&&!Race.R&&!Juego.G&&!$('#rh').hidden)$('#rh').hidden=true;Net.tick(dt);Race.tick(dt);Juego.tick(dt);Evento.tick(dt);Guia.tick(dt);Radio.tick(dt);
    const a=me.a;if(me.cine){for(const m of mobs)if(m.a)m.a.root.visible=false;for(const n of npcs)n.a.root.visible=false;for(const q of Net.list())if(q.a)q.a.root.visible=false}a.root.position.set(me.x,me.y||0,me.z);a.anim(g,me.cine?0:me.mv);if(me.aura){me.aura.position.set(me.x,.24,me.z);me.aura.scale.setScalar(.95+Math.sin(time*4)*.12)}
    if((P.eq.arma?.up||0)>8&&Math.random()<.4)puff(me.x+rnd(-.6,.6),rnd(.6,2),me.z+rnd(-.6,.6),'#ff3fa4',1,.4,1,.7);
    if(me.a.pose=='fumar'&&Math.random()<.25)puff(me.x+Math.sin(a.face)*.4,1.9,me.z+Math.cos(a.face)*.4,'#a8a0b0',1,.25,.9,1.5);for(const q of Net.list())if(q.a&&EM[q.s.e]=='fumar'&&Math.random()<.2)puff(q.x+Math.sin(q.s.f)*.4,1.9,q.z+Math.cos(q.s.f)*.4,'#a8a0b0',1,.25,.9,1.5);
    for(const s of STOPS)if(!P.stops[s[0]]&&Math.hypot(s[1]-me.x,s[2]-me.z)<9){P.stops[s[0]]=1;log('Parada descubierta: '+ZONES[s[0]].n,'q')}
    me.near=me.dead?null:nearby();if(!cinit||Math.hypot(me.x-cx,me.z-cz)>30){cx=me.x;cz=me.z;cinit=1}const k=Math.min(1,dt*9);cx+=(me.x-cx)*k;cz+=(me.z-cz)*k;me.shake*=Math.pow(.02,dt);
    zs+=(OPT.zoom-zs)*Math.min(1,dt*8);if(me.drive&&!camHeld&&Math.abs(me.drive.v)>1)OPT.yaw+=wrap(me.drive.f+Math.PI-OPT.yaw)*Math.min(1,dt*2.5);
    // Muy cerca mira al pecho y la cabeza, no a los pies. La ultimate baja y gira un poco la cámara, y después vuelve al ángulo de cada uno.
    const zb=OPT.view?2.1:1,D0=zs*(VW<VH?1.02:1)*zb*(me.room?.8:1)*(T?.huge?OPT.far?1.3:1.55:1),sx=rnd(-1,1)*me.shake,sy=rnd(-1,1)*me.shake;const uz=SKX.zoom*SKX.zoom,ly=1+.75*clamp((18-zs)/14,0,1),pt=Math.max(8,(OPT.tilt??tilt0())-22*uz)*Math.PI/180;CY=OPT.yaw+.55*uz;
    const dx=Math.cos(pt)*Math.sin(CY),dy=Math.sin(pt),dz=Math.cos(pt)*Math.cos(CY),cd=camFree(cx,ly,cz,dx,dy,dz,D0*(OPT.far?1:.85)*(1-.15*uz));cam.position.set(cx+dx*cd+sx,ly+dy*cd+sy,cz+dz*cd);cam.lookAt(cx+sx,ly+sy,cz);PUM.cam();const sw=bsum('sway')*.6+(me.alc||0)*.012;if(sw)cam.rotation.z+=Math.sin(time*1.3)*.05*sw;trip(dt);
    warm.position.set(me.x+1.5,4,me.z+1.5);const p=proj(me.x,1.1,me.z),pr=R.getPixelRatio();W.cut.value.set(p.x*pr,(VH-p.y)*pr,Math.min(VW,VH)*(VW<VH?.52:.46)*pr,cd-2.8);if(me.cine)cineCam(dt)}
  else title.frame(dt);
  LIFE.tick(dt);Cars.tick(dt);FX.render();overlay(dt);ui.tick(dt)}
let lastT=0;function loop(t){requestAnimationFrame(loop);if(window.HOLD)return;const dt=Math.min(.05,(t-lastT)/1000||.016);lastT=t;frame(dt)}
