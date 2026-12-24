// Jefes que pelean en serio: se mueven todo el tiempo, se tiran de un lado al otro, se enfurecen y levantan un escudo tres veces por pelea.
// El escudo se come el daño hasta romperse; si lo rompés, el jefe queda mareado y cobra más. Lo lleva el que maneja al jefe y va con el resto de sus datos.
const Jefe={
  // Cuánto del golpe llega a la vida
  take(m,d){if(!m.M.boss)return d;if(m.sg>0){m.sg-=d;if(m.sg<=0){m.sg=0;m.stun=2.4;m.brk=5;m.dash=null;m.wl=0;Armas.fx(m.x,m.z,4);ring(m.x,m.z,6,'#7fd8ff',.6);say(m,pick(['¡Mi escudo!','¡Nooo!','¡Cómo hiciste eso?!']),2);if(dist(m,me)<40)ui.banner('¡Escudo roto!','Pegale ahora, que está mareado')}return 0}return m.brk>0?d*1.35:d},
  // Escudo al 75, al 50 y al 25% de la vida
  step(m,dt){if(m.brk>0)m.brk-=dt;const n=m.sgN||0;if(n<3&&m.hp>0&&m.hp<m.mhp*(.75-.25*n)&&!(m.sg>0)&&!(m.stun>0)){m.sgN=n+1;m.sg=m.sgM=m.mhp*.085;say(m,pick(['¡A mí no me toca nadie!','¡Vengan, vengan!','¡Recién empiezo!']),2);ring(m.x,m.z,5,'#7fd8ff',.7);AU.fx('siren')}if(m.sg>0)m.hp=Math.min(m.mhp,m.hp+m.mhp*.004*dt)},
  pct:m=>m.sg>0?Math.ceil(m.sg/m.sgM*100):0,
  rage:m=>m.hp<m.mhp*.3?1.3:1,
  sp:(m,ph)=>1.4*(1+Math.max(0,ph)*.14)*Jefe.rage(m)*(m.sg>0?1.15:1),
  // Se tira al costado o a la espalda del que persigue
  dash(m,t,ph,dt,lim){m.dc=(m.dc??1)-dt;if(m.dc>0||m.dash||m.wl>0||m.stun>0)return 0;const d=dist(t,m);if(d>17)return 0;m.dc=rnd(1.5,2.6)-ph*.35;const a=Math.atan2(t.x-m.x,t.z-m.z)+(Math.random()<.35?0:pick([-1,1])*rnd(1.2,2.2)),r=m.M.r*.8;let X=t.x+Math.sin(a)*r,Z=t.z+Math.cos(a)*r;if(lim)[X,Z]=lim(X,Z);if(blocked(X,Z))return 0;m.dash={x:X,z:Z,t:.34,q:1};return 1},
  near(x,z){let b=null,bd=45;for(const m of mobs)if(m.M.boss&&m.a&&m.st!='dead'){const d=Math.hypot(m.x-x,m.z-z);if(d<bd){bd=d;b=m}}return b},
  // Burbuja, estela al tirarse y aura cuando se enfurece
  post(dt){for(const m of mobs){if(!m.M.boss||!m.a||m.st=='dead')continue;const p=m.gu||m.rd&&!T?.host?m.sgF|0:this.pct(m),A=m.a,k=A.look.scale||1;if(p>0){if(!A.bub){A.bub=new THREE.Mesh(S.sph,new THREE.MeshBasicMaterial({color:'#7fd8ff',transparent:true,opacity:.26,depthWrite:false}));A.root.add(A.bub)}A.bub.visible=true;A.bub.position.y=1.35*k;A.bub.scale.setScalar(1.75*k*(1+Math.sin(time*6)*.03));A.bub.material.opacity=.12+.2*p/100}else if(A.bub)A.bub.visible=false;const v=Math.hypot(m.x-(m.lx??m.x),m.z-(m.lz??m.z))/Math.max(dt,.001);m.lx=m.x;m.lz=m.z;if(v>12){puff(m.x,1*k,m.z,['#ff4a3a','#ffd23f','#7fd8ff'],3,1.2,1.4,.35);if((m.ec=(m.ec||0)-dt)<0){m.ec=.2;AU.fx('swing')}}if(m.hp<m.mhp*.3&&Math.random()<dt*14)puff(m.x+rnd(-.6,.6)*k,rnd(.5,2.2)*k,m.z+rnd(-.6,.6)*k,'#ff3a2a',1,.4,1.6,.6)}},
  hud(){for(const m of mobs){if(!m.M.boss||!m.a||m.st=='dead')continue;const p=m.gu||m.rd&&!T?.host?m.sgF|0:this.pct(m);if(!p&&!(m.brk>0))continue;const q=proj(m.x,m.M.tall||(m.M.shield?5.45:4.95),m.z);if(!q.on)continue;if(p){ox.fillStyle='rgba(16,10,20,.85)';ox.fillRect(q.x-61,q.y+10,122,8);ox.fillStyle='#7fd8ff';ox.fillRect(q.x-60,q.y+11,1.2*p,6);txt('Escudo',q.x,q.y+32,'#7fd8ff',`800 15px ${F}`,3.5)}else txt('Mareado: ¡dale ahora!',q.x,q.y+30,'#8af58a',`800 16px ${F}`,3.5)}}};
