// Marcha: caminar, trotar y correr a fondo con ángulos medidos en gente de verdad (cadera, rodilla y pie en grados, a lo largo de un paso completo).
// De esas curvas sale por dónde pasa cada tobillo; rig.js lo usa para apoyar los pies sin patinar. El brazo va siempre con la pierna contraria.
// du: cuánto del ciclo está apoyado. vr: velocidad a la que esas curvas son exactas. El ciclo arranca cuando el pie toca el piso.
const Marcha={
  G:[
    {du:.61,vr:1.8,bob:.026,baja:.03,px:.038,cad:.09,lad:.05,pecho:.07,incl:.02,am:.34,me:.02,co:.3,cof:.24,ab:.15,gi:.06,
      h:[0,28,.1,24,.2,15,.3,5,.4,-4,.5,-11,.56,-9,.62,-2,.7,13,.8,27,.88,31,.95,29],k:[0,4,.08,13,.15,17,.25,13,.35,7,.43,5,.5,12,.56,24,.62,40,.7,60,.76,61,.85,38,.93,10,.97,3],p:[0,-20,.05,-8,.1,0,.35,0,.43,8,.5,20,.56,38,.62,58,.7,56,.8,20,.88,-8,.95,-20]},
    {du:.34,vr:4.8,bob:-.055,baja:.07,px:.022,cad:.1,lad:.05,pecho:.16,incl:.085,am:.6,me:.3,co:1.22,cof:.26,ab:.2,gi:.16,
      h:[0,36,.08,32,.17,18,.26,2,.34,-14,.4,-17,.48,-8,.58,14,.68,34,.78,46,.86,46,.94,39],k:[0,16,.08,30,.17,40,.26,30,.34,20,.4,30,.48,58,.58,88,.68,92,.78,68,.88,32,.95,15],p:[0,-8,.05,0,.2,2,.27,18,.34,48,.42,72,.52,88,.62,80,.72,50,.84,5,.92,-12]},
    {du:.25,vr:8.6,bob:-.045,baja:.075,px:.012,cad:.17,lad:.04,pecho:.2,incl:.25,am:.98,me:.3,co:1.5,cof:.16,ab:.18,gi:.17,
      h:[0,36,.06,30,.125,14,.19,-6,.25,-22,.31,-27,.4,-14,.5,12,.6,42,.7,64,.78,68,.87,56,.95,42],k:[0,22,.06,34,.125,38,.19,28,.25,16,.31,32,.4,76,.5,112,.6,118,.7,96,.8,58,.9,24,.96,16],p:[0,2,.05,2,.14,8,.2,30,.25,56,.33,88,.45,105,.56,85,.68,45,.8,5,.9,-10,.96,-6]}],
  N:24,M:48,
  // curva que pasa por los puntos y cierra sobre sí misma
  cu(a,u){const n=a.length/2,X=i=>a[2*((i%n+n)%n)]+Math.floor(i/n),Y=i=>a[2*((i%n+n)%n)+1];let i=n-1;while(i>0&&a[2*i]>u)i--;const x1=X(i),x2=X(i+1),y1=Y(i),y2=Y(i+1),h=x2-x1,m1=(y2-Y(i-1))/(x2-X(i-1))*h,m2=(Y(i+2)-y1)/(X(i+2)-x1)*h,t=(u-x1)/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*y1+(t3-2*t2+t)*m1+(3*t2-2*t3)*y2+(t3-t2)*m2},
  // cuánto sube el tobillo por pararse en la punta o en el talón
  alza:p=>p>0?Math.sin(Math.min(1.57,p))*.19:Math.sin(-p)*.09,
  arma(){const R=Math.PI/180,A=RY.knee,B=RY.ank-RY.knee;for(const g of this.G){const at=u=>{const h=this.cu(g.h,u)*R,k=h-Math.max(3,this.cu(g.k,u))*R;return[A*Math.sin(h)+B*Math.sin(k),-A*Math.cos(h)-B*Math.cos(k),this.cu(g.p,u)*R]},a=at(0),b=at(g.du);g.L=a[0]-b[0];g.z0=a[0];g.ap=[];g.ai=[];
      const H=u=>HIP-.014-g.baja+g.bob*Math.cos(12.5664*(u-g.du/2));for(let i=0;i<=this.N;i++){const k=i/this.N,p=at(k*g.du)[2];g.ap.push([g.z0-g.L*k,this.alza(p),p])}
      const y=u=>H(u)+at(u)[1]-.15,e0=this.alza(b[2])-y(g.du),e1=this.alza(a[2])-y(0);for(let i=0;i<=this.M;i++){const k=i/this.M,u=(g.du+(1-g.du)*k)%1,q=at(u),c=1-smo(0,.45,k),d=smo(.6,1,k);g.ai.push([q[0],Math.max(y(u)+e0*c+e1*d,.02*Math.sin(3.1416*k)+this.alza(q[2])*.8),q[2]])}}},
  // mezcla de las tres según la velocidad, para este cuerpo
  de(R,v,gw,dt){if(!this.G[0].L)this.arma();const m=R.mh||(R.mh={w:[1,0,0],v});if(dt>0)m.v+=(v-m.v)*Math.min(1,dt*9);const j=smo(2.3,3.8,m.v),s=smo(5.7,8.2,m.v),w=m.w;w[0]=1-j;w[1]=j*(1-s);w[2]=j*s;for(const k of['du','vr','L','bob','baja','px','cad','lad','pecho','incl','am','me','co','cof','ab','gi'])m[k]=w[0]*this.G[0][k]+w[1]*this.G[1][k]+w[2]*this.G[2][k];m.k=Math.min(1.22,Math.max(.6,Math.sqrt(m.v/m.vr)));const k=Math.min(1,m.k);m.L*=m.k;m.bob*=k;m.am*=m.k;m.cad*=k;return m},
  Q:[0,0,0],
  pie(m,u){const ap=u<m.du,N=ap?this.N:this.M,x=(ap?u/m.du:(u-m.du)/(1-m.du))*N,i=Math.min(N-1,x|0),f=x-i,o=this.Q,k=Math.min(1,m.k);o[0]=o[1]=o[2]=0;for(let n=0;n<3;n++){const w=m.w[n];if(!w)continue;const T=ap?this.G[n].ap:this.G[n].ai,a=T[i],b=T[i+1];for(let c=0;c<3;c++)o[c]+=w*(a[c]+(b[c]-a[c])*f)}o[0]=o[0]*m.k+m.incl*.6;o[1]*=k;o[2]*=k;return o},
  // hombro [x, y, z] y codo. u=0: el brazo está adelante de todo. pe: lleva algo pesado en esa mano, así que va más bajo y se mueve menos
  B:[0,0,0,0],
  brazo(m,u,uz,s,ln,pe){const a=6.2832*(u+.02),d=uz<-.25?-1:1,c=Math.cos(a)*d,b=Math.sin(a)*d,o=this.B,j=1-m.w[0];o[0]=m.me-m.am*c-ln*.55;o[1]=-s*m.gi;o[2]=s*(m.ab+.07*j*Math.max(0,-c));o[3]=-(m.co+m.cof*c)+.26*j*Math.max(0,b);if(pe){const q=1-m.w[0];o[0]=o[0]*(1-.3*q)+.1*q;o[3]*=1-.38*q}return o},
  // ---- El brazo no se mete en el cuerpo: se mide el torso con la ropa puesta y, si el codo o la mano caen adentro, el brazo se abre lo justo
  perfil(g){if(g.userData.pf)return g.userData.pf;const P=g.attributes.position,B=12,y0=-.1,h=.1,o=[];for(let i=0;i<B;i++)o.push([.05,-.05,.05]);for(let i=0;i<P.count;i++){const b=Math.floor((P.getY(i)-y0)/h);if(b<0||b>=B)continue;const q=o[b],x=Math.abs(P.getX(i)),z=P.getZ(i);if(x>q[0])q[0]=x;if(z<q[1])q[1]=z;if(z>q[2])q[2]=z}return g.userData.pf=o},
  // cuánto falta para salir del torso, de costado
  falta(pf,x,y,z,r){const b=Math.max(0,Math.min(pf.length-1.001,(y+.1)/.1-.5)),i=b|0,f=b-i,q=pf[i],w=pf[i+1],m=k=>q[k]+(w[k]-q[k])*f,zb=m(1),zf=m(2),c=(zb+zf)/2,hd=(zf-zb)/2+r,u=(z-c)/hd;if(u<=-1||u>=1)return 0;return Math.max(0,(m(0)+r)*Math.pow(1-u*u*u*u,.5)-x)},
  Va:new THREE.Vector3(),Vb:new THREE.Vector3(),
  separa(A,k){const g=A.torso?.children.find(c=>c.isSkinnedMesh)?.geometry;if(!g)return;const pf=this.perfil(g),cy=A.chest.position.y,a=this.Va,b=this.Vb,w=A.torso.scale.x||1;for(const n of['L','R']){if(n=='L'&&A.bol>.05)continue;const s=n=='R'?1:-1,M=A['arm'+n],E=A['elb'+n],T=M.rotation;for(let i=0;i<3;i++){a.copy(E.position).applyQuaternion(M.quaternion);b.set(0,-.37,0).applyQuaternion(E.quaternion).applyQuaternion(M.quaternion);const X=M.position.x+a.x,Y=M.position.y+a.y+cy,Z=M.position.z+a.z,f=this.falta(pf,s*X,Y,Z,.085),h=Math.max(this.falta(pf,s*(X+b.x*.5),Y+b.y*.5,Z+b.z*.5,.07),this.falta(pf,s*(X+b.x),Y+b.y,Z+b.z,.055));if(f<.004&&h<.004)break;const fl=Math.min(1,Math.abs(b.z)/.3);T.z+=s*Math.min(.3,Math.max(f/.39,h*(1-fl)/.6)*.9)*k;const r=h-f*.9;if(r>0&&fl>.1)T.y+=s*Math.min(.3,r*fl/.33*.8)*k}}}};
