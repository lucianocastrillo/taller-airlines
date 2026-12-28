// Personajes: cuerpos caricaturescos hechos con formas simples, unidos por miembro.
// Estilo realista (lo normal) o de dibujito, en Opciones: sin contorno de tinta, luz que cae de a poco, cuerpos con otras proporciones.
// Se lee al arrancar porque cambia la forma de los cuerpos; al cambiarlo se recarga la página.
const REAL=(()=>{try{return JSON.parse(localStorage['docta.opt']||'{}').real!==0}catch(e){return true}})();
// Rampa de luz: con la realista, la sombra entra suave, como en una piel o una tela de verdad
const lightRamp=(lo,hi)=>{const d=new Uint8Array(64*4);for(let i=0;i<64;i++){const x=i/63*2-1,k=Math.max(0,Math.min(1,(x+.22)/1.22)),e=Math.pow(k,1.15);for(let q=0;q<3;q++)d[i*4+q]=lo[q]+(hi[q]-lo[q])*e;d[i*4+3]=255}const t=new THREE.DataTexture(d,64,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
const toonGrad=REAL?lightRamp([10,9,14],[255,255,255]):(()=>{const t=new THREE.DataTexture(new Uint8Array([90,90,90,255,170,170,170,255,255,255,255,255]),3,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const outMat=new THREE.MeshBasicMaterial({color:0x140d16,side:THREE.BackSide,visible:!REAL});
// El contorno se manda un poco para atrás en profundidad: marca el borde de afuera y no asoma como rayas donde se cruzan las piezas
const inkBack=(s,k)=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=projectionMatrix*vec4(mvPosition.xyz-normalize(-mvPosition.xyz)*'+k+',1.);gl_Position.z=q.z/q.w*gl_Position.w;}')};
outMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*.034;');inkBack(s,'.12')};
// Estilo graffiti de los personajes: contorno de tinta grueso e irregular, sombra dura de dos tonos y un grano apenas visible.
const inkGrad=REAL?lightRamp([14,9,12],[255,251,244]):(()=>{const t=new THREE.DataTexture(new Uint8Array([72,52,118,255,255,250,240,255]),2,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const inkMat=new THREE.MeshBasicMaterial({color:0x140d16,side:THREE.BackSide,visible:!REAL});
// thin (0 a 1, por pieza en merge) afina el contorno: las viseras y alas sobre los anteojos no tapan los vidrios con tinta,
// y los vidrios no tienen: el de abajo salía por la cara como una raya negra
inkMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float thin;').replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*(1.-thin)*(.058+.012*sin(dot(position,vec3(23.,17.,29.)))+.006*sin(dot(position,vec3(-61.,43.,7.))));');inkBack(s,'.34')};
const spray=m=>{m.onBeforeCompile=s=>{const v='#include <common>\nvarying vec3 vSp;';s.vertexShader=s.vertexShader.replace('#include <common>',v).replace('#include <begin_vertex>','#include <begin_vertex>\nvSp=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',v);
  // Tela y piel: trama fina, pliegues suaves, borde que agarra la luz del cielo y sombra entre las partes de abajo
  if(REAL)s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 q=vSp*vec3(9.,5.5,9.);float e=.35,a=n3(q),fd=clamp(1.-length(fwidth(vSp))*9.,0.,1.);normal=normalize(normal+(vec3(n3(q+vec3(e,0.,0.)),n3(q+vec3(0.,e,0.)),n3(q+vec3(0.,0.,e)))-a)*.34*fd);}`)
   .replace('#include <opaque_fragment>',`{vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(dot(vd,normal),0.,1.),3.2),fd=clamp(1.-length(fwidth(vSp))*22.,0.,1.);float tr=(fract((vSp.x+vSp.y)*46.)-.5)*(fract((vSp.y-vSp.x)*46.)-.5);outgoingLight*=1.+tr*.22*fd-.05*n3(vSp*23.);{float l=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(vec3(l),outgoingLight,.86)*.9;}outgoingLight+=diffuseColor.rgb*fr*.3*(.35+.65*clamp(normal.y,0.,1.));}
#include <opaque_fragment>`);
  else s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat sp=fract(sin(dot(floor(vSp*48.),vec3(12.9898,78.233,37.719)))*43758.5453);gl_FragColor.rgb*=1.-.05*step(.8,sp);')};m.customProgramCacheKey=()=>'spray';return m};
// HIP: altura de la cadera. hp lleva un punto de la cara de los dibujos viejos (cosas colgadas, destellos) a la cabeza de ahora
const HK=.42,HIP=1.34,CAB=[1.057,.049],hp=(x,y,z)=>[x*.5,CAB[0]+(y-1.27)*.6,CAB[1]+z*.6];
const S={sph:new THREE.SphereGeometry(1,14,10),cyl:new THREE.CylinderGeometry(1,1,1,12),box:new THREE.BoxGeometry(1,1,1),dome:new THREE.SphereGeometry(1,14,7,0,6.284,0,1.6),tor:new THREE.TorusGeometry(1,.2,7,16),cap:new THREE.CapsuleGeometry(1,1,4,12)};
const taper=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,12);
function merge(parts,np){const L=[],m=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion(),v=new THREE.Vector3(),v2=new THREE.Vector3(),n3=new THREE.Matrix3(),c=new THREE.Color();let N=0;
  for(const p of parts){const g0=p[0],g=g0.index?g0.userData.ni||(g0.userData.ni=g0.toNonIndexed()):g0,k=g.attributes.position.count;L.push(g);N+=k}
  const P=new Float32Array(N*3),M=new Float32Array(N*3),C=new Float32Array(N*3),I=new Float32Array(N),J=np!=null?new Uint8Array(N):0;let o=0;
  parts.forEach((r,j)=>{const g=L[j],p=g.attributes.position,n=g.attributes.normal,k=p.count,[,col,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,b=1,t=0]=r;c.set(col);
    if(!x&&!y&&!z&&!rx&&!ry&&!rz&&sx==1&&sy==1&&sz==1&&b==1){P.set(p.array.subarray?p.array:Float32Array.from(p.array),o*3);M.set(n.array,o*3)}
    else{m.compose(v2.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),v.set(sx,sy,sz));if(b!=1)m.premultiply(new THREE.Matrix4().makeScale(b,1,b));n3.getNormalMatrix(m);const E=m.elements,K=n3.elements,pa=p.array,na=n.array;for(let i=0;i<k;i++){const a=i*3,w=(o+i)*3,X=pa[a],Y=pa[a+1],Z=pa[a+2],A=na[a],B1=na[a+1],D1=na[a+2];P[w]=E[0]*X+E[4]*Y+E[8]*Z+E[12];P[w+1]=E[1]*X+E[5]*Y+E[9]*Z+E[13];P[w+2]=E[2]*X+E[6]*Y+E[10]*Z+E[14];const U=K[0]*A+K[3]*B1+K[6]*D1,V1=K[1]*A+K[4]*B1+K[7]*D1,W1=K[2]*A+K[5]*B1+K[8]*D1,l=Math.hypot(U,V1,W1)||1;M[w]=U/l;M[w+1]=V1/l;M[w+2]=W1/l}}
    for(let i=0;i<k;i++){const w=(o+i)*3;C[w]=c.r;C[w+1]=c.g;C[w+2]=c.b}if(t)I.fill(t,o,o+k);if(J)J.fill(j,o,o+k);o+=k});
  const g=new THREE.BufferGeometry(),at=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(a,s));at('position',P,3);at('normal',M,3);at('color',C,3);at('thin',I,1);if(J){g.userData.pi=J;g.userData.np=np}return g}
const dark=(c,k=.72)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();

// Versión más redonda de las formas simples, para lo que se mira de cerca
const SH={sph:new THREE.SphereGeometry(1,22,16),cyl:new THREE.CylinderGeometry(1,1,1,20),box:S.box,dome:new THREE.SphereGeometry(1,22,10,0,6.284,0,1.6),tor:new THREE.TorusGeometry(1,.2,10,24),cap:new THREE.CapsuleGeometry(1,1,6,16)};
// El frente del personaje mira a +z. Las piezas de las personas se arman en persona.js
const humanGeo=(L,q=0)=>Mod.cuerpo(L,q),faceGeo=(L,e)=>Mod.cara(L,e);
function dogGeo(q){const[b,k,cl]=q||['#4a3426','#1d1618','#c8322f'],g={};const leg=()=>merge([[taper(.09,.06,.5),b,0,-.24],[S.sph,k,0,-.5,.05,.09,.06,.13]]);g.legL=g.legR=g.armL=g.armR=leg();
  g.torso=merge([[S.sph,b,0,.1,-.1,.27,.28,.62],[S.sph,k,0,.22,-.1,.25,.2,.55],[S.sph,b,0,.16,.3,.27,.3,.28],[S.cyl,b,0,.38,.5,.15,.4,.17,.7],[S.sph,b,0,.58,.68,.22,.21,.24],[S.sph,k,0,.52,.93,.12,.11,.19],[S.cone||taper(0,.08,.22),k,-.13,.82,.62],[taper(0,.08,.22),k,.13,.82,.62],[S.sph,'#ffb52e',-.1,.63,.86,.04,.04,.03],[S.sph,'#ffb52e',.1,.63,.86,.04,.04,.03],[S.cap,b,0,.32,-.82,.05,.2,.05,-.8],[S.box,cl,0,.38,.42,.38,.1,.36,.7],[S.box,'#f4efe4',0,.44,.98,.12,.05,.05]]);return g}
const motoGeo=()=>merge([[S.tor,'#17131c',0,.34,.75,.3,.3,.42,0,1.571],[S.tor,'#17131c',0,.34,-.7,.3,.3,.42,0,1.571],[S.box,'#2f6fc4',0,.62,.05,.36,.34,.9],[S.box,'#17131c',0,.82,-.35,.38,.14,.75],[S.box,'#e8e2d6',0,.75,.62,.42,.42,.2,-.3],[S.cyl,'#c9ccd6',0,1.02,.5,.04,.9,.04,0,0,1.571],[S.sph,'#ffe6ad',0,.78,.78,.12,.12,.08],[S.cyl,'#8a8790',.24,.36,-.35,.08,.8,.08,1.571],[S.box,'#2f6fff',-.14,1.05,-.72,.14,.12,.12],[S.box,'#ff3a3a',.14,1.05,-.72,.14,.12,.12]]);

const WGEO={};function weaponGeo(k){if(WGEO[k])return WGEO[k];const m={...Rar.W,
  bate:()=>[[taper(.1,.05,1.15),'#c98f52',0,.5],[S.sph,'#c98f52',0,1.08,0,.1,.06,.1],[S.cyl,'#17131c',0,.02,0,.06,.24,.06]],
  cadena:()=>Array.from({length:8},(_,i)=>[S.tor,'#c9ccd6',Math.sin(i*.5)*.1,.1+i*.14,0,.075,.095,.09,0,i%2*1.571]),
  tabla:()=>[[S.box,'#c8322f',0,.45,0,.3,1.05,.05],[S.cyl,'#c8322f',0,.97,0,.15,.05,.15,1.571],[S.cyl,'#c8322f',0,-.07,0,.15,.05,.15,1.571],[S.box,'#17131c',0,.45,-.03,.28,1,.02],...[.12,.78].flatMap(y=>[-1,1].map(s=>[S.sph,'#ffd23f',s*.13,y,.09,.06,.06,.06]))],
  llave:()=>[[S.cyl,'#c9ccd6',0,.5,0,.045,1.1,.045],[S.cyl,'#c9ccd6',0,.7,0,.045,.72,.045,0,0,1.571],[S.cyl,'#8a8790',0,1.06,0,.08,.14,.08],[S.cyl,'#8a8790',.36,.7,0,.08,.13,.08,0,0,1.571],[S.cyl,'#8a8790',-.36,.7,0,.08,.13,.08,0,0,1.571]],
  aerosol:()=>[[S.cyl,'#25d0b5',0,.12,0,.12,.38,.12],[S.dome,'#e8e2d6',0,.3,0,.11,.1,.11],[S.cyl,'#ff5a8a',0,.42,0,.05,.08,.05],[S.cyl,'#ff7a3c',0,.12,0,.125,.12,.125]],
  micro:()=>[[taper(.07,.045,.45),'#2b2631',0,.12],[S.sph,'#c9ccd6',0,.42,0,.13,.14,.13],[S.tor,'#ffc93c',0,.33,0,.09,.09,.1,1.571]],
  palo:()=>[[S.cyl,'#17131c',0,.4,0,.055,1,.055],[S.cyl,'#17131c',.12,.08,0,.045,.26,.045,0,0,1.571]],
  linterna:()=>[[S.cyl,'#2b2631',0,.2,0,.06,.5,.06],[taper(.12,.07,.16),'#2b2631',0,.5],[S.sph,'#fff0b8',0,.57,0,.11,.05,.11]],
  acta:()=>[[S.box,'#8a5a36',0,.1,.06,.42,.52,.04],[S.box,'#fff3d8',0,.09,.09,.36,.44,.02],[S.box,'#c9ccd6',0,.34,.1,.16,.06,.04]],
  fusil:()=>[[S.box,'#2f2f2a',0,.25,0,.09,1.1,.13],[S.cyl,'#17131c',0,.95,.02,.03,.5,.03],[S.box,'#17131c',0,.25,.14,.07,.12,.24],[S.box,'#4c5038',0,-.24,-.03,.09,.3,.2]],
  escudo:()=>[[S.box,'#26323e',0,-.2,.3,.82,1.4,.06],[S.box,'#7fb6c9',0,.22,.34,.6,.3,.03],[S.box,'#f2ead8',0,-.3,.34,.7,.12,.03]]
}[k];return WGEO[k]=merge(m())}

function mobLook(k){const U={uni:1};return{
  inspector:{...U,hood:'#e8dfca',vest:'#ff8a2a',pants:'#4a4a5c',hat:'flat',cap:'#ff8a2a',must:1,w:'acta',scale:.98},
  guardia:{...U,hood:'#6f7686',vest:'#2b2f3c',pants:'#2b2f3c',hat:'peak',cap:'#2b2f3c',w:'linterna',wide:1.22},
  urbano:{...U,hood:'#23356b',pants:'#1a2548',hat:'peak',cap:'#23356b',shades:1,w:'palo',wide:1.06},
  moto:{...U,hood:'#23356b',vest:'#c8f542',pants:'#1a2548',hat:'helmet',cap:'#e8e2d6',glove:'#17131c',w:'palo',moto:1},
  infante:{...U,hood:'#1f1f29',vest:'#34343f',stripe:'#34343f',pants:'#1f1f29',hat:'helmet',cap:'#1f1f29',glove:'#17131c',w:'palo',shield:1,wide:1.2,scale:1.06},
  militar:{...U,hood:'#5d6b3c',vest:'#434d2c',stripe:'#6d7a48',pants:'#4f5b34',hat:'army',cap:'#55623a',glove:'#2f3322',mask:'#39402a',w:'fusil'},
  comisario:{...U,hood:'#1a1a26',vest:'#7a1f28',stripe:'#ffc93c',pants:'#1a1a26',hat:'peak',cap:'#7a1f28',must:1,shades:1,w:'palo',scale:1.65,wide:1.25},
  intendente:{...U,hood:'#bfe8e2',vest:'#5b8f9c',stripe:'#e6fffb',pants:'#8fc4c4',skin:'#d6fff6',hat:'top',cap:'#3f6b78',must:1,hairc:'#eafffb',w:'micro',scale:1.7,ghost:1},
  consola:{obj:1},
  entrenador:{...U,hood:'#6a4a2a',vest:'#c8322f',stripe:'#ffc93c',pants:'#2b2f3c',hat:'peak',cap:'#6a4a2a',beard:1,shades:1,w:'cadena',scale:1.6,wide:1.2},
  muro:{...U,hood:'#1f1f29',vest:'#4a4a58',stripe:'#ff9a3c',pants:'#1f1f29',hat:'helmet',cap:'#34343f',glove:'#17131c',w:'palo',shield:1,scale:1.9,wide:1.45},
  patron:{...U,hood:'#f2ead8',vest:'#5a2a6a',stripe:'#ffc93c',pants:'#f2ead8',hat:'top',cap:'#f2ead8',shades:1,must:1,w:'bate',scale:1.85,wide:1.2},
  coronel:{...U,hood:'#4a5430',vest:'#2c331c',stripe:'#ffc93c',pants:'#3a4326',hat:'peak',cap:'#4a5430',beard:1,must:1,hairc:'#8a8790',w:'fusil',scale:1.8,wide:1.3},
  enfermera:{...U,hood:'#e8ecf0',vest:'#e8ecf0',stripe:'#c8322f',pants:'#e8ecf0',hat:'flat',cap:'#e8ecf0',mask:'#bfe8e2',hair:'bun',w:'acta',ghost:1},
  camillero:{...U,hood:'#7aa08a',vest:'#5a8070',pants:'#7aa08a',hat:'none',mask:'#bfe8e2',w:'palo',wide:1.25,scale:1.08},
  paciente:{...U,hood:'#bfd0e8',pants:'#bfd0e8',hat:'none',hair:'bald',skin:'#e0d0b8',w:'palo',scale:.95},
  jefa:{...U,hood:'#e8ecf0',vest:'#2f6fc4',stripe:'#e8ecf0',pants:'#e8ecf0',hat:'flat',cap:'#e8ecf0',mask:'#bfe8e2',hair:'bun',hairc:'#8a8790',w:'acta',scale:1.85,wide:1.2,ghost:1},
  conscripto:{...U,hood:'#6d7a48',vest:'#5d6b3c',pants:'#4f5b34',hat:'army',cap:'#6d7a48',glove:'#2f3322',w:'palo',scale:.95},
  tambor:{...U,hood:'#4a5430',vest:'#c8322f',stripe:'#ffc93c',pants:'#3a4326',hat:'helmet',cap:'#4a5430',w:'bate',wide:1.25,scale:1.08},
  bengalero:{...U,hood:'#5d6b3c',vest:'#e2742a',stripe:'#ffc93c',pants:'#4f5b34',hat:'army',cap:'#55623a',mask:'#39402a',w:'fusil'},
  maletero:{...U,hood:'#c8562c',vest:'#e8e2d6',stripe:'#ffd23f',pants:'#3a3742',hat:'flat',cap:'#c8562c',bag:'#8a5a36',w:'tabla'},
  contrabandista:{skin:'#c98a62',hood:'#2b2631',pants:'#5a4a42',hat:'bucket',cap:'#3a3742',shades:1,beard:1,chain:'#ffc93c',bag:'#2f6fc4',w:'aerosol'},
  aduanero:{...U,hood:'#5a78a8',vest:'#2f4468',stripe:'#e8e2d6',pants:'#2f3a50',hat:'peak',cap:'#2f4468',must:1,w:'acta'},
  operario:{skin:'#b87a52',hood:'#2f5a9c',pants:'#2f5a9c',hat:'flat',cap:'#ffc93c',print:'#ff9a3c',beard:1,w:'llave',chain:0,wide:1.18},
  sereno:{...U,hood:'#4a4030',vest:'#3a3226',stripe:'#e8b92f',pants:'#2b2620',hat:'beanie',cap:'#3a3226',must:1,hairc:'#c9ccd6',w:'linterna'},
  gaucho:{skin:'#a5673f',hood:'#8a3a2a',pants:'#e8dcc8',hat:'bucket',cap:'#2b2320',must:1,beard:1,hairc:'#1c1614',shoe:'#3a2418',chain:0,w:'cadena'},
  duende:{skin:'#c8a070',hood:'#3f7a3a',pants:'#8a4a2a',hat:'beanie',cap:'#c8322f',beard:1,hairc:'#f4efe4',shoe:'#5a3a24',chain:0,scale:.62,w:'bate'},
  marciano:{skin:'#8ad890',hood:'#c8ccd8',pants:'#8a94a8',shoe:'#5a6478',hat:'none',hair:'bald',shades:1,chain:0,print:'#7affc8',scale:.9,wide:.9,w:'micro'},
  comandante:{skin:'#6ac87a',hood:'#3a2a5a',pants:'#c8ccd8',shoe:'#7affc8',hat:'none',hair:'bald',shades:1,chain:'#7affc8',pend:'medallon',print:'#7affc8',beard:0,scale:1.9,w:'micro'},
  maniqui:{skin:'#efe4d4',hood:'#c8322f',pants:'#2b2631',shoe:'#efe4d4',cap:'#efe4d4',hat:'none',hair:'bald',chain:0,wide:.88,w:'palo',mask:'#efe4d4'},
  comprador:{skin:'#e8b890',hood:'#ff7ab0',pants:'#8a8790',hat:'none',hair:'long',hairc:'#5a3a24',shades:1,bag:'#ffd23f',chain:0,top:'remera',w:'tabla'},
  privada:{...U,hood:'#2b3448',vest:'#1a1f2c',stripe:'#8fb8ff',pants:'#1f2430',hat:'peak',cap:'#1a1f2c',shades:1,w:'linterna'},
  gerenta:{skin:'#f0c4a0',hood:'#2b2631',pants:'#8fb8ff',print:'#8fb8ff',hat:'none',hair:'bun',hairc:'#c8322f',shades:1,chain:'#ffc93c',pend:'medallon',beard:0,scale:1.8,wide:1.05,w:'micro'},
  sargento:{...U,hood:'#4a5430',vest:'#2c331c',stripe:'#e2742a',pants:'#3a4326',hat:'army',cap:'#4a5430',must:1,hairc:'#3a3742',w:'bate',scale:1.8,wide:1.35}
}[k]}
const rivalLook=s=>({skin:['#8a5a3c','#c98a62','#e8b890'][s%3],hood:['#2a2a32','#5a2a6a','#1f4a44','#6a1f2a'][s%4],pants:['#8a8790','#c9b48a','#2a2a32'][s%3],mask:s%2?'#c8322f':0,hat:['back','beanie','bucket','side'][s%4],cap:['#c8322f','#17131c'][s%2],chain:'#c9ccd6',w:['bate','cadena','llave','tabla'][s%4],hair:'short'});

const bandLook=(k,s)=>{const sk=['#e8b890','#c98a62','#a5673f','#8a5a3c'][s%4],p=(a,i=1)=>a[(s/i|0)%a.length],B0={skin:sk,hair:'short',w:p(['bate','cadena','llave','tabla'],2)};return{
  rival:rivalLook(s),...(/^b(bel|tal|ins)$/.test(k)?{[k]:barraLook(MOBS[k].hin,s)}:{}),
  cordobes:{...B0,hood:p(['#17131c','#7a1f28','#2b1a1a']),pants:p(['#2f6fc4','#8a8790','#2a2a32'],3),hat:p(['back','side','flat']),cap:p(['#c8322f','#17131c']),chain:'#ffc93c',print:'#ffd23f',grill:'#ffc93c',shades:s%2},
  sanjuanino:{...B0,top:s%3==1?'pelado':'buzo',hood:p(['#6a2a4a','#e8e2d6','#3f7a55']),pants:p(['#7a5236','#c9b48a'],3),hat:'bucket',cap:p(['#c9b48a','#7a5236']),beard:s%2,chain:0,shoe:'#7a5236'},
  jujeno:{...B0,hood:p(['#d8392f','#e8772a','#3f9a55','#c44a8c']),print:'#ffd23f',pants:p(['#2a2a32','#2f6fc4'],3),hat:'beanie',cap:p(['#e8b92f','#d8392f','#25a08e'],2),chain:'#c9ccd6',bag:s%2?'#e8772a':0},
  sureno:{...B0,hood:p(['#3a5a78','#5d6a60','#8a4a2a']),pants:p(['#3a3742','#5d5a50'],3),hat:'beanie',cap:p(['#e8e2d6','#3a3742'],2),mask:p(['#c8322f','#e8e2d6'],2),chain:0,shoe:'#5a3a24',wide:1.12},
  esquina:{...B0,top:s%3==2?'pelado':'buzo',hood:p(['#e8e2d6','#25a08e','#2f6fc4','#c8322f']),pants:p(['#2a2a32','#e8e2d6','#2f6fc4'],3),hat:p(['flat','side']),cap:p(['#e8e2d6','#c8322f','#17131c'],2),chain:'#c9ccd6',shoe:p(['#c8f542','#ff7ab0','#ffd23f']),bag:'#17131c'},
  punk:{...B0,top:p(['cuero','pelado','cuero','musculosa','pelado']),hood:p(['#17131c','#2b2024','#3a1a20']),ip:p(['#c8322f','#efe8da','#17131c','#c8f542'],2),legs:p(['roto','chupin','roto'],2),pants:p(['#2f3a4a','#7a1f2c','#17131c','#3f5a3a'],3),lp:s%3==1?'cuadros':'liso',lc:'#17131c',feet:'borce',shoe:p(['#17131c','#5a1f2c']),hat:'none',hair:p(['puas','mohawk','cubana','rapado']),hairc:p(['#17131c','#c8322f','#25d0b5','#8f6aff'],2),hc2:p(['#c8f542','#ff5aa0','#ffd23f'],3),hm:'puntas',px:p(['septum,ceja','labio,tachitas','expansor']),ojo:'d',mk:s%3?'':'cicatriz',tbi:p(['telarana','alambre','calavera','']),tbd:p(['','calavera','tribal'],2),mun:1,col:s%2,cad:1,chain:0,pend:'no',w:p(['cadena','bate','guitarra','llave'])},
  metalero:{...B0,top:p(['remera','pelado','cuero','remera']),hood:'#17131c',pr:'calavera',print:p(['#efe8da','#c8322f','#c8f542'],2),ip:'#17131c',legs:p(['chupin','roto'],2),pants:p(['#17131c','#2b2631']),feet:'borce',shoe:'#2a2022',hat:'none',hair:p(['metalero','long','metalero','bald']),hairc:p(['#17131c','#4a2c1c','#c8974a','#7a2a1a'],3),bb:p(['larga','chivo','','sombra'],2),mk:s%4==1?'metal':'',tbi:p(['calavera','serpiente','llamas']),tbd:p(['tribal','alambre','mandala'],2),mun:1,cad:s%2,chain:0,pend:'no',cu:p(['g','m','p']),w:p(['guitarra','cadena','llave','guitarra'])},
  rolinga:{...B0,top:p(['remera','camisa','musculosa']),hood:p(['#efe8da','#c8322f','#17131c']),tp:p(['rayas','cuadros','liso']),tc:p(['#c8322f','#17131c']),ip:'#efe8da',legs:p(['chupin','roto']),pants:p(['#3f5a7a','#17131c','#2f3a4a'],2),feet:p(['alpargatas','skate']),shoe:p(['#efe8da','#17131c']),hat:'none',hair:'rolinga',hairc:p(['#241a1c','#5a3a24','#17131c']),ban:s%2?'#c8322f':0,tbd:p(['mama','','golondrina','']),shades:s%3==0?1:0,chain:0,pend:'no',cu:p(['f','f','m']),w:p(['tabla','bate','cadena'])},
  trapero:{...B0,top:p(['campera','pelado','buzo','musculosa']),hood:p(['#17131c','#8f6aff','#c8f542','#efe8da']),tp:p(['llamas','batik','camu','liso']),tc:p(['#ff7a3c','#7fd8ff','#2f3a24'],1),legs:p(['jog','ancho','cargo']),pants:p(['#17131c','#efe8da','#5a5a62'],2),feet:'gordas',shoe:p(['#ff7a3c','#c8f542','#ff5aa0','#efe8da']),hat:p(['panuelo','capucha','none','back']),cap:p(['#17131c','#c8322f'],2),hair:p(['trenzas','rasta','dosrod','degrade']),hairc:p(['#ff5aa0','#17131c','#7fd8ff']),grill:'#ffc93c',mk:s%3?'':'lagrima',tbi:p(['docta','rosas','mandala']),tbd:p(['mama','golondrina','docta'],2),tcu:p(['rosas','','golondrina'],2),rin:s%2?'#17131c':0,shades:s%4==0?1:0,chain:'#ffc93c',pend:p(['gruesa','medallon']),w:p(['micro','bate','aerosol'])},
  fisura:{...B0,top:s%2?'pelado':'buzo',skin:p(['#a8b88a','#b8a890']),hood:p(['#6b6058','#5a5048']),pants:'#4a4440',hat:'none',hair:p(['long','mohawk']),beard:1,chain:0,shoe:'#5a4a42',scale:1.25,wide:.95},
  fisuron:{...B0,top:'pelado',skin:'#a8b88a',hood:'#5a5048',pants:'#4a4440',hat:'none',hair:'long',beard:1,chain:0,scale:2.05,wide:1.35,w:'llave'},
  mellizo:{...B0,top:'pelado',skin:'#a8c07a',hood:'#7a3f3a',pants:'#3a3742',hat:'none',hair:'mohawk',hairc:'#c8f542',beard:1,chain:'#c9ccd6',scale:2.15,wide:1.3,w:'cadena'},
  mayor:{...B0,top:'pelado',skin:'#9ac06a',hood:'#4a3a5a',pants:'#3a3742',hat:'none',hair:'long',hairc:'#e8e2d6',beard:1,grill:'#c8f542',chain:'#c8f542',scale:5,wide:1.45,w:'llave'},
  sombra:{skin:'#b8c8e8',hood:'#5a6a98',pants:'#4a5a88',shoe:'#6a7aa8',cap:'#4a5a88',hat:'beanie',hair:'bald',chain:0,ghost:1,w:'palo'},
  pelada:{skin:'#f0f0ff',hood:'#e8ecff',pants:'#d8dcf8',shoe:'#c8ccf0',hat:'none',hair:'bald',chain:0,ghost:1,scale:1.9,w:'cadena'},
  zombi:After.look(s),zombon:{...After.look(s),scale:1.6,wide:1.35},
  djcresta:{...B0,skin:'#b8c08a',hood:'#17131c',pants:'#2b2631',print:'#3fff6a',hat:'none',hair:'mohawk',hairc:'#1fc84a',cresta:1,oj:1,chain:'#3fff6a',pend:'medallon',shoe:'#e8e2d6',beard:0,scale:1.85,wide:1.1,w:'micro'},
  capataz:{...B0,hood:'#6a5a3a',pants:'#4a4030',hat:'helmet',cap:'#e8b92f',beard:1,chain:0,scale:1.75,wide:1.25,w:'llave'}}[k]};
const geoCache={};
// Combo de cada arma: por golpe, pose de carga y pose al final del golpe [brazo arriba, barrido, apertura, giro del torso] y extras:
// lx inclina el torso, sp da una vuelta entera, hop salta, two suma el otro brazo, sh sacude antes de pegar.
const SWING={
  bate:[[[-1.6,1.3,.2,.5],[-1.4,-1.2,.2,-.6]],[[-1.4,-1.3,.2,-.6],[-1.6,1.2,.2,.5]],[[-3,0,.1,.2],[-.6,0,.1,0],{lx:.45,two:1}]],
  cadena:[[[-2.9,.4,.6,.3],[-.9,-.3,.2,-.2]],[[-1.2,1.5,1,.4],[-1.2,-1.5,1,-.4]],[[-1.5,0,1.3,0],[-1.5,0,1.3,0],{sp:1}]],
  tabla:[[[-1,0,.1,.3],[-1.7,0,.1,-.2],{lx:.3}],[[-.2,0,.3,0],[-3,0,.3,0],{lx:-.2}],[[-3,0,.1,0],[-.8,0,.1,0],{lx:.5,hop:.8,two:1}]],
  llave:[[[-1.3,1,.6,.5],[-1.5,-.6,.2,-.4]],[[-.3,0,.1,-.2],[-2.4,.2,.1,.3],{lx:-.25}],[[-3.1,-.3,0,-.3],[-.7,.2,0,.2],{lx:.5,two:1}]],
  aerosol:[[[-1.5,.9,.2,.3],[-1.5,-.5,.2,-.3]],[[-1.5,-.5,.2,-.3],[-1.5,.9,.2,.3]],[[-2.6,0,.4,0],[-1.6,0,.1,0],{lx:.3,sh:1}]],
  micro:[[[-1.9,0,.2,.3],[-1.5,0,.2,-.1],{lx:.1}],[[-1.2,1.4,1.1,.6],[-1.2,-.4,.6,-.5]],[[-2.8,0,.3,0],[-1.6,0,.2,0],{lx:-.45,two:1}]]};
// Andar con swagger según la clase: [inclinación del torso, rolido de hombros, rebote, cadera, brazo libre]. Sin clase (enemigos y vecinos), el de siempre con algo de cadera.
const SWAG={pesado:[.06,.2,.11,.07,.55],grafitero:[.14,.08,.06,.04,.9],mc:[-.1,.15,.09,.06,1],skater:[.1,.1,.13,.09,.7],_:[-.02,.1,.07,.03,.85]};
// Reacción al cobrar según el golpe, y cuánto dura: leve se cubre, pesado trastabilla, crítico sale despedido para atrás
const REACT={light:['flinch',.3],heavy:['stagger',.55],crit:['lash',.8]};
// Qué golpe es perder esta fracción de la vida máxima
const blow=f=>f>=.2?'crit':f>=.08?'heavy':'light';
class Actor{
  constructor(look,key){const hu=!look.obj&&!look.dog;if(hu&&look.al&&ALTU[look.al])look={...look,scale:(look.scale||1)*ALTU[look.al][1]};this.look=look;this.key=key;this.root=new THREE.Group();this.body=new THREE.Group();if(hu){this.lift=new THREE.Group();this.lift.position.y=.15;this.root.add(this.lift);this.lift.add(this.body)}else this.root.add(this.body);
    const g=this.g=this.geo(this.dq=OPT.q);this.own=!key;this.parts=[];
    this.mat=hu?pintura(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:bleGrad,transparent:!!look.ghost,opacity:look.ghost?.75:1})):spray(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:inkGrad,transparent:!!look.ghost,opacity:look.ghost?.75:1}));
    const add=(geo,par,x,y,z,k)=>{const p=new THREE.Group();if(k)this.parts.push([p,k]);p.position.set(x,y,z);p.add(Object.assign(new THREE.Mesh(geo,this.mat),{castShadow:true}));if(!look.ghost)p.add(new THREE.Mesh(geo,inkMat));par.add(p);return p};
    const w=this.w=hu?Math.min(1.12,Math.max(1,1+((look.wide||1)-1.15)*.35)):look.wide||1;
    if(look.obj)this.torso=add(g.torso,this.body,0,.15,0);
    else if(look.dog){this.torso=add(g.torso,this.body,0,.55,0);this.rg={};Rig.live.add(this);this.legL=add(g.legL,this.body,-.15,.52,-.4);this.legR=add(g.legR,this.body,.15,.52,-.4);this.armL=add(g.armL,this.body,-.15,.52,.3);this.armR=add(g.armR,this.body,.15,.52,.3)}
    else{Rig.build(this,g,w);
      this.fm=new THREE.Mesh(faceGeo(look,this.ex='calma',this.dq),this.fmat=pintura(this.mat.clone()));this.fmat.emissive=this.mat.emissive;this.fm.scale.x=w;this.hd.add(this.fm);if(!look.ghost){this.fi=new THREE.Mesh(this.fm.geometry,inkCar);this.fm.add(this.fi)}
      if(look.grill&&!look.mask){this.gs=new THREE.Sprite(Actor.gsm||(Actor.gsm=new THREE.SpriteMaterial({map:Actor.star(),color:'#fff3c4',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));this.hd.add(this.gs)}
      this.hand=new THREE.Group();this.hand.name='mano';this.hand.position.set(-.05,-.165,.0);this.hand.rotation.x=1.35;this.hand.scale.setScalar(.84);this.wriR.add(this.hand);if(look.w)this.setWeapon(look.w);
      if(look.shield)this.shield=add(weaponGeo('escudo'),this.elbL,0,-.4+RY.elb,.1);if(look.moto){add(motoGeo(),this.body,0,0,0);this.moto=1}}
    this.body.scale.setScalar(look.scale||1);this.t=Math.random()*9;this.atk=0;this.pose='idle';this.face=0;this.hurt=0;
    const sh=new THREE.Mesh(Actor.shG,Actor.shM);sh.rotation.x=-1.571;sh.position.y=.21;sh.scale.setScalar((look.scale||1)*(look.dog||look.moto?1.25:1));this.root.add(sh)}
  geo(q){const L=this.look,k=this.key&&this.key+'|'+q;if(k&&geoCache[k])return geoCache[k];
    const g=L.obj?{torso:merge([[S.box,'#2e2438',0,.6,0,1.5,1.2,.9],[S.box,'#8fe0ff',0,1.5,.1,1.3,.7,.12,-.2],[S.box,'#ff5a8a',-.4,1.24,.38,.2,.06,.1],[S.box,'#ffd23f',0,1.24,.38,.2,.06,.1],[S.box,'#25d0b5',.4,1.24,.38,.2,.06,.1],[S.cyl,'#c9ccd6',.6,2,0,.03,.8,.03]])}:L.dog?dogGeo(L.dc):humanGeo(L,q);if(k)geoCache[k]=g;return g}
  // Cambió la calidad: el mismo personaje con más o menos detalle
  detail(){const q=this.dq=OPT.q;if(!this.fm)return;const o=this.g,g=this.g=this.geo(q);for(const[p,k]of this.parts)for(const m of p.children)if(m.geometry===o[k])m.geometry=g[k];
    if(this.own)for(const k in o)o[k].dispose();this.cr()}
  setFace(e){if(e!=this.ex){this.ex=e;this.cr()}}
  cr(){this.fm.geometry=faceGeo(this.look,this.ex);if(this.fi)this.fi.geometry=this.fm.geometry}
  setWeapon(k,up=0){this.hand.clear();this.wm=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:inkGrad});const g=weaponGeo(k);this.hand.add(new THREE.Mesh(g,this.wm),new THREE.Mesh(g,inkMat));this.up=up;
    if(up>3){const c=glowCol(up);this.wm.emissive=new THREE.Color(c);const m=new THREE.Mesh(g,this.gm=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.set(1.5+up*.06,1.08,1.5+up*.06);this.hand.add(m)}this.pp='x'}
  setWings(k){if(this.wings)this.cx.remove(this.wings);this.wings=null;if(!k)return;const w=this.wings=new THREE.Group();w.position.set(0,.62,-.56);
    const t=wingTex(k);for(const s of[-1,1]){const p=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,2.2),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,alphaTest:.05}));m.position.x=.95;p.add(m);p.scale.x=s;p.userData.s=s;w.add(p)}this.cx.add(w)}
  // El golpe además empuja: Rig lo usa para mover el cuerpo y, si cae, para tirarlo para ese lado
  hit(k){const[r,d]=REACT[k];this.hurt=1;this.react=r;this.ouch=this.od=d;const p=this.root.position,f=mode=='play'&&me&&(this==me.a?Rig.foe:me);let x=f?p.x-f.x:0,z=f?p.z-f.z:0,l=Math.hypot(x,z);if(l<.05||l>32){x=-Math.sin(this.face);z=-Math.cos(this.face);l=1}this.imp={x:x/l,z:z/l,m:{light:.45,heavy:.95,crit:1.5}[k]};this.lim={...this.imp,m:.5+this.imp.m}}
  anim(dt,mv){this.t+=dt*(mv?mv:1);const t=this.t,A=this;A.hurt=Math.max(0,A.hurt-dt*5);A.ouch=Math.max(0,(A.ouch||0)-dt);A.mat.emissive.setRGB(A.hurt*.8,A.hurt*.25,A.hurt*.2);if(A.stunC&&A.pose!='dead')A.mat.emissive.setRGB(.25,.2,.5);
    if(A.dq!=OPT.q)A.detail();
    let d=A.face-A.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));A.root.rotation.y+=d*Math.min(1,dt*14);
    if(A.look.obj)return;A.fr=1;A.fdt=dt;
    if(A.look.dog){A.atk=Math.max(0,A.atk-dt*3);return}
    // Hablando (con globo) abre y cierra la boca
    A.talk=Math.max(0,(A.talk||0)-dt);A.cheer=Math.max(0,(A.cheer||0)-dt);
    if(A.fm&&!A.cg){A.setFace(A.pose=='dead'||A.ouch>0||A.stunC?'dolor':A.atk>0||A.spin>0?'bronca':['laugh','brindar'].includes(A.pose)||A.cheer>0?'risa':A.talk>0&&Math.sin(t*14)>-.3?'habla':'calma')}
    // Destello que cruza los grills cada tanto y al subir de nivel (no en Baja, ni en el primer plano que tiene el suyo)
    if(A.gs){const q=A.cheer>0?(1.2-A.cheer)/.6:(t%2.4)/.6,on=A.dq>0&&!A.cg&&q<1&&(A.ex=='calma'||A.ex=='risa');A.gs.visible=on;if(on){A.gs.position.set(...hp(((A.ex=='risa'?-.1:-.07)+.24*q)*A.w,1.27+(A.ex=='risa'?-.17:-.19),.39));A.gs.scale.setScalar(.2*Math.sin(q*Math.PI));A.gs.material.rotation=t*3}}
    if(A.pose=='dead')return;A.legL.rotation.set(0,0,0);A.legR.rotation.set(0,0,0);A.body.rotation.x=0;A.elb0=null;A.body.position.x=0;const s=mv?Math.sin(t*5.2):0;
    if(A.moto){A.legL.rotation.set(-1,0,-.25);A.legR.rotation.set(-1,0,.25);A.legL.position.y=A.legR.position.y=1.05;A.torso.position.y=1;A.armL.rotation.x=-1.1;A.body.rotation.z=s*.05}
    else{const[lx,sr,bob,hip,sw]=SWAG[A.look.cls]||SWAG._;A.legL.rotation.x=s*.75;A.legR.rotation.x=-s*.75;A.torso.position.y=HIP-.05+(mv?Math.abs(Math.cos(t*5.2))*bob:Math.sin(t*2.6)*.022);A.torso.rotation.set(mv?lx:.03,s*(mv?.26:.12),mv?s*sr:Math.sin(t*1.3)*.03);A.armL.rotation.set(-s*sw,0,mv?-.38:-.2);A.body.rotation.z=-s*hip;A.legL.rotation.z=-.06;A.legR.rotation.z=.06}
    A.body.position.y=0;A.body.position.z=0;let ra=s*.75-.15,rz=mv?.38:.2,ry=0,by=0;
    if(A.roll){const g=Math.sign(A.roll);A.roll=g*Math.max(0,Math.abs(A.roll)-dt/ROLL.t);const q=g*(1-Math.abs(A.roll))*6.283,c=.55;A.body.rotation.x=q;A.body.position.y=c-c*Math.cos(q);A.body.position.z=-c*Math.sin(q);ra=-2.4;rz=.4}
    if(A.duck){A.body.position.y=-.35;A.legL.rotation.x=-1;A.legR.rotation.x=1;A.torso.rotation.x=.3;ra=-1.2}
    if(A.look.w=='fusil'){ra=-1.2;A.hand.rotation.x=1.5}
    if(A.pose=='dance'){const q=t*5.6;A.torso.rotation.set(.06,Math.sin(q/2)*.35,Math.sin(q)*.14);A.armL.rotation.set(-1.3+Math.sin(q)*.5,0,-.5);ra=-1.4-Math.sin(q)*.6;rz=.5;A.legL.rotation.x=Math.sin(q)*.22;A.legR.rotation.x=-Math.sin(q)*.22;A.body.position.y=Math.abs(Math.sin(q))*.09}
    if(A.pose!=A.pp){A.pp=A.pose;A.prop(A.pose);if(A.pose!='sit'&&A.pose!='floor'&&!A.moto){A.legL.rotation.y=A.legR.rotation.y=0}}
    const st=A.pose=='sit'||A.pose=='floor'||A.seated;if(st){A.legL.rotation.set(-1.5,A.seated=='f'?.5:0,-.08);A.legR.rotation.set(-1.5,A.seated=='f'?-.5:0,.08);A.body.position.y=(A.seated=='f'?-HIP+.15:(A.sh||.5)+.05-HIP)-(A.lift?.13:0);A.torso.rotation.set(-.06+Math.sin(t*1.3)*.02,Math.sin(t*.6)*.12,0);A.armL.rotation.set(-.75,0,.1);ra=-.75;rz=-.1}
    // Reposo con carácter según la clase: pesado de brazos cruzados inflando el pecho, grafitero agitando la lata y vichando,
    // MC con el micrófono en la boca cabeceando y marcando con la otra mano, skater cargado en una pierna golpeteando con el pie y la tabla
    if(A.pose=='idle'&&!mv&&!st&&!A.roll&&!A.duck){const c=A.look.cls;
      if(c=='pesado'){A.armL.rotation.set(-.9,0,.9);ra=-.9;rz=-.9;A.legL.rotation.z=-.16;A.legR.rotation.z=.16;A.torso.rotation.x=-.06+Math.sin(t*1.6)*.03;A.torso.rotation.z=Math.sin(t*.8)*.05}
      if(c=='grafitero'){ra=-.95+Math.sin(t*9)*.14;rz=.1;A.torso.rotation.y=Math.sin(t*.7)*.3}
      if(c=='mc'){A.torso.rotation.x=.05+Math.abs(Math.sin(t*4.2))*.08;ra=-2.35;rz=.3;A.armL.rotation.set(-.7+Math.sin(t*4.2)*.35,0,-.45)}
      if(c=='skater'){const k=Math.max(0,Math.sin(t*7));A.torso.rotation.z=.1;A.legR.rotation.z=.22;A.legL.rotation.x=.15-k*.3;ra=-.25+k*.08;rz=.12}}
    if(A.pose=='laugh'){A.torso.rotation.x=-.22+Math.sin(t*17)*.06;A.armL.rotation.set(-1.1,0,.55);ra=-1.1;rz=-.55}
    if(A.pose=='wave'){ra=-2.8;rz=.35+Math.sin(t*9)*.4}
    if(A.pose=='point'){ra=-1.5;rz=0;A.torso.rotation.y=.12}
    if(A.pose=='armar'){A.torso.rotation.x=.22;A.armL.rotation.set(-1.25,0,.42+Math.sin(t*8)*.05);ra=-1.25+Math.sin(t*8)*.06;rz=-.42}
    if(A.pose=='mezclar'){A.armL.rotation.set(-1.2,0,.35);ra=-1.75+Math.sin(t*2)*.15;rz=-.3}
    if(A.pose=='fumar'){const q=(t*.35)%1;ra=q<.45?-2.15:-1;rz=q<.45?-.42:.05;A.torso.rotation.x=q<.45?-.05:.02}
    if(A.pose=='brindar'){ra=-2.1+Math.sin(t*3)*.12;rz=.05}
    if(A.pose=='lean'){A.torso.rotation.set(-.12,.1,Math.sin(t*1.9)*.025);A.legR.rotation.x=-.35;A.legL.rotation.x=.05;A.armL.rotation.set(-.35,0,-.35);ra=-.1}
    if(A.pose=='paint'){ra=-1.7+Math.sin(t*9)*.35;rz=.2+Math.cos(t*7)*.4}
    if(A.atk>0){A.atk=Math.max(0,A.atk-dt*(A.as||3.2));const k=1-A.atk,h=A.ck!=null&&SWING[A.look.w]?.[A.ck];
      if(h){const[W,S,x={}]=h,c=k<.3,q=c?k/.3:(k-.3)/.7,e=c?q:1-(1-q)*(1-q),p=(c?[-.15,0,.2,0]:W).map((v,i)=>v+((c?W:S)[i]-v)*e),u=Math.sin(k*Math.PI);
        ra=p[0]+(x.sh&&c?Math.sin(k*90)*.25:0);ry=p[1];rz=p[2];A.torso.rotation.y+=p[3];A.torso.rotation.x+=(x.lx||0)*u;if(x.hop)A.body.position.y=x.hop*u;A.body.position.z+=(c?-.12:.38)*u;if(x.sp&&!c)by=-e*6.283;if(x.two)A.armL.rotation.set(ra,-ry,-rz)}
      else{ra=k<.35?-2.6*(k/.35):-2.6+3.1*((k-.35)/.65);A.torso.rotation.y+=k<.35?.4*k/.35:.4-.9*(k-.35)/.65}}
    if(A.spin>0){A.spin-=dt;A.body.rotation.y=A.spin*22;ra=-1.5;rz=1.2}else A.body.rotation.y=by;
    // Al cobrar, según el golpe (solo se ve; la posición y los tiempos del combate no cambian): se cubre, trastabilla o sale despedido para atrás
    if(A.ouch>0&&A.pose!='dead'){const k=A.ouch/A.od,w=Math.min(1,(1-k)*8)*k,j=Math.sin(t*40)*w;
      if(A.react=='flinch'){A.torso.rotation.x+=.18*w;A.torso.rotation.y+=.3*w;A.torso.rotation.z+=j*.06;A.armL.rotation.x-=.9*w;ra-=.5*w}
      if(A.react=='stagger'){A.torso.rotation.x-=.4*w;A.torso.rotation.z+=Math.sin(t*14)*.14*w;A.body.position.z-=.22*w;A.legR.rotation.x+=.5*w;A.legL.rotation.x-=.2*w}
      if(A.react=='lash'){A.torso.rotation.x-=.85*w;A.torso.rotation.z+=j*.08;A.body.position.z-=.4*w;A.body.position.y+=.12*w;A.armL.rotation.z-=1.1*w;rz+=1.1*w;ra+=.6*w}}
    if(A.cheer>0&&!A.atk&&!A.seated){ra=-2.8;rz=.15}
    A.armR.rotation.set(ra,ry,rz);Pelea.post(A,dt,mv);const l=A.legL.rotation,r=A.legR.rotation,q=A.armL.rotation,z=A.armR.rotation;A.l0=[l.x,r.x,l.z,r.z];A.a0=[q.x,q.y,q.z,z.x,z.y,z.z];
    if(A.wings)for(const w of A.wings.children)w.rotation.y=w.userData.s*(-.35-Math.sin(t*(mv?6:2.4))*.32);
    if(A.gm){const p=.5+.5*Math.sin(t*5);A.gm.opacity=.16+(A.up-3)*.05+(A.up>8?p*.25:0);A.wm.emissiveIntensity=.12+(A.up-3)*.07+(A.up>8?p*.3:0)}}
  // Lo que tiene en la mano al hacer un gesto
  prop(p){if(!this.hand)return;const k={fumar:'cig',armar:'papel',brindar:'vaso',mezclar:'botella',sit:'vaso'}[p],hide=k||['laugh','wave','point','floor','dance'].includes(p);this.hand.children.forEach(c=>c.visible=!hide);if(this.pr){this.hand.remove(this.pr);this.pr=null}
    if(k){const g=Actor.pg||(Actor.pg={cig:merge([[S.cyl,'#fff6e2',0,.12,.1,.022,.26,.022],[S.cyl,'#ff7a3c',0,.26,.1,.026,.03,.026]]),papel:merge([[S.box,'#fff6e2',0,.05,.12,.3,.03,.12],[S.cyl,'#7a9a4a',0,.07,.12,.03,.24,.03,0,0,1.571]]),vaso:merge([[taper(.12,.09,.34),'#4a2a20',0,.16,.06],[S.cyl,'#e8c89a',0,.32,.06,.125,.06,.125]]),botella:merge([[S.cyl,'#2f4a2a',0,.12,.06,.1,.5,.1],[S.cyl,'#2f4a2a',0,.46,.06,.045,.24,.045],[S.box,'#e8d8a0',0,.14,.12,.13,.22,.09]])});this.pr=new THREE.Mesh(g[k],Actor.pm||(Actor.pm=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})));{const q={cig:[-.105,-.13,.04,0,0,1.25],papel:[-.1,-.16,.02,0,0,0],vaso:[-.03,-.0,-.06,.22,0,0],botella:[-.03,-.0,-.1,.22,0,0]}[k];this.pr.rotation.set(-1.35,0,0);this.pr.userData.k=k;Actua.cosa(this,this.pr,k)}}}
  // Primer plano de subida de nivel: sonrisa con grills, guiño y destello en los accesorios
  wink(){const L=this.look,y=1.27,g=this.cg=new THREE.Group(),sk=L.skin||'#c98a62',M=(ge,c,x,yy,z,a,b,d,rz=0,basic)=>{const m=new THREE.Mesh(ge,basic?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshToonMaterial({color:c,gradientMap:toonGrad}));m.position.set(...hp(x,yy,z));m.scale.set(a*HK,b*HK,d*HK);m.rotation.z=rz;g.add(m);return m};
    this.cl=[];this.sm=[];
    this.gl=new THREE.Sprite(new THREE.SpriteMaterial({map:Actor.star(),transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));this.gl.scale.setScalar(0);g.add(this.gl);this.hd.add(g);
    const eye=hp(.13,y+.06,.46),chain=[0,.3,.3],cap=hp(0,y+.34,.44),grill=hp(.06,y-.19,.46),lensY=()=>.07;this.spots=[L.mask?cap:grill,L.shades?hp(-.14,y+lensY(L)+.01,.46):eye,(L.chain!==0&&!L.uni)?chain:cap]}
  winkAt(t){this.setFace(t>1.5&&t<2.15?'guiño':'risa');const e=(a,b)=>clamp((t-a)/(b-a),0,1),w=t>1.5&&t<2.15?Math.sin(e(1.5,2.15)*Math.PI):0;this.cl.forEach(m=>m.visible=w>.35&&!this.look.shades);this.sm.forEach(m=>m.visible=t>.75);const k=t<1.5?0:t<2.3?1:2,t0=[.95,1.65,2.45][k],q=(t-t0)/.55,s=q>0&&q<1?Math.sin(q*Math.PI):0,p=this.spots[k];this.gl.position.set(p[0],p[1],p[2]);this.gl.scale.setScalar(s*.42);this.gl.material.rotation=t*2.2;
    this.torso.rotation.set(-.04,Math.sin(t*1.4)*.14,w*.13+Math.sin(t*5)*.02);this.armR.rotation.set(-2.1*e(1.3,1.7)*(1-e(2.7,3)),0,.35);this.armL.rotation.set(-.2,0,-.35)}
  unwink(){if(this.cg){this.hd.remove(this.cg);this.cg=null}}
  dispose(){this.root.parent?.remove(this.root);this.mat.dispose();this.fmat?.dispose();this.sk?.dispose();Rig.live.delete(this);if(this.own)this.root.traverse(o=>{if(o.isMesh&&o.geometry!==Actor.shG&&!o.geometry.userData.keep&&!Object.values(WGEO).includes(o.geometry))o.geometry.dispose()})}
}
Actor.star=()=>Actor._s||(Actor._s=tex(cv(128,128,g=>{g.translate(64,64);const r=g.createRadialGradient(0,0,0,0,0,34);r.addColorStop(0,'#fff');r.addColorStop(1,'rgba(255,240,180,0)');g.fillStyle=r;g.fillRect(-64,-64,128,128);g.fillStyle='#fff';for(let i=0;i<2;i++){g.beginPath();g.moveTo(0,-62);g.quadraticCurveTo(3,-3,62,0);g.quadraticCurveTo(3,3,0,62);g.quadraticCurveTo(-3,3,-62,0);g.quadraticCurveTo(-3,-3,0,-62);g.fill();g.rotate(.785);g.scale(.5,.5)}}),0));
Actor.shG=new THREE.CircleGeometry(.62,20);Actor.shM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.42,depthWrite:false});
const glowCol=u=>u>8?'#ff3fa4':u>6?'#25e0c4':'#ffc24a';
const wingCache={};function wingTex(k){if(wingCache[k])return wingCache[k];const C=WINGS[k].c;return wingCache[k]=tex(cv(256,300,g=>{g.lineCap='round';g.lineJoin='round';
  for(let i=0;i<8;i++){const a=-1.25+i*.29,l=245-i*20,x=Math.cos(a)*l,y=Math.sin(a)*l*.68;g.save();g.translate(8,168);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.4-y*.12,y*.4+(-40+i*6),x,y);g.quadraticCurveTo(x*.6,y*.6+34,0,14);g.closePath();
    if(k=='neon'){g.shadowColor=C[i%2];g.shadowBlur=16;g.strokeStyle=C[i%2];g.lineWidth=6;g.stroke();g.shadowBlur=0;g.strokeStyle='#fff';g.lineWidth=1.6;g.stroke();g.globalAlpha=.2;g.fillStyle=C[i%2];g.fill()}
    else{g.fillStyle=C[i%3];g.fill();g.strokeStyle='#17131c';g.lineWidth=6;g.stroke();if(k=='chapa'){g.fillStyle='#17131c';g.beginPath();g.arc(x*.8,y*.8,4,0,7);g.arc(x*.4,y*.45,4,0,7);g.fill()}else{g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=4;g.beginPath();g.moveTo(x*.2,y*.25);g.lineTo(x*.8,y*.82);g.stroke();g.strokeStyle=C[i%3];g.lineWidth=4;g.beginPath();g.moveTo(x*.7,y*.8+10);g.lineTo(x*.7,y*.8+34);g.stroke()}}g.restore()}}),0)}
