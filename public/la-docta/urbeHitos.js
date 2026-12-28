// Ciudad nueva (A): los hitos de Córdoba dibujados como el resto (formas torcidas, pocas caras, color plano; la tinta la pone urbeTinta.js).
// Catedral, Manzana Jesuítica, Capuchinos, la fuente del Buen Pastor, torres de ladrillo en Nueva Córdoba, el muro de piedra de La Cañada,
// bodegones de esquina, carros de choripán, galerías de Güemes, afiches en las medianeras y el neón que mancha la pared de noche.
// Sólo se ve: no hay ningún solid() nuevo, no se mueven paredes, puertas, puestos ni spawns, y se gastan los mismos RND() que antes.
const UrbeH={
  n:{}, // cuántos de cada hito se dibujaron (lo mira el journey)
  cnt(k,x,z){this.n[k]=(this.n[k]|0)+1;if(x!=null&&!(this.at[k]||=[])[3])this.at[k].push([x,z])},at:{},
  JES:[-32,-32], // la manzana de los jesuitas, al sur de la Catedral
  TJ:['#b4532f','#9a4426','#c4643a'],PIE:'#e8dcc6',ARE:'#d9c4a0',
  bx:new THREE.BoxGeometry(1,1,1),
  // los colores de los neones (mismo orden que su atlas) para la mancha en la pared
  NEC:['#ff5a8a','#25d0b5','#ffd23f','#ff7ab0','#ffb52e','#7fd8ff','#c8f58a','#ff7a3c'],
  // techo a dos aguas de tejas: cumbrera a lo largo de ax ('x' o 'z'), en franjas de dos rojos y con los mojinetes del color de la pared
  techo(x0,z0,x1,z1,y,rh,ax,wc,o=.35){const T=this.TJ,n=6;
    if(ax=='x'){const zm=(z0+z1)/2,a=x0-o,b=x1+o;for(const s of[-1,1]){const ze=s<0?z0-o:z1+o,L=Math.abs(ze-zm),N=[0,L,rh].map(v=>v/Math.hypot(L,rh));
        for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,z_=t=>zm+(ze-zm)*t,y_=t=>y+rh*(1-t);quad('roof',[a,y_(t0),z_(t0)],[b,y_(t0),z_(t0)],[b,y_(t1),z_(t1)],[a,y_(t1),z_(t1)],[0,N[2],s*N[1]],[[0,0],[1,0],[1,1],[0,1]],T[k%2])}}
      for(const x of[x0,x1])quad('flat',[x,y,z0],[x,y,z1],[x,y+rh,zm],[x,y+rh,zm],[x<x1?-1:1,0,0],[[0,0],[1,0],[.5,1],[.5,1]],wc);cube((x0+x1)/2,y+rh-.05,zm,x1-x0+2*o,.18,.3,T[2])}
    else{const xm=(x0+x1)/2,a=z0-o,b=z1+o;for(const s of[-1,1]){const xe=s<0?x0-o:x1+o,L=Math.abs(xe-xm),N=[L,rh].map(v=>v/Math.hypot(L,rh));
        for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,x_=t=>xm+(xe-xm)*t,y_=t=>y+rh*(1-t);quad('roof',[x_(t0),y_(t0),a],[x_(t0),y_(t0),b],[x_(t1),y_(t1),b],[x_(t1),y_(t1),a],[s*N[0],N[1],0],[[0,0],[1,0],[1,1],[0,1]],T[k%2])}}
      for(const z of[z0,z1])quad('flat',[x0,y,z],[x1,y,z],[xm,y+rh,z],[xm,y+rh,z],[0,0,z<z1?-1:1],[[0,0],[1,0],[.5,1],[.5,1]],wc);cube(xm,y+rh-.05,(z0+z1)/2,.3,.18,z1-z0+2*o,T[2])}},
  // caja girada (para carteles en diagonal y cosas torcidas)
  rot(x,y,z,w,h,d,col,ry=0,rz=0,m='flat'){geo(m,this.bx,x,y+h/2,z,col,w,h,d,0,ry,rz)},
  // ventana enrejada o puerta en una cara (f 'x' mira a +x, 'z' a +z; f '-x' y '-z' para las otras)
  hole(f,w,p,y,a,h,col='#2a1e1a',bars=0){const s=f[0]=='-'?-1:1,ax=f.slice(-1),[x,z]=ax=='x'?[w+s*.03,p]:[p,w+s*.03];cube(x,y,z,ax=='x'?.06:a,h,ax=='x'?a:.06,col);
    if(bars){DET=1;for(let k=1;k<4;k++){const q=p-a/2+k*a/4,[bx,bz]=ax=='x'?[w+s*.08,q]:[q,w+s*.08];cube(bx,y,bz,.04,h,.04,'#17131c')}DET=0}},

  // ---- Catedral: campanarios con cúpula, pináculos y el remate del frente (sobre lo que ya hay en world.js, dentro de su solid)
  catedral(){const x=-32,P=this.PIE;
    for(const zc of[-8.5,-1.5]){const tx=x+6.5;
      cube(tx,12,zc,3.4,.35,3,'#f0e6d2');this.rot(tx,12.35,zc,2.9,2.9,2.5,P,0,zc<-5?.03:-.03,'piedra');
      for(const[fx,fz]of[[1,0],[0,1],[0,-1]]){const ax=fx?'x':'z',w=fx?tx+1.47:zc+fz*1.28;this.hole(ax=='z'&&fz<0?'-z':ax,w,fx?zc:tx,12.75,1,1.75,'#2a1e1a');geo('flat',G.arc,fx?tx+1.5:tx,14.5,fx?zc:zc+fz*1.3,'#f0e6d2',.55,.55,.6,0,fx?1.571:0,0)}
      geo('flat',G.dome,tx,15.25,zc,'#e3c58e',1.7,2.6,1.6,0,0,zc<-5?.05:-.05);geo('flat',G.cyl,tx,18,zc,'#f0e6d2',.45,1.2,.45);geo('flat',G.dome,tx,18.6,zc,'#e3c58e',.5,.6,.5);
      cube(tx,19.2,zc,.08,1.1,.08,'#2b2631');cube(tx,19.85,zc,.08,.08,.5,'#2b2631');
      for(const a of[-1.45,1.45])for(const b of[-1.2,1.2])geo('flat',G.cone,tx+a,12.95,zc+b,'#f0e6d2',.22,1.2,.22)}
    // tambor de la cúpula grande con ventanas, y el remate entre las torres
    for(let k=0;k<8;k++){const t=k*.785;cube(x-3+Math.cos(t)*3.62,9.6,-5+Math.sin(t)*3.62,.5,1.1,.5,'#2a1e1a')}
    cube(x+8.75,9,-5,.5,2.2,4,P);geo('flat',G.arc,x+9.02,10.2,-5,'#f0e6d2',.7,.7,.5,0,1.571,0);cube(x+9.02,9.2,-5,.04,1,1,'#2a1e1a');
    quad('flat',[x+9,11.2,-7],[x+9,11.2,-3],[x+9,12.6,-5],[x+9,12.6,-5],[1,0,0],[[0,0],[1,0],[.5,1],[.5,1]],P);geo('flat',G.cone,x+9,12.95,-5,P,.25,.8,.25)},

  // ---- Manzana Jesuítica: la manzana entera es un solid sin puertas; se dibuja adentro de ella
  jesuitas(cx,cz){const P=this.PIE,A=this.ARE,X0=cx-10,Z0=cz-10,X1=cx+10,Z1=cz+10,cal='#f2ece0',oc='#c8a070',nx0=X0+5,nx1=X0+12.5,nm=(nx0+nx1)/2;
    flat('grass',nx1,Z0+2,X1-5,Z1-.5,.17,4);
    // la iglesia: nave a lo largo de z con el frente de piedra mirando a la calle (+z), techo de tejas y cúpula en el crucero
    box('piedra',nx0,Z0+2,nx1,Z1-.4,.15,9.5,10,12,A,null);this.techo(nx0,Z0+2,nx1,Z1-.4,9.5,3,'z',A,.3);
    for(let q=Z0+4;q<Z1-2;q+=3.2){cube(nx1+.25,.15,q,.3,8.6,.5,P);this.hole('x',nx1,q+1.6,4.6,.8,2.4)}
    box('piedra',nx0-.5,Z1-.4,nx1+.5,Z1,.15,11.2,10,12,P,null);quad('flat',[nx0-.5,11.2,Z1],[nx1+.5,11.2,Z1],[nm,14.2,Z1],[nm,14.2,Z1],[0,0,1],[[0,0],[1,0],[.5,1],[.5,1]],P);
    for(const q of[nx0-.2,nx1+.2])cube(q,.15,Z1+.05,.5,11,.35,A);cube(nm,11,Z1+.05,8.8,.3,.4,A);
    this.hole('z',Z1,nm,.15,2,3.3,'#3d2a22');geo('flat',G.arc,nm,3.45,Z1+.05,P,1.05,1.05,.6);geo('glow',G.sph,nm,8,Z1+.04,'#ffcf7a',.7,.7,.06);geo('flat',G.tor,nm,8,Z1+.06,A,.75,.75,.75);
    for(const q of[nm-2.4,nm+2.4]){this.hole('z',Z1,q,5,.6,1.6);geo('flat',G.arc,q,6.6,Z1+.05,P,.32,.32,.4)}
    geo('flat',G.cone,nm,14.6,Z1,P,.22,.9,.22);cube(nm,14.9,Z1,.07,1,.07,'#2b2631');
    geo('piedra',G.cyl,nm,13.4,cz-1,A,2.3,2.2,2.3);for(let k=0;k<6;k++){const t=k*1.047;cube(nm+Math.cos(t)*2.28,12.9,cz-1+Math.sin(t)*2.28,.45,1,.45,'#2a1e1a')}
    geo('flat',G.dome,nm,14.5,cz-1,'#cfb38a',2.4,2.8,2.4,.04,0,0);geo('flat',G.cyl,nm,17.6,cz-1,P,.4,1,.4);geo('flat',G.cone,nm,18.5,cz-1,'#cfb38a',.5,.9,.5);
    // campanario en la esquina de afuera del frente, con el campanil abierto y una cupulita torcida
    const tx=X0+2.25,tz=Z1-2;box('piedra',X0,Z1-4,X0+4.5,Z1,.15,14.5,10,12,A,null);cube(tx,14.5,tz,4.8,.3,4.3,P);this.rot(tx,14.8,tz,3.9,2.6,3.6,A,0,.03,'piedra');
    for(const[f,w,p]of[['z',tz+1.8,tx],['x',tx+1.95,tz],['-x',tx-1.95,tz]]){this.hole(f,w,p,15.1,1,1.8);geo('flat',G.arc,f=='z'?p:w+(f=='x'?.05:-.05),16.9,f=='z'?w+.05:p,P,.55,.55,.5,0,f=='z'?0:1.571,0)}
    geo('glow',G.cone,tx,15.2,tz,'#ffcf7a',.45,.6,.45);geo('flat',G.dome,tx,17.4,tz,'#cfb38a',1.7,1.8,1.6,0,0,-.06);cube(tx,19.1,tz,.07,1,.07,'#2b2631');cube(tx,19.7,tz,.45,.07,.07,'#2b2631');
    // el colegio: frente largo y bajo de cal sobre la calle (+x), zócalo ocre, ventanas con reja, portón y techo de tejas
    box('colonial',X1-5,Z0,X1,Z1,.15,5.2,10,12,cal,null);this.techo(X1-5,Z0,X1,Z1,5.2,2,'z',cal);
    box('colonial',X0,Z0,X1-5,Z0+2,.15,5.2,10,12,cal,null);box('colonial',X0,Z0+2,nx0,Z1-4,.15,5.2,10,12,cal,null);this.techo(X0,Z0+2,nx0,Z1-4,5.2,1.6,'z',cal);
    cube(X1+.02,.15,cz,.1,.6,20,oc);cube(X1+.04,4.85,cz,.16,.3,20.2,oc);
    const dz=Z0+8;for(let q=Z0+1.6;q<Z1;q+=2.4)if(Math.abs(q-dz)>1.4&&Math.abs(q-(cz+5))>1.7)this.hole('x',X1,q,1.5,1,1.7,'#2a2230',1);
    this.hole('x',X1,dz,.15,1.7,2.9,'#5a3a26');geo('flat',G.arc,X1+.04,3.05,dz,oc,.95,.95,.5,0,1.571,0);cube(X1+.05,3.3,dz,.08,1.2,2.4,oc);
    // la galería del patio: arcos bajos de cal contra el colegio
    for(let q=Z0+3;q<Z1-1;q+=2){cube(X1-5.3,.15,q,.4,2.6,.4,cal);geo('flat',G.arc,X1-5.3,2.75,q+1,cal,.8,.8,.5,0,1.571,0)}cube(X1-5.3,2.75,cz,.6,.4,19,cal)},

  // ---- Capuchinos: la iglesia de ladrillo con su techo a dos aguas, contrafuertes, ventanas en punta y pináculos; la torre alta termina en aguja torcida
  capuchinos(){const x=-32,z=96,L='#9c5a44',Lc='#d8b48c';
    this.techo(x-9,z-6,x+5,z+6,11,3.6,'x','#c99a78',.3);
    for(let q=x-7.5;q<x+5;q+=3){for(const s of[-1,1]){cube(q,.15,z+s*6.25,.6,9.5,.5,L);geo('flat',G.cone,q,10.6,z+s*6.25,Lc,.3,1.6,.3);if(q<x+4)this.hole(s>0?'z':'-z',z+s*6,q+1.5,3.5,.7,4,'#2a1e1a');if(q<x+4)geo('flat',G.cone,q+1.5,7.95,z+s*6.04,'#2a1e1a',.35,.9,.05)}}
    // frente del cuerpo central: mojinete en punta con pináculos
    quad('flat',[x+8.82,12.15,z-3],[x+8.82,12.15,z+3],[x+8.82,15.4,z],[x+8.82,15.4,z],[1,0,0],[[0,0],[1,0],[.5,1],[.5,1]],'#c99a78');
    for(const q of[-3,0,3])geo('flat',G.cone,x+8.8,q?13.2:16.2,z+q,Lc,.25,1.6,.25);
    // torre alta: pináculos en las esquinas y aguja que se tuerce
    for(const a of[-2,2])for(const b of[-2,2])geo('flat',G.cone,x+7+a,18.3,z-5+b,Lc,.3,2.2,.3);
    geo('flat',G.cyl,x+7,23.6,z-5,'#6b5a72',.35,1.4,.35,0,0,.06);geo('flat',G.cone,x+7.1,25.3,z-5,'#6b5a72',.4,2.2,.4,0,0,.1);cube(x+7.2,26.3,z-5,.06,1.1,.06,'#2b2631');
    // la otra, la que quedó corta: baranda de pináculos y techito
    for(const a of[-2,2])for(const b of[-2,2])geo('flat',G.cone,x+7+a,14,z+5+b,Lc,.28,1.8,.28);geo('flat',G.cone,x+7,14.2,z+5,'#6b5a72',2,2.2,2);
    for(const[q,h]of[[-5,17],[5,13]]){box('piedra',x+4.97,z+q-2.03,x+9.03,z+q+2.03,.15,h+.15,2,h/3,'#b8654a',null);for(let k=4;k<h;k+=4)box('flat',x+4.94,z+q-2.06,x+9.06,z+q+2.06,k-.12,k+.12,1,1,'#ead2b4',null)}
    for(const s of[-5,5])this.hole('x',x+9.09,z+s,8.5,.9,2.4,'#2a1e1a')},

  // ---- Buen Pastor: borde de azulejos, coronamiento y la fila de picos de la fuente (adentro de su solid)
  pastor(){const z=96,C=['#2f6fc4','#f4f0e8','#25a08e','#f4f0e8'];
    for(let i=0;i<18;i++){const x=-4.5+i*.5+.25,c=C[i%4];cube(x,.2,z+2.52,.48,.42,.03,c);cube(x,.2,z-2.52,.48,.42,.03,C[(i+2)%4])}
    for(let i=0;i<10;i++){const q=z-2.5+i*.5+.25,c=C[i%4];cube(4.52,.2,q,.03,.42,.48,c);cube(-4.52,.2,q,.03,.42,.48,c)}
    for(const[a,b,c,d]of[[-4.6,z-2.6,4.6,z-2.2],[-4.6,z+2.2,4.6,z+2.6],[-4.6,z-2.2,-4.2,z+2.2],[4.2,z-2.2,4.6,z+2.2]])box('flat',a,b,c,d,.66,.9,1,1,'#f0c8b0','#ffd8c0');
    for(let i=0;i<8;i++){const x=-3.5+i;geo('flat',G.cyl,x,.75,z,'#c9ccd6',.09,.12,.09);geo('flat',G.cyl,x,.75,z+(i%2?1.2:-1.2),'#c9ccd6',.07,.1,.07)}
    for(const a of[-4.4,4.4])for(const b of[-2.4,2.4])geo('flat',G.sph,a,1.05,z+b,'#ffd8c0',.22,.18,.22)},

  // ---- La Cañada: el muro de piedra en bloques a lo largo del arroyo y por fuera de las barandas
  canada(){const C=['#cbb48e','#bda27c','#d9c49e','#a88f6c','#c4aa84'],xs=new Set;for(const s of W.solids)if(Math.abs(s.x1-s.x0-7)<.01&&Math.abs(s.z1-s.z0-10.7)<.01)xs.add((s.x0+s.x1)/2+','+Math.round((s.z0+s.z1)/2/B)*B);
    for(const k of xs){const[x,z]=k.split(',').map(Number);
      for(const[s,w]of[[1,x-3+.02],[-1,x+3-.02]])for(let r=0;r<6;r++){const y0=-1.6+r*.43,y1=y0+.4;let p=z-12+(r%2?.6:0);
        while(p<z+12){const l=.9+HSH(p,y0,s+71)*.7,e=Math.min(z+12,p+l-.06),br=Math.abs(p-z)<1.5||Math.abs(e-z)<1.5;if(!(br&&y1>.15))quad('piedra',[w,y0,s>0?e:p],[w,y0,s>0?p:e],[w,y1,s>0?p:e],[w,y1,s>0?e:p],[s,0,0],[[0,0],[1,0],[1,.3],[0,.3]],hpick(C,p,y0+s,72));p+=l}}
      for(const[s,w]of[[-1,x-3.52],[1,x+3.52]])for(let r=0;r<2;r++){const y0=.17+r*.4;let p=z-12+(r?.5:0);
        while(p<z+12){const l=1+HSH(p,y0,s+73)*.6,e=Math.min(z+12,p+l-.06);if(!(e>z-1.3&&p<z+1.3))quad('piedra',[w,y0,s>0?p:e],[w,y0,s>0?e:p],[w,y0+.36,s>0?e:p],[w,y0+.36,s>0?p:e],[s,0,0],[[0,0],[1,0],[1,.3],[0,.3]],hpick(C,p,y0-s,74));p+=l}}}},

  // ---- Nueva Córdoba: torres de ladrillo arriba de los edificios, con losas blancas cada piso
  torre(x0,z0,y){if(HSH(x0,z0,73)>.5)return;const H=6+(HSH(z0,x0,74)*4|0)*3,y0=y+.6,c=hpick(['#c4603f','#b5553a','#d07050'],x0,z0,75);
    box('brick',x0+1.2,z0+1.2,x0+8.8,z0+8.8,y0,y0+H,10,12,c,'#6b5a5a');for(let f=3;f<H;f+=3)box('flat',x0+1,z0+1,x0+9,z0+9,y0+f-.1,y0+f+.1,1,1,'#f0e6da',null);
    cube(x0+5,y0+H,z0+5,3,1.6,2.4,'#6b6068');if(HSH(x0,z0,76)<.5)geo('flat',G.cyl,x0+3,y0+H+1.6,z0+3,'#2b2631',.04,3,.04);return 1},

  // ---- Bodegón de esquina: zócalo de azulejo verde, puerta de madera, pizarrón y cartel colgado en diagonal con su farol
  bodegon(cx,cz){const X=cx+10,Z=cz+10,V=['#2f7a55','#3f9a6a'];DET=1;
    for(let k=0;k<7;k++)for(let r=0;r<2;r++){const c=V[(k+r)%2];cube(X+.03,.15+r*.45,Z-3.25+k*.46,.05,.44,.44,c);cube(X-3.25+k*.46,.15+r*.45,Z+.03,.44,.44,.05,c)}DET=0;
    this.hole('z',Z,X-1.4,.15,1.3,2.5,'#5a3422');cube(X-1.4,2.7,Z+.05,1.3,.4,.06,'#ffcf7a','glow');cube(X+.05,1.1,Z-2,.06,1.2,.9,'#1f3a2e');
    DET=1;for(let k=0;k<4;k++)cube(X+.09,1.3+k*.22,Z-2,.02,.04,.5+HSH(cx,k,77)*.25,'#f4f0e8');DET=0;
    cube(X+.25,3.4,Z+.25,.08,.08,.08,'#17131c');this.rot(X+.55,3.43,Z+.55,1.1,.06,.06,'#17131c',-.785);this.rot(X+.75,2.5,Z+.75,1.2,.8,.08,'#8a3a22',-.785);this.rot(X+.75,2.6,Z+.75,.9,.5,.1,'#f4e2b0',-.785);
    geo('glow',G.sph,X+.35,2.95,Z+.35,'#ffcf7a',.16,.2,.16)},

  // ---- Galería colonial de Güemes: pilastras, arcos y alero de tejas sobre la vereda (arriba de la cabeza, sin postes)
  galeria(f,w,o){const c='#f2ece0',T=this.TJ;for(let q=0;q<=10;q+=2.5){const[x,z]=onFace(f,w,o+q,.09);cube(x,.15,z,f=='x'?.18:.35,3.3,f=='x'?.35:.18,c)}
    for(let q=1.25;q<10;q+=2.5){const[x,z]=onFace(f,w,o+q,.1);geo('flat',G.arc,x,2.45,z,c,1.05,.95,.8,0,f=='x'?1.571:0,0)}
    const P=f=='x'?[[w,3.95,o],[w,3.95,o+10],[w+1.35,3.45,o+10],[w+1.35,3.45,o]]:[[o+10,3.95,w],[o,3.95,w],[o,3.45,w+1.35],[o+10,3.45,w+1.35]];
    for(let k=0;k<5;k++){const t0=k/5,t1=(k+1)/5,l=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);quad('roof',l(P[0],P[3],t0),l(P[1],P[2],t0),l(P[1],P[2],t1),l(P[0],P[3],t1),f=='x'?[.35,.94,0]:[0,.94,.35],[[0,0],[1,0],[1,1],[0,1]],T[k%2])}
    for(let q=1.25;q<10;q+=2.5){const[x,z]=onFace(f,w,o+q,.55);geo('flat',G.cyl,x,3.35,z,'#5a3a26',.05,1.2,.05,f=='z'?.9:0,0,f=='x'?-.9:0)}},

  // ---- afiches pegados en las medianeras (las caras ciegas de la manzana): política y baile, todo inventado
  AF:[['LISTA 9','FRENTE VECINAL','DE LA CAÑADA','#14324a','#f4f0e8','#ffd23f'],['VOTÁ','PARTIDO','DEL BARRIO','#c8609a','#fff3dc','#17131c'],['LISTA 22','UNIÓN DEL ALTO','AGUA PARA TODOS','#2f7a55','#f4f0e8','#ffd23f'],['LISTA 4','JUVENTUD','DEL PUENTE','#e8e2d6','#c8322f','#17131c'],
    ['GRAN BAILE','LOS TERMOS','DEL SUR','#ffd23f','#c8322f','#17131c'],['CUARTETAZO','LA BANDA','DEL PIOLÍN','#17131c','#ff7ab0','#7fd8ff'],['MATINÉE','LA PIRUETA','CUARTETERA','#ff8a2a','#fff3dc','#17131c'],['BAILE','CHANGO MOLLE','Y SU ACORDEÓN','#25a08e','#fff3dc','#ffd23f']],
  afiTex(){return cv(1024,1024,g=>this.AF.forEach(([a,b,c,bg,fg,ac],i)=>{const x=i%4*256,y=i<4?0:512;g.save();g.translate(x,y);g.fillStyle=bg;g.fillRect(4,4,248,504);g.fillStyle=ac;g.fillRect(4,4,248,120);
    g.textAlign='center';g.textBaseline='middle';const fit=(t,y,s,col)=>{g.fillStyle=col;let z=s;do g.font=`800 ${z-=3}px "Barlow Condensed",sans-serif`;while(g.measureText(t).width>226&&z>12);g.fillText(t,128,y)};
    fit(a,64,86,bg);fit(b,230,74,fg);fit(c,320,64,fg);g.fillStyle=ac;i<4?g.fillRect(40,400,176,10):[0,1,2].forEach(k=>{g.beginPath();g.arc(70+k*58,440,20,0,7);g.fill()});
    g.fillStyle='rgba(23,19,28,.18)';for(let k=0;k<30;k++)g.fillRect(HSH(i,k,78)*250,HSH(k,i,79)*500,2+HSH(k,k,80)*5,1);g.restore()}))},
  afiche(f,w,p,y,ww,h,i){const u=i%4*.25,v=i<4?.5:0,uv=[[u,v],[u+.25,v],[u+.25,v+.5],[u,v+.5]],a=p-ww/2,b=p+ww/2;
    f=='-x'?quad('afiche',[w-.03,y,a],[w-.03,y,b],[w-.03,y+h,b],[w-.03,y+h,a],[-1,0,0],uv):quad('afiche',[b,y,w-.03],[a,y,w-.03],[a,y+h,w-.03],[b,y+h,w-.03],[0,0,-1],uv)},
  medianera(cx,cz){for(const f of['-x','-z'])for(const s of[-10,0]){const w=f=='-x'?cx-10:cz-10,o=f=='-x'?cz+s:cx+s,k=HSH(w,o,81);if(k>.7)continue;
    this.cnt('afiche');const i=hpick([0,1,2,3,4,5,6,7],w,o,82),j=hpick([0,1,2,3,4,5,6,7],o,w,83),n=3+(HSH(o,w,84)*4|0),p0=o+1+HSH(w,o,85)*(8-n*.78);
    for(let q=0;q<n;q++)this.afiche(f,w,p0+q*.78+.38,.95,.76,1.14,q%3==2?j:i);
    if(k<.35)this.afiche(f,w,o+5+(k-.17)*6,4.05,1.7,2.3,j)}},
  // mancha de color del neón en la pared: un halo plano, sin luz de verdad (se apaga de día como los charcos de luz)
  mancha(f,w,p,i,h){const y0=3.95-1.3,y1=(h>1?8.8:6.2)+1.3,c=this.NEC[i]||'#ff7ab0',uv=[[0,0],[1,0],[1,1],[0,1]],a=p-2.4,b=p+2.4,o=w+.03;
    const P=f=='x'?[[o,y0,b],[o,y0,a],[o,y1,a],[o,y1,b]]:[[a,y0,o],[b,y0,o],[b,y1,o],[a,y1,o]],n=f=='x'?[1,0,0]:[0,0,1];
    quad('pool',P[0],P[1],P[2],P[3],n,uv,c);quad('pool',P[1],P[0],P[3],P[2],n,uv,c)},
  // ---- carro de choripán: parrilla con brasas, chimenea con humo, flecos en la sombrilla y la tabla pintada (todo dentro del puesto)
  chori(a,b){cube(a-.55,1.26,b-.2,.12,1.3,.12,'#2b2631');geo('flat',G.cone,a-.55,2.62,b-.2,'#2b2631',.16,.15,.16);
    DET=1;for(const[q,y,r]of[[0,2.95,.22],[.08,3.35,.3],[-.05,3.8,.38]])geo('flat',G.ico,a-.55+q,y,b-.2+q,'#d8d4cc',r,r*.8,r,y,y*2);DET=0;
    geo('flat',G.cyl,a+.8,2.82,b-.3,'#c8322f',1.28,.14,1.28);cube(a,.62,b+.42,1.5,.42,.04,'#f4e2b0');cube(a,.72,b+.45,1.2,.1,.02,'#c8322f');cube(a-.98,.9,b,.06,.06,.7,'#3a3340');
    DET=1;geo('glow',G.ico,a-.3,1.27,b,'#ff6a2a',.2,.06,.2);for(const q of[-.2,0,.2])geo('flat',G.cyl,a+.45+q,1.36,b-.25,q?'#3f9a55':'#c8322f',.06,.18,.06);DET=0},
};
// el material de los afiches de medianera: va a la textura en arreglo de urbe.js como los otros afiches
Urbe.S.afiche=[1,30,4];
{const mm=makeMats;makeMats=function(){mm();const t=UrbeH.afiTex();Tinta.print(t,5,34);const m=tex(t,0);W.mats.afiche=cutout(new THREE.MeshLambertMaterial({map:m,emissiveMap:m,emissive:0xffffff,emissiveIntensity:.3,vertexColors:true}))}}
// manzanas: la de los jesuitas se dibuja de nuevo (lo de antes se tira a un balde que no se usa: mismos RND, mismo solid);
// las demás suman torres, galerías, bodegones y afiches según el barrio
{const bf=buildings;buildings=function(cx,cz,zone){const H=UrbeH,jes=cx==H.JES[0]&&cz==H.JES[1],ns=W.spots.length;let b0;
  if(jes){b0=bucket;const k={p:[],n:[],u:[],c:[]};bucket=()=>{k.p.length=k.n.length=k.u.length=k.c.length=0;return k}}
  try{bf(cx,cz,zone)}finally{if(jes)bucket=b0}
  try{if(jes){W.spots.length=ns;H.jesuitas(cx,cz);H.cnt('jesuitas');return}
    if(zone=='guemes')for(const f of['x','z'])for(const s of[-10,0]){H.galeria(f,f=='x'?cx+10:cz+10,(f=='x'?cz:cx)+s);H.cnt('galeria',cx,cz)}
    if(['centro','guemes','alberdi','alta','vicente'].includes(zone)&&HSH(cx,cz,86)<.45){H.bodegon(cx,cz);H.cnt('bodegon',cx+10,cz+10)}
    if(zone!='uni')H.medianera(cx,cz)}catch(e){console.warn('urbeHitos',e)}}}
{const fr=Ciu.frente;Ciu.frente=function(x0,z0,y,zone,col){const r=fr.apply(this,arguments);if(zone=='nueva'&&UrbeH.torre(x0,z0,y))UrbeH.cnt('torre',x0,z0);return r}}
{const bl=blade;blade=function(f,w,p,i,h){bl(f,w,p,i,h);UrbeH.mancha(f,w,p,i,h);UrbeH.cnt('mancha')}}
{const st=stall;stall=function(a,b,t,c){st(a,b,t,c);if(t=='choripan'){UrbeH.chori(a,b);UrbeH.cnt('chori',a,b)}}}
{const h=Mundo.hitos;Mundo.hitos=function(){const r=h.apply(this,arguments);for(const k of['catedral','capuchinos','pastor','canada'])try{const o=DET;DET=0;UrbeH[k]();DET=o;UrbeH.cnt(k)}catch(e){console.warn('urbeHitos',k,e)}return r}}
