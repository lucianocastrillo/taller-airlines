// El balcón de los departamentos alquilados. No es un fondo pintado: se sale de verdad a la ciudad, arriba, pegado al frente del edificio,
// y desde la baranda se ve lo que está pasando abajo: los autos, la gente, la hora y el clima que toca.
// Se camina adentro de un rectángulo chico con su propio mapa de choques. Mientras estás arriba nadie de abajo te puede pegar ni vos a ellos.
const Balcon={on:0,i:-1,g:null,sp:[],r0:null,
  // H altura del piso, w medio ancho, d fondo, piso y baranda de cada edificio
  B:[{H:25,w:4.6,d:4.6,p:'#b8b2a4',b:'#2b2e33',v:1},{H:10.2,w:2.8,d:3.7,p:'#9a6a4a',b:'#3c4a3e'},{H:7.2,w:3.4,d:4.2,p:'#a5503a',b:'#8a3028'},{H:7.9,w:3.3,d:3.9,p:'#c8b48c',b:'#1d1b20'}],
  puerta:i=>[3.1,.7,.2,3.2][i],
  lugar(i){const d=In.D.find(d=>d.k=='e'&&EDI[d.i]?.alq===i);return d&&{x:d.x,z:d.z}},
  // la puerta de vidrio, del lado de adentro
  adentro(i){const X=IX+this.puerta(i),z0=IZ-6;cube(X,.17,z0+.42,1.5,2.75,.1,'#17131c');cube(X,.3,z0+.5,1.24,2.5,.05,'#8fb0b8','glow');cube(X,.17,z0+.55,.05,2.7,.04,'#17131c');cube(X+.14,1.25,z0+.57,.05,.3,.05,'#c9a24a');In.at(this.puerta(i),-4.7,'Salir al balcón',()=>this.sale(i))},
  arma(i,o){const b=this.B[i],{w,d,H}=b,L=[],q=(g,c,x,y,z,a,e,f,...r)=>L.push([g,c,x,y,z,a,e,f,...r]),B=S.box,C=S.cyl,rn=Evento.rnd(i*71+5);
    q(B,'#8f887c',0,-.16,d/2,w*2+.3,.3,d+.3);q(B,'#6a645a',0,-.34,d/2,w*2,.1,d);for(let a=0;a<w*2;a+=.8)for(let c=0;c<d;c+=.8)q(B,rn()<.5?b.p:'#'+new THREE.Color(b.p).multiplyScalar(.86).getHexString(),-w+.4+a,.005,.4+c,.78,.03,.78);
    // pared del frente, con la puerta y una ventana
    q(B,i==2?'#c8a070':i==1?'#8d9484':i==0?'#4a4648':'#d8c49c',0,1.7,.3,w*2+.3,3.5,.84);q(B,'#17131c',-w*.35,1.3,.74,1.7,2.6,.08);q(B,'#e8b870',-w*.35-.4,1.3,.79,.74,2.4,.04);q(B,'#7a98a0',-w*.35+.4,1.3,.81,.74,2.4,.04);q(B,'#17131c',w*.5,1.6,.74,1.6,1.3,.08);q(B,'#e8b870',w*.5,1.6,.79,1.44,1.14,.04);
    // losa de arriba
    q(B,'#8f887c',0,3.4,d*.4,w*2+.3,.22,d*.8+.3);
    // baranda
    const bar=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/.17),h=Math.abs(x1-x0)>.1;q(B,b.b,(x0+x1)/2,1.08,(z0+z1)/2,h?l+.1:.09,.07,h?.09:l+.1);q(B,b.b,(x0+x1)/2,.14,(z0+z1)/2,h?l:.05,.05,h?.05:l);
      if(b.v){for(let k=0;k<=4;k++)q(B,b.b,mix(x0,x1,k/4),.55,mix(z0,z1,k/4),.06,1.1,.06)}else for(let k=0;k<=n;k++)q(C,b.b,mix(x0,x1,k/n),.6,mix(z0,z1,k/n),.014,.95,.014)};
    bar(-w,d,w,d);bar(-w,.1,-w,d);bar(w,.1,w,d);
    // cosas: dos sillas, mesita, macetas y lo que tiene cada uno
    for(const[x,r]of[[w-.9,-.5],[w-2.2,.35]]){const s=Math.sin(r),c=Math.cos(r),z=d*.42,k=i==2?'#e8e2d6':i==0?'#2b2631':'#7a4a2c';q(B,k,x,.48,z,.6,.07,.6,0,r);q(B,k,x-s*.28,.86,z-c*.28,.6,.7,.06,-.12,r);for(const a of[-.25,.25])for(const e of[-.25,.25])q(C,k,x+a*c+e*s,.24,z-a*s+e*c,.025,.48,.025)}
    q(C,'#3a3436',w-1.55,.5,d*.66,.3,.04,.3);q(C,'#3a3436',w-1.55,.25,d*.66,.03,.5,.03);q(C,'#7a4a2c',w-1.62,.58,d*.64,.06,.12,.06);q(C,'#c9ccd6',w-1.6,.7,d*.64,.008,.2,.008,0,0,.3);q(C,'#4a7a9a',w-1.4,.66,d*.7,.06,.28,.06);
    const pl=(x,z,s,c)=>{q(C,'#a5573c',x,.2*s,z,.2*s,.4*s,.2*s);for(let k=0;k<7;k++)q(S.ico||S.sph,c,x+Math.sin(k*2.1)*.17*s,(.55+k*.07)*s,z+Math.cos(k*2.1)*.17*s,.2*s,.26*s,.2*s,k,k)};pl(-w+.4,d-.45,1,'#4f7a3a');pl(-w+.45,d-1.25,.75,'#6a8a3a');if(i!=1)pl(w-.35,d-.35,.8,'#3f6a3a');
    if(i==0){q(B,'#3a3436',-.2,.3,d*.5,1.5,.4,.7);q(B,'#8a8790',-.2,.53,d*.5,1.4,.08,.6)}if(i==1){q(B,'#d8d4ca',-w+.5,.42,1.02,.7,.8,.5);q(C,'#17131c',-w+.5,.45,1.29,.22,.03,.22,1.571)}
    if(i==2){q(C,'#e8e2d6',-w+.3,2.35,d/2,.008,d,.008,1.571);for(let k=0;k<4;k++)q(B,['#3b8fc4','#e8e2d6','#c8322f','#8a8790'][k],-w+.3,2.02,.9+k*.85,.02,.66-(k%2)*.16,.6,(k%3-1)*.03)}
    if(i==3){q(B,'#8a8790',-w+.5,.55,1.05,.9,.5,.55);for(const a of[-.35,.35])q(C,'#17131c',-w+.5+a,.16,1.05,.03,.32,.03);q(B,'#17131c',-w+.5,.82,1.05,.86,.04,.5)}
    const g=new THREE.Group(),m=new THREE.Mesh(merge(L),this.mt||(this.mt=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad,emissive:'#241f22'})));m.castShadow=m.receiveShadow=true;g.add(m);
    // lucecitas colgadas
    const P0=[];for(let k=0;k<=14;k++){const u=k/14;P0.push([S.sph,k%3?'#ffd98a':'#ffb060',mix(-w+.1,w-.1,u),2.9-Math.sin(u*3.14*2%3.14)*.28,d-.15,.045,.055,.045])}const l=new THREE.Mesh(merge(P0),new THREE.MeshBasicMaterial({vertexColors:true}));g.add(l);
    g.position.set(o.x,H,o.z);return g},
  sale(i){const o=this.lugar(i);if(!o)return;const b=this.B[i];this.r0=In.r;In.exit(1);this.i=i;this.on=1;this.o=o;scene.add(this.g=this.arma(i,o));
    const S1=[],X=o.x,Z=o.z,w=b.w,d=b.d,so=(x0,z0,x1,z1)=>S1.push({x0:X+x0,z0:Z+z0,x1:X+x1,z1:Z+z1});so(-w-4,-5,w+4,1.35);so(-w-4,d-.02,w+4,d+5);so(-w-5,-5,-w+.02,d+5);so(w-.02,-5,w+5,d+5);this.M=hashSolids(S1,Math.floor(X)-14,Math.floor(Z)-14,28,28);useMap(this.M);
    W.safe.push(this.sf=[X-w-3,Z-4,X+w+3,Z+d+3]);me.ret={x:X,z:Z+1.6};me.x=X-w*.35;me.z=Z+2.5;me.y=Salta.y=Vivo.y=b.H;Vivo.vy=Vivo.aire=Salta.vy=Salta.air=0;Peso.V.x=Peso.V.z=Peso.V.k=0;this.velo();me.a.face=0;OPT.yaw=Math.PI;if('pt'in Primera)Primera.pt=-.08;me.inv=2;cinit=0;me.zone='';
    this.sp=[{x:X-w*.35,z:Z+1.2,t:'Entrar al departamento',f:()=>this.entra()},...[[w-.9,-.5],[w-2.2,.35]].map(([x,r])=>({x:X+x,z:Z+d*.42,t:'Sentarse a mirar la ciudad',f:()=>{sit({x:X+x,z:Z+d*.42,f:r,h:.5,y:.5});OPT.yaw=r+Math.PI}}))];AU.fx('click');this.cae=0;
    if(!P.blc){P.blc=1;log('Tu balcón. Abajo la ciudad sigue como si nada.','q')}ui.dirty=1},
  // se va: a la pieza de nuevo, o porque algo te llevó a otro lado
  fuera(){if(!this.on)return;this.on=0;if(this.g){scene.remove(this.g);this.g.traverse(o=>o.geometry?.dispose());this.g=null}const k=W.safe.indexOf(this.sf);if(k>=0)W.safe.splice(k,1);if(!In.r&&!T)useMap(W.city);Salta.y=Vivo.y=me.y=0;Vivo.vy=Vivo.aire=Salta.vy=Salta.air=0;this.sp=[]},
  // un parpadeo en negro, para que el cambio de lugar no sea un salto
  velo(){const v=this.ve||(this.ve=document.body.appendChild(Object.assign(document.createElement('div'),{style:'position:fixed;inset:0;background:#07060a;pointer-events:none;z-index:4;opacity:0'})));v.style.transition='none';v.style.opacity=1;v.offsetWidth;v.style.transition='opacity .5s ease-in .08s';v.style.opacity=0},
  entra(){const i=this.i,r=this.r0;standUp();this.fuera();this.velo();OPT.yaw=0;const x=()=>{if(In.r?.k=='m'){me.x=IX+this.puerta(i);me.z=IZ-4;me.a.face=0;cinit=0}};if(r?.o==Hogar.id()){if(Alq.vale(i)){Alq.sube(i);return x()}log('Se te venció la semana. Te quedaste en la puerta.','w')}else if(r){In.go(r);return x()}const q=free(this.o.x,this.o.z+1.6);me.x=q.x;me.z=q.z;cinit=0},
  lejos(){const b=this.B[this.i],o=this.o;return mode!='play'||In.r||T||me.drive||me.ride||Math.abs(me.x-o.x)>b.w+1.5||me.z<o.z-1.5||me.z>o.z+b.d+1.5},
  // En tercera persona la cámara va atrás del hombro, sin meterse en la pared
  cam(){const b=this.B[this.i],o=this.o,f=OPT.yaw+Math.PI,s=Math.sin(f),c=Math.cos(f),y=b.H+(me.a.seated?1.9:2.35);let d=2.5;const X=me.x-c*.55,Z=me.z+s*.55;d=Math.min(d,c>.05?(Z-o.z-.86)/c:9,c<-.05?(o.z+b.d+1.2-Z)/-c:9);d=Math.max(.35,d);cam.position.set(X-s*d,y+.25,Z-c*d);cam.up.set(0,1,0);cam.lookAt(X+s*6,y-.9,Z+c*6);cam.fov=64;cam.updateProjectionMatrix();cam.updateMatrixWorld();me.a.root.visible=d>.8},
};
{const d0=Alq.depto;Alq.depto=function(i){d0.call(this,i);Balcon.adentro(i)};
 const p0=In.prompt;In.prompt=function(){if(!Balcon.on)return p0.call(this);let b=null,bd=1.15;for(const s of Balcon.sp){const d=Math.hypot(s.x-me.x,s.z-me.z);if(d<bd){bd=d;b=s}}return b?{k:'in',o:b,t:b.t}:null};
 const h0=In.hs;In.hs=function(){return Balcon.on?'b:'+Balcon.i+':'+(Balcon.r0?.o||''):h0.call(this)};
 // el piso está arriba
 const q0=Salta.piso;Salta.piso=function(x,z,y){if(!Balcon.on)return q0.call(this,x,z,y);this.so=null;return Balcon.B[Balcon.i].H};
 const r0=FX.render;FX.render=function(...a){const B=Balcon;if(B.on&&mode=='play'){if(B.lejos())B.fuera();else{const H=B.B[B.i].H;if(Math.abs(me.y-H)>3)me.y=Salta.y=Vivo.y=H;me.a.root.position.y=Math.max(H,Vivo.aire?Vivo.y:H);if(Primera.on)cam.position.y+=me.a.root.position.y-H;if(!Primera.on&&!me.cine)B.cam();W.cut.value.w=-1e3;for(const v of Net.list())if(v.a)v.a.root.position.y=H}}return r0.apply(this,a)};
 // las escenas de la historia esperan a que bajes
 const c0=Noir.calma;Noir.calma=function(){return !Balcon.on&&!Vivo.E&&c0.call(this)};
 // los autos y la gente de abajo no te tocan
 const t0=Hogar.tick;Hogar.tick=function(dt){if(Balcon.on)me.inv=Math.max(me.inv,.5);return t0.call(this,dt)}}
