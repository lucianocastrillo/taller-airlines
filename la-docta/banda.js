// Banda propia (orden B): nombre, dos colores y un tag dibujado a mano que va a las paredes, a la espalda de la campera y a las banderas.
// Reclutás gente de la calle que te sigue y pelea, armás la base en el aguantadero sala por sala, y las bandas de la ciudad atacan tus
// esquinas con un horario que sale del reloj: todos ven lo mismo sin servidor. Los amigos con la misma banda la comparten por presencia (bw).
const BTR=[['Pesado','Pega 40% más fuerte'],['Rápido','Esquiva uno de cada tres golpes'],['Guardián','Cuidando una esquina vale el doble'],['Fiel','Pierde la lealtad a la mitad de velocidad'],['Curandero','Te cura un poco cuando pelean juntos']];
const BNM=['El Chino Bustos','La Negra Funes','Tincho Olmedo','El Pelado Rivarola','La Turca Saad','Nacho Bazán','El Mudo Ferreyra','La Rusa Olmos','Chuchi Paz','El Tano Gigena','La Yani Correa','Cachi Oviedo','El Facu Arce','La Mery Luna','Pipo Reynoso','El Gringo Barrera','La Colorada Vivas','Monito Heredia'];
const BSA=[['Gimnasio','Bolsa, pesas y un espejo rajado. Los pibes suben de nivel el doble de rápido.',2500],['Taller','Banco, morsa y fierros. Los pibes pegan 25% más fuerte.',3000],['Barra','Invitás un fernet a todos: lealtad arriba y vida llena, cada veinte minutos.',2000],['Radio','Escuchás la frecuencia de las bandas: te avisan de los ataques con diez minutos, no con tres.',3500],['Depósito','Las esquinas juntan recaudación hasta dieciséis horas, no ocho.',4000],['Pared de fotos','El tablero de la guerra: cuánto tiene cada banda en cada barrio y qué ataques vienen.',1500]];
const BPE={'Los del Riel':['madrugadores','caen temprano, con el primer tren',h=>h>=5&&h<11],'La Treinta':['siesteros','atacan después de comer, cuando el barrio duerme',h=>h>=13&&h<18],'Los Fantasmas':['nocheros','salen de noche y nadie los ve venir',h=>h>=21||h<4],'Las Víboras':['traicioneras','pueden caer a cualquier hora',()=>1],'La Loma':['pesados','vienen pocas veces, pero de a muchos',h=>h%4==0]};
const BROL=['Jefe','Segundo','Pintor','Chofer','Soldado'],BRR={s:'Te sigue',g:'Cuida una esquina',c:'Descansa en la base'};
const Banda={F:{},pb:{},ms:0,res:0,st:[],col:4,br:1,t1:0,
  day(){return Math.floor((Date.now()-108e5)/864e5)},
  sa(i){return((P?.bd?.sa|0)|this.ms)>>i&1},
  size(){return 1+(P.bd?.m.length|0)+(P.rec?.length|0)},
  // ---- Fundar ----
  found(n,c1,c2,tg){n=String(n||'').replace(/[<>&"]/g,'').trim().slice(0,16);if(!n)return log('Ponele nombre a la banda.');if(P.$<500)return log('Fundar una banda sale '+money(500)+'.');P.$-=500;const old=Barrios.band().n;
    P.bd={n,c:[clamp(c1|0,0,7),clamp(c2|0,0,7)],tg:String(tg||'').slice(0,360),t0:Date.now(),m:[],sa:P.bd?.sa|0,r:0,ls:0,as:0};this.adopt(old);this.st=[];this.ed=0;this.cvs=null;ui.banner('¡Nace '+n+'!','Tu tag va a las paredes, a la campera y a las banderas');AU.fx('lvl');save();ui.dirty=1},
  adopt(old){const b=P.bd;P.bn={n:b.n,c:b.c[0]};for(const i in Barrios.m)if(Barrios.m[i][0]==old)Barrios.m[i]=[b.n,b.c[0],Barrios.m[i][2]];Barrios.count();Barrios.save()},
  join(a){const w=a.s.bw;if(!w)return;const old=Barrios.band().n;P.bd={n:w[0],c:[w[1],w[2]],tg:this.pb[w[0]]?.tg||'',t0:Date.now(),m:[a.s.n],sa:w[4],r:4,ls:0,as:0};this.adopt(old);ui.banner('Te sumaste a '+w[0],'Lo que compra uno en la base lo usan todos');save();ui.dirty=1},
  // ---- Gente de la calle: tres por día, iguales para todos, paradas al lado de las banderas ----
  pool(){const d=this.day();if(this.pd===d&&this.cand)return this.cand;this.pd=d;const r=Evento.rnd(d*7919+13),o=Math.random;this.cand=[0,1,2].map(j=>{let lk;Math.random=r;try{lk={...rlook(),print:0}}finally{Math.random=o}const lv=Math.max(1,(P.lvl/5|0)+(r()*3|0)),tr=r()*5|0;return{j,id:d*10+j,n:BNM[(d*3+j*7)%BNM.length],lk,tr,lv,pr:600+lv*250+(tr==2?400:0)}});return this.cand},
  spot(c){const L=Esq.L;if(!L.length)return null;const e=L[(this.pd+c.j*3)%L.length];return c.p||(c.p=free(e.x+2.4,e.z+1.6))},
  hire(j){const c=this.pool()[j];if(!c||!P.bd)return;if(P.rec.some(r=>r.id==c.id))return log(c.n+' ya está con vos.');if(this.size()>=8)return log('La banda ya tiene ocho. Echá a alguien primero.');if(P.$<c.pr)return log('Te falta plata: '+c.n+' cobra '+money(c.pr)+'.');
    P.$-=c.pr;const now=Date.now();P.rec.push({id:c.id,n:c.n,lk:c.lk,tr:c.tr,lv:c.lv,xp:0,ly:60,hp:0,r:'s',g:'',pd:now,lt:now,ko:0});this.drop('c'+c.id);ui.banner(c.n+' se suma a '+P.bd.n,BTR[c.tr][0]+': '+BTR[c.tr][1]);AU.fx('ok');save();ui.close()},
  mhp(r){return Math.round((D.mhp||300)*(.6+r.lv*.04))},
  wage(r){return 100+r.lv*40},
  pay(r){if(Date.now()-r.pd<72e5)return say(this.F[r.id]?.o||me,'Ya me pagaste, no me malcríes',2.4);const w=this.wage(r);if(P.$<w)return log('No te alcanza para pagarle.');P.$-=w;r.pd=Date.now();r.ly=Math.min(100,r.ly+12);log(`Le pagaste ${money(w)} a ${r.n}. "Así da gusto, jefe".`,'q');AU.fx('coin');save()},
  scold(r){r.ly=Math.max(0,r.ly-15);r.rb=Date.now()+18e4;log(`Lo retaste a ${r.n}. "Bueno, bueno... no me grités, culiado".`,'w');this.left(r);save()},
  fire(r){P.rec.splice(P.rec.indexOf(r),1);this.drop(r.id);log(r.n+' se fue de la banda. "Me voy, pero me debés una".','w');save()},
  left(r){if(r.ly>0)return 0;P.rec.splice(P.rec.indexOf(r),1);this.drop(r.id);ui.banner(r.n+' se abrió de la banda','"Así no se trata a la gente, loco"');AU.fx('fail');return 1},
  role(r){const L=['s','g','c'];r.r=L[(L.indexOf(r.r)+1)%3];if(r.r=='g'){const z=Esq.L.find(e=>Barrios.mine(e.zo)&&!P.rec.some(q=>q!=r&&q.r=='g'&&q.g==e.zo));if(!z){r.r='c';log('No tenés esquina libre para cuidar.')}else r.g=z.zo}this.drop(r.id);save()},
  xp(r,n){r.xp+=n*(this.sa(0)?2:1);while(r.lv<30&&r.xp>=6*r.lv*r.lv){r.xp-=6*r.lv*r.lv;r.lv++;log(`${r.n} subió al nivel ${r.lv}.`,'q')}},
  bar(){In.every('bdbar',20,()=>{for(const r of P.rec){r.ly=Math.min(100,r.ly+15);r.hp=this.mhp(r);r.ko=0}AU.fx('drink');log('Fernet para todos. Los pibes te quieren un poco más.','q')})},
  // ---- Los que te siguen ----
  drop(id){const f=this.F[id];if(!f)return;scene.remove(f.a.root);f.a.dispose();delete this.F[id]},
  act(id,lk){const a=new Actor(lk,null);scene.add(a.root);return a},
  follow(dt){const out=!T&&!In.r,now=Date.now();let k=0;
    for(const r of P.rec){const f=this.F[r.id],ko=r.ko>now,show=out&&!ko&&(r.r=='s'&&!me.drive&&!me.ride||r.r=='g'&&Esq.L.some(e=>e.zo==r.g&&Math.hypot(e.x-me.x,e.z-me.z)<60));
      if(!show){if(f)this.drop(r.id);continue}
      if(!r.hp)r.hp=this.mhp(r);
      if(!f){const e=r.r=='g'&&Esq.L.find(e=>e.zo==r.g),p=e?free(e.x-2,e.z-1.5):free(me.x-1.5,me.z-1.5);const a=this.act(r.id,r.lk);this.F[r.id]={a,o:{x:p.x,z:p.z,a:0},cd:0,hc:1,cu:6,tg:null};a.root.position.set(p.x,0,p.z);this.patch(a,P.bd);continue}
      const o=f.o,a=f.a;let tx,tz;if(r.r=='g'){const e=Esq.L.find(e=>e.zo==r.g);tx=e.x-2;tz=e.z-1.5}else{const an=(me.a?.face||0)+Math.PI+(k++-1)*.7;tx=me.x+Math.sin(an)*2.3;tz=me.z+Math.cos(an)*2.3}
      // pelea: el más cercano que te está buscando, o el que estás pegando vos
      f.st=(f.st||0)-dt;if(f.st<=0){f.st=.5;let b=null,bd=r.r=='g'?9:11;for(const m of mobs){if(m.st=='dead'||m.st=='down'||m.zlI||!(m.agg||me.tgt==m||m.hp<m.mhp))continue;const d=Math.hypot(m.x-o.x,m.z-o.z),dm=Math.hypot(m.x-me.x,m.z-me.z);if(d<bd&&(r.r=='g'||dm<12)){b=m;bd=d}}f.tg=b}
      const m=f.tg&&f.tg.st!='dead'&&mobs.includes(f.tg)?f.tg:null;if(m){tx=m.x;tz=m.z}
      const dx=tx-o.x,dz=tz-o.z,d=Math.hypot(dx,dz);if(d>28){const p=free(tx,tz);o.x=p.x;o.z=p.z}else if(d>(m?1.5:.5)){const s=Math.min(d,dt*(d>6?8:5.2)),nx=o.x+dx/d*s,nz=o.z+dz/d*s;if(!blocked(nx,nz)){o.x=nx;o.z=nz}else if(!blocked(nx,o.z))o.x=nx;else if(!blocked(o.x,nz))o.z=nz;a.face=o.a=Math.atan2(dx,dz);a.anim(dt,1.3)}else{if(m)a.face=o.a=face(o,m);a.anim(dt,0)}
      a.root.position.set(o.x,0,o.z);a.root.rotation.y=a.face;
      if(m&&d<1.9){f.cd-=dt;if(f.cd<=0){f.cd=1.1;a.atk=1;const v=Math.round((6+r.lv*3+P.lvl*1.6)*(r.tr==0?1.4:1)*(this.sa(1)?1.25:1)*(r.rb>now?1.2:1)*rnd(.85,1.15));m.hp-=v;m.agg=1;if(m.a)m.a.hurt=1;num(m.x,2.2,m.z,String(v),'#7af58a');if(m.hp<=0){m.hp=0;killMob(m);this.xp(r,1);f.tg=null}}
        f.hc-=dt;if(f.hc<=0){f.hc=1.4;if(Math.random()<.5){const ev=.1+(r.tr==1?.33:0);if(Math.random()<ev)num(o.x,2.4,o.z,'Esquiva','#9ad0ff');else{const g=Math.random()<.25,h=Math.max(1,(m.dm||10)*(g?.15:.6));if(g)num(o.x,2.4,o.z,'Guardia','#ffd23f');r.hp-=h;a.hurt=1;if(r.hp<=0){r.hp=0;r.ko=now+6e4;r.ly=Math.max(0,r.ly-8);say(o,'¡Me fajaron! Nos vemos en la base',3);puff(o.x,1,o.z,'#fff3dc',12,2,2,.6);if(!this.left(r))this.drop(r.id);save()}}}}
        if(r.tr==4){f.cu-=dt;if(f.cu<=0&&P.hp<D.mhp){f.cu=6;P.hp=Math.min(D.mhp,P.hp+D.mhp*.04);num(me.x,2.6,me.z,'+vida','#7af58a')}}}}},
  // Lealtad: baja una por hora (más si no cobra hace un día), juegues o no; como mucho 24 por sesión
  loyal(){const now=Date.now();for(const r of[...P.rec]){const h=Math.floor((now-r.lt)/36e5);if(h<1)continue;r.lt+=h*36e5;const k=(now-r.pd>864e5?3:1)*(r.tr==3?.5:1);r.ly=Math.max(0,r.ly-Math.min(24,Math.ceil(h*k)));if(!this.left(r)&&r.ly<20)log(r.n+' anda con bronca. Pagale o invitale algo.','w')}},
  // ---- El tag en la espalda ----
  tx(b){const k=b.tg+b.c;if(this.tk?.[0]==k)return this.tk[1];const t=tex(cv(128,128,g=>{g.fillStyle=BCOL[b.c[0]];g.beginPath();g.arc(64,64,60,0,7);g.fill();g.lineWidth=8;g.strokeStyle=BCOL[b.c[1]];g.stroke();g.save();g.translate(4,30);drawFree(g,b.tg,120,64);g.restore()}));(this.tc=this.tc||{})[k]=t;if(b==P.bd)this.tk=[k,t];return t},
  patch(a,b){if(!a?.cx||!b?.tg)return;const k=b.tg+b.c,o=a.cx.children.find(c=>c.userData.bdp);if(o?.userData.bdp==k)return;if(o)a.cx.remove(o);const t=this.tc?.[k]||this.tx(b),m=new THREE.Mesh(new THREE.PlaneGeometry(.46,.46),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(0,.5,-.5);m.rotation.y=Math.PI;m.userData.bdp=k;a.cx.add(m)},
  // ---- Banderas con el tag ----
  flags(){for(const e of Esq.L){if(!e.o?.visible||!e.f)continue;const o=Barrios.own[e.zo],b=o?.[0]&&(o[0]==P.bd?.n?P.bd:this.pb[o[0]]);if(!b?.tg)continue;const k=e.k+'|'+b.tg.length+b.c;if(e.bk==k)continue;e.bk=k;
    e.f.material.map?.dispose();e.f.material.map=tex(cv(256,144,g=>{for(let i=0;i<8;i++){g.fillStyle=BCOL[b.c[i%2]];g.fillRect(i*32,0,32,144)}g.fillStyle='rgba(23,19,28,.88)';g.fillRect(0,24,256,96);g.save();g.translate(14,28);drawFree(g,b.tg,170,90);g.restore();g.fillStyle='#fff';g.textAlign='center';g.font='400 20px "Sedgwick Ave Display",cursive';g.fillText(b.n,200,136)}));e.f.material.needsUpdate=true}},
  // ---- El tablero: poder de cada banda en cada barrio ----
  power(z){const o={};W.walls.forEach((w,i)=>{if(w.zone!=z)return;const q=Barrios.m[i];if(q)(o[q[0]]=o[q[0]]||[0,q[1]])[0]+=10});const ow=Barrios.own[z]?.[0];if(ow&&o[ow])o[ow][0]+=20;if(P.bd)for(const r of P.rec)if(r.r=='g'&&r.g==z&&o[P.bd.n])o[P.bd.n][0]+=15*(r.tr==2?2:1);return o},
  map(c,X,Y,k){if(k<3)return;for(const e of Esq.L){const o=this.power(e.zo),t=Object.values(o).reduce((a,v)=>a+v[0],0);if(!t)continue;const w=k*9,x=X(e.x)-w/2,y=Y(e.z)+k*1.2;let s=0;c.fillStyle='#17131c';c.fillRect(x-1,y-1,w+2,k*1.2+2);for(const v of Object.values(o).sort((a,b)=>b[0]-a[0])){c.fillStyle=BCOL[v[1]]||'#8a8790';c.fillRect(x+s/t*w,y,v[0]/t*w,k*1.2);s+=v[0]}}},
  // ---- Ataques con horario: turnos de media hora, la misma cuenta en todos los equipos ----
  sched(s){const h=new Date(s*18e5-108e5).getUTCHours();if(HSH(s,77,13)>.5)return null;const L=GBA.filter(g=>BPE[g[0]][2](h));if(!L.length)return null;const g=L[HSH(s,31,7)*L.length|0];return{g,t:s*18e5+(5+(HSH(s,5,91)*20|0))*6e4,s}},
  warn(){return this.sa(3)?600:180},
  busy(){return!!(Esq.A||Esq.S||T||In.r||me.dead||Race.R||Juego.G||Pica.R||Saga.E||mode!='play')},
  war(){const now=Date.now(),s=Math.floor(now/18e5);for(const q of[s,s+1]){const a=this.sched(q);if(!a||(P.bd?.ls|0)>=q||this.dn?.[q]||now<a.t-this.warn()*1e3||now>a.t+6e4)continue;(this.dn=this.dn||{})[q]=1;
    const M=Esq.L.filter(e=>Barrios.mine(e.zo)&&ZONES[e.zo].lv[0]<=P.lvl+4);if(!M.length)continue;if(P.bd)P.bd.ls=q;const e=M[HSH(q,9,3)*M.length|0];if(this.busy()){log(`${a.g[0]} pasó por ${ZONES[e.zo].n}, vio movimiento y siguió de largo.`,'y');continue}
    const t=Math.max(30,(a.t-now)/1000)+150;Esq.A={e,g:a.g,i:Esq.L.indexOf(e),t,sp:0,mb:[],bd:q};ui.banner(`¡${a.g[0]} va para ${ZONES[e.zo].n}!`,`Son ${BPE[a.g[0]][0]}: ${BPE[a.g[0]][1]}. Defendé, mandá a los pibes o perdés la esquina`);log(`${a.g[0]} viene a ${ZONES[e.zo].n}. Tenés ${Math.round(t/60)} minutos. En Guerra de barrios podés mandar a los pibes.`,'w');AU.fx('siren');if(!P.gm)Guia.set(e.x,e.z,'Defender '+ZONES[e.zo].n)}},
  // Mandar a los pibes o dejar que la guardia se arregle: gana el que tiene más fuerza, con un poco de suerte del turno
  fuerza(g){let f=0;for(const r of P.rec)if(r.ko<Date.now()&&(g?r.r=='g'&&r.g==Esq.A?.e.zo:r.r!='g'))f+=(10+r.lv*6)*(r.tr==2&&g?2:1)*(.5+r.ly/200);return f},
  auto(g){const A=Esq.A;if(!A)return;const need=30+ZONES[A.e.zo].lv[0]*2+(A.g[0]=='La Loma'?15:0),w=this.fuerza(g)*(.8+HSH(A.bd|0,3,17)*.4)>=need;this.res=(A.bd|0)*2+(w?1:0);this.fin(w,g)},
  fin(w,g){const A=Esq.A;if(!A)return;if(w){Esq.drop(A.mb);Esq.A=null;const $=Math.round(100+P.lvl*25);P.$+=$;for(const r of P.rec)if(g?r.r=='g':r.r!='g')this.xp(r,2);ui.banner(g?'¡La guardia aguantó!':'¡Los pibes la aguantaron!',`${A.g[0]} se volvió con la cola entre las patas. ${money($)}`);AU.fx('lvl');if(P.gm?.n?.startsWith('Defender'))Guia.clear();save()}else{const r=P.rec.find(r=>g?r.r=='g'&&r.g==A.e.zo:r.r!='g');if(r){r.ko=Date.now()+6e4;r.ly=Math.max(0,r.ly-5);this.drop(r.id)}this.lost=1;Esq.lostA();this.lost=0}},
  // Host como en las raids: el que está hace más tiempo en la banda y, si empatan, el id más bajo
  mates(){return P.bd?Net.list().filter(a=>a.s.bw?.[0]==P.bd.n):[]},
  host(){const L=[[P.bd?.t0||0,Net.id||''],...this.mates().map(a=>[a.s.bw[3],a.id])].sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:1));return L[0][1]==(Net.id||'')},
  // ---- Asalto final a la base de la banda más grande ----
  rival(){const c={};for(const i in Barrios.m){const n=Barrios.m[i][0];if(GBA.some(g=>g[0]==n))c[n]=(c[n]||0)+1}return(Object.entries(c).sort((a,b)=>b[1]-a[1])[0]||[GBA[4][0]])[0]},
  asalto(){const n=Esq.L.filter(e=>Barrios.mine(e.zo)).length;if(!P.bd||n<3||P.lvl<15)return log('Para el asalto necesitás banda, tres esquinas y nivel 15.');P.bd.ar=this.rival();ui.close();towerStart(Net.party||rid(),clamp(raidLv(),15,MAXLV),0,0,0,'asalto')},
  won(){const b=P.bd;if(!b)return;b.as=(b.as||0)+1;let k=0;for(const i in Barrios.m)if(Barrios.m[i][0]==b.ar&&k<8){Barrios.m[i]=[b.n,b.c[0],Math.floor(Date.now()/1000)];k++}Barrios.count();Barrios.save();const $=2000+P.lvl*120;P.$+=$;Rank.add('asalto');ui.banner(`¡Le tomaste la base a ${b.ar}!`,`${k} paredes pasan a ${b.n}. ${money($)}`);save()},
  // ---- Presencia: [nombre, color1, color2, desde, salas, resultado, tag de vez en cuando] ----
  wire(){const b=P?.bd;if(!b)return null;return[b.n,b.c[0],b.c[1],b.t0,b.sa|0,this.res|0,(Date.now()/4e3|0)%4?'':b.tg]},
  clean(s){if(!Array.isArray(s)||s.length<7)return null;const n=String(s[0]??'').replace(/[<>&"]/g,'').trim().slice(0,16);if(!n||![s[1],s[2],s[3],s[4],s[5]].every(v=>Number.isFinite(+v)))return null;return[n,clamp(s[1]|0,0,7),clamp(s[2]|0,0,7),clamp(+s[3],0,1e13),clamp(s[4]|0,0,63),clamp(Math.floor(+s[5]),0,1e9),typeof s[6]=='string'&&/^[0-9a-z.]{0,360}$/.test(s[6])?s[6]:'']},
  peers(){this.ms=0;for(const a of Net.list()){const w=a.s.bw;if(!w)continue;const b=this.pb[w[0]]||(this.pb[w[0]]={n:w[0]});b.c=[w[1],w[2]];if(w[6])b.tg=w[6];if(a.a&&b.tg)this.patch(a.a,b);if(w[0]!=P.bd?.n)continue;this.ms|=w[4];P.bd.sa|=w[4];if(P.bd.m.length<7&&this.size()<8&&!P.bd.m.some(q=>q.n==a.s.n)&&a.s.n!=P.name){P.bd.m.push({n:String(a.s.n).slice(0,16),r:4});log(a.s.n+' figura en '+P.bd.n+'.','q')}
    if(!P.bd.tg&&b.tg)P.bd.tg=b.tg;const A=Esq.A;if(A?.bd&&w[5]>>1==A.bd&&!this.host())this.fin(w[5]&1,0)}},
  // ---- Base en el aguantadero: una sala por lugar libre contra la pared de adelante ----
  casa(r){if(!P.bd||r.b!=P.bd.n)return;const z=IZ+5.3,X=[-8.2,-6.7,-5.2,-1.3,.2,1.7],c=BCOL[P.bd.c[0]],c2=BCOL[P.bd.c[1]];
    BSA.forEach(([n],i)=>{if(!this.sa(i))return;const x=IX+X[i];solid(x-.6,z-.5,x+.6,z+.6,1);
      if(i==0){cube(x-.5,.17,z,.1,2.2,.1,'#4a4752');cube(x+.5,.17,z,.1,2.2,.1,'#4a4752');cube(x,2.3,z,1.1,.1,.1,'#4a4752');cube(x,.9,z,.42,1.1,.42,c)}
      if(i==1){cube(x,.17,z,1.2,.8,.7,'#6a5038');cube(x,.97,z,1.2,.06,.7,'#8a8790');cube(x-.3,1.03,z,.3,.25,.2,'#4a4752');cube(x+.3,1.03,z+.1,.4,.06,.1,'#c9ccd6')}
      if(i==2){cube(x,.17,z+.1,1.3,1,.55,'#a5573c');cube(x,1.17,z+.1,1.35,.06,.6,'#2b2631');for(let k=0;k<4;k++)cube(x-.45+k*.3,1.23,z+.1,.09,.32,.09,['#3f2a1c','#c8322f','#3f9a55','#e8e2d6'][k])}
      if(i==3){cube(x,.17,z,.9,.9,.6,'#2f6a4a');cube(x,1.07,z,.9,.35,.6,'#17131c');cube(x-.2,1.15,z-.31,.3,.18,.02,'#7af58a','glow');cube(x+.3,1.42,z,.04,1,.04,'#c9ccd6')}
      if(i==4){for(const[a,b,h]of[[-.3,0,0],[.3,0,0],[0,.1,.6]])cube(x+a,.17+h,z+b,.55,.55,.55,'#8a6a42')}
      if(i==5){cube(x,1.1,z+.55,1.3,1,.06,'#3a2f2a');for(let k=0;k<6;k++)cube(x-.4+(k%3)*.4,1.38-(k/3|0)*.42,z+.5,.3,.34,.02,k%2?c:c2)}
      this.ati(i,X[i])})},
  ati(i,x){const f=[()=>In.every('bdgim',30,()=>{for(const r of P.rec)this.xp(r,1);log('Los pibes entrenaron. Experiencia para todos.','q');save()}),()=>log('Los fierros están afilados: los pibes pegan 25% más fuerte.','q'),()=>this.bar(),()=>{const s=Math.floor(Date.now()/18e5);for(let q=s;q<s+12;q++){const a=this.sched(q);if(a&&a.t>Date.now())return log(`La radio dice: ${a.g[0]} sale a las ${this.hora(a.t)}.`,'y')}log('La radio está tranquila.')},()=>log(`En las esquinas hay ${money(Esq.L.filter(e=>Barrios.mine(e.zo)).reduce((a,e)=>a+Esq.cash(e.zo),0))} para cobrar.`,'q'),()=>ui.open('tablero')][i];In.at(x,4.3,['Entrenar a los pibes','Mirar los fierros','Invitar un fernet','Escuchar la radio','Contar la plata','Mirar el tablero'][i],f)},
  hora(t){const d=new Date(t-108e5);return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')},
  buy(i){const s=BSA[i];if(!P.bd||!s||this.sa(i))return;if(P.$<s[2])return log('Te falta plata para '+s[0].toLowerCase()+'.');P.$-=s[2];P.bd.sa|=1<<i;ui.banner(s[0]+' en la base','Ya está puesta en el aguantadero');AU.fx('ok');if(In.r?.k=='c')In.build(In.r);save();ui.dirty=1},
  // ---- Ventanas ----
  win(){const b=P.bd,bt=(t,k,v='',c='',x='')=>`<button class="b ${c}" data-bd="${k}" data-v="${v}" ${x}>${t}</button>`;
    if(!b||this.ed){const L=this.mates0();return['Fundar una banda',`<p>Nombre, dos colores y un tag dibujado a mano. Va a las paredes que copes, a la espalda de la campera y a las banderas de tus esquinas. ${b?'':'Sale '+money(500)+'.'}</p><div class="row"><input type="text" id="bd-n" maxlength="16" placeholder="Nombre de la banda" value="${esc(b?.n||this.nn||'')}"></div>
      <p>Color uno y color dos:</p>${[0,1].map(q=>`<div class="sw" style="margin:6px 0">${BCOL.map((c,i)=>`<button data-bd="c${q}" data-v="${i}" style="--c:${c}" class="${(this.cc||[1,2])[q]==i?'on':''}" aria-label="Color ${i+1}"></button>`).join('')}</div>`).join('')}
      <p>Tu tag (dibujalo con el dedo o el mouse):</p><canvas id="bdc" width="300" height="160" style="width:100%;max-width:300px;touch-action:none;border:3px solid #17131c;border-radius:6px;background:#8d8a86"></canvas><div class="sw" style="margin:6px 0">${PAL.map((c,i)=>`<button data-bd="col" data-v="${i}" style="--c:${c}" class="${this.col==i?'on':''}" aria-label="Pintura ${i+1}"></button>`).join('')}</div>
      <div class="row">${bt('Pincel fino','br',0,this.br==0?'on':'')}${bt('Pincel grueso','br',1,this.br==1?'on':'')}${bt('Borrar','clr')}${bt(b?'Guardar':'Fundar la banda','found','','g')}${b?bt('Cancelar','ed0'):''}</div>${L.length&&!b?`<h3>O sumate a la de un amigo</h3><div class="row">${L.map((a,i)=>bt(esc(a.s.bw[0])+' ('+esc(a.s.n)+')','join',i)).join('')}</div>`:''}`]}
    const now=Date.now(),A=Esq.A,mine=Esq.L.filter(e=>Barrios.mine(e.zo)),c=this.pool();
    return[esc(b.n),`<div class="row" style="align-items:center"><canvas id="bdv" width="150" height="80" style="border-radius:6px;background:${BCOL[b.c[0]]};border:3px solid ${BCOL[b.c[1]]}"></canvas><div><b>${this.size()} de 8</b> en la banda · ${mine.length} esquinas · ${b.as||0} bases tomadas<br>${bt('Cambiar el tag','ed')}</div></div>
      ${A&&!A.sp&&A.bd?`<div class="box"><b>${esc(A.g[0])} viene a ${ZONES[A.e.zo].n}</b> en ${rtime(Math.max(0,A.t-150)).split('.')[0]}. Andá a defenderla, mandá a los pibes (fuerza ${Math.round(this.fuerza(0))}) o dejá que se la lleven.<div class="row" style="margin-top:6px">${bt('Mandar a los pibes','send','','r',P.rec.some(r=>r.r!='g'&&r.ko<now)?'':'disabled')}${bt('Ir a defender','ir')}</div></div>`:''}
      <h3>La banda</h3><div class="li"><div><b>${esc(P.name)}</b><small>${BROL[b.r|0]}</small></div>${bt('Rol','mr',-1)}</div>${b.m.map((q,i)=>`<div class="li"><div><b>${esc(q.n)}</b><small>${BROL[q.r|0]} · amigo</small></div>${bt('Rol','mr',i)}</div>`).join('')}
      ${P.rec.map((r,i)=>`<div class="li"><div><b>${esc(r.n)}</b><small>Nivel ${r.lv} · ${BTR[r.tr][0]} · lealtad ${Math.round(r.ly)}% · ${r.ko>now?'golpeado, vuelve en un minuto':BRR[r.r]+(r.r=='g'?' ('+ZONES[r.g]?.n+')':'')}</small></div>${bt('Rol','rol',i)}${bt('Pagar '+money(this.wage(r)),'pay',i)}${bt('Retar','scold',i)}${bt('Echar','fire',i,'r')}</div>`).join('')||'<p>Todavía no reclutaste a nadie.</p>'}
      <h3>La calle hoy</h3><p>Tres personas por día, paradas al lado de alguna bandera. Hablales para sumarlas.</p>${c.map((q,i)=>`<div class="li"><div><b>${esc(q.n)}</b><small>Nivel ${q.lv} · ${BTR[q.tr][0]}: ${BTR[q.tr][1]} · cobra ${money(q.pr)}</small></div>${P.rec.some(r=>r.id==q.id)?'<b>En la banda</b>':bt('Ir','irc',i)}</div>`).join('')}
      <h3>La base</h3><p>Se arma en el aguantadero, una sala por vez. Lo que compra uno lo usan todos los de la banda.</p>${BSA.map(([n,d,p],i)=>`<div class="li"><div><b>${n}</b><small>${d}</small></div>${this.sa(i)?'<b>Puesta</b>':bt(money(p),'buy',i,'g',P.$<p?'disabled':'')}</div>`).join('')}
      <h3>Asalto final</h3><p>Con tres esquinas y nivel 15, tomale la base a ${esc(this.rival())}: cuatro pisos, de uno a cuatro jugadores. Los de tu grupo entran desde Raids.</p><div class="row">${bt('¡Al asalto!','asalto','','r',mine.length>=3&&P.lvl>=15?'':'disabled')}${bt('Tablero','tab')}</div>`]},
  mates0(){return Net.list().filter(a=>a.s.bw&&a.s.bw[0]!=P.bd?.n)},
  tablero(){const s=Math.floor(Date.now()/18e5),L=[];for(let q=s;q<s+16&&L.length<5;q++){const a=this.sched(q);if(a&&a.t>Date.now())L.push(a)}
    return['El tablero',`<p>Poder de cada banda en cada barrio: diez por pared, veinte para el que manda, quince por cada guardia tuya.</p>${Esq.L.map(e=>{const o=this.power(e.zo),t=Object.values(o).reduce((a,v)=>a+v[0],0)||1;return`<div class="li" style="display:block"><b>${ZONES[e.zo].n}</b><div style="display:flex;height:12px;border:2px solid #17131c;margin:4px 0">${Object.entries(o).sort((a,b)=>b[1][0]-a[1][0]).map(([n,v])=>`<div title="${esc(n)}" style="width:${v[0]/t*100}%;background:${BCOL[v[1]]}"></div>`).join('')}</div><small>${Object.entries(o).sort((a,b)=>b[1][0]-a[1][0]).slice(0,3).map(([n,v])=>esc(n)+' '+v[0]).join(' · ')||'Sin nadie'}</small></div>`}).join('')}
      ${this.sa(5)?`<h3>Lo que viene</h3>${L.map(a=>`<div class="li"><div><b>${this.hora(a.t)} · ${a.g[0]}</b><small>Son ${BPE[a.g[0]][0]}: ${BPE[a.g[0]][1]}</small></div></div>`).join('')||'<p>Nada por ahora.</p>'}`:'<p>Con la Pared de fotos en la base ves los próximos ataques.</p>'}`]},
  recl(){const c=this.rc;if(!c)return['La calle',''];const L=['Che, ¿vos sos el de la banda? Yo me prendo, pero no laburo gratis','Dicen que andás armando algo. Contá conmigo, culiado','Si pagás puntual, te cuido la espalda. Si no, me voy','Vengo de abajo, sé pelear y no me asusto fácil'];
    return[c.n,`<p><i>"${L[c.id%4]}"</i></p><div class="box">Nivel ${c.lv} · <b>${BTR[c.tr][0]}</b>: ${BTR[c.tr][1]}.<br>Cobra ${money(c.pr)} por sumarse y ${money(100+c.lv*40)} cuando le pagás.</div><div class="row">${P.bd?`<button class="b g" data-bd="hire" data-v="${c.j}" ${P.$<c.pr||this.size()>=8?'disabled':''}>Sumarlo a ${esc(P.bd.n)}</button>`:'<button class="b g" data-o="banda">Primero fundá tu banda</button>'}</div>`]},
  // ---- Pintor del tag: el mismo formato que las paredes a mano (drawFree) ----
  paint(){const c=$('#bdc');if(!c||c.bdOn)return;c.bdOn=1;this.cvs=c;const g=c.getContext('2d'),lim=360;let cur=null,lx=0,ly=0;const len=()=>this.st.join('.').length+(cur?cur.length+1:0),draw=()=>{g.fillStyle='#8d8a86';g.fillRect(0,0,300,160);drawFree(g,[...this.st,...(cur?[cur]:[])].join('.'),300,160)},pt=e=>{const q=c.getBoundingClientRect();return[clamp((e.clientX-q.left)/q.width,0,1),clamp((e.clientY-q.top)/q.height,0,1)]};
    if(!this.st.length&&P.bd?.tg)this.st=P.bd.tg.split('.');draw();this.redraw=draw;
    c.onpointerdown=e=>{if(len()>lim-12)return;c.setPointerCapture(e.pointerId);const[x,y]=pt(e);lx=x;ly=y;cur=''+this.col+this.br+b36(x)+b36(y);draw()};
    c.onpointermove=e=>{if(!cur||len()>lim-4)return;const[x,y]=pt(e);if(Math.hypot((x-lx)*1.9,y-ly)<.035)return;lx=x;ly=y;cur+=b36(x)+b36(y);draw()};
    c.onpointerup=c.onpointercancel=()=>{if(cur)this.st.push(cur);cur=null;draw()}},
  view(){const c=$('#bdv');if(!c||!P.bd)return;const g=c.getContext('2d');g.clearRect(0,0,150,80);drawFree(g,P.bd.tg,150,80)},
  click(k,v){const b=P.bd,r=P.rec?.[+v];AU.fx('click');
    if(k=='c0'||k=='c1'){(this.cc=this.cc||[1,2])[+k[1]]=+v;this.nn=$('#bd-n')?.value;ui.draw()}
    if(k=='col'||k=='br'){this[k]=+v;this.nn=$('#bd-n')?.value;ui.draw()}
    if(k=='clr'){this.st=[];this.redraw?.()}
    if(k=='found'){const n=$('#bd-n')?.value||'',cc=this.cc||[1,2],tg=this.st.join('.').slice(0,360);if(b){b.n!=n.trim()&&n.trim()?(()=>{const o=b.n;b.n=n.replace(/[<>&"]/g,'').trim().slice(0,16);this.adopt(o)})():0;b.c=[...cc];b.tg=tg;P.bn.c=cc[0];this.ed=0;this.tk=null;this.cvs=null;save();ui.draw()}else this.found(n,cc[0],cc[1],tg)}
    if(k=='ed'){this.ed=1;this.st=[];this.cvs=null;this.cc=[...b.c];ui.draw()}
    if(k=='ed0'){this.ed=0;ui.draw()}
    if(k=='join'){const a=this.mates0()[+v];if(a)this.join(a)}
    if(k=='hire')this.hire(+v);
    if(r&&k=='pay')this.pay(r);if(r&&k=='scold')this.scold(r);if(r&&k=='fire')this.fire(r);if(r&&k=='rol')this.role(r);
    if(k=='mr'){const q=+v<0?b:b.m[+v];if(q)q.r=((q.r|0)+1)%BROL.length;save()}
    if(k=='buy')this.buy(+v);
    if(k=='send'&&Esq.A)this.auto(0);
    if(k=='ir'&&Esq.A){Guia.set(Esq.A.e.x,Esq.A.e.z,'Defender '+ZONES[Esq.A.e.zo].n);ui.close()}
    if(k=='irc'){const p=this.spot(this.pool()[+v]);if(p){Guia.set(p.x,p.z,this.pool()[+v].n);ui.close()}}
    if(k=='asalto')this.asalto();
    if(k=='tab')ui.open('tablero');
    if(ui.cur&&k!='c0'&&k!='c1'&&k!='col'&&k!='br'&&k!='clr')ui.dirty=1},
  // Las tres personas del día, paradas en la calle
  street(){const out=!T&&!In.r;const L=this.pool();for(const c of L){const p=this.spot(c),f=this.F['c'+c.id],v=out&&p&&!P.rec.some(r=>r.id==c.id)&&Math.hypot(p.x-me.x,p.z-me.z)<55;if(!v){if(f)this.drop('c'+c.id);continue}if(!f){const a=this.act(0,c.lk);a.root.position.set(p.x,0,p.z);a.face=a.root.rotation.y=face(p,me);this.F['c'+c.id]={a,o:{x:p.x,z:p.z,a:0}}}else this.F['c'+c.id].a.anim(1/60,0)}},
  prompt(){if(T||In.r||me.drive||me.dead)return null;for(const c of this.pool()){const p=c.p;if(p&&!P.rec.some(r=>r.id==c.id)&&Math.hypot(p.x-me.x,p.z-me.z)<2.4)return{k:'in',o:{f:()=>{this.rc=c;ui.open('recluta')}},t:'Hablar con '+c.n}}return null},
  hud(){const A=Esq.A;if(!A||A.sp||!A.bd||mode!='play'||me.cine||Cine.w>.5)return;const y=isTouch?96:64;txt(`${A.g[0]} viene a ${ZONES[A.e.zo].n}`,VW/2,y,'#ff7a3c',`800 22px ${F}`,4);txt(rtime(Math.max(0,A.t-150)).split('.')[0],VW/2,y+24,'#fff3dc',`800 20px ${F}`,4)},
  tick(dt){if(mode!='play'||!P)return;if(!P.rec)P.rec=[];if(P.bd){const b=P.bd;b.m=Array.isArray(b.m)?b.m:[];b.c=Array.isArray(b.c)?b.c:[b.c|0,0];b.sa|=0}
    this.follow(dt);this.street();if(P.bd&&me.a)this.patch(me.a,P.bd);
    if(T?.rk=='asalto')for(const m of mobs)if(m.M?.boss&&!m.bdn){m.bdn=1;m.M={...m.M,n:'El capo de '+(P.bd?.ar||'La Loma')}}
    this.t1-=dt;if(this.t1>0)return;this.t1=1;this.peers();this.war();this.loyal()}};
WIN.banda=()=>Banda.win();WIN.tablero=()=>Banda.tablero();WIN.recluta=()=>Banda.recl();
RKS.push(['asalto','Bases tomadas']);
Object.defineProperty(RAIDS,'asalto',{value:{n:'Asalto a la base',min:15,lv0:0,t:'10 a 15',d:'La base de la banda más grande de la ciudad, en cuatro tramos.',fl:[
  {n:'La entrada',d:'Limpiá la puerta: dos oleadas de la banda',c:'#8a6a7a',waves:[['rival','rival','urbano','urbano'],['rival','rival','rival','perro','perro']],props:[[-10,-5,3,1.4],[10,-5,3,1.4],[-10,6,3,1.4],[10,6,3,1.4]]},
  {n:'Las radios',d:'Rompé las cuatro radios antes de que llamen a todos',c:'#2f6a4a',consoles:[[-15,-9],[15,-9],[-15,9],[15,9]],flow:['rival','urbano','rival','perro'],every:12,cap:7,props:[[-7,0,1.6,8],[7,0,1.6,8]]},
  {n:'El patio',d:'Aguantá sesenta segundos hasta que abran la oficina',c:'#a5573c',carry:[[-16,11],[0,-8]],hold:60,flow:['rival','rival','urbano','militar'],every:6,cap:8,start:['rival','rival','urbano'],props:[[-11,-4,3,1.4],[-3,4,3,1.4],[5,-4,3,1.4],[12,4,3,1.4]]},
  {n:'La oficina del capo',d:'Vencé al capo de la banda',c:'#6b3fa0',waves:[['rival','rival','militar','militar']],boss:'patron',adds:'rival',props:[[-14,-8,3,3],[14,-8,3,3],[-14,8,3,3],[14,8,3,3]]}]}});RK.push('asalto');
addEventListener('input',e=>{if(e.target.id=='bd-n')Banda.nn=e.target.value});
addEventListener('click',e=>{const b=e.target.closest?.('[data-bd]');if(b&&mode=='play'&&!b.disabled)Banda.click(b.dataset.bd,b.dataset.v)});
{const n=nearby;nearby=function(){return Banda.prompt()||n()};const t=Gua.tick;Gua.tick=function(dt){t.call(this,dt);Banda.tick(dt)};const h=Cana.hud;Cana.hud=function(){h.call(this);Banda.hud()};
  Esq.attack=function(){return 0};const ca=Esq.cash;Esq.cash=function(z){if(!Banda.sa(4))return ca.call(this,z);const t=P.esq?.[z];return t?Math.floor(Math.min(16,(Date.now()-t)/36e5)*(80+P.lvl*14)):0};
  const fl=Esq.flags;Esq.flags=function(dt){fl.call(this,dt);Banda.flags()};const g=Esq.got;Esq.got=function(){const t=P.tag;if(P.bd?.tg)P.tag={d:P.bd.tg};try{g.call(this)}finally{P.tag=t}for(const r of P.rec||[])if(r.r=='s'&&Banda.F[r.id])Banda.xp(r,3)};
  const la=Esq.lostA;Esq.lostA=function(){const A=this.A;if(A&&!Banda.lost&&P.rec?.some(r=>r.r=='g'&&r.g==A.e.zo&&r.ko<Date.now())){if(!A.bd||Banda.host())return Banda.auto(1)}return la.call(this)};
  const gd=Guia.draw;Guia.draw=function(c,X,Y,k){gd.call(this,c,X,Y,k);if(!T&&!In.r)Banda.map(c,X,Y,k)};
  const bc=In.b_casa;In.b_casa=function(r,has){bc.call(this,r,has);Banda.casa(r)};
  const bw=Barrios.win;Barrios.win=function(){const r=bw.call(this);r[1]=`<div class="box" style="margin-bottom:12px"><b>${P.bd?esc(P.bd.n)+': '+Banda.size()+' de 8':'Fundá tu propia banda'}.</b> ${P.bd?'Reclutas, la base y los ataques que vienen.':'Nombre, colores y un tag tuyo que va a las paredes, la campera y las banderas.'}<div class="row" style="margin-top:8px"><button class="b g" data-o="banda">${P.bd?'Tu banda':'Fundar una banda'}</button><button class="b" data-o="tablero">Tablero</button></div></div>`+r[1];return r};
  const uw=ui.draw;ui.draw=function(){uw.call(this);const c=$('#bdc'),o=Banda.cvs;if(c&&o&&o!=c&&!o.isConnected){c.replaceWith(o);Banda.redraw?.()}else if(c)Banda.paint();if($('#bdv'))Banda.view()};
  const em=emit;emit=function(k,n){em(k,n);if(k=='raid:asalto')Banda.won()}}
