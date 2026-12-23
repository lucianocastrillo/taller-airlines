// Autos clásicos: los tres modelos, los de exhibición en el lote de Don Cacho y el que usás, estacionado en la vereda del lote.
// Diseños propios de cajas, cilindros y cúpulas con contorno, sin marcas, escudos ni logos. La trompa mira a +z.
const Cars={geo:{},show:null,k:'',m:null,
  parts(k){const c=CARS[k].c,gl='#1c2230',lt='#ffe6ad',rd='#e2352f',ch='#c9ccd6',bk='#2b2631',
      wh=(x,z,r)=>[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>[S.cyl,'#121016',a*x,r,b*z,r,.24,r,0,0,1.571]),two=(g,col,x,y,z,sx,sy,sz,rx)=>[-1,1].map(a=>[g,col,a*x,y,z,sx,sy,sz,rx||0]);
    // El Unito: chiquito y cuadrado, cola cortada
    if(k=='unito')return[[S.box,c,0,.58,0,1.6,.56,3.6],[S.box,gl,0,1.12,-.4,1.5,.52,2.7],[S.box,c,0,1.42,-.45,1.54,.08,2.5],[S.box,bk,0,.62,1.81,.6,.18,.05],...two(S.box,lt,.56,.64,1.81,.34,.22,.05),...two(S.box,rd,.62,.72,-1.81,.2,.3,.05),[S.box,bk,0,.34,1.84,1.62,.14,.1],[S.box,bk,0,.34,-1.84,1.62,.14,.1],...wh(.76,1.12,.3)];
    // El Dunita: tres cajas, capot y baúl largos
    if(k=='dunita')return[[S.box,c,0,.6,0,1.72,.6,4.3],[S.box,dark(c),0,.62,0,1.74,.07,4.1],[S.box,gl,0,1.16,-.15,1.56,.52,1.9],[S.box,c,0,1.45,-.15,1.6,.08,1.8],[S.box,bk,0,.66,2.16,.7,.22,.05],...two(S.box,lt,.6,.68,2.16,.4,.18,.05),...two(S.box,rd,.55,.7,-2.16,.5,.2,.05),[S.box,bk,0,.36,2.19,1.74,.14,.1],[S.box,bk,0,.36,-2.19,1.74,.14,.1],...wh(.8,1.35,.32)];
    // El Doce: más viejo, todo redondeado, faros redondos y paragolpes cromados
    return[[S.box,c,0,.62,0,1.76,.58,4],[S.cyl,c,0,.62,2,.88,.58,.4],[S.cyl,c,0,.62,-2,.88,.58,.4],[S.dome,gl,0,.9,-.1,.82,.58,1.25],[S.dome,c,0,.9,-.1,.7,.66,1],...two(S.cyl,lt,.5,.7,2.3,.16,.08,.16,1.571),...two(S.cyl,rd,.55,.7,-2.3,.12,.08,.12,1.571),[S.box,ch,0,.62,2.37,.5,.2,.06],[S.box,ch,0,.38,2.38,1.5,.12,.12],[S.box,ch,0,.38,-2.38,1.5,.12,.12],...wh(.8,1.4,.33)]},
  put(k,x,z,r){const g=this.geo[k]||(this.geo[k]=merge(this.parts(k))),o=new THREE.Mesh(g,this.mat||(this.mat=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})));o.castShadow=true;o.add(new THREE.Mesh(g,outMat));o.position.set(x,0,z);o.rotation.y=r;scene.add(o);return o},
  // El que usás aparece estacionado; cambia al comprar o elegir otro, y se va al volver al menú.
  tick(){if(!this.show)this.show=LOT.show.map(([k,x,z])=>this.put(k,x,z,0));const k=mode=='play'&&P.car||'';if(k==this.k)return;this.k=k;if(this.m)scene.remove(this.m);this.m=k?this.put(k,...LOT.park,1.571):null}};
