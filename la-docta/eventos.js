// Cosas que pasan en la calle: cada tres minutos y medio, algo distinto cerca. Salen del reloj y de la zona, sin mandar mensajes,
// así los amigos que andan por el mismo lado ven lo mismo en el mismo lugar. Cada uno se lleva lo suyo, una vez por evento.
const EVT={every:210,dur:95,cell:128};
const EVS=[
  {k:'camion',n:'¡Se le cayó la carga a un camión!',d:'Birra, criollos y guita en el piso. Agarrá antes de que lleguen todos',c:'#ffd23f'},
  {k:'cumbia',n:'Cumbia en la esquina',d:'Metete en la ronda y bailá un rato',c:'#ff5a8a'},
  {k:'chorro',n:'¡Se rajan con la guita!',d:'Corré al de la mochila y tocalo. Se cansa',c:'#ff7a3c'},
  {k:'operativo',n:'Operativo en la cuadra',d:'Están buscando roña. Limpiá la cuadra y hay premio',c:'#ff3a2a'},
  {k:'asado',n:'Asado en la vereda',d:'Arrimate a la parrilla y sentate un rato',c:'#ff9a3c'}];
const Evento={e:null,done:-1,
  rnd(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
  free(){return mode=='play'&&!T&&!Race.R&&!Juego.G&&!Net.duel&&!me.dead&&!me.cine&&!me.ride},
  // Lugar del evento de este turno para la zona donde estoy: siempre el mismo para todos los que andan por acá
  plan(slot,cx,cz){const r=this.rnd(slot*7919+cx*131+cz*977),ev=EVS[r()*EVS.length|0];for(let i=0;i<60;i++){const x=Math.round((cx*EVT.cell+(r()-.5)*100-16)/B)*B+16,z=Math.round(cz*EVT.cell+(r()-.5)*100);
      let ok=!roomAt(x,z)&&!(['operativo','quilombo','clasico'].includes(ev.k)&&[[0,0],[7,0],[-7,0],[0,7],[0,-7]].some(([a,b])=>safeAt(x+a,z+b)));for(let a=0;a<8&&ok;a++)if(blocked(x+Math.sin(a*.785)*2.6,z+Math.cos(a*.785)*2.6))ok=0;if(ok)return{ev,x,z,r}}return null},
  start(slot){const cx=Math.round(me.x/EVT.cell),cz=Math.round(me.z/EVT.cell),p=this.plan(slot,cx,cz);this.done=slot;if(!p)return;const e=this.e={...p,slot,t:EVT.dur,p:0,ac:[],mb:[],dr:[],g:new THREE.Group()};e.g.position.set(e.x,0,e.z);scene.add(e.g);const k=e.ev.k;
    const box=(c,x,y,z,a,b,d,ry=0)=>{const m=new THREE.Mesh(S.box,new THREE.MeshToonMaterial({color:c,gradientMap:toonGrad}));m.position.set(x,y,z);m.scale.set(a,b,d);m.rotation.y=ry;m.castShadow=true;e.g.add(m);return m},who=(x,z,pose,look)=>{const a=new Actor(look||rlook(),null);a.pose=pose;a.face=Math.atan2(-x,-z);a.root.position.set(e.x+x,0,e.z+z);scene.add(a.root);e.ac.push(a);return a};
    if(k=='camion'){for(let i=0;i<7;i++)box(i%2?'#c98f52':'#a87440',(e.r()-.5)*4,.45,(e.r()-.5)*4,.8,.6,.6,e.r()*3);const L=['birra','criollo','birra','mate','criollo','agua','cafe'];for(let i=0;i<11;i++){const a=e.r()*6.283,q=1.5+e.r()*3.5,o=i<7?{it:L[i],n:1}:{$:Math.round(8+P.lvl*2*e.r())},d=mkDrop(o,e.x+Math.sin(a)*q,e.z+Math.cos(a)*q);drops.push(d);e.dr.push(d)}}
    if(k=='cumbia'){box('#2b2631',0,.55,0,1.6,1.1,.6);box('#ff9a3c',-.4,.55,.32,.45,.45,.05);box('#ff9a3c',.4,.55,.32,.45,.45,.05);for(let i=0;i<4;i++){const a=i*1.571+.6;who(Math.sin(a)*2.3,Math.cos(a)*2.3,'dance')}}
    if(k=='asado'){box('#5a4a42',0,.45,0,1.8,.8,.8);box('#17131c',0,.9,0,1.9,.08,.9);for(let i=0;i<4;i++)box('#8a3a24',-.6+i*.4,1,0,.28,.12,.5);who(-1.9,.3,'brindar');who(1.9,.2,'laugh');who(.2,-1.8,'wave')}
    if(k=='chorro'){const a=who(0,0,'idle',{...rlook(),hood:'#17131c',bag:'#c8322f',mask:'#17131c'});e.o={x:e.x,z:e.z,f:0,t:0,a,M:{n:'Chorro',say:[]}};e.t=55}
    ui.banner(e.ev.n,`${e.ev.d}. A ${Math.round(Math.hypot(e.x-me.x,e.z-me.z))} pasos`);log(`${e.ev.n} Está marcado en el mapa.`,'q');AU.fx(k=='operativo'||k=='quilombo'||k=='clasico'?'siren':'ok')},
  // Los uniformados aparecen recién cuando llegás: lejos se borrarían
  ops(e){e.sp=1;const lv=Math.max(1,P.lvl);for(let i=0;i<4;i++){const m=mkMob(P.lvl<4?'inspector':pick(['urbano','guardia']),Math.max(1,lv-1),e.x+Math.sin(i*1.571)*2.4,e.z+Math.cos(i*1.571)*2.4,1);m.ev=1;mobs.push(m);e.mb.push(m)}},
  win(t,s){const e=this.e;if(e.won)return;e.won=1;ui.banner(t,s);AU.fx('lvl');ring(me.x,me.z,3,e.ev.c,.7);puff(me.x,1,me.z,[e.ev.c,'#fff','#ffd23f'],26,4,4,.9);PUM.glint(me.x,2,me.z,2.4,'#ffe9a8',.6,1.5);ui.dirty=1;e.t=Math.min(e.t,8)},
  stop(){const e=this.e;if(!e)return;this.e=null;scene.remove(e.g);e.g.traverse(o=>o.material?.dispose());for(const a of e.ac)a.dispose();for(const d of e.dr){const i=drops.indexOf(d);if(i>=0){drops.splice(i,1);scene.remove(d.m)}}
    for(const m of e.mb)if(m.sid)Calle.sid.delete(m.sid);for(const m of e.mb)if(m.st!='dead'){const i=mobs.indexOf(m);if(i>=0){mobs.splice(i,1);m.a?.dispose()}if(me.tgt==m)me.tgt=null}},
  tick(dt){if(mode!='play'){this.stop();return}const s=Date.now()/1000,slot=Math.floor(s/EVT.every),in_=s-slot*EVT.every;
    if(!this.e){if(this.done!=slot&&in_<40&&this.free()&&!me.room&&!ui.cur)this.start(slot);return}
    const e=this.e;if(!this.free()&&(T||Race.R||Juego.G||me.ride))return this.stop();e.t-=dt;if(e.t<=0||Math.hypot(e.x-me.x,e.z-me.z)>170){if(!e.won)log(`Se terminó: ${e.ev.n.replace(/[¡!]/g,'').toLowerCase()}.`);return this.stop()}
    const d=Math.hypot(e.x-me.x,e.z-me.z),k=e.ev.k,near=d<60;e.g.visible=near;for(const a of e.ac){a.root.visible=near;if(near&&a!=e.o?.a)a.anim(dt,0)}
    if((e.rt=(e.rt||0)-dt)<=0&&near&&k!='chorro'){e.rt=1.1;ring(e.x,e.z,k=='operativo'?6:k=='quilombo'||k=='clasico'?10:3.6,e.ev.c,1)}
    if(k=='camion'){if(!e.won&&e.dr.every(q=>!drops.includes(q)))this.win('¡Limpiaste la calle!','No quedó ni una birra')}
    if(k=='cumbia'&&near){if(Math.random()<.2)puff(e.x,1.4,e.z,['#ff5a8a','#25e0c4','#ffd23f'],1,.8,2,1);if(!e.won&&d<3.6&&!me.dead){if(!me.mv&&me.a.pose=='idle'&&me.a.atk<=0)me.a.pose='dance';if(me.a.pose=='dance'&&(e.p+=dt)>7){me.buff({n:'Alta cumbia',dmg:.15,spd:.1,t:180});this.win('¡Qué manera de bailar!','Por 3 minutos pegás más y vas más rápido')}}}
    if(k=='asado'&&near){if(Math.random()<.35)puff(e.x,1.3,e.z,'#a8a0b0',1,.3,1.6,1.4);if(!e.won&&d<3.4&&!me.mv&&!me.dead&&(e.p+=dt)>5){P.hp=D.mhp;P.mp=D.mmp;P.res=Math.max(0,P.res-25);me.buff({n:'Panza llena',def:.12,reg:.004,t:180});this.win('¡Un choripán para el campeón!','Vida y flow al máximo, y aguantás más')}}
    if(k=='operativo'&&!e.sp&&d<33)this.ops(e);if(k=='quilombo'||k=='clasico')Quil.tick(e,d);if(k=='operativo'&&e.sp&&!e.won&&e.mb.every(m=>m.st=='dead')){const $=Math.round(25+P.lvl*8);P.$+=$;give('chapa',2);num(me.x,3.2,me.z,'+$'+$,'#ffd23f',1);this.win('¡Cuadra liberada!',`$${$} y 2 chapas para vos`)}
    if(k=='chorro'){const o=e.o;if(e.won){o.a.pose='laugh';o.a.anim(dt,0);return}const q=Math.hypot(o.x-me.x,o.z-me.z);let mv=0;o.a.root.visible=q<60;
      if(q<13){o.t+=dt;const sp=Math.max(3.4,D.spd*1.02-o.t*.11);if((o.w=(o.w||0)-dt)<=0){o.w=.25;let b=-1e9;for(let i=0;i<16;i++){const a=i*.3927,x=o.x+Math.sin(a)*2.2,z=o.z+Math.cos(a)*2.2;if(blocked(x,z)||blocked(o.x+Math.sin(a)*1.1,o.z+Math.cos(a)*1.1))continue;const v=Math.hypot(x-me.x,z-me.z)+Math.cos(a-o.f)*1.1-(blocked(o.x+Math.sin(a)*4,o.z+Math.cos(a)*4)?1.2:0);if(v>b){b=v;o.f=a}}}
        const x=o.x+Math.sin(o.f)*sp*dt,z=o.z+Math.cos(o.f)*sp*dt;if(!blocked(x,z)){o.x=x;o.z=z;mv=sp/4}else o.w=0;if(Math.random()<.15)puff(o.x,.3,o.z,'#c9b8a0',1,.8,.6,.4)}
      o.a.face=o.f;o.a.root.position.set(o.x,0,o.z);o.a.anim(dt,mv);e.x=o.x;e.z=o.z;if((e.rt-=dt)<=0){e.rt=.7;ring(o.x,o.z,1.2,e.ev.c,.5)}
      if(q<1.5&&!me.dead){const $=Math.round(30+P.lvl*7);P.$+=$;num(o.x,3,o.z,'+$'+$,'#ffd23f',1);puff(o.x,1.3,o.z,['#ffd23f','#c9f58a'],20,3,3,.8);e.t=4;this.win('¡Lo agarraste!',`Le sacaste la mochila: $${$}`)}}}};
