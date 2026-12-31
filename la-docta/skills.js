// Habilidades que pegan fuerte: anticipación, grafiti propio en el piso, escombros, temblor, empujón y sonido
// sintetizado de cada una; la definitiva de cada clase (cámara, cámara lenta y cartel) y las marcas de los combos.
// Cada habilidad tiene su dibujo (SHP[i]) en el color de su clase, así se reconoce sin sonido. En Baja se dibuja
// sin rocío de aerosol y con menos partículas.
const SKC={pesado:'#ff9a3c',grafitero:'#ff3fa4',mc:'#ffd23f',skater:'#25e0c4'};
const SHP=[
  // 0 flecha
  c=>{c.moveTo(30,128);c.lineTo(200,128);c.moveTo(150,70);c.lineTo(214,128);c.lineTo(150,186)},
  // 1 espiral
  c=>{for(let a=0;a<14;a+=.2){const r=8+a*7.5,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;a?c.lineTo(x,y):c.moveTo(x,y)}},
  // 2 escudo
  c=>{c.moveTo(128,24);c.lineTo(214,56);c.quadraticCurveTo(210,180,128,232);c.quadraticCurveTo(46,180,42,56);c.closePath()},
  // 3 estrella
  c=>{for(let k=0;k<11;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?44:108;c.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}},
  // 4 corona
  c=>{c.moveTo(30,200);c.lineTo(46,70);c.lineTo(90,130);c.lineTo(128,40);c.lineTo(166,130);c.lineTo(210,70);c.lineTo(226,200);c.closePath()},
  // 5 esténcil: rombo cortado
  c=>{c.moveTo(128,20);c.lineTo(236,128);c.moveTo(220,150);c.lineTo(150,220);c.moveTo(106,220);c.lineTo(20,128);c.moveTo(36,106);c.lineTo(106,36)},
  // 6 rosquilla doble
  c=>{c.moveTo(220,128);c.arc(128,128,92,0,7);c.moveTo(170,128);c.arc(128,128,42,0,7)},
  // 7 cruz
  c=>{c.moveTo(40,40);c.lineTo(216,216);c.moveTo(216,40);c.lineTo(40,216)},
  // 8 rayo
  c=>{c.moveTo(150,16);c.lineTo(70,132);c.lineTo(140,124);c.lineTo(96,240);c.lineTo(190,108);c.lineTo(122,116);c.closePath()},
  // 9 ondas
  c=>{for(const r of[40,72,104]){c.moveTo(128+r*Math.cos(-2.4),128+r*Math.sin(-2.4));c.arc(128,128,r,-2.4,-.7)}for(const r of[40,72,104]){c.moveTo(128+r*Math.cos(.7),128+r*Math.sin(.7));c.arc(128,128,r,.7,2.4)}},
  // 10 definitiva: sol de grafiti con doce puntas y ojo
  c=>{for(let k=0;k<25;k++){const a=k*Math.PI/12,r=k%2?70:122;c.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}c.closePath();c.moveTo(164,128);c.arc(128,128,36,0,7)}];
const SKX={tex:{},decals:[],kb:[],slow:0,zoom:0,fired:{},combos:0,
  col(){return SKC[P.cls]||'#ffd23f'},
  // Textura del grafiti: contorno negro grueso (como los dibujos del juego), color de la clase encima y rocío
  texture(i,cls,q){const key=i+cls+q;if(this.tex[key])return this.tex[key];const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d'),col=SKC[cls]||'#ffd23f';
    c.lineCap=c.lineJoin='round';if(q){c.fillStyle=col;for(let k=0;k<(i==10?260:140);k++){const a=Math.random()*7,r=60+Math.random()*68;c.globalAlpha=Math.random()*.6;c.beginPath();c.arc(128+Math.cos(a)*r,128+Math.sin(a)*r,1+Math.random()*3.5,0,7);c.fill()}
      c.globalAlpha=.8;c.strokeStyle=col;c.lineWidth=3;for(let k=0;k<10;k++){const a=k*.628+i,r=96;c.beginPath();c.moveTo(128+Math.cos(a)*r,128+Math.sin(a)*r);c.lineTo(128+Math.cos(a)*(r+26),128+Math.sin(a)*(r+26));c.stroke()}c.globalAlpha=1}
    const p=()=>{c.beginPath();SHP[i%SHP.length](c)};p();c.strokeStyle='#17131c';c.lineWidth=i==10?30:26;c.stroke();p();c.strokeStyle=col;c.lineWidth=i==10?16:13;c.stroke();if(i==10||i==2||i==8){c.globalAlpha=.35;c.fillStyle=col;c.fill();c.globalAlpha=1}
    const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.LinearFilter;return this.tex[key]=t},
  decal(i,x,z,r,a,cls=P.cls,life=1.3){const q=OPT.q>0,m=new THREE.Mesh(this.pg||(this.pg=new THREE.PlaneGeometry(1,1)),new THREE.MeshBasicMaterial({map:this.texture(i,cls,q),transparent:true,depthWrite:false,side:THREE.DoubleSide}));
    m.rotation.set(-1.571,0,a||0);m.position.set(x,.28+this.decals.length*.002,z);scene.add(m);this.decals.push({m,r:r*2,t:q?life:life*.7,T:q?life:life*.7});if(this.decals.length>14){const o=this.decals.shift();scene.remove(o.m);o.m.material.dispose()}},
  // Anticipación corta: aro que se cierra sobre el jugador, chispas y un sonido que sube. Después sale el golpe.
  wind(i,s,go){const c=this.col(),w=s.k=='ult'?.3:['buff','heal'].includes(s.k)?0:.14;if(w){const o=ring(me.x,me.z,s.k=='ult'?5:2.4,c,w);o.inv=1;puff(me.x,1,me.z,c,OPT.q?8:3,1.2,1.5,w+.1);this.snd(i,s,1)}
    me.a.atk=1;if(!w)return go();setTimeout(()=>{if(mode=='play'&&!me.dead)go()},w*1000)},
  // Impacto: grafiti propio, escombros, chispas, temblor, enemigos revoleados y su sonido
  hit(i,s,x,z,r,a){const q=OPT.q,c=this.col();me.kc=[(me.kc?.[0]||0)+1,i,+x.toFixed(1),+z.toFixed(1),+r.toFixed(1),+(a||0).toFixed(2)];this.fired[i]=(this.fired[i]||0)+1;this.decal(i,x,z,Math.max(1.6,r),a);PUM.skill(s,x,z,r,c);
    puff(x,.3,z,['#6b5a4e','#9a8a7a','#3a2f2a',c],q?22:8,4.5,3.4,.75);puff(x,1,z,[c,'#fff3dc'],q?16:6,6,2,.35);if(q>1)puff(x,.2,z,'#cfc3b4',10,2,.6,1.1);
    if(OPT.shake)me.shake=Math.min(.5,me.shake+.1+.025*Math.min(6,s.m||1));this.snd(i,s);
    if(!['buff','heal'].includes(s.k))for(const m of near(r+.5,{x,z}))this.throw(m,x,z,s.push?1.6:1)},
  throw(m,x,z,k=1){if(m.M.boss||m.M.obj||m.rn||(m.rd&&!T?.host)||m.st=='dead')return;let dx=m.x-x,dz=m.z-z,l=Math.hypot(dx,dz);if(l<.2){dx=m.x-me.x;dz=m.z-me.z;l=Math.hypot(dx,dz)||1}this.kb=this.kb.filter(o=>o.m!=m);this.kb.push({m,vx:dx/l*6*k,vz:dz/l*6*k,t:.32,T:.32})},
  // Combo: la marca se gasta y se nota
  mark(m,k){if(m.st=='dead')return;m.mk={k,t:5};if(T&&m.id){const L=(me.mks||=[]).filter(e=>e[0]!=m.id);L.push([m.id,k]);me.mks=L.slice(-6)}if(OPT.q)puff(m.x,2,m.z,MARKS[k].c,6,1.2,1,.5)},
  combo(m,p){this.combos++;const c=MARKS[p.mk].c;num(m.x,3.4,m.z,'¡Combo! '+p.n,c,1);ring(m.x,m.z,3,c,.5);ring(m.x,m.z,1.6,'#fff3dc',.35);puff(m.x,1.4,m.z,[c,'#fff3dc','#17131c'],OPT.q?30:10,6,3,.6);if(OPT.shake)me.shake=Math.min(.5,me.shake+.18);
    if(AU.on){const t=AU.c.currentTime;AU.o(880,t,.12,.3,'square',1760);AU.o(1320,t+.07,.25,.25,'triangle');AU.n(t,.25,.5,700,.8,'lowpass')}},
  // La definitiva: cartel a pantalla completa, cámara que se acerca y gira, cámara lenta (0,55 s reales) y un grafiti enorme
  ult(i,s,x=me.x,z=me.z,cls=P.cls,who=P.name,mine=1){const c=SKC[cls],q=OPT.q;this.decal(10,x,z,s.r,time%6,cls,2.4);PUM.skill(s,x,z,s.r,c);for(let k=0;k<(q?3:1);k++)setTimeout(()=>ring(x,z,s.r*(.5+k*.25),c,.6),k*110);puff(x,.4,z,['#6b5a4e','#9a8a7a',c,'#fff3dc'],q?60:18,8,5,1);
    if(OPT.shake&&mine)me.shake=.6;this.snd(10,s,0,cls);if(!mine)return;this.fired[10]=(this.fired[10]||0)+1;this.slow=.55;this.zoom=1;me.ul=(me.ul||0)+1;
    const e=$('#ult');if(e){e.querySelector('b').textContent=s.n;e.querySelector('span').textContent=who+', '+CLASSES[cls].n;e.style.setProperty('--c',c);e.hidden=false;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');clearTimeout(this.ut);this.ut=setTimeout(()=>{e.hidden=true},1100)}},
  // Un amigo cerca tiró su definitiva
  peer(a,s){const C=CLASSES[s.c],u=C?.sk.find(b=>b.k=='ult');if(!u||!a.a)return;this.ult(10,u,a.x,a.z,s.c,s.n,0);log(`${s.n} tiró ${u.n}.`,'q')},
  // Paso de tiempo: devuelve el factor de cámara lenta y baja la cámara de la definitiva
  ts(dt){this.zoom=Math.max(0,this.zoom-dt*.9);if(this.slow>0){this.slow-=dt;return .3}return 1},
  step(dt){for(let i=this.decals.length;i--;){const d=this.decals[i];d.t-=dt;const k=1-d.t/d.T;d.m.scale.setScalar(d.r*(k<.12?.6+k/.12*.4:1));d.m.material.opacity=Math.min(1,d.t/(d.T*.45));if(d.t<=0){scene.remove(d.m);d.m.material.dispose();this.decals.splice(i,1)}}
    for(let i=this.kb.length;i--;){const o=this.kb[i],m=o.m;o.t-=dt;const k=o.t/o.T;if(m.st=='dead'||o.t<=0){m.y=0;this.kb.splice(i,1);continue}m.x+=o.vx*dt*k;m.z+=o.vz*dt*k;m.y=Math.sin((1-k)*Math.PI)*.9;collide(m,m.r)}
    for(const m of mobs)if(m.mk&&(m.mk.t-=dt)<=0)m.mk=null;if(me.mks&&!T)me.mks=null},
  // Sonido sintetizado propio: el tipo marca el gesto, el índice y la clase cambian tono y timbre
  snd(i,s,pre,cls=P.cls){if(!AU.on)return;const t=AU.c.currentTime,ci=Object.keys(CLASSES).indexOf(cls),f=([70,110,150,95,82][ci]||100+ci*9)*(1+i*.17),ty=['square','sawtooth','triangle'][(i+ci)%3];
    if(pre)return AU.o(f*2,t,.14,.12,'triangle',f*5);const g={
      cone:()=>{AU.n(t,.25,.7,f*9,.9);AU.o(f*2,t,.25,.5,'sawtooth',f/2)},aoe:()=>{AU.o(f,t,.45,.8,'sine',28);AU.n(t,.4,.6,320,.6,'lowpass')},
      hit:()=>{AU.o(f*3,t,.08,.6,'square',f/2);AU.n(t,.07,.7,4000,1.2)},dash:()=>{AU.n(t,.22,.5,2500,2,'highpass');AU.o(f*1.5,t+.1,.2,.5,'sine',40)},
      leap:()=>{AU.o(f*4,t,.18,.25,'triangle',f);AU.o(f,t+.05,.5,.9,'sine',25);AU.n(t+.05,.45,.7,240,.6,'lowpass')},bomb:()=>{AU.n(t,.15,.4,6000,.7);AU.n(t+.05,.4,.8,300,.6,'lowpass');AU.o(f,t+.05,.4,.7,'sine',30)},
      zone:()=>{AU.n(t,.8,.4,2600+i*240,.8);AU.o(f*2,t,.6,.15,'sine',f*3)},buff:()=>[1,1.25,1.5,2].forEach((k,n)=>AU.o(f*4*k,t+n*.06,.25,.22,'triangle')),
      heal:()=>[1,1.5,2,3].forEach((k,n)=>AU.o(f*5*k,t+n*.08,.35,.2,'sine')),
      ult:()=>{AU.o(f,t,1.2,.9,'sawtooth',22);AU.o(f*1.5,t,1,.4,'square',30);AU.n(t,1.1,.8,200,.5,'lowpass');AU.scr(t+.1);[1,1.26,1.5,2].forEach((k,n)=>AU.o(f*4*k,t+.15+n*.07,.6,.2,'triangle'))}}[s.k];
    g?.();AU.o(300+i*90+ci*40,t+.02,.09,.12,ty)},
  // Texto de la ventana: qué hace, en cordobés
  desc(i){const s=skill(i),C=CLASSES[P.cls].sk,b=s.b||{},pc=v=>Math.round(v*100)+'%',d={
      cone:'Le das para adelante a todos los que tengas enfrente',aoe:`Pega a todos los que tengas alrededor, en ${String(s.r).replace('.',',')} m`,hit:'Un golpe seco al que tengas cerca',
      dash:'Salís como tiro contra el enemigo y lo pasás por arriba',leap:'Pegás un salto y caés encima de todos',bomb:'Tirás una lata que revienta donde cae',
      zone:`Dejás una mancha en el piso que lastima al que la pisa durante ${s.t} s`,heal:`Te curás ${pc(s.m)} de la vida`,
      buff:'Te agrandás '+(b.t||0)+' s: '+[b.dmg&&'+'+pc(b.dmg)+' de daño',b.def&&'+'+pc(b.def)+' de defensa',b.spd&&'+'+pc(b.spd)+' de velocidad',b.as&&'+'+pc(b.as)+' de golpes',b.reg&&'te vas curando'].filter(Boolean).join(', '),
      ult:`La definitiva: pega a todo lo que haya en ${s.r} m`+(s.hl?` y te cura ${pc(s.hl)} de la vida`:'')+(s.b?', y después andás más rápido':'')}[s.k]||'';
    let x=d+(s.stun?`, y lo deja boleado ${String(s.stun).replace('.',',')} s`:'')+(s.push?', y lo revolea lejos':'')+(s.slow?', y lo deja patinando':'')+(s.crit?', con más chance de crítico':'')+'.';
    if(s.mk){const p=C.find(o=>o.pay?.mk==s.mk);x+=` <b class="cb">Combo:</b> deja al enemigo ${MARKS[s.mk].n}${s.k=='zone'?' (la mancha marca al que la pisa)':''}. ${p?`Rematalo con ${p.n}.`:''}`}
    if(s.pay){const p=C.find(o=>o.mk==s.pay.mk);x+=` <b class="cb">Combo:</b> si está ${MARKS[s.pay.mk].n} (por ${p?.n||'otro ataque'}, tuya o de un amigo) pega ${Math.round((s.pay.m-1)*100)}% más${s.pay.stun?' y lo deja más boleado':''}${s.pay.push?' y lo revolea':''}: «${s.pay.n}».`}
    return x}};
