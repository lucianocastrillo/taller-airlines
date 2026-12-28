// La forma de los cuerpos: hombros de bocha, brazo finito que se infla en el antebrazo, manos enormes de dedos largos, cintura mínima,
// patas anchas que se abren abajo, zapatones y cabeza chica. Se aplica sobre las piezas de Blender al leerlas, así toda la ropa acompaña.
// Las manos son mallas propias (manos.js, esculpidas con manos.py) y cambian de pose según lo que esté haciendo el personaje.
RY.elb=.385;RY.wri=.755;AL[0]=RY.elb;AL[1]=RY.wri-RY.elb;
Object.assign(CUER.f,{ax:.25,lx:.104});Object.assign(CUER.m,{ax:.282,lx:.114});Object.assign(CUER.p,{ax:.33,lx:.14});Object.assign(CUER.g,{ax:.362,lx:.138});
const Forma={cab:.84,
  // Curva suave por puntos [y, valor], de arriba para abajo
  cv(L,y){if(y>=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(y>=L[i][0]){const a=L[i-1],b=L[i];return mix(b[1],a[1],smo(b[0],a[0],y))}return L.at(-1)[1]},
  // Radio del brazo desnudo a cada altura
  BR:[[.0,.098],[-.07,.13],[-.13,.12],[-.21,.082],[-.29,.06],[-.35,.064],[-.42,.096],[-.5,.119],[-.57,.109],[-.65,.08],[-.7,.073]],
  // Cuánta tela sobra encima del brazo según la prenda
  TE:{buzo:.026,campera:.028,uni:.012,remera:.032,camisa:.024,cuero:.02,musc:.014},CU:{f:.9,m:.98,p:1.1,g:1.22},
  PX:[[.72,1],[.64,1.1],[.54,1.14],[.42,1.06],[.3,.9],[.18,.84],[.08,.83],[-.02,.86],[-.16,.88]],
  brazo(D,n){const[,t,b]=n.split('_'),g=this.CU[b]||1,mun=n[0]=='m',te=mun?.012:this.TE[t]??.02;
    for(const d of D){const P=d.P,piel=d.c[0]=='@'&&d.c.startsWith('@skin'),B={};
      for(let i=0;i<d.nv;i++){const k=Math.round(P[i*3+1]*16),q=B[k]||(B[k]=[0,0]);q[0]+=Math.hypot(P[i*3],P[i*3+2]);q[1]++}
      const av=y=>{const k=y*16,a=Math.floor(k),f=k-a,u=B[a]||B[a+1],w=B[a+1]||B[a];return u?mix(u[0]/u[1],w[0]/w[1],f):.08};
      for(let i=0;i<d.nv;i++){const j=i*3,y=P[j+1],r=Math.hypot(P[j],P[j+2])||1e-4,top=y>-.02,o=top?Math.max(.05,av(-.05)):av(y),T=(this.cv(this.BR,y)*g+(piel?0:te+(d.c=='#1d1517'?.004:0)))*Math.min(1.25,Math.max(.72,r/o)),k=(top?T/Math.max(r,.02)*Math.min(1,r/o):T/r),ab=1+.13*Math.max(0,P[j]/r)*smo(-.38,-.5,y);
        P[j]*=k*ab;P[j+2]*=k;P[j+1]=y*(y<0?RY.wri/.69:1)+.03*smo(-.14,.0,y)}}},
  // Piernas: muslo grueso, rodilla marcada y el pantalón que se abre abajo
  PA:{ancho:[[.05,.8],[-.04,.92],[-.2,1.02],[-.38,.94],[-.6,.84],[-.8,.96],[-1.05,1.26],[-1.24,1.46]],cargo:[[.05,.8],[-.04,.92],[-.2,1.02],[-.4,.96],[-.62,.86],[-.85,.98],[-1.1,1.16],[-1.24,1.2]],jog:[[.05,.8],[-.04,.92],[-.2,1.04],[-.4,.97],[-.62,.84],[-.85,1.04],[-1.05,1.2],[-1.14,1.04],[-1.2,1.04]],roto:[[.05,.8],[-.04,.92],[-.2,1.04],[-.4,.96],[-.62,.82],[-.82,1],[-1.05,.96],[-1.2,1]],_:[[.05,.8],[-.04,.92],[-.2,1.08],[-.4,1],[-.62,.82],[-.82,1.12],[-1.02,.98],[-1.2,1]]},
  pierna(D,n){const t=n.split('_')[1],L=this.PA[t]||this.PA._,on=t=='ancho'?.055:t=='cargo'||t=='jog'?.035:0;for(const d of D){const P=d.P;for(let i=0;i<d.nv;i++){const j=i*3,y=P[j+1],a=Math.atan2(P[j],P[j+2]),k=this.cv(L,y)*(1+on*(1-smo(-.75,-.5,y))*Math.sin(y*34+Math.sin(a)*1.6));P[j]*=k;P[j+2]*=k}}},
  torso(D,n){const p=/_p$/.test(n),co=/^(t_|rayas|chaleco|placa)/.test(n)&&!n.startsWith('t_uni'),X=n.startsWith('pel')?[[.2,1.1],[0,1.06]]:this.PX;for(const d of D){const P=d.P;for(let i=0;i<d.nv;i++){const j=i*3,y=P[j+1],y0=co&&y<.14?.14+(y-.14)*.6:y,z=P[j+2];let k=this.cv(X,y);if(co&&y<.14)P[j+1]=.14+(y-.14)*.6;if(p)k=mix(k,1.04,.75);P[j]*=k;const lomo=smo(.3,.52,y)*(1-smo(.62,.76,y)),pec=smo(.34,.46,y)*(1-smo(.54,.64,y)),ci=smo(.0,.12,y)*(1-smo(.2,.34,y));P[j+2]=z*(n.startsWith('pel')?1.1:1)*(1+(z<0?.24*lomo:.16*pec)-(p?0:.1*ci))*(p&&z>0?mix(.62,1.06,smo(.04,.27,y0)):1)}}},
  zapa(D,s,h){for(const d of D){const P=d.P;for(let i=0;i<d.nv;i++){const j=i*3;P[j]*=s;P[j+2]*=s*1.02;P[j+1]=-1.34+(P[j+1]+1.34)*h}}},
  // Las normales se recalculan suaves: son superficies redondas y así no queda ninguna cara dada vuelta
  norm(D){for(const d of D){const{P,I,nv}=d,N=new Float32Array(nv*3),M=new Map(),id=new Int32Array(nv);for(let i=0;i<nv;i++){const k=Math.round(P[i*3]*4e3)+'_'+Math.round(P[i*3+1]*4e3)+'_'+Math.round(P[i*3+2]*4e3);let a=M.get(k);if(a===undefined)M.set(k,a=i);id[i]=a}
      for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[I[i],I[i+1],I[i+2]]){const w=id[q]*3;N[w]+=x;N[w+1]+=y;N[w+2]+=z}}
      for(let i=0;i<nv;i++){const w=id[i]*3,l=Math.hypot(N[w],N[w+1],N[w+2]);if(l>1e-9){const x=N[w]/l,y=N[w+1]/l,z=N[w+2]/l,dt=x*d.K[i*3]+y*d.K[i*3+1]+z*d.K[i*3+2];if(dt>.1){d.N[i*3]=d.K[i*3]=x;d.N[i*3+1]=d.K[i*3+1]=y;d.N[i*3+2]=d.K[i*3+2]=z}}}}},
  // Una mano: pose y contextura. sube hasta la muñeca nueva
  mano(p,b){const[o,nv,ni]=MANI[p]||MANI.abierta,bf=this.bf||(this.bf=(()=>{const s=atob(MANB),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer})()),q=new Int16Array(bf,o,nv*3),m=new Int8Array(bf,o+nv*6+ni*2,nv*3),w=new Int8Array(bf,o+nv*9+ni*2,nv),z=new Int8Array(bf,o+nv*10+ni*2,nv),k=this.MK[b]||1,P=new Float32Array(nv*3),N=new Float32Array(nv*3),Y=new Float32Array(nv),X=new Float32Array(nv),T=new Float32Array(nv);
    for(let i=0;i<nv*3;i++){P[i]=q[i]/12000*k;N[i]=m[i]/127}// En los dedos la tinta de afuera va finita: con la gruesa se comía la mano. La raya entre dedo y dedo va pintada
    for(let i=0;i<nv;i++){T[i]=.15+.42*smo(-.06,-.22,P[i*3+1]);P[i*3+1]-=RY.wri;Y[i]=w[i]/127;X[i]=z[i]/127}return[{c:'@mano',t:0,r:1,P,N,K:N,T,X,I:new Uint16Array(bf,o+nv*6,ni),nv,ni,Y}]},
  // Torso y brazo en cuero: Z es la sombra de cada músculo
  cuero(n,b){const[o,nv,ni]=CUEI[n],bf=this.cf||(this.cf=(()=>{const s=atob(CUEB),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer})()),q=new Int16Array(bf,o,nv*3),m=new Int8Array(bf,o+nv*6+ni*2,nv*3),w=new Int8Array(bf,o+nv*9+ni*2,nv),P=new Float32Array(nv*3),N=new Float32Array(nv*3),Z=new Float32Array(nv),t=n[0]=='t',k=t?{f:1,m:1.1,p:1.2,g:1.3}[b]:this.CU[b]/.95;
    for(let i=0;i<nv*3;i++){P[i]=q[i]/12000;N[i]=m[i]/127}for(let i=0;i<nv;i++){const j=i*3,y=P[j+1];Z[i]=w[i]/127;if(t&&y<.1){const q=smo(-.02,.1,y);P[j]*=mix(.55,1,q);P[j+2]*=mix(.55,1,q);P[j+1]=Math.max(y,-.03)}P[j]*=t?mix(k,1,smo(.6,.7,y)):k;P[j+2]*=t?mix(1+(k-1)*.6,1,smo(.6,.7,y)):k;if(t&&b=='p'){const g=Math.exp(-(((y-.12)/.17)**2));P[j]*=1+.3*g;P[j+2]+=P[j+2]>0?.17*g:0;Z[i]*=1-.6*g}}
    const d={c:'@skin',t:0,r:0,P,N,K:N,I:new Uint16Array(bf,o+nv*6,ni),nv,ni,Z};if(b=='p'){d.K=N.slice();this.norm([d])}return[d]},MK:{f:.86,m:.92,p:.96,g:1.06},
  // Cinturón con hebilla o elástico: una banda que sigue el borde de arriba del pantalón
  cinto(k,D){const n=32,R=new Float32Array(n),y0=.125,el=k=='elas';for(const d of D)for(let i=0;i<d.nv;i++){const x=d.P[i*3],y=d.P[i*3+1],z=d.P[i*3+2];if(y<.07)continue;const a=Math.round((Math.atan2(x,z)/6.2832+1)*n)%n;R[a]=Math.max(R[a],Math.hypot(x,z))}for(let q=0;q<4;q++)for(let i=0;i<n;i++)if(!R[i])R[i]=Math.max(R[(i+1)%n],R[(i+n-1)%n]);
    const S0=R.map((r,i)=>(R[(i+n-1)%n]+r*2+R[(i+1)%n])/4),P=[],I=[],h=el?.03:.034,pr=[[-h,.004],[-h*.7,.02],[h*.7,.02],[h,.004],[h,-.03]];for(let i=0;i<n;i++){const a=i/n*6.2832;for(const[y,o]of pr){const r=S0[i]+o;P.push(Math.sin(a)*r,y0+y,Math.cos(a)*r)}}const m=pr.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=(i+1)%n*m+j;I.push(a,b,a+1,b,b+1,a+1)}
    const mk=(c,P,I)=>{const N=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){const l=Math.hypot(P[i],P[i+2])||1;N[i]=P[i]/l;N[i+2]=P[i+2]/l}return{c,t:.25,r:0,P:new Float32Array(P),N,K:N.slice(),I:new Uint16Array(I),nv:P.length/3,ni:I.length}},L=[mk(el?'@pants*.78':'@cinto',P,I)];
    if(!el){const z=S0[0]+.026,B=[],J=[],q=(x0,x1,y0,y1,z)=>{const b=B.length/3;B.push(x0,y0,z,x1,y0,z,x1,y1,z,x0,y1,z);J.push(b,b+1,b+2,b,b+2,b+3)};q(-.045,.045,y0-.036,y0-.02,z);q(-.045,.045,y0+.02,y0+.036,z);q(-.045,-.029,y0-.02,y0+.02,z);q(.029,.045,y0-.02,y0+.02,z);const d=mk('@hebi',B,J);d.t=1;for(let i=0;i<d.nv;i++){d.N[i*3]=0;d.N[i*3+2]=1}L.push(d)}return L},
  // Las versiones de cada brazo según la mano: escondidas, para que nadie las recorra como si fueran partes del cuerpo
  va(G,k){if(!G['_'+k])Object.defineProperty(G,'_'+k,{value:{'':G[k]},enumerable:false});return G['_'+k]},
  hay:/^(b|mun|p|z|zcana|cana|t|pel|cad|chaleco|placa|mochila|funda|rin|cadp|rayas|print|pcal|pest|pray|pol)_/};
{const pz=Mod.pz;Mod.pz=function(n){if(n in this.pc)return this.pc[n];const mh=n.match(/^m_(abierta|puno|indice|cuernos|palma|garra|pinza)_([fmpg])$/);if(mh)return this.pc[n]=Forma.mano(mh[1],mh[2]);
    const cu=n.match(/^([tb]_pelado)_([fmpg])$/);if(cu)return this.pc[n]=Forma.cuero(cu[1],cu[2]);
    const ci=n.match(/^(cinto|elas)_([fmpg])$/);if(ci)return this.pc[n]=Forma.cinto(ci[1],this.pz('pel_'+ci[2]));
    const D=pz.call(this,n);if(!D||!Forma.hay.test(n))return D;if(n[0]=='b'||n.startsWith('mun'))Forma.brazo(D,n);else if(/^p_/.test(n))Forma.pierna(D,n);else if(n[0]=='z'&&n[1]=='_')Forma.zapa(D,1.12,1.06);else if(/cana_/.test(n))Forma.zapa(D,1.12,1.02);else Forma.torso(D,n);Forma.norm(D);return D};
  // Cabeza chica, y la mano que agarra las cosas en el lugar del puño nuevo
  const bd=Rig.build;Rig.build=function(A,g,w){bd.call(this,A,g,w);A.head.scale.setScalar(Forma.cab)};
  // Pose de cada mano: rehace el brazo con esa mano y lo guarda. Los que comparten cuerpo comparten también esto
  Actor.prototype.mano=function(k,p){if(!this.sk||!this.g)return;const c=k=='armL'?'mnL':'mnR';if(this[c]==p)return;this[c]=p;const G=this.g,b=Forma.va(G,k);let g=b[p];if(!g){const L=this.look;Mod.mp=p;try{g=Mod.brazo1(L,k)}finally{Mod.mp=''}b[p]=g}for(const m of this[k].children)if(m.isSkinnedMesh)m.geometry=g}
  // Al cambiar la calidad o irse el personaje, se sueltan las manos que se armaron
  const sol=(A,t)=>{A.mano?.('armR','');A.mano?.('armL','');if(A.own&&A.g)for(const k of['armR','armL']){const b=A.g['_'+k];if(b)for(const p in b)if(p&&(t||b[p]!==A.g[k])){b[p].dispose();delete b[p]}}},d0=Actor.prototype.detail,x0=Actor.prototype.dispose;
  Actor.prototype.detail=function(){sol(this);d0.call(this)};Actor.prototype.dispose=function(){sol(this,1);x0.call(this)}}
