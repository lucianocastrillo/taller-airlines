// Carrocerías con curvas de verdad: el auto es una cáscara que se angosta en las puntas, con costados panzones, guardabarros marcados,
// parabrisas curvo y paragolpes que doblan la esquina. Reemplaza las piezas de manejo.js; medidas, choques y tuneo quedan igual (CHP).
// q: detalle, 1 el que manejás, 0 estacionados y tránsito de cerca, -1 los mismos de lejos y en Baja.
const Coche={
  // perfil con las esquinas limadas (Chaikin), sin mover las puntas
  lima(P,n){for(let k=0;k<n;k++){const R=[P[0]];for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],f=(t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(i)R.push(f(.22));if(i<P.length-2)R.push(f(.78))}R.push(P[P.length-1]);P=R}return P},
  nor(P){return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[y/l,-x/l]})},
  // medio ancho del auto en cada punto
  an(C,z,y){const e=1.05,s=clamp((Math.abs(z)-(C.L/2-e))/e,0,1),v=(y-.58)/.42;return C.W/2*(1-.125*Math.pow(s,2.3))*(1-.045*v*v)},
  geo(V,I){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);return g},
  // una red de filas x columnas a triángulos
  red(V,I,F,inv){const o=V.length/3,n=F[0].length;for(const f of F)for(const p of f)V.push(...p);for(let i=0;i<F.length-1;i++)for(let j=0;j<n-1;j++){const a=o+i*n+j,b=a+1,c=a+n,d=c+1;inv?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}},
  // tira que va de lado a lado siguiendo un perfil; w(p) medio ancho, co panza, rc radio de la esquina
  tira(V,I,P,w,co,rc,K,S,la=0){const N=this.nor(P);this.red(V,I,P.map((p,i)=>{const n=N[i],W=w(p),L=[],cr=co(n),pt=(x,d)=>[x,p[1]+n[1]*d,p[0]+n[0]*d];const T=[];for(let k=S;k>=1;k--)T.push([k/S*Math.PI/2]);if(la)L.push(pt(-W+la,-rc-la*5));for(const[t]of T)L.push(pt(-(W-rc+rc*Math.sin(t)),-rc*(1-Math.cos(t))));for(let k=-K;k<=K;k++)L.push(pt((W-rc)*k/K,cr*(1-(k/K)**2)));for(const[t]of T.reverse())L.push(pt(W-rc+rc*Math.sin(t),-rc*(1-Math.cos(t))));if(la)L.push(pt(W-la,-rc-la*5));return L}))},
  sobre(Q){return z=>{let m=-1;for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1];if((z-a[0])*(z-b[0])<=1e-9){const d=b[0]-a[0],y=Math.abs(d)<1e-6?Math.max(a[1],b[1]):a[1]+(b[1]-a[1])*(z-a[0])/d;if(y>m)m=y}}return m}},
  casco(k,q){const C=CHP[k],{L,W,wz,r}=C,R=r+.07,b=.26,rc=C.cur?.13:.075,P=this.lima(C.b,q<0?0:q?C.cur?3:2:C.cur?2:1),N=this.nor(P),Q=P.map((p,i)=>[p[0]-N[i][0]*rc,p[1]-N[i][1]*rc]),top=this.sobre(Q),V=[],I=[];
    this.tira(V,I,P,p=>this.an(C,p[0],p[1]),n=>Math.abs(n[0])>.5?.075:.04,rc,q>0?5:q<0?1:2,q>0?4:q<0?1:2,.009);
    const z0=Math.min(...Q.map(p=>p[0]))+.004,z1=Math.max(...Q.map(p=>p[0]))-.004,Z=new Set(),n=q>0?22:q<0?4:9,ha=R*.9995;for(let i=0;i<=n;i++)Z.add(z0+(z1-z0)*i/n);const m=q>0?12:q<0?4:7,A=[];for(const u of[-wz,wz]){A.push(u-R-.004,u+R+.004);for(let i=0;i<=m;i++)A.push(u-Math.cos(i/m*Math.PI)*ha)}
    let zz=[...Z].filter(z=>!A.some(a=>Math.abs(a-z)<.05)&&![-wz,wz].some(u=>Math.abs(z-u)<R+.004)).concat(A).sort((x,y)=>x-y);const bo=z=>{for(const u of[-wz,wz])if(Math.abs(z-u)<=ha*1.0001)return r+Math.sqrt(Math.max(0,R*R-(z-u)**2));const e=clamp((Math.abs(z)-wz-ha)/Math.max(.05,L/2-wz-ha),0,1);return Math.abs(z)>wz?b+.15*e:b},J=q>0?7:q<0?2:4;
    const X=(z,y)=>{let x=this.an(C,z,y);for(const u of[-wz,wz]){const d=Math.hypot(z-u,y-r)-R;x+=.03*Math.exp(-Math.max(0,d)*13)}return x+.008*Math.exp(-(((y-.68)/.03)**2))};this.X=X;
    for(const a of[-1,1]){const F=zz.map(z=>{const y0=bo(z),y1=Math.max(y0+.02,top(z)),f=[];for(let j=0;j<=J;j++){const y=y0+(y1-y0)*j/J;f.push([a*(j==J?this.an(C,z,y1+rc*.3):X(z,y)),y,z])}return f});this.red(V,I,F,a<0);
      // labio del guardabarros hacia adentro
      for(const u of[-wz,wz])this.red(V,I,zz.filter(z=>Math.abs(z-u)<=ha*1.0001).map(z=>{const y=bo(z),x=X(z,y);return[[a*x,y,z],[a*(x-.03),y-.012,z],[a*(x-.16),y-.012,z]]}),a>0)}
    return Manejo.smooth(this.geo(V,I),q?46:52)},
  // cabina: vidrio de una pieza, techo y parantes
  cab(k,q){const C=CHP[k],cw=(C.W-.2)/2,P=this.lima(C.g,q<0?0:q?2:1),yb=Math.min(...P.map(p=>p[1])),yt=Math.max(...P.map(p=>p[1])),wc=y=>cw*(1-.15*Math.pow(clamp((y-yb)/(yt-yb),0,1),1.25)),V=[],I=[],top=this.sobre(P),N=this.nor(P);
    this.tira(V,I,P,p=>wc(p[1])-.012,n=>Math.abs(n[0])>.35?.07:.03,.05,q>0?5:q<0?1:2,q>0?3:1);const z0=Math.min(P[0][0],P[P.length-1][0]),z1=Math.max(P[0][0],P[P.length-1][0]),n=q>0?14:q<0?3:7;
    for(const a of[-1,1])this.red(V,I,Array.from({length:n+1},(_,i)=>{const z=z0+.01+(z1-z0-.02)*i/n,t=top(z)-.02;return[0,.5,1].map(j=>{const y=yb+(t-yb)*j;return[a*(wc(y)-.014),y,z]})}),a<0);const gl=Manejo.smooth(this.geo(V,I),40);
    // techo: la parte alta del perfil, con labio
    const V2=[],I2=[],R=P.map((p,i)=>[p[0]+N[i][0]*.034,p[1]+N[i][1]*.03,p[1]]).filter(p=>p[2]>yt-(C.cur?.2:q>0?.15:.11));this.tira(V2,I2,R,p=>wc(p[1])+.012,n=>Math.abs(n[0])>.35?.074:.036,.055,q>0?5:q<0?1:2,q>0?4:q<0?1:2);
    // parantes y marcos, pegados al costado inclinado
    const pan=(L,a)=>this.red(V2,I2,[L.slice(0,2),L.slice(2)].map((f,i)=>f.map(([z,y])=>{if(i){const t=top(z);if(t>0)y=Math.min(y,t-.03)}return[a*(wc(y)+.004),y,z]})),a>0);
    const w=C.win,Af=C.g[0],Ab=C.g[C.g.length-1],T=C.cur?[[.3,yt-.12],[-.95,yt-.18]]:[C.g[1],C.g[C.g.length-2]],mb=(w[0][w[0].length-1][0]+w[1][0][0])/2;for(const a of[-1,1]){pan([[Af[0]-.12,yb],[Af[0]+.0,yb],[T[0][0]-.09,T[0][1]-.03],[T[0][0]+.01,T[0][1]-.01]],a);pan([[mb-.045,yb],[mb+.045,yb],[mb-.04,yt-.05],[mb+.04,yt-.05]],a);const e=w[1][w[1].length-1][0],et=w[1][w[1].length-2][0];pan([[Ab[0],yb],[e+.02,yb],[T[1][0]-.01,T[1][1]-.02],[et-.02,T[1][1]-.02]],a);pan([[Ab[0]+.02,yb-.01],[Af[0]-.02,yb-.01],[Ab[0]+.03,yb+.05],[Af[0]-.06,yb+.05]],a)}
    this.wc=wc;return{gl,te:Manejo.smooth(this.geo(V2,I2),46)}},
  // dónde está la chapa de la trompa (s 1) o la cola (s -1) a esa altura y a esa distancia del medio
  sup(C,x,y,s){const P=this.lima(C.b,2);let m=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if((y-a[1])*(y-b[1])<=0&&a[0]*s>0){const z=a[0]+(b[0]-a[0])*(Math.abs(b[1]-a[1])<1e-6?0:(y-a[1])/(b[1]-a[1]));if(z*s>m)m=z*s}}return s*((m||C.L/2)+.075*(1-Math.min(1,(x/(C.W/2-.08))**2)))},
  // caja doblada que sigue la trompa o la cola: y centro, h alto, d fondo, w medio ancho, s +1 adelante
  vira(C,y,h,d,w,s,o=0,K=6,rec=.13){const V=[],I=[],zf=x=>C.L/2+o+.045-(x/w)**2*.05-(Math.abs(x)/w)**7*rec,F=[];for(let i=-K;i<=K;i++){const x=w*Math.sin(i/K*1.5708),z=s*zf(x),zi=s*(zf(x)-d),e=h*.22;F.push([[x,y-h/2,zi],[x,y-h/2,z-s*e],[x,y-h/2+e,z],[x,y+h/2-e,z],[x,y+h/2,z-s*e],[x,y+h/2,zi]])}this.red(V,I,F,s>0);return Manejo.smooth(this.geo(V,I),50)},
  // línea fina pegada al costado, entre dos puntos (z,y)
  linea(C,k,z0,y0,z1,y1,w,n=4,o=.004){this.casco0(k);const V=[],I=[],X=this.XX[k],dz=z1-z0,dy=y1-y0,l=Math.hypot(dz,dy),nz=-dy/l*w/2,ny=dz/l*w/2;for(const a of[-1,1])this.red(V,I,Array.from({length:n+1},(_,i)=>{const z=z0+dz*i/n,y=y0+dy*i/n;return[[a*(X(z-nz,y-ny)+o),y-ny,z-nz],[a*(X(z+nz,y+ny)+o),y+ny,z+nz]]}),a<0);const g=this.geo(V,I);g.computeVertexNormals();return g},
  XX:{},casco0(k){if(!this.XX[k]){this.casco(k,0);this.XX[k]=this.X}},
  // rueda: goma con hombro redondo y llanta honda con rayos
  goma(r,s){if(this['g'+s])return this['g'+s];const p=[[.6,-.1],[.88,-.115],[.985,-.075],[1,0],[.985,.075],[.88,.115],[.6,.1]].map(([a,b])=>new THREE.Vector2(a,b/.34)),t=new THREE.LatheGeometry(p,s);t.rotateZ(Math.PI/2);return this['g'+s]=t},
  taza(s){if(this['t'+s])return this['t'+s];const p=[[.63,.3],[.6,.33],[.54,.24],[.2,.2],[.15,.29],[0,.3]].map(([a,b])=>new THREE.Vector2(a,b)),t=new THREE.LatheGeometry(p,s);t.rotateZ(-Math.PI/2);return this['t'+s]=t},
  // luces y detalles que usan las dos calidades
  det(k,q){const C=CHP[k],{L,W,wz,r}=C,D=[],bk='#1a181d',ch=C.ch?'#cfd3da':'#2a282e',[l0,y0,l1,h0]=C.lamp,lx=l0*.93,lw=l1*(C.ch?1:.8),lh=h0*(C.ch?1:.8),ly=y0-(C.ch?0:.045),X=this.XX[k],bw=this.an(C,L/2,.4)+.035,y1=z=>this.sobre(this.lima(C.b,1))(z)-.075;
    D.push([this.vira(C,.42,C.ch?.13:.2,.2,bw,1,.03,q?8:4,.24),ch],[this.vira(C,.42,C.ch?.13:.2,.2,bw,-1,.03,q?8:4,.24),ch]);if(!C.ch)D.push([this.vira(C,.44,.03,.05,bw+.004,1,.04,q?8:4,.24),'#8a8c92'],[this.vira(C,.44,.03,.05,bw+.004,-1,.04,q?8:4,.24),'#8a8c92']);
    // parrilla hundida y marco de los faros
    const zg=this.sup(C,.3,ly,1);D.push([S.box,bk,0,ly,zg-.03,(lx-lw)*2-.02,lh*1.9,.13]);const n=q?5:3;for(let i=0;i<n;i++)D.push([S.box,C.ch?'#d8dbe2':'#54525a',0,ly+(i-(n-1)/2)*lh*1.7/n,zg+.036,(lx-lw)*2-.06,.012,.02]);
    D.push([S.box,bk,0,.4,0,W-.34,.34,L-.5]);for(const u of[-wz,wz])D.push([S.box,'#0c0b0e',0,r+.12,u,W-.36,.5,r*2.3]);
    for(const z of C.door)D.push([this.linea(C,k,z,.33,z,y1(z),.014,q?6:3),bk]);const zf=C.door[0],zr=C.door[C.door.length-1];D.push([this.linea(C,k,zr,.33,zf,.33,.014,q?8:4),bk]);if(!C.ch)D.push([this.linea(C,k,-wz+r+.12,.56,wz-r-.12,.56,.05,q?8:5,.012),'#232126']);
    D.push([this.linea(C,k,-wz+r+.078,.285,wz-r-.078,.285,.06,q?6:3,.0),bk]);
    for(const a of[-1,1]){for(const z of C.door.slice(1))D.push([S.box,'#c9ccd6',a*(X(z+.13,.79)+.014),.79,z+.13,.03,.032,.15]);const mz=C.g[0][0]-.2;D.push([S.sph,C.ch?'#cfd3da':bk,a*(W/2+.1),1.0,mz,.115,.075,.06],[S.box,bk,a*(W/2-.0),.96,mz+.01,.14,.03,.04])}return D},
  // el faro va acostado sobre la chapa: se mide la inclinación arriba y abajo
  apoyo(C,x,y,h,s){const a=this.sup(C,x,y+h*.8,s),b=this.sup(C,x,y-h*.8,s);return[(a+b)/2,Math.atan2(a-b,h*1.6)]},
  faro(k,q){const C=CHP[k],{L}=C,[l0,y0,l1,h0]=C.lamp,[t0,y1,t1,h1]=C.tail,lw=l1*(C.ch?1:.8),lx=Math.min(l0*.95,this.an(C,L/2,.7)-lw-.03),tw=t1*.88,tx=Math.min(t0*.93,this.an(C,-L/2,.75)-tw-.03),lh=h0*(C.ch?1:.8),ly=y0-(C.ch?.0:.045),th=h1*.82,ty=y1-.05,F=[],T=[],D=[];
    const[zf,af]=C.ch?[this.sup(C,lx,ly,1),0]:this.apoyo(C,lx,ly,lh,1),[zt,at]=this.apoyo(C,tx,ty,th,-1),pz=(L0,g,c,x,y,z,sx,sy,sz,z0,yc,an)=>{const dy=y-yc,s=Math.sin(an),k=Math.cos(an);L0.push([g,c,x,yc+dy*k-z*s,z0+dy*s+z*k,sx,sy,sz,an])};
    for(const a of[-1,1]){if(C.ch){D.push([S.cyl,'#d5d8de',a*lx,ly,zf-.03,lw+.025,.16,lh+.025,1.571]);F.push([S.dome,'#e9ecf0',a*lx,ly,zf+.04,lw,.05,lh,1.571],[S.sph,'#fff3cf',a*lx,ly,zf+.065,lw*.45,lh*.45,.03])}
      else{pz(D,S.box,'#1a181d',a*lx,ly,-.05,lw*2+.04,lh*2+.04,.12,zf,ly,af);pz(F,S.box,'#c9d0d8',a*lx,ly,.006,lw*2,lh*2,.02,zf,ly,af);pz(F,S.sph,'#fff3cf',a*(lx-.03),ly,.014,lh*.95,lh*.85,.02,zf,ly,af);pz(F,S.box,'#ff9a30',a*(lx+lw-.03),ly,.01,.06,lh*2,.022,zf,ly,af)}
      pz(D,S.box,'#1a181d',a*tx,ty,.05,tw*2+.04,th*2+.04,.12,zt,ty,at);pz(T,S.box,'#ff2a24',a*tx,ty,-.006,tw*2,th*2,.02,zt,ty,at);if(th>tw)pz(T,S.box,'#ffb45a',a*tx,ty-th*.7,-.01,tw*1.9,th*.5,.022,zt,ty,at);else pz(T,S.box,'#ffb45a',a*(tx+tw*.72),ty,-.01,tw*.5,th*1.9,.022,zt,ty,at)}return[F,T,D]}};
{const old={};for(const k of['body','parts','lights','low'])old[k]=Manejo[k];
Manejo.body=function(k,lo=0){const K=k+lo;if(this.G[K])return this.G[K];const c=Coche.casco(k,lo?0:1),b=Coche.cab(k,lo?0:1);return this.G[K]={paint:[c,b.te],gl:b.gl}};
Manejo.lights=function(k){const[F,T]=Coche.faro(k,1);return[F,T]};
Manejo.parts=function(k){Coche.casco0(k);const C=CHP[k],P=Coche.det(k,1).concat(Coche.faro(k,1)[2]),B=S.box,f=C.L/2;P.push([S.cyl,'#8a8790',-.5,.3,-f-.02,.04,.2,.04,1.571]);for(const z of[-.55,.05])for(const a of z<0?[0]:[-1,1])P.push([B,'#2b2229',a*.34,.8,z,a?.42:1.05,.5,.12,-.15],[S.sph,'#2b2229',a*.34,1.1,z-.03,a?.13:.0001,.1,.06],[B,'#2b2229',a*.34,.58,z+.2,a?.42:1.05,.12,.42]);P.push([B,'#17131c',0,.86,.72,1.2,.12,.3],[S.tor,'#17131c',.34,.98,.5,.15,.15,.15,-.35]);if(C.ch)P.push([B,'#d8dbe2',0,1.02,1.5,.03,.03,.9]);return P};
const lista=function(col,lj){const k='gen';Coche.casco0(k);const c=Coche.casco(k,lj?-1:0),b=Coche.cab(k,lj?-1:0),C=CHP[k],[F,T,D]=Coche.faro(k,0),P=[[c,col],[b.te,col],[b.gl,'#1c2432']];
  if(lj){P.push([S.box,'#1a181d',0,.4,0,C.W-.3,.3,C.L-.5],[S.box,'#2a282e',0,.42,0,C.W*.9,.2,C.L+.12]);for(const a of[-1,1])for(const q of[-1,1])P.push([Coche.goma(1,8),'#141217',a*(C.W/2-.12),C.r,q*C.wz,C.r,C.r,C.r],[S.box,'#8a8e98',a*(C.W/2-.055),C.r,q*C.wz,.02,C.r*.8,C.r*.8,.6])}
  else{P.push(...Coche.det(k,0),...D);for(const a of[-1,1])for(const q of[-1,1])P.push([Coche.goma(1,14),'#141217',a*(C.W/2-.12),C.r,q*C.wz,C.r,C.r,C.r],[Coche.taza(12),'#aeb2bc',a*(C.W/2-.12+.005),C.r,q*C.wz,C.r,C.r,C.r,0,a<0?Math.PI:0]);P.push([S.box,'#c9ccd6',0,.43,C.L/2+.08,.42,.11,.02],[S.box,'#c9ccd6',0,.43,-C.L/2-.08,.42,.11,.02])}
  // faros apagados: el tránsito les pone encima los que alumbran
  for(const f of F)P.push(f.map((v,i)=>i==1?v=='#fff3cf'?'#e8e6da':v:v));for(const t of T)P.push(t.map((v,i)=>i==1?v=='#ff2a24'?'#8a1a18':'#b07a38':v));return P};
Manejo.low=function(col='#ffffff'){return lista(col,0)};
// una sola geometría para estacionados y tránsito, con el material de cada parte: 0 chapa, 1 vidrio, 2 lo demás
Coche.junto=function(lj){const K=lj?'jl':'jc';if(this[K])return this[K];const P=lista('#ffffff',lj),g=merge(P),n=g.attributes.position.count,M=new Uint8Array(n);let v=0;for(const p of P){const c=p[0].index?p[0].index.count:p[0].attributes.position.count;M.fill(p[1]=='#ffffff'?0:p[1]=='#1c2432'?1:2,v,v+c);v+=c}if(v!=n)console.warn('coche: partes',v,n);g.setAttribute('mq',new THREE.BufferAttribute(M,1));g.scale(CS,CS,CS);g.computeBoundingSphere();return this[K]=g};
Coche.mat=function(){if(this.mt)return this.mt;const m=Manejo.mat(),f=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=function(s,r){f.call(this,s,r);s.uniforms.rTop=Luz.u.rTop;s.uniforms.rHor=Luz.u.rHor;s.uniforms.uDe=M3.de;
  s.vertexShader=s.vertexShader.replace('void main() {','attribute float mq;flat varying float vKq;\nvoid main() {vKq=mq;').replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(mq<.5)vColor*=instanceColor.xyz;\n#endif');
  s.fragmentShader=s.fragmentShader.replace('void main() {','uniform vec3 rTop,rHor;uniform float uDe;flat varying float vKq;\nvoid main() {').replace('uK*(','uK*(vKq<.5?1.:0.)*(').replace('#include <opaque_fragment>',`if(uDe>.5&&vKq<1.5){vec3 w=normalize(vPw-cameraPosition),N=normalize(vNw);if(dot(w,N)>0.)N=-N;vec3 r=reflect(w,N);float fr=pow(1.-clamp(-dot(w,N),0.,1.),2.5),sk=smoothstep(.16,.26,r.y+.12*fract(sin(floor(atan(r.z,r.x)*7.)*91.7)*437.5));vec3 e=mix(rHor*.3,mix(rHor,rTop,clamp(r.y*1.3,0.,1.)),sk);
 if(vKq>.5)outgoingLight=vec3(.018,.02,.026)+reflectedLight.indirectDiffuse*.25+e*(.12+.68*fr);else outgoingLight=outgoingLight*(1.-.25*fr)+e*(.05+.42*fr)*(1.-uK*.8);}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>k+'|coche';return this.mt=m};
// estacionados: uno por sector, todos con la misma geometría, así 260 autos ocupan la memoria de uno
Coche.L=[];Coche.I=new Map();Manejo.poste=function(x,z,r,col){Coche.L.push([x,z,r?0:1.571,col])};
Coche.planta=function(par){const L=this.L;this.L=[];if(!L.length)return;const by={};for(const a of L){const k=par===scene?Math.floor((a[0]+176)/64)+','+Math.floor((a[1]+112)/64):0;(by[k]=by[k]||[]).push(a)}const q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),m4=new THREE.Matrix4(),u=new THREE.Vector3(1,1,1);
  for(const k in by){const A=by[k],G=new THREE.Group(),box=new THREE.Box3(),mk=lj=>{const m=new THREE.InstancedMesh(this.junto(lj),REAL?this.mat():new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad}),A.length);A.forEach(([x,z,f,c],i)=>{m.setMatrixAt(i,m4.compose(new THREE.Vector3(x,0,z),q.setFromAxisAngle(up,f),u));m.setColorAt(i,tmpC.set(c));if(!lj)box.expandByPoint(new THREE.Vector3(x-3,0,z-3)).expandByPoint(new THREE.Vector3(x+3,2.2,z+3))});m.castShadow=m.receiveShadow=true;m.userData.sh=true;m.matrixAutoUpdate=false;m.computeBoundingSphere();G.add(m);return m};
    const lo=[mk(0),mk(1)];lo[1].visible=false;A.forEach((a,i)=>Coche.I.set(a[0].toFixed(1)+','+a[1].toFixed(1),{lo,i,x:a[0],z:a[1],f:a[2],c:a[3]}));par.add(G);if(par===scene&&Urbe.ok())Urbe.sec.push({G,box,det:0,lo,c:box.getCenter(new THREE.Vector3()),h:box.getSize(new THREE.Vector3()).multiplyScalar(.5)})}};
{const f0=flush;flush=function(par){f0(par);Coche.planta(par)};const cu=Urbe.cull;Urbe.cull=function(){cu.call(this);const p=cam.position;for(const s of this.sec)if(s.lo&&s.G.visible){const dx=Math.max(Math.abs(s.c.x-p.x)-s.h.x,0),dz=Math.max(Math.abs(s.c.z-p.z)-s.h.z,0),c=OPT.q>0&&dx*dx+dz*dz<34*34;s.lo[0].visible=c;s.lo[1].visible=!c}}}
// tránsito con la misma geometría y material
Coche.transito=function(){const c=LIFE.car;if(!c||c.co)return;c.co=1;c.geometry=this.junto(0);if(REAL){c.material=this.mat();if(c.o)c.o.visible=false}const F=Coche.faro('gen',0),g=merge([...F[0].filter(p=>p[1]=='#fff3cf'||p[1]=='#c9d0d8').map(p=>p.map((v,i)=>i==1?'#ffe6ad':i>=5&&i<8?v*1.03:v)),...F[1].filter(p=>p[1]=='#ff2a24').map(p=>p.map((v,i)=>i==1?'#e2352f':i>=5&&i<8?v*1.03:v))]);g.scale(CS,CS,CS);LIFE.lights.geometry=g};
const pu=Manejo.put;Manejo.put=function(k,...a){const o=pu.call(this,k,...a);for(const m of o.b.children)if(m.geometry==this.pg){m.position.y=.42;m.position.z=Math.sign(m.position.z)*(CHP[k].L/2+.092)}return o}}
