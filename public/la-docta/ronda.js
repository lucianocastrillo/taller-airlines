// La ronda: se sientan en círculo, uno la prende y va pasando de mano en mano para la derecha. Hasta seis; el que se levanta sale y sigue la vuelta.
// La lleva el que la armó (rn: id, lugar, sillas, de quién es el turno, pitadas que quedan); los demás dicen en qué ronda están (rj).
const RON={t:6.5,pit:14,say:['Pasala, no te la dejes','Corré la bola, culiado','Uh, tremendo...','¿Quién trajo bizcochitos?','Me agarró hambre','Qué linda noche, che','No la babees','¿De qué estábamos hablando?','Ta fuerte, eh']};
const Ronda={R:null,last:-1,
  lobbies(){return Net.list().filter(a=>a.s.rn&&a.a)},
  can(){return mode=='play'&&!T&&!Net.duel&&!me.dead&&!me.drive&&!me.ride&&!this.R&&!Race.R&&!Juego.G},
  start(){if(!this.can())return;const o=this.lobbies().find(a=>Math.hypot(a.s.rn[1]-me.x,a.s.rn[2]-me.z)<9);if(o)return this.join(o);if(!P.it.porro)return log('Te falta un porro para armar la ronda. Con flores lo enrolás en Junta.','w');
    const f=me.a.face,q=free(me.x+Math.sin(f)*1.9,me.z+Math.cos(f)*1.9);P.it.porro--;this.R={id:rid(),host:1,x:+q.x.toFixed(1),z:+q.z.toFixed(1),s:[Net.id,'','','','',''],n:0,w:0,left:RON.pit,t:RON.t+2};this.sit(0);ui.close();AU.fx('ok');log('Armaste la ronda. El que se acerque puede sentarse con E.','q');say(me,'¿Quién se prende?',3)},
  join(a){if(!this.can())return;const r=a.s.rn;if(!r[3].includes(''))return log('La ronda está completa.');this.R={id:r[0],host:0,hid:a.id,x:r[1],z:r[2],s:r[3],n:r[4],w:r[5],left:r[6],t:0,wait:6};ui.close();AU.fx('ok');log('Te sumaste a la ronda de '+a.s.n+'.','q')},
  sit(i){const R=this.R,a=i*1.0472;R.me=i;me.path=[];me.tgt=null;me.auto=0;let x=R.x+Math.sin(a)*1.9,z=R.z+Math.cos(a)*1.9;if(blocked(x,z)){const q=free(x,z);x=q.x;z=q.z}me.seat=null;me.job=null;me.x=x;me.z=z;me.a.seated='f';me.a.pose='floor';me.a.face=Math.atan2(R.x-x,R.z-z)},
  leave(m){const R=this.R;if(!R)return;this.R=null;if(this.j)this.j.visible=false;if(me.a.seated=='f')standUp();if(m)log(m)},
  // Lo que ve todo el mundo: la ronda en la que estoy o la que tengo cerca
  view(){const R=this.R;if(R)return R;const a=this.lobbies()[0];return a?{x:a.s.rn[1],z:a.s.rn[2],s:a.s.rn[3],n:a.s.rn[4],w:a.s.rn[5],id:a.s.rn[0]}:null},
  who(id){return id==Net.id?me:Net.av.get(id)},
  rn(){const R=this.R;return R?.host?[R.id,R.x,R.z,R.s,R.n,R.w,R.left]:null},
  next(R){for(let i=1;i<=6;i++){const k=(R.w+i)%6;if(R.s[k])return k}return R.w},
  hit(){P.res=clamp(P.res+4,0,100);me.buff({n:'Ronda',xp:.1,reg:.012,spd:-.08,haze:'g',t:60});me.a.pose='fumar';me.emT=0;AU.n?.(AU.c?.currentTime||0,.7,.12,1800,.6);emit('ronda')},
  tick(dt){const R=this.R;if(mode!='play')return;
    if(R){if(!this.stay())return this.leave('Saliste de la ronda.');
      if(R.host){for(let i=0;i<6;i++){const id=R.s[i];if(id&&id!=Net.id){const a=Net.av.get(id);if(!a||a.s.rj!=R.id){if((R['g'+i]=(R['g'+i]||0)+dt)>5){R.s[i]='';R['g'+i]=0;if(R.w==i){R.w=this.next(R);R.n++;R.t=RON.t}}}else R['g'+i]=0}}
          for(const a of Net.list())if(a.s.rj==R.id&&!R.s.includes(a.id)){const i=[3,1,4,2,5].find(k=>!R.s[k]);if(i){R.s[i]=a.id;log(a.s.n+' se sentó en la ronda.','y');R.left=Math.min(20,R.left+3)}}
          if((R.t-=dt)<=0){R.t=RON.t;R.left--;if(R.left<=0){const n=R.s.filter(Boolean).length;if(n>1)me.buff({n:'Alta ronda',xp:.1,def:.08,t:300});return this.leave(n>1?'Se apagó la tuca. Qué ronda, eh.':'Se apagó la tuca.')}R.w=this.next(R);R.n++}}
      else{const a=Net.av.get(R.hid),r=a?.s.rn;if(!r||r[0]!=R.id){if(R.me!=null&&(R.lost=(R.lost||0)+dt)<1.5)return;const n=R.s.filter(Boolean).length;if(R.me!=null&&n>1&&R.left<=2)me.buff({n:'Alta ronda',xp:.1,def:.08,t:300});return this.leave(R.left<=2?'Se apagó la tuca. Qué ronda, eh.':'Se cortó la ronda.')}R.lost=0;Object.assign(R,{s:r[3],n:r[4],w:r[5],left:r[6]});const i=R.s.indexOf(Net.id);if(i<0){if((R.wait-=dt)<0)return this.leave('La ronda está completa.')}else if(R.me!=i)this.sit(i)}
      // me tocó: una pitada; cuando pasa, algún comentario
      if(R.me!=null&&R.n!=R.seen){const was=R.seenW;R.seen=R.n;R.seenW=R.w;if(R.w==R.me){this.hit();ui.banner('Te toca','Dale una pitada y pasala')}else{if(me.a.pose=='fumar')me.a.pose=Math.random()<.3?'laugh':'floor';me.rlt=1.8;if(was==R.me&&Math.random()<.7||Math.random()<.18)say(me,pick(RON.say),2.6)}}
      if(me.rlt>0&&(me.rlt-=dt)<=0&&me.a.pose=='laugh')me.a.pose='floor'}
    this.draw(dt)},
  stay(){const R=this.R;return me.a.seated=='f'&&!me.dead&&!T&&!me.drive||R.me==null},
  // El porro va por el aire de mano en mano, con la brasa prendida y humo
  draw(dt){const R=this.view();if(!R||Math.hypot(R.x-me.x,R.z-me.z)>40){if(this.j)this.j.visible=false;return}
    if(!this.j){const g=this.j=new THREE.Group(),m=(c,y,r,h,b)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.8,h,8),b?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshToonMaterial({color:c,gradientMap:toonGrad}));o.position.y=y;g.add(o)};m('#f4efe4',0,.055,.42);m('#c98f52',-.24,.05,.1);m('#ff6a2a',.24,.062,.07,1);scene.add(g)}
    this.j.visible=true;if(this.k!=R.id+R.n){this.k=R.id+R.n;this.from=this.pos?{...this.pos}:null;this.pt=0}this.pt+=dt;const w=this.who(R.s[R.w]);if(!w){this.j.visible=false;return}
    const f=w==me?me.a.face:w.s.f,u=Math.min(1,this.pt/.7),e=u*u*(3-2*u),hx=w.x+Math.sin(f)*.42,hz=w.z+Math.cos(f)*.42,puffing=this.pt>1&&this.pt<3.6,hy=puffing?.98:.72,p=this.pos=this.from&&u<1?{x:this.from.x+(hx-this.from.x)*e,y:.8+Math.sin(e*3.14)*.45,z:this.from.z+(hz-this.from.z)*e}:{x:hx,y:hy,z:hz};
    this.j.position.set(p.x,p.y,p.z);this.j.rotation.set(1.2,f,u<1?e*6.28:0);if(u<1&&this.from)PUM.sparks(p.x,p.y,p.z,'#ff9a3c',1,1,0,0,.6);if(Math.random()<.16)puff(p.x,p.y+.1,p.z,'#c9c3cf',1,.15,.7,1.6);
    if(this.pt>3.4&&this.pt<4.8&&Math.random()<.5)puff(w.x+Math.sin(f)*.5,1.15,w.z+Math.cos(f)*.5,['#d8d2de','#b8b0c0'],2,.5,.7,1.9)},
  near(){if(this.R||!this.can())return null;const a=this.lobbies().find(a=>Math.hypot(a.s.rn[1]-me.x,a.s.rn[2]-me.z)<4.2);return a?{k:'ronda',o:a,t:a.s.rn[3].includes('')?'Sumarse a la ronda':'La ronda está completa'}:null},
  row(){const b=(t,k,c='',off)=>`<button class="b ${c}" data-ro="${k}" ${off?'disabled':''}>${t}</button>`,R=this.R,L=this.lobbies()[0];return`<h3>La ronda</h3><p>Se sientan en círculo y va pasando de mano en mano. Hasta seis. Gastás un porro del que la arma, y en grupo ganan 10% más de experiencia.</p><div class="row">${R?b('Levantarme','off'):L?b('Sumarme a la de '+esc(L.s.n),'on','g'):b(`Armar la ronda (tenés ${P.it.porro||0})`,'on','g',!P.it.porro)}</div>`}};
addEventListener('click',e=>{const b=e.target.closest?.('[data-ro]');if(!b||mode!='play')return;if(b.dataset.ro=='off'){Ronda.leave('Saliste de la ronda.');ui.draw()}else{const a=Ronda.lobbies()[0];a?Ronda.join(a):Ronda.start()}});
