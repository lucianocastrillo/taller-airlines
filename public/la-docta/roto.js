// Cada cosa se rompe en pedazos de lo que está hecha: tablas y astillas, cartón, papeles, chapa, plástico, vidrio, piedra o hielo.
// Son cinco formas con copias (un dibujo cada una), con su gravedad, rebote y giro. No crea nada mientras se juega.
const Roto={G:null,N:110,
  ini(){if(this.G)return;const T3=THREE,g={tabla:new T3.BoxGeometry(1,1,1),hoja:new T3.PlaneGeometry(1,1,2,1),punta:new T3.ConeGeometry(.6,1,3,1).scale(1,1,.3),cacho:new T3.DodecahedronGeometry(.6,0),bola:new T3.SphereGeometry(.5,9,7),rueda:new T3.CylinderGeometry(.5,.5,.42,14)};{const p=g.hoja.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<.01)p.setZ(i,.16);g.hoja.computeVertexNormals()}this.G={};this.o=new T3.Object3D();this.c=new T3.Color();
    for(const k in g){const N=k=='rueda'?10:k=='bola'?40:this.N,m=new T3.InstancedMesh(g[k],new T3.MeshToonMaterial({gradientMap:toonGrad,side:k=='hoja'?T3.DoubleSide:T3.FrontSide}),N);m.frustumCulled=false;m.castShadow=false;this.o.scale.setScalar(0);this.o.updateMatrix();for(let i=0;i<N;i++){m.setMatrixAt(i,this.o.matrix);m.setColorAt(i,this.c)}m.count=0;scene.add(m);this.G[k]={m,L:Array.from({length:N},()=>({t:0})),i:0,on:0}}},
  // [forma, cuántos, colores, largo, alto, ancho, rebote]
  D:{cajon:[['tabla',9,['#c98a4a','#b87a3e','#8a5a32'],.62,.09,.03,.3],['punta',12,['#d8a468','#8a5a32'],.05,.3,.04,.2],['bola',6,['#d8433a','#5fae4a','#e8b92f'],.2,.2,.2,.5]],
    carton:[['hoja',10,['#c89a62','#e0bc88','#a87c48'],.42,.34,1,.05],['hoja',7,['#efe8da'],.16,.1,1,.05]],
    bolsa:[['hoja',9,['#26222c','#3a3442'],.3,.2,1,.05],['hoja',7,['#efe8da','#ffd23f','#d8433a','#7fb8d8'],.2,.15,1,.05],['bola',3,['#c8322f','#e8b92f'],.13,.13,.13,.4],['cacho',5,['#8a6a4a','#6a7a3a'],.12,.1,.12,.1]],
    cono:[['cacho',8,['#ff7a2a','#ff9a4a'],.2,.06,.16,.4],['hoja',4,['#fff3dc'],.2,.1,1,.1]],
    tacho:[['tabla',7,['#4a6a5a','#3a5448'],.4,.3,.02,.35],['hoja',8,['#efe8da','#c89a62','#ffd23f'],.2,.16,1,.05],['cacho',5,['#8a6a4a','#6a7a3a'],.13,.1,.13,.1]],
    silla:[['tabla',8,['#f0f0ea','#d8d8d0'],.4,.05,.06,.45],['cacho',8,['#f0f0ea'],.1,.05,.1,.4]],
    botella:[['punta',14,['#4a9a5a','#2f6a3a','#8fd8a0'],.07,.16,.03,.35]],
    garrafa:[['tabla',9,['#d8a62a','#a87c1e','#4a4448'],.34,.24,.025,.35],['punta',8,['#6a6468'],.06,.22,.03,.3]],
    consola:[['tabla',9,['#5a6478','#3a4458','#c9ccd6'],.42,.3,.03,.35],['tabla',10,['#ff5a8a','#25d0b5','#ffd23f','#2b2631'],.24,.025,.025,.3],['punta',14,['#8fe0ff','#dff6ff'],.09,.2,.02,.3],['tabla',7,['#2f7a4a'],.14,.1,.015,.3]],
    auto:[['tabla',14,['#c8322f','#2f6fc4','#c9ccd6','#3a3638'],.62,.42,.03,.35],['punta',22,['#cfe4ea','#9fc4d0'],.1,.18,.02,.3],['rueda',3,['#1a171c'],.72,.5,.72,.55],['tabla',9,['#1f1b1f','#8a8f9c'],.3,.07,.07,.35]],
    hielo:[['punta',16,['#c8f2ff','#8fdcff','#f4fdff'],.16,.36,.1,.3],['cacho',10,['#dff8ff','#a8e6ff'],.16,.16,.16,.35]],
    piedra:[['cacho',14,['#9a948c','#7a746e','#b8b2a8'],.22,.17,.2,.22],['punta',8,['#8a847c'],.08,.16,.08,.2]],
    pintura:[['bola',12,['#ff3fa4','#25e0c4','#ffd23f'],.13,.13,.13,.1]]},
  T:['cajon','carton','bolsa','cono','tacho','silla','botella','garrafa'],
  // v: con cuánta fuerza salen. dx,dz: para dónde. C: colores propios
  de(k,x,y,z,v=4,dx=0,dz=0,C,e=1){const D=this.D[k];if(!D||mode!='play'||Math.hypot(x-me.x,z-me.z)>46)return;this.ini();const q=[.4,.75,1][OPT.q|0];D.forEach(([f,n,col,a,b,c,r],di)=>{const G=this.G[f],cl=C&&!di?C:col;n=Math.max(1,Math.round(n*q));for(let i=0;i<n;i++){G.i=(G.i+1)%G.L.length;const p=G.L[G.i],an=Math.random()*6.283,w=v*rnd(.3,1);Object.assign(p,{f,x:x+rnd(-.22,.22)*e,y:Math.max(.25,y+rnd(-.2,.3)),z:z+rnd(-.22,.22)*e,vx:Math.cos(an)*w*.7+dx*v*rnd(.4,1),vz:Math.sin(an)*w*.7+dz*v*rnd(.4,1),vy:rnd(.35,1)*(2.4+v*.45),rx:rnd(0,6),ry:rnd(0,6),rz:rnd(0,6),wx:rnd(-14,14),wy:rnd(-9,9),wz:rnd(-14,14),a:a*rnd(.6,1.25)*e,b:b*rnd(.6,1.25)*e,c:c*rnd(.7,1.2)*e,r,t:rnd(3.2,6),b0:0});this.c.set(pick(cl)).multiplyScalar(rnd(.82,1.08));G.m.setColorAt(G.i,this.c);G.on=1}G.m.instanceColor.needsUpdate=true})},
  tick(dt){if(!this.G||dt<=0)return;const O=this.o,Y=.17;for(const k in this.G){const G=this.G[k];if(!G.on)continue;let any=0,top=0;const hj=k=='hoja';for(let i=0;i<G.L.length;i++){const p=G.L[i];if(!(p.t>0))continue;p.t-=dt;if(p.t<=0){O.scale.setScalar(0);O.updateMatrix();G.m.setMatrixAt(i,O.matrix);continue}any=1;top=i+1;
        if(p.b0<3){p.vy-=(hj?6:15)*dt;if(hj){const q=Math.exp(-dt*2.2);p.vx*=q;p.vz*=q;p.vy=Math.max(p.vy,-1.5);p.vx+=Math.sin(p.t*5+i)*2.4*dt;p.vz+=Math.cos(p.t*4.3+i)*2.4*dt}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rx+=p.wx*dt*(hj?.35:1);p.ry+=p.wy*dt;p.rz+=p.wz*dt*(hj?.35:1);const h=k=='rueda'?p.a*.5:k=='bola'?p.a*.5:.03;
          if(p.y<Y+h){p.y=Y+h;p.b0++;if(k=='bola'||k=='rueda'){p.b0=Math.abs(p.vy)<.8?p.b0:1;p.vy*=-p.r;const q=Math.exp(-dt*3);p.vx*=q;p.vz*=q;if(k=='rueda')p.rx=0;if(Math.hypot(p.vx,p.vz)<.15&&Math.abs(p.vy)<.6)p.b0=3}else{p.vy*=-p.r;p.vx*=.55;p.vz*=.55;p.wx*=.5;p.wz*=.5;if(p.b0>=3||Math.abs(p.vy)<.5){p.b0=3;p.rx=k=='hoja'?-1.571:k=='tabla'?Math.random()<.5?1.571:0:1.571;p.rz=k=='hoja'?p.rz:0;p.y=Y+(k=='cacho'?p.b*.3:.02)}}}
          if(!hj&&blocked(p.x,p.z)){p.x-=p.vx*dt*1.5;p.z-=p.vz*dt*1.5;p.vx*=-.35;p.vz*=-.35}}
        const s=Math.min(1,p.t*2);O.position.set(p.x,p.y,p.z);O.rotation.set(p.rx,p.ry,p.rz);O.scale.set(p.a*s,p.b*s,p.c*s);O.updateMatrix();G.m.setMatrixAt(i,O.matrix)}
      G.m.count=top;G.on=any;G.m.instanceMatrix.needsUpdate=true}},
  limpia(){if(this.G)for(const k in this.G){const G=this.G[k];for(const p of G.L)p.t=0;G.m.count=0;G.on=0}}};
{const cr=Fis.crack;Fis.crack=function(b){if(b.dn||b.o)return cr.call(this,b);if(b.t==7)return cr.call(this,b);const v=Math.hypot(b.vx,b.vz),l=v||1;b.dn=1;Roto.de(Roto.T[b.t],b.x,b.y,b.z,clamp(v*.4+2,2.5,7),b.vx/l*.6,b.vz/l*.6);puff(b.x,b.y,b.z,['#c9b8a0','#8a7a6a'],OPT.q?6:3,1.6,1.2,.4);AU.fx('hit');if(AU.on){const t=AU.c.currentTime,g=clamp(1-Math.hypot(b.x-me.x,b.z-me.z)/26,0,1)*.4;if(b.t==6)Gol3.suena(b.x,b.z,.5);else if(b.t==4)for(let i=0;i<3;i++)AU.o(rnd(260,620),t+i*.06,.14,g*.6,'triangle',200);else for(let i=0;i<4;i++)AU.n(t+i*.035,.05,g*(1-i*.18),b.t==1?500:1400+i*300,1.1)}};
  const gs=Fis.gas;Fis.gas=function(b){if(!b.dn)Roto.de('garrafa',b.x,b.y,b.z,8);return gs.call(this,b)};
  // lo que queda cerca de una explosión no vuela entero: se hace pedazos
  const bl=Fis.blast;Fis.blast=function(x,z,r){for(const b of this.B)if(!b.dn&&!b.o&&b!=this.hl&&b.t!=7){const dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz)||.1;if(d<r*.75){b.vx=dx/d*13;b.vz=dz/d*13;this.crack(b)}}return bl.call(this,x,z,r)};
  const km=killMob;killMob=function(m){const ob=m.M?.obj&&m.st!='dead';km(m);if(ob){Roto.de('consola',m.x,1.1,m.z,6,0,0,null,1.15);if(typeof Gol3!='undefined')Gol3.suena(m.x,m.z,.7);Tiros.humo(m.x,1.2,m.z,7,'#4a4650',.7,0,0,.5,1.3)}};
  const ab=Autos.boom;Autos.boom=function(a){const x=a.x,z=a.z,ok=!(a.hide>0)&&a.ring;ab.call(this,a);if(ok)Roto.de('auto',x,1.1,z,10,0,0,null,1.2)};
  const ug=useGlass;useGlass=function(g){const b=g.broke;const r=ug(g);if(!b){const t=setInterval(()=>{if(g.broke){clearInterval(t);Roto.de('hielo',g.x,1.7,g.z,3,0,0,['#cfe4ea','#9fc4d0'],.7)}},120);setTimeout(()=>clearInterval(t),2500)}return r};
  const st=stepFx;stepFx=function(dt){st(dt);Roto.tick(dt)};const lv=leave;leave=function(){Roto.limpia();return lv()}}
