// Cuerpos del estilo realista: cada prenda es una sola superficie continua (perfil de anillos), sin esferas ni cilindros que se crucen.
// Bolsillos, cordones, cadenas y chalecos se apoyan sobre esa superficie, así nada queda flotando ni enterrado.
// Medidas en el espacio de cada hueso: torso desde la cintura, brazo desde el hombro y pierna desde la cadera (Rig.skin después las estira).
const Cpo={
  // Las formas se guardan: la misma prenda se arma una vez y cambia solo el color. memo pone el nombre y ge cuenta las piezas en orden
  C:new Map(),ck:'',cn:0,memo(k){this.ck=k;this.cn=0},ge(f){const k=this.ck+'#'+this.cn++;let g=this.C.get(k);if(!g){g=f();g=g.index?g.toNonIndexed():g;this.C.set(k,g)}return g},
  // Filas densas de un perfil [y, ancho, fondo, corrimiento z]
  den(P,m=4){const L=[],c=(a,b,d,e,t)=>.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t);for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],d=P[i+1],e=P[Math.min(P.length-1,i+2)];for(let k=0;k<m;k++){const t=k/m;L.push([0,1,2,3].map(q=>{const v=c(a[q]||0,b[q]||0,d[q]||0,e[q]||0,t);return q==1||q==2?Math.max(0,v):v}))}}L.push(P[P.length-1].slice(0,3).concat(P[P.length-1][3]||0));return L},
  // Superficie cerrada. n: gajos; sq: qué tan cuadrada (1 redonda); f(a,y): pliegues, en unidades
  loft(P,o){return this.ge(()=>this.loft0(P,o))},
  loft0(P,{n=18,m=3,sq=1,f}={}){const L=this.den(P,m),V=[],I=[],pw=v=>Math.sign(v)*Math.pow(Math.abs(v),sq);for(const[y,rx,rz,z0]of L)for(let k=0;k<n;k++){const a=k/n*6.28319,q=f&&rx>.03?f(a,y):0;V.push(pw(Math.sin(a))*(rx+q),y,pw(Math.cos(a))*(rz+q)+z0)}
    const up=L[L.length-1][0]>L[0][0];for(let j=0;j<L.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=a+n,d=b+n;up?I.push(a,b,d,a,d,c):I.push(a,d,b,a,c,d)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();return g},
  // Punto sobre el perfil, off hacia afuera
  at(P,a,y,off=0,sq=1){const L=P.D||(P.D=this.den(P,6)),s=L[0][0]<L[L.length-1][0]?1:-1;let i=0;while(i<L.length-2&&(L[i+1][0]-y)*s<0)i++;const p=L[i],q=L[i+1],t=Math.max(0,Math.min(1,(y-p[0])/((q[0]-p[0])||1))),rx=p[1]+(q[1]-p[1])*t,rz=p[2]+(q[2]-p[2])*t,z0=p[3]+(q[3]-p[3])*t,pw=v=>Math.sign(v)*Math.pow(Math.abs(v),sq);return[pw(Math.sin(a))*(rx+off),y,pw(Math.cos(a))*(rz+off)+z0]},
  // Parche pegado a la prenda, con el borde metido adentro para que tenga espesor
  pegar(...a){return this.ge(()=>this.pegar0(...a))},
  pegar0(P,a0,a1,y0,y1,off=.014,sq=1){if(a0>a1)[a0,a1]=[a1,a0];if(!y0.call&&!y1.call&&y0>y1)[y0,y1]=[y1,y0];const nx=Math.max(3,Math.ceil(Math.abs(a1-a0)*7)),ny=y0.call||y1.call?9:Math.max(3,Math.ceil(Math.abs(y1-y0)*16)),V=[],I=[],u=[0,0,...Array.from({length:nx-1},(_,i)=>(i+1)/nx),1,1],v=[0,0,...Array.from({length:ny-1},(_,i)=>(i+1)/ny),1,1],A=u.length,B0=v.length;for(let j=0;j<B0;j++)for(let i=0;i<A;i++){const e=!i||!j||i==A-1||j==B0-1;{const a=a0+(a1-a0)*u[i],Y0=y0.call?y0(a):y0,Y1=y1.call?y1(a):y1;V.push(...this.at(P,a,Y0+(Y1-Y0)*v[j],e?-.02:off,sq))}}for(let j=0;j<B0-1;j++)for(let i=0;i<A-1;i++){const a=j*A+i,b=a+1,c=a+A,d=c+1;I.push(a,b,d,a,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();return g},
  // Cordón o cadena que sigue la prenda
  hilo(...a){return this.ge(()=>this.hilo0(...a))},
  hilo0(P,pts,r,off,sq=1,n=22){const c=new THREE.CatmullRomCurve3(pts.map(([a,y])=>new THREE.Vector3(...this.at(P,a,y,off,sq))));return new THREE.TubeGeometry(c,n,r,6,false)},
  gau:(y,c,w)=>Math.exp(-(((y-c)/w)**2)),
  // ---- Torso ----
  torso(L,Q,hi){this.memo(['t',L.uni?1:0,L.vest?1:0,L.top,hi,L.chain===0?0:1,L.pend,L.bag?1:0,L.print?1:0,L.tq?1:0].join());const T=[],hd=L.hood,n=hi?22:16,cam=L.top=='camiseta',top=L.uni?'uni':cam?'remera':L.top||'buzo',G=this.gau,add=(g,c)=>T.push([g,c]),P={
      uni:[[-.14,.29,.2],[-.1,.315,.222],[.0,.312,.218],[.2,.312,.212],[.4,.342,.225],[.58,.365,.228],[.69,.352,.205],[.77,.272,.165],[.83,.165,.13],[.88,.12,.112],[.92,.1,.098]],
      buzo:[[-.2,.31,.22],[-.185,.348,.25],[-.11,.35,.252],[-.075,.356,.256],[.05,.36,.258],[.28,.35,.243],[.48,.36,.24],[.62,.374,.236],[.71,.35,.213],[.785,.262,.172],[.84,.168,.145],[.88,.125,.12]],
      remera:[[-.24,.31,.23],[-.23,.36,.262],[-.12,.35,.254],[.08,.328,.23],[.3,.328,.222],[.48,.346,.226],[.62,.364,.224],[.71,.342,.204],[.785,.256,.164],[.835,.155,.13],[.87,.12,.114]],
      campera:[[-.18,.3,.22],[-.16,.352,.258],[-.07,.392,.296],[.1,.396,.302],[.3,.394,.294],[.5,.404,.288],[.63,.402,.272],[.72,.366,.238],[.79,.276,.194],[.845,.192,.162],[.9,.152,.146]]}[top],sq=.78;
    const fold=top=='campera'?(a,y)=>-.026*Math.pow(Math.abs(Math.cos((y+.04)*14.5)),7)*(y<.76?1:0):top=='uni'?(a,y)=>.006*Math.sin(a*3+y*17)*G(y,.08,.12):(a,y)=>.011*Math.sin(a*4+Math.sin(y*9)*1.6+y*21)*G(y,.03,.13)+.007*Math.sin(a*2.5-y*19)*G(y,.42,.16);
    add(this.loft(P,{n,sq,f:fold}),hd);const pg=(a,b,c,d,o)=>this.pegar(P,a,b,c,d,o,sq),fr=(x,y)=>Math.asin(Math.max(-1,Math.min(1,x/.34)));
    if(L.uni){add(this.loft([[-.045,.33,.23],[-.035,.352,.252],[.045,.352,.252],[.055,.33,.23]],{n,sq,m:2}),'#1a161c');add(pg(-.16,.16,-.05,.06,.032),'#b8974a');if(L.vest){const v=P.filter(p=>p[0]>.01&&p[0]<.8).map(p=>[p[0],p[1]+.026,p[2]+.032]);v.unshift([.06,.33,.23]);v.push([.8,.24,.15]);add(this.loft(v,{n,sq,m:3}),L.vest);const S1=v;add(this.loft([[.3,.33,.24],[.305,.392,.292],[.375,.396,.294],[.38,.34,.25]],{n,sq,m:2}),L.stripe||'#e8e0cc');for(const s of[-1,1])add(this.pegar(S1,s*.38-.1,s*.38+.1,.46,.6,.018,sq),dark(L.vest,.82))}
      else{add(pg(-.022,.022,.06,.82,.008),dark(hd,.75));for(const s of[-1,1])add(pg(s*.42-.14,s*.42+.14,.44,.6,.012),dark(hd,.86))}
      add(L.vest?this.pegar(P,-.5,-.34,.56,.66,.05,sq):pg(-.5,-.34,.56,.66,.02),'#d8b04a')}
    else{if(top=='buzo'){add(pg(-.62,.62,.0,.25,.016),dark(hd,.9));for(const s of[-1,1]){add(this.hilo(P,[[s*.24,.775],[s*.25,.69],[s*.22,.58],[s*.23,.49]],.0095,.012,sq,12),'#efe9dc');const e=this.at(P,s*.23,.475,.013,sq);T.push([Q.cyl,L.tq||'#c9ccd6',...e,.013,.04,.013])}
        // capucha caída: rodea el cuello y cuelga atrás
        add(this.loft([[.66,.02,.02,-.2],[.67,.16,.09,-.19],[.75,.215,.15,-.125],[.82,.205,.17,-.07],[.875,.178,.158,-.04],[.885,.15,.132,-.03],[.85,.13,.112,-.02]],{n,m:3,f:(a,y)=>.01*Math.sin(a*5)}),dark(hd,.92))}
      if(top=='remera')add(this.loft([[.815,.15,.13],[.83,.163,.142],[.868,.137,.124],[.865,.115,.105]],{n,m:2}),cam?L.tq||'#efe9dc':dark(hd,.85));
      if(top=='campera'){add(pg(-.03,.03,-.12,.88,.012),'#8f929c');add(this.loft([[.8,.19,.16],[.835,.208,.178],[.93,.192,.168],[.94,.162,.142],[.88,.145,.13]],{n,m:3}),dark(hd,.9));for(const s of[-1,1])add(pg(s*.62-.02,s*.62+.02,.05,.24,.01),dark(hd,.6))}
      if(cam)for(let i=0;i<8;i++){const a=i*.7854+.39;add(pg(a-.17,a+.17,-.225,.68,.013),L.tq||'#efe9dc')}
      if(L.print){const z=top=='campera'?.03:.014;for(const[a,b,c,d]of[[-.3,.3,.4,.47],[-.13,.13,.31,.56]])add(pg(a,b,c,d,z),L.print)}
      if(L.tq&&!cam)T.push([Q.sph,L.tq,...this.at(P,-.62,.5,.008,sq),.05,.05,.016,0,-.62]);
      const c=L.chain||'#d8ac3c',pd=L.pend||'gruesa';if(L.chain!==0&&pd!='no'){const o=top=='campera'?.03:.02,yb=pd=='gruesa'?.47:.4,ar=[];for(let i=-5;i<=5;i++){const t=i/5;ar.push([t*.95,yb+(.775-yb)*Math.pow(Math.abs(t),1.7)])}add(this.hilo(P,ar,pd=='gruesa'?.019:.011,o,sq,30),c);const p=this.at(P,0,yb-.045,o+.008,sq);
        if(pd=='medallon')T.push([Q.cyl,c,p[0],p[1]-.03,p[2],.075,.018,.075,1.5],[Q.cyl,dark(c,.7),p[0],p[1]-.03,p[2]+.008,.05,.014,.05,1.5]);else if(pd=='dije')T.push([Q.box,c,p[0],p[1],p[2],.06,.06,.018,0,0,.785]);else T.push([Q.cyl,c,p[0],p[1],p[2],.044,.018,.044,1.5])}
      if(L.bag){const z=-.27-(top=='campera'?.05:0);T.push([this.loft([[-.3,.02,.02],[-.29,.2,.08],[-.2,.235,.125],[.05,.235,.125],[.2,.2,.11],[.27,.1,.05],[.28,.01,.01]],{n,sq:.6}),L.bag,0,.42,z-.1],[this.loft([[-.12,.02,.02],[-.115,.14,.04],[-.02,.155,.055],[.07,.14,.04],[.075,.02,.02]],{n,sq:.6}),dark(L.bag,.85),0,.27,z-.21]);for(const s of[-1,1])add(pg(s*.62-.075,s*.62+.075,.12,.78,.02),dark(L.bag,.8))}}
    add(this.loft([[.76,.12,.112,-.01],[.84,.098,.1,0],[.93,.09,.096,.008],[1.02,.096,.106,.014],[1.09,.1,.11,.014]],{n,m:3}),dark(L.skin,.93));return T},
  // ---- Brazo: devuelve la manga y aparte la mano, que va rígida ----
  brazo(L,Q,hi,s=1){this.memo(['b',L.uni?1:0,L.top,hi,s].join());const hd=L.hood,sk=L.skin,n=hi?16:12,G=this.gau,A=[],top=L.uni?'uni':L.top=='camiseta'?'remera':L.top||'buzo',gc=L.glove||sk,add=(g,c)=>A.push([g,c]),hombro=(r,h=.115)=>[[h,.01,.01],[h-.01,r*.4,r*.42],[h-.04,r*.74,r*.78],[h-.09,r*.95,r*.98]],
      piel=(y0)=>add(this.loft([[y0,.075,.078],[y0-.09,.081,.084],[-.3,.069,.07],[-.36,.067,.067],[-.43,.07,.067],[-.52,.055,.05],[-.63,.046,.04]],{n,m:3}),sk);
    if(top=='remera'){add(this.loft([...hombro(.122,.075),[-.08,.123,.128],[-.2,.128,.13],[-.235,.127,.129],[-.24,.112,.114],[-.2,.085,.085]],{n,f:(a,y)=>.006*Math.sin(a*3+y*24)*G(y,-.12,.1)}),hd);piel(-.12)}
    else{const P=top=='campera'?[...hombro(.158,.11),[-.08,.158,.16],[-.25,.146,.148],[-.4,.138,.14],[-.5,.13,.132],[-.535,.092,.09],[-.59,.088,.085],[-.595,.072,.068],[-.56,.05,.05]]:top=='uni'?[...hombro(.12,.085),[-.1,.114,.118],[-.3,.099,.101],[-.45,.094,.094],[-.54,.088,.085],[-.575,.087,.084],[-.58,.068,.065],[-.55,.05,.05]]:[...hombro(.127,.078),[-.08,.127,.132],[-.25,.121,.124],[-.38,.118,.12],[-.48,.123,.124],[-.515,.11,.108],[-.53,.088,.085],[-.59,.083,.08],[-.595,.065,.062],[-.56,.05,.05]];
      add(this.loft(P,{n,f:top=='campera'?(a,y)=>y<.02&&y>-.52?-.02*Math.pow(Math.abs(Math.cos((y+.015)*20)),7):0:(a,y)=>(top=='uni'?.6:1)*(.009*Math.sin(y*62+Math.cos(a)*1.4)*G(y,-.31,.07)+.01*Math.sin(y*70+Math.sin(a)*1.6)*G(y,-.46,.05))}),hd);add(this.loft([[-.54,.05,.046],[-.63,.047,.04]],{n:12,m:2}),gc)}
    // mano floja, con los dedos juntos y apenas doblados
    const y=-.675,H=[[Q.sph,gc,0,y,.004,.062,.075,.036]];for(let i=0;i<4;i++){const x=-.041+i*.0275,l=[.024,.03,.028,.022][i];L.w?H.push([Q.cap,gc,x,y-.058,.026,.0165,.018,.0175,-.95],[Q.cap,gc,x,y-.04,.058,.0155,.0165,.0165,.25],[Q.cap,gc,x,y-.012,.045,.0145,.012,.015,1.1]):H.push([Q.cap,gc,x,y-.07,.012,.0155,l,.0165,-.3],[Q.cap,gc,x,y-.115-l*.3,.034,.0145,l*.8,.0155,-.75])}H.push(L.w?[Q.cap,gc,-s*.045,y-.03,.062,.0165,.026,.0175,.2,0,s*.95]:[Q.cap,gc,-s*.062,y-.015,.03,.018,.03,.0185,-.5,0,-s*.35]);
    const K=.17,inc=([g,c,x=0,...r])=>r.length?[g,c,x-s*K*-(r[0]||0),...r]:[(q=>{if(q.userData.inc)return q;q.userData.inc=1;const p=q.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+s*K*p.getY(i));return q})(g),c];return[A.map(inc),H.map(inc)]},
  // ---- Pierna y pie ----
  pierna(L,Q,s,hi){this.memo(['p',L.uni?1:0,L.legs,L.feet,hi,s,L.lq?1:0].join());const pt=L.pants,sk=L.skin,n=hi?18:14,G=this.gau,A=[],lg=L.uni?'uni':L.legs||'ancho',add=(g,c)=>A.push([g,c]),P={
      uni:[[.09,.03,.03],[.08,.1,.12],[.02,.12,.15],[-.12,.13,.155],[-.32,.125,.132],[-.42,.125,.128],[-.58,.122,.125],[-.74,.118,.125],[-.755,.12,.128],[-.76,.09,.09],[-.7,.07,.07]],
      ancho:[[.09,.03,.03],[.08,.1,.125],[.02,.12,.152],[-.1,.126,.158],[-.2,.142,.16],[-.32,.143,.15],[-.42,.139,.143],[-.58,.142,.15],[-.69,.148,.158],[-.735,.15,.162],[-.74,.115,.125],[-.7,.09,.09]],
      jog:[[.09,.03,.03],[.08,.1,.125],[.02,.12,.152],[-.12,.13,.156],[-.32,.133,.14],[-.44,.125,.13],[-.58,.12,.126],[-.65,.115,.12],[-.675,.085,.087],[-.715,.082,.084],[-.72,.065,.065],[-.7,.06,.06]],
      cargo:[[.09,.03,.03],[.08,.1,.125],[.02,.12,.152],[-.1,.126,.158],[-.2,.15,.17],[-.3,.156,.168],[-.44,.158,.168],[-.45,.135,.142],[-.4,.1,.1]]}[lg];
    add(this.loft(P,{n,f:lg=='uni'?(a,y)=>.006*Math.sin(y*58+a)*G(y,-.44,.06):(a,y)=>.01*Math.sin(y*52+Math.cos(a)*1.5)*G(y,-.43,.07)+(lg=='cargo'?0:.012*Math.sin(y*66+Math.sin(a*2)*1.2)*G(y,lg=='jog'?-.6:-.66,.05))+.008*Math.sin(a*3+y*14)*G(y,-.05,.09)}),pt);
    const lado=s*1.5708;if(lg=='jog')add(this.pegar(P,lado-.16,lado+.16,.0,-.65,.007),'#efe9dc');
    if(lg=='cargo'||lg=='ancho'&&L.legs)add(this.pegar(P,lado-.5,lado+.5,lg=='cargo'?-.2:-.24,lg=='cargo'?-.37:-.4,.02),dark(pt,.88));
    if(lg=='cargo'){add(this.loft([[-.36,.09,.09],[-.46,.088,.092],[-.55,.082,.094],[-.66,.06,.066],[-.76,.055,.06]],{n:14,m:3}),sk);add(this.loft([[-.64,.055,.06],[-.645,.07,.077],[-.76,.066,.07]],{n:14,m:2}),'#efe9dc')}
    if(L.lq&&s<0)add(this.pegar(P,-.3,.3,-.14,-.24,.01),L.lq);
    // Zapatilla: suela plana y capellada en una pieza, a lo largo del pie
    const F=[],c=L.uni?'#1b171c':L.shoe,ft=L.uni||L.feet=='botas'?'botas':L.feet||'gordas',k=ft=='gordas'?1.12:1,m=hi?16:12,al=(R1,col,y0)=>F.push([this.ge(()=>{const V=[],I=[],D1=this.den(R1.map(r=>[r[0],r[1],r[2],r[3]||0]),3),N=D1.length;for(const[z,w,h]of D1)for(let i=0;i<m;i++){const a=i/m*6.28319,S1=Math.sin(a),C1=Math.cos(a),u=Math.sign(S1)*Math.pow(Math.abs(S1),.7),v=C1>0?Math.pow(C1,.8):0;V.push(u*w*(1-.32*v*v),y0+v*h,z)}for(let j=0;j<N-1;j++)for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m;I.push(a,b+m,b,a,a+m,b+m)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();return g}),col]);
    const W0=[[-.138,0,0],[-.135,.02,.03],[-.13,.055,.07],[-.09,.082,.075],[0,.085,.07],[.1,.092,.065],[.2,.104,.06],[.27,.1,.052],[.315,.07,.04],[.33,.02,.024],[.333,0,0]];al(W0.map(([z,w,h])=>[z*k,(w+.008)*k,.05]),L.uni?'#0f0d11':ft=='botas'?'#2b2631':'#efe9dc',-.97);
    al([[-.123,0,0],[-.12,.02,.05],[-.115,.05,.16],[-.08,.074,.215],[0,.078,.205],[.06,.082,.165],[.13,.09,.12],[.21,.096,.095],[.275,.085,.07],[.31,.05,.045],[.321,.015,.022],[.324,0,0]].map(([z,w,h])=>[z*k,w*k,h*k*(ft=='skate'?.88:1)]),c,-.93);
    if(ft=='botas')F.push([this.loft([[-.8,.082,.1],[-.72,.085,.098],[-.62,.09,.098],[-.615,.07,.08],[-.66,.05,.05]],{n:m,m:3}),c]);
    if(!L.uni)for(let i=0;i<3;i++)F.push([Q.cap,L.lace||(ft=='botas'?'#17131c':'#efe9dc'),0,-.93+(.176-i*.027)*k,(.055+i*.036)*k,.007,.026*k,.007,0,0,1.571]);
    if(L.fq)F.push([Q.sph,L.fq,s*.092*k,-.86,.06,.008,.022,.075]);return[A,F]},
  // ---- Cabeza y cara: todo apoyado sobre el mismo perfil ----
  HP:[[-.355,.01,.01,.066],[-.345,.075,.066,.066],[-.31,.132,.138,.05],[-.24,.186,.21,.032],[-.15,.226,.256,.02],[-.04,.258,.285,.008],[.07,.274,.3,-.004],[.17,.262,.29,-.014],[.25,.214,.243,-.02],[.305,.13,.155,-.022],[.325,.01,.01,-.022]].map(([a,b,c,d])=>[1.27+a,b,c,d]),
  cabeza(sk,hi){this.memo('c'+hi);const y=1.27,P=this.HP,T=[[this.loft(P,{n:hi?24:18}),sk]];for(const s of[-1,1])T.push([S.sph,dark(sk,.97),s*.268,y-.01,-.012,.03,.066,.042,0,s*.4,s*-.12],[S.sph,dark(sk,.8),s*.283,y-.005,-.002,.014,.036,.022,0,s*.4,s*-.12]);
    T.push([this.hilo(P,[[0,y+.07],[0,y+.01],[0,y-.045]],.021,.012,1,10),sk],[S.sph,dark(sk,.985),0,y-.055,.318,.034,.029,.032],...[-1,1].map(s=>[S.sph,dark(sk,.95),s*.026,y-.062,.3,.021,.018,.022]));return T},
  pt(a,y,o=0){return this.at(this.HP,a,1.27+y,o)},
  ojos(L){const T=[];if(L.shades||L.mask&&L.hat=='helmet')return T;let h=0;for(const c of(L.skin||'')+(L.hairc||'')+(L.hood||''))h=(h*31+c.charCodeAt(0))%997;const iris=['#4a2c1a','#3a2416','#5a3c1e','#4a5a3a','#3a4f63'][h%5];for(const s of[-1,1]){const a=s*.385,[x,y,z]=this.pt(a,.03,-.006);if(L.oj)T.push([S.sph,'#5a3a5a',x,y-.02,z-.004,.062,.045,.02,0,a]);T.push([S.sph,L.oj?'#f0dc90':'#f1ece4',x,y,z,.046,.0265,.026,0,a]);const b=s*.375,p=this.pt(b,.031,.0155);T.push([S.sph,iris,p[0],p[1],p[2],.0195,.0205,.008,0,a],[S.sph,'#0c090b',p[0],p[1],p[2]+.003,.0105,.0115,.0075,0,a],[S.sph,'#ffffff',p[0]+.007,p[1]+.008,p[2]+.0085,.004,.004,.003])}return T},
  // Gestos: párpados, cejas y boca según lo que está haciendo
  gesto(L,e,hi){this.memo(['g',e,L.shades?1:0,L.mask?1:0,L.hat=='helmet'?1:0,L.grill?1:0].join());const T=[],sk=L.skin||'#c98a62',hc=L.hairc||'#241a1c',lab='#'+new THREE.Color(sk).lerp(new THREE.Color('#8a3434'),.42).getHexString(),P=this.HP,Y=1.27,tapa=L.shades||L.mask&&L.hat=='helmet',cej={calma:[.098,.0],bronca:[.082,.03],dolor:[.105,-.032],risa:[.116,.004],guiño:[.112,.01]}[e],ab={calma:.8,bronca:.62,dolor:.15,risa:.5,guiño:.8}[e];
    if(!tapa)for(const s of[-1,1]){const a=s*.385,ab1=e=='guiño'&&s>0?.02:ab,[x,y,z]=this.pt(a,.03,-.004),k=.0265;
        // párpado de arriba: tapa según cuánto abre el ojo; el de abajo sube al reír
        T.push([S.sph,dark(sk,.96),x,y+k*(1.02-.62*(1-ab1)),z+.001,.0495,k*(.72+.55*(1-ab1)),.029,0,a,e=='bronca'?s*.22:0]);T.push([S.sph,dark(sk,.985),x,y-k*(1.36-(e=='risa'?.55:e=='dolor'?.75:0)),z-.003,.045,k*.62,.024,0,a]);
        T.push([this.hilo(P,[[s*.2,Y+cej[0]-cej[1]],[s*.36,Y+cej[0]+.014],[s*.56,Y+cej[0]-.004+cej[1]*.3]],.0125,.006,1,12),hc])}
    if(!L.mask){const y=Y-.165,lin=(a,dy,r,o,c,cv=0)=>T.push([this.hilo(P,[[-a,y+dy+cv],[-a*.5,y+dy+cv*.25],[0,y+dy],[a*.5,y+dy+cv*.25],[a,y+dy+cv]],r,o,1,16),c]),hueco=(a,h,c='#2a1014')=>T.push([this.pegar(P,-a,a,y-h,y+h,.004),c]),die=(a,y0,y1,c)=>{T.push([this.pegar(P,-a,a,y+y0,y+y1,.009),c])},tc=L.grill||'#ece6d8';
      if(e=='calma'){if(L.grill){hueco(.27,.016);die(.24,-.009,.011,tc)}lin(.31,L.grill?.02:.006,.0105,.004,lab,.003);lin(.27,L.grill?-.022:-.012,.0135,.004,lab,.006);if(!L.grill)lin(.3,-.003,.004,.0125,dark(lab,.45),.003)}
      if(e=='bronca'){hueco(.29,.032);die(.26,.003,.024,tc);die(.24,-.026,-.004,tc);lin(.31,.036,.011,.004,lab,-.016);lin(.29,-.037,.013,.004,lab,.014)}
      if(e=='dolor'){hueco(.2,.034);die(.16,.012,.026,tc);lin(.22,.038,.011,.004,lab,-.014);lin(.21,-.039,.013,.004,lab,.012)}
      if(e=='risa'||e=='guiño'){hueco(.36,.028);die(.33,.0,.026,tc);lin(.39,.024,.0105,.004,lab,.026);lin(.35,-.034,.0135,.004,lab,.04)}}
    return T},
  // Pelo corto: sigue el cráneo y termina en una línea de verdad (frente, patillas y nuca). alto: cuánto volumen tiene
  pelo(c,alto=.02,n=34){this.memo('h'+alto+n);return[this.ge(()=>this.pelo0(alto,n)),c]},
  pelo0(alto,n){const P=this.HP,Y=1.27,V=[],I=[],R0=[0,.12,.26,.42,.58,.74,.88,.97,1,1],ss=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};for(let j=0;j<R0.length;j++)for(let k=0;k<n;k++){const a=k/n*6.28319,A=Math.abs(a>3.14159?a-6.28319:a),y1=.182+.016*Math.cos(A*4)-.09*ss(.62,.95,A)-.125*ss(1.02,1.2,A)+.1*ss(1.38,1.62,A)-.21*ss(1.9,2.6,A),t=R0[j],y=.318+(y1-.318)*Math.pow(t,1.5),o=j==R0.length-1?-.012:alto*(1-.55*ss(.35,1,t))+.004+.0035*Math.sin(a*11+j*1.7);const p=this.at(P,a,Y+y,o);p[1]+=alto*(1-ss(0,.8,t));V.push(...p)}
    for(let j=0;j<R0.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;I.push(a,a+n,b,b,a+n,b+n)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();return g},
  // Anteojos, barba, bigote y barbijo pegados a la cara
  cosas(L){this.memo(['a',L.shades?1:0,L.beard?1:0,L.must?1:0,L.mask?1:0].join());const T=[],P=this.HP,Y=1.27,hc=L.hairc||'#241a1c';if(L.shades){for(const s of[-1,1])T.push([this.pegar(P,s*.07,s*.66,s>0?Y-.012:Y+.078,s>0?Y+.078:Y-.012,.03),'#0c0a0f'],[this.hilo(P,[[s*.64,Y+.06],[s*1.1,Y+.05],[s*1.5,Y+.03]],.0085,.016,1,10),'#17131c']);T.push([this.hilo(P,[[-.09,Y+.06],[0,Y+.066],[.09,Y+.06]],.009,.034,1,8),'#17131c'])}
    if(L.beard&&!L.mask){const c=v=>Math.max(0,Math.min(1,v)),ss=(a,b,v)=>{v=c((v-a)/(b-a));return v*v*(3-2*v)};T.push([this.pegar(P,-1.5,1.5,a=>Y-.342+.17*ss(.7,1.5,Math.abs(a)),a=>Y-.232+.085*ss(.3,.62,Math.abs(a))+.115*ss(.95,1.5,Math.abs(a)),.014),hc])}
    if((L.must||L.beard)&&!L.mask)T.push([this.hilo(P,[[-.33,Y-.15],[-.16,Y-.124],[0,Y-.117],[.16,Y-.124],[.33,Y-.15]],L.must?.017:.0125,.007,1,16),hc]);
    if(L.mask){const M=P.filter(p=>p[0]<Y-.02).map(p=>[p[0]-.004,p[1]+.018,p[2]+.02,p[3]]);M.push([Y-.015,.262,.29,.005]);T.push([this.loft(M,{n:22}),L.mask])}return T}};
