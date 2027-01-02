// Manejar en primera persona. Cada mano es una sola pieza cerrada sobre el aro, hecha con el mismo campo de distancias que las del fierro:
// gira pegada al volante y no se puede desencajar. El antebrazo es otra pieza que sale de la muñeca y busca el codo. Volante, relojes y espejo nuevos.
Object.assign(Mano1.H,{
  // Mano derecha en el volante. Y: para dónde sube el aro. X: para afuera. Z: hacia el que maneja. Centro del aro en 0,0,0
  vo(){const D=Mano1.dd,Y=[.054,.018,-.018,-.052],r=[.0178,.0182,.0176,.0158],L=Y.map((y,i)=>D([.058,y+.004,-.006],[.046,y,-.054],[-.006,y-.004,-.061],[-.049,y-.006,-.026],r[i]));
    return{palma:[[.072,-.07,.13,.06,.05,.0,.03,.0225],[.076,-.078,.13,.061,.018,.002,.031,.0225],[.078,-.086,.13,.06,-.016,.004,.031,.0225],[.078,-.094,.13,.057,-.048,.006,.029,.021],[.07,-.07,.12,.03,-.03,.062,.032,.027],[.078,-.088,.13,.082,-.12,.175,.036,.034]],
      dedos:[...L,[[.03,-.03,.062,.014,.02,.06,.0255,.0205],[.014,.02,.06,.006,.062,.054,.0205,.0185],[.006,.062,.054,.004,.096,.044,.0185,.016]]],unas:[[.003,.095,.06,.0125]],mu:[.082,-.12,.175],ej:[0,0,1]}},
  vi(){const h=Mano1.H.vo(),m=s=>[-s[0],s[1],s[2],-s[3],s[4],s[5],s[6],s[7]];return{palma:h.palma.map(m),dedos:h.dedos.map(F=>F.map(m)),unas:h.unas.map(u=>[-u[0],u[1],u[2],u[3]]),mu:[-h.mu[0],h.mu[1],h.mu[2]],ej:[0,0,1]}}});
Object.assign(Hab,{
  E1:.56,
  volante(k){const c=this.K[k]||this.K.dunita,V=[],R0=.178;
    V.push([new THREE.TorusGeometry(R0,.0158,14,64),'#1b191d',0,0,0,1,1,1]);
    // empuñaduras más gordas, costura y marca del centro
    for(const[a,l]of[[-.45,1.05],[2.54,1.05]])V.push([new THREE.TorusGeometry(R0,.0182,14,26,l),'#26232a',0,0,0,1,1,1,0,0,a]);
    for(let i=0;i<44;i++){const a=i/44*6.2832;V.push([S.box,'#6d6258',Math.cos(a)*(R0-.0165),Math.sin(a)*(R0-.0165),-.004,.0016,.009,.0026,0,0,a+.5])}
    V.push([new THREE.TorusGeometry(R0,.0172,10,8,.09),c.b,0,0,0,1,1,1,0,0,1.526]);
    // rayos: dos a los costados y uno abajo, con su botonera
    const ray=(P,z,d,q,b=.003)=>V.push([Manejo.smooth(Manejo.ext(Manejo.poly(P.map(p=>[p[0],p[1]])),d,b,2),40),q,0,0,z,1,1,1,0,-1.5708,0]);
    for(const a of[0,3.1416,-1.5708]){const w=a==-1.5708?.026:.034;V.push([S.box,'#2b282f',Math.cos(a)*.112,Math.sin(a)*.112,.006,.12,w,.013,0,0,a],[S.box,'#8d8a90',Math.cos(a)*.118,Math.sin(a)*.118,-.0012,.088,w*.42,.004,0,0,a]);if(a!=-1.5708)for(const q of[-1,1])V.push([S.box,'#121014',Math.cos(a)*.098,q*.0115,-.003,.022,.012,.006])}
    // tapa del medio: acolchada, con borde cromado
    V.push([new THREE.SphereGeometry(1,24,12),'#232026',0,-.002,.006,.062,.05,.026],[new THREE.TorusGeometry(1,.05,8,36),'#15131a',0,-.002,.002,.061,.049,.06],[S.cyl,'#a7a4a8',0,-.002,-.0195,.015,.004,.015,1.571],[S.cyl,c.b,0,-.002,-.0215,.011,.004,.011,1.571]);
    V.push([S.cyl,'#17151a',0,0,.05,.034,.09,.034,1.571]);return merge(V)},
  brazos(C){if(!me.a||Cabina.seat()!=0)return;const L=me.a.look,sk=L.skin||'#c98a62',g=new THREE.Group(),mt=this.mm||(this.mm=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:perGrad})),s=this.E1,corta=!L.uni&&['remera','camiseta','musculosa','pelado','musc','chomba'].includes(L.top)||L.sr,man=L.uni?'#2a3550':L.hood||'#c8322f';
    const mk=(n,x)=>{const h=new THREE.Group(),f=new THREE.Group(),a=(G,o)=>{const m=new THREE.Mesh(G,mt);m.frustumCulled=m.castShadow=false;o.add(m)};h.matrixAutoUpdate=false;a(Mano1.pinta(n,sk),h);a(Mano1.tubo([0,0,-.02],[0,0,.75],.0365,corta?.08:.066,sk),f);if(!corta)a(Mano1.tubo([0,0,.06],[0,0,.75],.05,.105,man,.05,0,1,1),f);if(x<0&&!L.uni)a(Mano1.aro([0,0,.03],[0,0,1],.041,.0055,'#b08a3e'),f);else a(Mano1.aro([0,0,.03],[0,0,1],.041,.008,'#22202a'),f);g.add(h,f);const mu=Mano1.H[n]().mu;return{h,f,x,mu:new THREE.Vector3(...mu),an:0,off:0,sl:0}};
    this.R=mk('vo',-.27);this.L=mk('vi',.27);this.gr=null;Cabina.g.add(g);this.g=g},
  mueve(dt){if(!this.g||!this.R?.h)return;const W=Cabina.w,wa=W.rotation.z,s0=this.E1,t3=this.t3||(this.t3={X:new THREE.Vector3(),Y:new THREE.Vector3(),Z:new THREE.Vector3(),p:new THREE.Vector3(),q:new THREE.Vector3(),e:new THREE.Vector3(),M:new THREE.Matrix4(),Q:new THREE.Quaternion(),z:new THREE.Vector3(0,0,1)}),gr=Manejo.gear;
    if(gr!=this.gr){if(this.gr!=null&&Manejo.sp>1)this.gt=.55;this.gr=gr}this.gt=Math.max(0,(this.gt||0)-dt);const P=this.plano(W),{X,Y,Z,p,q,e}=t3;
    for(const[h,s]of[[this.R,-1],[this.L,1]]){
      // acompaña el giro; pasados los 80 grados suelta, pasa por encima del aro y vuelve a tomar
      let t=wa-h.off;if(Math.abs(t)>1.4){h.off=wa+Math.sign(t)*.55;h.sl=1;t=wa-h.off}h.an+=(t-h.an)*Math.min(1,dt*(h.sl>0?8:60));h.sl=Math.max(0,h.sl-dt*3.4);const up=Math.sin(Math.min(1,h.sl)*3.1416),th=(s>0?.33:3.1416-.33)+h.an,c=Math.cos(th),n=Math.sin(th);
      X.set(c,n,0);Y.set(-n*s,c*s,0);Z.set(0,0,-1);if(s>0)X.negate();
      p.set(c*.178,n*.178,0);p.x+=c*up*.03;p.y+=n*up*.03;p.z-=up*.055;p.applyMatrix4(P);X.transformDirection(P);Y.transformDirection(P);Z.transformDirection(P);
      // la mano se acomoda un poco hacia el codo, no queda de madera
      if(s<0&&this.gt>0){const u=Math.sin(Math.min(1,(.55-this.gt)/.55)*3.1416),k=u*u*(3-2*u);p.lerp(q.set(-.012,.7,.15),k);Y.lerp(q.set(.05,.95,.2),k).normalize();Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z)}
      h.h.matrix.makeBasis(X,Y,Z).scale(q.set(s0,s0,s0)).setPosition(p);h.h.matrixWorldNeedsUpdate=true;
      q.copy(h.mu).applyMatrix4(h.h.matrix);e.set(.36+h.x+(s<0?-.02:.03),W.position.y-.27,W.position.z-.36);e.x+=(q.x-.36-h.x)*.35;e.y+=(q.y-W.position.y)*.25;const d=e.distanceTo(q);e.sub(q).normalize();h.f.position.copy(q);h.f.quaternion.setFromUnitVectors(t3.z,e);h.f.scale.set(s0,s0,Math.max(s0*.7,d/.7))}}});
// Relojes de auto viejo: fondo negro, números hueso, aguja naranja apagada, zona roja y testigos. De noche se iluminan ámbar
Cabina.dial=function(kmh,rpm){const g=this.cv.getContext('2d'),s=this.cv.width/256,n=Cielo.k||0,hue=`rgb(${225-10*n|0},${214-40*n|0},${196-96*n|0})`;g.setTransform(s,0,0,s,0,0);g.fillStyle='#0a090b';g.fillRect(0,0,256,96);
  const d=(x,mx,N,a,lab,rj)=>{const R0=41,y=49,G0=g.createRadialGradient(x,y,6,x,y,R0);G0.addColorStop(0,n>.4?'#2a1c0c':'#1c1a1c');G0.addColorStop(1,'#0c0b0d');g.fillStyle=G0;g.beginPath();g.arc(x,y,R0,0,7);g.fill();g.strokeStyle='#56525a';g.lineWidth=1.6;g.stroke();const A=i=>2.35+i*4.72;
    if(rj<1){g.strokeStyle='#8a2420';g.lineWidth=3;g.beginPath();g.arc(x,y,R0-4,A(rj),A(1));g.stroke()}g.strokeStyle=hue;for(let i=0;i<=N*5;i++){const q=A(i/N/5),b=i%5==0;g.lineWidth=b?1.6:.7;g.beginPath();g.moveTo(x+Math.cos(q)*(R0-(b?8:5)),y+Math.sin(q)*(R0-(b?8:5)));g.lineTo(x+Math.cos(q)*(R0-2.5),y+Math.sin(q)*(R0-2.5));g.stroke()}
    g.fillStyle=hue;g.textAlign='center';g.textBaseline='middle';g.font='600 9px "Barlow Condensed",sans-serif';for(let i=0;i<=N;i++){const q=A(i/N);g.fillText(mx/N*i,x+Math.cos(q)*(R0-15),y+Math.sin(q)*(R0-15))}g.font='500 7px "Barlow Condensed",sans-serif';g.fillText(lab,x,y+17);
    const q=A(clamp(a,0,1)),cx=Math.cos(q),cy=Math.sin(q);g.fillStyle='#c65a24';g.beginPath();g.moveTo(x-cy*1.7-cx*8,y+cx*1.7-cy*8);g.lineTo(x+cx*(R0-7),y+cy*(R0-7));g.lineTo(x+cy*1.7-cx*8,y-cx*1.7-cy*8);g.fill();g.fillStyle='#1b191c';g.beginPath();g.arc(x,y,5,0,7);g.fill()};
  this.ag=(this.ag||0)+(kmh-(this.ag||0))*.5;d(64,200,10,this.ag/200,'km/h',1);d(192,8,8,.06+rpm*.86,'rpm x1000',.8);
  // en el medio: nafta, cambio y testigos
  g.fillStyle=hue;g.font='600 15px "Barlow Condensed",sans-serif';g.fillText(me.drive?Manejo.sp<.4?'N':me.drive.v<-.3?'R':Manejo.gear:'',128,62);g.font='500 7px "Barlow Condensed",sans-serif';g.fillText(String(184320+Math.floor((P?.km||0))).padStart(6,'0'),128,78);const T=[['#8a2420',(P?.cv??100)<45],['#a8741e',Manejo.tb],['#2e6a3a',n>.3],['#a8741e',(P?.cv??100)<70]];T.forEach(([c,o],i)=>{g.fillStyle=o?c:'#1a181b';g.beginPath();g.arc(113+i*10,30,2.6,0,7);g.fill()});this.tx.needsUpdate=true};
{const bd=Cabina.build;Cabina.build=function(o){bd.call(this,o);if(this.cv.width<768){const c=this.cv=document.createElement('canvas');c.width=768;c.height=288;this.tx.image=c;this.tx.dispose();this.tx.anisotropy=4;this.tx.needsUpdate=true}this.dt=0;
  const g=this.g,by=Math.max(...this.C.b.map(q=>q[1]));
  // espejo más chico y más arriba; el colgante, una cinta fina con una medallita
  for(const m of g.children)if(m.isGroup&&m!==this.w&&m!==this.hg&&m!==this.ws&&m!==Hab.g&&m.children.some(q=>q.material===this.M.mir)){m.scale.set(.74,.8,1);m.position.y+=.012}
  const h=this.hg?.children[0];if(h){h.geometry.dispose();const V=[[S.cyl,'#5d1f22',0,-.04,0,.0012,.08,.0012]];for(let i=0;i<9;i++)V.push([S.sph,i%2?'#3a2a22':'#6d5a48',Math.sin(i/9*6.283)*.012,-.088-Math.cos(i/9*6.283)*.02+.0,0,.0032,.0032,.0032]);V.push([S.cyl,'#9a8a62',0,-.122,0,.009,.0025,.009,1.571]);h.geometry=merge(V)}
  // visera de los relojes, aros y vidrio
  const z=this.bz-.42,V=[];for(const x of[.36-.085,.36+.085])V.push([new THREE.TorusGeometry(.057,.0042,8,36),'#3d3a42',x,by+.063,z,1,1,1]);V.push([S.box,'#0e0d10',.36,by+.127,z-.012,.36,.01,.07,.12],[S.box,'#0e0d10',.36,by-.002,z-.008,.36,.01,.05,-.1]);for(const a of[-1,1])V.push([S.box,'#0e0d10',.36+a*.177,by+.063,z-.01,.01,.13,.055]);
  // polvo, papeles y un pucho viejo arriba del tablero
  V.push([S.box,'#b9b2a0',-.3,by+.052,this.bz-.2,.11,.004,.075,0,.5],[S.box,'#8f2f28',-.27,by+.056,this.bz-.17,.055,.016,.085,0,-.7],[S.cyl,'#d8d0bc',-.16,by+.055,this.bz-.22,.004,.05,.004,0,.4,1.571]);
  const m=new THREE.Mesh(merge(V),this.M.in);m.frustumCulled=m.castShadow=false;g.add(m)}}
// ---- Vender los tuyos ----
const Usados={precio(k){const C=CARS[k],t=P.tn?.[k]||P.tun?.[k];return Math.round(C.p*.55*((P.car==k?P.cv??100:P.gar?.[k]?.cv??100)/100*.5+.5)/50)*50},
  vende(k){const o=P.cars||[];if(!o.includes(k)||me.drive&&P.car==k||P.afa)return;const $0=this.precio(k);P.cars=o.filter(x=>x!=k);if(P.gar)delete P.gar[k];if(P.car==k){P.cp=null;P.car=null;P.cv=100;if(P.cars[0])Gar.usa(P.cars[0])}P.$+=$0;AU.fx('coin');ui.banner('Lo vendiste',`${CARS[k].n}. Te quedaron ${money($0)} en la mano`);save();ui.draw()}};
{const au=WIN.autos;WIN.autos=()=>{const r=au(),L=P.cars||[];if(L.length)r[1]+=`<h3>Vender</h3><p>Te los compra El Gringo, sin papeles. Paga menos si está chocado.</p>${L.map(k=>{const u=Usados.q==k;return`<div class="li"><div><b>${CARS[k].n}</b><small>${me.drive&&P.car==k?'Bajate para venderlo':P.afa?'Primero sacate de encima el robado':'Te da '+money(Usados.precio(k))}</small></div><button class="b ${u?'r':'g'}" data-us="${k}" ${me.drive&&P.car==k||P.afa?'disabled':''}>${u?'Seguro?':'Vender'}</button></div>`}).join('')}`;return r};
 addEventListener('click',e=>{const b=e.target.closest?.('[data-us]');if(!b||b.disabled||mode!='play')return;const k=b.dataset.us;if(Usados.q==k){Usados.q=null;Usados.vende(k)}else{Usados.q=k;ui.draw()}})}
