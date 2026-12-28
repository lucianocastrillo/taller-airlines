// Bailar: paso turro. Los pies van a lugares marcados cada medio tiempo (A.pies) y el cuerpo los sigue, así pisan de verdad.
// Va al ritmo del tema que suena y todos los que bailan hacen la misma secuencia: patadita, taco y punta, cruce, y vuelta con la mano en la visera.
const TBPM={docta:88,vereda:94,contra:106,persecu:88,hormigon:88,colon:94,siesta:78,terraza:82,pieza:72,sodio:80,lluvia:74,kiosco:70,peaje:73,tierra:94,suquia:98,rebajada:76,baile:78,tunga:80,sabado:75,sobremesa:112,casona:116,mate:84,sierras:84,parque:122,guemes:124,persiana:116,after:128,led:71,ladrillo:94,alta:122,ruta:96,liberada:112,fondo:100,jefe:66,cobani:86,azotea:84,rin:100,monoblock:67};
const Turro=(()=>{
  // Cuadro: pie izquierdo y derecho [x, alto, z, giro], cuerpo [x, giro, inclinación, cadera], brazos [adelante, adentro, afuera, codo]
  const m=k=>({L:[-k.R[0],k.R[1],k.R[2],-k.R[3]],R:[-k.L[0],k.L[1],k.L[2],-k.L[3]],b:[-k.b[0],-k.b[1],k.b[2],-k.b[3]],l:[k.r[0],-k.r[1],-k.r[2],k.r[3]],r:[k.l[0],-k.l[1],-k.l[2],k.l[3]]});
  const q=(L,R,b,l,r)=>({L,R,b,l,r});
  // Patadita: salta en una pierna, la otra patea adelante, cruza y abre
  const p1=[q([-.1,0,-.04,-.1],[.2,.34,.5,.15],[-.07,.22,.06,.1],[-1.35,.1,-.25,-.8],[.35,0,.4,-1.2]),q([-.17,0,-.1,-.3],[-.05,0,.2,.4],[-.02,-.2,.24,-.06],[-.5,.3,-.35,-1.5],[-.7,-.3,.35,-1.5]),q([-.13,0,-.02,-.2],[.34,.02,.04,.65],[-.06,.12,.16,.13],[.25,0,-.45,-1],[-1.2,0,.35,-.9]),q([-.12,0,0,-.2],[.12,0,0,.2],[0,0,.3,0],[-.6,.4,-.3,-1.6],[-.6,-.4,.3,-1.6])];
  // Taco y punta: los pies se abren y se cierran y lo llevan de costado
  const p2=[...Array(8)].map((_,i)=>{const x=[.09,.18,.27,.3,.21,.12,.03,0][i]-.13,o=i%2,a=o?.62:-.62,g=i*1.571;return q([-.15+x,0,o?.03:-.02,o?.5:-.65],[.15+x,0,o?-.02:.03,o?-.5:.65],[x,o?.16:-.16,.2,o?.09:-.09],[-.72+Math.sin(g)*.25,.7,-.2,-1.3+Math.cos(g)*.3],[-.72-Math.sin(g)*.25,-.7,.2,-1.3-Math.cos(g)*.3])});
  // Cruce: abre, cruza, abre, cruza al revés, y remata con patada
  const ab=q([-.36,0,0,-.4],[.36,0,0,.4],[0,0,.1,0],[-.75,-.2,-1.15,-.5],[-.75,.2,1.15,-.5]),cr=q([.1,0,.15,.2],[-.1,0,-.13,-.2],[0,.28,.3,0],[-.95,1,-.05,-1.5],[-.95,-1,.05,-1.5]);
  const p3=[ab,cr,ab,m(cr),ab,q([-.06,0,-.02,-.1],[.26,.42,.52,.25],[-.08,.25,-.04,.12],[-1.6,0,-.3,-.5],[.5,0,.5,-.9]),q([-.16,0,0,-.25],[.16,0,.06,.25],[0,-.1,.34,0],[-.2,0,-.5,-.6],[-.2,0,.5,-.6]),q([-.16,0,0,-.25],[.16,0,.06,.25],[0,.18,.12,.08],[-.35,0,-.65,-.9],[-.35,0,.65,-.9])];
  // Vuelta entera en cuatro golpes y pose canchera: una mano en la visera, la otra marca abajo y el pie golpetea
  const V=[0,1,2,3].map(i=>{const o=i%2;return{...q([-.14,o?.1:0,0,-.1],[.14,o?0:.1,0,.1],[0,0,.18,o?.08:-.08],[-1.1,.5,-.7,-1.2],[-1.1,-.5,.7,-1.2]),v:(i+1)*1.5708}}),vi=i=>q([-.17,0,-.05,-.35],[.24,i%2?.1:0,.26,.45],[-.07,i%2?.12:-.05,-.06,i%2?.13:.04],[-.45-(i%2)*.3,0,-.55,-.7+(i%2)*.4],[-2.05,-.5,.35,-2]),p4=[...V,vi(0),vi(1),vi(2),vi(3)];
  const S=[...p1,...p1.map(m),...p1,...p1.map(m),...p2,...p2.map(m),...p3,...p3.map(m),...p4,...p4.map(k=>({...m(k),v:k.v?-k.v:0}))];
  const n=S.length,ez=x=>{x=Math.min(1,x/.7);return x*x*(3-2*x)},e3=new THREE.Euler();
  return{S,
    // Medios tiempos desde el principio del tema; si no suena nada, 98 por minuto
    u(t){const c=Mus.on&&!Mus.mal?Mus.ch[2]?.v>.35?Mus.ch[2]:Mus.now:null,b=c&&c.id&&!c.e.paused&&!AU.own&&!AU.radio&&TBPM[c.id];return b?c.e.currentTime*b/30:t*98/30},
    pose(A,t){const u=this.u(t),i=Math.floor(u),f=u-i,a=S[((i-1)%n+n)%n],b=S[(i%n+n)%n],e=ez(f),M=(k,j)=>a[k][j]+(b[k][j]-a[k][j])*e,va=a.v&&b.v?a.v:0,v=va+((b.v||0)-va)*e,P=A.tp||(A.tp=[0,1].map(()=>({p:new THREE.Vector3(),q:new THREE.Quaternion()}))),cv=Math.cos(v),sv=Math.sin(v),sc=A.look.scale||1;
      ['L','R'].forEach((k,j)=>{const x=M(k,0),z=M(k,2),mo=Math.hypot(a[k][0]-b[k][0],a[k][2]-b[k][2])+Math.abs(a[k][3]-b[k][3])*.12,y=M(k,1)+Math.sin(Math.PI*e)*Math.min(.13,mo*.45)*(b[k][1]>.2||a[k][1]>.2?.3:1);P[j].p.set((x*cv+z*sv)*sc,(.15+y)*sc,(-x*sv+z*cv)*sc);P[j].q.setFromEuler(e3.set(b[k][1]>.2||a[k][1]>.2?-y*1.1:y*1.6,M(k,3)+v,0,'YXZ'));e3.order='XYZ'});
      const bo=Math.abs(Math.cos(Math.PI*f));A.body.position.set(M('b',0)*sc,(-.15-.075*(1-bo))*sc,-.03*sc);A.body.rotation.set(0,v,M('b',3)*.5);A.torso.rotation.set(M('b',2)+.06*(1-bo),M('b',1),-M('b',3)*.9);A.tb=[0,1,2,3].map(j=>[M('l',j),M('r',j)]);A.th=(1-bo)*.22;A.tf=i},
    brazos(A,dt){const T=A.tb,k=Math.min(1,dt*26);for(const[n,j]of[['L',0],['R',1]]){const a=A['arm'+n].rotation,o=A['to'+n]||(A['to'+n]=[a.x,a.y,a.z,A['elb'+n].rotation.x]);for(let i=0;i<4;i++)o[i]+=(T[i][j]-o[i])*k;a.set(o[0],o[1],o[2]);A['elb'+n].rotation.set(o[3],0,0);A['wri'+n].rotation.set(-.25,0,0)}A.head.rotation.x+=A.th}}})();
{const a0=Actor.prototype.anim;Actor.prototype.anim=function(dt,mv,...r){const x=a0.call(this,dt,mv,...r),L=this.look,si=this.pose=='dance'&&!mv&&this.torso&&this.chest&&!L.dog&&!L.obj&&!this.seated&&!this.moto&&!this.rui&&!(this.atk>0)&&!(this.roll)&&this.root.scale.x>.8&&!this.pies;
    if(si){Turro.pose(this,this.t);this.tu=1;if(this===me?.a&&mode=='play'&&this.tf!==this.ts){this.ts=this.tf;Son.p(Son.piso(me.x,me.z),{v:.16,j:.1})}}else if(this.tu){this.tu=0;this.toL=this.toR=null;this.body.position.x=0}return x};
  // Mientras baila, el esqueleto no le suma el hamacado del baile de antes
  const o0=Rig.one;Rig.one=function(A,dt){if(!A.tu)return o0.call(this,A,dt);A.pose='turro';A.pies=A.tp;try{o0.call(this,A,dt)}finally{A.pose='dance';A.pies=null}};const r0=Rig.arms;Rig.arms=function(A,R,S,dt,c){r0.call(this,A,R,S,dt,c);if(A.tu)Turro.brazos(A,dt)}}
EMN.dance='Paso turro';
