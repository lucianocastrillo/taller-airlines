// La patrulla en moto: la moto entera, el que la maneja agarrado del manubrio y con los pies en los estribos, y qué pasa cuando se cae.
// Medidas en el espacio de A.body: el piso es y=0 y el frente es +z. Las ruedas y las luces van sueltas porque se mueven.
const Moto={g:0,W:.36,F:.8,B:-.74,
  geo(){if(this.g)return this.g;const K='#17131c',A='#2f5fb4',B='#f4efe4',G='#c9ccd6',H='#8a8790',t=.5,f=.72,L=[];const p=(g,c,x,y,z,a,b,d,rx=0,ry=0,rz=0,th=t)=>L.push([g,c,x,y,z,a,b,d,rx,ry,rz,1,th]),{sph,cyl,box}=SH;
    for(const s of[-1,1]){p(cyl,G,s*.085,.69,.69,.026,.7,.026,-.32,0,0,f);p(box,B,s*.29,.62,-.62,.17,.3,.44);p(box,A,s*.3,.63,-.62,.17,.09,.445,0,0,0,1);p(cyl,K,s*.4,1.12,.47,.036,.17,.036,0,0,1.571,f);p(cyl,K,s*.27,1.23,.52,.012,.22,.012,0,0,-s*.35,1);p(sph,K,s*.32,1.34,.52,.075,.05,.025,0,0,0,f);p(cyl,H,s*.2,.33,-.1,.03,.2,.03,0,0,1.571,f)}
    p(cyl,H,0,1.1,.47,.022,.84,.022,0,0,1.571,f);p(box,B,0,.78,.8,.13,.045,.42,.08);
    p(box,K,0,.6,-.05,.12,.09,.95,-.05);p(cyl,H,0,.42,.06,.17,.27,.17,0,0,1.571);p(box,'#4a4650',0,.56,.2,.24,.2,.22,.35);p(cyl,'#5c5866',0,.42,.06,.1,.33,.1,0,0,1.571,f);
    p(sph,A,0,.87,.27,.2,.17,.33,.12);p(sph,B,0,.81,.27,.207,.08,.3,.12,0,0,1);p(cyl,G,0,1.03,.3,.045,.03,.045,0,0,0,f);
    p(sph,K,0,.87,-.3,.18,.08,.4);p(box,A,0,.78,-.66,.2,.1,.5,.06);p(box,K,0,.66,-.98,.17,.05,.12);p(box,B,0,.58,-1.02,.2,.12,.02,-.15,0,0,f);p(box,'#ff3a3a',0,.76,-.93,.14,.06,.04,0,0,0,f);
    p(cyl,G,.22,.32,-.42,.055,.72,.055,1.5,0,0,f);p(cyl,K,.22,.3,-.8,.058,.06,.058,1.5,0,0,f);
    p(sph,B,0,1.02,.62,.17,.2,.14);p(sph,'#ffe6ad',0,1.0,.74,.1,.1,.045,0,0,0,f);p(box,'#a9dcf0',0,1.26,.57,.28,.26,.02,-.55,0,0,f);
    p(cyl,H,0,1.08,-.95,.02,.6,.02,0,0,0,f);p(box,K,0,1.38,-.95,.34,.05,.12,0,0,0,f);
    const w=[[SH.tor,K,0,0,0,.3,.3,.36,0,1.571,0,1,.55],[SH.tor,G,0,0,0,.215,.215,.12,0,1.571,0,1,1],[cyl,H,0,0,0,.06,.16,.06,0,0,1.571,1,.8]];for(let i=0;i<3;i++)w.push([box,G,0,0,0,.022,.44,.03,i*1.047,0,0,1,1]);
    const lz=merge([[box,'#ffffff',0,0,0,.13,.1,.1]]),g=this.g={c:merge(L),w:merge(w),lz};for(const k in g)g[k].userData.keep=1;this.mr=new THREE.MeshBasicMaterial({color:'#ff2a2a'});this.mb=new THREE.MeshBasicMaterial({color:'#2f6bff'});return g},
  mk(A){const g=this.geo(),G=A.mt=new THREE.Group(),m=(q,o,x,y,z)=>{const n=new THREE.Group(),b=new THREE.Mesh(q,A.mat);b.castShadow=true;n.add(b);if(!A.look.ghost)n.add(new THREE.Mesh(q,inkMat));n.position.set(x,y,z);o.add(n);return n};m(g.c,G,0,0,0);A.mw=[m(g.w,G,0,this.W,this.F),m(g.w,G,0,this.W,this.B)];
    for(const s of[-1,1]){const b=new THREE.Mesh(g.lz,s<0?this.mb:this.mr);b.position.set(s*.09,1.45,-.95);G.add(b)}A.body.add(G);A.moto=1;A.mf=[0,1].map(()=>({p:new THREE.Vector3(),q:new THREE.Quaternion()}));A.mh=[new THREE.Vector3(),new THREE.Vector3()]},
  luz(){const k=Math.floor(time*7)%4;this.mr.color.set(k<2?'#ff3a2a':'#5a1418');this.mb.color.set(k<2?'#142a6a':'#4a8aff')},
  // Después del esqueleto: pies en los estribos y manos en el manubrio. Para pegar suelta la derecha y saca el palo
  anda(A,dt){const R=A.rg,B=A.body,ry=A.root.rotation.y,v=Math.hypot(R.vx||0,R.vz||0),pg=A.atk>0||A.fol>0;if(!A.mgo){A.mgo=1;A.mano('armL','puno')}
    for(const w of A.mw)w.rotation.x+=Math.min(14,v)*dt/this.W;this.luz();if(A.hand)A.hand.visible=pg;
    B.updateMatrix();for(let i=0;i<2;i++){const s=i?1:-1;A.mf[i].p.set(s*.23,.46,-.12).applyMatrix4(B.matrix);A.mf[i].q.copy(B.quaternion).multiply(Rig.q[1].setFromEuler(Rig.e.set(.12,s*.12,0)));A.mh[i].set(s*.4,1.15,.41).applyMatrix4(B.matrix)}
    A.pies=A.mf;Rig.pisa(A,R,A.look.scale||1);A.pies=null;A.manos=pg?[A.mh[0],null]:A.mh;Rig.agarra(A);A.manos=null;for(const k of pg?['wriL']:['wriL','wriR'])A[k].rotation.set(-.55,0,0)},
  // Se inclina en las curvas
  cae0(A,dt){const ry=A.root.rotation.y,R=A.rg,v=Math.hypot(R.vx||0,R.vz||0),yr=dt>0?clamp(wrap(ry-(A.my??ry))/dt,-5,5):0;A.my=ry;A.ml=(A.ml||0)+(clamp(-yr*Math.min(1,v/3)*.12,-.38,.38)-(A.ml||0))*Math.min(1,dt*7);A.body.rotation.z+=A.ml},
  // Al caer, el tipo sale volando por su lado y la moto se acuesta y patina por el suyo
  suelta(A,dt){const G=A.mt;if(!A.mx){A.root.attach(G);A.mx={t:0,s:Math.random()<.5?-1:1,z:G.rotation.z,x:G.position.x,p:G.position.z,v:Math.min(5,Math.hypot(A.rg.vx||0,A.rg.vz||0))*.35};if(A.hand)A.hand.visible=true}
    const m=A.mx;m.t+=dt;const q=Math.min(1,m.t/.55),e=q*q,b=q<1?0:Math.sin(Math.min(1,(m.t-.55)/.3)*3.14)*.09*(m.t<.85?1:0),d=1-Math.exp(-m.t*3);G.rotation.set(0,m.s*.5*d,m.z+(m.s*(1.42-b)-m.z)*e);G.position.set(m.x-m.s*.75*d,.15+.1*e,m.p+(m.v+.25)*d);for(const w of A.mw)w.rotation.x+=dt*9*Math.exp(-m.t*1.3);this.luz()}};
{const o=Rig.one;Rig.one=function(A,dt){if(!A.mt)return o.call(this,A,dt);if(A.pose=='dead'){o.call(this,A,dt);return Moto.suelta(A,dt)}if(A.mx){A.mx=null;A.body.add(A.mt);A.mt.position.set(0,0,0);A.mt.rotation.set(0,0,0)}Moto.cae0(A,dt);o.call(this,A,dt);Moto.anda(A,dt)}}
// En moto no se camina de costado: cerca tuyo frena y pega, y de lejos carga
{const o=Pelea.rodear;Pelea.rodear=function(m,...a){return m.a?.moto?0:o.call(this,m,...a)}}
