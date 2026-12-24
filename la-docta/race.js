// Carrera de autos: de 2 a 6 amigos, desde el nivel 1, cada uno con un auto prestado que se devuelve al final. No se guarda nada.
// Va en la presencia que ya existe, sin mensajes nuevos: ca es la carrera de quien la arma (id, circuito, largó, cuándo la armó, corredores)
// y cj la de cada corredor (id, controles pasados con la fracción hasta el próximo, tiempo de llegada en ms).
// Quien la arma es el anfitrión, como en las raids: si dos arman a la vez queda la más vieja (o la de id menor) y el otro se suma.
// Después de la largada nadie depende del anfitrión: cada uno cuenta su tiempo y calcula los puestos con lo que ve.
// Los controles son la largada y las cuatro esquinas; una vuelta es pasar los cinco. Se puede chocar a los otros autos.
const CIRC=[
  {n:'La Vuelta del Cacho',z:'Alberdi',v:4,c:[[-144,80],[-144,-16],[-176,-16],[-176,80]]},
  {n:'El Rulo de La Cañada',z:'La Cañada',v:3,c:[[-144,112],[-48,112],[-48,176],[-144,176]]},
  {n:'Gran Premio Nueva Cba',z:'Nueva Córdoba',v:3,c:[[-16,80],[-16,176],[48,176],[48,80]]}];
const RCP=k=>{const[a,b,c,d]=CIRC[k].c;return[[(a[0]+b[0])/2,(a[1]+b[1])/2],b,c,d,a]};
const rtime=s=>Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');
const Race={R:null,asked:{},mk:null,
  // Carreras abiertas que se ven (de otro, esperando corredores)
  lobbies(){return Net.list().filter(a=>a.s.rz&&!a.s.rz[2])},
  can(){return mode=='play'&&!T&&!In.r&&!Net.duel&&!me.dead&&!me.ride&&!this.R&&!Juego.G},
  open(k){if(!this.can())return;const o=this.lobbies()[0];if(o)return this.join(o);if(me.drive)carOut();this.R={id:rid(),host:1,k,ph:'lobby',t0:Date.now(),rl:[Net.id],pr:0,fin:0};ui.close();AU.fx('ok');log(`Armaste una carrera en ${CIRC[k].n}. Esperá que se sumen y largá.`,'q')},
  join(a){if(!this.can()||!a.s.rz)return;if(me.drive)carOut();this.asked[a.s.rz[0]]=1;this.R={id:a.s.rz[0],host:0,hid:a.id,k:a.s.rz[1],ph:'lobby',rl:[],pr:0,fin:0};ui.close();AU.fx('ok');log(`Te anotaste en la carrera de ${a.s.n}. ¡Que no te pasen el trapo!`,'q')},
  // Salir en cualquier momento: devuelve el auto prestado y te deja a un costado, libre.
  quit(m){const R=this.R;if(!R)return;this.R=null;if(this.mk){scene.remove(this.mk);this.mk=null}$('#rh').hidden=true;if(me.drive?.rc){const q=outSpot({x:me.x,z:me.z},me.drive.f);me.drive=null;me.pa=null;me.x=q.x;me.z=q.z;standUp()}if(me.a.pose=='dance')me.a.pose='idle';log(m||'Dejaste la carrera. El auto prestado vuelve a lo de Don Cacho.');ui.dirty=1},
  go(){const R=this.R;if(R?.host&&R.ph=='lobby'&&R.rl.length>1)this.start()},
  // Largada: cada uno en su lugar de la grilla, detrás de la línea, mirando a la primera esquina. Tres segundos quieto.
  start(){const R=this.R,i=Math.max(0,R.rl.indexOf(Net.id)),P0=RCP(R.k),[s,b]=P0,f=Math.atan2(b[0]-s[0],b[1]-s[1]),bk=4+(i>>1)*5.5,sd=i%2?-1.9:1.9,x=s[0]-Math.sin(f)*bk+Math.cos(f)*sd,z=s[1]-Math.cos(f)*bk-Math.sin(f)*sd,q=carFits(x,z,f,'unito')?[x,z,f]:carSpot(x,z,f,'unito');
    standUp();me.auto=0;me.path=[];me.tgt=null;me.goal=null;me.x=q[0];me.z=q[1];me.drive={k:'unito',f:q[2],v:0,vx:0,vz:0,rc:1,m:[1+i%(PAINT.length-1),0,0,0,0]};me.pa=[];me.a.seated='s';me.a.sh=.5;
    Object.assign(R,{ph:'cd',cd:3.5,t:0,n:0,lap:[],fin:0,pr:0,fv:0});ui.close();ui.dirty=1},
  ca(){const R=this.R;return R?.host?[R.id,R.k,R.ph=='lobby'?0:1,R.t0,R.rl]:null},
  cj(){const R=this.R;return R?[R.id,+R.pr.toFixed(2),Math.round(R.fin*1000)]:null},
  md(){return me.drive.m},
  // Los que corren: yo y los que siguen conectados con esta carrera. El que se va sale de la tabla y no frena a nadie.
  field(){const R=this.R,L=[{id:Net.id,n:P.name,pr:R.pr,fin:R.fin}];for(const a of Net.list()){const j=a.s.cj;if(j&&j[0]==R.id&&R.rl.includes(a.id))L.push({id:a.id,n:a.s.n,pr:j[1],fin:j[2]/1000,a})}
    return L.sort((p,q)=>p.fin&&q.fin?p.fin-q.fin:p.fin?-1:q.fin?1:q.pr-p.pr)},
  tick(dt){const R=this.R;if(mode!='play')return;
    // Te invitan a la carrera que se arma, una vez por carrera, estés donde estés.
    if(!R&&this.can()&&!Net.inv)for(const a of this.lobbies())if(!this.asked[a.s.rz[0]]&&a.s.rz[4].length<6){this.asked[a.s.rz[0]]=1;Net.inv={k:'r',id:a.s.rz[0],from:a.id,n:a.s.n,t:25,x:a.s.rz[1]};AU.fx('ok');ui.ask();break}
    if(!R)return;if(T)return this.quit();me.inv=Math.max(me.inv,.5);
    if(R.ph=='lobby'){if(R.host){for(const a of Net.list())if(a.s.cj?.[0]==R.id&&!R.rl.includes(a.id)&&R.rl.length<6)R.rl.push(a.id);R.rl=R.rl.filter(id=>id==Net.id||Net.av.has(id));
        // Dos carreras a la vez: queda la más vieja, como el anfitrión de la raid
        const o=this.lobbies().find(a=>a.s.rz[3]<R.t0||a.s.rz[3]==R.t0&&a.id<Net.id);if(o){this.R=null;this.join(o);return}}
      else{const h=Net.av.get(R.hid),c=h?.s.rz;if(!c||c[0]!=R.id)return this.quit('Se suspendió la carrera: el que la armaba se fue.');R.rl=c[4];if(c[2]){if(R.rl.includes(Net.id))this.start();else return this.quit('La carrera largó sin vos: estaba llena.')}}}
    if(R.ph=='cd'){const o=Math.ceil(R.cd);R.cd-=dt;me.drive.v=me.drive.vx=me.drive.vz=0;if(Math.ceil(R.cd)!=o){ui.banner(R.cd>0?String(Math.ceil(R.cd)):'¡Dale que va!',CIRC[R.k].n);AU.fx(R.cd>0?'click':'horn')}if(R.cd<=0)R.ph='go'}
    if(R.ph=='go'){const P0=RCP(R.k),N=CIRC[R.k].v*5;if(!R.fin){R.t+=dt;const nx=P0[(R.n+1)%5],pv=P0[R.n%5],e=Math.hypot(nx[0]-me.x,nx[1]-me.z);if(e<9){R.n++;AU.fx('coin');if(R.n%5==0){R.lap.push(R.t-(R.lap.reduce((s,v)=>s+v,0)));if(R.n<N)ui.banner('Vuelta '+(R.n/5+1),'La anterior: '+rtime(R.lap.at(-1)))}if(R.n>=N){R.fin=R.t;const p=this.field().findIndex(o=>o.id==Net.id)+1;ui.banner(`¡Llegaste ${p}º!`,rtime(R.fin));AU.fx('lvl')}}
          R.pr=R.n+(R.fin?0:clamp(1-e/(Math.hypot(nx[0]-pv[0],nx[1]-pv[1])||1),0,.99))}
        else me.drive.v*=Math.max(0,1-dt*2);
        // Choques: si otro auto de la carrera se te mete encima, los dos rebotan (cada uno se empuja a sí mismo)
        for(const o of this.field())if(o.a?.s.cr){const dx=me.x-o.a.x,dz=me.z-o.a.z,l=Math.hypot(dx,dz);if(l<2.6&&l>.01){const d=me.drive,ux=dx/l,uz=dz/l,x=me.x+ux*(2.6-l),z=me.z+uz*(2.6-l);if(carFits(x,z,d.f,d.k)){me.x=x;me.z=z}d.vx+=ux*7;d.vz+=uz*7;d.v*=.75;if(time-(R.bt||0)>.5){R.bt=time;AU.fx('hit');puff(me.x-ux*1.3,.8,me.z-uz*1.3,'#ffd23f',8,2,1)}}}
        // Termina cuando llegaron todos los que siguen, o 30 segundos después del primero
        const L=this.field();if(L.some(o=>o.fin)){R.fv+=dt;if(L.every(o=>o.fin)||R.fv>30)this.podium(L)}}
    if(R.ph=='pod'){R.pt-=dt;me.a.face+=dt*7;me.a.pose='dance';if(R.pt<=0)return this.quit('¡Qué carrera! El auto prestado ya volvió a lo de Don Cacho.')}
    // La próxima esquina se ve como una columna de luz
    if(R.ph=='cd'||R.ph=='go'&&!R.fin){const P0=RCP(R.k),nx=P0[(R.n+1)%5];if(!this.mk){this.mk=new THREE.Mesh(new THREE.CylinderGeometry(4,4,14,8,1,true),new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));scene.add(this.mk)}this.mk.position.set(nx[0],7,nx[1])}else if(this.mk){scene.remove(this.mk);this.mk=null}
    this.hud()},
  // Podio: se bajan del auto prestado en la largada, el primero al medio, y bailan dando vueltas como trompos.
  podium(L){const R=this.R,i=L.findIndex(o=>o.id==Net.id);if(i==0&&L.length>1)Rank.add('carr');const[s]=RCP(R.k),q=free(s[0]+([0,-2.4,2.4][i]||0),s[1]+(i>2?3:0));me.drive=null;me.pa=null;me.x=q.x;me.z=q.z;standUp();R.ph='pod';R.pt=10;R.pod=L.map((o,j)=>`${j+1}º ${esc(o.n)} ${o.fin?rtime(o.fin):'(no llegó)'}`);AU.fx('lvl');ui.banner(i==0?'¡Ganaste la carrera!':`Saliste ${i+1}º`,i==0?'Sos el Fangio de La Docta':'Lo importante es el asado de después');ui.dirty=1},
  hud(){const R=this.R,h=$('#rh');h.hidden=false;const L=R.ph=='go'?this.field():[],me1=L.findIndex(o=>o.id==Net.id)+1,
      tx=R.ph=='lobby'?`<b>Carrera: ${CIRC[R.k].n}</b>${R.host?`Corredores: ${R.rl.length} de 6. ${R.rl.length>1?`<button class="b g" data-a="largar">¡Largar!</button>`:'Esperando que se sume alguien.'}`:'Esperando que largue el que la armó.'}`
      :R.ph=='pod'?`<b>Podio</b>${R.pod.join('<br>')}`
      :R.ph=='cd'?`<b>${CIRC[R.k].n}</b>Preparate...`
      :`<b>Puesto ${me1} de ${L.length}</b>Vuelta ${Math.min(CIRC[R.k].v,(R.n/5|0)+1)} de ${CIRC[R.k].v} · ${rtime(R.fin||R.t)}${R.lap.length?' · Mejor vuelta '+rtime(Math.min(...R.lap)):''}`;
    if(h._t!=tx){h._t=tx;h.firstElementChild.innerHTML=tx}}};
