// Destellos de la pelea: estallido de historieta en cada golpe, estela del arma, chispas que salen disparadas,
// siluetas que quedan atrás al rodar o embestir, y un empujoncito de cámara. Solo se ve: no toca daño ni tiempos.
// Todo sale de grupos fijos que se reusan; en Baja van menos y sin siluetas.
const PUM={bs:[],arcs:[],gh:[],pops:[],n:0,si:0,kick:0,gt:0,
  init(){if(this.sm)return;const draw=(f,s=128)=>{const c=document.createElement('canvas');c.width=c.height=s;f(c.getContext('2d'));return new THREE.CanvasTexture(c)};
    const spk=(g,n,R,r,seed)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,k=i%2?r:R*(.72+.28*Math.abs(Math.sin(i*seed)));g.lineTo(64+Math.cos(a)*k,64+Math.sin(a)*k)}g.closePath()};
    // el estallido se dibuja en blanco y se tiñe; el borde negro va en otra textura para que no se tiña
    this.tx=[1.7,2.9,4.3].map(s=>[draw(g=>{spk(g,9,62,31,s);g.fillStyle='#17131c';g.fill()}),draw(g=>{spk(g,9,52,25,s);g.fillStyle='#fff';g.fill()}),draw(g=>{spk(g,9,31,14,s);g.fillStyle='#fff';g.fill()})]);
    this.gl=draw(g=>{for(const[a,b]of[[62,7],[7,62]]){g.beginPath();g.moveTo(64-a,64);g.quadraticCurveTo(64,64,64,64-b);g.quadraticCurveTo(64,64,64+a,64);g.quadraticCurveTo(64,64,64,64+b);g.quadraticCurveTo(64,64,64-a,64);g.fillStyle='#fff';g.fill()}const q=g.createRadialGradient(64,64,0,64,64,30);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
    // chispas: palitos orientados según su velocidad, un solo dibujo para todas
    this.sp=Array.from({length:140},()=>({t:0}));this.sm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.95,depthWrite:false}),140);this.sm.frustumCulled=false;this.sm.userData.fx=1;
    this.o=new THREE.Object3D();this.c=new THREE.Color();this.o.scale.setScalar(0);this.o.updateMatrix();for(let i=0;i<140;i++){this.sm.setMatrixAt(i,this.o.matrix);this.sm.setColorAt(i,this.c)}scene.add(this.sm);
    // estela: gajo de anillo que se apaga hacia la cola
    this.ag=[2.3,5.2].map(L=>{const g=new THREE.RingGeometry(.5,1,30,1,0,L),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const a=(Math.atan2(p.getY(i),p.getX(i))+6.2832)%6.2832/L,b=Math.hypot(p.getX(i),p.getY(i))>.75?1:.15,k=a>1.02?0:a*a*b;c.push(1,1,1,k)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));return g})},
  spr(map,col,x,y,z,s,t,add,ord=0,rot=0,vy=0){if(this.bs.length>70)return;const m=new THREE.Sprite(new THREE.SpriteMaterial({map,color:col,transparent:true,depthWrite:false,depthTest:false,rotation:rot,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.position.set(x,y,z);m.renderOrder=20+ord;m.scale.setScalar(s*.4);scene.add(m);this.bs.push({m,s,t,T:t,vy})},
  // Estallido con borde negro, color y corazón blanco
  burst(x,y,z,s,col,t=.2){this.init();const k=this.tx[this.n++%3],r=Math.random()*6;this.spr(k[0],'#ffffff',x,y,z,s,t,0,0,r);this.spr(k[1],col,x,y,z,s,t,0,1,r);this.spr(k[2],'#fffbe8',x,y,z,s,t*.8,0,2,r)},
  glint(x,y,z,s,col,t=.3,vy=0){this.init();this.spr(this.gl,col,x,y,z,s,t,1,3,Math.random()*.8,vy)},
  // Chispas: con dirección (dx,dz) salen en abanico para ese lado; sin dirección, para todos
  sparks(x,y,z,col,n,v=9,dx=0,dz=0,up=3){this.init();if(!OPT.q)n=n>>1;const C=Array.isArray(col)?col:[col];for(let i=0;i<n;i++){const j=this.si=(this.si+1)%140,p=this.sp[j],a=dx||dz?Math.atan2(dx,dz)+(Math.random()-.5)*1.5:Math.random()*6.283,s=v*(.45+Math.random()*.75);
    Object.assign(p,{x,y,z,vx:Math.sin(a)*s,vz:Math.cos(a)*s,vy:(Math.random()-.15)*up*1.6,t:.2+Math.random()*.22,w:.05+Math.random()*.05});p.T=p.t;this.c.set(C[i%C.length]);this.sm.setColorAt(j,this.c)}this.sm.instanceColor.needsUpdate=true},
  // Estela del arma: d es para qué lado barre, full da la vuelta entera
  arc(a,r,col,d=1,full=0,y=1.25,tilt=.25,t=.2){this.init();if(this.arcs.length>16)return;const g=new THREE.Group(),m=new THREE.Mesh(this.ag[full?1:0],new THREE.MeshBasicMaterial({color:col,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-1.571;if(d<0)m.scale.y=-1;g.add(m);g.position.set(a.x,y,a.z);g.scale.setScalar(r);g.rotation.order='YXZ';m.renderOrder=12;scene.add(g);this.arcs.push({g,m,a,F:a.a?a.a.face:0,d,full,t,T:t,tilt:tilt*d})},
  // El golpe de cada paso del combo: ida, vuelta y el remate que da la vuelta entera
  swing(n,range,col){if(range>3){const F=me.a.face;this.glint(me.x+Math.sin(F)*.9,1.4,me.z+Math.cos(F)*.9,1.5,col,.18);this.sparks(me.x+Math.sin(F)*.8,1.4,me.z+Math.cos(F)*.8,[col,'#fff3dc'],n==2?10:5,8,Math.sin(F),Math.cos(F),1.5)}
    else setTimeout(()=>{if(mode=='play'&&!me.dead)this.arc(me,n==2?2.7:2.15,col,n==1?-1:1,n==2,1.25,n==2?.12:.35,n==2?.3:.2)},70)},
  // Golpe que entra: k es leve, pesado o crítico
  hit(m,k){const b=m.M?.boss?1.5:1,l=Math.hypot(m.x-me.x,m.z-me.z)||1,dx=(m.x-me.x)/l,dz=(m.z-me.z)/l,y=1.35*(m.a?.look.scale||1),x=m.x-dx*.45,z=m.z-dz*.45,c=k=='crit';
    this.burst(x,y,z,(c?3.1:k=='heavy'?2.3:1.5)*b,c?'#ffd23f':k=='heavy'?'#ff7a3c':'#ffb35a',c?.28:.18);this.sparks(x,y,z,c?['#ffd23f','#fff','#ff5a8a']:['#ffb35a','#fff'],c?22:k=='heavy'?13:6,c?13:9,dx,dz);
    if(c){this.glint(x,y+.2,z,4.2,'#fff3c4',.3);ring(m.x,m.z,2.4,'#ffd23f',.25)}this.pop(m.a,c?.3:k=='heavy'?.2:.1);if(k!='light')this.punch(c?1:.5)},
  hurt(m,f){const x=me.x,z=me.z;this.sparks(x,1.3,z,['#ff4a3a','#ffb0a0'],f>.08?12:6,8,m?x-m.x:0,m?z-m.z:0);this.burst(x,1.4,z,f>.08?1.9:1.2,'#ff4a3a',.16);if(m?.a&&!m.M?.shoot&&!m.M?.obj)this.arc(m,(m.r||.5)+1.5,'#ff5a4a',1,0,1.2*(m.a.look.scale||1),.3,.18)},
  kill(m){const b=m.M.boss?2.4:1,y=1.2;this.burst(m.x,y,m.z,3*b,'#ff5a8a',.26);this.sparks(m.x,y,m.z,['#ffd23f','#ff5a8a','#25e0c4','#fff'],m.M.boss?60:20,m.M.boss?16:10,0,0,6);ring(m.x,m.z,3*b,'#ffd23f',.35);for(let i=0;i<(OPT.q?4:1);i++)this.glint(m.x+Math.random()*1.6-.8,y+Math.random(),m.z+Math.random()*1.6-.8,1.2*b,'#ffe9a8',.5+i*.08,2.4)},
  // Impacto de una habilidad
  skill(s,x,z,r,col){if(['buff','heal'].includes(s.k)){for(let i=0;i<(OPT.q?9:3);i++)this.glint(x+Math.random()*1.8-.9,.5+Math.random()*1.4,z+Math.random()*1.8-.9,.9+Math.random()*.8,i%2?col:'#fff3dc',.45+Math.random()*.4,2.6);return}
    const own=Math.hypot(x-me.x,z-me.z)<1;this.burst(x,own?.4:.9,z,own?2.6:Math.min(5,r*1.3+1),col,own?.16:.24);this.sparks(x,.7,z,[col,'#fff3dc','#ffffff'],s.k=='ult'?60:26,7+r*2.2,0,0,5);const n=OPT.q?6:2;for(let i=0;i<n;i++){const a=i/n*6.283;this.glint(x+Math.sin(a)*r*.75,.8,z+Math.cos(a)*r*.75,1.5,i%2?col:'#fff',.28+i*.03,1.5)}
    if(s.k=='aoe'||s.k=='ult')this.arc(me,r*1.05,col,1,1,1,.05,.34);this.punch(s.k=='ult'?1.6:.8)},
  punch(k){if(OPT.shake)this.kick=Math.min(1.6,Math.max(this.kick,k))},
  // El que cobra se aplasta y vuelve
  pop(a,k){if(!a||a.look.obj)return;k*=(a.look.scale||1)>1.3?.25:.6;const o=this.pops.find(p=>p.a==a);if(o){o.t=.18;o.k=Math.max(o.k,k)}else this.pops.push({a,k,t:.18})},
  ghost(col){const g=Rig.clone(me.a.root),M=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.4,depthWrite:false});g.traverse(o=>{if(o.isSprite||o.isMesh&&(o.material.side!=THREE.FrontSide||o.material.map||o.material.isMeshBasicMaterial))o.visible=false;else if(o.isMesh){o.material=M;o.castShadow=false}});scene.add(g);this.gh.push({g,M,t:.26})},
  step(dt){if(!this.sm)this.init();
    if((me.dash||me.roll||me.a.spin>0)&&OPT.q&&!me.room){this.gt-=dt;if(this.gt<=0&&this.gh.length<6){this.gt=.045;this.ghost(SKX.col())}}else this.gt=0;
    for(let i=this.gh.length;i--;){const o=this.gh[i];o.t-=dt;o.M.opacity=Math.max(0,o.t/.26*.4);if(o.t<=0){scene.remove(o.g);Rig.drop(o.g);o.M.dispose();this.gh.splice(i,1)}}
    for(let i=this.bs.length;i--;){const o=this.bs[i];o.t-=dt;const k=1-o.t/o.T;o.m.position.y+=o.vy*dt;o.m.scale.setScalar(o.s*(k<.25?.4+k/.25*.7:1.1-.25*(k-.25)));o.m.material.opacity=k<.55?1:Math.max(0,(1-k)/.45);if(o.t<=0){scene.remove(o.m);o.m.material.dispose();this.bs.splice(i,1)}}
    for(let i=this.arcs.length;i--;){const o=this.arcs[i];o.t-=dt;const k=Math.min(1,1-o.t/o.T),e=1-(1-k)*(1-k);o.g.position.x=o.a.x;o.g.position.z=o.a.z;o.g.rotation.set(0,o.F-1.571+(o.full?-.5+e*3.4:(-1.9+e*1.5))*o.d,o.tilt);o.m.material.opacity=k<.45?.95:Math.max(0,(1-k)/.55*.95);if(o.t<=0){scene.remove(o.g);o.m.material.dispose();this.arcs.splice(i,1)}}
    let on=0;const O=this.o;for(let i=0;i<140;i++){const p=this.sp[i];if(!(p.t>0))continue;on=1;p.t-=dt;if(p.t<=0){O.scale.setScalar(0);O.updateMatrix();this.sm.setMatrixAt(i,O.matrix);continue}p.vy-=16*dt;p.x+=p.vx*dt;p.y=Math.max(.25,p.y+p.vy*dt);p.z+=p.vz*dt;const q=p.t/p.T,v=Math.hypot(p.vx,p.vy,p.vz);O.position.set(p.x,p.y,p.z);O.lookAt(p.x+p.vx,p.y+p.vy,p.z+p.vz);O.scale.set(p.w*q+.012,p.w*q+.012,Math.min(1.5,v*.075)*q+.05);O.updateMatrix();this.sm.setMatrixAt(i,O.matrix)}
    if(on)this.sm.instanceMatrix.needsUpdate=true;
    for(let i=this.pops.length;i--;){const o=this.pops[i],s=o.a.look.scale||1;o.t-=dt;if(o.t<=0){o.a.body.scale.setScalar(s);this.pops.splice(i,1);continue}const w=Math.sin(o.t/.18*Math.PI)*o.k;o.a.body.scale.set(s*(1+w),s*(1-w*.8),s*(1+w))}
    this.kick=Math.max(0,this.kick-dt*6)},
  // Después de ubicar la cámara: se acerca un toque con los golpes fuertes
  cam(){if(this.kick>0)cam.translateZ(-this.kick*this.kick*1.1*shk())}};
