// Que no caliente. Antes la nitidez subía hasta usar casi todo lo que la placa podía dar: andaba fluido, pero con los ventiladores a fondo.
// Ahora se guarda margen: la placa trabaja la mitad del tiempo, y menos todavía cuando no pasa nada o no se está mirando.
const Fresco={u:0,q:null,
  TOPE:.56,SUBE:.36,
  // cuadros por segundo según lo que está pasando
  lim(){if(!document.hasFocus())return 20;const L=OPT.fps===0?0:OPT.fps||60;if(mode!='play'||ui.cur)return Math.min(L||60,30);if(this.quieto())return Math.min(L||60,30);return L},
  // diez segundos sin tocar nada, sin nadie encima y sin auto
  quieto(){if(OPT.fps===0||performance.now()-this.u<1e4||me.drive||me.ride||Ruedas.on||me.auto||P.auto||T)return 0;for(const k in keys)if(keys[k])return 0;return mobs.some(m=>m.agg&&Math.hypot(m.x-me.x,m.z-me.z)<18)?0:1},
  toca(){Fresco.u=performance.now()}};
for(const e of['keydown','pointerdown','pointermove','wheel','touchstart'])addEventListener(e,Fresco.toca,{passive:true,capture:true});
Rinde.max=function(){return Math.min(devicePixelRatio||1,[1,1.15,typeof T!='undefined'&&T?1.2:1.4][OPT.q])};
Rinde.min=function(){return Math.min(devicePixelRatio||1,[.75,.8,.85][OPT.q])};
Rinde.ini=Math.min(devicePixelRatio||1,1.1);
Rinde.paso=function(){const l=Fresco.lim();let p=l?Math.max(1,Math.round(1000/this.iv/l)):1;while(p>1&&this.iv*p>51)p--;if(p!==Fresco.p){Fresco.p=p;this.F=[]}return p};
// La cuenta se hace siempre contra un cuadro de 60, aunque en ese momento vaya a 30: si no, al quedarse quieto subía la nitidez y al moverse se trababa
Rinde.ver=function(t){const n=this.F.length;if(t-this.at<1500||n<16)return;this.at=t;const M=this.meta(),B=Math.min(M,16.7),lento=this.F.filter(v=>v>M*1.45).length/n;this.fps=Math.round(1000*n/this.F.reduce((a,b)=>a+b,0));const g=this.G.length?this.G.sort((a,b)=>a-b)[this.G.length>>1]:0;this.gms=g;this.F=[];this.G=[];
  // Con poca batería el navegador recorta todo a 30: no es culpa de la placa, así que no se toca la nitidez por eso
  const mal=g&&g<12&&(!this.ivr||this.ivr>25)?0:lento;
  if(OPT.res||mode!='play'||document.hidden||!document.hasFocus())return;
  if(g?g>B*Fresco.TOPE||mal>.08&&g>B*.4:mal>.12){this.tope=this.r-.04;this.topeT=t+9e4;this.poner(this.r*(g?clamp(Math.sqrt(B*.48/g),.84,.96):.92))}
  else if(mal<.04&&g&&g<B*Fresco.SUBE&&this.r<this.max()){if(t>this.topeT)this.tope=9;const q=this.r+.05;if(q<=this.tope)this.poner(q)}};
// Reflejos: el espejo del piso se rehace menos seguido y más chico, y el del auto casi nunca si vas a pie
{const m=Manejo.mirror;Manejo.mirror=function(){Fresco.esp=!((Fresco.m=(Fresco.m|0)+1)%(this.on?2:3));return m.call(this)};
  const e=Manejo.env;Manejo.env=function(){if(this.ef>5&&!(me?.drive&&this.on)&&(Fresco.e=(Fresco.e|0)+1)%3)return void(this.uK.value=OPT.q>0?1:0);return e.call(this)};
  // ir a 20 o 30 a propósito no es andar lento
  const p=Manejo.perf;Manejo.perf=function(dt){if(Fresco.p&&Rinde.iv*Fresco.p>20)return;return p.call(this,dt)}}
{const op=WIN.opts;WIN.opts=function(){const r=op.call(this);r[1]=r[1].replace('Pareja y automática es lo mejor para notebooks: calienta menos y no pega tirones.','Pareja y automática es lo mejor: la placa trabaja la mitad del tiempo. Si igual te suenan los ventiladores, poné Ahorro.'+(Rinde.iv>25?' <b>Ahora el navegador limita a 30</b> por batería baja o modo ahorro: enchufá la compu y vuelve a 60.':''));return r}}
// Avisa una sola vez cuando el tope lo pone el navegador
setInterval(()=>{if(!Fresco.av&&mode=='play'&&Rinde.iv>25){Fresco.av=1;log('Batería baja o modo ahorro: el navegador limita a 30 cuadros. Enchufá la compu y vuelve a 60.','y')}},5e3);
