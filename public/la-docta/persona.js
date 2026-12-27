// Personajes ilustrados: piezas modeladas en Blender (modelos.js) que se arman según la pinta de cada uno y se cuelgan del esqueleto de rig.js.
// Cada pieza está dibujada en el espacio de su hueso. Lo que define a la persona: cu (contextura), al (altura), ca (forma de cara) y na (nariz).
// Al que no lo tiene elegido (vecinos, enemigos, partidas viejas) le toca siempre el mismo, según su piel, su pelo y su ropa.
const CUER={f:{n:'Flaco',ax:.222,lx:.1},m:{n:'Medio',ax:.252,lx:.112},p:{n:'Panzón',ax:.29,lx:.142},g:{n:'Grandote',ax:.318,lx:.15}},
  CARA={larga:'Larga',redonda:'Redonda',cuadrada:'Cuadrada',menuda:'Menuda'},NARI={gancho:'Ganchuda',papa:'De papa',chica:'Chiquita',larga:'Caída'},ALTU={b:['Petiso',.92],n:['Normal',1],a:['Alto',1.07]};
const Mod={buf:null,pc:{},
  hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return(h^h>>>15)>>>0},
  // Contextura, cara y nariz de una pinta. Con clase (jugadores) no miran la ropa, que cambia con lo que se pone
  de(L){const s=L.cls?`${L.skin}${L.hairc}`:`${L.skin}${L.hairc}${L.hood}${L.pants}${L.cap}`,h=this.hash(s),w=L.wide||1,el=(a,k)=>a[(h>>>k)%a.length],fem=!L.beard&&!L.must&&(L.fem??['bun','long','trenzas','colita'].includes(L.hair));
    return{cu:CUER[L.cu]?L.cu:L.cls=='pesado'?'g':w>=1.25?'g':w>=1.15?'p':w<=.95?'f':(L.scale||1)>1.4?el(['m','g'],3):fem?el(['f','f','f','m'],3):el(['f','f','f','m','m','p'],3),ca:CARA[L.ca]?L.ca:fem?el(['menuda','menuda','menuda','larga'],7):el(['larga','larga','redonda','cuadrada'],7),na:NARI[L.na]?L.na:fem?el(['chica','chica','gancho'],11):el(['gancho','papa','larga','papa','gancho'],11)}},
  // Una pieza lista para usar: posiciones, normales, normales alisadas para la tinta e índices
  pz(n){if(n in this.pc)return this.pc[n];const gi={gorra_back:Math.PI,gorra_side:.95}[n];if(gi){const c=Math.cos(gi),s=Math.sin(gi),z=CAB[1],R=(A,o)=>{const B=A.slice();for(let i=0;i<A.length;i+=3){const x=A[i],q=A[i+2]-o;B[i]=x*c+q*s;B[i+2]=q*c-x*s+o}return B};return this.pc[n]=this.pz('gorra_flat').map(d=>({...d,P:R(d.P,z),N:R(d.N,0),K:R(d.K,0)}))}
    const D=MODI[n];if(!D)return this.pc[n]=null;if(!this.buf){const s=atob(MODB),b=this.buf=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);this.b=b.buffer}
    return this.pc[n]=D.map(([c,t,r,o,nv,ni])=>{const q=new Int16Array(this.b,o,nv*3),I=new Uint16Array(this.b,o+nv*6,ni),m=new Int8Array(this.b,o+nv*6+ni*2,nv*3),P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),M=new Map();for(let i=0;i<nv*3;i++){P[i]=q[i]/12000;N[i]=m[i]/127}
      for(let i=0;i<nv;i++){const k=(q[i*3]>>2)*4294967296+(q[i*3+1]>>2)*65536+(q[i*3+2]>>2);let a=M.get(k);if(!a)M.set(k,a=[0,0,0,[]]);a[0]+=N[i*3];a[1]+=N[i*3+1];a[2]+=N[i*3+2];a[3].push(i)}
      for(const a of M.values()){const l=Math.hypot(a[0],a[1],a[2])||1;for(const i of a[3]){K[i*3]=a[0]/l;K[i*3+1]=a[1]/l;K[i*3+2]=a[2]/l}}return{c,t,r,P,N,K,I,nv,ni}})},
  // Junta piezas en una geometría. L: [nombre, hueso o función(y)->[a,b,peso de a]]. mir: espejada, para el lado izquierdo
  junta(L,col,mir){const X=[];let V=0,F=0;for(const[n,w,dy=0]of L){const D=this.pz(n);if(!D)continue;for(const d of D){X.push([d,w,dy]);V+=d.nv;F+=d.ni}}
    const P=new Float32Array(V*3),N=new Float32Array(V*3),K=new Float32Array(V*3),C=new Float32Array(V*3),T=new Float32Array(V),I=new Uint16Array(F),J=new Uint16Array(V*4),W=new Float32Array(V*4),c=new THREE.Color();let v=0,f=0;
    for(const[d,w,dy]of X){P.set(d.P,v*3);N.set(d.N,v*3);K.set(d.K,v*3);if(d.t)T.fill(d.t,v,v+d.nv);
      if(d.c[0]=='@'){const[s,k]=d.c.slice(1).split('*');c.set(col[s]||'#888888');if(k)c.multiplyScalar(+k)}else c.set(d.c);
      for(let i=0;i<d.nv;i++){const a=v+i,b=a*3;if(mir){P[b]=-P[b];N[b]=-N[b];K[b]=-K[b]}if(dy)P[b+1]+=dy;C[b]=c.r;C[b+1]=c.g;C[b+2]=c.b;if(w){const[p,q,k]=typeof w=='number'?[w,w,1]:w(P[b+1]);J[a*4]=p;J[a*4+1]=q;W[a*4]=k;W[a*4+1]=1-k}}
      const E=d.I;if(mir)for(let i=0;i<d.ni;i+=3){I[f+i]=E[i]+v;I[f+i+1]=E[i+2]+v;I[f+i+2]=E[i+1]+v}else for(let i=0;i<d.ni;i++)I[f+i]=E[i]+v;v+=d.nv;f+=d.ni}
    const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('nk',K,3);A('color',C,3);A('thin',T,1);if(L.some(l=>l[1])){A('skinIndex',J,4);A('skinWeight',W,4)}g.setIndex(new THREE.BufferAttribute(I,1));return g},
  col(L){const k=(c,x)=>dark(c,x),sk=L.skin||'#c98a62',hd=L.hood||'#c8322f',men=0;return{skin:sk,mano:L.glove||sk,hood:hd,pants:L.pants||'#2f6fc4',shoe:L.uni?'#231d1f':L.shoe||'#e8e2d6',suela:'#e9e0cc',lace:L.fq||L.lace||'#e9e0cc',cuello:L.tq||k(hd,.72),tq:L.tq||'#f4efe4',charre:L.stripe||k(hd,.7),vest:L.vest,stripe:L.stripe||'#f2ead8',chain:L.chain||'#d9a92f',print:L.print||'#ffd23f',bag:L.bag||'#7a5236',hairc:L.hairc||'#241a1c',ojo:L.oj?'#efd97a':'#f3ead6',labio:L.beard||L.must?k(sk,.72):'#'+new THREE.Color(sk).lerp(new THREE.Color('#a8324a'),.5).getHexString(),grill:L.grill||'#efe6d2',mask:L.mask||'#c8322f',cinta:L.hair=='trenzas'||L.hair=='colita'?L.cap||'#c8322f':'#c8322f',cap:L.cap||'#3a3742'}},
  // Las cinco geometrías que espera el esqueleto. d: calidad
  cuerpo(L,d){const{cu,ca,na}=this.de(L),col=this.col(L),g={},b=cu,pb=cu=='f'||cu=='m'?'f':'g',top=L.uni?'uni':L.top||'buzo',tp=top=='camiseta'?'remera':top,ho=top=='campera'?'g':'l',B=RB.indexOf.bind(RB),T=B('torso'),X=B('chest'),H=B('head');
    const tw=y=>{const k=1-smo(.1,.52,y);return[T,X,k]},cw=y=>{const k=smo(.2,.42,y);return[H,X,k]},rl=[];
    rl.push(['pel_'+b,T],['t_'+tp+'_'+b,tw]);if(top=='camiseta')rl.push(['rayas_'+b,tw]);
    if(L.uni){if(L.vest)rl.push(['chaleco_'+b,tw]);else rl.push(['placa_'+b,tw])}else{if(L.chain!==0&&L.pend!='no')rl.push([`cad_${L.pend||'gruesa'}_${ho}_${b}`,tw]);if(L.print)rl.push([`print_${ho}_${b}`,tw])}if(L.bag)rl.push([`mochila_${ho}_${b}`,tw]);
    // cabeza
    const nb=rl.reduce((s,r)=>s+(this.pz(r[0])||[]).reduce((q,d)=>q+d.ni,0),0),h=L.hat,on=h&&h!='none';rl.push(['cue',cw],['h_'+ca,H]);if(!L.mask||L.oj)rl.push([`n_${na}_${ca}`,H]);if(L.shades)rl.push(['lentes',H]);else rl.push(['o_'+ca,H]);if(L.mask)rl.push(['barbijo_'+ca,H]);else{if(L.beard)rl.push(['barba_'+ca,H]);if(L.must||L.beard&&ca!='menuda')rl.push(['bigote_'+ca,H])}
    let p=L.cresta?'cresta':L.hair||'short';if(on&&h!='vincha'&&h!='corona'&&(p=='afro'||p=='rulos'||p=='bun'||p=='mohawk'||p=='short'||p=='cresta'))p=p=='afro'||p=='rulos'?'rulosg':'rapado';if(p!='bald'){if(p=='rulosg')rl.push(['pelo_rapado',H],['pelo_patillas',H]);else rl.push(['pelo_'+p,H])}
    if(on)rl.push(['gorra_'+(h=='back'||h=='side'?h:h),H]);
    g.torso=this.junta(rl,col);g.torso.userData.nb=nb;
    const lg=L.uni?'uni':L.legs||'ancho',ft=L.uni?'borcego':L.feet||'gordas';for(const[k,m]of[['legL',1],['legR',0]]){const q=B(k),kw=y=>{const e=smo(-RY.knee-.1,-RY.knee+.1,y);return[q,q+1,e]};g[k]=this.junta([[`p_${lg}_${pb}`,kw],[`z_${ft}_${pb}`,q+2],...L.uni?[['cana_'+pb,q+1]]:[]],col,m)}
    for(const[k,m]of[['armL',1],['armR',0]]){const q=B(k),aw=y=>{const e=smo(-RY.elb-.085,-RY.elb+.085,y);return[q,q+1,e]};g[k]=this.junta([[`b_${tp}_${b}`,aw],[`m_${m||!(L.w||L.cls)?'abierta':'puno'}_${b}`,q+2]],col,m)}
    return g},
  // Una cosa suelta hecha con piezas (tabla de skate, ruedas): malla con su tinta
  cosa(n,col){const g=this.junta([[n,0]],col),m=new THREE.Mesh(g,this.mt||(this.mt=pintura(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:bleGrad}))));m.castShadow=true;m.add(new THREE.Mesh(g,inkCar));return m},
  // El gesto va aparte porque cambia: párpados, cejas y boca. Con lentes o barbijo se ve lo que queda libre
  fc:new Map(),
  cara(L,e){const{ca}=this.de(L),k=[ca,e,L.skin,L.hairc,L.grill,L.mask?1:0,L.shades?1:0,L.beard||L.must?1:0].join();let g=this.fc.get(k);if(g)return g;const col=this.col(L),D=this.pz(`g_${e}_${ca}`),li=[[`g_${e}_${ca}`,0]];if(L.grill&&(e=='calma'||e=='guiño')&&!L.mask)li.push(['diente_'+ca,0]);
    // con barbijo quedan solo los ojos y las cejas; con lentes, solo la boca y las cejas
    const ok=d=>{const y=(()=>{let s=0;for(let i=0;i<d.nv;i++)s+=d.P[i*3+1];return s/d.nv})();return!(L.mask&&y<CAB[0]-.05||L.shades&&y>CAB[0]-.05&&d.c.startsWith('@skin'))};const kp=this.pc[`g_${e}_${ca}`];this.pc[`g_${e}_${ca}`]=D.filter(ok);g=this.junta(li,col);this.pc[`g_${e}_${ca}`]=kp;g.userData.keep=1;if(this.fc.size>400)this.fc.clear();this.fc.set(k,g);return g}};
// Pintas armadas para arrancar y la parte del creador que elige el cuerpo. La misma lista sale en las dos peluquerías y en la ventana Personaje (gratis).
const PINTA=[['El Flaco',{cu:'f',al:'a',ca:'larga',na:'gancho',hair:'long',hairc:'#a8502a',skin:'#dba47c',hood:'#8a3a3e',pants:'#6a5a4a',shoe:'#e8c23a',cap:'#3a3742',hat:'none',must:1,top:'campera'}],
  ['La Chiqui',{cu:'f',al:'b',ca:'menuda',na:'chica',hair:'afro',hairc:'#241a1c',skin:'#a5673f',hood:'#2f8a7c',pants:'#2a2a3a',shoe:'#e8e2d6',cap:'#ff9a3c',hat:'none',top:'campera',legs:'cargo',feet:'botas'}],
  ['El Gordo',{cu:'p',al:'n',ca:'redonda',na:'papa',hair:'bald',hairc:'#8a8790',skin:'#f0c4a0',hood:'#7a2a34',pants:'#4a6a8a',shoe:'#3a2a24',cap:'#3a3742',hat:'none',must:1,shades:1,top:'remera'}],
  ['El Mole',{cu:'g',al:'a',ca:'cuadrada',na:'papa',hair:'short',hairc:'#241a1c',skin:'#7a4a30',hood:'#3a3f56',pants:'#8a8790',shoe:'#c8322f',cap:'#c8322f',hat:'back',beard:1,legs:'jog'}],
  ['La Punky',{cu:'m',al:'n',ca:'menuda',na:'gancho',hair:'mohawk',hairc:'#25d0b5',skin:'#f0c4a0',hood:'#2b2631',pants:'#5a2a6a',shoe:'#2b2631',cap:'#3a3742',hat:'none',print:'#ff5a8a',top:'remera',feet:'botas'}]];
Mod.OP=[['cu','Contextura',Object.fromEntries(Object.entries(CUER).map(([k,v])=>[k,v.n]))],['al','Altura',Object.fromEntries(Object.entries(ALTU).map(([k,v])=>[k,v[0]]))],['ca','Cara',CARA],['na','Nariz',NARI]];
Mod.ui=(l,at)=>{const d=Mod.de(l);return Mod.OP.map(([k,t,o])=>`<h3>${t}</h3><div class="row">${Object.entries(o).map(([v,n])=>`<button class="ch ${(l[k]||d[k]||'n')==v?'on':''}" ${at(k,v)}>${n}</button>`).join('')}</div>`).join('')};
Mod.mio=()=>Mod.ui({...P.look,cls:P.cls},(k,v)=>`data-cu="${k}:${v}"`)+`<h3>Bigote</h3><div class="row"><button class="ch ${P.look.must?'on':''}" data-cu="must:1">Con bigote</button><button class="ch ${P.look.must?'':'on'}" data-cu="must:0">Sin bigote</button></div>`;
addEventListener('click',e=>{const b=e.target.closest?.('[data-cu]');if(!b||mode!='play')return;const[k,v]=b.dataset.cu.split(':'),o=Mod.OP.find(o=>o[0]==k);if(k!='must'&&!(o&&o[2][v]))return;P.look={...P.look,[k]:k=='must'?+v:v};rebuild();puff(me.x,1.2,me.z,'#fff3dc',10,1.6,1.2,.5);AU.fx('ok');save();ui.draw()});
addEventListener('load',()=>{WIN.cuerpo=()=>['Tu cuerpo',`<p>Lo ves al toque y lo cambiás gratis cuando quieras.</p>${Mod.mio()}`]});
// Luz de dos tonos con el borde apenas pintado a mano, y tinta que se afina de cerca y no desaparece de lejos
const bleGrad=(()=>{const n=128,d=new Uint8Array(n*4),A=[104,86,128],B=[255,250,240];for(let i=0;i<n;i++){const x=i/(n-1)*2-1,k=Math.min(1,Math.max(0,(x-.02)/.13)),e=k*k*(3-2*k),l=Math.min(1,Math.max(0,(x+.9)/.9))*.16;for(let q=0;q<3;q++)d[i*4+q]=A[q]*(.86+l)+(B[q]-A[q]*(.86+l))*e;d[i*4+3]=255}const t=new THREE.DataTexture(d,n,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const pintura=m=>{m.onBeforeCompile=s=>{const v='#include <common>\nvarying vec3 vSp;';s.vertexShader=s.vertexShader.replace('#include <common>',v).replace('#include <begin_vertex>','#include <begin_vertex>\nvSp=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',v+`
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   // el borde de la sombra tiembla un poco, como pincel
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 q=vSp*vec3(13.,9.,13.);normal=normalize(normal+(vec3(n3(q),n3(q+31.),n3(q+57.))-.5)*.26);}')
   .replace('#include <opaque_fragment>',`{float a=n3(vSp*7.),b=n3(vSp*31.);outgoingLight*=.8+.13*a-.07*step(.74,b);float l=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(vec3(l),outgoingLight,1.02);}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'pintura';return m};
const tinta=()=>{const m=new THREE.MeshBasicMaterial({color:0x17100f,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float thin;attribute vec3 nk;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float dc=distance(cameraPosition,(modelMatrix*vec4(0.,.6,0.,1.)).xyz);transformed+=nk*(1.-thin)*min(.05,.0125+.0012*dc)*(1.+.42*sin(dot(position,vec3(17.,11.,23.)))+.2*sin(dot(position,vec3(-41.,33.,9.))));}');
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=projectionMatrix*vec4(mvPosition.xyz-normalize(-mvPosition.xyz)*.03,1.);gl_Position.z=q.z/q.w*gl_Position.w;}')};m.customProgramCacheKey=()=>'tinta';return m};
const inkPer=tinta(),inkCar=tinta();
