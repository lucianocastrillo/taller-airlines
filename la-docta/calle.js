// La calle compartida: los que andan cerca pelean contra los mismos enemigos. Todos arman la ciudad con los mismos enemigos en el mismo lugar (sid)
// y a cada uno lo maneja una sola persona; los demás lo siguen y le mandan cuánto le pegaron. Si el que lo maneja se va, lo toma otro como estaba.
// Va en la presencia que ya existe: sm son los que manejo, sd lo que les pegué a los de otros, ba los golpes del jefe sorpresa, jk el último que cayó.
// La vida y los golpes viajan en partes de la vida total, así cada uno pega según su propio nivel.
Object.assign(MOBS,{sorpresa:{n:'El Mastodonte',boss:1,hp:7,dm:1.25,sp:2.5,r:3.6,rad:1.5,huge:1,tall:10,lv:1,say:['¡ESTA CUADRA ES MÍA!','¡VENGAN DE A VARIOS!','¡ME DESPERTARON, CULIADOS!']}});
MK.push('sorpresa');
const JEFE={every:1200,dur:720,at:[[-80,16],[80,48],[-48,112],[112,-16],[16,-48],[-112,80],[48,112],[-16,80]]};
const Calle={rec:new Map(),sid:new Map(),ba:[],bn:0,boss:null,
  // Siempre la misma ciudad para todos: el azar del reparto sale de un número fijo
  // y de cada manzana, no de lo que salió antes: cambiar una esquina no corre a las demás. El número (sid) es manzana por 24 más el orden.
  cell(n,f){Math.random=Evento.rnd(20261223+n*7919);const k=mobs.length;f();for(let i=k;i<mobs.length;i++)mobs[i].sid=n*24+i-k+1},
  spawn(f){const r=Math.random;try{f()}finally{Math.random=r}for(const m of mobs)this.sid.set(m.sid,m)},
  // Si me llega que es otro tipo de enemigo, cambia: el que vale es el del que lo maneja
  kind(m,r){const k=MK[r[7]];if(!k||!MOBS[k]||m.jb||k==m.k&&r[8]==m.s&&r[9]==m.lv)return;const n=mkMob(k,r[9],m.hx,m.hz);Object.assign(m,{k,M:n.M,lv:n.lv,mhp:n.mhp,dm:n.dm,sh:n.sh,r:n.r,s:r[8],hr:null});if(m.a){m.a.dispose();m.a=new Actor(lookOf(m),keyOf(m));scene.add(m.a.root);m.a.face=m.a.root.rotation.y=m.f}},
  peers(){return Net.list().filter(a=>!a.s.i&&a.a&&a.s.h>0)},
  // Lo que mandan los demás, una vez por cuadro. hot: hay pelea compartida cerca, se manda más seguido
  read(){this.rec.clear();this.hot=0;if(T)return;for(const a of Net.list()){if(a.s.i||!a.s.sm||a.s.vs!=VER)continue;for(const r of a.s.sm){const o=this.rec.get(r[0]);if(!o||a.id<o.o)this.rec.set(r[0],{o:a.id,a,r})}}
    for(const a of Net.list())if(a.s.sd&&a.sdS!==a.s.sd){a.sdS=a.s.sd;for(const[o,id,v,st]of a.s.sd){if(o!=Net.id)continue;const m=this.sid.get(id);if(!m||m.st=='dead'||m.gu)continue;const sn=m.sn||(m.sn={}),q=sn[a.id]||[0,0],n=v<q[0]?v:v-q[0],s=st<q[1]?st:st-q[1];sn[a.id]=[v,st];
      if(n>0){const w=n/1e4*m.mhp/(m.M.boss?this.crowd(m):1);m.hp-=Jefe.take(m,Math.min(w,m.mhp*.5));this.other(m,n/1e4*m.mhp);m.agg=1;m.lh=a.id;m.lt=time;(m.pt2=m.pt2||{})[a.id]=time;if(m.a){m.a.hit(blow(w/m.mhp));puff(m.x,1.2,m.z,'#ff9a5a',4,2.6,1.5,.35)}if(m.hp<=0){this.fall(m);continue}}if(s>0)m.stun=Math.max(m.stun,m.M.boss?s*.03:s*.1)}}
    if(this.boss&&!this.boss.done&&!this.rec.has(9000))for(const a of Net.list())if(a.s.jk==this.boss.slot)this.bossGone()},
  // Con más gente el jefe aguanta más
  crowd(m){let n=1;for(const k in m.pt2||{})if(time-m.pt2[k]<14)n++;return 1+.55*(n-1)},
  // Cae uno que manejo yo: si solo le pegaron otros que no son de mi banda, no me da nada
  fall(m){m.shr=1;m.nx=!m.od&&!Object.keys(m.sn||{}).some(id=>Net.party&&Net.av.get(id)?.s.p==Net.party);killMob(m)},
  mine(m){const o=this.rec.get(m.sid);return!o||(m.own&&Net.id<o.o)},
  // Devuelve 1 si ya se ocupó del enemigo este cuadro
  step(m,dt){if(!m.sid)return 0;const o=this.rec.get(m.sid);
    if(o&&!(m.own&&Net.id<o.o)){this.follow(m,o,dt);return 1}
    if(o&&m.own){const h=o.r[4]/1000*m.mhp;if(h>0&&h<m.hp)m.hp=h}
    if(m.gu){m.gu='';m.gd=m.gs=0;m.cd=.8;m.wl=0;m.y=0}m.own=1;
    if(m.jb||m.M.boss)return this.bossStep(m,dt);if(m.bq||m.M.hin)return Quil.step(m,dt);
    if(m.wind&&!m.w0){m.ac=(m.ac||0)+1;m.tp=''}m.w0=!!m.wind;if((m.agg||m.hp<m.mhp)&&this.peers().some(a=>dist(a,m)<30))this.hot=1;
    if(m.wind||m.jump||m.ch||m.stun>0||m.cov)return 0;const t=this.target(m);if(!t){return 0}this.chase(m,t,dt);return 1},
  target(m){const L=this.peers();if(!L.length)return null;const ok=a=>!safeAt(a.x,a.z)&&!a.s.cr,h=m.lh&&time-m.lt<9&&L.find(a=>a.id==m.lh);if(h&&ok(h)&&dist(h,m)<24)return h;if(m.lh&&time-m.lt>=9)m.lh='';if(m.M.pas&&!m.agg)return null;
    const d0=me.dead||me.safe?1e9:dist(m,me);let b=null,bd=Math.min(6.5,d0-1.2);for(const a of L){const d=dist(a,m);if(d<bd&&a.s.lv<m.lv+9&&ok(a)){bd=d;b=a}}return b},
  chase(m,t,dt){const M=m.M,d=dist(m,t),reach=M.r+(M.boss?.6:0);m.cd-=dt;m.slow-=dt;m.agg=1;m.f=face(m,t);m.a.stunC=0;m.a.duck=0;let mv=0;if(Math.hypot(m.x-m.hx,m.z-m.hz)>30){m.lh='';m.agg=0}
    if(m.wl>0)m.wl-=dt;else if(d<=reach&&(!M.shoot||lineFree(m,t))){if(m.cd<=0){m.cd=rnd(1.3,1.8);m.wl=M.shoot?TELL.tiro:TELL.golpe;m.ac=(m.ac||0)+1;m.tp=t.id;m.a.as=1/m.wl;m.a.atk=1;if(M.shoot){const p={x:t.x,z:t.z};setTimeout(()=>m.st!='dead'&&m.a&&shoot(m,p,'#ffb52e',()=>{},15),m.wl*1000)}else ring(m.x,m.z,M.r+1,'#ff3a2a',m.wl,1)}else mv=Pelea.rodear(m,t,dt,reach)}
    else{let g=t;if(!lineFree(m,t)){if((m.pt=(m.pt||0)-dt)<=0){m.pt=.8;m.pa=findPath(m,t,3000)}while(m.pa?.length>1&&dist(m,m.pa[0])<.5)m.pa.shift();if(m.pa?.[0])g=m.pa[0]}const e=dist(g,m)||1,s=M.sp*(m.slow>0?.45:1),x=m.x,z=m.z;let vx=(g.x-m.x)/e,vz=(g.z-m.z)/e;for(const q of live){if(q==m||!q.a)continue;const a=m.x-q.x,b=m.z-q.z,w=a*a+b*b;if(w<1.7&&w>.001){vx+=a/w*.5;vz+=b/w*.5}}const l=Math.hypot(vx,vz)||1;m.x+=vx/l*s*dt;m.z+=vz/l*s*dt;collide(m,m.r);if(safeAt(m.x,m.z)){m.x=x;m.z=z}mv=s/3.2}
    this.pose(m,dt,mv)},
  pose(m,dt,mv){m.a.face=m.f;m.a.root.position.set(m.x,m.y||0,m.z);m.a.anim(dt,mv)},
  // Uno que maneja otro: va a donde dice, muestra sus golpes y me pega si me eligió
  follow(m,o,dt){const[,x,z,f,hp,ac,tp]=o.r;m.sgF=o.r[10]|0;m.stun-=dt;m.slow-=dt;m.cd-=dt;m.a.stunC=m.stun>0;
    if(m.gu!=o.o){m.gu=o.o;m.gd=m.gs=m.gr=0;m.hr=null;m.own=0;m.wind=m.jump=m.ch=m.cov=null;m.y=0;m.acS=ac;if(hp>0&&Math.hypot(x/10-m.x,z/10-m.z)>6){m.x=x/10;m.z=z/10}}
    this.kind(m,o.r);if(hp<=0){const a=o.a;m.shr=1;m.nx=!(m.gd>0)&&!(Net.party&&a.s.p==Net.party);killMob(m);return}
    if(m.lr!==o.r){const e=time-(m.lrt||0);if(m.lr&&e>.05&&e<1&&m.lr[1]!==undefined){m.vx=clamp((x-m.lr[1])/10/e,-9,9);m.vz=clamp((z-m.lr[2])/10/e,-9,9)}else m.vx=m.vz=0;m.lr=o.r;m.lrt=time}if(m.agg||m.hp<m.mhp)this.hot=1;const el=Math.min(.35,time-m.lrt),X=x/10+(m.vx||0)*el,Z=z/10+(m.vz||0)*el,l=Math.hypot(X-m.x,Z-m.z),k=l>7?1:Math.min(1,dt*10);m.x+=(X-m.x)*k;m.z+=(Z-m.z)*k;m.f=f/10;{const h=hp/1000*m.mhp;if(m.hr!=null&&h<m.hr-1){const mine=(m.gd||0)-(m.gr||0),w=(m.hr-h)*(m.jb?1:1)-mine;if(w>m.mhp*.004)this.other(m,w);m.gr=Math.max(m.gr||0,Math.min(m.gd||0,(m.gr||0)+(m.hr-h)))}m.hr=h}m.hp=Math.max(1,hp/1000*m.mhp-Math.max(0,(m.gd||0)-(m.gr||0))*(m.jb?.5:1));m.agg=tp?1:m.agg&&m.hp<m.mhp?1:0;
    if(ac!=m.acS){m.acS=ac;const M=m.M,w=M.shoot?TELL.tiro:TELL.golpe;m.a.as=1/w;m.a.atk=1;if(!M.shoot)ring(m.x,m.z,M.r+1,'#ff3a2a',w,1);if(tp==Net.id&&!m.jb){const p={x:me.x,z:me.z};if(M.shoot)ring(p.x,p.z,1.2,'#ff3a2a',w+dist(m,p)/15,1);setTimeout(()=>{if(m.st=='dead'||me.dead||T)return;if(M.shoot)shoot(m,p,'#ffb52e',q=>{if(Math.hypot(q.x-me.x,q.z-me.z)<1.2)hurtMe(m.dm*.8,m)},15);else if(dist(m,me)<M.r+1){hurtMe(m.dm,m);if(M.slow)me.slow=1.5}},w*1000)}}
    this.pose(m,dt,l>.12?m.M.sp/3.2:0)},
  // El golpe de un amigo: la estela de su arma, o el tiro si pega de lejos
  peerHit(a,s,was){if(was==null||!a.a||T&&!s.i)return;const C=CLASSES[s.c],col=SKC[s.c]||'#ffd23f',n=Math.min(3,Math.max(1,s.at-was));for(let i=0;i<n;i++)setTimeout(()=>{if(mode!='play'||!a.a)return;a.a.atk=1;const F=a.a.face;
      if(C.range>3){let t=null,bd=C.range+5;for(const m of mobs){if(!m.a||m.st=='dead')continue;const d=dist(m,a);if(d<bd&&Math.cos(face(a,m)-F)>.6){bd=d;t=m}}const g=t?{x:t.x,z:t.z}:{x:a.x+Math.sin(F)*7,z:a.z+Math.cos(F)*7};PUM.glint(a.x+Math.sin(F)*.9,1.4,a.z+Math.cos(F)*.9,1.3,col,.18);shoot(a,g,col,q=>{if(t)PUM.burst(q.x,1.3,q.z,1.3,col,.16)})}
      else PUM.arc({get x(){return a.x},get z(){return a.z},a:a.a},s.k==2?2.7:2.15,col,s.k==1?-1:1,s.k==2,1.25,s.k==2?.12:.35,s.k==2?.3:.2)},i*170)},
  // La habilidad de un amigo: su dibujo en el piso, el estallido y las chispas de su color (la definitiva ya tiene lo suyo)
  peerSkill(a,s){const k=s.kc;if(!k){a.kcS??=0;return}if(a.kcS===undefined){a.kcS=k[0];return}if(a.kcS==k[0])return;a.kcS=k[0];const sk=CLASSES[s.c].sk[k[1]];if(!sk||sk.k=='ult'||Math.hypot(k[2]-me.x,k[3]-me.z)>45)return;const[,i,x,z,r,f]=k,c=SKC[s.c],b=['buff','heal'].includes(sk.k);a.a.atk=1;SKX.decal(i,x,z,Math.max(1.6,r),f,s.c);ring(x,z,Math.max(1.8,r),c,.5);
    if(b){for(let j=0;j<(OPT.q?7:3);j++)PUM.glint(x+rnd(-.9,.9),rnd(.5,1.9),z+rnd(-.9,.9),rnd(.9,1.6),j%2?c:'#fff3dc',rnd(.4,.8),2.6);return}
    PUM.burst(x,.9,z,Math.min(4.5,r*1.2+1),c,.22);PUM.sparks(x,.7,z,[c,'#fff3dc'],18,7+r*2,0,0,5);puff(x,.3,z,['#6b5a4e','#9a8a7a',c],OPT.q?16:6,4.2,3.2,.7);if(sk.k=='aoe')PUM.arc({x:a.x,z:a.z,a:a.a},r*1.05,c,1,1,1,.05,.34)},
  // El daño que hizo otro, en celeste para distinguirlo del mío
  other(m,w){if(!(w>=1)||!m.a)return;num(m.x+rnd(-.4,.4),2.1+(m.M.boss?1.4:0),m.z,Math.round(w),'#8fd8ff',w>m.mhp*.15);PUM.burst(m.x,1.3*(m.a.look.scale||1),m.z,m.jb?2.2:1.4,'#8fd8ff',.16);PUM.sparks(m.x,1.3,m.z,['#8fd8ff','#fff'],6,8);PUM.pop(m.a,.12)},
  // Lo que digo yo: los que manejo cerca de alguien, y lo que les pegué a los de otros
  sm(){if(T||mode!='play')return null;const L=Net.list().filter(a=>!a.s.i&&dist(a.s,me)<75);if(!L.length)return null;const o=[];for(const m of mobs){if(!m.sid||m.gu||!m.own||!m.a&&m.st!='dead')continue;if(m.st=='dead'&&!(m.rt>0))continue;const d=Math.min(...L.map(a=>dist(a.s,m)));if(d<44)o.push([d-(m.agg?20:0)-(m.jb?99:0),m])}
    o.sort((a,b)=>a[0]-b[0]);return o.slice(0,16).map(([,m])=>{const r=[m.sid,Math.round(m.x*10),Math.round(m.z*10),Math.round(m.f*10),m.st=='dead'?0:Math.max(1,Math.ceil(m.hp/m.mhp*1000)),(m.ac||0)%1e6];r.push(m.tp&&m.wl>0||m.lh?m.tp||m.lh:'',MK.indexOf(m.k),m.s,m.lv);if(m.M.boss)r.push(Jefe.pct(m));return r})},
  sd(){if(T||mode!='play')return null;const o=[];for(const m of mobs)if(m.gu&&m.gd>0&&m.st!='dead')o.push([m.gu,m.sid,Math.round(m.gd/m.mhp*1e4),Math.round((m.gs||0)*10)]);return o.length?o.slice(-8):null},
  // Cada veinte minutos aparece un jefe en la ciudad, para todos en el mismo lugar. Tiene el nivel de cada uno.
  bossTick(dt){const s=Date.now()/1000,slot=Math.floor(s/JEFE.every),t=s-slot*JEFE.every;let b=this.boss;
    if(b&&(b.slot!=slot||t>JEFE.dur)){if(!b.done){log('El Mastodonte se cansó de esperar y se fue.');}this.bossOff();b=null}
    if(!b&&t<JEFE.dur&&this.last!=slot&&!T){this.last=slot;if(P.jk==slot)return;const[x,z]=JEFE.at[slot%JEFE.at.length],m=mkMob('sorpresa',Math.max(3,P.lvl),x,z);m.sid=9000;m.jb=1;m.hp=m.mhp=Math.round(m.mhp*1.15);m.own=0;m.q=2;this.sid.set(9000,m);mobs.push(m);this.boss={slot,m,done:0};ui.banner('¡Jefe suelto en la ciudad!',`El Mastodonte anda por ${ZONES[zoneAt(m.x,m.z)].n}. Está en el mapa`);log('Apareció El Mastodonte. Juntá a la banda: es para varios.','q');AU.fx('siren')}
    if(b?.done&&b.m.st=='dead'&&!b.m.a)this.bossOff()},
  bossGone(){const b=this.boss;if(!b||b.done)return;if(b.m.gd>0||b.m.od){b.m.shr=1;b.m.nx=0;b.m.a||=new Actor(lookOf(b.m),keyOf(b.m));return killMob(b.m)}b.done=1;if(b.m.st!='dead'){log('Otra banda bajó al Mastodonte.');this.bossOff()}},
  bossOff(){const b=this.boss;if(!b)return;const i=mobs.indexOf(b.m);if(i>=0)mobs.splice(i,1);b.m.a?.dispose();b.m.a=null;if(me.tgt==b.m)me.tgt=null;this.sid.delete(9000);this.boss=null;this.ba=[]},
  aoe(x,z,r,t){this.ba.push([++this.bn,Math.round(x*10),Math.round(z*10),Math.round(r*10),Math.round(t*100)]);if(this.ba.length>14)this.ba.shift();this.fall1(x,z,r,t)},
  // Una zona marcada: avisa en el piso y al rato pega al que quedó adentro
  fall1(x,z,r,t){if(Math.hypot(x-me.x,z-me.z)>55)return;ring(x,z,r,'#ff3a2a',t,1);setTimeout(()=>{if(mode!='play'||T)return;ring(x,z,r,'#ffb52e',.35);puff(x,.4,z,['#ff4a3a','#ffb52e','#6b5a4e'],[6,14,22][OPT.q],4.5,3.4,.7);PUM.burst(x,.8,z,Math.min(4,r*1.2),'#ff7a3c',.2);const m=Jefe.near(x,z);if(OPT.shake)me.shake=Math.min(.35,me.shake+.12*Math.max(0,1-Math.hypot(x-me.x,z-me.z)/20));if(m&&m.st!='dead'&&Math.hypot(x-me.x,z-me.z)<r)hurtMe(m.dm*1.5,m)},t*1000)},
  bossStep(m,dt){Jefe.step(m,dt);m.cd-=dt;m.stun-=dt;m.slow-=dt;m.a.stunC=m.stun>0;const P0=[...(me.dead||me.safe?[]:[{x:me.x,z:me.z,id:Net.id}]),...this.peers().filter(a=>!safeAt(a.x,a.z)).map(a=>({x:a.x,z:a.z,id:a.id}))].filter(p=>dist(p,m)<(m.jb||m.agg?26:10)&&Math.hypot(p.x-m.hx,p.z-m.hz)<34);let mv=0;
    if(m.stun>0||!P0.length){if(!P0.length){const l=Math.hypot(m.hx-m.x,m.hz-m.z);if(l>1){m.f=Math.atan2(m.hx-m.x,m.hz-m.z);m.x+=(m.hx-m.x)/l*m.M.sp*dt;m.z+=(m.hz-m.z)/l*m.M.sp*dt;mv=.8}if(m.agg&&(m.away=(m.away||0)+dt)>25){m.agg=0;m.hp=m.mhp;m.sg=m.sgN=0}}this.pose(m,dt,mv);return 1}
    m.away=0;m.agg=1;const t=P0.reduce((a,p)=>dist(p,m)<dist(a,m)?p:a),d=dist(t,m),ph=m.hp<m.mhp*.34?2:m.hp<m.mhp*.67?1:0;m.f=face(m,t);if(ph>(m.ph||0)){m.ph=ph;say(m,pick(m.M.say),2.5);AU.fx('boom');ring(m.x,m.z,8,'#ffd23f',.7);m.wl=1;m.cd=1}
    if(m.dash){const g=m.dash,e=Math.hypot(g.x-m.x,g.z-m.z);g.t-=dt;const k=Math.min(1,24*dt/(e||1));if(g.t<=.35){m.x+=(g.x-m.x)*k;m.z+=(g.z-m.z)*k;m.y=g.q?0:Math.sin(Math.max(0,g.t)/.35*3.14)*4}if(g.t<=0){m.dash=null;m.y=0;collide(m,.8);if(g.q)m.cd=Math.min(m.cd,.15)}}
    else if(m.wl>0)m.wl-=dt;
    else if(m.cd<=0){m.cd=[1.9,1.5,1.15][ph]/Jefe.rage(m);m.wl=.65;m.ac=(m.ac||0)+1;m.a.as=1.5;m.a.atk=1;const p=pick(P0),k=Math.random();if(d<6&&k<.4)this.aoe(m.x,m.z,5.2,1.1);else if(k<.65){this.aoe(p.x,p.z,3.4,1.2);m.dash={x:p.x,z:p.z,t:1.2};m.wl=1.3}else if(k<.85)for(let i=1;i<5;i++)this.aoe(m.x+Math.sin(m.f)*i*3,m.z+Math.cos(m.f)*i*3,2.1,.7+i*.2);else for(const q of P0){this.aoe(q.x,q.z,2.6,1.1);if(ph)this.aoe(q.x+rnd(-4,4),q.z+rnd(-4,4),2.2,1.4)}if(Math.random()<.25)say(m,pick(m.M.say),2.2)}
    else if(Jefe.dash(m,t,ph,dt)){mv=2}else if(d<=m.M.r*.8){const s=m.M.sp*.75,q=m.sd2||(m.sd2=pick([-1,1]));if(Math.random()<dt*.6)m.sd2*=-1;m.x+=Math.cos(m.f)*q*s*dt;m.z-=Math.sin(m.f)*q*s*dt;collide(m,.8);mv=.8}else if(d>m.M.r*.8){const s=m.M.sp*(m.slow>0?.6:1)*Jefe.sp(m,ph);m.x+=(t.x-m.x)/d*s*dt;m.z+=(t.z-m.z)/d*s*dt;collide(m,.8);mv=s/4}
    this.pose(m,dt,mv);return 1},
  tick(dt){this.bossTick(dt);
    // golpes del jefe que maneja otro
    for(const a of Net.list()){const L=a.s.ba;if(L&&a.baS!==L&&a.s.vs==VER){const f=a.baN===undefined;a.baS=L;for(const[n,x,z,r,t]of L)if(n>(a.baN||0)){a.baN=n;if(!f)this.fall1(x/10,z/10,r/10,Math.max(.35,t/100-.15))}}}}};
{const f=mobLook;mobLook=k=>k=='sorpresa'?{hood:'#6a2f9a',pants:'#2b2631',shoe:'#e8e2d6',cap:'#c8322f',hat:'back',skin:'#b98a5a',hair:'short',beard:1,grill:'#ffc93c',pend:'medallon',top:'remera',w:'bate',wide:1.35,scale:3}:f(k)}
