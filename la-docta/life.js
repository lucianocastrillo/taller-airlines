// Vida en la calle: autos que dan la vuelta a la manzana, gente por la vereda y perros callejeros. También los chorros del Buen Pastor y el aviso al llegar a un lugar conocido.
// Son de adorno: no tienen choques, así que nunca tapan el paso ni cambian el mapa. Un auto frena, y la gente y los perros pegan la vuelta, si un jugador está adelante.
// Cada uno da vueltas a una manzana por una ronda que no pisa nada sólido, y los que quedan lejos se mudan a una manzana cerca de la cámara.
// Cuántos hay depende de la calidad (OPT.q): pocos en Baja, para el teléfono. Cada tipo es una malla instanciada con su contorno.
// La gente de la vereda tiene una cara y una ropa fijas según su número. Lejos es una figura simple; cerca es un personaje entero con esa misma ropa.
// Así, al robarle, pegarle o hacerle una fatality sigue siendo la misma persona, y los demás ven a la misma.
const Gente={L:{},look(i){i=Math.abs(i|0)%997;if(this.L[i])return this.L[i];const r=Math.random;Math.random=Evento.rnd(5200+i*131);let l;try{l=rlook()}finally{Math.random=r}return this.L[i]={...l,w:'',scale:.78}},
  // Otro jugador le hizo algo a esta persona: la mía desaparece de la calle, para que no haya dos iguales
  gone(i){const a=LIFE.A?.ped[i];if(a){a.hide=16;a.ring=null}},
  // Personaje entero para el que está a menos de 27 m. Uno nuevo por cuadro como mucho
  near(a,on,x,z,f,mv,dt){const q=clamp(OPT.q|0,0,2),d=Math.hypot(x-this.x,z-this.z),was=a.act?.root.visible;if(!on||d>(was?31:27)||(this.n>=[5,10,16][q]&&!was)){if(a.act){a.act.root.visible=false;if(d>70||!on){a.act.dispose();a.act=null}}return 0}if(!a.act){if(this.mk)return 0;this.mk=1;a.act=new Actor(this.look(a.i),null);a.act.face=a.act.root.rotation.y=f;scene.add(a.act.root)}this.n++;const A=a.act;A.root.visible=true;A.face=f;A.root.position.set(x,0,z);A.anim(dt,mv);return 1}};
const LIFE={N:{car:[6,14,20],ped:[14,34,50],dog:[3,7,10]},lm:null,
  init(){const T3=THREE,mk=(g,n,col,mat)=>{const m=new T3.InstancedMesh(g,mat||new T3.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad}),n);m.frustumCulled=false;m.castShadow=true;
      if(col)for(let i=0;i<n;i++)m.setColorAt(i,tmpC.set(col(i)));scene.add(m);if(!mat){const o=new T3.InstancedMesh(g,outMat,n);o.instanceMatrix=m.instanceMatrix;o.frustumCulled=false;scene.add(o);m.o=o}return m},
      N=this.N,CAR=['#c8322f','#d8d4cc','#4a5a78','#e8b92f','#5d6a60','#f4f0e8','#2f6fc4','#3b3d46'],SKIN=['#f1c7a0','#c98a62','#8d5a3c','#e0a878','#5a3a28'],TOP=['#c8322f','#25a08e','#ffd23f','#2f6fc4','#e8e2d6','#6b3fa0','#ff7a3c','#3a3340'],LEG=['#2b3a5a','#3a3340','#6a5a4a','#1c2230'],FUR=['#8a5a36','#c8a070','#2b2631','#e8dcc6','#6a4a32'];
    const cone=new THREE.ConeGeometry(1,1,6),nc=N.car[2],np=N.ped[2],nd=N.dog[2];
    {const g=merge(Manejo.low());g.scale(CS,CS,CS);const pm=REAL?Manejo.mat():null;this.car=mk(g,nc,i=>CAR[i%CAR.length],pm);if(pm)this.car.castShadow=true}
    {const g=merge([[S.box,'#ffe6ad',-.6,.66,2.11,.3,.16,.05],[S.box,'#ffe6ad',.6,.66,2.11,.3,.16,.05],[S.box,'#e2352f',-.6,.66,-2.11,.3,.16,.05],[S.box,'#e2352f',.6,.66,-2.11,.3,.16,.05]]);g.scale(CS,CS,CS);this.lights=mk(g,nc,null,W.mats.glow)}this.lights.instanceMatrix=this.car.instanceMatrix;this.lights.castShadow=false;Coche.transito.call(Coche);
    this.torso=mk(merge([[S.cap,'#ffffff',0,1.12,0,.19,.2,.13]]),np,i=>Gente.look(i).hood);
    this.head=mk(merge([[S.sph,'#ffffff',0,1.6,0,.15,.17,.15],[S.sph,'#3a2a22',0,1.68,-.03,.16,.12,.16]]),np,i=>Gente.look(i).skin);
    this.legs=mk(merge([[S.cyl,'#ffffff',0,-.2,0,.092,.42,.1]]),np*2,i=>Gente.look(i>>1).pants);this.shins=mk(merge([[S.cyl,'#ffffff',0,-.19,0,.1,.42,.11],[S.box,'#2b2631',0,-.4,.05,.13,.08,.24]]),np*2,i=>Gente.look(i>>1).pants);
    this.arms=mk(merge([[S.cyl,'#ffffff',0,-.12,0,.06,.26,.06],[S.cyl,'#ffffff',0,-.33,.06,.052,.26,.052,-.5]]),np*2,i=>Gente.look(i>>1).hood);
    this.dog=mk(merge([[S.cap,'#ffffff',0,.5,0,.17,.4,.17,1.571],[S.sph,'#ffffff',0,.68,.42,.15,.14,.17],[S.box,'#3a2a22',0,.64,.58,.08,.07,.1],[cone,'#ffffff',-.08,.82,.38,.05,.12,.04],[cone,'#ffffff',.08,.82,.38,.05,.12,.04],[S.cyl,'#ffffff',0,.72,-.42,.035,.34,.035,-.7]]),nd,i=>FUR[i%FUR.length]);
    this.paws=mk(merge([[S.cyl,'#ffffff',0,-.2,0,.05,.4,.05]]),nd*4,i=>FUR[(i>>2)%FUR.length]);
    // rondas: una por manzana y tipo, sin nada sólido encima
    const H=W.city.hash,hit=(x,z,r)=>{for(const da of[-r,r])for(const db of[-r,r]){const L=H.get(Math.floor((x+da)/8)*1000+Math.floor((z+db)/8));if(L)for(const s of L)if(x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r)return 1}return 0},
      ok=(cx,cz,r,c,w)=>{const P=this.at(r,c,0)[4];for(let t=0;t<P;t+=.6){const[x,z]=this.at(r,c,t);if(hit(cx+x,cz+z,w))return 0}return 1};
    this.rings={car:[],ped:[],dog:[]};
    for(let j=MAP.j0;j<=MAP.j1;j++)for(let i=MAP.i0;i<=MAP.i1;i++){const cx=i*B,cz=j*B,zo=zoneAt(cx,cz),road=isRoadCell(i,j)&&zo!='canada'&&zo!='guemes'&&!(zo=='uni'&&(i+j)%2);
      if(road){const r=[15.1,15.25,15].find(r=>ok(cx,cz,r,2.6,.88));if(r)this.rings.car.push({i,j,r,c:2.6})}
      for(const[k,R,w]of[['ped',[10.6,11.4,11.9,9.6,9,8.4,7.8,7.2,6.4],.3],['dog',[11.6,10.6],.3]]){const r=R.find(r=>ok(cx,cz,r,.8,w));if(r)this.rings[k].push({i,j,r,c:.8})}}
    const mkA=(k,n,v)=>Array.from({length:n},(_,i)=>({k,i,ring:null,t:0,dir:1,v:v(),ph:Math.random()*6,wait:0,turn:0}));
    this.A={car:mkA('car',nc,()=>rnd(6,8)),ped:mkA('ped',np,()=>rnd(1.1,1.7)),dog:mkA('dog',nd,()=>rnd(1.8,2.6))};
    // chorros del Buen Pastor, que suben y bajan y cambian de color
    this.jets=mk(new T3.CylinderGeometry(1,1,1,8),9,null,new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.72,depthWrite:false}));this.jets.castShadow=false;for(let i=0;i<9;i++)this.jets.setColorAt(i,tmpC.set('#fff'))},
  // Punto de la ronda de radio r y esquinas de radio c, a la distancia t: posición, rumbo y largo total. Sentido horario visto desde la cámara, con la manzana a la derecha.
  at(r,c,t){const L=2*r-2*c,S=L+c*Math.PI/2,P=4*S;t=(t%P+P)%P;const s=t/S|0,u=t-s*S;let x,z,hx,hz;
    if(u<L){x=-r+c+u;z=-r;hx=1;hz=0}else{const a=-Math.PI/2+(u-L)/c;x=r-c+c*Math.cos(a);z=-r+c+c*Math.sin(a);hx=-Math.sin(a);hz=Math.cos(a)}
    for(let k=0;k<s;k++){[x,z]=[-z,x];[hx,hz]=[-hz,hx]}return[x,z,hx,hz,P]},
  // A una ronda cerca de (ci,cj), entre d0 y d1 manzanas. Los autos van de a dos por ronda como mucho, en lados opuestos y a la misma velocidad, para que no se pisen.
  place(a,ci,cj,d0,d1){const on=g=>this.A.car.filter(o=>o!=a&&o.ring==g),R=this.rings[a.k].filter(g=>{const d=Math.max(Math.abs(g.i-ci),Math.abs(g.j-cj));return d>=d0&&d<=d1&&(a.k!='car'||on(g).length<2)});
    a.ring=R.length?pick(R):null;if(!a.ring)return;const P=this.at(a.ring.r,a.ring.c,0)[4];a.t=Math.random()*P;a.dir=a.k=='car'||Math.random()<.5?1:-1;
    if(a.k=='car'){const o=on(a.ring)[0];if(o){a.t=o.t+P/2;a.v=o.v}else a.v=rnd(6,8)}},
  tick(dt){if(!this.A)this.init();const play=mode=='play',vis=!(play&&T);for(const m of[this.car,this.lights,this.torso,this.head,this.legs,this.shins,this.arms,this.dog,this.paws,this.jets]){m.visible=vis;if(m.o)m.o.visible=vis}if(!vis){for(const a of this.A.ped)if(a.act)a.act.root.visible=false;return}{const o=play?me:cam.position;Gente.x=o.x;Gente.z=o.z;Gente.n=Gente.mk=0}
    const f=play?me:{x:-126.6,z:95.6},ci=Math.round(f.x/B),cj=Math.round(f.z/B),q=clamp(OPT.q|0,0,2),who=play?[me,...Net.list().filter(p=>p.a),...(Cba.B||[])]:[],whc=play&&typeof Vere!='undefined'?(typeof Salta!='undefined'&&Salta.y>.7?who.filter(p=>p!==me):who).concat(Vere.C):who;
    if(play){const l=LANDMARKS.find(l=>l.r&&Math.hypot(l.x-me.x,l.z-me.z)<l.r)||null;if(l!=this.lm){this.lm=l;if(l)ui.banner(l.n,l.sub)}}
    const M4=new THREE.Matrix4(),L4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),P3=new THREE.Vector3(),S1=new THREE.Vector3(1,1,1);
    for(const k of['car','ped','dog']){const n=this.N[k][q],A=this.A[k];
      for(const m of k=='car'?[this.car]:k=='ped'?[this.torso,this.head,this.legs,this.shins,this.arms]:[this.dog,this.paws]){m.count=m==this.legs||m==this.shins||m==this.arms?n*2:m==this.paws?n*4:n;if(m.o)m.o.count=m.count}this.lights.count=this.car.count;
      for(let i=0;i<n;i++){const a=A[i];if(a.hp<100&&k=='car')a.stop=1;if(k=='ped'&&(a.hide>0||!a.ring)&&a.act)Gente.near(a,0,0,0);if(a.hide>0){a.stop=0;a.hide-=dt;M4.makeScale(0,0,0);this.set(k,i,M4,0);continue}if(!a.ring||Math.max(Math.abs(a.ring.i-ci),Math.abs(a.ring.j-cj))>3)this.place(a,ci,cj,a.ring?2:0,3);
        if(!a.ring){M4.makeScale(0,0,0);this.set(k,i,M4,0);continue}
        const g=a.ring;let[x,z,hx,hz]=this.at(g.r,g.c,a.t);x+=g.i*B;z+=g.j*B;hx*=a.dir;hz*=a.dir;let go=1;a.turn-=dt;
        for(const p of k=='car'?whc:who){const dx=p.x-x,dz=p.z-z,ah=dx*hx+dz*hz,la=Math.abs(dx*hz-dz*hx);
          if(k=='car'){if(ah>-2.4&&ah<5&&la<1.7)go=0}else if(ah>0&&ah<(k=='dog'?1.6:1.2)&&la<.7&&a.turn<=0){a.dir*=-1;a.turn=1;hx=-hx;hz=-hz}}
        if(a.stop)go=0;if(k=='car')for(const o of A)if(o!=a&&o.ring==g&&o.i<n){const P=this.at(g.r,g.c,0)[4];if(((o.t-a.t)%P+P)%P<6.5)go=0}
        if(k=='car'&&a.wait>0){a.wait-=dt;go=0}
        if(k=='dog'){if(a.wait>0){a.wait-=dt;go=0}else if(Math.random()<dt*.12)a.wait=rnd(1.5,4)}
        let mv=a.mv||.62,yy=0;const ov=k=='ped'&&play&&!In.r&&typeof Vere!='undefined'?Vere.ped(a,x,z,hx,hz,dt):null;if(ov){x=ov.x;z=ov.z;hx=Math.sin(ov.f);hz=Math.cos(ov.f);go=ov.mv?1:0;mv=ov.mv;yy=ov.y||0;a.ph+=mv*2.6*4.2*dt;a.go=0}else{const v=a.v*go;a.t+=v*a.dir*dt;a.ph+=v*dt*(k=='dog'?5:4.2);a.go=go}a.x=x;a.z=z;a.hx=hx;a.hz=hz;
        if(k=='ped'&&play&&Gente.near(a,1,x,z,Math.atan2(hx,hz),go?mv:0,dt)){M4.makeScale(0,0,0);this.set(k,i,M4,0);continue}Q.setFromAxisAngle(Y,Math.atan2(hx,hz));M4.compose(P3.set(x,k=='ped'&&go?Math.abs(Math.cos(a.ph))*.035-.02+yy:yy,z),Q,S1);this.set(k,i,M4,go?Math.sin(a.ph):0,L4,go?Math.cos(a.ph):0)}
      for(const m of[this.car,this.torso,this.head,this.legs,this.shins,this.arms,this.dog,this.paws])m.instanceMatrix.needsUpdate=true}
    // chorros, solo si están cerca
    const[fx,fz]=W.fount;if(Math.hypot(f.x-fx,f.z-fz)<70){for(let i=0;i<9;i++){const h=.3+2.4*Math.max(0,Math.sin(time*1.7+i*.9+(i%3)*1.3));M4.compose(P3.set(fx-3+i%3*3,.7+h/2,fz-1.2+(i/3|0)*1.2),Q.identity(),new THREE.Vector3(.1,h,.1));this.jets.setMatrixAt(i,M4);this.jets.setColorAt(i,tmpC.setHSL((time*.08+i*.11)%1,.8,.7))}
      this.jets.instanceMatrix.needsUpdate=true;this.jets.instanceColor.needsUpdate=true}},
  // Matriz del cuerpo i y de sus piernas o patas, que van y vienen con el paso s.
  set(k,i,M,s,L,c){if(k=='car'){this.car.setMatrixAt(i,M);return}
    if(k=='ped'){this.torso.setMatrixAt(i,M);this.head.setMatrixAt(i,M);for(const e of[0,1]){if(!L){for(const m of[this.legs,this.shins,this.arms])m.setMatrixAt(i*2+e,M);continue}const g=e?1:-1,t=M.clone().multiply(L.makeRotationX(g*s*.48-Math.max(0,-g*c)*.22).setPosition(g*.09,.82,0));this.legs.setMatrixAt(i*2+e,t);this.shins.setMatrixAt(i*2+e,t.multiply(L.makeRotationX(.06+Math.max(0,-g*c)*.95).setPosition(0,-.4,0)));this.arms.setMatrixAt(i*2+e,M.clone().multiply(L.makeRotationX(-g*s*.5).setPosition(g*.25,1.33,0)))}return}
    this.dog.setMatrixAt(i,M);for(let e=0;e<4;e++)this.paws.setMatrixAt(i*4+e,L?M.clone().multiply(L.makeRotationX((e==0||e==3?1:-1)*s*.55).setPosition(e%2?.1:-.1,.42,e<2?.28:-.28)):M)}};
