// Juegos de la Junta, de 2 a 6 amigos y desde el nivel 1: la mancha, poliladrón, aguante en la plaza y la foto de la banda.
// Como la carrera, van en la presencia que ya existe, sin mensajes nuevos: jg es la sala de quien la arma (id, juego, empezó, cuándo, jugadores, dato)
// y jj lo de cada jugador (id, marca, cuándo, paredes): en la mancha la marca es ser mancha; en poliladrón, estar preso.
// Cada uno se marca solo (te tocan, te agarran, te liberan) y calcula el final con lo que ve: el que se va sale de la cuenta y no frena a nadie.
// No se gana ni se pierde nada. Lo único que queda es el récord de oleadas del aguante, en este dispositivo.
const JG=[{n:'La mancha',d:'Tres minutos en la plaza y las cuadras de al lado. El que es mancha brilla; si te toca, sos mancha vos. Gana el último que queda libre; si manchan a todos, gana la primera mancha.'},
  {n:'Poliladrón',d:'Los canas salen en un patrullero prestado; los chorros tienen que pintar tres paredes antes de que se acabe el tiempo. Al preso lo libera un compañero que lo toque.'},
  {n:'Aguante en la plaza',d:'Oleadas contra toda la banda, cada vez más pesadas. Todos pelean al mismo nivel, así el de nivel 1 juega con el de nivel 20.'},
  {n:'Foto de la banda',d:'Pónganse lindos, elijan pose y calco, y en tres segundos sale la foto con la fecha. Se guarda en tu dispositivo, no se sube a ningún lado.'}];
const JA={x:0,z:0,r:40},STK=['¡Qué banda!','Aguante La Docta','Fernet y amigos','Re loco, culiao'],POSE=['wave','laugh','dance','point','floor'];
// El aguante usa la raid por dentro (la banda comparte enemigos y vidas), vestida de plaza. No se lista con las raids ni da botín.
Object.defineProperty(RAIDS,'aguante',{value:{n:'Aguante en la plaza',min:1,lv0:0,fl:[{n:'Plaza San Martín',d:'Aguanten todo lo que puedan',c:'#5fae6d',k:4,
  waves:Array.from({length:60},(_,i)=>{const K=[['rata','perro'],['perro','urbano','guardia'],['urbano','guardia','infante'],['infante','militar','fisura'],['militar','fisuron','fisura']][Math.min(4,i/4|0)];return Array.from({length:3+Math.min(9,i>>1)},(_,j)=>K[(i+j)%K.length])}),
  props:[[-12,-6,4,1.4],[12,-6,4,1.4],[-12,6,4,1.4],[12,6,4,1.4],[0,0,2.4,2.4]]}]}});
RK.push('aguante');Object.defineProperty(ZONES,'aguante',{value:{n:'Aguante en la plaza',lv:[1,60],c:'#5fae6d',mobs:['rata']}});
const Juego={G:null,asked:{},mk:null,
  lobbies(){return Net.list().filter(a=>a.s.jg&&!a.s.jg[2])},
  can(){return mode=='play'&&!T&&!In.r&&!Net.duel&&!me.dead&&!me.ride&&!this.G&&!Race.R},
  rec(){try{return JSON.parse(localStorage.getItem('docta.aguante'))||null}catch(e){return null}},
  open(k){if(!this.can())return;const o=this.lobbies()[0];if(o)return this.join(o);this.G={id:rid(),host:1,k,ph:'lobby',t0:Date.now(),rl:[Net.id],ex:0,a:0,b:0,w:[]};ui.close();AU.fx('ok');log(`Armaste ${JG[k].n}. Esperá que se sumen y arrancá.`,'q')},
  join(a){if(!this.can()||!a.s.jg)return;this.asked[a.s.jg[0]]=1;this.G={id:a.s.jg[0],host:0,hid:a.id,k:a.s.jg[1],ph:'lobby',rl:[],ex:0,a:0,b:0,w:[]};ui.close();AU.fx('ok');log(`Te sumaste a ${JG[this.G.k].n} de ${a.s.n}.`,'q')},
  // Salir en cualquier momento: el patrullero vuelve a la comisaría, del aguante volvés a donde estabas, y los demás siguen.
  quit(m){const G=this.G;if(!G)return;this.G=null;if(this.mk){scene.remove(this.mk);this.mk=null}$('#rh').hidden=true;this.car();if(T?.rk=='aguante')towerExit();calc();if(['dance','floor'].includes(me.a.pose))me.a.pose='idle';if(me.a.seated=='f')standUp();log(m||`Dejaste ${JG[G.k].n}.`);ui.dirty=1},
  car(){if(me.drive?.rc!=2)return;const q=outSpot({x:me.x,z:me.z},me.drive.f);me.drive=null;me.pa=null;me.x=q.x;me.z=q.z;standUp();log('El patrullero volvió a la comisaría.')},
  go(){const G=this.G;if(G?.host&&G.ph=='lobby'&&G.rl.length>1){G.ex=G.k==2?Math.round([P.lvl,...G.rl.map(id=>Net.av.get(id)?.s.lv).filter(v=>v)].reduce((s,v,i,L)=>s+v/L.length,0)):Math.random()*G.rl.length|0;this.start()}},
  start(){const G=this.G,i=Math.max(0,G.rl.indexOf(Net.id));Object.assign(G,{ph:'go',t:0,a:0,b:0,w:[],im:0});ui.close();ui.dirty=1;if(G.k==3){G.cd=3.5;G.st=G.st||0;return}standUp();me.auto=0;me.path=[];me.tgt=null;if(me.drive)carOut();
    if(G.k==2){towerStart(G.id,G.ex,0,0,G.t0,'aguante');if(!T)return this.quit();T.looted=1;calc();P.hp=D.mhp;P.mp=D.mmp;const r=this.rec();ui.banner('¡Aguante!',`Todos al nivel ${G.ex}.${r?' Récord: oleada '+r.w:''}`);return}
    const f=i/G.rl.length*6.283,q=free(JA.x+Math.sin(f)*14,JA.z+Math.cos(f)*14);me.x=G.lx=q.x;me.z=G.lz=q.z;
    if(G.k==0){G.a=G.rl[G.ex]==Net.id?1:0;ui.banner(G.a?'¡Sos la mancha!':'¡Corré!',G.a?'Tocá a los demás':'Que no te toque la mancha');return}
    G.cop=i%2==0;if(G.cop){const s=carSpot(me.x,me.z,f+3.14,'dunita');me.x=s[0];me.z=s[1];me.drive={k:'dunita',f:s[2],v:0,vx:0,vz:0,rc:2,m:[2,0,1,0,0]};me.pa=[];me.a.seated='s';me.a.sh=.5}
    ui.banner(G.cop?'Sos la cana':'Sos chorro',G.cop?'Agarrá a todos los chorros':'Pintá tres paredes adentro de la zona');AU.fx('horn')},
  jg(){const G=this.G;return G?.host?[G.id,G.k,G.ph=='lobby'?0:1,G.t0,G.rl,G.ex]:null},
  jj(){const G=this.G;return G?[G.id,G.a,G.b,G.w.join(',')]:null},
  // Los que juegan: yo y los que siguen conectados con este juego (en poliladrón, los pares son la cana).
  field(){const G=this.G,L=[{id:Net.id,n:P.name,a:G.a,b:G.b,w:G.w,x:me.x,z:me.z,car:!!me.drive,cop:G.rl.indexOf(Net.id)%2==0,me:1}];for(const a of Net.list()){const j=a.s.jj;if(j&&j[0]==G.id&&G.rl.includes(a.id))L.push({id:a.id,n:a.s.n,a:j[1],b:j[2],w:j[3]?j[3].split(','):[],x:a.x,z:a.z,car:!!a.s.cr,cop:G.rl.indexOf(a.id)%2==0})}return L},
  // Chorro: pintó una pared adentro de la zona (lo llama el dibujo libre)
  painted(w){const G=this.G;if(G?.k!=1||G.ph!='go'||G.cop||G.a||Math.hypot(w.x-JA.x,w.z-JA.z)>JA.r||G.w.includes(w.id)||G.w.length>=3)return;G.w.push(w.id);AU.fx('coin');ui.banner('¡Pared pintada!',`Van ${new Set(this.field().filter(o=>!o.cop).flatMap(o=>o.w)).size} de 3`)},
  end(t,s,win){const G=this.G;G.ph='end';G.et=7;this.car();if(this.mk){scene.remove(this.mk);this.mk=null}G.txt=`${t}. ${s}`;ui.banner(t,s);AU.fx(win?'lvl':'fail');if(win)me.a.pose='dance';ui.dirty=1},
  tick(dt){const G=this.G;if(mode!='play')return;
    if(!G&&this.can()&&!Net.inv)for(const a of this.lobbies())if(!this.asked[a.s.jg[0]]&&a.s.jg[4].length<6){this.asked[a.s.jg[0]]=1;Net.inv={k:'j',id:a.s.jg[0],from:a.id,n:a.s.n,t:25,x:a.s.jg[1]};AU.fx('ok');ui.ask();break}
    if(!G)return;if(T&&(G.k!=2||G.ph!='go'))return this.quit();
    if(G.ph=='lobby'){if(G.host){for(const a of Net.list())if(a.s.jj?.[0]==G.id&&!G.rl.includes(a.id)&&G.rl.length<6)G.rl.push(a.id);G.rl=G.rl.filter(id=>id==Net.id||Net.av.has(id));
        const o=this.lobbies().find(a=>a.s.jg[3]<G.t0||a.s.jg[3]==G.t0&&a.id<Net.id);if(o){this.G=null;this.join(o);return}}
      else{const h=Net.av.get(G.hid),c=h?.s.jg;if(!c||c[0]!=G.id)return this.quit('Se suspendió: el que lo armaba se fue.');G.rl=c[4];G.ex=c[5];if(c[2]){if(G.rl.includes(Net.id))this.start();else return this.quit('Arrancó sin vos: estaba lleno.')}}}
    else if(G.ph=='end'){if((G.et-=dt)<=0)return this.quit(G.txt)}
    else if(G.k==2){if(!T){const w=G.wv||0,r=this.rec(),best=!r||w>r.w;if(best&&w)try{localStorage.setItem('docta.aguante',JSON.stringify({w,n:(this.names||P.name).slice(0,60),d:Date.now()}))}catch(e){}ui.banner(`Llegaron a la oleada ${w}`,best&&w?'¡Récord nuevo de la banda!':`Récord: oleada ${r?.w||w}`);return this.quit(`Aguante en la plaza: llegaron a la oleada ${w}.`)}
      const m=/Oleada (\d+)/.exec(T.st.txt||'');if(m){G.wv=+m[1];if(!T.host)T.st.w=G.wv-1}this.names=[P.name,...mates().map(a=>a.s.n)].join(', ');return}
    else if(G.k==3){const o=Math.ceil(G.cd);G.cd-=dt;if(Math.ceil(G.cd)!=o){ui.banner(G.cd>0?String(Math.ceil(G.cd)):'¡Whisky!','Foto de la banda');AU.fx(G.cd>0?'click':'ok')}if(G.cd<=0){this.snap();return this.quit('Foto guardada en tu dispositivo.')}}
    else{G.t+=dt;G.im-=dt;me.inv=Math.max(me.inv,.5);const L=this.field(),d=Math.hypot(me.x-JA.x,me.z-JA.z);
      // No se sale de la zona: si te pasás, volvés al último lugar de adentro
      if(d>JA.r){me.x=G.lx;me.z=G.lz;me.path=[];if(me.drive)me.drive.v=me.drive.vx=me.drive.vz=0;if(time-(G.wt||0)>2){G.wt=time;log('Hasta ahí: el juego es en la plaza y las cuadras de al lado.')}}else{G.lx=me.x;G.lz=me.z}
      if(!this.mk){this.mk=new THREE.Mesh(new THREE.RingGeometry(JA.r-.5,JA.r,96),new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}));this.mk.rotation.x=-1.5708;this.mk.position.set(JA.x,.25,JA.z);scene.add(this.mk)}
      if(G.t<3)return this.hud();// Arranque: esperar que llegue la presencia de todos antes de manchar o terminar
      const glow=(G.gt=(G.gt||0)-dt)<=0;if(glow)G.gt=.3;
      if(G.k==0){const it=L.filter(o=>o.a),fr=L.filter(o=>!o.a);if(glow)for(const o of it){ring(o.x,o.z,1.1,'#ff3a2a',.35);puff(o.x,1.2,o.z,['#ff3a2a','#ffd23f'],4,.6,2,.5)}
        if(!G.a){const t=it.find(o=>Math.hypot(o.x-me.x,o.z-me.z)<1.3);if(t){G.a=1;G.b=Math.round(G.t*10);AU.fx('hit');ui.banner('¡Te mancharon!','Ahora sos mancha: tocá a los demás');log(t.n+' te manchó.','w')}
          else if(!it.length&&fr.length>1&&fr.every(o=>o.id>=Net.id)){G.a=1;G.b=Math.round(G.t*10);ui.banner('Se fue la mancha','Ahora la mancha sos vos')}}
        if(L.length<2)return this.end('Te quedaste solo','Se fueron todos');if(G.t>=180||fr.length<=(L.length>2?1:0)){const W=fr.length?fr:[L.reduce((p,q)=>q.b<p.b?q:p)];return this.end(W.some(o=>o.me)?'¡Ganaste la mancha!':`Ganó ${W.map(o=>o.n).join(' y ')}`,W.some(o=>o.me)?'No te tocó nadie, sos un fantasma':'La próxima corré más',W.some(o=>o.me))}}
      else{const cops=L.filter(o=>o.cop),th=L.filter(o=>!o.cop),walls=new Set(th.flatMap(o=>o.w)).size;
        if(glow&&me.drive?.rc==2)puff(me.x,2.3,me.z,G.gt*10%2?'#3a6bff':'#ff3a2a',3,.3,1,.4);
        if(!G.cop){if(!G.a&&G.im<=0){const c=cops.find(o=>Math.hypot(o.x-me.x,o.z-me.z)<(o.car?2.8:1.6));if(c){G.a=1;G.fx=me.x;G.fz=me.z;if(ui.cur=='paint')ui.close();AU.fx('fail');ui.banner('¡Te agarró la cana!','Esperá que un compañero te toque');log(c.n+' te agarró.','w')}}
          else if(G.a){me.x=G.fx;me.z=G.fz;me.path=[];me.tgt=null;const f=th.find(o=>!o.me&&!o.a&&Math.hypot(o.x-me.x,o.z-me.z)<1.6);if(f){G.a=0;G.im=3;AU.fx('ok');ui.banner('¡Te liberaron!',f.n+' te dio una mano');log(f.n+' te liberó.','q')}}
          if(glow&&G.a)ring(me.x,me.z,1,'#3a6bff',.35)}
        if(walls>=3||!cops.length)return this.end('¡Ganaron los chorros!',walls>=3?'Tres paredes pintadas':'Se fue la cana',!G.cop);
        if(!th.length||th.every(o=>o.a)||G.t>=240)return this.end('¡Ganó la cana!',G.t>=240?'Se les acabó el tiempo':'Están todos presos',G.cop)}}
    this.hud()},
  // La foto: lo que se ve en pantalla, con un calco y la fecha, en una imagen que se baja al dispositivo
  snap(){const G=this.G;FX.render();const c=document.createElement('canvas'),x=c.getContext('2d'),w=c.width=GL.width,h=c.height=GL.height,u=Math.max(1,Math.round(h/360));x.imageSmoothingEnabled=false;x.drawImage(GL,0,0);
    const d=new Date(),ds=d.toLocaleDateString('es-AR'),t=STK[G.st%STK.length];x.font=`${18*u}px "Sedgwick Ave Display","Barlow Condensed",cursive`;x.textBaseline='middle';
    x.save();x.translate(16*u+x.measureText(t).width/2+12*u,h-34*u);x.rotate(-.08);const tw=x.measureText(t).width+24*u;x.fillStyle='#17131c';x.fillRect(-tw/2+3*u,-17*u+3*u,tw,34*u);x.fillStyle='#ffd23f';x.fillRect(-tw/2,-17*u,tw,34*u);x.fillStyle='#17131c';x.textAlign='center';x.fillText(t,0,0);x.restore();
    x.textAlign='right';x.fillStyle='#17131c';x.fillText(ds,w-14*u,h-20*u);x.fillStyle='#e8e2d6';x.fillText(ds,w-16*u,h-22*u);
    this.shot=c.toDataURL('image/png');const a=document.createElement('a');a.href=this.shot;a.download=`la-docta-banda-${d.toISOString().slice(0,10)}.png`;document.body.appendChild(a);a.click();a.remove()},
  hud(){const G=this.G,h=$('#rh');if(G.k==2&&G.ph=='go')return;h.hidden=false;const N=G.ph=='lobby'?G.host?G.rl.length:G.rl.length||1:0,L=G.ph=='go'&&G.k<2?this.field():[],tm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),
      tx=G.ph=='lobby'?`<b>${JG[G.k].n}</b>Jugadores: ${N} de 6. ${G.k==2&&this.rec()?`Récord: oleada ${this.rec().w}. `:''}${G.host?G.rl.length>1?`<button class="b g" data-a="jgo">¡Arrancar!</button>`:'Esperando que se sume alguien.':'Esperando que arranque el que lo armó.'}${G.k==3?`<br><button class="b" data-a="jpose">Pose</button> <button class="b" data-a="jstk">Calco: ${STK[(G.st||0)%STK.length]}</button>`:''}`
      :G.ph=='end'?`<b>Terminó</b>${esc(G.txt)}`
      :G.k==3?`<b>Foto de la banda</b>¡Quietos y sonrían!`
      :G.k==0?`<b>${G.a?'Sos la mancha':'Estás libre'}</b>Libres: ${L.filter(o=>!o.a).length} de ${L.length} · ${tm(Math.max(0,180-G.t))}`
      :`<b>${G.cop?'Sos la cana':G.a?'Estás preso':'Sos chorro'}</b>Paredes: ${new Set(L.filter(o=>!o.cop).flatMap(o=>o.w)).size} de 3 · Presos: ${L.filter(o=>!o.cop&&o.a).length} de ${L.filter(o=>!o.cop).length} · ${tm(Math.max(0,240-G.t))}`;
    if(h._t!=tx){h._t=tx;h.firstElementChild.innerHTML=tx}}};
