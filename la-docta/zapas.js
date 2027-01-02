// El calzado, hecho de cero: capellada, lengua, cordones, puntera, talón y suela salen de la misma horma, así nada queda suelto ni de bloque.
// La horma se recorre por z (talón a punta) y por t (0 al ras de la suela de afuera, 1 arriba, 2 al ras de adentro). Diseños propios, sin marcas.
const Zapas={C:{},
  // media plantilla, alto y cuánto se afina hacia arriba, a lo largo del pie
  Z:[-.102,-.097,-.086,-.064,-.03,.01,.04,.068,.095,.125,.16,.195,.228,.252,.27,.28],
  W:[.014,.03,.043,.051,.053,.0515,.0515,.053,.057,.062,.066,.065,.057,.044,.027,.008],
  // ho: alto de la capellada. s: suela. w: ancho. pu: alto de punta
  M:{gordas:{w:1.16,s:.046,al:.168,pu:.07,hor:1},skate:{w:1.06,s:.03,al:.135,pu:.058},llantas:{w:1.14,s:.06,al:.165,pu:.066,hor:1,aire:1},botas:{w:1.05,s:.034,al:.25,pu:.066,bota:1},borce:{w:1.1,s:.05,al:.26,pu:.072,bota:1,cor:7,taco:1},borcego:{w:1.06,s:.044,al:.25,pu:.07,bota:1,cor:7,taco:1},alpargatas:{w:1,s:.022,al:.085,pu:.05,baja:1}},
  le(A,z){const Z=this.Z,n=Z.length;if(z<=Z[0])return A[0];for(let i=1;i<n;i++)if(z<=Z[i]){const u=(z-Z[i-1])/(Z[i]-Z[i-1]);return A[i-1]+(A[i]-A[i-1])*u}return A[n-1]},
  // alto de la capellada en cada z
  alto(m,z){const a=m.al,p=m.pu,ta=smo(-.104,-.084,z),pt=Math.sqrt(Math.max(0,1-Math.pow(clamp((z-.17)/.112,0,1),2.6)));if(m.baja)return(mix(a,a*.72,smo(-.07,-.02,z))*(1-smo(.0,.07,z))+mix(a*.98,p,smo(.06,.17,z))*smo(.0,.07,z))*mix(.62,1,ta)*pt;const em=smo(.05,.165,z);return mix(a-.008*smo(-.07,-.03,z)*(1-smo(.0,.05,z)),p,em)*mix(.6,1,ta)*pt},
  // punto de la horma
  pt(m,z,t,e=0){const w=this.le(this.W,z)*m.w,h=this.alto(m,z),cx=-.009*smo(.04,.2,z),to=smo(.05,.15,z),n=mix(4.2,2.35,to),a=clamp(t,0,2)*1.5708,c=Math.cos(a),s=Math.sin(a),g=(v)=>Math.sign(v)*Math.pow(Math.abs(v),2/n),y=Math.max(0,g(s)),ti=mix(m.bota?.99:.84,1,to),x=g(c)*w*mix(1,ti,Math.pow(y,1.3))*(1+.05*Math.sin(Math.min(1,y)*3.1416)),Y=this.y0+m.s+h*y+.01*smo(.2,.28,z);return[cx+x,Y,z]},
  // normal de la horma, por diferencias
  nor(m,z,t){const d=.004,A=this.pt(m,z,t-.02),B=this.pt(m,z,t+.02),C=this.pt(m,z-d,t),D=this.pt(m,z+d,t),u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[D[0]-C[0],D[1]-C[1],D[2]-C[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;const k=(n[0]*(1-t)+n[1]*.6)<0?-1:1;return n.map(x=>x/l*k)},
  // parche sobre la horma: z y t en función de (u,v), levantado e
  par(m,c,nu,nv,f,e,th=.6){const A=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const[z,t]=f(i/nu,j/nv),p=this.pt(m,z,t),n=this.nor(m,z,t),b=!i||!j||i==nu||j==nv,h=b?-.002:e;A.push(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,a+1,b,b+1)}return this.cara(c,A,I,th,[0,this.y0+.08,.06])},
  // que todas las caras miren para afuera del centro
  cara(c,A,I,th,o){let s=0;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,d=I[i+2]*3,ux=A[b]-A[a],uy=A[b+1]-A[a+1],uz=A[b+2]-A[a+2],vx=A[d]-A[a],vy=A[d+1]-A[a+1],vz=A[d+2]-A[a+2];s+=(uy*vz-uz*vy)*(A[a]-o[0])+(uz*vx-ux*vz)*(A[a+1]-o[1])+(ux*vy-uy*vx)*(A[a+2]-o[2])}if(s<0)for(let i=0;i<I.length;i+=3){const q=I[i+1];I[i+1]=I[i+2];I[i+2]=q}return Carne.pz1(c,A,I,th)},
  // contorno de la planta: anda por afuera hasta la punta y vuelve por adentro
  con(m,e){const L=[],Z=this.Z,f=(z,s)=>{const w=this.le(this.W,z)*m.w+e,cx=-.009*smo(.04,.2,z);return[cx+s*w,z]};for(const z of Z)L.push(f(z,1));L.push([-.009,Z[Z.length-1]+e*.9]);for(let i=Z.length-1;i>=0;i--)L.push(f(Z[i],-1));L.push([0,Z[0]-e*.9]);for(let k=0;k<2;k++){const M=L.slice();for(let i=0;i<L.length;i++){const a=M[(i+L.length-1)%L.length],b=M[(i+1)%L.length];L[i]=[M[i][0]*.5+(a[0]+b[0])*.25,M[i][1]*.5+(a[1]+b[1])*.25]}}return L},
  // losa de suela entre dos alturas
  losa(m,c,y0,y1,e,z0=-1,z1=1,th=.25){const L=this.con(m,e).map(p=>[p[0],clamp(p[1],z0,z1)]),n=L.length,R=[[-.008,0],[0,.005],[.002,.5],[0,1],[-.006,1.06]],A=[],I=[];for(const[q,u]of R)for(const[x,z]of L){const l=Math.hypot(x,z-.08)||1,k=1+q/l,r=.012*smo(.19,.29,z)+.004*smo(-.06,-.105,z),y=u==.005?y0+.005:mix(y0,y1,u);A.push(x*k,this.y0+y+r,(z-.08)*k+.08)}for(let k=0;k<R.length-1;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n;I.push(a,b,a+n,a+n,b,b+n)}const o=A.length/3;A.push(0,this.y0+y0,.08,0,this.y0+y1,.08);for(let j=0;j<n;j++){const d=(j+1)%n;I.push(o,d,j);I.push(o+1,(R.length-1)*n+j,(R.length-1)*n+d)}return this.cara(c,A,I,th,[0,this.y0+(y0+y1)/2,.08])},
  // aro acolchado de la boca
  boca(m,c,r=.011){const A=[],I=[],n=22,q=7,y=this.y0+m.s+m.al,w=this.le(this.W,-.02)*m.w*(m.bota?.99:.84);for(let i=0;i<n;i++){const a=i/n*6.28319,sx=Math.sin(a),cz=Math.cos(a),X=sx*(w+.001),Z=-.022+cz*.068,Y=y-.004+.012*smo(.2,1,cz)+.01*smo(-.3,-1,cz)-.006*Math.abs(sx);for(let j=0;j<q;j++){const b=j/q*6.28319;A.push(X+sx*Math.cos(b)*r,Y+Math.sin(b)*r*.9,Z+cz*Math.cos(b)*r)}}for(let i=0;i<n;i++)for(let j=0;j<q;j++){const a=i*q+j,b=i*q+(j+1)%q,d=(i+1)%n*q+j,e=(i+1)%n*q+(j+1)%q;I.push(a,d,b,b,d,e)}const P=Carne.pz1(c,A,I,.35);/* tubo: la normal sale del centro del caño */let s=0;for(let i=0;i<n;i++){const k=i*q*3;s+=P.N[k]*Math.sin(i/n*6.28319)}if(s<0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}return s<0?Carne.pz1(c,A,I,.35):P},
  // qué horma lleva puesta, y hasta dónde tapa la pierna
  de(L){const f=L.uni?'borcego':L.feet||'gordas';return this.M[f]},
  tapa(L){const m=this.de(L);return m?(1.34-m.s-m.al)/1.19+.01:1.05},
  // saca un punto de la botamanga para afuera del calzado
  libra(m,P,i,kw){const y=P[i+1];if(y>-1.02)return;this.y0=-1.34;const x0=P[i],z0=P[i+2],l=Math.hypot(x0,z0)||1;for(let k=0;k<30;k++){const r=1+k*.003/l,x=(x0*r-.004)/kw,z=(z0*r+.014)/kw-.02;if(z<-.104||z>.28)break;const w=this.le(this.W,z)*m.w+.009,h=this.alto(m,z)+.028,yy=(y-this.y0-m.s)/h,cx=-.009*smo(.04,.2,z);if(yy>1||Math.abs(x-cx)>w*mix(1,.92,clamp(yy,0,1))){P[i]=x0*r;P[i+2]=z0*r;return}}},
  kw(){return{F:.93,M:.95,g:1.08,p:1.05,P:.98,c:.97}[Carne.v]||1},
  hace(k){const m=this.M[k],v=Carne.v,key=k+v;if(this.C[key])return this.C[key];this.y0=-1.34;const D=[],c=k=='borcego'?'#231d1f':'@shoe',su=k=='borcego'||m.bota?'#120f10':'@suela',nz=this.Z.length,nt=18;
    // capellada
    {const A=[],I=[];for(const z of this.Z)for(let j=0;j<=nt;j++)A.push(...this.pt(m,z,j/nt*2));for(let i=0;i<nz-1;i++)for(let j=0;j<nt;j++){const a=i*(nt+1)+j,b=a+nt+1;I.push(a,b,a+1,a+1,b,b+1)}for(const i of[0,nz-1])for(let j=1;j<nt;j++){const o=i*(nt+1);I.push(o,i?o+j+1:o+j,i?o+j:o+j+1)}D.push(this.cara(c,A,I,.1,[0,this.y0+.07,.06]))}
    const P=(...a)=>D.push(this.par(m,...a)),lz=m.bota?[.052,.17]:[.06,.158];
    if(m.baja){D.push(this.losa(m,'#c9ad7a',0,m.s+.004,.007),this.boca(m,c+'*.8',.006));D[D.length-1].P.forEach((q,i,A)=>{if(i%3==1)A[i]-=.004});P(c+'*.86',5,6,(u,w)=>[mix(.05,.11,u),mix(.55,1.45,w)],.0025)}
    else{
      // puntera, guardabarro, talón y franja del costado
      P(c+'*.78',7,14,(u,w)=>[mix(.185,.276,u),mix(.1,1.9,w)],.0035);
      for(const s of[0,1]){const T=t=>s?2-t:t;P(c+'*.56',6,5,(u,w)=>[mix(-.099,-.03+.03*(1-w),u),T(mix(.1,m.bota?.42:.56,w))],.0045);P(c+'*.66',12,3,(u,w)=>[mix(-.035,.2,u),T(mix(.09,.24+.07*Math.sin(u*3.1416),w))],.003);
        if(!m.bota)P(k=='skate'?'@lace':'@lace*.95',12,2,(u,w)=>[mix(-.03,.085,u)+.02*w,T(mix(.3,.42,w)+.2*u+.05*Math.sin(u*6.28))],.0035);
        // refuerzo de los ojales
        P(c+'*.6',8,2,(u,w)=>[mix(lz[0]-.01,lz[1]+.012,u),T(mix(.56,.74,w)-(m.bota?0:.04*u))],.005)}
      // lengua y cordones
      P(c+'*.5',8,5,(u,w)=>[mix(lz[0]-.012,lz[1],u),mix(.74,1.26,w)],.004);const n=m.cor||5;
      for(let i=0;i<n;i++){const z=mix(lz[0]+.002,lz[1]-.008,i/(n-1)),b=.0042;P(k=='borcego'?'#3a3236':'@lace',2,8,(u,w)=>[z+mix(-b,b,u)+(i%2?.004:-.004)*(w-.5),mix(.62,1.38,w)],.0105,.5)}
      // moño chico
      if(!m.bota)for(const s of[1,-1])P('@lace',4,2,(u,w)=>[lz[0]+.004+.02*Math.sin(u*3.1416)*(w*.7+.3),1+s*(.06+.24*u)],.015,.5);
      D.push(this.boca(m,c+'*.6',m.bota?.009:.0125));
      // suela
      const s=m.s;if(m.aire){D.push(this.losa(m,'@suela',s*.66,s+.011,.01),this.losa(m,'@suela*.5',0,s*.24,.01),this.losa(m,'@lace*.5',s*.2,s*.7,-.012,-1,1,1));const B=(x,z)=>{const A=[],I=[],q=10;for(const[r,y]of[[.011,.2],[.0135,.34],[.011,.46],[.0135,.58],[.011,.72]])for(let j=0;j<q;j++){const a=j/q*6.28319;A.push(x+Math.sin(a)*r,this.y0+s*y,z+Math.cos(a)*r)}for(let i=0;i<4;i++)for(let j=0;j<q;j++){const a=i*q+j,b=i*q+(j+1)%q;I.push(a,b,a+q,a+q,b,b+q)}D.push(this.cara('#c9ccd6',A,I,.5,[x,this.y0+s*.45,z]))};for(const z of[-.07,-.035,0,.036])for(const q of[1,-1])B(q*(this.le(this.W,z)*m.w-.006),z);D.push(this.losa(m,'@suela',s*.18,s*.72,.007,.065,1))}
      else{D.push(this.losa(m,su,s*.28,s+.011,m.hor?.0105:.008),this.losa(m,su+(su[0]=='@'?'*.55':''),0,s*.34,m.hor?.008:.0065));if(m.taco)D.push(this.losa(m,su,-.002,s*.3,.009,-1,-.005));if(m.hor)for(const q of[.52,.7])D.push(this.losa(m,'@suela*.82',s*q,s*(q+.06),.0128))}}
    const kw=this.kw();for(const d of D){for(let i=0;i<d.nv;i++){d.P[i*3]=d.P[i*3]*kw+.004;d.P[i*3+2]=(d.P[i*3+2]+.02)*kw-.014}}return this.C[key]=D},
  // caña de la bota sobre la canilla
  cana(){const v=Carne.v,key='cana'+v;if(this.C[key])return this.C[key];const B=Tela.base(),U={P:B.P,F:Tela.G.F},A=[],I=[],n=20,L=[[-1.16,.02],[-1.12,.019],[-1.06,.017],[-1.0,.016],[-.95,.017],[-.945,.006],[-.96,.003]];for(const[y,e]of L)for(let j=0;j<n;j++){const a=j/n*6.28319,q=Tela.toca(U,B.lx,0,y+.05,a,3),r=(q?q[0]:.05)+e;A.push(Math.sin(a)*r,y,Math.cos(a)*r)}for(let k=0;k<L.length-1;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n;I.push(a,b,a+n,a+n,b,b+n)}return this.C[key]=[this.cara('@shoe',A,I,.1,[0,-1.05,0])]}};
{const p0=Mod.pz;Mod.pz=function(n){if(Carne.on){const q=n.split('_');if(q[0]=='z'&&Zapas.M[q[1]])return Zapas.hace(L_(q[1]));if(q[0]=='zcana')return Zapas.cana();if(q[0]=='resor')return null}return p0.call(this,n)};
 const L_=k=>k=='gordas'&&Carne.L?.feet=='llantas'&&!Carne.L.uni?'llantas':k}
