// Interiores: bares, locales, casas, aguantadero, edificios y pisos de la torre con la misma luz y los mismos materiales que la calle.
// 1 Cada mancha de luz que ya tenían dibujada en el piso pasa a ser una lámpara de verdad, que alumbra paredes, muebles y gente.
// 2 Pisos de tablas o cerámica, muebles de madera con veta, zócalos y revestimiento. Todo va en una sola malla por ambiente: se dibuja más rápido que antes.
const Int3={L:[],n:0,u:0,
  ok:()=>typeof Urbe!='undefined'&&Urbe.ok(),
  rgb(c){tmpC.set(c);return[tmpC.r,tmpC.g,tmpC.b]},
  // madera si el color tira a marrón, cerámica si es gris, claro o de boliche
  piso(o){if(!this.ok())return'walk';const[r,g,b]=this.rgb(o.floor||'#c89a6a');return o.k!='club'&&r>g*1.12&&g>b*1.15?'madera':'ceram'},
  zocalo(sd,hz,f,p,q,T0,o){const s=sd=='n'||sd=='w'?1:-1,a=s>0?f+T0:f,d=DET,w=(y0,y1,e,c)=>{const u=Math.min(a,a+s*e),v=Math.max(a,a+s*e);hz?box('flat',p,u,q,v,y0,y1,1,1,c,c):box('flat',u,p,v,q,y0,y1,1,1,c,c)};if(p<600)DET=1;
    if(o.k=='bar'){w(.17,1.04,.04,'#5a3a26');w(1.04,1.11,.08,'#6e4830');w(.17,.3,.07,'#3a2418')}else w(.17,.31,.045,o.k=='club'?'#17131c':'#e2dccf');DET=d},
  // cada mancha de luz deja anotada su lámpara; si es larga, dos
  luz(x0,z0,x1,z1,c){const w=x1-x0,h=z1-z0,n=Math.max(w,h)>13?2:1;for(let i=0;i<n;i++)this.L.push({x:x0+w*(w>=h?(i+.5)/n:.5),z:z0+h*(w>=h?.5:(i+.5)/n),c:c||'#ffc880',r:clamp(Math.max(w/(w>=h?n:1),h/(w<h?n:1))*.95,7,14)})},
  saca(){this.L=this.L.filter(l=>l.x<600)},
  // marca lo marrón como madera y lo que está pegado al piso como cerámica
  tipo(b,a,v,k,ad){const c=b.c,p=b.p,n=b.n;for(let i=0;i<k;i++){const r=c[i*3],g=c[i*3+1],e=c[i*3+2],j=(v+i)*4+3;if(ad&&n[i*3+1]>.9&&p[i*3+1]>.165&&p[i*3+1]<.19)a[j]=128;else if(r<.52&&r>.02&&r>g*1.45&&g>e*1.12&&g>r*.22)a[j]=32}},
  // un ambiente entero en una malla; se tira al salir
  junta(par){if(!Urbe.mat)Urbe.make();const J=[],F=[];for(const k in W.buckets){const b=W.buckets[k];(Urbe.S[b.mat]&&W.mats[b.mat]?J:F).push(b)}W.buckets={};
    const n=J.reduce((s,b)=>s+b.p.length/3,0),o={mat:'urbe',p:new Float32Array(n*3),n:new Float32Array(n*3),u:new Float32Array(n*2),c:new Float32Array(n*3),a:new Uint8Array(n*4)};let v=0;
    for(const b of J){const S=Urbe.S[b.mat],k=b.p.length/3;o.p.set(b.p,v*3);o.n.set(b.n,v*3);o.u.set(b.u,v*2);o.c.set(b.c,v*3);for(let i=v*4,e=(v+k)*4;i<e;i+=4){o.a[i]=S[0];o.a[i+1]=S[3];o.a[i+2]=S[1];o.a[i+3]=S[2]}if(b.mat=='flat')this.tipo(b,o.a,v,k,1);v+=k}
    if(n)Urbe.mesh(par,o);for(const b of F)Urbe.mesh(par,{...b,det:0})},
  // un ambiente sin ninguna mancha de luz igual lleva lámparas
  falta(){for(const r of W.rooms)if(r.x0>600&&!this.L.some(l=>l.x>r.x0&&l.x<r.x1&&l.z>r.z0&&l.z<r.z1)){const w=r.x1-r.x0,h=r.z1-r.z0,a=Math.max(1,Math.round(w/8)),b=Math.max(1,Math.round(h/9));for(let i=0;i<a;i++)for(let j=0;j<b;j++)this.L.push({x:r.x0+w*(i+.5)/a,z:r.z0+h*(j+.5)/b,c:r.k=='club'?['#ff6ac0','#7a8cff','#4fe0c8'][(i+j)%3]:'#ffd8a0',r:8.5})}},
  techo(){for(const l of this.L)if(l.x>600&&W.rooms.some(r=>l.x>r.x0&&l.x<r.x1&&l.z>r.z0&&l.z<r.z1)){cube(l.x,2.95,l.z,.025,.36,.025,'#17131c');geo('flat',G.cone,l.x,2.86,l.z,'#26222c',.27,.2,.27);geo('glow',G.sph,l.x,2.75,l.z,l.c,.09,.08,.09)}},
  adentro(){return mode=='play'&&(In.r||T)?1:0},
  tick(dt){const on=L3.on(),A=this.adentro(),R0=!A&&mode=='play'&&!Manejo.on?me.room:null;this.u+=((A||R0?1:0)-this.u)*Math.min(1,dt*5);
    if(!on||mode!='play'){if(this.was){this.was=0;W.mats.pool.opacity=Cielo.pool||.62;if(!Cielo.out)Cielo.night()}return}
    if(!A&&this.u<.02){this.k=null;return}
    if(A){this.was=1;const al=In.r?.k=='e'&&FLN[EDI[In.r.i].f[In.r.fl]]=='Terraza';FX.sky.intensity=al?.8:T?.98:.52;FX.sky.color.set(al?'#8a94c0':'#d8ccc0');FX.sky.groundColor.set(al?'#2a2834':'#54463c');moon.intensity=al?1.5:T?1:.8;moon.color.set(al?'#b8c6ff':'#ffe6cc');warm.intensity=T?12:6;W.mats.pool.opacity=.07}
    else{const d=1-Cielo.k;moon.intensity*=1-.55*this.u*d;FX.sky.intensity*=1-.3*this.u*d;W.mats.pool.opacity*=1-.8*this.u;W.mats.pool.opacity=Math.max(W.mats.pool.opacity,.05*this.u)}
    // las seis lámparas del ambiente más cercanas
    const k=A?In.r||T:R0||this.k;if(k!==this.k||!this.S||!(this.n=(this.n+1)%12)){this.k=k;const L=this.L.filter(l=>A?l.x>600:k&&l.x>k.x0&&l.x<k.x1&&l.z>k.z0&&l.z<k.z1).map(l=>[Math.hypot(l.x-me.x,l.z-me.z),l]).sort((a,b)=>a[0]-b[0]);this.S=L.slice(0,L3.N).map(q=>q[1]);this.lm=L[L3.N]?L[L3.N][0]:99}
    const X=L3.X[0],g0=A?1:this.u,n=this.S.length;if(!n)return;X.y=Math.max(X.x>.01?X.y:0,.55);const st=X.x>.01;X.x=Math.max(X.x,g0);
    for(let i=0;i<L3.N;i++){const l=this.S[i];if(!l){if(!st)L3.C[i].set(0,0,0,0);continue}const f=clamp((this.lm-Math.hypot(l.x-me.x,l.z-me.z))/3,0,1),[r,g,b]=this.rgb(l.c),m=.35,s=(A&&T?6:4.7)*g0*f*(n>3?.8:1);L3.P[i].set(l.x,A&&T?3.4:2.7,l.z,l.r*.9+1.2);L3.C[i].set((r*(1-m)+m)*s,(g*(1-m)+m*.86)*s,(b*(1-m)+m*.66)*s,1)}},
};
{const f0=flush;flush=function(par){if(!Int3.ok()||par===scene||!(par===In.g||T&&par===T.g))return f0(par);if(par===In.g){Int3.falta();Int3.techo()}Int3.junta(par)}}
{const b=In.build;In.build=function(r){Int3.saca();Int3.k=null;return b.call(this,r)}}
{const b=towerFloor;towerFloor=function(k){Int3.saca();Int3.k=null;return b(k)}}
{const t=L3.tick;L3.tick=function(...a){t.apply(this,a);Int3.tick(Math.min(.05,time-(Int3.t0??time)));Int3.t0=time}}
// adentro, menos resplandor y exposición pareja: antes los carteles y las teles se comían la imagen
{const f=L3.fin;L3.fin=function(...a){if(this.on()&&Int3.u>.01){const c=FX.comp.uniforms,u=Int3.u;if(Int3.adentro()){c.uEx.value=1.08;c.uB.value=.26;this.ex=1}else c.uB.value*=1-.4*u}return f.apply(this,a)}}
