// Cómo se ven los fierros. El mismo modelo va en la mano (tercera persona) y pegado a la cámara (primera persona).
// Nada de esto cambia el tiro: se dispara con la tecla de siempre y Armas elige a quién. Acá va el modelo, las manos, el retroceso, la recarga y el fogonazo.
// Los modelos apuntan a -Z con +Y arriba. El nivel se nota: desde el 3 llevan una franja del color de tu clase y al 5 son dorados.
const FIE={c:{},
  // escala en la mano de los demás: 1 metro son 1,54
  E:[.62,.76,.64,.9],
  // punta del caño, mano derecha y mano izquierda, y dónde se sostiene mirado desde los ojos
  P:[{t:[0,.09,-.56],r:[0,-.14,.06],l:[-.05,-.17,.0],p:[.12,-.135,-.74],k:.8},{t:[0,.09,-1.2],r:[0,-.12,.1],l:[0,-.03,-.52],p:[.17,-.165,-.62],k:1.5},{t:[0,.08,-.92],r:[0,-.15,.06],l:[0,-.06,-.42],p:[.16,-.16,-.66],k:.5},{t:[0,.16,-1.05],r:[0,-.12,.05],l:[0,-.1,-.42],p:[.24,-.19,-.62],k:1.9}],
  make(k,l=1,col='#ff5a8a'){const M=l>=5?'#e8b43a':'#71737f',K=l>=5?'#b07c1e':'#43434e',W0=l>=5?'#5a2a1a':'#8a5230',g=new THREE.Group(),L=[],b=(c,x,y,z,w,h,d,rx=0)=>L.push([S.box,c,x,y,z,w,h,d,rx,0,0,.62]),t=(c,x,y,z,r,d,r2=r)=>L.push([S.cyl,c,x,y,z,r,d,r2,1.571,0,0,.62]);
    if(k==0){b(M,0,.09,-.2,.12,.13,.66);b(K,0,.0,-.14,.1,.08,.5);b(K,0,-.16,.07,.1,.3,.15,.22);b(W0,0,-.16,.07,.115,.2,.1,.22);t('#0c0a10',0,.09,-.54,.034,.03);b(K,0,.17,-.48,.025,.04,.04);b(K,0,.17,.09,.07,.04,.04);b(K,0,.12,.15,.05,.08,.05,-.4);for(const z of[.0,.04,.08])b(K,0,.1,z,.126,.09,.014);b(K,0,-.1,-.1,.03,.025,.15);b(K,0,-.06,-.17,.03,.1,.025)}
    if(k==1){t(M,0,.1,-.7,.045,1);t(M,0,.0,-.62,.04,.8);b(M,0,.05,-.05,.13,.2,.46);b(W0,0,-.0,-.56,.15,.13,.36);for(const z of[-.68,-.6,-.52,-.44])b(K,0,-.0,z,.158,.136,.02);b(W0,0,-.12,.16,.1,.26,.14,.5);b(W0,0,-.08,.5,.11,.2,.5,-.12);b(K,0,-.11,.76,.12,.26,.05,-.12);t('#0c0a10',0,.1,-1.2,.036,.03);b('#ffd23f',0,.16,-1.16,.02,.035,.02);for(const z of[-.1,.0,.1])t('#c8322f',.085,.04,z,.026,.1)}
    if(k==2){b(M,0,.07,-.12,.13,.17,.6);t(K,0,.08,-.6,.055,.4);t(M,0,.08,-.86,.03,.16);for(const z of[-.5,-.6,-.7])b('#0c0a10',0,.08,z,.118,.03,.05);b(K,0,-.18,.07,.09,.3,.13,.22);b(K,0,-.22,-.22,.08,.36,.14,-.2);b(M,0,-.4,-.17,.085,.06,.15,-.2);b(K,0,.03,.34,.05,.06,.36);b(K,0,-.02,.52,.07,.24,.05);b(K,0,.19,-.14,.05,.05,.34);t('#ff3a2a',0,.2,-.32,.018,.02)}
    if(k==3){const V0=l>=5?'#e8b43a':'#6b7a4a',V1=l>=5?'#b07c1e':'#4c5836';t(V0,0,.16,-.2,.13,1.5);t(V1,0,.16,.6,.18,.2);t(V1,0,.16,-.94,.155,.1);t(V1,0,.16,-.3,.138,.12);b(K,0,-.1,.05,.09,.3,.13,.2);b(K,0,-.08,-.42,.09,.26,.12,-.1);b(K,-.17,.24,-.3,.06,.12,.16);t('#7fd8ff',-.17,.24,-.39,.04,.02);t('#c8322f',0,.16,-1.0,.1,.12);b('#ffd23f',0,.292,-.1,.05,.012,.5)}
    if(l>=3)b(col,0,[.09,.05,.07,.16][k],[-.3,.12,.1,-.62][k],[.127,.137,.137,.27][k],[.05,.06,.06,.27][k],[.05,.05,.05,.05][k]);
    const G=merge(L);for(const m of[this.m0||(this.m0=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})),inkMat]){const q=new THREE.Mesh(G,m);q.frustumCulled=false;g.add(q)}return g},
  // En la mano: el caño sigue al antebrazo
  hand(k,l,col){const g=this.make(k,l,col),o=new THREE.Group();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1,0,0),new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0)));g.position.set(0,-.02,.12);o.add(g);return o},
  drop(o){o?.traverse(m=>m.geometry?.dispose())},
  // ---- primera persona
  g:null,on:0,u:0,t:0,rk:0,fl:0,sh:[],yaw:0,
  show(s=2.6){this.t=Math.max(this.t,s)},
  shot(k,X,Z){this.show();this.rk=1;this.fl=.055;this.rs=rnd(-1,1);this.yaw=clamp(wrap(Math.atan2(X-me.x,Z-me.z)-OPT.yaw-Math.PI),-.5,.5);this.pend=[k,X,Z]},
  // Los tiros salen de la punta del caño, ya acomodado para este cuadro
  out(){const p=this.pend;if(!p)return;this.pend=null;const[k,X,Z]=p,v=this.g?this.tip.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(me.x,1.6,me.z),l=Math.hypot(X-v.x,Z-v.z),f=Math.atan2(X-v.x,Z-v.z);
    if(k<3)for(let i=0;i<(k==1?7:1);i++){const a=f+(k==1?(i-3)*.09:k==2?rnd(-.04,.04):0),L=k==1?Math.min(8,l+2):l;Armas.trace(v.x,v.z,v.x+Math.sin(a)*L,v.z+Math.cos(a)*L,v.y,1.35+(k==1?rnd(-.5,.5):0))}
    puff(v.x,v.y,v.z,['#5a5464','#3f3a48'],k==3?5:k==1?3:1,.5,.22,.45);
    if(k<3&&OPT.q&&this.sh.length<14){const m=new THREE.Mesh(S.cyl,this.ms||(this.ms=[new THREE.MeshToonMaterial({color:'#e8b43a',gradientMap:toonGrad}),new THREE.MeshToonMaterial({color:'#c8322f',gradientMap:toonGrad})])[k==1?1:0]),r=OPT.yaw,cx=Math.cos(r),sx=-Math.sin(r);m.scale.set(k==1?.014:.008,k==1?.05:.028,k==1?.014:.008);this.g.localToWorld(m.position.set(.08,.1,0));m.rotation.set(rnd(0,3),rnd(0,3),0);scene.add(m);this.sh.push({m,t:1.2,vx:cx*rnd(1.2,2),vy:rnd(1.6,2.4),vz:sx*rnd(1.2,2)})}},
  // Pone el fierro y las manos. V: Primera. Devuelve cuánto está en la mano (0 a 1)
  cam(V,dt,w,rl){const k0=Armas.sel(),A=ARM[k0];this.t-=dt;this.rk=Math.max(0,this.rk-dt*(A?.k==2?11:A?.k==0?6:3.4));this.fl-=dt;for(let i=this.sh.length;i--;){const q=this.sh[i];q.t-=dt;q.vy-=9*dt;q.m.position.x+=q.vx*dt;q.m.position.y=Math.max(.05,q.m.position.y+q.vy*dt);q.m.position.z+=q.vz*dt;if(q.m.position.y<=.051)q.vx=q.vz=0;else q.m.rotation.x+=dt*14;if(q.t<=0){scene.remove(q.m);this.sh.splice(i,1)}}
    if(me.a.atk>0||me.a.seated||!A||rl)this.t=0;const want=A&&(this.t>0||Armas.rl>0&&this.u>.1)?1:0;this.u=clamp(this.u+(want?dt*8:-dt*4.5),0,1);if(this.pend)this.u=1;const on=this.u>.5;
    if(V.Rh)V.Rh.visible=!on;if(this.g)this.g.visible=on;if(!on){this.out();return this.u*2}
    const l=Olas.loan?.k==k0?Olas.loan.l:Armas.ar().own[k0]||1,id=k0+l+P.cls;if(this.id!=id||!this.g){if(this.g){cam.remove(this.g);this.drop(this.g)}this.id=id;this.g=this.make(A.k,l,SKC[P.cls]);cam.add(this.g);this.g.scale.setScalar(.5);this.g.traverse(m=>{m.castShadow=false});this.tip=new THREE.Object3D();this.tip.position.set(...this.P[A.k].t);this.g.add(this.tip);
        const fl=this.f=new THREE.Group();for(const[R1,n,c,z]of[[.4,7,'#ff8a2a',0],[.29,7,'#ffd23f',.01],[.17,7,'#fff6d8',.02]]){const s=new THREE.Shape();for(let i=0;i<=n*2;i++){const a=i/n*3.1416,r=R1*(i%2?.36:i%4?.72:1);s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:c,fog:false,side:THREE.DoubleSide}));m.position.z=z;fl.add(m)}this.tip.add(fl)}
    const g=this.g,Q=this.P[A.k],up=1-(this.u-.5)*2,e=up*up,rk=this.rk*this.rk*Q.k,R0=Armas.rl>0?1-Armas.rl/A.rl:1,r=R0<1?Math.min(1,Math.min(R0,1-R0)*6):0,sw=Math.sin(time*1.7)*.006;this.yaw*=Math.exp(-dt*1.6);g.visible=true;
    const px=VW<VH?.45:1;g.position.set(Q.p[0]*px+w*.6,Q.p[1]-e*.34-r*.07+sw-Math.abs(w)*.5+rk*.012,Q.p[2]+rk*.075);g.rotation.set(rk*.17-e*.7+r*.28+.02,-this.yaw*-1+(VW<VH?.02:.07)+(this.rs||0)*rk*.03,r*.55*(A.k==3?.4:1));
    this.f.visible=this.fl>0;if(this.fl>0){this.f.rotation.z=(this.rs||0)*3;this.f.scale.setScalar([.85,1.35,.8,1.5][A.k])}
    // las dos manos van al fierro; al recargar la izquierda baja a buscar y vuelve
    const vm=V.vm;vm.visible=true;vm.position.set(0,-.36,-.3);vm.rotation.set(0,Math.PI,0);vm.scale.set(-.38,.38,.38);vm.updateMatrix();g.updateMatrix();const inv=new THREE.Matrix4().copy(vm.matrix).invert(),go=(arm,el,wr,p,s)=>{const q=new THREE.Vector3(...p).applyMatrix4(g.matrix),d=q.clone().applyMatrix4(inv);arm.position.copy(q.add(s>0?new THREE.Vector3(.09,-.19,.17):new THREE.Vector3(-.13,-.19,.15)).applyMatrix4(inv));d.sub(arm.position);const n=d.length();d.multiplyScalar(Math.max(.2,n-.09)/n);arm.rotation.order='YXZ';Rig.ik(arm,el,d,new THREE.Vector3(s*.7,-1,-.2),AL,-1);wr?.rotation.set(-.25,0,0)};
    const lh=[...Q.l];if(r>0){lh[1]-=r*(.3+.25*Math.sin(R0*12));lh[2]+=r*.12;lh[0]-=r*.1}go(V.R,V.Re,V.Rw,Q.r,1);go(V.L,V.Le,V.Lw,lh,-1);cam.updateMatrixWorld(true);this.out();return 1}};
