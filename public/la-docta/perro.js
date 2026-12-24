// Tu perro: te sigue, muerde a lo que le pegás y cada tanto desentierra algo. Es de cada personaje (P.dog) y los demás lo ven al lado tuyo.
const PELO=[['Negro y fuego','#4a3426','#1d1618'],['Marrón','#8a5a34','#5a3820'],['Blanco','#efe6d6','#c9b8a0'],['Gris','#8a8790','#4b4854'],['Dorado','#d8a04a','#a87430'],['Manchado','#e8dcc8','#2b2226']],COLLAR=['#c8322f','#25d0b5','#ffd23f','#ff5a8a','#2f6fc4'];
const PNAMES=['Fernet','Choripán','Rocky','Pelusa','Mandioca','Tyson','Cuarteto','Firulais'];
const Perro={me:null,ot:new Map(),
  adopt(){if(P.dog)return;P.dog={n:pick(PNAMES),c:Math.random()*PELO.length|0,k:0,h:100};ui.banner('¡Adoptaste un perro!',P.dog.n+' ya te sigue a todos lados');AU.fx('lvl');save();ui.draw()},
  look:(c,k,w)=>({dog:1,scale:.92,dc:[PELO[c][1],PELO[c][2],COLLAR[k]]}),
  mk(c,k,o){const a=new Actor(this.look(c,k),'can'+c+'.'+k);scene.add(a.root);return{a,x:o.x-1,z:o.z-1,f:0,key:c+'.'+k,M:{n:'',say:[]}}},
  drop(p){p.a.dispose();p.a=null},
  move(p,o,dt,goal,stop){const g=goal||o,d=Math.hypot(g.x-p.x,g.z-p.z);let mv=0;if(d>14){p.x=o.x-1;p.z=o.z-1}else if(d>stop){const s=Math.min(goal?9:Math.max(4,d*2.6),11);p.f=Math.atan2(g.x-p.x,g.z-p.z);let vx=(g.x-p.x)/d*s*dt,vz=(g.z-p.z)/d*s*dt;if(blocked(p.x+vx,p.z+vz)){if(!blocked(p.x+vx,p.z))vz=0;else if(!blocked(p.x,p.z+vz))vx=0;else{p.st=(p.st||0)+dt;vx=vz=0;if(p.st>.8){p.st=0;p.x=o.x;p.z=o.z}}}p.x+=vx;p.z+=vz;mv=s/5}p.a.face=p.f;p.a.root.position.set(p.x,0,p.z);p.a.anim(dt,mv);return d},
  tick(dt){if(mode!='play')return;const hid=me.drive||me.ride||me.cine||Juego.G||Race.R;
    if(P.dog&&!hid){const D0=P.dog,key=D0.c+'.'+D0.k;let p=this.me;if(p&&p.key!=key){this.drop(p);p=null}if(!p)p=this.me=this.mk(D0.c,D0.k,me);p.M.n=D0.n;D0.h=Math.max(0,D0.h-dt*.05);
      let t=me.tgt&&me.tgt.st!='dead'&&me.tgt.a&&!me.tgt.rn?me.tgt:null;if(!t&&!me.safe){let bd=8;for(const m of mobs)if(m.agg&&m.a&&m.st!='dead'&&!m.M.obj){const d=dist(m,me);if(d<bd){bd=d;t=m}}}if(me.dead||t&&dist(t,me)>11)t=null;
      const d=this.move(p,{x:me.x-Math.sin(me.a.face+.7)*1.5,z:me.z-Math.cos(me.a.face+.7)*1.5},dt,t,t?t.r+.9:.7);p.cd=(p.cd||0)-dt;
      if(t&&d<t.r+1.4&&p.cd<=0&&D0.h>0&&t.agg){p.cd=1.15;p.a.atk=1;const h=HS,s=me.shake;hitMob(t,.24,{dog:1,area:1});HS=h;me.shake=s}
      // cada tanto huele algo y lo desentierra
      if(!T&&!me.safe&&D0.h>20&&(p.dg=(p.dg??rnd(60,110))-dt)<=0){p.dg=rnd(90,150);const k=pick(['criollo','mate','chapa','birra','tabaco','$']);say(p,'¡Guau!',2);puff(p.x,.3,p.z,'#6b5a4e',14,2,2.5,.7);if(k=='$'){const m=Math.round(6+P.lvl*2);P.$+=m;num(p.x,1.8,p.z,'+$'+m,'#ffd23f')}else{give(k);num(p.x,1.8,p.z,'+'+ITEMS[k].n,'#8fe0c8')}log(`${D0.n} desenterró ${k=='$'?'unos pesos':ITEMS[k].n.toLowerCase()}.`,'y')}
      if((p.gu=(p.gu??9)-dt)<0){p.gu=rnd(14,34);if(!t)say(p,D0.h<20?'*tiene hambre*':pick(['¡Guau!','*mueve la cola*','Grrr...','*te mira el criollito*']),2)}}
    else if(this.me){this.drop(this.me);this.me=null}
    // los de los demás se mueven acá, sin mandar nada
    const seen=new Set();for(const a of Net.list()){const g=a.s.dg;if(!g||!a.a||a.s.cr||a.s.rd)continue;seen.add(a.id);const key=g[0]+'.'+g[1];let p=this.ot.get(a.id);if(p&&p.key!=key){this.drop(p);p=null}if(!p)this.ot.set(a.id,p=this.mk(g[0],g[1],a));this.move(p,{x:a.x-Math.sin(a.s.f+.7)*1.5,z:a.z-Math.cos(a.s.f+.7)*1.5},dt,null,.7)}
    for(const[k,p]of this.ot)if(!seen.has(k)){this.drop(p);this.ot.delete(k)}},
  win(){const g=P.dog,b=(t,k,v='',c='',off)=>`<button class="b ${c}" data-pe="${k}" data-v="${v}" ${off?'disabled':''}>${t}</button>`;if(!g)return['Perro',`<p>Un callejero te viene siguiendo hace un par de cuadras. Si lo adoptás, te acompaña, muerde a los que te buscan y desentierra cosas.</p><div class="row">${b('Adoptarlo','ad','','g')}</div>`];
    return[esc(g.n),`<p>Te sigue, muerde a lo que le pegás y cada tanto desentierra algo.</p><h3>Panza: ${Math.round(g.h)}%</h3><p>${g.h<20?'Tiene hambre. Sin comer no muerde ni busca.':'Está contento.'}</p><div class="row">${b(`Darle un criollito (tenés ${P.it.criollo||0})`,'eat','','g',!P.it.criollo||g.h>95)}</div><h3>Nombre</h3><div class="row"><input type="text" id="pe-n" maxlength="14" value="${esc(g.n)}" aria-label="Nombre del perro">${b('Cambiar','nm')}</div><h3>Pelo</h3><div class="row">${PELO.map((q,i)=>b(q[0],'c',i,i==g.c?'g':'')).join('')}</div><h3>Collar</h3><div class="row">${COLLAR.map((q,i)=>`<button class="b" data-pe="k" data-v="${i}" aria-label="Collar ${i+1}" style="background:${q};width:46px;outline:${i==g.k?'4px solid #17131c':'none'}"></button>`).join('')}</div>`]},
  act(k,v){const g=P.dog;if(k=='ad')return this.adopt();if(!g)return;if(k=='eat'&&P.it.criollo){P.it.criollo--;g.h=Math.min(100,g.h+40);AU.fx('drink');if(this.me)say(this.me,'¡Guau!',2)}if(k=='nm')g.n=$('#pe-n').value.trim().slice(0,14)||g.n;if(k=='c')g.c=+v;if(k=='k')g.k=+v;save();ui.draw()}};
addEventListener('click',e=>{const b=e.target.closest?.('[data-pe]');if(b&&mode=='play')Perro.act(b.dataset.pe,b.dataset.v)});
