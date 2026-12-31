// Ciudad nueva (A): la ciudad más liviana. Cada sector de 64 m junta casi todos sus materiales en UNA malla con un solo material
// (las texturas van a capas de una textura en arreglo), los sectores que la niebla tapa no se dibujan, el detalle fino se apaga de lejos
// y sólo lo cercano tira sombra. Calle, vereda, agua, charcos de luz y chapa siguen aparte porque tienen sus propios brillos.
// Nada de esto toca choques, puertas ni lugares: sólo cambia cómo se dibuja.
const Urbe={
  // material de la ciudad -> [arreglo, emisión*100, tipo]; tipo 0 normal, 1 cartel que brilla, 2 lamparita sin luz, 3 hojas facetadas, +4 sin repetir
  S:{centro:[0,85,0],brick:[0,85,0],casa:[0,85,0],deco:[0,85,0],colonial:[0,85,0],modern:[0,85,0],piedra:[0,85,0],roof:[0,0,0],awn:[0,0,0],flat:[0,0,0],leaf:[0,0,3],glow:[0,0,2],
    shop:[1,90,0],grass:[1,0,0],poster:[1,30,4],neon:[1,90,5],name:[1,55,4],sign:[2,75,5],sign2:[2,90,5],mural:[2,35,4]},
  SZ:[256,512,1024],sec:[],U:null,mat:null,
  ok(){return R.capabilities.isWebGL2},
  // arma las tres texturas en arreglo con los dibujos de W.mats; la emisión va en el alfa
  arrays(){const M=W.mats,L=[[],[],[]];for(const k in this.S){const s=this.S[k];if(!M[k])continue;s[3]=M[k].map?L[s[0]].push(k)-1:-1}
    const white=L[0].push('_')-1;for(const k in this.S)if(this.S[k][3]<0)this.S[k][3]=white;
    return L.map((names,a)=>{const n=this.SZ[a],c=cv(n,n,()=>{}),g=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(n*n*4*names.length);
      names.forEach((k,i)=>{const m=M[k],pix=im=>{g.setTransform(1,0,0,-1,0,n);g.clearRect(0,0,n,n);g.drawImage(im,0,0,n,n);return g.getImageData(0,0,n,n).data};
        const o=i*n*n*4;if(k=='_'){D.fill(255,o,o+n*n*4);for(let q=o+3;q<o+n*n*4;q+=4)D[q]=0;return}
        D.set(pix(m.map.image),o);const em=m.emissiveMap&&m.emissiveMap.image!==m.map.image?pix(m.emissiveMap.image):null,full=m.emissiveMap||m.emissive&&m.emissive.getHex()&&k=='name'?255:0;
        for(let q=0;q<n*n;q++)D[o+q*4+3]=em?Math.max(em[q*4],em[q*4+1],em[q*4+2]):full});
      const t=new THREE.DataArrayTexture(D,n,n,names.length);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})},
  // el material único: el mismo sombreado en dos tonos de la gente (bleGrad), con el recorte de siempre
  make(){const T=this.arrays();this.U={tA0:{value:T[0]},tA1:{value:T[1]},tA2:{value:T[2]},uLamp:{value:1},uGlow:{value:1},uTi:{value:0}};
    const m=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:bleGrad,side:THREE.DoubleSide});cutout(m);const f=m.onBeforeCompile;
    m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,this.U);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aU;flat varying vec4 vU;varying vec2 vQ;varying vec3 vUw;')
        .replace('#include <uv_vertex>','#include <uv_vertex>\nvU=aU;vQ=uv;vUw=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform highp sampler2DArray tA0,tA1,tA2;uniform float uLamp,uGlow,uTi;flat varying vec4 vU;varying vec2 vQ;varying vec3 vUw;vec4 uTc;\n'+Urbe.GLSL)
        .replace('#include <map_fragment>',`{vec2 q=vQ,dx=dFdx(q),dy=dFdy(q);if(vU.w>3.5)q=clamp(q,.003,.997);vec3 l=vec3(q,vU.y);uTc=vU.x<.5?textureGrad(tA0,l,dx,dy):vU.x<1.5?textureGrad(tA1,l,dx,dy):textureGrad(tA2,l,dx,dy);diffuseColor.rgb*=uTc.rgb;}`)
        .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=uTc.rgb*uTc.a*vU.z*.01*uLamp;')
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(abs(mod(vU.w,4.)-3.)<.5)normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));')
        .replace('#include <opaque_fragment>','outgoingLight=urbeTinta(outgoingLight,diffuseColor.rgb,totalEmissiveRadiance,vUw,reflectedLight.directDiffuse,reflectedLight.indirectDiffuse);if(abs(mod(vU.w,4.)-2.)<.5)outgoingLight=vColor.rgb*uGlow;\n#include <opaque_fragment>')
        .replace('#include <dithering_fragment>','#include <dithering_fragment>\n{float kd=mod(vU.w,4.);if(kd>.5&&kd<2.5)gl_FragColor.a=0.;}')};
    m.customProgramCacheKey=()=>'urbe1';return this.mat=m},
  // urbeTinta.js reemplaza esto con el pincel: recibe la luz ya hecha y el color de base
  GLSL:'vec3 urbeTinta(vec3 o,vec3 b,vec3 e,vec3 w,vec3 ld,vec3 li){return o;}',
  mesh(par,b){const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',b.p,3],['uv',b.u,2]])g.setAttribute(n,a instanceof Float32Array?new THREE.BufferAttribute(a,s):new THREE.Float32BufferAttribute(a,s));{const n=b.p.length/3,N=new Int8Array(n*4),C=new Uint16Array(n*4);for(let i=0;i<n;i++)for(let j=0;j<3;j++){N[i*4+j]=Math.round(b.n[i*3+j]*127);C[i*4+j]=Math.min(65535,Math.round(b.c[i*3+j]*65535))}const IB=(A,s)=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(A,4),s,0,true);g.setAttribute('normal',IB(N,3));g.setAttribute('color',IB(C,3))}if(b.a)g.setAttribute('aU',new THREE.BufferAttribute(b.a,4));
    g.computeBoundingSphere();g.computeBoundingBox();const m=new THREE.Mesh(g,b.a?this.mat:W.mats[b.mat]);m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=!!b.a||!/^(road|walk|grass|water|pool|glow)$/.test(b.mat);m.userData.sh=m.castShadow;if(b.mat=='pool')m.renderOrder=2;if(b.det)W.det.push(m);par.add(m);return m},
  // reemplazo de flush para la ciudad: por sector, una malla grande + las pocas aparte
  flush(par){if(!this.mat)this.make();const by={};for(const k in W.buckets){const b=W.buckets[k],s=k.slice(k.lastIndexOf('|')+1),gk=(b.det?'d':'')+s;(by[gk]||(by[gk]={s,det:b.det,L:[]})).L.push(b)}
    for(const gk in by){const{s,det,L}=by[gk],G=new THREE.Group();G.matrixAutoUpdate=false;par.add(G);const box=new THREE.Box3(),J=L.filter(b=>this.S[b.mat]&&W.mats[b.mat]),n=J.reduce((a,b)=>a+b.p.length/3,0);
      if(n){const o={mat:'urbe',det,p:new Float32Array(n*3),n:new Float32Array(n*3),u:new Float32Array(n*2),c:new Float32Array(n*3),a:new Uint8Array(n*4)};let v=0;
        for(const b of J){const S=this.S[b.mat],k=b.p.length/3;o.p.set(b.p,v*3);o.n.set(b.n,v*3);o.u.set(b.u,v*2);o.c.set(b.c,v*3);for(let i=v*4,e=(v+k)*4;i<e;i+=4){o.a[i]=S[0];o.a[i+1]=S[3];o.a[i+2]=S[1];o.a[i+3]=S[2]}if(b.mat=='flat'&&typeof Int3!='undefined')Int3.tipo(b,o.a,v,k,0);v+=k}
        box.union(this.mesh(G,o).geometry.boundingBox)}
      for(const b of L)if(!J.includes(b))box.union(this.mesh(G,b).geometry.boundingBox);
      this.sec.push({G,box,det,c:box.getCenter(new THREE.Vector3()),h:box.getSize(new THREE.Vector3()).multiplyScalar(.5)})}
    W.buckets={}},
  // lo que la niebla ya tapó no se dibuja; el detalle fino se apaga antes; sombra sólo cerca de vos
  V:new THREE.Vector3(),
  cull(){if(!this.sec.length)return;const f=scene.fog?scene.fog.far+6:1e9,p=cam.position,d=cam.getWorldDirection(this.V),mx=me?.x??p.x,mz=me?.z??p.z;
    for(const s of this.sec){const c=s.c,h=s.h,z=(c.x-p.x)*d.x+(c.y-p.y)*d.y+(c.z-p.z)*d.z-Math.abs(d.x)*h.x-Math.abs(d.y)*h.y-Math.abs(d.z)*h.z;
      s.G.visible=z<(s.det?Math.min(f,78):f);const dx=Math.max(Math.abs(c.x-mx)-h.x,0),dz=Math.max(Math.abs(c.z-mz)-h.z,0),sh=dx*dx+dz*dz<46*46;
      if(s.sh!==sh){s.sh=sh;for(const m of s.G.children)m.castShadow=sh&&m.userData.sh}}},
  // reflejos (espejo de la calle y cubo del auto): sólo lo que está a 60 m
  near(x,z,r){for(const s of this.sec){const dx=Math.max(Math.abs(s.c.x-x)-s.h.x,0),dz=Math.max(Math.abs(s.c.z-z)-s.h.z,0);if(dx*dx+dz*dz>r*r)s.G.visible=false;else if(s.det)s.G.visible=false}},
};
// piezas redondas con menos caras: se ven pintadas a mano y pesan menos (faroles, bancos, copas de árbol, lamparitas)
Object.assign(G,{cyl:new THREE.CylinderGeometry(1,1,1,7),cone:new THREE.ConeGeometry(1,1,7),ico:new THREE.IcosahedronGeometry(1,0),sph:new THREE.SphereGeometry(1,8,5),dome:new THREE.SphereGeometry(1,10,5,0,6.284,0,1.571),tor:new THREE.TorusGeometry(1,.16,4,12),arc:new THREE.TorusGeometry(1,.14,4,7,Math.PI)});
{const f0=flush;flush=function(par){return par===scene&&Urbe.ok()?Urbe.flush(par):f0(par)}}
// la sombra se recalcula un cuadro sí y uno no: lo quieto no cambia y lo que se mueve apenas se atrasa
{const r=FX.render;FX.render=function(...a){Urbe.cull();if(OPT.q>0&&Urbe.sec.length){R.shadowMap.autoUpdate=false;if(!(Urbe.fr=((Urbe.fr|0)+1)%(T?3:2)))R.shadowMap.needsUpdate=true}else R.shadowMap.autoUpdate=true;if(Urbe.U)Urbe.U.uTi.value=time;return r.apply(this,a)}}
{const s=Manejo.sec;Manejo.sec=function(f){return s.call(this,()=>{if(mode=='play'&&me)Urbe.near(me.x,me.z,60);try{f()}finally{Urbe.cull()}})}}
{const l=Cielo.lamps;Cielo.lamps=function(k){l.call(this,k);if(Urbe.U){Urbe.U.uLamp.value=.06+.94*k;Urbe.U.uGlow.value=.5+.5*k}}}
