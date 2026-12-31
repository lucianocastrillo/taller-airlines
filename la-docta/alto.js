// La ciudad a escala de la gente. Los pisos medían dos metros y las puertas apenas pasaban la cabeza: un personaje alto no entraba.
// Todo lo que está por encima de un metro se estira (Alto.K): puertas, pisos, techos, faroles, carteles y árboles, afuera y adentro. Bancos, mesas, autos y gente quedan igual.
// Se aplica una sola vez, a los vértices, cuando se arma la malla: no cuesta nada mientras jugás. Lo que se agrega suelto (carteles, portales) pasa por Alto.obj.
const Alto={K:1.42,Y:1,L:null,
  f(y){return y<=this.Y?y:this.Y+(y-this.Y)*this.K},
  malla(){for(const k in W.buckets){const p=W.buckets[k].p,Y=this.Y,K=this.K;for(let i=1;i<p.length;i+=3)if(p[i]>Y)p[i]=Y+(p[i]-Y)*K}for(const l of W.lamps)if(!l.al){l.al=1;l[1]=this.f(l[1])}},
  // Un objeto suelto de piezas: cada una se corre y se estira según dónde está
  obj(o){if(!o||o.userData.al||o.isPoints||o.isLight||o.isInstancedMesh||o.isCamera)return;let sk=0;o.traverse(m=>{if(m.isSkinnedMesh||m.isInstancedMesh)sk=1});if(sk)return;o.userData.al=1;const go=(m,y0)=>{if(m.isMesh&&m.geometry){const g=m.geometry;g.boundingBox||g.computeBoundingBox();const h=(g.boundingBox.max.y-g.boundingBox.min.y)*m.scale.y,c=(g.boundingBox.max.y+g.boundingBox.min.y)/2*m.scale.y,pl=g.type=='PlaneGeometry',a=y0+m.position.y+c-h/2,b=a+h;if(b>this.Y&&!m.rotation.x&&!m.rotation.z){const A=this.f(a),B0=this.f(b);if(pl){m.position.y=(A+B0)/2-y0-c}else if(h>.001){const k=(B0-A)/h;m.scale.y*=k;m.position.y=A+h*k/2-c*k-y0}}else if(b>this.Y)m.position.y=this.f(y0+m.position.y)-y0;if(!m.matrixAutoUpdate)m.updateMatrix();return}for(const c of[...m.children])go(c,y0+m.position.y)};go(o,0)},
  // Junta lo que se suma a la escena mientras corre fn y no salió de las mallas
  junta(fn){const L=this.L=[],ad=scene.add;scene.add=function(...a){if(!Alto.en)L.push(...a);return ad.apply(this,a)};try{return fn()}finally{delete scene.add;if(scene.add!==ad)scene.add=ad;for(const o of L)try{if(o.matrixAutoUpdate!==false||o.geometry?.type=='PlaneGeometry')this.obj(o)}catch(e){}this.L=null}}};
{const f0=flush;flush=function(par){Alto.malla();const e=Alto.en;Alto.en=1;try{return f0(par)}finally{Alto.en=e}};
 const bw=buildWorld;buildWorld=function(...a){return Alto.junta(()=>bw.apply(this,a))};
 const ii=In.init;In.init=function(...a){return Alto.junta(()=>ii.apply(this,a))};
 const ib=In.build;In.build=function(r){const x=ib.call(this,r);if(this.g)for(const o of[...this.g.children])if(o.matrixAutoUpdate!==false)Alto.obj(o);return x};
 // puertas y ventanas que se abren y se rompen
 const sd=setDoor;setDoor=function(d){if(W.doorM&&!W.doorM.al){W.doorM.al=1;const g=W.doorM.geometry;g.scale(1,(Alto.f(2.65)-.15)/2.5,1);g.computeBoundingBox();g.translate(0,.15-g.boundingBox.min.y,0)}return sd(d)};
 setGlass=function(g){if(!W.glassM.al){W.glassM.al=1;W.glassM.geometry.scale(1,(Alto.f(2.35)-Alto.f(1.15))/1.2,1)}D4.compose(new THREE.Vector3(g.x,g.broke?-9:(Alto.f(2.35)+Alto.f(1.15))/2,g.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,g.hz?0:1.571,0)),new THREE.Vector3(1,1,1));W.glassM.setMatrixAt(g.i,D4);W.glassM.instanceMatrix.needsUpdate=true};
 const vi=Gol3.vidrio;Gol3.vidrio=function(x,y,z){return y<=1?vi.call(this,x,y,z):vi.call(this,x,1+(y-1)/Alto.K,z)};const pl=Gol3.plano;Gol3.plano=function(k,x,y,z,nx,nz,w,h,rot){if(h>1.2){const a=Alto.f(y-h/2),b=Alto.f(y+h/2);y=(a+b)/2;h=b-a}return pl.call(this,k,x,y,z,nx,nz,w,h,rot)}}
