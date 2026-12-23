// Autos clásicos: los tres modelos, los de exhibición en el lote de Don Cacho y el que usás, estacionado en la vereda del lote.
// Diseños propios de cajas, cilindros y cúpulas con contorno, sin marcas, escudos ni logos. La trompa mira a +z.
// Bajos: tope del golpe grave, antes del volumen de efectos de Opciones.
const BASS=.4;
const Cars={geo:{},show:null,k:'',km:'',m:null,rm:new Map(),bv:0,
  // El tuneo del auto que usás, como [pintura, polarizado, calco, bajo, bajos]
  my(){const o=P.mods?.[P.car]||{};return[o.c|0,o.t|0,o.s|0,o.low|0,o.spk|0]},
  roof:{unito:[1.46,-.45],dunita:[1.49,-.15],doce:[1.56,-.1]},
  // Pintura y vidrios van en el modelo; los calcos van a los dos costados, los bajos en el techo; el bajo baja todo menos las ruedas.
  parts(k,m=[0,0,0,0,0]){const c=PAINT[m[0]]||CARS[k].c,L=this.shape(k,c,GLASS[m[1]][1]),[,,,by,,w,h,l]=L[0],X=w/2+.012,sc=new THREE.Color(c).getHSL({}).l>.5?'#17131c':'#fff3dc',R=this.roof[k];
    for(const a of[-1,1]){if(m[2]==1)L.push([S.box,sc,a*X,by+h*.15,0,.02,.1,l*.8]);if(m[2]==2)for(const z of[-l/4,0,l/4])L.push([S.cyl,sc,a*X,by,z,.17,.02,.17,0,0,1.571]);if(m[2]==3)[-.5,0,.5].forEach((z,i)=>L.push([S.box,sc,a*X,by,z,.02,.08,.62,i%2?.6:-.6]));
      if(m[4])L.push([S.cyl,'#17131c',a*.36,R[0]+.06,R[1],.24,.12,.24],[S.cyl,'#ff9a3c',a*.36,R[0]+.13,R[1],.1,.02,.1])}
    return m[3]?L.map(p=>p[1]=='#121016'?p:(p=[...p],p[3]-=.12,p)):L},
  shape(k,c,gl){const lt='#ffe6ad',rd='#e2352f',ch='#c9ccd6',bk='#2b2631',
      wh=(x,z,r)=>[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>[S.cyl,'#121016',a*x,r,b*z,r,.24,r,0,0,1.571]),two=(g,col,x,y,z,sx,sy,sz,rx)=>[-1,1].map(a=>[g,col,a*x,y,z,sx,sy,sz,rx||0]);
    // El Unito: chiquito y cuadrado, cola cortada
    if(k=='unito')return[[S.box,c,0,.58,0,1.6,.56,3.6],[S.box,gl,0,1.12,-.4,1.5,.52,2.7],[S.box,c,0,1.42,-.45,1.54,.08,2.5],[S.box,bk,0,.62,1.81,.6,.18,.05],...two(S.box,lt,.56,.64,1.81,.34,.22,.05),...two(S.box,rd,.62,.72,-1.81,.2,.3,.05),[S.box,bk,0,.34,1.84,1.62,.14,.1],[S.box,bk,0,.34,-1.84,1.62,.14,.1],...wh(.76,1.12,.3)];
    // El Dunita: tres cajas, capot y baúl largos
    if(k=='dunita')return[[S.box,c,0,.6,0,1.72,.6,4.3],[S.box,dark(c),0,.62,0,1.74,.07,4.1],[S.box,gl,0,1.16,-.15,1.56,.52,1.9],[S.box,c,0,1.45,-.15,1.6,.08,1.8],[S.box,bk,0,.66,2.16,.7,.22,.05],...two(S.box,lt,.6,.68,2.16,.4,.18,.05),...two(S.box,rd,.55,.7,-2.16,.5,.2,.05),[S.box,bk,0,.36,2.19,1.74,.14,.1],[S.box,bk,0,.36,-2.19,1.74,.14,.1],...wh(.8,1.35,.32)];
    // El Doce: más viejo, todo redondeado, faros redondos y paragolpes cromados
    return[[S.box,c,0,.62,0,1.76,.58,4],[S.cyl,c,0,.62,2,.88,.58,.4],[S.cyl,c,0,.62,-2,.88,.58,.4],[S.dome,gl,0,.9,-.1,.82,.58,1.25],[S.dome,c,0,.9,-.1,.7,.66,1],...two(S.cyl,lt,.5,.7,2.3,.16,.08,.16,1.571),...two(S.cyl,rd,.55,.7,-2.3,.12,.08,.12,1.571),[S.box,ch,0,.62,2.37,.5,.2,.06],[S.box,ch,0,.38,2.38,1.5,.12,.12],[S.box,ch,0,.38,-2.38,1.5,.12,.12],...wh(.8,1.4,.33)]},
  put(k,x,z,r,m){const q=k+(m||''),g=this.geo[q]||(this.geo[q]=merge(this.parts(k,m))),o=new THREE.Mesh(g,this.mat||(this.mat=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})));o.castShadow=true;o.add(new THREE.Mesh(g,outMat));o.position.set(x,0,z);o.rotation.y=r;scene.add(o);return o},
  // El que usás aparece estacionado; cambia al comprar, elegir otro o tunearlo, y se va al volver al menú.
  // Los de los demás jugadores quedan en la misma vereda, uno detrás del otro, con su tuneo menos los bajos.
  tick(){if(!this.show)this.show=LOT.show.map(([k,x,z])=>this.put(k,x,z,0));const k=mode=='play'&&P.car||'',m=k?this.my():null,km=k+m;
    if(km!=this.km){this.k=k;this.km=km;if(this.m)scene.remove(this.m);this.m=k?this.put(k,...LOT.park,1.571,m):null}
    const want=new Map(mode=='play'?Net.list().filter(a=>a.s?.cr).map(a=>[a.id,a.s.cr]):[]);let i=0;
    for(const[id,o]of this.rm)if(!want.has(id)){scene.remove(o);this.rm.delete(id)}
    for(const[id,cr]of want){const x=LOT.park[0]-6*++i,o=this.rm.get(id);if(o?.key==cr.join()){o.position.x=x;continue}if(o)scene.remove(o);const n=this.put(cr[0],x,LOT.park[1],1.571,[...cr.slice(1),0]);n.key=cr.join();this.rm.set(id,n)}
    // Bajos: un golpe grave cada 0,6 s cerca del auto, más fuerte cuanto más cerca, con tope y por el volumen de efectos.
    const d=this.m&&m[4]&&AU.on&&!T?Math.hypot(me.x-LOT.park[0],me.z-LOT.park[1]):99;this.bv=d<16?BASS*(1-d/16):0;
    if(this.bv&&AU.c.currentTime>=(this.bt||0)){this.bt=AU.c.currentTime+.6;AU.thump(this.bv)}}};
