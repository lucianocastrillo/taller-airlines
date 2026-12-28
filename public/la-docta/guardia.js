// Guardia: cubrirse, desviar justo, romper guardias y rematar. Los enemigos hacen lo mismo: se cubren, esquivan, amagan, pegan de a dos y cargan golpes que no se pueden bloquear.
// Shift quieto y con alguien cerca te cubre mientras lo tengas apretado; caminando sigue siendo rodar, y un toque corto quieto es el paso atrás de siempre.
// Vos sos el que decide tu daño y el dueño de cada enemigo decide si se cubre, así no hace falta mandar casi nada (cq: cubierto).
const Gua={on:0,t0:-9,es:100,kc:0,an:0,rg:0,st:0,nt:0,
  JUS:.26,
  // ---- Cómo pelea cada uno: b se cubre, e esquiva, h golpe cargado, f amague, d doble. Sube con el nivel y cambia según el que te toque ----
  tec(m){if(m.tec)return m.tec;const t=clamp((m.lv-3)/30,0,1);if(m.lv<3)return m.tec={b:0,e:0,h:.05,f:0,d:0};const q=(m.s|0)%4,T0={b:.1+.22*t,e:.05+.13*t,h:.1+.13*t,f:.04+.12*t,d:.06+.15*t};if(q==0){T0.h*=1.9;T0.b*=.2;T0.e*=.3}if(q==1){T0.b*=1.7;T0.e*=.4}if(q==2){T0.e*=1.9;T0.d*=1.6;T0.b*=.4}return m.tec=T0},
  elig:m=>m.a&&!m.rn&&!m.M.boss&&!m.M.obj&&!m.M.shoot&&!m.a.look.dog&&!['zombi','zombon','fisura','fisuron','maniqui','rata'].includes(m.k)&&m.st!='dead'&&!(m.kd>0),
  mio:m=>!m.gu&&!(m.rd&&!T?.host),
  front:m=>Math.cos(face(m,me)-m.f)>.15,
  // Pelean por turnos: dos o tres a la vez y el resto te rodea
  turno(m){if(m.gb>0)return 0;if(m.M.boss||m.M.shoot||m.qk){m.atT=time+.8;return 1}let n=0,c=0;for(const q of mobs)if(q!=m&&q.a&&q.st!='dead'&&q.agg&&dist(q,me)<9){c++;if(q.wind&&!q.wind.at||(q.atT||0)>time)n++}if(n>=2+(P.lvl>=30?1:0)+(c>8?1:0)){m.cd=rnd(.45,1);return 0}m.atT=time+.8;return 1},
  // Qué golpe tira. dc: cuánto espera para el siguiente
  golpe(m){const t=this.tec(m),r=Math.random();m.hvy=0;if(m.qk){m.qk=0;return{t:.34}}
    if(r<t.h){m.hvy=1;m.a.fz=pick(['hachazo','salto']);PUM.glint(m.x,2.3*(m.a.look.scale||1),m.z,3.4,'#ff8a1a',.5);AU.fx('light');if(Math.random()<.3)say(m,pick(['¡Tomá!','¡Esta te duele!','¡Agarrate!','¡Vas a ver!']),1.2);return{t:.95,hv:1}}
    if(r<t.h+t.f)return{t:.9,ft:1};if(r<t.h+t.f+t.d){m.qk=1;return{t:TELL.golpe,dc:TELL.golpe+.14}}return{t:TELL.golpe}},
  // ---- Lo que hacen ellos ----
  bloqueo(m,k){m.agg=1;m.a.blk=.24;const dx=(m.x-me.x),dz=(m.z-me.z),l=Math.hypot(dx,dz)||1,x=m.x-dx/l*.55,z=m.z-dz/l*.55,y=1.6*(m.a.look.scale||1);HS=Math.max(HS,.05);PUM.burst(x,y,z,1.5,'#cfe0ff',.14);PUM.sparks(x,y,z,['#ffffff','#ffe9a8','#cfe0ff'],10,9,-dx/l,-dz/l,3);num(m.x,2.6,m.z,'Bloqueo','#b8c8d8');AU.fx('light');AU.fx('ting');m.kx=(m.kx||0)+dx/l*3.4;m.kz=(m.kz||0)+dz/l*3.4;if(OPT.shake)me.shake=Math.max(me.shake,.07);if(k>.3&&Math.random()<.4){m.gb=0;m.qk=1;m.cd=.05}},
  rota(m){m.gb=0;m.gcd=rnd(4,6);m.stun=Math.max(m.stun,1.13);m.qb=time+1.9;m.wind=null;m.hvy=0;m.a.blk=.5;num(m.x,3,m.z,'¡Guardia rota!','#ffd23f',1);PUM.burst(m.x,1.5,m.z,2.8,'#ffd23f',.24);PUM.sparks(m.x,1.5,m.z,['#ffd23f','#fff','#cfe0ff'],20,11);AU.fx('heavy');AU.fx('ting');HS=Math.max(HS,.09);if(OPT.shake)me.shake=Math.max(me.shake,.16)},
  esquiva(m){const d=pick([-1,1]),dx=m.x-me.x,dz=m.z-me.z,l=Math.hypot(dx,dz)||1;m.agg=1;m.ecd=time+rnd(2.6,4.6);m.a.esq=.38;m.a.esd=d;m.kx=dx/l*4.5-dz/l*d*9;m.kz=dz/l*4.5+dx/l*d*9;puff(m.x,.3,m.z,'#c9b8a0',6,1.6,.8,.35);num(m.x,2.6,m.z,'Esquivó','#b8c8d8');AU.fx('swing');if(Math.random()<.22)say(m,pick(['¡Uh, casi!','Ni cerca','Más rápido, abuelo','¿Eso es todo?','Por acá, gil']),1.4);if(Math.random()<.4){m.qk=1;m.cd=.35}},
  // ---- Lo que hacés vos ----
  cerca(){if(duelFoe())return 1;for(const m of mobs)if(m.a&&m.st!='dead'&&!m.M.obj&&(m.agg||m.rd||me.tgt==m)&&dist(m,me)<(m.M.shoot?16:12))return 1;return 0},
  puede(){return mode=='play'&&!ui.cur&&!me.dead&&!me.drive&&!me.ride&&!me.cine&&!me.dash&&!me.roll&&!me.job&&!me.a.seated&&!me.seat&&(!me.safe||Net.duel)&&!Juego.G&&!Ruedas.on&&!(this.rt>time)},
  cubrir(){if(this.on||!this.puede()||this.es<8)return 0;this.on=1;this.t0=time;this.par=0;me.path=[];me.goal=null;AU.fx('swing');return 1},
  soltar(tap){if(!this.on)return;const h=time-this.t0;this.on=0;if(tap&&h<.17&&!this.par&&!me.dv)roll()},
  pata(){if(this.kc>time||this.es<18||me.acd>.15)return;this.kc=time+.85;this.es-=18;this.rg=time+.8;const t=(duelFoe()&&dist(duelFoe(),me)<3?duelFoe():null)||closest(2.9);if(t)me.a.face=face(me,t);me.atN=(me.atN||0)+1;this.an=me.atN;me.acd=.5;me.a.fz='patada';me.a.as=3.4;me.a.ck=2;me.a.atk=1;AU.fx('swing');setTimeout(()=>{if(mode!='play'||me.dead||!t||t.st=='dead'||dist(t,me)>3.4+(t.r||0))return;hitMob(t,.6,{pata:1,push:1.7,stun:.3});ring(t.x,t.z,1.3,'#ffd9b0',.25)},150)},
  desvio(m){this.par=1;this.t0=Math.max(this.t0,time-.08);this.es=Math.min(100,this.es+22);const x=(me.x+m.x)/2,z=(me.z+m.z)/2;HS=Math.max(HS,.11);SKX.slow=Math.max(SKX.slow||0,.34);num(me.x,3,me.z,'¡Desvío!','#7fd8ff',1);PUM.glint(x,1.7,z,4.6,'#dff4ff',.32);PUM.burst(x,1.6,z,2.6,'#7fd8ff',.2);PUM.sparks(x,1.6,z,['#fff','#7fd8ff','#ffe9a8'],24,12);ring(me.x,me.z,2.2,'#7fd8ff',.3);AU.fx('ting');AU.fx('crit');me.a.blk=.2;me.buff({n:'Contra',dmg:.35,crit:.35,t:2.6});P.mp=Math.min(D.mmp,P.mp+D.mmp*.05);Rank.add('desv');this.ev?.('desvio');
    if(m.rn||!m.a||!m.M)return;if(m.M.shoot||dist(m,me)>5){m.wl=0;shoot(me,m,'#7fd8ff',()=>m.st!='dead'&&hitMob(m,1.5,{area:1}),24);return}m.wind=null;m.wl=0;m.hvy=0;m.qk=0;m.ch=null;m.stun=Math.max(m.stun,m.M.boss?.6:1.13);if(m.gu)m.gs=(m.gs||0)+1.3;m.qb=time+2;m.a.hit('heavy');m.agg=1},
  romper(m){this.on=0;this.es=0;this.rt=time+1.1;this.rg=time+1.2;num(me.x,3,me.z,'¡Te rompieron la guardia!','#ff8a5a',1);PUM.burst(me.x,1.5,me.z,2.8,'#ff8a5a',.24);PUM.sparks(me.x,1.5,me.z,['#ff8a5a','#fff'],18,10);AU.fx('boom');me.a.blk=.5;me.slow=Math.max(me.slow||0,1);if(OPT.shake)me.shake=.3},
  aguanta(m,c){this.es-=c;this.rg=time+.9;me.a.blk=.24;const f=m?face(me,m):me.a.face,x=me.x+Math.sin(f)*.55,z=me.z+Math.cos(f)*.55;PUM.burst(x,1.6,z,1.7,'#ffd9b0',.15);PUM.sparks(x,1.6,z,['#fff','#ffd9b0'],9,8,Math.sin(f),Math.cos(f),3);AU.fx('light');HS=Math.max(HS,.045);num(me.x,2.8,me.z,'Cubierto','#cfe0ff');const X=me.x,Z=me.z;me.x-=Math.sin(f)*.22;me.z-=Math.cos(f)*.22;collide(me);if(blocked(me.x,me.z)){me.x=X;me.z=Z}},
  // ---- Cuadro a cuadro ----
  tick(dt){if(mode!='play'){this.on=0;return}
    if(this.on){if(!this.puede())this.on=0;else{me.slow=Math.max(me.slow||0,.09);this.es-=2.5*dt;let f=null,b=99;for(const m of mobs)if(m.a&&m.st!='dead'&&(m.agg||m.rd)){const d=dist(m,me)-(m.wind||m.a.atk>0?4:0);if(d<b&&dist(m,me)<14){b=d;f=m}}f=duelFoe()||f;if(f&&!(me.a.atk>0))me.a.face=face(me,f);if(Primera.on&&f)me.a.face=OPT.yaw+Math.PI;if(this.es<=0)this.romper()}}
    else if(this.rg<time)this.es=Math.min(100,this.es+26*dt);
    me.a.cub=this.on&&!(me.a.atk>0)?1:0;for(const a of Net.list())if(a.a)a.a.cub=a.s.cq?1:0;
    const sw=me.atN!==this.an&&me.a.atk>0;this.an=me.atN;let v=0;
    for(const m of mobs){if(!m.a||m.st=='dead'){m.gb=0;continue}m.gb=Math.max(0,(m.gb||0)-dt);m.gcd=(m.gcd||0)-dt;if(m.stun>0||m.wind||m.ch||m.jump)m.gb=0;m.a.cub=m.gb>0?1:0;
      if(m.wind?.ft&&m.wind.t<.5){m.wind.ft=0;m.a.atk=1;m.a.as=2;AU.fx('swing')}if(m.wind&&!m.wind.at&&dist(m,me)<4)v=1;
      if(sw&&this.mio(m)&&m.agg&&m.gcd<=0&&!m.gb&&!(m.stun>0)&&!m.wind&&this.elig(m)&&dist(m,me)<D.range+(D.range>3?1:1.6)&&this.front(m)){const t=this.tec(m);if(Math.random()<t.b){m.gb=rnd(.8,1.5);m.gcd=rnd(2.8,4.6);m.gm=m.gp=1+m.lv*.012}else m.gcd=.35}}
    if(v&&!P.hg&&P.lvl>1&&!me.safe){P.hg=1;log(isTouch?'Dejá apretado el botón de rodar, quieto, para cubrirte. Justo antes del golpe, lo desviás.':'Quieto y con Shift apretado te cubrís. Si lo apretás justo antes del golpe, lo desviás y rematás.','q')}},
  // Poses: guardia cerrada, retroceso al bloquear y esquive. Van después de las de pelea
  pose(A,dt){if(!A.armL||A.look.dog||A.look.obj)return;const sc=A.look.scale||1;A.cb0=(A.cb0||0)+((A.cub&&!(A.atk>0)&&!A.roll&&A.pose=='idle'&&!A.stunC?1:0)-(A.cb0||0))*Math.min(1,dt*17);const e=A.cb0,L=(o,x,y,z,k=e)=>{o.x+=(x-o.x)*k;o.y+=(y-o.y)*k;o.z+=(z-o.z)*k};A.blk=Math.max(0,(A.blk||0)-dt);A.esq=Math.max(0,(A.esq||0)-dt);
    if(e>.02){const w=Math.sin((A.t||0)*6)*.03;L(A.armR.rotation,-1.25+w,-.62,.12);L(A.armL.rotation,-1.42-w,.5,-.1);L(A.torso.rotation,.26,.3,0);A.elb0=(A.elb0||[-.5,-.6]).map((v,i)=>v+([-2.05,-1.95][i]-v)*e);A.body.position.y-=.12*e*sc;A.legL.rotation.x+=(-.5-A.legL.rotation.x)*e*.7;A.legR.rotation.x+=(.42-A.legR.rotation.x)*e*.7}
    if(A.blk>0){const k=Math.min(1,A.blk/.2);A.body.position.z-=.2*k*sc;A.torso.rotation.x-=.24*k;A.torso.rotation.y+=.18*k}
    if(A.esq>0){const k=Math.sin((1-A.esq/.38)*3.14);A.body.rotation.z+=(A.esd||1)*.5*k;A.torso.rotation.x-=.3*k;A.body.position.y+=.22*k*sc;A.legL.rotation.x-=.5*k;A.legR.rotation.x+=.4*k}},
  hud(){const bar=(x,y,w,k,c)=>{ox.fillStyle='rgba(16,10,20,.8)';ox.fillRect(x-w/2-1,y-1,w+2,6);ox.fillStyle=c;ox.fillRect(x-w/2,y,w*clamp(k,0,1),4)};
    for(const m of mobs){if(!m.a||m.st=='dead'||dist(m,me)>18)continue;const h=2.95*(m.a.look.scale||1);if(m.gb>0||m.qb>time||m.wind?.hv){const p=proj(m.x,h,m.z);if(!p.on)continue;if(m.wind?.hv)txt('¡Cargado!',p.x,p.y-8,'#ff9a3a',`800 17px ${F}`,4);else if(m.qb>time)txt('¡Rematalo!',p.x,p.y-8,'#ffd23f',`800 17px ${F}`,4);else bar(p.x,p.y+7,40,m.gp/(m.gm||1),'#cfe0ff')}}
    if(this.on||this.es<99){const fp=Primera.on,p=fp?{x:VW/2,y:VH*.72,on:1}:proj(me.x,-.1,me.z);if(p.on)bar(p.x,p.y+8,fp?120:64,this.es/100,this.es<30?'#ff6a4a':'#5ad0ff')}}};
{const h=hitMob;hitMob=function(m,mult,o={}){
  if(!m.rn&&m.st!='dead'&&m.a&&Gua.mio(m)&&m.M){const el=Gua.elig(m),t=el?Gua.tec(m):null;
    if(o.pata){if(m.sh>0)m.sh=Math.max(1,m.sh-3);if(m.gb>0)Gua.rota(m)}
    else if(el&&m.gb>0&&!(m.stun>0)&&Gua.front(m)){m.gp-=o.fin?.95:mult>=1.5?.8:o.area?.5:.34;if(m.gp>0)return Gua.bloqueo(m,m.gp);Gua.rota(m);mult*=1.15}
    else if(el&&!o.area&&!m.wind&&!(m.stun>0)&&!(m.qb>time)&&(m.ecd||0)<time&&Gua.front(m)&&Math.random()<t.e)return Gua.esquiva(m)}
  if(!m.rn&&m.qb>time&&!o.area&&!o.pata&&m.st!='dead'){m.qb=0;mult*=2.1;o={...o,fin:1,crit:.7,push:1.2};SKX.slow=Math.max(SKX.slow||0,.24);num(m.x,3.2,m.z,'¡Remate!','#ff5a8a',1);PUM.glint(m.x,1.6,m.z,4.4,'#ffd23f',.3);AU.fx('crit');Gua.ev?.('remate')}
  if(m.wind&&!m.M?.boss&&(o.fin||mult>=1.5||o.pata)&&m.st!='dead'){m.wind=null;m.hvy=0;m.qk=0;o={...o,stun:Math.max(o.stun||0,.6)};num(m.x,3.1,m.z,'¡Lo cortaste!','#8af58a')}
  h(m,mult,o)};
 const u=hurtMe;hurtMe=function(d,m,duel){const hv=m?.hvy;if(hv){d*=1.85;m.hvy=0}
  if(Gua.on&&!me.dead&&!me.cine&&!me.roll&&(!me.safe||duel)&&(!(me.inv>0)||duel)&&!(Net.duel&&!duel)){const fr=!m||Math.cos(face(me,m)-me.a.face)>-.25;
    if(m&&fr&&time-Gua.t0<Gua.JUS)return Gua.desvio(m);
    if(fr){const c=hv?100:clamp(d/D.mhp*150,9,42);if(Gua.es-c<=0){Gua.romper(m);d*=.6}else{Gua.aguanta(m,c);d*=.12}}}
  u(d,m,duel)};
 const b0=basic;basic=function(m){if(Gua.on||Gua.rt>time)return;b0(m)};const c0=cast;cast=function(i){if(Gua.on)Gua.on=0;c0(i)};const p0=press;press=function(x,y,f){if(Gua.on)return f?Gua.pata():undefined;p0(x,y,f)};
 const ph=Primera.hit;Primera.hit=function(f){if(Gua.on)return f?Gua.pata():undefined;ph.call(this,f)};
 const pp=Pelea.post;Pelea.post=function(A,dt,mv){pp.call(this,A,dt,mv);Gua.pose(A,dt)};const pt=Pelea.tick;Pelea.tick=function(){pt.call(this);Gua.tick(Math.min(.05,time-(Gua.lt??time)));Gua.lt=time};
 const jh=Jefe.hud;Jefe.hud=function(){jh.call(this);Gua.hud()}}
// Teclas y toque. Se mira antes que el resto: si no corresponde cubrirse, sigue de largo y rueda como siempre
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'||e.ctrlKey||e.metaKey)return;if(e.key=='Shift'&&mode=='play'&&!ui.cur){if(Gua.on){e.stopImmediatePropagation();return}if(e.repeat)return;const mv=['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>keys[k]);if(!mv&&!me.dv&&Gua.cerca()&&Gua.cubrir())e.stopImmediatePropagation()}else if(e.key==' '&&Gua.on){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)Gua.pata()}},true);
addEventListener('keyup',e=>{if(e.key=='Shift')Gua.soltar(1)},true);addEventListener('blur',()=>Gua.soltar(0));
{let id=null,no=0;addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-roll]')&&mode=='play'&&!me.dv&&Gua.cerca()&&Gua.cubrir()){id=e.pointerId;no=1;e.preventDefault();e.stopImmediatePropagation()}else if(Primera.on&&e.button==2&&e.target==GL&&Gua.cubrir()){id=e.pointerId;e.preventDefault();e.stopImmediatePropagation()}},true);
 for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerId===id){id=null;Gua.soltar(no);}},true);addEventListener('click',e=>{if(no&&e.target.closest?.('[data-roll]')){no=0;e.stopImmediatePropagation();e.preventDefault()}},true)}
