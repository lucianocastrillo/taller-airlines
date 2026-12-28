// Esqueleto y movimiento de todos los personajes. Rodillas, tobillos, cintura, cuello, codos y muñecas, con la ropa doblándose (SkinnedMesh).
// anim() y los que posan después (gestos, ruedas, fatalities...) siguen escribiendo la pose de siempre en torso, brazos y piernas.
// Rig.all corre una vez por cuadro, al final: toma esa pose como intención y arma el movimiento. Los pies pisan y se quedan donde pisaron,
// el paso avanza con la distancia recorrida (no patina), el peso se inclina al arrancar, frenar y doblar, y cada articulación llega con resorte.
// Si alguien tocó las piernas después de anim(), se respeta esa pose y la rodilla se dobla sola. Al caer, el cuerpo es un muñeco de trapo con física.
const RB=['legL','kneeL','footL','legR','kneeR','footR','torso','chest','head','armL','elbL','wriL','armR','elbR','wriR'],RY={knee:.635,ank:1.19,chest:.3,neck:.83,elb:.35,wri:.69},LL=[RY.knee,RY.ank-RY.knee],AL=[RY.elb,RY.wri-RY.elb];
// Separación de las piernas desde el medio
const LEGX=.09;
const inkSk=inkPer;
const depSk=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
const LGT=RY.ank;const smo=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,wrp=a=>Math.atan2(Math.sin(a),Math.cos(a));
const Rig={live:new Set(),v:Array.from({length:12},()=>new THREE.Vector3()),m:[new THREE.Matrix4(),new THREE.Matrix4(),new THREE.Matrix4()],q:Array.from({length:6},()=>new THREE.Quaternion()),e:new THREE.Euler(),
  // Un muñeco articulado: los huesos son los mismos grupos que ya usa el resto del juego
  build(A,g,w){const cu=CUER[Mod.de(A.look).cu];A.lx=cu.lx;const G=(par,x,y,z,k)=>{const o=new THREE.Group();o.position.set(x,y,z);par.add(o);if(k)A[k]=o;return o},B=A.body;
    G(B,-A.lx*w,HIP,0,'legL');G(A.legL,0,-RY.knee,0,'kneeL');G(A.kneeL,0,RY.knee-RY.ank,0,'footL');G(B,A.lx*w,HIP,0,'legR');G(A.legR,0,-RY.knee,0,'kneeR');G(A.kneeR,0,RY.knee-RY.ank,0,'footR');
    G(B,0,HIP-.05,0,'torso');G(A.torso,0,RY.chest,0,'chest');G(A.chest,0,RY.neck-RY.chest,0,'head');A.cx=G(A.chest,0,-RY.chest,0);A.hd=G(A.head,0,-RY.neck,0);
    for(const[s,k]of[[-1,'L'],[1,'R']]){G(A.chest,s*cu.ax*w,.6-RY.chest,0,'arm'+k);G(A['arm'+k],0,-RY.elb,0,'elb'+k);G(A['elb'+k],0,RY.elb-RY.wri,0,'wri'+k)}
    A.armR.rotation.order=A.armL.rotation.order='YXZ';
    const T=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z),Sx=new THREE.Matrix4().makeScale(w,1,1),inv=[T(0,0,0),T(0,RY.knee,0),T(0,RY.ank,0)],ia=[T(0,0,0),T(0,RY.elb,0),T(0,RY.wri,0)];
    A.sk=new THREE.Skeleton(RB.map(k=>A[k]),[...inv,...inv.map(m=>m.clone()),Sx.clone(),T(0,-RY.chest,0).multiply(Sx),T(0,-RY.neck,0).multiply(Sx),...ia,...ia.map(m=>m.clone())]);
    const id=new THREE.Matrix4();for(const k of['legL','legR','torso','armL','armR']){A.parts.push([A[k],k]);for(const ink of A.look.ghost?[0]:[0,1]){const m=new THREE.SkinnedMesh(g[k],ink?inkSk:A.mat);m.bind(A.sk,id);m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,k=='torso'?.7:-.4,0),k=='torso'?2:1.5);if(!ink){m.castShadow=true;m.customDepthMaterial=depSk}if(k=='torso')m.scale.x=w;A[k].add(m)}}
    A.rg={};this.live.add(A)},
  // Copia que se mueve por su cuenta (siluetas, pedazos, brazos en primera persona)
  clone(o){const c=o.clone(true),a=[],b=[];o.traverse(x=>a.push(x));c.traverse(x=>b.push(x));const M=new Map(a.map((x,i)=>[x,b[i]]));let sk=null,s0=null;b.forEach((x,i)=>{if(!x.isSkinnedMesh)return;const s=a[i].skeleton;if(s!=s0){s0=s;sk=new THREE.Skeleton(s.bones.map(q=>M.get(q)||c),s.boneInverses)}x.skeleton=sk;x.boundingSphere=a[i].boundingSphere});return c},
  drop(c){c.traverse(x=>x.isSkinnedMesh&&x.skeleton.dispose())},
  // Resorte: w qué tan rápido, z qué tan amortiguado (menos de 1 se pasa un poco y vuelve)
  sp(R,k,t,w,z,dt){const s=R[k]||(R[k]={x:t,v:0});if(dt<=0)return s.x;const n=Math.ceil(dt/.017),h=dt/n;for(let i=0;i<n;i++){s.v+=(w*w*(t-s.x)-2*z*w*s.v)*h;s.x+=s.v*h}if(!(Math.abs(s.x)<20)){s.x=t;s.v=0}return s.x},
  // Cómo lleva lo que tiene en la mano: caminando o quieto cuelga, para pelear lo levanta
  carry:{bate:2.6,palo:2.55,llave:2.55,linterna:1.9,tabla:2.75,cadena:2.8},
  // Dos huesos hasta el punto d (en el espacio del padre, desde la articulación). J: hacia dónde apunta la rodilla o el codo
  ik(node,joint,d,J,L,sg){const v=this.v,l0=d.length(),mx=(L[0]+L[1])*.998,l=Math.min(mx,Math.max(.18,l0)),c=(L[0]*L[0]+L[1]*L[1]-l*l)/(2*L[0]*L[1]),f=(Math.PI-Math.acos(Math.min(1,Math.max(-1,c))))*sg,a=v[0].set(0,-L[0]-L[1]*Math.cos(f),-L[1]*Math.sin(f)).normalize(),D=v[1].copy(d).normalize(),X=v[2].crossVectors(J,D);if(sg<0)X.negate();if(X.lengthSq()<1e-5)X.set(1,0,0);X.normalize();const Bz=v[3].crossVectors(X,D),b=v[4].set(1,0,0).cross(a),m1=this.m[0].makeBasis(X,D,Bz),m2=this.m[1].makeBasis(v[5].set(1,0,0),a,b).transpose();node.quaternion.setFromRotationMatrix(m1.multiply(m2));joint.rotation.set(f,0,0);return f},
  // Lo que hace el codo en cada pose con nombre
  EL:{dance:-1.15,laugh:-1.2,wave:-.55,point:-.08,armar:-1.1,mezclar:-1.15,fumar:-1.5,brindar:-.9,lean:-.5,paint:-.6,sit:-.85,floor:-.7},
  all(dt){const cp=cam.position;for(const A of this.live){if(A.root.parent&&A.torso&&!A.cerca){const q=A.root.position,l=(q.x-cp.x)**2+(q.z-cp.z)**2>(OPT.q?620:1100);if(l!==A.lej){A.lej=l;A.root.traverse(o=>{if(o.material===inkPer||o.material===inkCar)o.visible=!l})}}if(!A.root.parent||!A.fr)continue;A.fr=0;if(!A.root.visible&&A!==me?.a)continue;try{this.one(A,A.fdt)}catch(e){if(!this.er){this.er=1;console.error(e)}}}},
  one(A,dt){const R=A.rg,L=A.look,sc=L.scale||1,rt=A.root,p=rt.position,car=rt.scale.x<.8;
    // Velocidad real, en su propio frente
    if(R.px===undefined||dt>0&&Math.hypot(p.x-R.px,p.z-R.pz)/dt>26){R.px=p.x;R.pz=p.z;R.vx=R.vz=R.ax=R.az=0;R.f=null;R.yw=rt.rotation.y}
    if(dt>0){const vx=(p.x-R.px)/dt,vz=(p.z-R.pz)/dt,k=Math.min(1,dt*13),ox=R.vx,oz=R.vz;R.vx+=(vx-ox)*k;R.vz+=(vz-oz)*k;const q=Math.min(1,dt*9);R.ax+=((R.vx-ox)/dt-R.ax)*q;R.az+=((R.vz-oz)/dt-R.az)*q;R.px=p.x;R.pz=p.z}
    const yw=rt.rotation.y,cy=Math.cos(yw),sy=Math.sin(yw),loc=(x,z)=>[x*cy-z*sy,x*sy+z*cy],[lx,lz]=loc(R.vx,R.vz),[ax,az]=loc(R.ax,R.az),v=car?0:Math.hypot(lx,lz)/sc,dy=dt>0?wrp(yw-R.yw)/dt:0;R.yw=yw;R.t=(R.t||A.t*3.7)+dt;const t=R.t;
    if(L.dog)return this.dog(A,R,dt,v);
    if(A.pose=='dead')return this.trapo(A,R,dt,sc);
    if(R.pt){R.pt=null;R.up=.8;R.gb=[R.lq,R.lp];for(const k of['bx','bz','by','bpx','bpz'])delete R[k]}
    const S=(k,x,w,z)=>this.sp(R,k,x,w,z,dt),atk=A.atk>0||A.fol>0,lk=A.l0,ch=lk&&(Math.abs(lk[0]-A.legL.rotation.x)+Math.abs(lk[1]-A.legR.rotation.x)+Math.abs(lk[2]-A.legL.rotation.z)+Math.abs(lk[3]-A.legR.rotation.z)>.004),st=A.seated||A.pose=='sit'||A.pose=='floor'||car,fl=isFl(A),air=p.y>.4&&A===me?.a&&me.y>.3||A.hop>.3,kick=atk&&A.mv=='patada'&&A.atk>0&&A.legR.rotation.x<-.5,jump=atk&&A.mv=='salto'&&A.body.position.y>.25*sc,roll=!!A.roll;
    const mvg=v>.38&&!st&&!A.moto&&!ch&&!roll&&!air,run=smo(2.2,4.9,v),gw=S('gw',mvg?1:0,16,1),beat=A.pose=='dance'&&!mvg;
    const FK=ch||st||A.moto||roll||air||jump||A.spin>0||Math.abs(A.body.rotation.x)>.7||Math.abs(A.body.rotation.y)>.95||A.body.position.y>.55*sc?1:0;R.ly={L:A.legL.rotation.y,R:A.legR.rotation.y};R.lz={L:A.legL.rotation.z,R:A.legR.rotation.z};R.fk=R.fk===undefined?FK:R.fk+(FK-R.fk)*Math.min(1,dt*(FK?22:12));
    // ---- paso: ph avanza con lo que caminó
    const du=mix(.62,.37,run),Ls=mix(.6,1.12,run)*Math.min(1,.5+v/2.6),cyc=Ls/du;if(mvg&&dt>0)R.ph=((R.ph||0)+v*dt/cyc)%1;const ph=R.ph||0,P2=6.2832,ux=v>.01?lx/sc/v:0,uz=v>.01?lz/sc/v:1,fwd=uz>-.25?1:-1;
    const cL=Math.cos(P2*ph),mid=Math.cos(P2*2*(ph-du/2)),swa=Math.cos(P2*(ph-du/2));
    // ---- cuerpo: baja, rebota, se hamaca y se inclina con la aceleración
    const g=gw*(FK?0:1),B=A.body,b0y=B.position.y/sc,b0z=B.position.z/sc,bx=B.rotation.x,by=B.rotation.y,bz=mvg?0:B.rotation.z;
    const lnF=S('lnF',Math.max(-.3,Math.min(.34,az*.011/sc+g*run*.2*uz)),11,.8),lnS=S('lnS',Math.max(-.24,Math.min(.24,-ax*.011/sc-dy*v*.006)),10,.75),bnc=g*mix(.026,-.062,run)*mid,gk=(A.grd||0)*(1-g);
    R.up=Math.max(0,(R.up||0)-dt);const lev=smo(0,.75,R.up);let py=-.014-g*mix(.015,.05,run)+bnc-lev*.42,px=-g*.05*swa*(1-run*.55),pz=0;
    if(!mvg&&!FK&&!atk){const s=Math.sin(t*.55+(L.seed||0));px+=s*.045*(1-gk);py-=Math.abs(s)*.012}
    // empujón del golpe que recibió: el cuerpo se va y los pies salen a buscar equilibrio
    if(A.imp){const[ix,iz]=loc(A.imp.x,A.imp.z),m=A.imp.m;A.imp=0;S('kx',0,9,.7);S('kz',0,9,.7);R.kx.v+=ix*m*2.1;R.kz.v+=iz*m*2.1;for(const[k,a]of[['tx',iz*m*7],['tz',-ix*m*6],['hx',iz*m*-9],['hz',ix*m*7]]){S(k,R[k]?.x||0,1,1);R[k].v+=a}}
    const kx=S('kx',0,8.5,.62),kz=S('kz',0,8.5,.62);px+=kx;pz+=kz;
    if(beat){const q=t*5.6,s=(A.sd??=Math.random()*3|0);py-=.07+Math.abs(Math.sin(q))*.07;px+=Math.sin(q)*(s==1?.13:.09);if(s==2)pz+=Math.sin(q*.5)*.08}
    const pyw=S('pyw',g*mix(.13,.26,run)*cL*fwd,24,1),prl=S('prl',g*.055*swa*(1-run*.4),24,1);
    B.position.set((B.position.x/sc+px)*sc,(b0y+py*(1-R.fk))*sc,(b0z+pz)*sc);B.rotation.set(bx+lnF*(1-R.fk)*.45,by+pyw,bz+prl+lnS*.7);
    // se levanta desde como quedó tirado
    if(R.up>.3&&R.gb?.[0]){const k=smo(0,.5,.8-R.up);B.quaternion.slerp(R.gb[0],1-k);B.position.lerp(R.gb[1],1-k)}
    // ---- piernas
    const TL=A.legL.rotation.x,TR=A.legR.rotation.x,w=A.w||1;
    if(A.pies){this.pisa(A,R,sc);R.fk=1;R.f=null}else if(R.fk<1)this.legs(A,R,dt,{sc,g,ph,du,Ls,run,ux,uz,v,atk,TL,TR,gk,beat,t,kick,cy,sy,w,kx,kz,b0z,dy});
    if(R.fk>0&&!A.pies){const k=R.fk,F=(n,hx)=>{const lg=A['leg'+n],kn=A['knee'+n],ft=A['foot'+n];let h=hx,f=fl?.55:st||A.moto?1.42:h<0?Math.min(1.95,Math.max(A.kb||.12,-h*1.18+.1)):.18+h*.6;if(roll){h=-1.95;f=2.25}else if(air&&!ch){h=n=='L'?-1.25:-.35;f=n=='L'?1.5:1.1}else if(jump){h=n=='L'?-1.5:-.5;f=n=='L'?1.7:1.3}
        R.lo=Math.min(R.lo,HIP-RY.knee*Math.cos(h)-LL[1]*Math.cos(h+f)-.15);const q=this.q;q[0].setFromEuler(this.e.set(h,R.ly?.[n]||0,R.lz?.[n]||0));if(k<.999&&R.qk){lg.quaternion.slerp(q[0],k);kn.rotation.x=mix(kn.rotation.x,f,k)}else{lg.quaternion.copy(q[0]);kn.rotation.set(f,0,0)}const fp=A.rui==1?Math.max(-.7,Math.min(.5,-h-f)):st&&!fl?-h-f:Math.max(-.5,Math.min(.6,(-h-f)*.35));ft.rotation.set(mix(ft.rotation.x,fp,k),mix(ft.rotation.y,0,k),mix(ft.rotation.z,0,k))};R.lo=9;F('L',TL);F('R',TR);if(!A.rui&&!roll&&!A.moto&&!car&&Math.abs(B.rotation.x)<.5&&B.position.y<-R.lo*sc)B.position.y=mix(B.position.y,-R.lo*sc,k)}
    // ---- torso repartido entre cintura y pecho, contra la cadera
    const tw=atk||ch?36:mvg?20:13,tz=atk?.95:.72,T0=A.torso.rotation;let ttx=T0.x,tty=T0.y,ttz=T0.z;if(mvg&&!atk){ttx=.05+(A.grd||0)*.08;tty=0;ttz=0}
    if(roll)ttx=1.05;ttx+=lnF*.75+(beat?Math.sin(t*11.2)*.05:0)+lev*.7;tty+=-pyw*1.15-g*mix(.12,.3,run)*cL*fwd*.6;ttz+=-prl*1.3+lnS*.3+(!mvg&&!st?-px*.7:0);if(!mvg&&!atk)ttx+=Math.sin(t*1.9)*.018;
    const X=S('tx',ttx,tw,tz),Y=S('ty',tty,tw,tz),Z=S('tz',ttz,tw,tz);A.torso.position.y=A.moto?1:HIP-.05;A.torso.rotation.set(X*.45,Y*.42,Z*.5);A.chest.rotation.set(X*.55,Y*.58,Z*.5);const br=1+Math.sin(t*1.9)*.012*(1+run);A.chest.scale.set(1,1,br);
    // ---- cabeza: mira al frente aunque el cuerpo gire, y busca con la vista al que tiene cerca
    let hy=-(Y+pyw)*.85+(A.hya||0),hx=-(X+B.rotation.x)*.62,hz=-(Z+B.rotation.z)*.7;if(roll){hx=.6;hy=0}else if(beat)hx+=Math.abs(Math.sin(t*5.6))*.2-.06;
    if((R.lt=(R.lt||0)-dt)<=0){R.lt=rnd(.6,2.6);R.gx=Math.random()<.5?rnd(-.5,.5):0;R.gp=rnd(-.08,.1)}let lk2=0;const o=mode=='play'&&A!==me?.a&&me&&!me.dead?me:null;if(o&&!me.cine){const dx=o.x-p.x,dz=o.z-p.z,d=dx*dx+dz*dz;if(d<42&&d>.2){const a=wrp(Math.atan2(dx,dz)-yw);if(Math.abs(a)<1.7){lk2=1;hy+=Math.max(-1,Math.min(1,a))*(atk?.4:.85)}}}else if(A===me?.a&&mode=='play'){const f=Rig.foe;if(f&&f.a&&f.st!='dead'){const a=wrp(Math.atan2(f.x-p.x,f.z-p.z)-yw);if(Math.abs(a)<1.5){lk2=1;hy+=a*.7}}}
    if(!lk2&&!mvg&&!A.cg&&!atk){hy+=R.gx;hx+=R.gp}if(A.cg)hy=hx=hz=0;A.head.rotation.set(S('hx',hx,atk?20:11,.62),Math.max(-1.15,Math.min(1.15,S('hy',hy,9,.8))),S('hz',hz,11,.62));
    // ---- brazos
    this.arms(A,R,S,dt,{g,run,cL,fwd,atk,gk,roll,st,beat,mvg,t,v,uz,lnF,ch,lev});if(A.manos)this.agarra(A)},
  // Pies con lugar fijo (skate): A.pies trae el tobillo y el giro de cada uno en el espacio de A.lift
  pisa(A,R,sc){const B=A.body;B.updateMatrix();const M=this.m[2].copy(B.matrix).invert(),qb=this.q[3].copy(B.quaternion).invert(),J=this.v[8];for(let i=0;i<2;i++){const T=A.pies[i],k=i?'R':'L',lg=A['leg'+k],kn=A['knee'+k],ft=A['foot'+k],d=this.v[6+i].copy(T.p).applyMatrix4(M).sub(lg.position);J.set(0,0,1).applyQuaternion(T.q);J.y=0;J.normalize().applyQuaternion(qb);J.z+=.55;J.x+=(i?.3:-.3);this.ik(lg,kn,d,J,LL,1);ft.quaternion.copy(this.q[4].copy(lg.quaternion).multiply(kn.quaternion).invert().multiply(this.q[5].copy(qb).multiply(T.q)))}R.qk=1},
  // Pies: en marcha siguen la fase; quietos se quedan clavados y dan un paso solo cuando el cuerpo se les fue
  legs(A,R,dt,c){const{sc,g,ph,du,Ls,run,ux,uz,atk,TL,TR,gk,beat,t,cy,sy,w}=c,F=R.f||(R.f=[-1,1].map(s=>({s,x:null,z:0,y:0,p:0,yw:0,st:0}))),p=A.root.position,W2L=(x,z)=>{const a=x-p.x,b=z-p.z;return[a*cy-b*sy,a*sy+b*cy]},L2W=(x,z)=>[p.x+x*cy+z*sy,p.z-x*sy+z*cy];let need=0;const tg=[];
    for(let i=0;i<2;i++){const f=F[i],s=f.s,wx=(A.lx||LEGX)*w+.015;
      // donde le gustaría estar parado
      let rx=s*(wx+gk*.05+(beat?.05:0)),rz=(i?-.05:.05)+gk*(i?-.27:.25);if(atk){const h=i?TR:TL;rz=c.b0z-Math.sin(h)*.86;rx=s*(wx+.05)}rx+=c.kx*.9;rz+=c.kz*.9;if(beat){const q=Math.sin(t*2.8);rx+=s*Math.max(0,s*q)*.12}
      const fy=s*(.1+gk*(i?.42:.02));if(f.x===null){[f.x,f.z]=L2W(rx*sc,rz*sc);f.y=0;f.yw=A.root.rotation.y+fy}
      let[ix,iz]=W2L(f.x,f.z);ix/=sc;iz/=sc;let iy=0,ip=0;
      if(g<.6){if(f.st>0){f.st=Math.max(0,f.st-dt/f.T);const u=1-f.st,e=smo(0,1,u);const[tx,tz]=[mix(f.a[0],rx,e),mix(f.a[1],rz,e)];ix=tx;iz=tz;iy=Math.sin(u*3.1416)*(atk?.07:.11);ip=Math.sin(u*3.1416)*.3*(1-u);f.yw=mix(f.y0,A.root.rotation.y+fy,e)}
        else if(dt>0){const d=Math.hypot(ix-rx,iz-rz),o=F[1-i],dy=Math.abs(wrp(f.yw-A.root.rotation.y-fy));if((d>(atk?.13:.2)||dy>.62||beat&&d>.06)&&(o.st<.35||d>.55)){f.st=1;f.a=[ix,iz];f.T=atk?.11:beat?.17:d>.5?.16:.25;f.y0=A.root.rotation.y+fy+wrp(f.yw-A.root.rotation.y-fy)}}}else{f.st=0;f.yw=A.root.rotation.y+fy*(1-run*.8)}
      // fase del paso
      let gx=0,gz=0,gy=0,gp=0;if(g>.01){const u=(ph+(i?.5:0))%1;let off,lat=mix(.8,.42,run);if(u<du){const k=u/du;off=Ls*(.5-k);const h=smo(.6,1,k);gp=-smo(.16,0,k)*mix(.34,.08,run)+h*mix(.62,.85,run);gy=Math.sin(Math.max(0,gp))*.17}else{const k=(u-du)/(1-du),e=smo(-.04,.97,k);off=Ls*(-.5+e)+Math.sin(k*3.1416)*run*(k<.5?-.12:.1);gy=Math.sin(Math.PI*Math.pow(k,.82))*mix(.13,.4,run)+(1-smo(0,.3,k))*mix(.1,.14,run);gp=mix(mix(.62,.95,run),-.3,smo(0,.75,k));if(k>.5)gy*=mix(1,.86,run)}
        if(uz<-.25)gp*=-.45;gx=s*wx*lat+ux*off;gz=uz*off+(run*.06)*(uz>0?1:0)}
      const X=mix(ix,gx,g),Z=mix(iz,gz,g),Y=mix(iy,gy,g),P1=mix(ip,gp,g);if(g>.4)[f.x,f.z]=L2W(X*sc,Z*sc);else if(f.st>0)[f.x,f.z]=L2W(ix*sc,iz*sc);tg.push([X*sc,(Y+.15)*sc,Z*sc,P1,wrp(f.yw-A.root.rotation.y),Y])}
    // si un pie quedó lejos, la cadera baja: así se agacha sola en las estocadas y al frenar
    const B=A.body;for(let it=0;it<2;it++){B.updateMatrix();const M=this.m[2].copy(B.matrix).invert();need=0;for(let i=0;i<2;i++){const q=tg[i],d=this.v[6+i].set(q[0],q[1],q[2]).applyMatrix4(M),lg=i?A.legR:A.legL;d.sub(lg.position);if(q[5]<.05){const h=Math.hypot(d.x,d.z),m=Math.sqrt(Math.max(.09,.998*LGT*LGT-h*h));need=Math.max(need,-d.y-m)}}if(it==0){const n=this.sp(R,'nd',Math.min(.34,Math.max(0,need)),26,1,dt);if(n>.001)B.position.y-=n*sc;else break}}
    const qb=this.q[3].copy(B.quaternion).invert(),J=this.v[8];for(let i=0;i<2;i++){const q=tg[i],k=i?'R':'L',lg=A['leg'+k],kn=A['knee'+k],ft=A['foot'+k],d=this.v[6+i];if(i&&c.kick){this.q[0].setFromEuler(this.e.set(TR,0,0));lg.quaternion.copy(this.q[0]);kn.rotation.set(Math.max(.05,1.5*(1-Math.min(1,-TR/1.5))),0,0);ft.rotation.set(-.35,0,0);continue}
      J.set(Math.sin(q[4]+(i?.1:-.1)),0,Math.cos(q[4])).applyQuaternion(qb);this.ik(lg,kn,d,J,LL,1);const a=this.q[4].copy(lg.quaternion).multiply(kn.quaternion).invert(),o=this.q[5].setFromEuler(this.e.set(q[3],q[4],0,'YXZ'));this.e.order='XYZ';ft.quaternion.copy(a.multiply(qb.clone().multiply(o)))}R.qk=1},
  arms(A,R,S,dt,c){const{g,run,cL,fwd,atk,gk,roll,st,beat,mvg,t,v}=c,cls=A.look.cls,po=A.pose,el=A.elb0,fus=A.look.w=='fusil';for(const k of['L','R']){const r=k=='R',s=r?1:-1,a=A['arm'+k],e=A['elb'+k],wr=A['wri'+k],T=a.rotation,same=A.a0&&Math.abs(A.a0[r?3:0]-T.x)+Math.abs(A.a0[r?4:1]-T.y)+Math.abs(A.a0[r?5:2]-T.z)<.004;let x=T.x,y=T.y,z=T.z,f=-.32,w=13,d=.68;
      if(atk&&el&&same){f=el[r?1:0];w=40;d=.95}
      else if(fus){if(r){x=atk?-1.05:-.3;y=-.35;z=.12;f=atk?-.65:-1.15}w=atk?34:14}
      else if(roll){x=-1.1;y=-s*.35;z=s*.15;f=-1.7;w=26}
      else if(!same){f=x<-2.3?-.45:x<-1?-.4:-.45;x+=.12;w=22;d=.85}
      else if(mvg&&(po=='idle'||po=='dead')&&!A.moto){const sw=-s*cL*fwd*(uzs(c.uz)),am=mix(.42,.95,run)*Math.min(1,.35+v/2.2),b=mix(-.02,.12,run);x=b-sw*am-gk*.5;y=-s*run*.22*(sw>0?1:.2);z=s*mix(.17,.2,run);f=mix(-.32,-1.55,run)-Math.max(0,sw)*mix(.35,.25,run)-gk*.5;w=22;d=.8;if(A.grd>.2){x-=.25*A.grd;f-=.25*A.grd}}
      else if(gk>.05&&po=='idle'){const o=Math.sin(t*3.4+(r?0:.9))*.06;x=mix(x,(r?-.62:-.85)+o,gk);y=mix(y,-s*.28,gk);z=mix(z,s*.2,gk);f=mix(-.35,r?-1.5:-1.65,gk)}
      else if(po=='idle'&&!st&&!A.cheer&&(cls||!A.hand)){if(cls=='pesado'){x=r?-.62:-.5;y=-s*1.02;z=s*.12;f=r?-1.42:-1.5}else if(cls=='mc'){if(r){x=-.95;y=-.42;z=.12;f=-2}else{x=-.35+Math.sin(t*4.2)*.22;y=.1;z=-.28;f=-.9}}else if(cls=='grafitero'){if(r){x=-.4+Math.sin(t*9)*.05;f=-1.35+Math.sin(t*18)*.12;z=.16}else{f=-.3}}else if(cls=='dj'){if(r){x=-.62;y=-.3;z=.1;f=-1.25+Math.sin(t*7.4)*.12}else{x=-1.75;y=.25;z=-.55;f=-2.15}}else if(cls=='malabar'){x=-.42+Math.sin(t*11.9+(r?0:3.14))*.16;y=-s*.12;z=s*.16;f=-1.38}else if(cls=='curandera'){if(r){x=-.7;y=-.1;z=.18;f=-1.05+Math.sin(t*2.2)*.1}else{x=-.5;y=.75;z=-.05;f=-1.75}}else if(cls=='skater'){f=r?-.5:-.9;if(!r){x=-.25;y=.55;z=-.05}}}
      else if(st){f=this.EL[isFl(A)?'floor':'sit'];x+=.35}
      else if(this.EL[po]!==undefined){f=this.EL[po];if(po=='fumar'){const q=(A.t*.35)%1<.45;x=r?q?-1.05:-.45:.02;y=r?-.4:0;z=r?.12:-.18;f=r?q?-2.05:-1.15:-.3}else if(po=='brindar'&&r){x=-1.25;f=-1}else if(po=='dance'){const b=t*5.6,q=(A.sd||0);if(q==0){x=-1.1+Math.sin(b+(r?0:3.1))*.5;f=-1.2-Math.sin(b*2)*.25;z=s*.35}else if(q==1){x=-2.5+Math.sin(b)*.2;f=-.5-Math.abs(Math.sin(b))*.5;z=s*(.35+Math.sin(b*.5)*.2)}else{x=-.6-Math.max(0,Math.sin(b*.5)*s)*1.6;f=-1.3+Math.max(0,Math.sin(b*.5)*s)*.9;z=s*.3}w=17}else if(po=='laugh'){x=-.55;y=-s*.7;f=-1.5}else if(po=='wave'&&r){x=-2.6;f=-.35-Math.sin(A.t*9)*.35}else x+=.12}
      else if(A.cheer>0&&r){x=-2.75;f=-.35-Math.abs(Math.sin(t*9))*.35}
      else{z+=s*(.03+Math.sin(t*1.9)*.012);x+=.08;f=-.36}
      if(c.lev>0){x=mix(x,-.9,c.lev);f=mix(f,-.3,c.lev)}
      const nx=S('a'+k+'x',x,w,d),ny=S('a'+k+'y',y,w,d),nz=S('a'+k+'z',z,w,d),nf=S('e'+k,f,w*.92,d*.92);a.rotation.set(nx,ny,nz);e.rotation.set(Math.min(.02,nf),0,0);const av=R['a'+k+'x'].v;wr.rotation.set(Math.max(-.65,Math.min(.65,S('w'+k,atk?av*.035:av*.012,18,.5))),0,0)}
    if(A.hand&&A.look.w!='fusil'){const cy=this.carry[A.look.w],r=cy&&!atk&&!(A.grd>.4)&&!A.spin&&['idle','lean'].includes(po)&&!A.cheer&&cls!='pesado'|0;A.hand.rotation.x=S('hr',r||cy&&mvg&&!atk&&A.grd<.4?cy:1.35,atk?40:12,.8);A.hand.rotation.z=S('hz2',cls=='pesado'&&cy&&po=='idle'&&!mvg&&!atk&&!st&&!(A.grd>.4)&&!A.cheer&&!A.cg?.9:0,14,.8)}
    if(A.shield)A.shield.rotation.x=-(A.torso.rotation.x+A.chest.rotation.x+A.armL.rotation.x+A.elbL.rotation.x)*.92;
    if(fus&&A.hand){A.hand.rotation.x=S('hr',(atk?1.52:1.95)-R.aRx.x-R.eR.x-R.tx.x,atk?40:14,.9);A.hand.rotation.z=.12}
    // golpes a dos manos: la izquierda va al mango
    if((atk&&A.two2||fus&&!st)&&A.hand&&!A.look.shield){A.chest.updateMatrix();const m=this.m[2].compose(A.armR.position,A.armR.quaternion,A.armR.scale);A.elbR.updateMatrix();A.wriR.updateMatrix();m.multiply(A.elbR.matrix).multiply(A.wriR.matrix);if(fus){A.hand.updateMatrix();m.multiply(A.hand.matrix)}const h=(fus?this.v[9].set(0,.5,-.02):this.v[9].set(0,-.02,.2)).applyMatrix4(m),d=this.v[6].copy(h).sub(A.armL.position),J=this.v[8].set(-.7,-.5,-.5);if(fus||d.length()<.86)this.ik(A.armL,A.elbL,d,J,AL,-1)}},

  // Manos con lugar fijo (manubrio): A.manos, en el espacio de A.lift
  agarra(A){const m=this.m[2];A.body.updateMatrix();A.torso.updateMatrix();A.chest.updateMatrix();m.copy(A.body.matrix).multiply(A.torso.matrix).multiply(A.chest.matrix).invert();for(let i=0;i<2;i++){if(!A.manos[i])continue;const k=i?'R':'L',a=A['arm'+k],s=i?1:-1;this.ik(a,A['elb'+k],this.v[6].copy(A.manos[i]).applyMatrix4(m).sub(a.position),this.v[8].set(s*.75,-.6,-.35),AL,-1);A['wri'+k].rotation.set(-.25,0,0)}},
  // Cuatro patas: trote en diagonal y galope con el lomo que se dobla
  dog(A,R,dt,v){const run=smo(3,6.5,v),cy=mix(.75,1.7,run);if(dt>0&&v>.25)R.ph=((R.ph||0)+v*dt/cy)%1;const m=this.sp(R,'gw',v>.25?1:0,14,1,dt),p=(R.ph||0)*6.2832,a=mix(.5,.95,run)*m,o=run>.5?[0,.5,3.3,3.9]:[0,3.1416,3.1416,0];['armL','armR','legL','legR'].forEach((k,i)=>{A[k].rotation.x=Math.sin(p+o[i])*a});const t=R.t;A.torso.position.y=.55+m*Math.abs(Math.sin(p))*mix(.03,.12,run)+Math.sin(t*2.6)*.008;A.torso.rotation.x=(A.atk>0?-.35*Math.sin(A.atk*3.14):0)+m*run*Math.sin(p+.6)*.16;A.torso.rotation.z=m*(1-run)*Math.sin(p)*.05;A.torso.rotation.y=(1-m)*Math.sin(t*.7)*.12},
  // ---- muñeco de trapo: puntos con masa unidos por largos fijos
  trapo(A,R,dt,sc){const N=['HL','HR','SL','SR','HD','EL','ER','WL','WR','KL','KR','FL','FR'],rt=A.root;if(!R.pt){rt.updateMatrixWorld(true);const P=R.pt={},g=(k,o,x=0,y=0,z=0)=>{const v=new THREE.Vector3(x,y,z).applyMatrix4(o.matrixWorld);rt.worldToLocal(v);P[k]={x:v.x,y:v.y,z:v.z}};g('HL',A.legL);g('HR',A.legR);g('SL',A.armL);g('SR',A.armR);g('HD',A.head,0,.36,.02);g('EL',A.elbL);g('ER',A.elbR);g('WL',A.wriL,0,-.06);g('WR',A.wriR,0,-.06);g('KL',A.kneeL);g('KR',A.kneeR);g('FL',A.footL);g('FR',A.footR);
      const w=A.w||1,hw=.4*w,sw=1.08*w,D=(a,b,l,m)=>[a,b,l*sc,m||0],h=.41,dg=Math.hypot(h,(hw+sw)/2-0),sd=Math.hypot(h,(sw-hw)/2);R.cn=[D('HL','HR',hw),D('SL','SR',sw),D('HL','SL',sd),D('HR','SR',sd),D('HL','SR',dg),D('HR','SL',dg),D('HD','SL',Math.hypot(.6,sw/2)),D('HD','SR',Math.hypot(.6,sw/2)),D('HD','HL',.95,1),D('HD','HR',.95,1),D('SL','EL',.35),D('SR','ER',.35),D('EL','WL',.4),D('ER','WR',.4),D('SL','WL',.6,.05),D('SR','WR',.52,.05),D('HL','KL',.56),D('HR','KR',.56),D('KL','FL',.49),D('KR','FR',.49),D('HL','FL',.98,.12),D('HR','FR',.9,.09),D('KL','KR',.24,1),D('FL','FR',.22,1),D('KL','SL',1.02,.14),D('KR','SR',.92,.1),D('KL','SR',.8,.1),D('KR','SL',.8,.1)];
      R.rr={HL:.27,HR:.27,SL:.25,SR:.25,HD:.36,EL:.13,ER:.13,WL:.15,WR:.15,KL:.17,KR:.17,FL:.14,FR:.14};const cy=Math.cos(rt.rotation.y),sy=Math.sin(rt.rotation.y),im=A.lim||{x:-sy,z:-cy,m:.6},ix=(im.x*cy-im.z*sy),iz=(im.x*sy+im.z*cy),m=Math.min(4,im.m)*1.75/Math.sqrt(sc),vx=(R.vx||0)*cy-(R.vz||0)*sy,vz=(R.vx||0)*sy+(R.vz||0)*cy,tw=rnd(-1,1)*m*.25;
      for(const k of N){const p=P[k],up=smo(.4*sc,2*sc,p.y);p.vx=vx*.8+ix*m*(.12+up*1.25)+(k[1]=='L'?-tw:tw)*iz;p.vz=vz*.8+iz*m*(.12+up*1.25)-(k[1]=='L'?-tw:tw)*ix;p.vy=m*.55*(im.up||1)*(.3+up*.7)+(k[0]=='K'||k[0]=='F'?m*.15:0);p.w=k=='HD'?.7:k[0]=='H'||k[0]=='S'?.45:1}R.at=0;R.sl=0;R.wl=R.hit=0}
    const P=R.pt;if(dt>0&&!R.sl){R.at+=dt;const n=Math.min(8,Math.ceil(dt/.011)),h=dt/n;let mx=0;for(let s=0;s<n;s++){for(const k of N){const p=P[k];p.vy-=17*h;p.ox=p.x;p.oy=p.y;p.oz=p.z;const q=1-1.1*h;p.vx*=q;p.vy*=q;p.vz*=q;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h}
        for(let it=0;it<7;it++){for(const[a,b,l,mn]of R.cn){const p=P[a],q=P[b],dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-4;if(mn&&d>=l)continue;const c=(mn||1)*(d-l)/d/(p.w+q.w),u=c*p.w,v=c*q.w;p.x+=dx*u;p.y+=dy*u;p.z+=dz*u;q.x-=dx*v;q.y-=dy*v;q.z-=dz*v}for(const k of N){const p=P[k],r=(R.rr[k])*sc;if(p.y<r)p.y=r}}
        for(const k of N){const p=P[k],r=R.rr[k]*sc;p.vx=(p.x-p.ox)/h;p.vy=(p.y-p.oy)/h;p.vz=(p.z-p.oz)/h;if(p.y<=r+.004){const f=Math.exp(-h*9);p.vx*=f;p.vz*=f;if(p.vy<0)p.vy*=-.12}mx=Math.max(mx,Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.vz))}}
      if(!R.hit&&P.SL.y+P.SR.y<.75*sc){R.hit=1;if(mode=='play'&&A.root.visible&&OPT.q)puff(rt.position.x,.25,rt.position.z,'#c9b8a0',6,1.7,.6,.45)}
      // Cada punto choca con las paredes; el golpe más fuerte queda en A.wall para que la pelea lo use
      if(mode=='play'&&!T&&!In.r){const cy=Math.cos(rt.rotation.y),sy=Math.sin(rt.rotation.y);let w=0;for(const k of N){const p=P[k];if(!blocked(rt.position.x+p.x*cy+p.z*sy,rt.position.z-p.x*sy+p.z*cy))continue;w=Math.max(w,Math.hypot(p.vx,p.vz));p.x-=p.vx*dt*1.25;p.z-=p.vz*dt*1.25;p.vx*=-.3;p.vz*=-.3}if(w>2.4&&!R.wl){R.wl=1;A.wall=w}}
      if(R.at>1&&mx<.35||R.at>5)R.sl=1}
    // de los puntos a los huesos
    const v=this.v,H=v[6].set((P.HL.x+P.HR.x)/2,(P.HL.y+P.HR.y)/2,(P.HL.z+P.HR.z)/2),X=v[7].set(P.HR.x-P.HL.x+P.SR.x-P.SL.x,P.HR.y-P.HL.y+P.SR.y-P.SL.y,P.HR.z-P.HL.z+P.SR.z-P.SL.z).normalize(),Y=v[8].set((P.SL.x+P.SR.x)/2,(P.SL.y+P.SR.y)/2,(P.SL.z+P.SR.z)/2).sub(H).normalize(),Z=v[9].crossVectors(X,Y).normalize();Y.crossVectors(Z,X);const B=A.body;B.quaternion.setFromRotationMatrix(this.m[0].makeBasis(X,Y,Z));B.position.copy(H).sub(v[10].set(0,HIP*sc,0).applyQuaternion(B.quaternion));(R.lq||(R.lq=new THREE.Quaternion())).copy(B.quaternion);(R.lp||(R.lp=new THREE.Vector3())).copy(B.position);
    const k=Math.min(1,dt*7);for(const o of[A.torso,A.chest])o.rotation.set(o.rotation.x*(1-k),o.rotation.y*(1-k),o.rotation.z*(1-k));A.torso.position.y=HIP-.05;const iq=this.q[3].copy(B.quaternion).invert(),rel=(a,b,o)=>o.set(P[b].x-P[a].x,P[b].y-P[a].y,P[b].z-P[a].z).divideScalar(sc).applyQuaternion(iq);
    for(const s of['L','R']){const d=rel('H'+s,'F'+s,v[6]),j=rel('H'+s,'K'+s,v[7]).addScaledVector(d,-.5);if(j.lengthSq()<.004)j.set(0,0,1);j.z+=.08;this.ik(A['leg'+s],A['knee'+s],d,j,LL,1);A['foot'+s].rotation.set(.35,0,s=='L'?-.15:.15);const e=rel('S'+s,'W'+s,v[6]),q=rel('S'+s,'E'+s,v[7]).addScaledVector(e,-.5);if(q.lengthSq()<.004)q.set(0,0,-1);q.z-=.06;this.ik(A['arm'+s],A['elb'+s],e.multiplyScalar(.69/.75),q,AL,-1);A['wri'+s].rotation.set(0,0,0)}
    const n=v[6].set((P.SL.x+P.SR.x)/2,(P.SL.y+P.SR.y)/2,(P.SL.z+P.SR.z)/2),d=v[7].set(P.HD.x,P.HD.y,P.HD.z).sub(n).applyQuaternion(iq).normalize();d.y=Math.max(.35,d.y);d.normalize();A.head.quaternion.slerp(this.q[0].setFromUnitVectors(v[8].set(0,1,0),d),Math.min(1,dt*12+.05))}};
const uzs=z=>z<-.25?.6:Math.max(.35,Math.abs(z)),isFl=A=>A.seated=='f'||A.pose=='floor';
