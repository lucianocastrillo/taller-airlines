// Saltos de verdad sobre ruedas: la altura es real, así que un banco, una maceta o un auto se saltan, se pisan y se usan.
// y es a qué altura están las ruedas, vy la velocidad para arriba. El piso puede ser la calle, la tapa de algo bajo, el capó y el techo de un auto o una rampa.
// ruedas.js sigue dibujando las piruetas; acá se decide cuánto dura el vuelo y dónde se cae.
const c0a=collide; // el choque de siempre, para cuando se va a pie
const Salta={yc:0,y:0,vy:0,air:0,t:0,T0:.8,g:26,ov:[],
  H:[0,1.65,1.75,2.2,1.1,1.9],
  on(){return Ruedas.on&&!Ruedas.rs&&mode=='play'&&!T&&!In.r&&!me.dead&&!me.drive&&!me.ride?1:0},
  // perfil de un auto: capó, parabrisas en subida, techo, luneta y baúl. l va de la cola (-) a la trompa (+), en metros del juego
  P:[[-2.1,.9],[-1.98,1],[-1.62,1.03],[-.95,1.45],[.15,1.42],[1.05,.93],[1.94,.8],[2.1,.62]],
  auto(l){l/=CS;const P=this.P;if(l<=P[0][0])return P[0][1]*CS;for(let i=1;i<P.length;i++)if(l<=P[i][0]){const a=P[i-1],b=P[i];return(a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0]))*CS}return P[P.length-1][1]*CS},
  top(s,x,z){return s.cu?this.alto(s,(x-s.x)*Math.sin(s.f)+(z-s.z)*Math.cos(s.f)):s.t??99},
  // ---- Vehículos: estacionados, andando, frenados, el tuyo, los de otros, la policía, el bondi y el trole ----
  // Cada uno es una caja girada (x, z, f, medio largo hl, medio ancho hw) con el perfil del auto o una tapa plana (h)
  C:new WeakMap(),V:[],
  alto(b,l){return b.h||this.auto(l*2.856/b.hl)},
  cu(o,x,z,f,hl,hw,h){let b=this.C.get(o);if(!b)this.C.set(o,b={cu:1,car:1,x,z,f,dx:0,dz:0,df:0,t:-9});b.hl=hl;b.hw=hw;b.h=h||0;
    if(b.t!==time){const ok=time-b.t<.2&&Math.hypot(x-b.x,z-b.z)<2;b.dx=ok?x-b.x:0;b.dz=ok?z-b.z:0;b.df=ok?wrap(f-b.f):0;b.x=x;b.z=z;b.f=f;b.t=time}this.V.push(b);return b},
  junta(pie){const V=this.V;V.length=0;const X=me.x,Z=me.z,cer=(x,z,r=9)=>Math.abs(x-X)<r&&Math.abs(z-Z)<r,o3=(o,k)=>{if(!o||!o.visible||!cer(o.position.x,o.position.z))return;const c=CHP[k]||CHP.gen;this.cu(o,o.position.x,o.position.z,o.rotation.y,c.L/2*CS,c.W/2*CS)};
    if(!pie)this.cerca(X,Z,6,s=>{if(s.car&&!s.cu)this.cu(s,(s.x0+s.x1)/2,(s.z0+s.z1)/2,s.car==1?0:1.5708,2.856,1.22)});
    for(const a of Autos.near(9))this.cu(a,a.x,a.z,Math.atan2(a.hx,a.hz),2.856,1.22);for(const w of Autos.w)if(cer(w.x,w.z)&&w.y<.3)this.cu(w,w.x,w.z,w.g.rotation.y,2.7,1.2);
    if(!me.drive&&!pie)o3(Cars.m,P.car);for(const[id,o]of Cars.o)o3(o,Net.av.get(id)?.s.cr?.[0]||Net.av.get(id)?.s.pk?.[0]);for(const p of Cana.L)o3(p.o,'dunita');o3(Pica.R?.b?.o,'dunita');
    if(typeof Bondi!='undefined'&&Bondi.a?.visible&&cer(Bondi.x,Bondi.z,12))this.cu(Bondi,Bondi.x,Bondi.z,Bondi.f,3.95,1.05,2.72);for(const b of Cba.B||[])if(cer(b.x,b.z,13))this.cu(b,b.x,b.z,b.f,5.05,1.27,3.1)},
  // coordenadas de un punto visto desde el vehículo: [al costado, a lo largo]
  loc(b,x,z){const s=Math.sin(b.f),c=Math.cos(b.f),dx=x-b.x,dz=z-b.z;return[dx*c-dz*s,dx*s+dz*c]},
  // ¿Pasa por arriba? Si todavía no llega pero está subiendo y va a llegar, espera contra el borde sin perder la velocidad (esp): así saltar pegado al auto también sirve
  pasa(t,m){if(t<=this.y+m)return 1;if(this.air&&this.vy>0&&t<=this.y+this.vy*this.vy/(2*this.g)+m)this.esp=1;return 0},
  // Cuánto mide cada cosa baja: se lee de lo que está dibujado, una sola vez al armar la ciudad. Lo que tiene una pared que sigue para arriba no se salta
  mide(B0){const L=W.solids.filter(s=>s.low&&!s.car&&s.x0<600);if(!L.length)return;const M=new Map(),k=(a,b)=>a*4096+b;for(const s of L)for(let a=Math.floor(s.x0);a<=Math.floor(s.x1);a++)for(let b=Math.floor(s.z0);b<=Math.floor(s.z1);b++){const q=k(a+1024,b+1024),l=M.get(q);l?l.push(s):M.set(q,[s])}
    for(const n in B0){const b=B0[n];if(/^(leaf|pool|glow|road|walk|grass|water)$/.test(b.mat))continue;const p=b.p,N=b.n;for(let i=0;i<p.length;i+=9){const x=(p[i]+p[i+3]+p[i+6])/3,z=(p[i+2]+p[i+5]+p[i+8])/3,l=M.get(k(Math.floor(x)+1024,Math.floor(z)+1024));if(!l)continue;const y0=Math.min(p[i+1],p[i+4],p[i+7]),y1=Math.max(p[i+1],p[i+4],p[i+7]);
      for(const s of l){if(x<s.x0-.05||x>s.x1+.05||z<s.z0-.05||z>s.z1+.05)continue;if(N[i+1]>.9){if(y1<1.9&&y1>.12)s.t=Math.max(s.t||0,y1)}else if(y0<1.3&&y1>2)s.alto=1}}}
    for(const s of L)if(s.alto)s.t=99},
  cerca(x,z,r,f){const V=this.vs=(this.vs||0)+1;const q=r>4?[-r,0,r]:[-r,r];for(const a of q)for(const b of q){const L=W.hash.get(Math.floor((x+a)/8)*1000+Math.floor((z+b)/8));if(L)for(const s of L)if(s.vs!==V){s.vs=V;if(!s.off&&f(s))return 1}}return 0},
  // altura del piso bajo las ruedas
  piso(x,z,y){let g=typeof Ram!='undefined'?Ram.h(x,z):0;this.so=null;this.cerca(x,z,.3,s=>{if(!s.low||s.car||x<s.x0-.16||x>s.x1+.16||z<s.z0-.16||z>s.z1+.16)return;const t=this.top(s,x,z);if(t<=y+.55&&t>g){g=t;this.so=s}});
    for(const b of this.V){const[u,l]=this.loc(b,x,z);if(Math.abs(u)>b.hw+.12||Math.abs(l)>b.hl+.12)continue;const t=this.alto(b,clamp(l,-b.hl,b.hl));if(t<=y+(b.h?.55:.85)&&t>g){g=t;this.so=b}}return g},
  // choque sobre ruedas: lo bajo que ya quedó a la altura de las ruedas no frena
  choca(p,r){this.esp=0;const m=this.air?.5:.3;for(let it=0;it<2;it++)this.cerca(p.x,p.z,r,s=>{if(s.car)return;const cx=clamp(p.x,s.x0,s.x1),cz=clamp(p.z,s.z0,s.z1),dx=p.x-cx,dz=p.z-cz,d=dx*dx+dz*dz;if(d>=r*r)return;if(s.low&&this.pasa(this.top(s,cx,cz),m))return;
      if(d>1e-8){const l=Math.sqrt(d);p.x=cx+dx/l*r;p.z=cz+dz/l*r}else{const o=[p.x-s.x0,s.x1-p.x,p.z-s.z0,s.z1-p.z],i=o.indexOf(Math.min(...o));if(i==0)p.x=s.x0-r;else if(i==1)p.x=s.x1+r;else if(i==2)p.z=s.z0-r;else p.z=s.z1+r}});
    this.saca(p,m);p.x=clamp(p.x,W.gx+1,W.gx+W.gw-1);p.z=clamp(p.z,W.gz+1,W.gz+W.gh-1)},
  // vehículos: se empuja para afuera, por el costado más cercano
  saca(p,m){const q=.36;for(const b of this.V){let[u,l]=this.loc(b,p.x,p.z);const cu=clamp(u,-b.hw,b.hw),cl=clamp(l,-b.hl,b.hl),du=u-cu,dl=l-cl,d=du*du+dl*dl;if(d>=q*q||this.pasa(this.alto(b,cl),d<1e-8?.85:m))continue;if(d>1e-8){const k=q/Math.sqrt(d);u=cu+du*k;l=cl+dl*k}else if(b.hw-Math.abs(u)<b.hl-Math.abs(l))u=(u<0?-1:1)*(b.hw+q);else l=(l<0?-1:1)*(b.hl+q);const s=Math.sin(b.f),c=Math.cos(b.f);p.x=b.x+u*c+l*s;p.z=b.z-u*s+l*c}},
  sube(rp){const h=this.H[Ruedas.on]*(rp?1.75:1)*(Peso.V.k>6.5?1.06:1);this.vy=Math.sqrt(2*this.g*h);this.air=1;this.t=0;this.ov=[];this.T0=2*this.vy/this.g;Ruedas.tT=rp?Math.max(1.05,this.T0):Math.min(.98,this.T0);Ruedas.tr=Ruedas.tT;
    // desde parado, o pegado a un auto, el salto igual lleva para donde se está apretando
    const V=Peso.V,v=me.dv;if(v&&V.k<5.4){V.x=v.x*5.4;V.z=v.z*5.4;V.k=5.4}},
  // Lo que falta para tocar el piso
  falta(g){return(this.vy+Math.sqrt(Math.max(0,this.vy*this.vy+2*this.g*(this.y-g))))/this.g},
  tick(dt){const on=this.on(),A=me.a;this.yc+=((this.y>0?this.y*.85:0)-this.yc)*Math.min(1,dt*9); // la cámara sube con vos
    if(!on&&!(this.y>0)){if(A?.fis){A.fis=0;A.gh=undefined}this.air=0;
      // a pie tampoco se atraviesan los autos que andan
      if(mode=='play'&&!T&&!In.r&&!me.dead&&!me.drive&&!me.ride&&me.tro==null&&!me.seat&&!me.a.seated&&!me.cine&&!me.job&&!me.room&&!(typeof Vivo!='undefined'&&(Vivo.y>.25||Vivo.aire))){this.junta(1);if(this.V.length){this.y=0;const x=me.x,z=me.z;this.saca(me,.3);if(me.x!=x||me.z!=z){c0a(me);if(blocked(me.x,me.z)==1&&!blocked(x,z)){me.x=x;me.z=z}}}}return}
    if(mode!='play'||T||In.r||me.drive||me.ride||me.dead){this.y=this.vy=this.air=0;me.y=0;return}
    this.junta();
    // arriba de algo que anda, se viaja con eso
    const so=this.so;if(so?.cu&&!this.air&&this.y>.4&&(so.dx||so.dz||so.df)){const[u,l]=this.loc({x:so.x-so.dx,z:so.z-so.dz,f:so.f-so.df},me.x,me.z),s=Math.sin(so.f),c=Math.cos(so.f);if(Math.abs(u)<so.hw+.3&&Math.abs(l)<so.hl+.3){me.x=so.x+u*c+l*s;me.z=so.z-u*s+l*c;A.face+=so.df;}}
    if(on&&this.V.length&&!Ruedas.gr)this.choca(me,.42);
    A.fis=on;const G=Ruedas.gr;if(G){this.air=this.vy=0;const h=G.h??.75;this.y+=(h-this.y)*Math.min(1,dt*22);A.gh=0;me.y=this.y;return}A.gh=undefined;
    const g=this.piso(me.x,me.z,this.y);
    if(this.air){this.t+=dt;this.vy-=this.g*dt;this.y+=this.vy*dt;if(on)this.cerca(me.x,me.z,.3,s=>{if(s.low&&me.x>s.x0&&me.x<s.x1&&me.z>s.z0&&me.z<s.z1&&!this.ov.includes(s)&&!s.car&&this.top(s,me.x,me.z)<3)this.ov.push(s)});if(on)for(const b of this.V){const[u,l]=this.loc(b,me.x,me.z);if(Math.abs(u)<b.hw&&Math.abs(l)<b.hl&&!this.ov.includes(b))this.ov.push(b)}
      if(this.y<=g){if(this.vy<=0){this.cae(g);if(!on)Ruedas.tr=0}else this.y=g}
      if(this.air&&Ruedas.tr>0){const f=this.falta(this.vy>0?0:g),u=this.t/(this.t+f);Ruedas.tr=Math.max(.012,Math.min(Ruedas.tr,Ruedas.tT*(1-u)))+dt}}
    else if(g>=this.y-.06){const s0=(g-this.y)/Math.max(dt,.001);this.y+=(g-this.y)*Math.min(1,dt*20);if(s0>0)this.sv=Math.min(5,s0*.35)}
    else{this.air=1;this.vy=g<this.y-.3?Math.min(3.2,this.sv||0):0;this.t=0;this.ov=[];this.sv=0}
    me.y=this.y},
  cae(g){const v=-this.vy,s=this.so;this.y=g;this.vy=0;this.air=0;const tr=Ruedas.tr>0;if(tr)Ruedas.tr=1e-4;
    // lo que quedó abajo suma al combo
    const L=this.ov.filter(o=>o!=s),c=L.filter(o=>o.car).length,b=L.length-c;this.ov=[];if(tr&&(c||b)){const p=c*60+b*20;Ruedas.cp+=p;num(me.x,me.y+4.1,me.z,c>1?`¡${c} autos! +${p}`:c?`¡Saltaste un auto! +${p}`:`¡Por arriba! +${p}`,'#7fd8ff');if(c)AU.fx('lvl')}
    if(s?.car&&v>4){AU.fx('hit');me.shake=Math.max(me.shake||0,OPT.shake?.12:0)}
    // un canto largo y angosto, encarado de punta: se desliza
    if(s&&!s.car&&tr&&g>.3&&Peso.V.k>4){const w=s.x1-s.x0,d=s.z1-s.z0,X=w>=d,l=Math.max(w,d),n=Math.min(w,d),V=Peso.V,k=Math.abs(X?V.x:V.z)/V.k;if(l>=1.7&&n<=1.1&&k>.72){const r=X?[s.x0-.1,(s.z0+s.z1)/2,s.x1+.1,(s.z0+s.z1)/2]:[(s.x0+s.x1)/2,s.z0-.1,(s.x0+s.x1)/2,s.z1+.1],L=l+.2;Ruedas.tr=0;Ruedas.gr={r,l:L,t:clamp(X?me.x-r[0]:me.z-r[1],.01,L-.01),s:(X?V.x:V.z)<0?-1:1,h:g};Ruedas.tn=((Ruedas.tn/20|0)+1)*20+5;num(me.x,me.y+4,me.z,'¡Grind!','#7fd8ff');AU.fx('ting')}}}};
{const f0=flush;flush=function(par){if(par===scene)try{Salta.mide(W.buckets)}catch(e){console.warn('salta',e)}return f0(par)}}
{const c0=collide;collide=function(p,r=.42){return p===me&&Salta.on()?Salta.choca(p,r):c0(p,r)}}
{const j=Ruedas.jump;Ruedas.jump=function(k,rp){j.call(this,k,rp);if(Salta.on())Salta.sube(rp)};
  const t=Ruedas.tick;Ruedas.tick=function(dt){Salta.tick(dt);t.call(this,dt);if(this.gr&&this.gr.h===undefined)this.gr.h=.75};
  const o=Ruedas.off;Ruedas.off=function(){if(this.on&&Salta.y>.1)Salta.air=1;return o.call(this)};
  // en el aire casi no se dobla: se va con la velocidad que se traía
  const v=Peso.va;Peso.va=function(tx,tz,dt,man,l){const x=this.V.x,z=this.V.z,k=this.V.k,V=v.call(this,tx,tz,dt,man,l);if(Salta.air&&Salta.on()&&k>.5){V.x=x+(V.x-x)*.3;V.z=z+(V.z-z)*.3;V.k=Math.hypot(V.x,V.z)}return V};
  // los demás: su altura viaja con ellos
  const p=Ruedas.post;Ruedas.post=function(dt){for(const a of Net.list())if(a.a){const n=a.s.vs>80&&a.s.ru;a.a.fis=n?1:0;a.a.gh=n?0:undefined;a.yy=(a.yy||0)+((n?a.s.yr||0:0)-(a.yy||0))*Math.min(1,dt*14);if(a.yy>.01)a.a.root.position.y+=a.yy}p.call(this,dt)};
  const w=Ruedas.win;Ruedas.win=function(){const r=w.call(this);r[1]=r[1].replace('<b>Trucos:</b> andando,','<b>Saltos:</b> con Espacio saltás bancos, macetas y autos. Si caés arriba, seguís andando por el techo; en un banco largo, encaralo de punta y te deslizás.</div><div class="box"><b>Trucos:</b> andando,');return r}}
// Espacio salta mientras andás en ruedas (bajarse para pegar sigue siendo con el click)
addEventListener('keydown',e=>{if(e.key!=' '||mode!='play'||ui.cur||e.target.tagName=='INPUT'||e.target.tagName=='TEXTAREA'||!Salta.on())return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)Ruedas.trick()},true);
{const p=Peso.pared;Peso.pared=function(V,dt){const x=V.x,z=V.z,k=V.k;Salta.esp=0;p.call(this,V,dt);if(Salta.esp&&Salta.on()){V.x=x;V.z=z;V.k=k}}}
