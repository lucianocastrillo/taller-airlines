// La calle se mueve sola: gente que se sienta, charla, cruza en la esquina, espera el bondi y sale corriendo cuando hay tiros. Y el bondi, que para y levanta.
// Todo se apoya en las rondas de life.js: cada persona puede dejar un rato su ronda (a.q) y después vuelve. No agrega gente: la misma cantidad, con más para hacer.
const Vere={C:[],cd:{},gr:0,D:{susto:['¡Corré, corré!','¡Están a los tiros!','¡Al piso, culiado!','¡Ay, mamita!','¡Yo no vi nada!','¡Otra vez, che!'],manos:['¡Tranqui, tranqui, no tengo nada!','¡Llevate todo, amigo!','¡Pará, pará, pará!','¿Qué hice yo?'],para:['Hace media hora que no pasa','Dicen que viene uno atrás','¿Pasó el siete?','Seguro viene lleno'],charla:['¿Y tu vieja?','No te puedo creer','Te juro por mi vida','Dale, avisame','Está todo carísimo','¿El domingo comemos?']},
  // asientos de la calle, sin contar los de adentro
  sil(){return this.S||(this.S=W.seats.filter(s=>s.x<600&&!roomAt(s.x,s.z)&&!NPCS.some(n=>Math.hypot(n.x-s.x,n.z-s.z)<1.2)))},
  libre(x,z,X,Z,m=0){const l=Math.hypot(X-x,Z-z),n=Math.ceil((l-m)/.45);for(let i=1;i<=n;i++){const k=i*.45/l;if(k*l>l-m)break;if(blocked(x+(X-x)*k,z+(Z-z)*k))return 0}return 1},
  suelta(a){const q=a.q;if(!q)return;if(q.s)q.s.tk=0;if(q.p)q.p.n[q.sl]=0;const o=q.o;a.q=null;const A=a.act;if(A){A.seated=null;A.duck=0;A.pan=0;if(A.pose!='dead')A.pose='idle'}if(o&&o.q&&o.q.o==a)this.suelta(o)},
  pon(a,q){this.suelta(a);a.q={g:a.ring,...q}},
  // camina derecho hasta un punto; devuelve 1 al llegar
  anda(q,X,Z,v,dt){const dx=X-q.x,dz=Z-q.z,d=Math.hypot(dx,dz),s=v*dt;q.f=d>.02?Math.atan2(dx,dz):q.f;if(d<=s+.03){q.x=X;q.z=Z;return 1}q.x+=dx/d*s;q.z+=dz/d*s;return 0},
  ped(a,x,z,hx,hz,dt){let q=a.q;const A=a.act,cerca=A?.root.visible;if(!q){a.qc=(a.qc??rnd(1,9))-dt;if(a.qc<=0){a.qc=rnd(1.2,3);if(cerca&&!(a.wait>0)&&!(a.mv>1)&&!a.ex)this.elige(a,x,z,hx,hz)}q=a.q;if(!q){if(a.mv>1&&(a.mt-=dt)<=0){a.v=a.v0;a.mv=0;if(A)A.pan=0}else if(A&&a.mv>1){A.ouch=Math.max(A.ouch||0,.2);A.pan=a.i%3?1:0}return null}}
    if(a.wait>0)return{x:q.x,z:q.z,f:q.f,mv:0};
    let mv=0,y=0;q.t=(q.t||0)+dt;const v=q.v||a.v||1.4,paso=v>3?1.35:.62;
    switch(q.k){
      case'banco':if(!q.ya){mv=paso;if(this.anda(q,q.s.x+Math.sin(q.s.f)*.55,q.s.z+Math.cos(q.s.f)*.55,v,dt)){q.ya=1;q.t=0}}else if(q.t<q.T){q.x=q.s.x;q.z=q.s.z;q.f=q.s.f;y=-.42;if(A){A.seated='s';A.sh=q.s.h}}else{if(A)A.seated=null;q.x=q.s.x+Math.sin(q.s.f)*.55;q.z=q.s.z+Math.cos(q.s.f)*.55;q.s.tk=0;q.s=null;q.k='vuelve';}break;
      case'vuelve':mv=paso;if(this.anda(q,x,z,v,dt)){const c=q.co;this.suelta(a);if(c)this.corre(a,c);return{x,z,f:Math.atan2(hx,hz),mv}}break;
      case'charla':if(q.t>q.T||!q.o?.q){this.suelta(a);return null}q.f=Math.atan2(q.o.x-q.x,q.o.z-q.z);if(A){const n=Math.floor(q.t/1.7),mio=(n+q.n)%2;A.talk=mio?.3:0;A.pose=mio&&n%4==1+q.n?'point':!mio&&n%5==2?'laugh':'idle';if(mio&&q.l!=n){q.l=n;if(Math.random()<.3&&Math.hypot(a.x-me.x,a.z-me.z)<13)say({x:q.x,z:q.z,a:A},pick(this.D.charla),1.8)}}break;
      case'pausa':if(q.t>q.T){this.suelta(a);return null}if(A)A.pose='fumar';break;
      case'cruza':if(!q.ya){q.f=Math.atan2(q.X-q.x,q.Z-q.z);const mx=(q.X+q.x)/2,mz=(q.Z+q.z)/2,n=LIFE.N.car[clamp(OPT.q|0,0,2)];q.ya=q.t>.6&&(q.t>5||!LIFE.A.car.some(c=>c.i<n&&c.ring&&c.go&&!(c.hide>0)&&(mx-c.x)*c.hx+(mz-c.z)*c.hz>-2&&Math.hypot(c.x-mx,c.z-mz)<11)&&!Bondi.cerca(mx,mz,12))?1:0}else{mv=Math.max(paso,.7);this.C.push(q);if(this.anda(q,q.X,q.Z,Math.max(v,1.7),dt)){a.ring=q.G;a.t=q.T2;a.dir=q.d2;const c=q.co,P={x:q.X,z:q.Z,f:q.f,mv};this.suelta(a);if(c)this.corre(a,c);return P}}break;
      case'para':if(!q.ya){mv=paso;if(this.anda(q,q.X,q.Z,v,dt)){q.ya=1;q.t=0}}else{q.f=q.F+Math.sin(q.t*.35+a.i)*.5;if(A&&q.t>4&&(q.h=(q.h??rnd(3,12))-dt)<0){q.h=rnd(14,30);if(Math.hypot(a.x-me.x,a.z-me.z)<13)say({x:q.x,z:q.z,a:A},pick(this.D.para),2.2)}if(q.t>70){q.p.n[q.sl]=0;q.p=null;q.k='vuelve'}}break;
      case'sube':mv=paso;if(this.anda(q,q.X,q.Z,1.9,dt)||q.t>5){this.suelta(a);if(A)A.root.visible=false;a.hide=rnd(4,9);a.ring=null;Bondi.g++;return{x:0,z:0,f:0,mv:0,y:-40}}break;
      case'agacha':if(A){A.duck=1;A.ouch=.2;A.pan=1}if(q.t>q.T){const c=q.co;q.k='vuelve';q.v=4.4;q.co=c;if(A){A.duck=0}}break;
      case'manos':q.f=Math.atan2(me.x-q.x,me.z-q.z);if(A){A.pan=1;A.ouch=.2}if(this.apunta(a))q.t=0;else if(q.t>1.4){const c={x:me.x,z:me.z};this.suelta(a);this.corre(a,c);return null}break;
    }
    if(v>3&&A){A.ouch=.2;A.pan=a.i%3?1:0}return{x:q.x,z:q.z,f:q.f,mv,y}},
  // qué hace el que anda paseando
  elige(a,x,z,hx,hz){const r=Math.random(),lx=x-a.ring.i*B,lz=z-a.ring.j*B;
    if(r<.3){const s=this.sil().filter(s=>!s.tk&&Math.abs(s.x-x)<9&&Math.abs(s.z-z)<9&&Math.hypot(s.x-me.x,s.z-me.z)>1.4&&this.libre(x,z,s.x+Math.sin(s.f)*.55,s.z+Math.cos(s.f)*.55,1.1))[0];if(s){this.pon(a,{k:'banco',x,z,f:0,s,T:rnd(16,50)});s.tk=1;a.qc=rnd(20,50);return}}
    if(r<.62){for(const p of Bondi.paradas()){if(Math.hypot(p.x-x,p.z-z)>12)continue;const i=p.sl.findIndex((s,i)=>!p.n[i]);if(i<0||!this.libre(x,z,p.sl[i][0],p.sl[i][1]))continue;this.pon(a,{k:'para',x,z,f:0,p,sl:i,X:p.sl[i][0],Z:p.sl[i][1],F:p.f});p.n[i]=1;a.qc=9;return}}
    if(r<.9&&Math.abs(lx)>8&&Math.abs(lz)>8){let b=null;for(const G of LIFE.rings.ped){if(Math.abs(G.i-a.ring.i)+Math.abs(G.j-a.ring.j)!=1)continue;const P=LIFE.at(G.r,G.c,0)[4];for(let t=0;t<P;t+=.7){const w=LIFE.at(G.r,G.c,t),X=w[0]+G.i*B,Z=w[1]+G.j*B,d=Math.hypot(X-x,Z-z)+Math.random()*.4;if(d<13&&(!b||d<b.d))b={d,G,t,X,Z,w}}}if(b&&this.libre(x,z,b.X,b.Z)){this.pon(a,{k:'cruza',x,z,f:Math.atan2(hx,hz),X:b.X,Z:b.Z,G:b.G,T2:b.t,d2:Math.random()<.5?1:-1});a.qc=rnd(8,20);return}}
    const n=LIFE.N.ped[clamp(OPT.q|0,0,2)],o=LIFE.A.ped.find(o=>o!=a&&o.i<n&&!o.q&&o.ring&&!(o.hide>0)&&!(o.wait>0)&&!(o.mv>1)&&!o.ex&&o.act?.root.visible&&(d=>d>.75&&d<2.2)(Math.hypot(o.x-x,o.z-z)));
    if(o){const T=rnd(8,18),f=Math.atan2(o.x-x,o.z-z);this.pon(a,{k:'charla',x,z,f,T,n:0,o});this.pon(o,{k:'charla',x:o.x,z:o.z,f:f+3.14,T,n:1,o:a});a.qc=o.qc=rnd(18,40);return}
    if(r>.95){this.pon(a,{k:'pausa',x,z,f:Math.atan2(lx,lz),T:rnd(7,16)});a.qc=rnd(15,30)}},
  apunta(a){if(!(Mira.u>.6)||me.dead)return 0;const dx=a.x-me.x,dz=a.z-me.z,d=Math.hypot(dx,dz);return d<8&&d>.3&&(dx*Mira.dv.x+dz*Mira.dv.z)/d>.955?1:0},
  // salir corriendo por la vereda, para el lado que aleja
  corre(a,c){if(!a.ring)return;const g=a.ring,l=LIFE.at(g.r,g.c,a.t),X=l[0]+g.i*B-c.x,Z=l[1]+g.j*B-c.z;a.dir=X*l[2]+Z*l[3]>=0?1:-1;if(!(a.mv>1))a.v0=a.v;a.v=rnd(4.2,5.4);a.mv=1.35;a.mt=rnd(4,8)},
  // un tiro o una explosión en ese punto
  susto(x,z,r){if(!LIFE.A||T||In.r||mode!='play'||x>600)return;if(time-(this.st||-9)<.3)return;this.st=time;const n=LIFE.N.ped[clamp(OPT.q|0,0,2)],c={x,z};let di=0;
    for(const a of LIFE.A.ped){if(a.i>=n||!a.ring||a.hide>0||a.x===undefined)continue;const d=Math.hypot(a.x-x,a.z-z);if(d>r)continue;const q=a.q;a.qc=rnd(12,25);
      if(q){if(q.k=='sube'||q.k=='agacha')continue;if(q.k=='vuelve'||q.k=='cruza'){q.v=4.6;q.co=c;q.ya=1;continue}const p={x:q.s&&q.ya?q.s.x+Math.sin(q.s.f)*.55:q.x,z:q.s&&q.ya?q.s.z+Math.cos(q.s.f)*.55:q.z,f:q.f};this.pon(a,{...p,k:'vuelve',v:4.6,co:c})}
      else if(!(a.mv>1)&&d<r*.6&&a.i%4==1)this.pon(a,{k:'agacha',x:a.x,z:a.z,f:Math.atan2(a.hx||0,a.hz||1),T:rnd(1.6,3.2),co:c});else if(a.mv>1)a.mt=rnd(4,7);else this.corre(a,c);
      if(di<2&&a.act?.root.visible&&Math.random()<.4&&time-(this.gr||0)>2.5){di++;say({x:a.x,z:a.z,a:a.act},pick(this.D.susto),1.8)}}if(di)this.gr=time;
    for(const a of LIFE.A.dog)if(a.ring&&a.x!==undefined&&Math.hypot(a.x-x,a.z-z)<r)a.wait=0},
  // los que quedaron lejos vuelven a aparecer del lado que no se ve: la misma cantidad de gente y autos, pero alrededor tuyo
  choca(g){const b=Bondi.G?.g;return b&&Math.abs(g.i-b.i)<2&&Math.abs(g.j-b.j)<2},
  junta(k,m0,m1){const A=LIFE.A[k],n=LIFE.N[k][clamp(OPT.q|0,0,2)],i=this['j'+k]=((this['j'+k]|0)+1)%n,a=A[i];if(!a||a.hide>0||a.q||a.stop||a.x===undefined)return;const da=a.ring?Math.hypot(a.x-me.x,a.z-me.z):1e3,ch=k=='car'&&a.ring&&this.choca(a.ring);if(da<(ch?46:m1+14))return;
    const R=LIFE.rings[k];for(let t=0;t<14;t++){const g=R[Math.random()*R.length|0],c=Math.hypot(g.i*B-me.x,g.j*B-me.z);if(c<m0-6||c>m1)continue;if(k=='car'&&(A.some(o=>o!=a&&o.ring==g)||this.choca(g)))continue;const P=LIFE.at(g.r,g.c,0)[4],u=Math.random()*P,w=LIFE.at(g.r,g.c,u),x=w[0]+g.i*B,z=w[1]+g.j*B,d=Math.hypot(x-me.x,z-me.z),dx=x-cam.position.x,dz=z-cam.position.z,D=cam.getWorldDirection(this.w3||(this.w3=new THREE.Vector3()));if(d<(dx*D.x+dz*D.z<0?m0-14:m0))continue;a.ring=g;a.t=u;a.dir=k=='car'||Math.random()<.5?1:-1;a.x=x;a.z=z;if(k=='car')a.v=rnd(6,8);return}},
  tick(dt){this.C.length=0;if(!LIFE.A)return;for(const a of LIFE.A.ped)if(a.q&&(a.hide>0||!a.ring||a.ring!=a.q.g))this.suelta(a);if(mode!='play'||T||In.r)return;
    if(Mira.u>.6&&!((this.k=(this.k|0)+1)%6))for(const a of LIFE.A.ped)if(a.act?.root.visible&&a.ring&&!(a.hide>0)&&!(a.mv>1)&&!['manos','sube','cruza','agacha'].includes(a.q?.k)&&this.apunta(a)){const p=a.q?.s&&a.q.ya?[a.q.s.x+Math.sin(a.q.s.f)*.55,a.q.s.z+Math.cos(a.q.s.f)*.55]:[a.x,a.z];this.pon(a,{k:'manos',x:p[0],z:p[1],f:0});if(time-(this.gr||0)>2.5){this.gr=time;say({x:a.x,z:a.z,a:a.act},pick(this.D.manos),2)}}
    this.junta('ped',42,74);this.junta('car',52,92);Bondi.tick(dt)}};
// El bondi: uno solo, da la vuelta a la manzana de la parada más cercana, frena, abre la puerta y levanta a los que esperan.
const Bondi={g:0,v:0,t:0,w:0,G:null,
  // cada parada con su ronda de autos, dónde frena y cuatro lugares para esperar
  paradas(){if(this.P)return this.P;const L=[];for(const[k,x,z]of STOPS){let b=null;for(const g of LIFE.rings.car){if(Math.abs(g.i*B-x)>24||Math.abs(g.j*B-z)>24)continue;const P=LIFE.at(g.r,g.c,0)[4],S=P/4;for(let t=0;t<P;t+=.5){const u=t%S;if(u<5||u>2*g.r-2*g.c-5)continue;const w=LIFE.at(g.r,g.c,t),d=Math.hypot(w[0]+g.i*B-w[3]*3.4-x,w[1]+g.j*B+w[2]*3.4-z);if(d<11&&(!b||d<b.d))b={d,g,t,w}}}
      if(!b)continue;const w=b.w,X=w[0]+b.g.i*B,Z=w[1]+b.g.j*B,rx=-w[3],rz=w[2],sl=[];for(let q=0;q<9&&sl.length<4;q++){const o=(q+1>>1)*(q%2?1:-1)*.85+2,s=3.5+q%2*.5,a=X+rx*s+w[2]*o,c=Z+rz*s+w[3]*o;if(!blocked(a,c))sl.push([a,c])}if(sl.length>1)L.push({k,x:X+rx*3.5,z:Z+rz*3.5,g:b.g,t:b.t,f:Math.atan2(-rx,-rz),sl,n:[0,0,0,0]})}return this.P=L},
  arma(){const A=this.a=new THREE.Group(),L=7.8,H=2.75,Wd=2.04,w=Wd/2,P=[],sh=new THREE.Shape(),l=L/2,r=.34,y0=.34;sh.moveTo(-l+.12,y0);sh.lineTo(l-.12,y0);sh.quadraticCurveTo(l,y0,l,y0+.14);sh.lineTo(l-.1,H-r);sh.quadraticCurveTo(l-.14,H,l-.14-r,H);sh.lineTo(-l+r,H);sh.quadraticCurveTo(-l,H,-l,H-r);sh.lineTo(-l,y0+.14);sh.quadraticCurveTo(-l,y0,-l+.12,y0);
    const b=.1,g=new THREE.ExtrudeGeometry(sh,{depth:Wd-2*b,bevelEnabled:true,bevelSize:b*.7,bevelThickness:b,bevelSegments:3,curveSegments:5});g.translate(0,0,-(Wd-2*b)/2);g.rotateY(-Math.PI/2);const X=S.box,bl='#2c5f9e',cr='#e9e2d2',am='#e0a92e',vi='#1c2432',ne='#1a181d';
    P.push([g,cr]);for(const a of[-1,1]){P.push([X,bl,a*(w+.004),.78,0,.012,.62,L-.3],[X,am,a*(w+.006),1.14,0,.014,.07,L-.3],[X,am,a*(w+.006),.44,0,.014,.05,L-.3]);for(let i=0;i<6;i++){const z=2.45-i*1.08;if(a<0&&(i==0||i==3))continue;P.push([X,ne,a*(w+.004),1.78,z,.02,.92,1.0],[X,vi,a*(w+.012),1.78,z,.02,.82,.9],[X,'#8f949e',a*(w+.026),1.98,z,.012,.025,.9])}
      for(const z of[-2.35,2.45])P.push([S.cyl,ne,a*(w-.1),.5,z,.56,.24,.56,0,0,1.571],[Coche.goma(1,16),'#141217',a*(w-.06),.45,z,.45,.45,.45],[Coche.taza(12),'#aeb2bc',a*(w-.05),.45,z,.45,.45,.45,0,a<0?Math.PI:0]);P.push([X,ne,a*(w+.16),1.95,l-.05,.1,.42,.2],[X,ne,a*(w+.08),2.12,l-.05,.2,.04,.04])}
    // huecos de las puertas, del lado de la vereda
    for(const z of[2.45-.02,-.79])P.push([X,ne,-(w-.02),1.38,z+.0,.07,1.98,1.02]);
    P.push([X,ne,0,1.62,l+.03,Wd-.26,1.26,.03],[X,vi,0,1.6,l+.05,Wd-.36,1.14,.03],[X,ne,0,1.6,l+.07,.05,1.14,.02],[X,ne,0,2.42,l-.02,Wd-.5,.3,.09],[X,ne,0,.5,l+.05,Wd-.1,.26,.12],[X,bl,0,.82,l+.03,Wd-.24,.3,.03],[X,vi,0,1.9,-l-.05,Wd-.5,.66,.03],[X,bl,0,.84,-l-.04,Wd-.24,.6,.03],[X,ne,0,.5,-l-.05,Wd-.1,.24,.12],[X,'#c9ccd6',-.02,2.86,-.7,1.3,.2,1.7],[S.cyl,ne,.3,1.2,l+.085,.018,.9,.018,0,0,.5],[S.cyl,ne,-.5,1.2,l+.085,.018,.9,.018,0,0,.5]);
    const m=merge(P),n=m.attributes.position.count,M=new Uint8Array(n);let v=0;for(const p of P){const c=p[0].index?p[0].index.count:p[0].attributes.position.count;M.fill(p[1]==vi?1:p[1]==cr||p[1]==bl||p[1]==am?0:2,v,v+c);v+=c}m.setAttribute('mq',new THREE.BufferAttribute(M,1));const mt=REAL?Coche.mat():new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad}),me1=new THREE.Mesh(m,mt);me1.castShadow=me1.receiveShadow=true;A.add(me1);
    const F=[];for(const a of[-1,1])F.push([X,'#fff0c8',a*.8,.82,l+.055,.3,.17,.03],[X,'#ff9a30',a*1.0,.82,l+.05,.09,.17,.03],[X,'#d8302a',a*.92,.84,-l-.075,.16,.34,.03]);A.add(new THREE.Mesh(merge(F),W.mats.glow));
    // puertas de dos hojas
    this.pu=[];for(const z of[2.43,-.79])for(const s of[-1,1]){const d=new THREE.Mesh(merge([[X,ne,0,0,0,.035,1.9,.49],[X,'#33424e',-.01,.22,0,.035,1.3,.38]]),new THREE.MeshToonMaterial({vertexColors:true,gradientMap:bleGrad}));d.position.set(-(w+.012),1.38,z+s*.25);d.userData.z=z;d.userData.s=s;A.add(d);this.pu.push(d)}
    const c=In.sign('C7  CENTRO',1.5,.26,'#ffb52e','#120f14');c.position.set(0,2.42,l+.035);A.add(c);A.visible=false;scene.add(A)},
  cerca(x,z,r){return this.G&&this.v>.4&&Math.hypot(this.x-x,this.z-z)<r?1:0},
  // la puerta de adelante, del lado de la vereda
  puerta(){const f=this.f,rx=-Math.cos(f),rz=Math.sin(f);return[this.x+Math.sin(f)*2.43+rx*1.15,this.z+Math.cos(f)*2.43+rz*1.15]},
  tick(dt){if(!this.a)this.arma();const L=this.paradas();if(!OPT.q&&!L.length)return;let G=this.G;
    if(G&&Math.hypot(G.x-me.x,G.z-me.z)>100)G=this.G=null;
    if(!G){this.a.visible=false;if((this.bu=(this.bu||0)-dt)>0)return;this.bu=1.5;let b=null;for(const p of L){const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<88&&(!b||d<b.d))b={d,p}}if(!b)return;const g=b.p.g,P=LIFE.at(g.r,g.c,0)[4];let m=null;for(let i=0;i<12;i++){const w=LIFE.at(g.r,g.c,P*i/12),d=Math.hypot(w[0]+g.i*B-me.x,w[1]+g.j*B-me.z);if(!m||d>m.d)m={d,t:P*i/12}}if(m.d<30)return;G=this.G=b.p;this.t=m.t;this.v=0;this.w=0;this.ap=0;this.li=0}
    const g=G.g,P=LIFE.at(g.r,g.c,0)[4],A=this.a,en=t=>{const w=LIFE.at(g.r,g.c,t);return[w[0]+g.i*B,w[1]+g.j*B]};
    let fr=((G.t-this.t)%P+P)%P,q=1;if(this.li&&fr<P-3&&fr>3)this.li=0;const [a0,a1]=en(this.t+2.5),[b0,b1]=en(this.t-2.5);this.x=(a0+b0)/2;this.z=(a1+b1)/2;this.f=Math.atan2(a0-b0,a1-b1);const sx=Math.sin(this.f),sz=Math.cos(this.f);this.x+=sz*.2;this.z-=sx*.2; // un poco hacia el medio, para no rozar los estacionados
    
    // frena si hay alguien o algo adelante
    const n=LIFE.N.car[clamp(OPT.q|0,0,2)],ve=(x,z,l=8,an=1.5)=>{const dx=x-this.x,dz=z-this.z,h=dx*sx+dz*sz;return h>2.5&&h<l&&Math.abs(dx*sz-dz*sx)<an};if([me,...Net.list()].some(p=>!(p===me&&Salta.y>.7)&&ve(p.x,p.z))||Vere.C.some(p=>ve(p.x,p.z,8,2))||LIFE.A.car.some(c=>c.i<n&&c.ring&&!(c.hide>0)&&c.x!==undefined&&ve(c.x,c.z,9.5)&&(c.ring==g||this.at<3)))q=0;this.at=this.v<.2&&!(this.w>0)?(this.at||0)+dt:Math.max(0,(this.at||0)-dt*.6);if(this.at>5)q=1;
    if(this.w>0){this.w-=dt;q=0;this.ap=Math.min(1,this.ap+dt*1.6);if(this.ap>.9&&!this.ab){this.ab=1;this.levanta(G)}if(this.w<=0){if(LIFE.A.ped.some(a=>a.q?.k=='sube')&&(this.ex=(this.ex||0)+1)<5)this.w=1;else{this.li=1;this.ex=0;this.son(0)}}}
    else{this.ap=Math.max(0,this.ap-dt*1.6);if(this.ap>0)q=0;if(!this.li&&q){if(fr<.35){q=0;if(this.v<.6){this.v=0;this.w=6;this.ab=0;this.son(1)}}else if(fr<9)q=Math.max(.09,fr/9)}}
    const vm=6.4*q,u=this.t%(P/4)>2*g.r-2*g.c-3?.62:1;this.v+=clamp(vm*u-this.v,-7*dt,2.3*dt);this.t=(this.t+this.v*dt)%P;
    const d=Math.hypot(this.x-me.x,this.z-me.z);A.visible=d<(scene.fog?.far||120)+8;A.position.set(this.x,.02+Math.abs(Math.sin(time*9))*.006*(this.v<.3?1:2),this.z);A.rotation.set(clamp((vm-this.v)*-.004,-.02,.02),this.f,0);
    if(A.visible)for(const p of this.pu){const e=this.ap*this.ap*(3-2*this.ap),k=p.userData;p.position.z=k.z+k.s*(.25+.23*e);p.rotation.y=k.s*e*1.35;p.position.x=-(1.032+.17*e)}
    // los autos de atrás lo ven
    const c=(o)=>Vere.C.push({x:this.x+sx*o,z:this.z+sz*o});c(-3.4);c(0);c(3.2)},
  son(k){const d=Math.hypot(this.x-me.x,this.z-me.z);if(!AU.on||d>34)return;const t=AU.c.currentTime,v=(1-d/36)*.3;AU.n(t,k?.5:.22,v,3400,.6,'highpass');if(!k)AU.o(70,t+.15,.8,v*.8,'sawtooth',105)},
  // suben los que esperan y baja alguno
  levanta(G){const[X,Z]=this.puerta(),up=LIFE.A.ped.filter(a=>a.q?.k=='para'&&a.q.p==G&&a.q.ya);for(const a of up){const q=a.q;G.n[q.sl]=0;q.p=null;q.k='sube';q.X=X;q.Z=Z;q.t=-rnd(0,1.2)}
    const n=LIFE.N.ped[clamp(OPT.q|0,0,2)],R=LIFE.rings.ped.map(g=>{const P=LIFE.at(g.r,g.c,0)[4];let b=null;if(Math.abs(g.i*B-G.x)<20&&Math.abs(g.j*B-G.z)<20)for(let t=0;t<P;t+=1){const w=LIFE.at(g.r,g.c,t),d=Math.hypot(w[0]+g.i*B-X,w[1]+g.j*B-Z);if(!b||d<b.d)b={g,t,d}}return b}).filter(b=>b&&b.d<8).sort((a,b)=>a.d-b.d)[0];if(!R)return;
    let k=1+(Math.random()<.5);for(const a of LIFE.A.ped){if(!k)break;if(a.i>=n||a.q||(!(a.hide>0)&&a.x!==undefined&&Math.hypot(a.x-me.x,a.z-me.z)<48))continue;k--;a.hide=0;a.ring=R.g;a.t=R.t+rnd(-1.5,1.5);a.dir=Math.random()<.5?1:-1;a.ex=a.ez=a.sx=a.sz=0;a.q={g:a.ring,k:'vuelve',x:X,z:Z,f:this.f,t:0};a.qc=rnd(10,25)}}};
{const t=LIFE.tick;LIFE.tick=function(dt){Vere.tick(dt);if(Bondi.a&&(mode!='play'||T||In.r))Bondi.a.visible=false;t.call(this,dt)}}
{const s=Armas.show;Armas.show=function(o,k,x,z,...a){Vere.susto(x,z,24);return s.call(this,o,k,x,z,...a)};const e=Tiros.explota;Tiros.explota=function(x,z,...a){Vere.st=-9;Vere.susto(x,z,34);return e.call(this,x,z,...a)}}
// brazos arriba o sobre la cabeza
{const an=Actor.prototype.anim;Actor.prototype.anim=function(dt,mv){an.call(this,dt,mv);const A=this;if(!A.pan&&!A.pu_)return;A.pu_=clamp((A.pu_||0)+(A.pan?dt*5:-dt*4),0,1);if(!A.armL||A.pose=='dead')return;const u=A.pu_,w=mv?Math.sin(A.t*5.2)*.25:Math.sin(A.t*9)*.04;A.armL.rotation.x+=(-2.75+w-A.armL.rotation.x)*u;A.armL.rotation.z+=(-.3-A.armL.rotation.z)*u;A.armR.rotation.x+=(-2.75-w-A.armR.rotation.x)*u;A.armR.rotation.z+=(.3-A.armR.rotation.z)*u}}
