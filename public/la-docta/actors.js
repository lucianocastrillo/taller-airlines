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
// Cabeza, manos y zapatillas más grandes que el cuerpo: grow agranda piezas alrededor de un punto; la cabeza crece desde el cuello.
// bag ensancha la ropa en x y z alrededor del eje del miembro (merge lo aplica después de rotar, así sirve con piezas giradas)
const HK=REAL?.98:1.2,HIP=1.2,HY=1.06,HZ=.02,hp=(x,y,z)=>[x*HK,HY+(y-HY)*HK,HZ+(z-HZ)*HK];
// Anteojos con gorra: los vidrios bajan hasta quedar enteros debajo del borde de adelante de cada gorra (altura sobre el centro de la cabeza)
const lensY=L=>{const e={flat:.085,side:.085,peak:.1,back:.105,bucket:.055,beanie:.036,army:.04}[L.hat];return e?e-.077:.07};
const grow=(parts,k,cx,cy,cz)=>parts.map(([g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,...r])=>[g,c,cx+(x-cx)*k,cy+(y-cy)*k,cz+(z-cz)*k,sx*k,sy*k,sz*k,...r]);
const bag=(parts,k)=>parts.map(([g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,b=1])=>[g,c,x,y,z,sx,sy,sz,rx,ry,rz,b*k*(REAL?.79:1)]);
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

// Detalle según la calidad (OPT.q). Baja (0): las formas de siempre. Media (1): dedos, bochas en hombros y caderas y pliegues
// en la ropa ancha. Alta (2): además todo más redondo. Lo que se pone en cada casillero cambia la forma, no solo el color.
const SH={sph:new THREE.SphereGeometry(1,22,16),cyl:new THREE.CylinderGeometry(1,1,1,20),box:S.box,dome:new THREE.SphereGeometry(1,22,10,0,6.284,0,1.6),tor:new THREE.TorusGeometry(1,.2,10,24),cap:new THREE.CapsuleGeometry(1,1,6,16)};
// El frente del personaje mira a +z
function humanGeo(o,d=0){
  const L={skin:'#c98a62',hood:'#c8322f',pants:'#2f6fc4',shoe:'#e8e2d6',cap:'#3a3742',hat:'flat',hair:'short',hairc:'#241a1c',uni:0,...o},sk=L.skin,hd=L.hood,pt=L.pants,g={},
    Q=d>1?SH:S,taper=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,d>1?20:12,h>.3?d?7:5:1),cam=L.top=='camiseta',top=cam?'remera':L.top||'buzo',lg=L.legs||'ancho',ft=L.feet||'gordas',f=d>0;
  // mano: en Baja un puño con pulgar; con detalle, palma, cuatro dedos cerrados y pulgar
  const hand0=(c,y,k=1)=>f?[[Q.sph,c,0,y+.01,0,.15*k,.15*k,.15*k],...[0,1,2,3].map(i=>[Q.cap,c,(-.075+i*.05)*k,y-.05*k,.1*k,.034*k,.05*k,.034*k,.45]),[Q.cap,c,.11*k,y+.05*k,.08*k,.035*k,.05*k,.035*k,.3,0,-.55]]
    :k<1?[[S.sph,c,0,-.62,.02,.14,.15,.14]]:[[S.sph,c,0,y,.03,.18,.17,.18],[S.sph,c,.09,y+.05,.14,.06,.09,.07]];
  const hand=(c,y,k)=>grow(hand0(c,y,k),REAL?.94:1.3,0,y,0),shoe=s=>grow(shoe0(s),REAL?.92:1.22,0,-.93,.1);
  const shoe0=s=>[...L.fq?[[Q.box,L.fq,s*(ft=='botas'?.22:ft=='skate'?.2:.24),-.86,.12,.04,.06,.3]]:[],...ft=='botas'?[[Q.cyl,L.shoe,0,-.72,.02,.21,.28,.21],[Q.sph,L.shoe,0,-.84,.13,.23,.15,.36],[Q.cyl,'#2b2631',0,-.93,.13,.24,.08,.37],...[0,1,2].map(i=>[Q.box,'#17131c',0,-.64-i*.07,.21,.14,.025,.03])]
    :ft=='skate'?[[Q.sph,L.shoe,0,-.85,.15,.21,.12,.38],[Q.cyl,'#f4efe4',0,-.93,.15,.222,.07,.39],[Q.box,dark(L.shoe),0,-.745,.27,.15,.03,.14,.32]]
    :[[Q.sph,L.shoe,0,-.82,.15,.25,.17,.42],[Q.cyl,'#f4efe4',0,-.925,.15,.262,.09,.43],...[0,1,2].map(i=>[Q.box,L.lace||'#c8322f',0,-.668-i*.018,.2+i*.085,.17-i*.015,.028,.035,.25+i*.12])]];
  const mr=(P,r)=>merge(P,P.length-r),leg=s=>mr(L.uni?[...bag([[taper(.19,.2,.72),pt,0,-.4],[Q.cyl,'#17131c',0,-.68,0,.21,.2,.21],...f?[[Q.sph,pt,0,-.03,0,.2,.17,.2]]:[]],1.12),...grow([[Q.sph,'#17131c',0,-.8,.07,.2,.14,.32]],1.2,0,-.93,.07)]:[...bag([
    ...lg=='jog'?[[taper(.2,.24,.72),pt,0,-.41],[Q.cyl,dark(pt),0,-.74,0,.2,.1,.2],[Q.box,'#f4efe4',s*.207,-.41,0,.03,.66,.06,0,0,s*.055],...f?[[Q.tor,dark(pt,.8),0,-.64,0,.24,.24,.3,1.571],[Q.tor,dark(pt,.8),0,-.56,.01,.23,.23,.26,1.5]]:[]]
    :lg=='cargo'?[[taper(.23,.3,.44),pt,0,-.27],[Q.tor,dark(pt),0,-.48,0,.3,.3,.3,1.571],[Q.box,dark(pt),s*.28,-.3,0,.1,.2,.22],[Q.box,dark(pt,.6),s*.33,-.22,0,.02,.04,.2],[taper(.11,.1,.36),sk,0,-.62],[Q.cyl,'#f4efe4',0,-.75,0,.13,.12,.13],...f?[[Q.box,dark(pt,.78),s*.06,-.33,.25,.025,.16,.03,0,0,s*.5]]:[]]
    :[[taper(.21,.31,.74),pt,0,-.42],[Q.tor,dark(pt),0,-.76,0,.27,.27,.4,1.571],[Q.tor,dark(pt),0,-.6,.02,.245,.245,.3,1.5],[Q.box,dark(pt),s*.26,-.4,0,.12,.24,.26],
      ...f?[[Q.tor,dark(pt,.8),0,-.68,.01,.265,.265,.3,1.45],[Q.box,dark(pt,.78),s*.1,-.3,.22,.025,.22,.03,0,0,s*.5],[Q.box,dark(pt,.78),-s*.06,-.62,.25,.025,.16,.03,0,0,-s*.4]]:[]],
    ...f?[[Q.sph,pt,0,-.03,0,.22,.18,.22]]:[],...L.lq&&s<0?[[Q.box,L.lq,0,-.2,{jog:.23,cargo:.26}[lg]||.26,.1,.12,.03]]:[]],1.1),...shoe(s)],L.uni?1:shoe(s).length);
  if(REAL)for(const s of[-1,1]){const[a,b]=Cpo.pierna(L,Q,s,d>1);g[s<0?'legL':'legR']=merge([...a,...b],a.length)}else{g.legL=leg(-1);g.legR=leg(1)}
  const T=REAL?Cpo.torso(L,Q,d>1):[];
  if(REAL);else if(L.uni){const v=L.vest;T.push([taper(.44,.36,.78),hd,0,.42,0,1,1,.74],[Q.sph,hd,0,.78,0,.46,.2,.32],[Q.cyl,'#17131c',0,.07,0,.4,.12,.3],[Q.box,'#c9a24a',0,.07,.29,.14,.1,.04]);
    if(v)T.push([taper(.47,.4,.56),v,0,.46,0,1,1,.8],[Q.box,L.stripe||'#f2ead8',0,.4,.02,.86,.07,.74]);T.push([Q.box,'#ffd23f',-.2,.62,.33,.12,.12,.04,0,0,.785],[Q.box,'#17131c',.24,.62,.32,.12,.2,.08])}
  else{const cz=top=='campera'?.19:.055;
    if(top=='campera'){T.push([taper(.44,.5,.86),hd,0,.36,0,1,1,.86],[Q.sph,hd,0,.76,0,.5,.26,.4],[Q.tor,hd,0,.84,0,.3,.26,.9,1.571],[Q.box,'#c9ccd6',0,.36,.47,.03,.8,.03]);for(let i=0;i<3;i++){const r=.5-(.21+i*.24)/.86*.06;T.push([Q.tor,dark(hd,.86),0,.14+i*.24,0,r,r*.86,.45,1.571])}}
    else if(top=='remera'){T.push([taper(.4,.47,.92),hd,0,.33,0,1,1,.92],[Q.sph,hd,0,.76,0,.46,.22,.34],[Q.tor,dark(hd),0,.84,.02,.2,.17,.35,1.571],[Q.tor,dark(hd,.85),0,-.12,0,.45,.42,.3,1.571]);
      if(f)T.push([Q.box,dark(hd,.8),-.15,.08,.34,.025,.2,.03,0,0,.7],[Q.box,dark(hd,.8),.17,.02,.34,.025,.16,.03,0,0,-.6])}
    else{T.push([taper(.4,.47,.86),hd,0,.36,0,1,1,.88],[Q.sph,hd,0,.76,0,.47,.24,.36],[Q.tor,dark(hd),0,-.05,0,.43,.39,.5,1.571],[Q.box,dark(hd,.82),0,.2,.34,.46,.24,.1],[Q.tor,dark(hd,.85),0,.86,-.12,.29,.24,.6,1.3],[Q.sph,dark(hd,.8),0,.74,-.32,.28,.26,.17]);
      if(f)T.push([Q.tor,dark(hd,.8),0,.06,0,.43,.36,.3,1.571],...[-1,1].flatMap(s=>[[Q.box,dark(hd,.8),s*.27,.4,.3,.025,.28,.03,0,s*.5,s*.45],[Q.cyl,'#f4efe4',s*.09,.66,.35,.02,.2,.02],[Q.sph,L.tq||'#f4efe4',s*.09,.55,.35,.03,.04,.03]]))}
    if(L.print)T.push(...[0,.785,1.571,2.356].map(a=>[Q.box,L.print,0,.16,.35+cz,.2,.045,.03,0,0,a]));
    if(cam)for(let i=0;i<8;i++){const a=i*.785+.39;T.push([Q.box,L.tq||'#f4efe4',Math.sin(a)*.43,.33,Math.cos(a)*.39,.15,.82,.03,-.07,a,0])}
    if(L.tq)T.push([Q.box,L.tq,-.25,.5,{campera:.42,remera:.33}[top]||.34,.11,.11,.03]);
    const c=L.chain||'#ffc93c',pd=L.pend||'gruesa';
    if(L.chain!==0&&pd!='no'){T.push([Q.tor,c,0,.62,.2+cz,.25,.3,pd=='gruesa'?.26:.12,-.32]);
      if(pd=='medallon')T.push([Q.cyl,c,0,.3,.42+cz,.13,.03,.13,1.45],[Q.cyl,dark(c,.7),0,.3,.44+cz,.07,.01,.07,1.45]);
      else if(pd=='dije')T.push([Q.box,c,0,.36,.41+cz,.1,.1,.03,0,0,.785],[Q.box,c,0,.36,.41+cz,.1,.1,.03]);
      else T.push([Q.cyl,c,0,.34,.41+cz,.1,.05,.1,1.45])}
    if(L.bag)T.push([Q.box,L.bag,0,.42,-.45-cz,.5,.62,.26],[Q.box,dark(L.bag),0,.3,-.6-cz,.36,.28,.1])}
  if(!REAL)T.push(...bag(T.splice(0),L.uni?1.04:1.09),[Q.cyl,dark(sk,.85),0,.96,0,.13,.2,.13]);
  // cabeza grande; cejas y boca van aparte, en faceGeo, para cambiar el gesto
  const h0=T.length,y=1.27;if(REAL)T.push(...Cpo.cabeza(sk,d>1));else T.push([Q.sph,sk,0,y,0,.35,.36,.34],[Q.sph,sk,0,y-.17,.05,.27,.19,.28],[Q.sph,sk,-.35,y-.02,0,.07,.1,.06],[Q.sph,sk,.35,y-.02,0,.07,.1,.06],[Q.sph,dark(sk,.9),0,y-.05,.36,.075,.07,.09]);
  if(REAL)T.push(...Cpo.ojos(L),...Cpo.cosas(L));else if(L.mask)T.push([Q.sph,L.mask,0,y-.15,.08,.31,.2,.3]);
  if(REAL);else if(L.shades){const ly=y+lensY(L),lh=ly==y+.07?.16:.13;T.push([Q.box,'#0e0b12',-.14,ly,.33,.27,lh,.08,0,-.25,0,1,1],[Q.box,'#0e0b12',.14,ly,.33,.27,lh,.08,0,.25,0,1,1])}
  else for(const s of[-1,1])T.push(...(L.oj?[[Q.sph,'#5a3a5a',s*.137,y+.02,.27,.16,.165,.07]]:[]),[Q.sph,L.oj?'#f4e08a':'#fff',s*.135,y+.06,.28,.135,.13,.075],[Q.sph,'#17131c',s*.12,y+.04,.345,.062,.075,.025],[Q.sph,'#fff',s*.12+.022,y+.07,.368,.018,.02,.008]);
  if(!REAL&&L.beard)T.push([Q.sph,L.hairc,0,y-.29,.2,.17,.12,.13]);if(!REAL&&L.must)T.push([Q.box,L.hairc,0,y-.135,.35,.26,.06,.06]);
  const hr=[],h1=T.length,hc=L.hairc,cp=L.cap,h=L.hat,tn=L.shades?[0,0,0,1,.8]:[],tr=L.shades?[0,0,1,.8]:[];
  if(L.hair=='afro')T.push([Q.sph,hc,0,y+.2,-.1,.48,.4,.42]);
  if(L.hair=='rasta'||L.hair=='long')for(let i=0;i<9;i++){const a=2.1+i*.26;T.push([Q.cap,hc,Math.cos(a)*.3,y-.16,-Math.abs(Math.sin(a))*.25-.05,.065,.17,.065,.1,0,Math.cos(a)*.2])}
  if(L.hair=='bun')T.push([Q.dome,hc,0,y+.03,-.04,.38,.36,.38,-.25],[Q.sph,hc,0,y+.42,-.12,.17,.17,.17]);
  if(L.cresta)for(let i=0;i<7;i++)T.push([Q.sph,i%2?'#3fff6a':'#1fc84a',0,y+.46-Math.abs(i-2.6)*.055,.3-i*.13,.07,.36-Math.abs(i-3)*.03,.1,-.35+i*.17]);else if(L.hair=='mohawk')for(let i=0;i<5;i++)T.push([Q.sph,hc,0,y+.32-Math.abs(i-1.5)*.05,.22-i*.13,.06,.17,.1]);
  if(REAL&&L.hair!='bald'&&L.hair!='afro')hr.push(Cpo.pelo(hc,L.hair=='mohawk'?.004:h&&h!='none'?.008:.024,d>1?36:24));else if(L.hair!='bald'&&L.hair!='mohawk'&&L.hair!='afro')T.push([Q.dome,hc,0,y+.02,-.03,.365,.36,.365,-.3]);
  if(h=='flat'||h=='back'||h=='side'){const a=h=='flat'?0:h=='back'?3.14:.9,q=new THREE.Vector3(0,0,.42).applyAxisAngle(new THREE.Vector3(0,1,0),a);T.push([Q.dome,cp,0,y+.12,0,.39,.32,.39],[Q.cyl,dark(cp),0,y+.13,0,.4,.05,.4,...tn],[Q.sph,dark(cp,.85),q.x,y+.12,q.z,.27,.035,.27,...tn],[Q.sph,L.shoe,0,y+.44,0,.05,.03,.05])}
  if(h=='vincha')T.push([Q.cyl,cp,0,y+.17,-.01,.385,.1,.385,...tn],[Q.box,cp,.06,y+.1,-.42,.07,.26,.03,.3,0,.3],[Q.box,dark(cp),-.06,y+.08,-.42,.07,.24,.03,.3,0,-.25]);
  if(h=='corona'){T.push([Q.cyl,'#e8b43a',0,y+.27,-.01,.39,.14,.39,...tn]);for(let i=0;i<8;i++){const a=i*.785;T.push([Q.box,'#e8b43a',Math.sin(a)*.37,y+.4,Math.cos(a)*.37-.01,.13,.17,.04,0,a,0],[Q.sph,cp,Math.sin(a)*.385,y+.49,Math.cos(a)*.385-.01,.045,.045,.045])}}
  if(L.hair=='trenzas')for(const s of[-1,1])for(let i=0;i<5;i++)T.push([Q.sph,i==4?cp||hc:hc,s*(.34+i*.012),y-.08-i*.13,-.02-i*.01,.085-i*.007,.085,.085-i*.007]);
  if(L.hair=='colita')T.push([Q.sph,L.cap||'#c8322f',0,y+.2,-.37,.09,.09,.07],...[0,1,2,3].map(i=>[Q.sph,hc,0,y+.18-i*.12,-.46-Math.sin(i*.8)*.05,.13-i*.018,.12,.12-i*.015]));
  if(L.hair=='rulos')for(let i=0;i<17;i++){const a=i*2.4,r=.3-Math.abs(i%3-1)*.05;T.push([Q.sph,hc,Math.sin(a)*r,y+.12+i%4*.09,Math.cos(a)*r*.9-.1,.13,.12,.13])}
  if(h=='beanie')T.push([Q.dome,cp,0,y+.09,-.02,.4,.42,.4],[Q.tor,dark(cp),0,y+.12,-.02,.36,.36,.42,1.571,...tr]);
  if(h=='bucket')T.push([taper(.33,.37,.28),cp,0,y+.28,0],[taper(.38,.54,.13),dark(cp,.88),0,y+.12,0,1,1,1,...tn]);
  if(h=='peak')T.push([taper(.44,.36,.17),cp,0,y+.29,0],[Q.cyl,'#17131c',0,y+.17,0,.37,.09,.37,...tn],[Q.sph,'#17131c',0,y+.13,.35,.25,.03,.16,.2,...tr],[Q.box,'#ffd23f',0,y+.29,.41,.1,.1,.04,0,0,.785]);
  if(h=='helmet')T.push([Q.sph,cp,0,y+.08,-.02,.43,.42,.43],[Q.box,'#7fb6c9',0,y+.02,.4,.5,.26,.05,-.08],[Q.box,dark(cp),0,y+.17,.38,.56,.07,.12]);
  if(h=='army')T.push([Q.dome,cp,0,y+.08,0,.45,.4,.47],[Q.tor,dark(cp),0,y+.1,0,.41,.43,.3,1.571,...tr]);
  if(h=='top')T.push([Q.cyl,cp,0,y+.32,0,.52,.05,.52],[taper(.36,.33,.56),cp,0,y+.6,0],[Q.cyl,'#c8322f',0,y+.4,0,.345,.1,.345]);
  if(L.hq&&h!='none')T.push([Q.box,L.hq,0,y+.25,.37,.12,.09,.04]);
  // El pelo y las gorras se ajustan al tamaño de la cabeza realista
  if(REAL)T.push(...hr,...T.splice(h1).map(([g,c,x=0,yy=0,z=0,sx=1,sy=1,sz=1,...r])=>[g,c,x*.84,y+.03+(yy-y)*.88,z*.88-.012,sx*.84,sy*.9,sz*.88,...r]));
  T.push(...grow(T.splice(h0),HK,0,HY,HZ));
  g.torso=merge(T,h0);
  const gc=L.glove||sk,sh=f?[[Q.sph,hd,0,-.02,0,.19,.19,.19]]:[];
  if(REAL)for(const s of[-1,1]){const[a,b]=Cpo.brazo(L,Q,d>1,s);g[s<0?'armL':'armR']=merge([...a,...b],a.length)}else g.armL=g.armR=mr(L.uni?[...bag([[taper(.17,.13,.6),hd,0,-.26],...sh],1.12),...hand(gc,-.62,.8)]
    :top=='remera'?[...bag([[taper(.18,.21,.3),hd,0,-.1],[taper(.1,.12,.36),sk,0,-.42],...sh],1.14),...hand(gc,-.65)]
    :top=='campera'?[...bag([[taper(.2,.25,.6),hd,0,-.25],[Q.tor,dark(hd,.86),0,-.14,0,.21,.21,.4,1.571],[Q.tor,dark(hd,.86),0,-.36,0,.24,.24,.4,1.571],[Q.tor,dark(hd),0,-.52,0,.18,.18,.35,1.571],...sh],1.14),...hand(gc,-.65)]
    :[...bag([[taper(.17,.24,.6),hd,0,-.25],[Q.tor,dark(hd),0,-.52,0,.17,.17,.35,1.571],...sh,...f?[[Q.tor,dark(hd,.8),0,-.3,0,.2,.2,.25,1.5],[Q.tor,dark(hd,.8),0,-.4,.01,.22,.22,.22,1.65]]:[]],1.14),...hand(gc,-.65)],hand(gc,-.65,L.uni?.8:1).length);
  return g}
// Gestos: calma, bronca (al pegar), dolor (al cobrar o caído), risa (bailando, riendo, brindando) y guiño (solo cejas, en la subida de nivel)
const faceCache={};function faceGeo(L,e,d){const top={flat:.06,side:.06,peak:.06,bucket:.03,army:.02}[L.hat]??1,k=[e,L.hairc,L.skin,L.grill,L.mask?1:0,L.shades?1:0,d,top,REAL?L.hat=='helmet':0].join();if(faceCache[k])return faceCache[k];
  const Q=d>1?SH:S,y=1.27,hc=L.hairc||'#241a1c',sk=L.skin||'#c98a62',m='#5a2426',P=[],b={calma:[.135,.24],bronca:[.15,.5],dolor:[.21,-.6],risa:[.21,.06],guiño:[.21,.12]}[e],c=e=='calma';
  // Cejas gruesas con la punta de adentro baja (solo con dolor sube), delante de cualquier gorra; con visera o ala van justo debajo, que en el primer plano la cámara la ve de canto; con anteojos y visera o ala no van, que cruzaban los vidrios como rayas negras
  // Los párpados dan el gesto: a media asta en calma, caídos con bronca, apretados con dolor, cachetes arriba al reír
  if(!L.shades||top==1)for(const s of[-1,1])P.push([Q.box,hc,s*.145,y+Math.min(b[0],top),.37,.29,c?.065:.11,.1,0,s*.2,s*b[1]*(top<1&&!c?.5:1)]);
  if(!L.shades)for(const s of[-1,1]){if(c)P.push([Q.box,dark(sk,.93),s*.13,y+.105,.335,.25,.075,.07,0,s*.2,s*.12]);if(e=='dolor')P.push([Q.sph,sk,s*.135,y+.12,.3,.145,.085,.08]);if(e=='bronca')P.push([Q.box,dark(sk,.9),s*.135,y+.15,.32,.27,.07,.1,0,0,s*.35]);if(e=='risa')P.push([Q.sph,sk,s*.135,y-.045,.31,.15,.07,.075])}
  if(!L.mask){
    // Grills: dientes grandes de oro con el borde de arriba más claro (en Media y Alta), y sin grills dientes blancos al reír
    const tc=L.grill||'#f4efe4',hl=L.grill&&d>0&&'#'+new THREE.Color(L.grill).lerp(new THREE.Color('#fff'),.6).getHexString(),tooth=(x,ty,z,rz=0)=>{P.push([Q.box,tc,x,ty,z,.046,.048,.03,0,0,rz]);if(hl)P.push([Q.box,hl,x,ty+.017,z+.017,.036,.012,.006,0,0,rz])};
    // En calma, media sonrisa: la comisura derecha sube
    if(c){if(!L.grill)P.push([Q.box,m,0,y-.205,.32,.17,.035,.04,0,0,.05],[Q.box,m,.105,y-.182,.32,.085,.035,.04,0,0,.62]);else{P.push([Q.box,m,.01,y-.2,.32,.27,.075,.04,0,0,.05],[Q.box,m,.155,y-.172,.32,.08,.035,.04,0,0,.7]);for(let u=-2;u<=2;u++)tooth(.01+u*.05,y-.197+u*.0025,.348,.05)}}
    if(e=='bronca')P.push([Q.box,m,.02,y-.2,.32,.23,.09,.035],[Q.box,L.grill||'#f4efe4',.02,y-.2,.33,.2,.06,.035],[Q.box,m,.02,y-.2,.349,.19,.01,.01]);
    if(e=='dolor')P.push([Q.sph,'#3a1218',.02,y-.22,.31,.07,.08,.05]);
    if(e=='risa'){P.push([Q.sph,'#3a1218',.02,y-.2,.31,.17,.1,.055]);for(let i=0;i<6;i++){const u=i-2.5;tooth(.02+u*.049,y-.17+u*u*.003,.355);if(L.grill)tooth(.02+u*.049,y-.222+u*u*.003,.352)}}}
  const g=merge(grow(REAL?Cpo.gesto(L,e,d>1):P,HK,0,HY,HZ));g.userData.keep=1;return faceCache[k]=g}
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
  sanjuanino:{...B0,hood:p(['#6a2a4a','#e8e2d6','#3f7a55']),pants:p(['#7a5236','#c9b48a'],3),hat:'bucket',cap:p(['#c9b48a','#7a5236']),beard:s%2,chain:0,shoe:'#7a5236'},
  jujeno:{...B0,hood:p(['#d8392f','#e8772a','#3f9a55','#c44a8c']),print:'#ffd23f',pants:p(['#2a2a32','#2f6fc4'],3),hat:'beanie',cap:p(['#e8b92f','#d8392f','#25a08e'],2),chain:'#c9ccd6',bag:s%2?'#e8772a':0},
  sureno:{...B0,hood:p(['#3a5a78','#5d6a60','#8a4a2a']),pants:p(['#3a3742','#5d5a50'],3),hat:'beanie',cap:p(['#e8e2d6','#3a3742'],2),mask:p(['#c8322f','#e8e2d6'],2),chain:0,shoe:'#5a3a24',wide:1.12},
  esquina:{...B0,hood:p(['#e8e2d6','#25a08e','#2f6fc4','#c8322f']),pants:p(['#2a2a32','#e8e2d6','#2f6fc4'],3),hat:p(['flat','side']),cap:p(['#e8e2d6','#c8322f','#17131c'],2),chain:'#c9ccd6',shoe:p(['#c8f542','#ff7ab0','#ffd23f']),bag:'#17131c'},
  fisura:{...B0,skin:p(['#a8b88a','#b8a890']),hood:p(['#6b6058','#5a5048']),pants:'#4a4440',hat:'none',hair:p(['long','mohawk']),beard:1,chain:0,shoe:'#5a4a42',scale:1.25,wide:.95},
  fisuron:{...B0,skin:'#a8b88a',hood:'#5a5048',pants:'#4a4440',hat:'none',hair:'long',beard:1,chain:0,scale:2.05,wide:1.35,w:'llave'},
  mellizo:{...B0,skin:'#a8c07a',hood:'#7a3f3a',pants:'#3a3742',hat:'none',hair:'mohawk',hairc:'#c8f542',beard:1,chain:'#c9ccd6',scale:2.15,wide:1.3,w:'cadena'},
  mayor:{...B0,skin:'#9ac06a',hood:'#4a3a5a',pants:'#3a3742',hat:'none',hair:'long',hairc:'#e8e2d6',beard:1,grill:'#c8f542',chain:'#c8f542',scale:5,wide:1.45,w:'llave'},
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
  constructor(look,key){this.look=look;this.key=key;this.root=new THREE.Group();this.body=new THREE.Group();if(REAL&&!look.obj&&!look.dog){this.lift=new THREE.Group();this.lift.position.y=.15;this.root.add(this.lift);this.lift.add(this.body)}else this.root.add(this.body);
    const g=this.g=this.geo(this.dq=OPT.q);this.own=!key;this.parts=[];
    this.mat=spray(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:inkGrad,transparent:!!look.ghost,opacity:look.ghost?.75:1}));
    const add=(geo,par,x,y,z,k)=>{const p=new THREE.Group();if(k)this.parts.push([p,k]);p.position.set(x,y,z);p.add(Object.assign(new THREE.Mesh(geo,this.mat),{castShadow:true}));if(!look.ghost)p.add(new THREE.Mesh(geo,inkMat));par.add(p);return p};
    const w=this.w=(look.wide||(look.uni||look.obj||look.dog?1:REAL?.98:1.1))*(REAL&&!look.obj&&!look.dog?.93:1);
    if(look.obj)this.torso=add(g.torso,this.body,0,.15,0);
    else if(look.dog){this.torso=add(g.torso,this.body,0,.55,0);this.rg={};Rig.live.add(this);this.legL=add(g.legL,this.body,-.15,.52,-.4);this.legR=add(g.legR,this.body,.15,.52,-.4);this.armL=add(g.armL,this.body,-.15,.52,.3);this.armR=add(g.armR,this.body,.15,.52,.3)}
    else{Rig.build(this,g,w);
      this.fm=new THREE.Mesh(faceGeo(look,this.ex='calma',this.dq),this.fmat=spray(this.mat.clone()));this.fmat.emissive=this.mat.emissive;this.fm.scale.x=w;this.hd.add(this.fm);
      if(look.grill&&!look.mask){this.gs=new THREE.Sprite(Actor.gsm||(Actor.gsm=new THREE.SpriteMaterial({map:Actor.star(),color:'#fff3c4',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));this.hd.add(this.gs)}
      this.hand=new THREE.Group();this.hand.position.set(REAL?-.118:0,REAL?-.105:-.06,REAL?.034:.08);this.hand.rotation.x=1.35;this.wriR.add(this.hand);if(look.w)this.setWeapon(look.w);
      if(look.shield)this.shield=add(weaponGeo('escudo'),this.elbL,0,-.4+RY.elb,.1);if(look.moto){add(motoGeo(),this.body,0,0,0);this.moto=1}}
    this.body.scale.setScalar(look.scale||1);this.t=Math.random()*9;this.atk=0;this.pose='idle';this.face=0;this.hurt=0;
    const sh=new THREE.Mesh(Actor.shG,Actor.shM);sh.rotation.x=-1.571;sh.position.y=.21;sh.scale.setScalar((look.scale||1)*(look.dog||look.moto?1.25:1));this.root.add(sh)}
  geo(q){const L=this.look,k=this.key&&this.key+'|'+q;if(k&&geoCache[k])return geoCache[k];
    const g=L.obj?{torso:merge([[S.box,'#2e2438',0,.6,0,1.5,1.2,.9],[S.box,'#8fe0ff',0,1.5,.1,1.3,.7,.12,-.2],[S.box,'#ff5a8a',-.4,1.24,.38,.2,.06,.1],[S.box,'#ffd23f',0,1.24,.38,.2,.06,.1],[S.box,'#25d0b5',.4,1.24,.38,.2,.06,.1],[S.cyl,'#c9ccd6',.6,2,0,.03,.8,.03]])}:L.dog?dogGeo(L.dc):humanGeo(L,q);if(!L.obj&&!L.dog){const a=g.armL;for(const k in g)if(k!='armR')g[k]=Rig.skin(g[k],k);g.armR=REAL?Rig.skin(g.armR,'armR',1):Rig.skin(a,'armR')}if(k)geoCache[k]=g;return g}
  // Cambió la calidad: el mismo personaje con más o menos detalle
  detail(){const q=this.dq=OPT.q;if(!this.fm)return;const o=this.g,g=this.g=this.geo(q);for(const[p,k]of this.parts)for(const m of p.children)if(m.geometry===o[k])m.geometry=g[k];
    if(this.own)for(const k in o)o[k].dispose();this.fm.geometry=faceGeo(this.look,this.ex,q)}
  setFace(e){if(e!=this.ex)this.fm.geometry=faceGeo(this.look,this.ex=e,this.dq)}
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
    if(A.fm&&!A.cg){A.setFace(A.pose=='dead'||A.ouch>0||A.stunC?'dolor':A.atk>0||A.spin>0?'bronca':['dance','laugh','wave','brindar'].includes(A.pose)||A.cheer>0||A.talk>0&&Math.sin(t*14)>-.3?'risa':'calma')}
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
    if(k){const g=Actor.pg||(Actor.pg={cig:merge([[S.cyl,'#fff6e2',0,.12,.1,.022,.26,.022],[S.cyl,'#ff7a3c',0,.26,.1,.026,.03,.026]]),papel:merge([[S.box,'#fff6e2',0,.05,.12,.3,.03,.12],[S.cyl,'#7a9a4a',0,.07,.12,.03,.24,.03,0,0,1.571]]),vaso:merge([[taper(.12,.09,.34),'#4a2a20',0,.16,.06],[S.cyl,'#e8c89a',0,.32,.06,.125,.06,.125]]),botella:merge([[S.cyl,'#2f4a2a',0,.12,.06,.1,.5,.1],[S.cyl,'#2f4a2a',0,.46,.06,.045,.24,.045],[S.box,'#e8d8a0',0,.14,.12,.13,.22,.09]])});this.pr=new THREE.Mesh(g[k],Actor.pm||(Actor.pm=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})));this.pr.rotation.x=-1.35;this.hand.add(this.pr)}}
  // Primer plano de subida de nivel: sonrisa con grills, guiño y destello en los accesorios
  wink(){const L=this.look,y=1.27,g=this.cg=new THREE.Group(),sk=L.skin||'#c98a62',M=(ge,c,x,yy,z,a,b,d,rz=0,basic)=>{const m=new THREE.Mesh(ge,basic?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshToonMaterial({color:c,gradientMap:toonGrad}));m.position.set(...hp(x,yy,z));m.scale.set(a*HK,b*HK,d*HK);m.rotation.z=rz;g.add(m);return m};
    this.cl=[M(S.sph,sk,.135,y+.06,.29,.145,.135,.088),M(S.box,'#17131c',.135,y+.045,.38,.22,.03,.02,.1,1)];this.sm=[];
    if(!L.mask){this.sm.push(M(S.sph,'#3a1218',.02,y-.2,.31,.165,.085,.055));const gc=L.grill||'#f4efe4';for(let i=0;i<6;i++){const u=i-2.5;for(const r of[0,1])this.sm.push(M(S.box,gc,.02+u*.049,y-.17-r*.052+u*u*.003,.36,.046,.048,.03))}}
    this.gl=new THREE.Sprite(new THREE.SpriteMaterial({map:Actor.star(),transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));this.gl.scale.setScalar(0);g.add(this.gl);this.hd.add(g);
    const eye=hp(.13,y+.06,.46),chain=[0,.36,.5],cap=hp(0,y+.34,.44),grill=hp(.06,y-.19,.46);this.spots=[L.mask?cap:grill,L.shades?hp(-.14,y+lensY(L)+.01,.46):eye,(L.chain!==0&&!L.uni)?chain:cap]}
  winkAt(t){this.setFace(this.sm.length&&t>.75?'guiño':'risa');const e=(a,b)=>clamp((t-a)/(b-a),0,1),w=t>1.5&&t<2.15?Math.sin(e(1.5,2.15)*Math.PI):0;this.cl.forEach(m=>m.visible=w>.35&&!this.look.shades);this.sm.forEach(m=>m.visible=t>.75);const k=t<1.5?0:t<2.3?1:2,t0=[.95,1.65,2.45][k],q=(t-t0)/.55,s=q>0&&q<1?Math.sin(q*Math.PI):0,p=this.spots[k];this.gl.position.set(p[0],p[1],p[2]);this.gl.scale.setScalar(s*.75);this.gl.material.rotation=t*2.2;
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
