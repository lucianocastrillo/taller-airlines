// Equipo de rol: los ítems de marca para arriba traen extras al azar (af) y los legendarios, además, un poder (lp). Más armas, gorras, ropa y peinados.
// af: [[qué, cuánto]]. Se suman en setBonus, así entran a calc como los conjuntos. En el aguante no cuentan, igual que los conjuntos.
const AFX={dmg:['de daño',.03,.08],def:['de defensa',.04,.1],mhp:['de vida',.03,.08],mmp:['de flow',.05,.12],spd:['de velocidad',.02,.05],as:['de golpes por segundo',.02,.06],crit:['de crítico',.01,.035],xp:['de experiencia',.03,.1],plata:['de plata',.06,.2],vamp:['del daño vuelve como vida',.004,.012]},AFK=Object.keys(AFX);
const LPW={brasa:['Brasa','Cada 5 golpes dejás fuego en el piso'],trueno:['Trueno','Cada 6 golpes cae un rayo que salta a dos más'],choro:['Choro','Cada uno que bajás te cura 6%'],guapo:['Guapo','Con menos de 30% de vida no te entra nada por 2,5 segundos, cada 45'],iman:['Imán','Lo que cae viene solo a tus manos']},LPK=Object.keys(LPW);
const Rar={c:0,t0:0,
  roll(g){const n=g.q|0;if(!n)return g;const K=[...AFK],a=[];for(let i=0;i<n;i++){const k=K.splice(Math.random()*K.length|0,1)[0],[,lo,hi]=AFX[k],u=clamp(Math.random()*.7+g.lv/MAXLV*.3,0,1);a.push([k,+(lo+(hi-lo)*u).toFixed(3)])}g.af=a;if(n>2)g.lp=pick(LPK);return g},
  // Lo que llega de otro jugador en un intercambio
  clean(g,o){const n=o.q,a=(Array.isArray(g.af)?g.af:[]).slice(0,n).filter(e=>Array.isArray(e)&&Object.hasOwn(AFX,e[0])&&Number.isFinite(e[1])).map(([k,v])=>[k,clamp(v,0,AFX[k][2])]);if(a.length)o.af=a;if(n>2&&Object.hasOwn(LPW,g.lp))o.lp=g.lp;return o},
  sum(o){for(const g of Object.values(P.eq))for(const[k,v]of g?.af||[])o[k]=(o[k]||0)+v;this.b=o;return o},
  has(k){return T?.rk!='aguante'&&Object.values(P.eq).some(g=>g?.lp==k)},
  tx(g){return(g.af||[]).map(([k,v])=>`<div style="color:#1d5f8a;font-weight:700">+${(v*100).toFixed(k=='vamp'||k=='crit'?1:0).replace('.',',')}% ${AFX[k][0]}</div>`).join('')+(g.lp?`<div style="color:#a3195b;font-weight:800">${LPW[g.lp][0]}: ${LPW[g.lp][1]}</div>`:'')},
  // Cuentan solo tus golpes, uno por vez aunque agarre a varios. El fuego del piso, el perro y los rayos no: el fuego prendía más fuego y no paraba nunca
  hit(m,d,o={}){if(this.z||!P||T?.rk=='aguante'||o.zo||o.dog)return;const v=this.b?.vamp;if(v&&!me.dead)P.hp=Math.min(D.mhp,P.hp+Math.min(d*v*3,D.mhp*.02));if(time-(this.tg??-1)<.15)return;this.tg=time;this.c++;if(this.c%5==0&&this.has('brasa')&&zonesFx.filter(z=>z.br).length<2)zonesFx.push({x:m.x,z:m.z,r:1.9,t:3,k:.2,m:.3,c:'#ff7a3c',br:1});if(this.c%6==0&&this.has('trueno')){this.z=1;try{PUM.burst(m.x,2.2,m.z,2.6,'#9fd8ff',.2);let p=m;for(const q of near(6,m).filter(q=>q!=m).slice(0,2)){Armas.trace(p.x,p.z,q.x,q.z,1.6,1.6);hitMob(q,.55,{area:1,stun:.3});p=q}hitMob(m,.4,{area:1});AU.fx('ting')}finally{this.z=0}}},
  kill(){if(this.has('choro')&&!me.dead){P.hp=Math.min(D.mhp,P.hp+D.mhp*.06);num(me.x,2.8,me.z,'+'+Math.round(D.mhp*.06),'#8af58a')}},
  // Todo lo que ya tenías también gana sus extras, una sola vez
  old(){for(const g of[...P.inv,...Object.values(P.eq)])if(g&&g.q&&!g.af)this.roll(g)},
  tick(dt){if(mode!='play'||!P||me.dead)return;if(this.has('iman'))for(const d of drops){const l=dist(d,me);if(l<11&&!d.w){const s=Math.min(l,dt*11);d.x+=(me.x-d.x)/(l||1)*s;d.z+=(me.z-d.z)/(l||1)*s;d.m.position.x=d.x;d.m.position.z=d.z}}if(P.hp<D.mhp*.3&&time>this.t0&&this.has('guapo')){this.t0=time+45;me.inv=Math.max(me.inv,2.5);ring(me.x,me.z,4,'#ff5a8a',.6);PUM.burst(me.x,1.4,me.z,3,'#ff5a8a',.25);say(me,'¡A mí no me tocás!',1.6);AU.fx('lvl')}},
  cost:g=>[1+g.q,Math.round(120*g.q*(1+g.lv*.05))],
  again(id){const g=findG(id);if(!g?.q)return;const[l,$]=this.cost(g);if((P.it.lata||0)<l||P.$<$)return;P.it.lata-=l;P.$-=$;this.roll(g);calc();AU.fx('lvl');save();ui.draw()},
  // Modelos de las armas nuevas, en el formato de weaponGeo
  W:{guitarra:()=>[[S.box,'#8a5230',0,.72,0,.09,.7,.05],[S.box,'#17131c',0,.74,.035,.06,.66,.02],[S.box,'#5a3422',0,.02,0,.13,.2,.06],[S.sph,'#c9622a',0,1.16,0,.27,.22,.09],[S.sph,'#c9622a',0,1.42,0,.34,.26,.1],[S.cyl,'#17131c',0,1.2,.09,.09,.02,.09,1.571],[S.box,'#17131c',0,1.42,.1,.2,.03,.03],...[-1,1].flatMap(s=>[0,1,2].map(i=>[S.sph,'#e8e2d6',s*.09,-.04+i*.06,0,.025,.02,.025]))],
    pala:()=>[[S.cyl,'#a87a4a',0,.5,0,.04,1.25,.04],[S.box,'#5a4a3a',0,-.12,0,.26,.05,.05],[S.box,'#8a8f9c',0,1.22,0,.34,.36,.045],[S.sph,'#8a8f9c',0,1.4,0,.17,.16,.03],[S.box,'#6a707c',0,1.18,.03,.05,.3,.03],[S.cyl,'#6a707c',0,1.04,0,.06,.14,.06]],
    machete:()=>[[S.box,'#3a2a20',0,.02,0,.08,.3,.06],[S.box,'#c9a24a',0,.18,0,.16,.04,.08],[S.box,'#c9ccd6',.01,.62,0,.12,.86,.025],[S.box,'#e8ecf4',.075,.62,0,.03,.84,.012],[S.box,'#c9ccd6',.03,1.08,0,.1,.12,.025,0,0,-.5]],
    matraca:()=>[[S.cyl,'#8a5230',0,.12,0,.05,.5,.05],[S.box,'#c8322f',0,.62,0,.34,.46,.2],[S.box,'#ffd23f',0,.62,.11,.26,.36,.02],[S.cyl,'#17131c',0,.62,.13,.09,.02,.09,1.571],[S.cyl,'#c9ccd6',0,.9,0,.07,.12,.07]]}};
Object.assign(WTYPE,{Guitarra:'guitarra','Pala ancha':'pala',Machete:'machete','Matraca de cancha':'matraca'});GEAR.arma.push('Guitarra','Pala ancha','Machete','Matraca de cancha');
GEAR.gorra.push('Casco abierto','Vincha','Galera','Corona de lata');GEAR.buzo.push('Camiseta de potrero');
Object.assign(GLOOK,{'Casco abierto':'helmet',Vincha:'vincha',Galera:'top','Corona de lata':'corona','Camiseta de potrero':'camiseta'});
HATS.push('helmet','vincha','top','corona');LKS.top.push('camiseta');HAIRS.push('trenzas','colita','rulos');
Object.assign(COMBO,{guitarra:[.85,.85,1.4],pala:[.8,.85,1.4],machete:[.95,.9,1.2],matraca:[.9,.9,1.25]});
Object.assign(SWING,{guitarra:SWING.bate,pala:SWING.bate,machete:SWING.llave,matraca:SWING.llave});
Object.assign(MOVP,{guitarra:['hachazo','tajo','reves','salto','giro','hachazo'],pala:['estocada','hachazo','tajo','reves','upper','salto'],machete:['tajo','reves','tajo','upper','estocada','giro'],matraca:['reves','tajo','upper','hachazo','giro','salto']});
Object.assign(Rig.carry,{guitarra:2.6,pala:2.6,machete:2.4,matraca:2.3});
Object.assign(IC,{guitarra:'<path d="M27 2l5 5-9 9q4 5-1 9-2 6-9 6-8 0-9-9 1-7 6-8 4-5 9-1z"/><circle cx="14" cy="21" r="3" fill="#17131c" opacity=".6"/>',pala:'<path d="M27 2l5 5-2 2-2-1-11 11 3 3q0 7-9 9-7 0-9-2 1-10 10-10l3 3 11-11-1-2z"/>',machete:'<path d="M4 27l5-5 3 3-5 5q-4 1-3-3zM11 20 27 3q6 0 4 6L15 24z"/>',matraca:'<path d="M9 3h16v17H9z"/><path d="M15 20h4v12h-4z"/><circle cx="17" cy="11" r="4" fill="#17131c" opacity=".5"/>'});
addEventListener('click',e=>{const b=e.target.closest?.('[data-rr]');if(b)Rar.again(b.dataset.rr)});
