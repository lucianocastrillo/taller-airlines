// Jugar con amigos: cada página comparte su estado con quienes la tienen abierta. Todo lo que llega se valida.
const Net={r:null,id:'yo',on:0,av:new Map(),party:'',tk:0,xs:0,xseen:{},inv:null,asked:{},bid:0,wl:{},gs:{},
  async init(){try{const src=window.claude?.use?window.claude:window.LiveRoom;if(!src)return;const r=await src.use('room');if(!r)return;this.r=r;r.onPeers(c=>this.peers(c.peers),()=>{this.on=0;this.r=null;this.clear()});r.onConnection(v=>{this.on=v?1:0;ui.dirty=1},()=>{})}catch(e){}},
  peers(L){const ok=new Set();for(const p of L){if(p.sameTab){this.id=p.peer;continue}if(p.kind!='viewer')continue;const s=clean(p.presence);if(!s)continue;ok.add(p.peer);let a=this.av.get(p.peer);if(!a){a={id:p.peer,x:s.x,z:s.z,rn:1,M:{n:s.n,say:[]},r:.45};this.av.set(p.peer,a);if(mode=='play'){log(s.n+' entró a la ciudad.','y');ui.dirty=1}}
      if(s.b&&a.s&&s.b[0]!=a.s.b?.[0]&&mode=='play'){if(a.a?.root.visible)say(a,s.b[1],4);if(s.b[2]!='p'||s.p&&s.p==this.party)log((s.b[2]=='p'?'[Banda] ':'')+s.n+': '+s.b[1],'y')}
      a.s=s;a.lv=s.lv;a.M.n=s.n;this.feed(a)}
    for(const[id,a]of this.av)if(!ok.has(id)){a.a?.dispose();this.av.delete(id);if(this.duel?.id==id)duelEnd(1);if(mode=='play')log(a.s.n+' se fue.','y');ui.dirty=1}if(ui.cur=='gente')ui.draw()},
  clear(){for(const a of this.av.values())a.a?.dispose();this.av.clear()},
  list(){return[...this.av.values()]},
  feed(a){const s=a.s;if(mode!='play')return;
    // experiencia compartida con la banda cercana
    const o=this.xseen[a.id];if(o!==undefined&&s.xs>o&&this.party&&s.p==this.party&&!T&&dist(a,me)<45)gainXp(Math.min(Math.round((s.xs-o)*.3),need(P.lvl)*.1|0));this.xseen[a.id]=s.xs;
    if(s.gf&&this.gs[a.id]!=s.gf[0]){const f=this.gs[a.id]===undefined;this.gs[a.id]=s.gf[0];if(!f&&me.a.seated&&dist(s,me)<6&&Date.now()-(this.gl||0)>3000){this.gl=Date.now();give(s.gf[1]);log(s.n+' te convidó '+ITEMS[s.gf[1]].n.toLowerCase()+'.','q');AU.fx('coin')}}else if(!s.gf&&this.gs[a.id]===undefined)this.gs[a.id]='';
    if(s.pw){const k=s.pw.join('|');if(a.pk!=k){a.pk=k;const w=W.walls.find(w=>w.id==s.pw[0]);if(w){this.wl[w.id]=s.pw[4]?{d:s.pw[4]}:{t:s.pw[1],c:s.pw[2],f:s.pw[3]};paintWall(w)}}}
    const v=s.v;if(v&&v[0]==this.id&&!this.asked[v[2]]){this.asked[v[2]]=1;if(Date.now()-v[3]<40000){this.inv={k:v[1],id:v[2],from:a.id,n:s.n,t:25,x:v[4]};AU.fx('ok');ui.ask()}}
    if(this.out&&s.y&&s.y[0]==this.id&&s.y[1]==this.out[2]&&!this.out.ok){this.out.ok=1;if(this.out[1]=='d')duelStart(a,this.out[2]);else log(s.n+' se sumó a tu banda.','q')}
    if(this.duel&&this.duel.id==a.id&&s.du&&s.du[0]==this.duel.k){const d=s.du[1]-this.duel.got;if(d>0){this.duel.got=s.du[1];if(this.duel.t<=0)hurtMe(Math.min(d,D.mhp*.22),a,1)}if(s.du[2]&&!this.duel.end)duelEnd(1)}},
  invite(id,k){if(k=='b'&&!this.party)this.party=rid();this.out=[id,k,k=='b'?this.party+'.'+rid():rid(),Date.now()];log('Invitación enviada.')},
  accept(){const v=this.inv;this.inv=null;ui.ask();if(!v)return;const a=this.av.get(v.from);if(!a)return;this.yes=[v.from,v.id];if(v.k=='b'){this.party=v.id.split('.')[0];log('Te sumaste a la banda de '+a.s.n+'.','q')}else duelStart(a,v.id)},
  mates(){return this.party?this.list().filter(a=>a.s.p==this.party):[]},
  tick(dt){if(mode!='play')return;this.tk-=dt;if(this.inv&&(this.inv.t-=dt)<0){this.inv=null;ui.ask()}
    if(this.duel){const d=this.duel;d.age=(d.age||0)+dt;if(d.age>150||dist(d.a,me)>45){ui.banner('Duelo cortado','Sin ganador');Net.lastDu=null;Net.duel=null}else if(d.t>0){const o=Math.ceil(d.t);d.t-=dt;if(Math.ceil(d.t)!=o)ui.banner(d.t>0?String(Math.ceil(d.t)):'¡Dale!','Duelo con '+d.a.s.n)}}
    for(const a of this.av.values()){const s=a.s,same=s.i?T&&s.i[0]==T.id&&s.i[1]==T.fl:!T,v=same&&dist(s,me)<48;if(!v){if(a.a){a.a.dispose();a.a=null}a.x=s.x;a.z=s.z;continue}
      const key=JSON.stringify([s.l,s.w,s.u,s.g,s.c]);if(!a.a||a.key!=key){a.a?.dispose();a.key=key;a.a=new Actor({...s.l,w:s.w});a.a.setWeapon(s.w,s.u);if(s.g)a.a.setWings(s.g);a.a.root.rotation.y=s.f;scene.add(a.a.root)}
      const dx=s.x-a.x,dz=s.z-a.z,l=Math.hypot(dx,dz);if(l>9){a.x=s.x;a.z=s.z}else{const k=Math.min(1,dt*9);a.x+=dx*k;a.z+=dz*k}
      if(s.at!=a.atS){a.atS=s.at;a.a.ck=s.k;a.a.atk=1;a.a.as=3}a.a.seated=s.q<0?'f':s.q>0?'s':0;a.a.sh=s.q;a.a.pose=s.h<=0?'dead':EM[s.e]||'idle';if(s.h>0&&a.a.body.rotation.x<-.5)a.a.body.rotation.x=0;a.hp=s.h;a.mhp=100;a.st=s.h<=0?'down':'';a.a.face=s.f;a.a.root.position.set(a.x,0,a.z);a.a.anim(dt,l>.15?1.25:0)}
    if(!this.r||this.tk>0)return;this.tk=this.r.every?this.r.every(!!T):.1;const l=dressed(),o={v1:3,n:P.name,c:P.cls,lv:P.lvl,l:Object.fromEntries(LK.filter(k=>l[k]).map(k=>[k,l[k]])),w:l.w,u:P.eq.arma?.up||0,g:P.wing||'',x:+me.x.toFixed(1),z:+me.z.toFixed(1),f:+me.a.face.toFixed(1),h:me.dead?0:Math.max(1,Math.round(P.hp/D.mhp*100)),at:me.atN||0,k:me.a.ck,e:Math.max(0,EM.indexOf(me.a.pose)),q:me.a.seated=='f'?-1:me.a.seated?me.a.sh||.5:0,gf:this.gf||null,pw:this.pw||null,p:this.party||null,xs:this.xs,b:this.msg||null,v:this.out&&!this.out.ok&&Date.now()-this.out[3]<40000?[...this.out.slice(0,4)]:null,y:this.yes||null,r:Radio.wire(),du:this.duel?[this.duel.k,Math.round(this.duel.dealt),this.duel.lost?1:0]:this.lastDu||null,i:null,m:null,st:null,ao:null,pl:null,d:null};
    if(T){o.i=[T.id,T.fl,T.t0,T.deaths,T.lv,T.df,RK.indexOf(T.rk)];if(T.host){const pl=[this.id,...mates().map(a=>a.id)];o.pl=pl;o.m=mobs.filter(m=>m.rd).map(m=>{const r=[m.id,MK.indexOf(m.k),Math.round((m.x-RX)*10),Math.round(m.z*10),Math.round(m.f*10),m.st=='dead'?0:Math.ceil(m.hp),m.mhp,m.ac],q=pl.indexOf(m.tp);if(q>=0)r.push(q);return r});o.st=[T.st.txt||'',T.st.done?1:0];o.ao=T.ao}else o.d=T.dmg}
    const j=JSON.stringify(o);if(j!=this.lj){this.lj=j;this.r.presence(o).catch(()=>{})}},
  chat(t,b){this.msg=[++this.bid+'.'+rid(),t.slice(0,80),b?'p':'']}
};
const rid=()=>Math.random().toString(36).slice(2,8);
const LK=['skin','hood','pants','shoe','cap','hat','hair','hairc','chain','mask','shades','beard','bag','print','grill'],HATS=['flat','back','side','beanie','bucket','none'],HAIRS=['short','long','rasta','afro','bun','mohawk','bald'];
function clean(s){try{if(!s||s.v1!==3||!CLASSES[s.c])return null;const num=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):a,col=v=>typeof v=='string'&&/^#[0-9a-f]{6}$/i.test(v),l={};for(const k of LK){const v=s.l?.[k];if(k=='hat')l.hat=HATS.includes(v)?v:'none';else if(k=='hair')l.hair=HAIRS.includes(v)?v:'short';else if(k=='shades'||k=='beard')l[k]=v?1:0;else if(col(v))l[k]=v}
  const str=(v,n)=>typeof v=='string'?v.slice(0,n):'',ar=v=>Array.isArray(v)?v:null,i=ar(s.i),d={};if(s.d&&typeof s.d=='object')for(const k of Object.keys(s.d).slice(0,40))if(Number.isFinite(s.d[k]))d[k]=s.d[k];
  return{n:str(s.n,14)||'Alguien',c:s.c,lv:num(s.lv,1,MAXLV)|0,l,w:Object.values(WTYPE).includes(s.w)?s.w:'bate',u:num(s.u,0,9)|0,g:WINGS[s.g]?s.g:'',x:num(s.x,-300,1100),z:num(s.z,-300,300),f:num(s.f,-10,10),h:num(s.h,0,100),at:num(s.at,0,1e9),e:num(s.e,0,EM.length-1)|0,q:num(s.q,-1,1),gf:ar(s.gf)&&ITEMS[s.gf[1]]?[str(s.gf[0],14),s.gf[1]]:null,pw:ar(s.pw)?[str(s.pw[0],16),str(s.pw[1],8),num(s.pw[2],0,9)|0,num(s.pw[3],0,9)|0,str(s.pw[4],1800)]:null,p:str(s.p,12),xs:num(s.xs,0,1e12),b:ar(s.b)?[str(s.b[0],16),str(s.b[1],80),str(s.b[2],1)]:null,v:ar(s.v)&&['b','d'].includes(s.v[1])?[str(s.v[0],40),s.v[1],str(s.v[2],20),num(s.v[3],0,1e15)]:null,y:ar(s.y)?[str(s.y[0],40),str(s.y[1],20)]:null,r:ar(s.r)&&/^[\w-]{11}$/.test(s.r[0])?[s.r[0],num(s.r[1],1,1e15),s.r[2]?1:0,num(s.r[3],-300,1100),num(s.r[4],-300,300),str(s.r[5],24)]:null,du:ar(s.du)?[str(s.du[0],20),num(s.du[1],0,1e9),s.du[2]?1:0]:null,
    i:i?[str(i[0],20),num(i[1],0,5)|0,num(i[2],1,1e15),num(i[3],0,99)|0,num(i[4],1,40)|0,i[5]?1:0,num(i[6],0,RK.length-1)|0]:null,m:ar(s.m),st:ar(s.st),ao:ar(s.ao),pl:ar(s.pl),d}}catch(e){return null}}

// Duelos: solo si los dos aceptan
function duelStart(a,k){Net.lastDu=null;Net.duel={id:a.id,a,k,dealt:0,got:0,t:3.4};P.hp=D.mhp;P.mp=D.mmp;me.tgt=null;me.auto=0;ui.close()}
function duelEnd(win){const d=Net.duel;if(!d)return;d.end=1;if(!win)d.lost=1;Net.lastDu=[d.k,Math.round(d.dealt),win?0:1];Net.duel=null;me.tgt=null;P.hp=Math.max(P.hp,D.mhp*.5);if(win){P.duels=(P.duels||0)+1;AU.fx('lvl')}else AU.fx('fail');ui.banner(win?'Ganaste el duelo':'Perdiste el duelo',win?'Respeto en la calle':'La próxima será')}
const duelFoe=()=>Net.duel&&Net.duel.t<=0&&Net.duel.a.a?Net.duel.a:null;
