// Choques exactos: el auto es una caja con el tamaño que se ve y choca contra cada pared, poste, cantero y auto con su forma, no contra una grilla.
// Cuando toca algo, sale empujado justo lo que se metió y el golpe cambia la velocidad y el giro según dónde pegó.
const Cho={A:{},B:{},L:[],vs:0,
  caja(d,x=me.x,z=me.z,f=d.f){const o=this.A,C=!d.rc&&CHP[d.k],S0=CARS[d.k].sz;o.x=x;o.z=z;o.hl=C?C.L*CS/2-.04:S0[0]-.05;o.hw=C?C.W*CS/2-.02:S0[1]-.05;o.s=Math.sin(f);o.c=Math.cos(f);return o},
  bb(s){const o=this.B;o.x=(s.x0+s.x1)/2;o.z=(s.z0+s.z1)/2;o.hl=(s.z1-s.z0)/2;o.hw=(s.x1-s.x0)/2;o.s=0;o.c=1;return o},
  ob(x,z,f,hl,hw){const o=this.B;o.x=x;o.z=z;o.hl=hl;o.hw=hw;o.s=Math.sin(f);o.c=Math.cos(f);return o},
  // Dos cajas giradas. Devuelve [nx, nz, cuánto se pisan] con n apuntando de b hacia a, o null
  sat(a,b){const dx=a.x-b.x,dz=a.z-b.z;let m=1e9,nx=0,nz=0;for(const[ux,uz]of[[a.s,a.c],[a.c,-a.s],[b.s,b.c],[b.c,-b.s]]){const p=dx*ux+dz*uz,r=a.hl*Math.abs(a.s*ux+a.c*uz)+a.hw*Math.abs(a.c*ux-a.s*uz)+b.hl*Math.abs(b.s*ux+b.c*uz)+b.hw*Math.abs(b.c*ux-b.s*uz),o=r-Math.abs(p);if(o<=0)return null;if(o<m-1e-4){m=o;const g=p<0?-1:1;nx=ux*g;nz=uz*g}}return[nx,nz,m]},
  // Dónde se tocan: el promedio de las puntas de una que están adentro de la otra
  punto(a,b){let x=0,z=0,n=0;for(const[p,q]of[[a,b],[b,a]])for(const i of[-1,1])for(const j of[-1,1]){const X=p.x+p.s*p.hl*i+p.c*p.hw*j,Z=p.z+p.c*p.hl*i-p.s*p.hw*j,dx=X-q.x,dz=Z-q.z;if(Math.abs(dx*q.s+dz*q.c)<=q.hl+.03&&Math.abs(dx*q.c-dz*q.s)<=q.hw+.03){x+=X;z+=Z;n++}}if(n)return[x/n,z/n];const dx=b.x-a.x,dz=b.z-a.z,u=clamp(dx*a.s+dz*a.c,-a.hl,a.hl),v=clamp(dx*a.c-dz*a.s,-a.hw,a.hw);return[a.x+a.s*u+a.c*v,a.z+a.c*u-a.s*v]},
  cerca(x,z,r,f){const V=++this.vs,H=W.hash;for(let a=Math.floor((x-r)/8);a<=Math.floor((x+r)/8);a++)for(let b=Math.floor((z-r)/8);b<=Math.floor((z+r)/8);b++){const L=H.get(a*1000+b);if(L)for(const s of L)if(s.vC!==V){s.vC=V;if(!s.off&&s.x1>x-r&&s.x0<x+r&&s.z1>z-r&&s.z0<z+r&&f(s))return 1}}return 0},
  libre(x,z,f,d){const a=this.caja(d,x,z,f);return!this.cerca(x,z,3.7,s=>{const q=this.sat(a,this.bb(s));return q&&q[2]>.35})},
  // El golpe. im: qué tan liviano es lo otro (0 es pared). ox, oz: su velocidad. Devuelve con cuánta fuerza fue
  pega(d,a,nx,nz,P0,im,ox=0,oz=0){const rx=P0[0]-a.x,rz=P0[1]-a.z,w=d.w||0,vx=d.vx+w*rz-ox,vz=d.vz-w*rx-oz,vn=vx*nx+vz*nz;if(vn>=0)return 0;const I=3/(a.hl*a.hl+a.hw*a.hw),l=rz*nx-rx*nz,e=vn<-5?.24:.06,j=-(1+e)*vn/(1+im+l*l*I);d.vx+=j*nx;d.vz+=j*nz;let W1=w+clamp(j*l*I,-2.6,2.6);
    // roce: raspa de costado y frena un poco
    const tx=-nz,tz=nx,vt=vx*tx+vz*tz,q=clamp(-vt*.5,-j*.22,j*.22);d.vx+=q*tx;d.vz+=q*tz;d.w=clamp(W1,-4,4);this.j=j;return-vn},
  fx(d,nx,nz,v){if(v<3.2)return;const w=d.w;Fis3.choque(d,nx,nz,v);d.w=w},
  resuelve(d){if(!d.rc&&!Ram.J){const q=Ram.muroA(d);if(q){const v=d.vx*q[0]+d.vz*q[1];if(v>0){d.vx-=q[0]*v*1.15;d.vz-=q[1]*v*1.15;this.fx(d,-q[0],-q[1],v)}}}for(let it=0;it<3;it++){const a=this.caja(d);let b=null,q=null;this.cerca(a.x,a.z,3.7,s=>{if(s.car&&!d.rc){const o=Chapa.de?.(s);if(o&&o.k=='p'){const k=this.sat(a,this.ob(o.x,o.z,o.f,2.78,1.2));if(k&&(!q||k[2]>q[2])){q=k;b=o;b.esA=1}return}}const k=this.sat(a,this.bb(s));if(k&&(!q||k[2]>q[2])){q=k;b=s}});if(!q)break;const auto=b.esA&&b.k=='p',B=auto?this.ob(b.x,b.z,b.f,2.78,1.2):this.bb(b),P0=this.punto(a,B),[nx,nz,m]=q;me.x+=nx*(m+.002);me.z+=nz*(m+.002);a.x=me.x;a.z=me.z;const im=auto?.85:0,v=this.pega(d,a,nx,nz,P0,im);
      if(v>.4){this.fx(d,nx,nz,v);if(auto&&v>2.6){const j=this.j*.85,s=Math.sin(b.f),c=Math.cos(b.f),rx=P0[0]-b.x,rz=P0[1]-b.z;Fis4.empuja(b,-nx*j,-nz*j,clamp(-(rz*nx-rx*nz)*j*.26,-2.8,2.8));if(v>4.5)Chapa.pega(b,v*1.5,P0[0],.75,P0[1],-nx,-nz,clamp(v*.02,.04,.24))}}}
    me.x=clamp(me.x,W.gx+3.5,W.gx+W.gw-3.5);me.z=clamp(me.z,W.gz+3.5,W.gz+W.gh-3.5)},
  // Lo que se mueve solo: estacionados que van patinando, tránsito, colectivos, trole y los autos de los demás
  moviles(d){const a=this.caja(d),t=(X,Z,f,hl,hw,im,ox,oz,fn)=>{if(Math.abs(X-a.x)>hl+3.6||Math.abs(Z-a.z)>hl+3.6)return;const B=this.ob(X,Z,f,hl,hw),q=this.sat(a,B);if(!q)return;const P0=this.punto(a,B),[nx,nz,m]=q;me.x+=nx*m;me.z+=nz*m;a.x=me.x;a.z=me.z;const v=this.pega(d,a,nx,nz,P0,im,ox,oz);if(v>.4)this.fx(d,nx,nz,v);fn?.(v,nx,nz,P0)};
    for(const o of Chapa.D)if(o.k=='p'&&o.mv)t(o.x,o.z,o.f,2.78,1.2,.85,o.vx,o.vz,(v,nx,nz)=>{if(v>.3){o.vx-=nx*this.j*.85;o.vz-=nz*this.j*.85}});
    for(const c of Autos.near(9)){if(c.hide>0)continue;const go=c.wait>0?0:5;t(c.x,c.z,Math.atan2(c.hx||0,c.hz||1),2.78,1.2,.5,(c.hx||0)*go,(c.hz||0)*go,(v)=>{c.wait=Math.max(c.wait||0,v>5?2.6:1);if(v>5&&(c.ch3||0)<time){c.ch3=time+.3;Autos.hit(c,Math.min(55,v*3))}})}
    if(typeof Bondi!='undefined'&&Bondi.a?.visible)t(Bondi.x,Bondi.z,Bondi.f,3.95,1.12,.15,0,0);for(const b of Cba.B||[])t(b.x,b.z,b.f,5.05,1.27,.1,0,0);
    for(const[id,o]of Cars.o)if(o.visible)t(o.position.x,o.position.z,o.rotation.y,2.7,1.17,.6,0,0);
    if(me.x!=a.x)return;this.resuelve(d)}};
