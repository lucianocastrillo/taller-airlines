// Las pesadas: merca y heroína. Ficción de barrio y sin premio: el efecto dura poco, después cobra, engancha, y mezclar te puede dejar tirado en la vereda.
// No se muestra ni se explica cómo se toma nada: un corte a negro o un gesto, y lo que se ve es lo que te hace.
// P.eg={m,h: qué tan enganchado estás (0 a 100), u: minutos jugados desde la última, n: charlas en la parroquia, l: segundos limpios}
const Engan={pu:0,ov:0,ne:0,
  st(){return P.eg=P.eg||{m:0,h:0,u:0,n:0,l:0}},
  max(){const s=this.st();return Math.max(s.m,s.h)},
  act:n=>buffs.find(b=>b.n==n),
  txt(k){const v=this.st()[k];return v<8?'':v<35?'Le estás agarrando el gusto':v<65?'Enganchado':'Muy enganchado'},
  usa(k){const s=this.st(),pl=this.act('Planchado'),ac=this.act('Acelerado'),a=this._pl,mix0=a.pl&&k=='hero'||a.pl&&k=='merca'||a.ac&&k=='hero';s.u=0;s.l=0;
    if(k=='merca'){s.m=Math.min(100,s.m+11);this.ris=(a.ac?.16:.02)+(mix0?.3:0)}else{s.h=Math.min(100,s.h+21);this.ris=(a.pl?.55:.06)+(mix0?.25:0)+(P.res>70?.15:0)}
    standUp0:{if(me.drive||me.ride||me.a.seated)break standUp0;me.path=[];me.a.pose=k=='merca'?'merca':'hero';me.a.ak='';me.emT=k=='merca'?2.6:3.4}
    if(k=='hero')this.ne=1;this.pu=0;AU.on&&k=='merca'&&[.5,.95].forEach(t=>setTimeout(()=>{if(AU.on&&AU.c)AU.n(AU.c.currentTime,.22,.09,3200,1.4,'highpass')},t*1000));
    if(!s['a'+k]){s['a'+k]=1;log(k=='merca'?'El corazón a mil. Esto se cobra después.':'Todo se apaga un poco. No mezcles con nada.','w')}
    if(Math.random()<this.ris)this.mal=k=='hero'?5:7},
  // Se te va la mano: te caés, y te encuentra la ambulancia
  sobre(){if(this.ov||me.dead||T)return;this.ov=.001;this.hab=0;me.path=[];if(me.drive)carOut();if(me.ride)rideOut();standUp();me.a.pose='dead';me.inv=12;AU.fx('hurt')},
  sale(){const c=Math.min(P.$,300+P.lvl*20);P.$-=c;this.ov=0;for(const n of['Acelerado','Planchado'])for(let i=buffs.length;i--;)if(buffs[i].n==n)buffs.splice(i,1);P.hp=Math.max(1,D.mhp*.15);P.res=100;me.a.pose='idle';me.inv=5;me.buff({n:'Hecho mierda',dmg:-.35,spd:-.3,as:-.25,t:60});calc();ui.banner('Te trajeron de vuelta','Un vecino llamó a la ambulancia. Otra vez capaz no hay nadie');if(c)log(`La guardia te salió ${money(c)}. En la parroquia de Alta Córdoba hablan con cualquiera, sin preguntar.`.replace('Alta Córdoba',ZONES.vicente?.n||'San Vicente'),'w');save();ui.dirty=1},
  charla(){const s=this.st();s.n=(s.n||0)+1;if(this.max()<8)return say2('Nelly','Vos estás bien. Quedate a tomar un mate igual.');const c=P.cdn=P.cdn||{},l=90-(Date.now()-(c.nelly||0))/1000;if(l>0)return log('Nelly está con otra persona. Esperá un ratito.');c.nelly=Date.now();
    job('Hablando con Nelly',5,'sit',()=>{s.m=Math.max(0,s.m-38);s.h=Math.max(0,s.h-34);s.l=1;for(let i=buffs.length;i--;)if(/^(Abstinencia|Bajón|Hecho mierda)$/.test(buffs[i].n))buffs.splice(i,1);me.a.pose='idle';me.buff({n:'Aguantando',reg:.006,t:180});log(this.max()<8?'Nelly: "Mirate. Hoy estás acá, y es un montón."':pick(['Nelly: "Un día a la vez. Mañana te guardo una silla."','Nelly: "No me debés nada. Volvé cuando te cueste."','Nelly: "Mi hijo no llegó a esta silla. Vos sí."']),'q');save();ui.dirty=1})},
  tick(dt){const d=this.el||(this.el=document.body.appendChild(Object.assign(document.createElement('div'),{id:'eg'})));if(mode!='play'||!P){d.style.opacity=0;this.ov=0;this.mal=0;return}const s=this.st(),ac=this.act('Acelerado'),pl=this.act('Planchado');
    this._pl={pl:!!pl,ac:!!ac};if(this.mal>0&&(this.mal-=dt)<=0&&!In.gira)this.sobre();
    // los minutos cuentan jugando. Sin consumir baja solo, pero antes aparece la abstinencia
    s.u+=dt/60;const q=dt/60*(s.u>4?.9:.25);s.m=Math.max(0,s.m-q);s.h=Math.max(0,s.h-q*.8);
    if(!ac&&!pl&&!T&&s.u>(s.h>35?2.5:4)&&this.max()>35&&!this.act('Abstinencia')&&!this.act('Aguantando')&&(this.at=(this.at??20)-dt)<=0){this.at=s.h>65?50:90;me.buff({n:'Abstinencia',dmg:-.18,spd:-.14,as:-.12,t:35});log(pick(['Te tiemblan las manos. El cuerpo te pide.','Transpirás frío y no hace calor.','Te duele todo. Se pasa, pero hoy no.']),'w')}
    if(s.l>0&&this.max()<8){s.l=0;log('Estás limpio. Costó.','q')}
    // fin del efecto
    if(this.a0&&!ac&&!this.ov){me.buff({n:'Bajón',dmg:-.3,spd:-.22,as:-.2,t:26});log('Se fue de golpe. Te quedó la mandíbula dura y la cabeza en cualquier lado.','w')}if(this.h0&&!pl&&!this.ov)log('Volvés de a poco. Todo hace más ruido que antes.','w');this.a0=!!ac;this.h0=!!pl;
    // lo que se ve y se escucha
    let o=0,bg='';const ab=this.act('Abstinencia');
    if(this.ov){this.ov+=dt;me.inv=5;me.path=[];for(const k in keys)keys[k]=0;const t=this.ov;o=Math.min(1,t/3.4);bg=`radial-gradient(circle at 50% 50%,rgba(4,3,6,${Math.min(1,t/3.2)}) 0%,#040306 ${Math.max(8,70-t*22)}%)`;if(t>6.2)this.sale()}
    else{this.ne=Math.max(0,this.ne-dt*.42);const u=this.pu+=dt*(ac?2.5:.95),b=Math.max(0,Math.sin(u*6.283))**6;
      if(this.ne>0){o=1;bg=`rgba(4,3,6,${Math.min(1,this.ne*1.6)})`}
      else if(pl){const e=Math.min(1,pl.t/4,(pl.T-pl.t)/3),c=.5+.5*Math.sin(time*.5);o=e;bg=`radial-gradient(ellipse at 50% ${54+c*4}%,rgba(70,38,16,.1) ${16+c*10}%,rgba(20,10,8,.62) 62%,rgba(6,4,6,.95) 100%)`}
      else if(ac){const e=Math.min(1,ac.t/3,(ac.T-ac.t)/1);o=e;bg=`radial-gradient(ellipse at 50% 50%,rgba(255,255,255,${.03+b*.05}) 30%,rgba(150,20,24,${.1+b*.2}) 78%,rgba(20,4,8,${.5+b*.2}) 100%)`}
      else if(ab){o=.8;bg=`radial-gradient(ellipse at 50% 50%,transparent 40%,rgba(40,52,44,${.45+.12*Math.sin(time*2.3)}) 100%)`}
      // latido
      if((ac||pl||this.mal>0)&&AU.on&&AU.c){const k=Math.floor(u);if(k!=this.uk){this.uk=k;const t=AU.c.currentTime;AU.o(52,t,.12,.16,'sine',40);AU.o(46,t+.16,.12,.11,'sine',36)}}}
    d.style.background=bg;d.style.opacity=o;
    me.a.pla=pl?Math.min(1,(pl.T-pl.t)/3,pl.t/3):0;me.a.ace=ac||ab?1:0},
  // la cámara: acelerado respira rápido y se abre; planchado se hamaca y cabecea
  cam(dt){if(mode!='play'||me.cine)return;const ac=this.act('Acelerado'),pl=this.act('Planchado'),ab=this.act('Abstinencia');if(pl){const e=me.a.pla||0,t=time;cam.rotateZ(Math.sin(t*.55)*.055*e);cam.rotateX((Math.sin(t*.37)*.03-Math.max(0,Math.sin(t*.31))**8*.22)*e);cam.fov-=3*e}if(ac){cam.fov+=5+Math.max(0,Math.sin(this.pu*6.283))**6*1.6;cam.rotateZ(Math.sin(time*19)*.0022)}if(ab){cam.rotateX(Math.sin(time*23)*.002);cam.rotateZ(Math.sin(time*17)*.003)}if(ac||pl||ab){cam.updateProjectionMatrix();cam.updateMatrixWorld()}},
  // el cuerpo: cabeza que se cae, hombros vencidos y manos sueltas; o mandíbula y dedos que no paran
  cuerpo(A){if(!A.head||A.pose=='dead')return;const p=A.pla||0;if(p>0){const t=A.rg?.t||time,c=Math.max(0,Math.sin(t*.62))**3;A.head.rotation.x+=(.34+.42*c)*p;A.head.rotation.z+=Math.sin(t*.4)*.16*p;if(A.chest)A.chest.rotation.x+=(.16+.12*c)*p;if(A.torso)A.torso.rotation.z+=Math.sin(t*.7)*.05*p;if(!A.ak)for(const k of['elbL','elbR'])if(A[k])A[k].rotation.x*=1-.7*p}
    if(A.ace){const t=time;A.head.rotation.y+=Math.sin(t*3.1)*.08+Math.sin(t*7.7)*.03;A.head.rotation.x+=Math.sin(t*9)*.012;for(const k of['wriL','wriR'])if(A[k]&&!A.ak)A[k].rotation.x+=Math.sin(t*24+(k=='wriL'?1:0))*.05}}};
const say2=(n,t)=>log(`${n}: "${t}"`,'q');
{const{mano:M,mk}=Actua,na=M(.02,.88,.28,.9,.2);
 // se da vuelta un segundo, se pasa la mano por la nariz y sacude la cabeza
 Actua.C.merca=mk(2.6,[[0,{m:['puno','abierta']}],[.35,{r:na,h:[.34,.3,.1],b:[.03,-.05,.5,.14,.03,.2]},'o'],[.55,{r:na,h:[.1,.24,.05]}],[.8,{r:na,h:[.3,.2,0]}],[1.0,{r:na,h:[-.18,.1,-.05],b:[.03,0,.3,-.1,.03,.1]},'k'],[1.35,{r:M(.3,.6,.34,.9,.3),h:[-.1,-.3,.12]}],[1.6,{h:[.04,.3,-.1]}],[1.85,{h:[0,-.16,.05]}],[2.6,{r:0,h:0,b:0,m:'abierta'}]]);
 // no se muestra: la pantalla va a negro y al volver el cuerpo se afloja
 Actua.C.hero=mk(3.4,[[0,{m:['abierta','abierta']}],[1.2,{b:[0,-.16,0,.3,.03,0],h:[.5,0,.1]}],[2.4,{b:[.04,-.1,0,.16,.05,0],h:[.62,.1,-.14]}],[3.4,{b:[0,-.03,0,.06,0,0],h:[.4,0,0]}]]);
 EM.push('merca','hero');
 const oc=Ojos.clips;Ojos.clips=function(){const V=[.5,.35,0];return{...oc.call(this),merca1:mk(2.6,[[0,{r:M(.5,.3,.5,.7,.26),l:M(.5,.2,.4,.7),w:V,m:['puno','abierta']}],[.35,{r:M(.13,.84,.5,1,.2),w:[.3,.2,0]},'o'],[.95,{r:M(.1,.86,.48,1,.2)}],[1.25,{r:M(.4,.5,.6,.8,.26),w:V}],[2.6,{r:M(.5,.3,.5,.7)}]])}};Primera.C=null;
 const cu=Ojos.cual;Ojos.cual=function(){return me.a.ak=='merca'?['merca1',me.a.a_t]:cu.call(this)};
 const u0=use;use=function(k){const n=P.it[k]||0;if((k=='merca'||k=='hero')&&(Engan.ov||Engan.mal>0))return log('Pará. El cuerpo no da más.','w');const r=u0(k);if((k=='merca'||k=='hero')&&(P.it[k]||0)<n)Engan.usa(k);return r};
 const t0=Hogar.tick;Hogar.tick=function(dt){Engan.tick(dt);return t0.call(this,dt)};
 const r0=FX.render;FX.render=function(...a){Engan.cam();return r0.apply(this,a)};
 const o0=Rig.one;Rig.one=function(A,dt){o0.call(this,A,dt);if(A.pla||A.ace)Engan.cuerpo(A)};
 // en la mochila dice cómo venís
 const v0=WIN.vices;WIN.vices=function(){const r=v0.call(this),s=Engan.st(),L=[['m','Merca'],['h','Heroína']].filter(([k])=>Engan.txt(k));if(L.length)r[1]=`<div class="st" style="min-height:52px"><span>${L.map(([k,n])=>`<b>${n}</b>: ${Engan.txt(k).toLowerCase()} (${Math.round(s[k])}%)`).join('<br>')}<br><small>En El Ropero de la Parroquia, Nelly habla con cualquiera. Cada charla baja bastante.</small></span><button class="b g" data-nely="1">Marcar en el mapa</button></div>`+r[1];return r};
 addEventListener('click',e=>{if(!e.target.closest?.('[data-nely]')||mode!='play')return;const d=In.D.find(d=>d.k=='l'&&LUG[d.i]?.n.includes('Parroquia'));if(!d)return;P.gm={x:+d.x.toFixed(1),z:+d.z.toFixed(1),n:'La parroquia'};ui.close();AU.fx('ok');log('Te marqué la parroquia en el mapa.','q')});
 const f0=In.b_feria;In.b_feria=function(){f0.call(this);if(LUG[this.r.i]?.n.includes('Parroquia')){this.npc('Nelly',7.6,-1.4,{hood:'#7a8a9a',pants:'#4a4a52',hat:'none',hair:'bun',hairc:'#b8b4b0',fem:1,top:'buzo',chain:0},['Pasá, hay mate','Acá nadie te pregunta de dónde venís','La ropa es lo de menos. Sentate'],{f:-1.2});this.at(7.2,-.6,'Hablar con Nelly de lo que te pasa',()=>Engan.charla())}};
 document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'#eg{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:3}'}))}
IC.merca='<path d="M9 4h16l-3 7q7 6 5 14-2 6-10 6T7 25q-2-8 5-14z"/>';IC.hero='<path d="M17 2q12 14 9 21-3 8-9 8t-9-8Q5 16 17 2z"/>';Object.assign(ICC,{merca:'#e8e2d6',hero:'#8a5a3a'});
