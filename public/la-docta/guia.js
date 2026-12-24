// Marcar en el mapa: tocás un punto y te guía por las calles con flechas en el piso, un rayo de luz en el destino y la distancia.
// La marca se guarda con el personaje y tu banda la ve en su mapa.
const Guia={p:[],t:0,
  set(x,z,n){const q=free(clamp(x,W.city.gx+2,W.city.gx+W.city.gw-3),clamp(z,W.city.gz+2,W.city.gz+W.city.gh-3));P.gm={x:+q.x.toFixed(1),z:+q.z.toFixed(1),n:n||ZONES[zoneAt(q.x,q.z)]?.n||'Tu marca'};this.p=[];this.t=0;AU.fx('ok');log('Marcaste '+P.gm.n+'. Seguí las flechas.','q');if(!T)this.route()},
  clear(m){P.gm=null;this.p=[];if(m)log(m)},
  // Ruta entera por la calle; se rehace si te desviás
  route(){const g=P.gm;if(!g||T)return;this.p=[{x:me.x,z:me.z},...findPath(me,g,160000)];if(this.p.length<2)this.p.push({x:g.x,z:g.z});this.t=1},
  walk(){const g=P.gm;if(!g||T||me.drive||me.ride||me.dead)return;this.route();standUp();me.auto=0;me.tgt=null;me.goal=null;me.path=this.p.slice(1).map(q=>({x:q.x,z:q.z}));ui.close()},
  // Lo que falta desde donde estoy: saca los tramos que ya pasé y dice a cuánto estoy de la ruta
  trim(){const L=this.p;let bi=0,bd=1e9,bx=0,bz=0;for(let i=0;i<Math.min(L.length-1,6);i++){const a=L[i],b=L[i+1],dx=b.x-a.x,dz=b.z-a.z,k=clamp(((me.x-a.x)*dx+(me.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1),x=a.x+dx*k,z=a.z+dz*k,d=Math.hypot(x-me.x,z-me.z);if(d<bd-.01){bd=d;bi=i;bx=x;bz=z}}if(bi)L.splice(0,bi);if(L[0]){L[0]={x:bx,z:bz}}return bd},
  left(){let s=0;for(let i=1;i<this.p.length;i++)s+=Math.hypot(this.p[i].x-this.p[i-1].x,this.p[i].z-this.p[i-1].z);return s},
  make(){const s=new THREE.Shape();s.moveTo(0,.62);s.lineTo(.6,-.1);s.lineTo(.6,-.55);s.lineTo(0,.12);s.lineTo(-.6,-.55);s.lineTo(-.6,-.1);s.closePath();const g=new THREE.ShapeGeometry(s);g.rotateX(-1.5708);g.rotateY(Math.PI);
    const mk=(c,k)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:k,depthWrite:false,side:THREE.DoubleSide}),26);m.frustumCulled=false;m.renderOrder=c=='#17131c'?4:5;scene.add(m);return m};this.a=mk('#17131c',.75);this.b=mk('#ffd23f',.95);
    this.r=new THREE.Mesh(new THREE.CylinderGeometry(.7,.9,16,18,1,true),new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));scene.add(this.r);this.o=new THREE.Object3D()},
  tick(dt){const g=mode=='play'&&P.gm,on=!!g&&!T&&!me.cine&&!me.room;if(!this.a){if(!on)return;this.make()}this.a.visible=this.b.visible=this.r.visible=on;if(!on)return;
    const d=Math.hypot(g.x-me.x,g.z-me.z);if(d<(me.drive?6:2.6)){ui.banner('¡Llegaste!',g.n);AU.fx('ok');ring(g.x,g.z,2.6,'#ffd23f',.6);return this.clear()}
    if(this.p.length<2){if((this.t-=dt)<=0)this.route()}else{const off=this.trim();if(off>(me.drive?9:5)&&(this.t-=dt)<=0)this.route()}
    this.r.position.set(g.x,8,g.z);this.r.material.opacity=.22+Math.sin(time*3)*.07;ringEvery(this,dt,g);
    // flechas cada 2,4 pasos que corren hacia el destino, hasta 45 pasos adelante
    const st=2.4,L=this.p,O=this.o;let n=0,s=(time*2.2)%st+1.4,acc=0;for(let i=1;i<L.length&&n<26;i++){const a=L[i-1],b=L[i],l=Math.hypot(b.x-a.x,b.z-a.z);while(n<20&&s<=acc+l&&s<46){const k=(s-acc)/(l||1),z=Math.min(1,s/3,(46-s)/8)*(me.drive?1.35:1);O.position.set(a.x+(b.x-a.x)*k,.3,a.z+(b.z-a.z)*k);O.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);O.scale.setScalar(Math.max(.01,z)*.78);O.updateMatrix();this.b.setMatrixAt(n,O.matrix);O.position.y=.285;O.scale.multiplyScalar(1.28);O.updateMatrix();this.a.setMatrixAt(n,O.matrix);n++;s+=st}acc+=l}
    this.a.count=this.b.count=n;this.a.instanceMatrix.needsUpdate=this.b.instanceMatrix.needsUpdate=true},
  // Cartelito con la distancia: sobre el destino si se ve, o en el borde de la pantalla para ese lado
  hud(){const g=mode=='play'&&P.gm;if(!g||T||me.cine)return;const m=Math.round(this.p.length>1?this.left():Math.hypot(g.x-me.x,g.z-me.z)),p=proj(g.x,2.6,g.z),t=m+' m',f=`800 19px ${F}`;if(p.on&&p.x>60&&p.x<VW-60&&p.y>70&&p.y<VH-120){txt('▼ '+t,p.x,p.y,'#ffd23f',f,4);return}
    // dirección en pantalla según la cámara
    const c=proj(me.x,1,me.z),dx=g.x-me.x,dz=g.z-me.z,l=Math.hypot(dx,dz)||1,q=proj(me.x+dx/l*2,1,me.z+dz/l*2);let a=Math.atan2(q.y-c.y,q.x-c.x);const R=Math.min(VW,VH)*.34,x=clamp(VW/2+Math.cos(a)*R*1.25,54,VW-54),y=clamp(VH/2+Math.sin(a)*R,90,VH-150);
    ox.save();ox.translate(x,y);ox.rotate(a);ox.fillStyle='#ffd23f';ox.strokeStyle='#17131c';ox.lineWidth=4;ox.lineJoin='round';ox.beginPath();ox.moveTo(19,0);ox.lineTo(-10,-14);ox.lineTo(-4,0);ox.lineTo(-10,14);ox.closePath();ox.stroke();ox.fill();ox.restore();txt(t,x,y+33,'#ffd23f',f,4)},
  // Ruta y marcas en un mapa: X, Y pasan de la ciudad al dibujo
  draw(c,X,Y,k){if(!P.gm&&!Net.party)return;const pin=(x,z,f,n)=>{x=X(x);z=Y(z);c.fillStyle=f;c.strokeStyle='#17131c';c.lineWidth=k*.9;c.beginPath();c.arc(x,z-k*5,k*3,Math.PI*.86,Math.PI*.14);c.lineTo(x,z);c.closePath();c.stroke();c.fill();c.fillStyle='#17131c';c.beginPath();c.arc(x,z-k*5,k*1.1,0,7);c.fill();if(n){c.font=`800 ${k*6}px "Barlow Condensed",sans-serif`;c.textAlign='center';c.lineWidth=k*1.6;c.strokeText(n,x,z-k*10);c.fillStyle=f;c.fillText(n,x,z-k*10)}};
    if(P.gm&&this.p.length>1){c.lineJoin=c.lineCap='round';for(const[w,s]of[[k*2.6,'#17131c'],[k*1.4,'#ffd23f']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();this.p.forEach((q,i)=>i?c.lineTo(X(q.x),Y(q.z)):c.moveTo(X(q.x),Y(q.z)));c.stroke()}}
    for(const a of Net.mates())if(a.s.gp)pin(a.s.gp[0],a.s.gp[1],'#7af58a',k>2?a.s.n:'');if(P.gm)pin(P.gm.x,P.gm.z,'#ffd23f')},
  // Atajos de la ventana del mapa
  spots(){const L=[];if(Evento.e)L.push(['Evento: '+Evento.e.ev.n.replace(/[¡!]/g,''),Evento.e.x,Evento.e.z]);if(P.car&&P.cp)L.push(['Mi auto',P.cp[0]??P.cp.x,P.cp[1]??P.cp.z]);for(const a of Net.mates())if(!a.s.i)L.push([a.s.n,a.x,a.z]);for(const n of npcs)if(n.rk)L.push([RAIDS[n.rk].n,n.x,n.z]);return L.filter(q=>Number.isFinite(q[1])&&Number.isFinite(q[2]))},
  html(){const b=(t,k,v,c='')=>`<button class="b ${c}" data-gm="${k}" data-v="${v}">${esc(t)}</button>`;this.L=this.spots();return`<p><b>Tocá el mapa para marcar a dónde ir.</b> Te guían las flechas del piso y tu banda ve la marca.</p>${P.gm?`<div class="row" style="margin:8px 0"><span>Vas a: <b>${esc(P.gm.n)}</b></span>${b('Que me lleve caminando','walk','','g')}${b('Sacar la marca','clear','')}</div>`:''}<div class="row" style="margin:8px 0">${this.L.map((q,i)=>b(q[0],'spot',i)).join('')}</div>`}};
const ringEvery=(o,dt,g)=>{if((o.rt=(o.rt||0)-dt)<=0){o.rt=1.3;if(Math.hypot(g.x-me.x,g.z-me.z)<60)ring(g.x,g.z,1.8,'#ffd23f',.9)}};
addEventListener('click',e=>{if(mode!='play')return;const b=e.target.closest?.('[data-gm]');if(b){const k=b.dataset.gm;if(k=='walk')return Guia.walk();if(k=='clear')Guia.clear('Sacaste la marca.');else{const q=Guia.L[+b.dataset.v];if(q)Guia.set(q[1],q[2],q[0])}ui.draw();return}
  if(e.target.id=='mapc'){const r=e.target.getBoundingClientRect(),s=2,O=W.city;Guia.set((e.clientX-r.left)/r.width*e.target.width/s+O.gx,(e.clientY-r.top)/r.height*e.target.height/s+O.gz);ui.draw()}});
