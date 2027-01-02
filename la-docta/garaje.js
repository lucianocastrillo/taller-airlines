// Garaje: todos tus vehículos a la vez. Con T elegís cuál te traen; los otros quedan estacionados donde los dejaste, cada uno con sus golpes, y te subís al que tengas al lado.
// P.gar={modelo:{cp:[x,z,rumbo],cv}} guarda los que no estás usando. El que usás sigue siendo P.car, con P.cp y P.cv.
const Gar={o:new Map(),
  guarda(){const k=P.car;if(!k||P.afa||!P.cars?.includes(k))return;(P.gar=P.gar||{})[k]={cp:P.cp||null,cv:P.cv??100}},
  // pasa a usar k. cp: dónde aparece (undefined: donde había quedado)
  usa(k,cp){if(P.afa)Rueda.devuelve();if(k==P.car||!P.cars?.includes(k)){if(cp!==undefined&&k==P.car)P.cp=cp;return}this.guarda();const g=P.gar?.[k]||{};P.car=k;P.cv=g.cv??100;P.cp=cp!==undefined?cp:g.cp||null;if(P.gar)delete P.gar[k];Cars.km='';ui.dirty=1;save()},
  lista(){return(P.cars||[]).filter(k=>CARS[k])},
  donde(k){if(k==P.car&&!P.afa)return P.cp;return P.gar?.[k]?.cp},
  trae(k){if(me.drive||T||In.r||me.dead||!this.lista().includes(k))return;this.usa(k);ui.close();this.ya=1;try{carTow()}finally{this.ya=0}},
  win(){const L=this.lista(),mo=L.filter(k=>CARS[k].mo),au=L.filter(k=>!CARS[k].mo),f=k=>{const C=CARS[k],c=this.donde(k),v=k==P.car&&!P.afa?P.cv??100:P.gar?.[k]?.cv??100,d=c?Math.hypot(c[0]-me.x,c[1]-me.z):0;return`<div class="li"><div class="ic" style="--ic:${C.c}">${CARSVG[k]}</div><div><b>${C.n}</b><small>${c?d<6?'Lo tenés al lado':`Quedó a ${Math.round(d)} pasos`:'En lo de Don Cacho'}. ${v<=0?'Fundido, hay que pagar la grúa':v<45?'Bastante golpeado':v<90?'Con algún golpe':'Entero'}.</small></div><button class="b g" data-gar="${k}">Traer</button></div>`};return['Tus vehículos',`<p>Elegí cuál te traen. Los demás quedan donde los dejaste.</p>${au.length?'<h3>Autos</h3>'+au.map(f).join(''):''}${mo.length?'<h3>Motos</h3>'+mo.map(f).join(''):''}`]},
  // el estacionado tuyo que tenés al lado, si no es el que usás
  cerca(){if(me.drive||me.ride||T||In.r||P.afa)return null;let b=null,bd=2.6;for(const k in P.gar||{}){const c=P.gar[k]?.cp;if(!c||!P.cars?.includes(k))continue;const d=Math.hypot(c[0]-me.x,c[1]-me.z);if(d<bd){bd=d;b=k}}return b&&[b,bd]},
  tick(dt){const on=new Set();if(mode=='play'&&!T&&!In.r)for(const k in P.gar||{}){const c=P.gar[k]?.cp;if(!c||k==P.car&&!P.afa||!CARS[k]||!P.cars?.includes(k)||Math.hypot(c[0]-me.x,c[1]-me.z)>60)continue;on.add(k);const m=P.mods?.[k]||{},md=[m.c|0,m.t|0,m.s|0,m.low|0,m.spk|0,m.r|0,m.n|0,m.a|0,m.f|0],key=''+md;let o=this.o.get(k);if(!o||o.key!=key){if(o)scene.remove(o);o=Cars.put(k,0,0,0,md);o.key=key;this.o.set(k,o)}o.position.set(c[0],0,c[1]);o.rotation.y=c[2];if(o.dos)Manejo.anim(o,dt,0)}for(const[k,o]of this.o)if(!on.has(k)){scene.remove(o);this.o.delete(k)}}};
WIN.garaje=()=>Gar.win();
{const t0=carTow;carTow=function(){if(!Gar.ya&&!me.drive&&!T&&!In.r&&!me.dead&&Gar.lista().length>1)return ui.cur=='garaje'?ui.close():ui.open('garaje');if(!Gar.ya&&!me.drive&&!P.car&&Gar.lista().length)Gar.usa(Gar.lista()[0]);return t0()};
 const ct=Cars.tick;Cars.tick=function(dt){ct.call(this,dt);Gar.tick(dt)};
 const nb=nearby;nearby=function(){const r=nb(),g=Gar.cerca();if(!g||r&&!['car','seat','loot'].includes(r.k))return r;if(r?.k=='car'){const c=Cars.spot();if(Math.hypot(c[0]-me.x,c[1]-me.z)<=g[1])return r}return{k:'in',o:{f:()=>{Gar.usa(g[0]);carIn()}},t:'Manejar '+CARS[g[0]].n}};
 addEventListener('click',e=>{const b=e.target.closest?.('[data-gar]');if(b)Gar.trae(b.dataset.gar)})}
