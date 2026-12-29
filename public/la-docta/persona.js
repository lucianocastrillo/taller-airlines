// Personajes ilustrados: piezas modeladas en Blender (modelos.js) que se arman según la pinta de cada uno y se cuelgan del esqueleto de rig.js.
// Cada pieza está dibujada en el espacio de su hueso. Lo que define a la persona: cu (contextura), al (altura), ca (forma de cara) y na (nariz).
// Al que no lo tiene elegido (vecinos, enemigos, partidas viejas) le toca siempre el mismo, según su piel, su pelo y su ropa.
const CUER={f:{n:'Flaco',ax:.222,lx:.1},m:{n:'Medio',ax:.252,lx:.112},p:{n:'Panzón',ax:.29,lx:.142},g:{n:'Grandote',ax:.318,lx:.15}},
  CARA={larga:'Larga',redonda:'Redonda',cuadrada:'Cuadrada',menuda:'Menuda'},NARI={gancho:'Ganchuda',papa:'De papa',chica:'Chiquita',larga:'Caída'},ALTU={b:['Petiso',.92],n:['Normal',1],a:['Alto',1.07]};
const PATS=['liso','rayas','cuadros','camu','lunares','leopardo','batik','finas','calaveras','llamas'];
// Lompas: todos los largos caen anchos y rectos desde la cadera, bien oxford, y tapan la zapatilla. Se ensancha el modelo que ya hay
// hasta el ancho pedido en cada altura, así las costuras y los agujeros van con la tela. W: medio ancho a cada altura (de costado, de frente a atrás)
const Lompa={
  // hombro: más bajo y metido hacia el cuerpo, para que la manga nazca del torso y no parezca una bola pegada
  ho(x,y,z){const e=smo(-.34,-.02,y);return[x*(1-.13*e),y-.035*e-Math.max(0,y)*.35,z*(1-.12*e)]},
  Y:[.1,0,-.2,-.4,-.6,-.8,-1,-1.2],R:{},
  W:{ancho:[[.08,.105,.135,.145,.155,.17,.19,.215],[.1,.135,.155,.16,.165,.185,.215,.26]],jog:[[.08,.11,.142,.152,.158,.166,.176,.186],[.1,.135,.16,.166,.17,.18,.2,.232]],
    chupin:[[.075,.1,.125,.13,.135,.142,.152,.165],[.095,.125,.145,.146,.148,.158,.176,.205]],roto:[[.08,.105,.132,.138,.144,.154,.168,.185],[.1,.13,.15,.153,.157,.17,.192,.226]],uni:[[.075,.095,.12,.122,.122,.125,.12,.1],[.095,.12,.135,.135,.133,.135,.125,.11]]},
  li(A,y){const Y=this.Y;if(y>=Y[0])return A[0];for(let i=1;i<Y.length;i++)if(y>=Y[i])return A[i]+(A[i-1]-A[i])*(y-Y[i])/(Y[i-1]-Y[i]);return A[Y.length-1]},
  // ancho que ya tiene el modelo en cada altura
  base(n){if(this.R[n])return this.R[n];const X=this.Y.map(()=>.02),Z=X.slice();for(const d of Mod.pz(n)||[])for(let i=0;i<d.nv;i++){const y=d.P[i*3+1];this.Y.forEach((q,j)=>{if(Math.abs(y-q)<.075){X[j]=Math.max(X[j],Math.abs(d.P[i*3]));Z[j]=Math.max(Z[j],Math.abs(d.P[i*3+2]))}})}return this.R[n]=[X,Z]},
  tf(k,b,m){const w=this.W[k];if(!w)return null;const B=this.base(`p_${k}_${b}`),g=b=='g'?1.2:1,s=m?-1:1;return(x,y,z)=>{const c=smo(-.25,-1.2,y),h=k=='uni'?1:1+.07*smo(.02,-.3,y)+.13*c,kx=clamp(this.li(w[0],y)*g*h/this.li(B[0],y),1,3.9),kz=clamp(this.li(w[1],y)*g*h/this.li(B[1],y),1,3.9),a=Math.atan2(z,x),f=1+.045*c*Math.sin(a*5+m*2)+.02*c*Math.sin(a*9+y*7),X=x*kx*f;
    // para adentro crece menos, así las piernas no se pisan
    return[X*s<0?X*(1-.2*smo(.1,-.3,y)):X,k=='jog'?y<-1.06?-1.06+(y+1.06)*.45:y:y<-1.05?y-.025*c:y,z*kz*f+.012*c]}}};
const Mod={buf:null,pc:{},
  hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return(h^h>>>15)>>>0},
  // Contextura, cara y nariz de una pinta. Con clase (jugadores) no miran la ropa, que cambia con lo que se pone
  de(L){const s=L.cls?`${L.skin}${L.hairc}`:`${L.skin}${L.hairc}${L.hood}${L.pants}${L.cap}`,h=this.hash(s),w=L.wide||1,el=(a,k)=>a[(h>>>k)%a.length],fem=!L.beard&&!L.must&&(L.fem??['bun','long','trenzas','colita'].includes(L.hair));
    return{fem,cu:CUER[L.cu]?L.cu:L.cls=='pesado'?'g':w>=1.25?'g':w>=1.15?'p':w<=.95?'f':(L.scale||1)>1.4?el(['m','g'],3):fem?el(['f','f','f','m'],3):el(['f','f','f','m','m','p'],3),ca:CARA[L.ca]?L.ca:fem?el(['menuda','menuda','menuda','larga'],7):el(['larga','larga','redonda','cuadrada'],7),na:NARI[L.na]?L.na:fem?el(['chica','chica','gancho'],11):el(['gancho','papa','larga','papa','gancho'],11)}},
  // Una pieza lista para usar: posiciones, normales, normales alisadas para la tinta e índices
  pz(n){if(n in this.pc)return this.pc[n];const gi={gorra_back:Math.PI,gorra_side:.95}[n];if(gi){const c=Math.cos(gi),s=Math.sin(gi),z=CAB[1],R=(A,o)=>{const B=A.slice();for(let i=0;i<A.length;i+=3){const x=A[i],q=A[i+2]-o;B[i]=x*c+q*s;B[i+2]=q*c-x*s+o}return B};return this.pc[n]=this.pz('gorra_flat').map(d=>({...d,P:R(d.P,z),N:R(d.N,0),K:R(d.K,0)}))}
    const pm=n.startsWith('pm')&&typeof MODM!='undefined'&&MODM[n],D=pm||MODI[n];if(!D)return this.pc[n]=null;const bu=x=>{const s=atob(x),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer};const bf=pm?this.b3||(this.b3=bu(MODMB)):this.b||(this.b=bu(MODB));
    return this.pc[n]=D.map(([c,t,r,o,nv,ni])=>{const q=new Int16Array(bf,o,nv*3),I=new Uint16Array(bf,o+nv*6,ni),m=new Int8Array(bf,o+nv*6+ni*2,nv*3),P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),M=new Map();for(let i=0;i<nv*3;i++){P[i]=q[i]/12000;N[i]=m[i]/127}
      for(let i=0;i<nv;i++){const k=(q[i*3]>>2)*4294967296+(q[i*3+1]>>2)*65536+(q[i*3+2]>>2);let a=M.get(k);if(!a)M.set(k,a=[0,0,0,[]]);a[0]+=N[i*3];a[1]+=N[i*3+1];a[2]+=N[i*3+2];a[3].push(i)}
      for(const a of M.values()){const l=Math.hypot(a[0],a[1],a[2])||1;for(const i of a[3]){K[i*3]=a[0]/l;K[i*3+1]=a[1]/l;K[i*3+2]=a[2]/l}}return{c,t,r,P,N,K,I,nv,ni}})},
  // Junta piezas en una geometría. L: [nombre, hueso o función(y)->[a,b,peso de a]]. mir: espejada, para el lado izquierdo
  junta(L,col,mir,tt){const LK0=col._L||{},dd=LK0.ded?new THREE.Color(LK0.ded):0,h2=LK0.hc2&&LK0.hm?new THREE.Color(LK0.hc2):0,hm=LK0.hm,TP=[PATS.indexOf(LK0.tp),LK0.tc],LP=[PATS.indexOf(LK0.lp),LK0.lc];const X=[];let V=0,F=0;for(const[n,w,tf,no]of L){const D=this.pz(n);if(!D)continue;for(const d of D){if(no&&no(d))continue;X.push([d,w,tf,tt&&d.c.startsWith('@skin')&&(!tt.p||tt.p==n)]);V+=d.nv;F+=d.ni}}
    const P=new Float32Array(V*3),N=new Float32Array(V*3),K=new Float32Array(V*3),C=new Float32Array(V*3),T=new Float32Array(V),I=new Uint16Array(F),J=new Uint16Array(V*4),W=new Float32Array(V*4),U=new Float32Array(V*4),Q=new Uint8Array(V),c=new THREE.Color(),c2=new THREE.Color();let v=0,f=0,ih=0;
    for(const[d,w,tf,ta]of X){P.set(d.P,v*3);N.set(d.N,v*3);K.set(d.K,v*3);if(d.T)T.set(d.T,v);else if(d.t)T.fill(d.t,v,v+d.nv);Q.fill(PIEL.id(d.c,L.find(l=>this.pz(l[0])?.includes(d))?.[0]||'',LK0),v,v+d.nv);
      if(d.c[0]=='@'){const[s,k]=d.c.slice(1).split('*');c.set(col[s]||'#888888');if(k)c.multiplyScalar(+k)}else c.set(d.c);
      const hr=h2&&d.c.startsWith('@hairc'),pt=d.c.startsWith('@hood')?TP:d.c.startsWith('@pants')?LP:0,up=pt&&pt[0]>0;if(up)c2.set(pt[1]||'#17131c');if(ta)c2.set(tt.c);if(hr)ih++;const mech=hr&&hm=='mechas'&&ih%3==0;
      for(let i=0;i<d.nv;i++){const a=v+i,b=a*3;if(mir){P[b]=-P[b];N[b]=-N[b];K[b]=-K[b]}if(tf){const q=tf(P[b],P[b+1],P[b+2],d);if(q){P[b]=q[0];P[b+1]=q[1];P[b+2]=q[2]}}C[b]=c.r;C[b+1]=c.g;C[b+2]=c.b;if(d.Z){const q=1-d.Z[i]*.62;C[b]*=q*.98+.02;C[b+1]*=q;C[b+2]*=q*.92+.08}if(dd&&d.Y){const q=d.Y[i];C[b]+=(dd.r-c.r)*q;C[b+1]+=(dd.g-c.g)*q;C[b+2]+=(dd.b-c.b)*q}if(d.X){const q=1-d.X[i]*.86;C[b]*=q;C[b+1]*=q;C[b+2]*=q}if(up){U[a*4]=c2.r;U[a*4+1]=c2.g;U[a*4+2]=c2.b;U[a*4+3]=pt[0]}else if(ta){U[a*4]=c2.r;U[a*4+1]=c2.g;U[a*4+2]=c2.b;U[a*4+3]=tt.n}
        if(hr){const y=P[b+1]-CAB[0],k=mech?1:hm=='puntas'?(ih>1?1-smo(-.3,.02,y):0)+(LK0.hair=='mohawk'||LK0.hair=='puas'||LK0.hair=='jopo'||LK0.hair=='afro'||LK0.hair=='rulos'?smo(.2,.34,y):0):hm=='raiz'?smo(.02,.2,y):hm=='mitad'?smo(-.012,.012,P[b]):hm=='mechas'&&ih==1?smo(.55,.8,Math.sin(Math.atan2(P[b],P[b+2])*9)):0;if(k>0){C[b]+=(h2.r*C[b]/Math.max(c.r,.001)*0+h2.r-C[b])*Math.min(1,k);C[b+1]+=(h2.g-C[b+1])*Math.min(1,k);C[b+2]+=(h2.b-C[b+2])*Math.min(1,k)}}if(w){const[p,q,k]=typeof w=='number'?[w,w,1]:w(P[b+1],P[b]);J[a*4]=p;J[a*4+1]=q;W[a*4]=k;W[a*4+1]=1-k}}
      if(d.c=='@iris')PIEL.iris(d,P,U,v);const E=d.I;if(mir)for(let i=0;i<d.ni;i+=3){I[f+i]=E[i]+v;I[f+i+1]=E[i+2]+v;I[f+i+2]=E[i+1]+v}else for(let i=0;i<d.ni;i++)I[f+i]=E[i]+v;v+=d.nv;f+=d.ni}
    const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('nk',K,3);A('color',C,3);A('thin',T,1);A('pt',U,4);g.setAttribute('mq',new THREE.BufferAttribute(Q,1));if(L.some(l=>l[1])){A('skinIndex',J,4);A('skinWeight',W,4)}g.setIndex(new THREE.BufferAttribute(I,1));return g},
  col(L){const k=(c,x)=>dark(c,x),sk=L.skin||'#c98a62',hd=L.hood||'#c8322f',mz=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString(),lb=L.beard||L.must?k(sk,.72):mz(sk,'#a8324a',.5),del=L.ojo=='d';
    return{_L:L,skin:sk,mano:L.glove||sk,hood:hd,pants:L.pants||'#2f6fc4',shoe:L.uni?'#231d1f':L.shoe||'#e8e2d6',suela:'#e9e0cc',lace:L.fq||L.lace||'#e9e0cc',cuello:L.tq||k(hd,.72),tq:L.tq||'#f4efe4',charre:L.stripe||k(hd,.7),vest:L.vest,stripe:L.stripe||'#f2ead8',chain:L.chain||'#d9a92f',print:L.print||'#ffd23f',bag:L.bag||'#7a5236',hairc:L.hairc||'#241a1c',ceja:L.cec||L.hairc||'#241a1c',ojo:L.oj?'#efd97a':'#f3ead6',iris:L.ic||(L.oj?'#8a7a2a':'#4a2e1e'),oje:del?'#1b1518':k(sk,.66),oje2:del?'#1b1518':k(sk,.85),parp:L.omb||k(sk,.86),parp2:L.omb||k(sk,.9),labio:L.lab||lb,labiop:L.lab||mz(sk,'#b8485a',.42),grill:L.grill||'#efe6d2',mask:L.mask||'#c8322f',cinta:L.hair=='trenzas'||L.hair=='colita'||L.hair=='dosrod'?L.cap||'#c8322f':'#c8322f',cap:L.cap||'#3a3742',intp:L.ip||'#efe8da',calza:L.cz||k(sk,1),pint:L.pin||'#17131c',metal:L.oro?'#e0b43a':'#cfd3dc',sombra:mz(sk,L.hairc||'#241a1c',.34),band:L.ban||'#c8322f',rin:L.rin||'#17131c',cinto:L.cin||'#3a2418',hebi:'#cfc9b8'}},
  // Las cinco geometrías que espera el esqueleto. d: calidad
  cuerpo(L,d){const{cu,ca,na}=this.de(L),col=this.col(L),g={},b=cu,pb=cu=='f'||cu=='m'?'f':'g',top=L.uni?'uni':L.top||'buzo',tp=top=='camiseta'?'remera':top=='musculosa'||top=='pelado'&&this.de(L).fem?'musc':top,ho=top=='campera'?'g':'l',B=RB.indexOf.bind(RB),T=B('torso'),X=B('chest'),H=B('head');
    const tw=y=>{const k=1-smo(.1,.52,y);return[T,X,k]},cw=y=>{const k=smo(.2,.42,y);return[H,X,k]},gr=top=='campera'||top=='cuero'||top=='camisa'?'g':'l',ab=top=='cuero'||top=='camisa',LJ=B('legL'),RJ=B('legR'),pw=(y,x)=>[T,x>0?RJ:LJ,1-smo(-.02,.34,-y+.02)*smo(-.02,.09,Math.abs(x))*.8],rl=[],
      // el ruedo se abre un poco para que no asome el pantalón
      tf0=tp=='musc'||tp=='remera'||tp=='camisa'||tp=='buzo'?(x,y,z)=>{const k=1+.03*(1-smo(.0,.3,y));return[x*k,y,z*k]}:null;
    {const pel=tp=='pelado',tP=pel?(x,y,z)=>{const k=mix(1,b=='p'?.98:.8,smo(-.02,.13,y));return[x*k,y,z*k]}:null,elas=['jog','short','pollera'].includes(L.legs),mete=['remera','musc'].includes(tp),tM=mete?(x,y,z)=>{const k=mix(.45,1,smo(.1,.17,y));return[x*k,Math.max(y,.08),z*k]}:tf0;
      rl.push(['pel_'+b,T,tP],['t_'+tp+'_'+b,tw,tM]);if(top=='camiseta')rl.push(['rayas_'+b,tw,tM]);if(!L.uni&&(mete||pel))rl.push([(elas?'elas_':'cinto_')+b,T,tP])}if(!L.uni&&L.legs=='pollera')rl.push(['pol_'+b,pw]);
    if(L.uni){if(L.vest)rl.push(['chaleco_'+b,tw]);else rl.push(['placa_'+b,tw])}else{if(L.chain!==0&&L.pend!='no')rl.push([`cad_${L.pend||'gruesa'}_${ab?'l':ho}_${b}`,tw]);if(L.print&&tp!='pelado')rl.push([`${{calavera:'pcal',estrella:'pest',rayo:'pray'}[L.pr]||'print'}_${ab?'l':ho}_${b}`,tw])}
    if(L.bag)rl.push([`${L.bt=='funda'?'funda':'mochila'}_${gr}_${b}`,tw]);if(L.rin)rl.push([`rin_${gr}_${b}`,tw]);if(L.cad)rl.push(['cadp_'+b,T]);
    // cabeza
    const nb=rl.reduce((s,r)=>s+(this.pz(r[0])||[]).reduce((q,d)=>q+d.ni,0),0),h=L.hat,on=h&&h!='none',ox=OJOX[ca],ke={g:1.24,c:.8}[L.ojo]||1,ko=({g:1.55,c:.76}[L.ore]||1)*Forma.oreja(L),ef=(x,y,z)=>{const s=x<0?-1:1;return[s*ox[0]+(x-s*ox[0])*ke,ox[1]+(y-ox[1])*ke,ox[2]+(z-ox[2])*(ke>1?1.06:.96)]},rf=(x,y,z)=>{const s=x<0?-1:1;return[s*ox[3]+(x-s*ox[3])*ko,ox[4]+(y-ox[4])*ko,ox[5]+(z-ox[5])*ko]};
    rl.push(['cue',cw],['h_'+ca,H]);if(h!='capucha')rl.push(['or_'+ca,H,ko!=1&&rf]);const nf=Forma.nariz(L);if(!L.mask||L.oj)rl.push([`n_${na}_${ca}`,H,nf]);if(L.shades)rl.push(['lentes',H]);else rl.push(['o_'+ca,H,ke!=1&&ef]);if(L.cej=='u')rl.push(['uniceja_'+ca,H]);
    for(const m of(L.mk||'').split(','))if(m&&!(L.shades&&(m=='metal'||m=='antifaz')))rl.push([`m_${m}_${ca}`,H]);for(const m of(L.px||'').split(','))if(m&&!(L.mask&&(m=='septum'||m=='labio'||m=='mejilla'))&&!(h=='capucha'&&['argolla','expansor','tachitas'].includes(m)))rl.push([m=='septum'?`x_septum_${na}_${ca}`:`x_${m}_${ca}`,H,m=='septum'?nf:0]);
    if(L.col)rl.push(['collar',cw]);if(L.ban)rl.push(['bandana',X]);
    const bb=L.bb||(L.beard?'x':''),mu=L.mu||(L.must||L.beard&&!L.bb&&ca!='menuda'?'x':'');if(L.mask)rl.push(['barbijo_'+ca,H]);else{if(bb)rl.push([bb=='x'?'barba_'+ca:`barba_${bb}_${ca}`,H]);if(mu)rl.push([mu=='x'?'bigote_'+ca:`bigote_${mu}_${ca}`,H])}
    let p=L.cresta?'cresta':L.hair||'short';const tapa=on&&h!='vincha'&&h!='corona';if(p!='bald'){if(tapa){if(h!='capucha')rl.push([MODI['pelo_'+p+'_g']?'pelo_'+p+'_g':p=='rapado'?'pelo_rapado':'pelo_g',H])}else rl.push(['pelo_'+p,H])}
    if(on)rl.push(['gorra_'+h,H]);
    {const t=Tat.de(L,'tcu',2,0);g.torso=this.junta(rl,col,0,t&&{...t,p:'cue'})}g.torso.userData.nb=nb;
    const lg=L.uni?'uni':L.legs=='pollera'?'calza':L.legs||'ancho',ft=L.uni?'borcego':L.feet||'gordas';for(const[k,m]of[['legL',1],['legR',0]]){const q=B(k),kw=y=>{const e=smo(-RY.knee-.1,-RY.knee+.1,y);return[q,q+1,e]};g[k]=this.junta([[`p_${lg}_${pb}`,kw,Lompa.tf(lg,pb,m)],[`z_${ft}_${pb}`,q+2],...L.uni?[['cana_'+pb,q+1]]:ft=='borce'?[['zcana_'+pb,q+1]]:[]],col,m,Tat.de(L,m?'tpi':'tpd',1,m?0:1))}
    for(const k of['armL','armR'])g[k]=this.brazo1(L,k);
    return g},
  // Un brazo con su mano. mp: pose de la mano, si no es la de siempre
  brazo1(L,k){const m=k=='armL'?1:0,b=this.de(L).cu,col=this.col(L),top=L.uni?'uni':L.top||'buzo',tp=top=='camiseta'?'remera':top=='musculosa'||top=='pelado'&&this.de(L).fem?'musc':top,q=RB.indexOf(k),aw=y=>{const e=smo(-RY.elb-.085,-RY.elb+.085,y);return[q,q+1,e]};return this.junta([[`b_${tp}_${b}`,aw,Lompa.ho],[`m_${this.mp||(m||!(L.w||L.cls)?'abierta':'puno')}_${b}`,q+2],...L.mun?[['mun_'+b,q+1]]:[]],col,m,Tat.de(L,m?'tbi':'tbd',0,m?0:1))},
  // Una cosa suelta hecha con piezas (tabla de skate, ruedas): malla con su tinta
  cosa(n,col){const g=this.junta([[n,0]],col),m=new THREE.Mesh(g,this.mt||(this.mt=pintura(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:perGrad}))));m.castShadow=true;m.add(new THREE.Mesh(g,inkCar));return m},
  // El gesto va aparte porque cambia: párpados, cejas y boca. Con lentes o barbijo se ve lo que queda libre
  fc:new Map(),
  cara(L,e){const{ca}=this.de(L),k=[ca,e,L.skin,L.hairc,L.cec,L.grill,L.mask?1:0,L.shades?1:0,L.beard||L.must?1:0,L.ojo,L.cej,L.lab,L.la,L.die,L.omb].join();let g=this.fc.get(k);if(g)return g;const col=this.col(L),q0=e=='calma'||e=='guiño',ox=OJOX[ca],ke={g:1.24,c:.8}[L.ojo]||1,kc={f:.5,g:1.55}[L.cej]||1,cy=CAB[0]-.05,
      my=d=>d.my??(d.my=(()=>{let s=0;for(let i=0;i<d.nv;i++)s+=d.P[i*3+1];return s/d.nv})()),
      // con barbijo quedan solo los ojos y las cejas; con lentes, solo la boca y las cejas
      no=d=>L.mask&&my(d)<cy||L.shades&&my(d)>cy&&d.c.startsWith('@parp')||L.cej=='s'&&d.c=='@ceja',tf=(x,y,z,d)=>{if(ke!=1&&d.c.startsWith('@parp')){const s=x<0?-1:1;return[s*ox[0]+(x-s*ox[0])*ke,ox[1]+(y-ox[1])*ke,ox[2]+(z-ox[2])*(ke>1?1.07:.96)]}if(d.c=='@ceja'){const m=my(d);return[x,m+(y-m)*kc+(ke>1?.012:0),z+(kc>1?.004:0)]}return null};
    const li=[[`g_${e}_${ca}`,0,tf,no]];if(q0&&!L.mask){if(L.la=='g'||L.lab)li.push(['labios_'+ca,0]);if(L.grill||L.die)li.push(['diente_'+ca,0])}g=this.junta(li,col);g.userData.keep=1;if(this.fc.size>400)this.fc.clear();this.fc.set(k,g);return g}};
// Pintas armadas para arrancar y la parte del creador que elige el cuerpo. La misma lista sale en las dos peluquerías y en la ventana Personaje (gratis).
const PINTA=[['El Flaco',{cu:'f',al:'a',ca:'larga',na:'gancho',hair:'long',hairc:'#a8502a',skin:'#dba47c',hood:'#8a3a3e',pants:'#6a5a4a',shoe:'#e8c23a',cap:'#3a3742',hat:'none',mu:'manubrio',top:'campera'}],
  ['La Punky',{cu:'f',al:'n',ca:'menuda',na:'gancho',hair:'puas',hairc:'#17131c',hc2:'#c8f542',hm:'puntas',skin:'#f0c4a0',hood:'#1f1b1f',ip:'#c8322f',pants:'#c8322f',lp:'cuadros',lc:'#17131c',cz:'#17131c',legs:'pollera',shoe:'#17131c',cap:'#3a3742',hat:'none',top:'cuero',feet:'borce',ojo:'d',px:'septum,ceja,tachitas',col:1,mun:1,cad:1,lab:'#7a1630'}],
  ['El Metalero',{cu:'g',al:'a',ca:'cuadrada',na:'papa',hair:'metalero',hairc:'#241a1c',bb:'larga',skin:'#c98a62',hood:'#17131c',print:'#efe8da',pr:'calavera',pants:'#17131c',shoe:'#2a2022',cap:'#17131c',hat:'none',top:'remera',legs:'chupin',feet:'borce',mun:1,cad:1,bag:'#2a2022',bt:'funda'}],
  ['El Rolinga',{cu:'f',al:'n',ca:'larga',na:'larga',hair:'rolinga',hairc:'#241a1c',skin:'#dba47c',hood:'#c8322f',tp:'cuadros',tc:'#17131c',ip:'#efe8da',pants:'#3f5a7a',shoe:'#efe8da',cap:'#c8322f',hat:'none',top:'camisa',legs:'roto',feet:'alpargatas',ban:'#c8322f',shades:1}],
  ['El Trapero',{cu:'m',al:'n',ca:'cuadrada',na:'chica',hair:'degrade',hairc:'#17131c',skin:'#7a4a30',hood:'#17131c',tp:'llamas',tc:'#ff7a3c',pants:'#17131c',lp:'finas',lc:'#ff7a3c',shoe:'#ff7a3c',cap:'#17131c',hat:'panuelo',top:'campera',legs:'jog',feet:'gordas',grill:'#ffc93c',rin:'#c8322f',mk:'lagrima'}],
  ['El Pibe',{cu:'f',al:'n',ca:'larga',na:'gancho',hair:'cubana',hairc:'#241a1c',hc2:'#efe0b0',hm:'raiz',skin:'#c98a62',hood:'#efe8da',pants:'#c8322f',shoe:'#2f6fc4',cap:'#c8322f',hat:'back',top:'musculosa',legs:'short',feet:'ojotas',rin:'#17131c',px:'argolla'}],
  ['La Chiqui',{cu:'f',al:'b',ca:'menuda',na:'chica',hair:'afro',hairc:'#241a1c',skin:'#a5673f',hood:'#2f8a7c',pants:'#2a2a3a',shoe:'#e8e2d6',cap:'#ff9a3c',hat:'none',top:'campera',legs:'cargo',feet:'botas',ojo:'g',px:'argolla',oro:1}],
  ['El Espina',{cu:'g',al:'a',ca:'larga',na:'gancho',hair:'puas',hairc:'#17131c',skin:'#c98a62',hood:'#17131c',pants:'#17131c',shoe:'#2b2631',cap:'#17131c',hat:'none',bb:'chivo',top:'pelado',legs:'ancho',feet:'borce',tbi:'tribal',ded:'#ff3fa4'}],
  ['El Pálido',{cu:'f',al:'a',ca:'larga',na:'larga',hair:'bald',hairc:'#17131c',skin:'#e8d8c0',hood:'#17131c',pants:'#17131c',shoe:'#2b2631',cap:'#17131c',hat:'none',top:'pelado',legs:'ancho',feet:'borce',ojo:'d',mun:1}],
  ['El Gordo',{cu:'p',al:'n',ca:'redonda',na:'papa',hair:'bald',hairc:'#8a8790',skin:'#f0c4a0',hood:'#25a08e',tp:'lunares',tc:'#efe8da',ip:'#17131c',pants:'#e8b92f',shoe:'#17131c',cap:'#5a5048',hat:'boina',must:1,top:'camisa',legs:'short',feet:'alpargatas'}]];
Mod.OP=[['cu','Contextura',Object.fromEntries(Object.entries(CUER).map(([k,v])=>[k,v.n]))],['al','Altura',Object.fromEntries(Object.entries(ALTU).map(([k,v])=>[k,v[0]]))],['ca','Cara',CARA],['na','Nariz',NARI]];
Mod.ui=(l,at)=>{const d=Mod.de(l);return Mod.OP.map(([k,t,o])=>`<h3>${t}</h3><div class="row">${Object.entries(o).map(([v,n])=>`<button class="ch ${(l[k]||d[k]||'n')==v?'on':''}" ${at(k,v)}>${n}</button>`).join('')}</div>`).join('')};
Mod.DED=[0,'#ff3fa4','#17131c','#25e0c4','#c8322f','#efe8da','#c8f542','#7a6bff'];
Mod.mio=()=>Mod.ui({...P.look,cls:P.cls},(k,v)=>`data-cu="${k}:${v}"`)+`<h3>Bigote</h3><div class="row"><button class="ch ${P.look.must?'on':''}" data-cu="must:1">Con bigote</button><button class="ch ${P.look.must?'':'on'}" data-cu="must:0">Sin bigote</button></div><h3>Torso</h3><div class="row"><button class="ch ${P.look.sr?'':'on'}" data-cu="sr:0">Con lo que llevo puesto</button><button class="ch ${P.look.sr?'on':''}" data-cu="sr:1">En cuero</button></div><h3>Yemas de los dedos</h3><div class="row">${Mod.DED.map((c,i)=>`<button class="ch ${(P.look.ded||0)===c?'on':''}" data-cu="ded:${i}" aria-label="Color ${i}" style="${c?`background:${c};width:44px;height:38px`:''}">${c?'':'Sin pintar'}</button>`).join('')}</div>`;
addEventListener('click',e=>{const b=e.target.closest?.('[data-cu]');if(!b||mode!='play')return;const[k,v]=b.dataset.cu.split(':'),o=Mod.OP.find(o=>o[0]==k);if(!['must','sr','ded'].includes(k)&&!(o&&o[2][v]))return;P.look={...P.look,[k]:k=='must'||k=='sr'?+v:k=='ded'?Mod.DED[+v]||0:v};rebuild();puff(me.x,1.2,me.z,'#fff3dc',10,1.6,1.2,.5);AU.fx('ok');save();ui.draw()});
// Luz de dos tonos con el borde apenas pintado a mano, y tinta que se afina de cerca y no desaparece de lejos
const bleGrad=(()=>{const n=128,d=new Uint8Array(n*4),A=[104,86,128],B=[255,250,240];for(let i=0;i<n;i++){const x=i/(n-1)*2-1,k=Math.min(1,Math.max(0,(x-.02)/.13)),e=k*k*(3-2*k),l=Math.min(1,Math.max(0,(x+.9)/.9))*.16;for(let q=0;q<3;q++)d[i*4+q]=A[q]*(.86+l)+(B[q]-A[q]*(.86+l))*e;d[i*4+3]=255}const t=new THREE.DataTexture(d,n,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
// La gente tiene su propia luz de dos tonos: sombra dibujada, con borde neto, aunque la ciudad use la luz continua del modo Cine
const perGrad=(()=>{const n=128,d=new Uint8Array(n*4),A=[62,54,92],B=[255,248,236];for(let i=0;i<n;i++){const x=i/(n-1)*2-1,k=Math.min(1,Math.max(0,(x-.04)/.1)),e=k*k*(3-2*k),l=Math.min(1,Math.max(0,(x+.9)/.9))*.2,t=Math.min(1,Math.max(0,(x-.72)/.06))*.06;for(let q=0;q<3;q++)d[i*4+q]=Math.min(255,(A[q]*(.84+l)+(B[q]-A[q]*(.84+l))*e)*(.94+t));d[i*4+3]=255}const t=new THREE.DataTexture(d,n,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
// Luz de borde (color y si está prendida). La mueve luz.js
const LZU={uLr:{value:new THREE.Color('#c8a080')},uLo:{value:0}};
const pintura=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,LZU);s.uniforms.tAt={value:Tat.tex()};s.uniforms.tN3={value:PIEL.ruido()};s.uniforms.uMd=PIEL.md;s.uniforms.uH=PIEL.her(m);const v='#include <common>\nvarying vec3 vSp,vNp;varying vec4 vPt;flat varying float vMq;';s.vertexShader=s.vertexShader.replace('#include <common>',v+'\nattribute vec4 pt;attribute float mq;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMq=mq;vSp=position;vNp=normal;vPt=pt.w==1.&&pt.x+pt.y+pt.z==0.?vec4(0.):pt; // lo que no trae tela llega como (0,0,0,1) y salía a rayas\n');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',v+`
uniform sampler2D tAt,tN3;uniform vec3 uLr;uniform float uLo;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 q=texture2D(tN3,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.).rg;return mix(q.x,q.y,f.z);}
${PIEL.pars}`)
   // telas: 1 rayas, 2 cuadros, 3 camuflado, 4 lunares, 5 leopardo, 6 batik, 7 rayas finas verticales, 8 calaveritas (puntos con ojos), 9 llamas
   .replace('#include <color_fragment>',`#include <color_fragment>
${Tat.glsl}if(vPt.w>.5){float id=floor(vPt.w+.5),m=0.;vec2 q=vec2(abs(vNp.x)>.72?vSp.z:vSp.x,vSp.y);
 if(id<1.5)m=step(.5,fract(q.y*9.));
 else if(id<2.5){vec2 g=step(vec2(.5),fract(q*7.));m=(g.x+g.y)*.5;m=max(m,step(.93,fract(q.x*7.+.2))*.8);m=max(m,step(.93,fract(q.y*7.+.2))*.8);}
 else if(id<3.5){float a=n3(vSp*9.+3.),b=n3(vSp*11.+40.);m=step(.54,a);diffuseColor.rgb*=1.-.5*step(.62,b);}
 else if(id<4.5){vec2 c=q*9.;c.x+=.5*mod(floor(c.y),2.);m=1.-smoothstep(.24,.28,length(fract(c)-.5));}
 else if(id<5.5){vec2 c=q*10.;c+=vec2(n3(vSp*14.),n3(vSp*14.+9.))*1.1;float d=length(fract(c)-.5);m=smoothstep(.2,.24,d)*(1.-smoothstep(.36,.4,d))*step(.3,n3(vSp*19.+7.));diffuseColor.rgb*=1.-.3*(1.-smoothstep(.2,.24,d));}
 else if(id<6.5){float d=length(q-vec2(.02,.3));m=.5+.5*sin(d*30.+atan(q.y-.3,q.x)*3.+n3(vSp*8.)*5.);m=smoothstep(.3,.7,m);}
 else if(id<7.5)m=step(.82,fract(q.x*15.));
 else if(id<8.5){vec2 c=q*7.;c.x+=.5*mod(floor(c.y),2.);vec2 f=fract(c)-.5;m=1.-smoothstep(.27,.3,length(f*vec2(1.,1.1)));m*=smoothstep(.07,.09,length(f-vec2(.1,.03)))*smoothstep(.07,.09,length(f+vec2(.1,-.03)));m=max(m,step(abs(f.x),.13)*step(abs(f.y+.27),.08));}
 else{float y=q.y+.1*sin(q.x*26.)+.05*sin(q.x*57.+1.);m=1.-smoothstep(.16,.2,y);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vPt.rgb,.5),step(y,.27));}
 diffuseColor.rgb=mix(diffuseColor.rgb,vPt.rgb,m);}`)
   // el borde de la sombra tiembla un poco, como pincel
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+PIEL.nor)
   .replace('#include <opaque_fragment>',`if(uMd>.5&&vMq>.5){
${PIEL.luz}
}else{float a=n3(vSp*7.),b=n3(vSp*31.);outgoingLight*=.8+.13*a-.07*step(.74,b);float l=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(vec3(l),outgoingLight,1.02);
 // la ropa negra no se funde: los bordes y las partes que miran para arriba agarran una luz fría
 float dk=1.-smoothstep(.0,.13,dot(diffuseColor.rgb,vec3(.3,.59,.11)));vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(dot(vd,normal),0.,1.),2.);outgoingLight+=dk*(vec3(.1,.115,.16)*smoothstep(.12,.5,fr)+vec3(.026,.028,.036)*step(.25,normal.y+.35*normal.x)+.012);
 // trama de cerca: jean en diagonal, el resto tejido, y pliegues largos donde la tela se junta. De lejos se apaga sola
 vec3 dc=diffuseColor.rgb;if(uLo>.5){vec2 tq=vec2(abs(vNp.x)>.72?vSp.z:vSp.x,vSp.y)*150.;float tf=clamp(1.-length(fwidth(tq))*.75,0.,1.),pl=clamp(1.-length(fwidth(vSp.xy))*60.,0.,1.),te=1.-smoothstep(.05,.14,dc.r-dc.b)*smoothstep(-.02,.03,dc.r-dc.g)*smoothstep(.0,.05,dc.g-dc.b*.8)*step(vPt.w,.5);
  float je=smoothstep(.02,.1,dc.b-dc.r),tr=mix(abs(fract(tq.x*.5+.25*mod(floor(tq.y*.5),2.))-.5)+abs(fract(tq.y*.5)-.5)-.5,abs(fract((tq.x+tq.y)*.42)-.5)*2.-.5+.35*(n3(vec3(tq*.09,1.))-.5),je);outgoingLight*=1.-(.3-.14*je)*tf*te*tr;
  float fo=n3(vec3(vSp.x*5.+vSp.y*3.,vSp.y*17.,vSp.z*5.)),fp=n3(vec3(vSp.x*5.+vSp.y*3.,vSp.y*17.+.55,vSp.z*5.));outgoingLight*=1.+te*pl*clamp((fo-fp)*.6,-.11,.13);}
 if(uLo>.5){float pi=vPt.w>.5?0.:smoothstep(.05,.14,dc.r-dc.b)*smoothstep(-.02,.03,dc.r-dc.g)*smoothstep(.0,.05,dc.g-dc.b*.8)*(1.-smoothstep(.72,.9,(dc.r-dc.b)/(dc.r+.01))),bo=smoothstep(.5,.62,fr)*(.35+.65*smoothstep(-.3,.6,normal.y));
#if NUM_DIR_LIGHTS > 0
  // piel: donde termina la luz se pone roja, y a contraluz las orejas y los bordes se prenden
  {vec3 ld=directionalLights[0].direction,lc=directionalLights[0].color;float nl=dot(normal,ld),li=min(1.,dot(lc,vec3(.33)));outgoingLight+=pi*vec3(.30,.055,.02)*smoothstep(-.42,-.02,nl)*(1.-smoothstep(.02,.34,nl))*li;outgoingLight+=pi*vec3(.75,.17,.06)*pow(clamp(dot(-ld,vd),0.,1.),2.)*fr*li;
   // brillo según lo áspera que es la superficie: la piel transpira, la tela casi nada
   float ro=mix(.9,.52,pi)+.3*(n3(vSp*23.)-.5);vec3 h=normalize(ld+vd);float gl=1.-clamp(ro,0.,1.);outgoingLight+=lc*(dc*.75+.06)*smoothstep(.4,.52,pow(max(dot(normal,h),0.),mix(8.,60.,gl)))*gl*.45*smoothstep(.0,.2,nl);}
#endif
  outgoingLight+=uLr*bo*.5*(1.-.7*pi);}}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'pintura2';return m};
const tinta=()=>{const m=new THREE.MeshBasicMaterial({color:0x17100f,side:THREE.BackSide});m.onBeforeCompile=s=>{s.uniforms.uTh=L3.th;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTh;attribute float thin;attribute vec3 nk;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float dc=distance(cameraPosition,(modelMatrix*vec4(0.,.6,0.,1.)).xyz);transformed+=nk*(1.-thin)*uTh*min(.05,.0125+.0012*dc)*(1.+.42*sin(dot(position,vec3(17.,11.,23.)))+.2*sin(dot(position,vec3(-41.,33.,9.))));}');
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=projectionMatrix*vec4(mvPosition.xyz-normalize(-mvPosition.xyz)*.03,1.);gl_Position.z=q.z/q.w*gl_Position.w;}')};m.customProgramCacheKey=()=>'tinta';return m};
const inkPer=tinta(),inkCar=tinta();
// Marcas y piercings: van varios a la vez (look.mk y look.px, separados por coma)
const CARAX={mk:{pecas:'Pecas',lunar:'Lunar',cicatriz:'Cicatriz',curita:'Curita',lagrima:'Lágrima tatuada',estrella:'Estrella pintada',metal:'Pintura metalera',antifaz:'Antifaz pintado',barras:'Rayas de guerra'},px:{septum:'Septum',ceja:'Ceja',labio:'Labio',mejilla:'Mejillas',argolla:'Argollas',expansor:'Expansores',tachitas:'Tachitas en la oreja'}};
