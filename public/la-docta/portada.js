// La portada: de noche, lloviendo, tu personaje apoyado en la pared y fumando. Negro, blanco y la brasa.
const Portada={t:0,
  // Busca una pared de verdad en la calle y se apoya ahí
  lugar(){if(this.L)return this.L;let b=null;for(const z of[62,58,66,54,70]){for(let x=17;x<26;x+=.1)if(blocked(x,z)&&blocked(x,z+1)&&blocked(x,z-1)){if(!b||x<b.x)b={x,z};break}if(b)break}return this.L=b||{x:22.5,z:62}},
  lluvia(){if(this.ll)return this.ll;const n=620,p=new Float32Array(n*6);this.D=[];for(let i=0;i<n;i++)this.D.push([rnd(-9,7),rnd(0,8),rnd(-22,6),rnd(.8,1.25)]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=this.ll=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#aebccb',transparent:true,opacity:.34,depthWrite:false}));m.frustumCulled=false;scene.add(m);return m},
  pone(a){const L=this.lugar();a.root.position.set(L.x-.36,.17,L.z);a.face=a.root.rotation.y=-1.571;a.pose='fumar';a.t0=1;a.a_t=this.at||3.2},
  // Negro con luz de costado; al crear el personaje entra un poco de color para poder elegir
  luz(u,dt){const cr=ui.cur=='create'?1:0;this.cr=(this.cr||0)+(cr-(this.cr||0))*Math.min(1,dt*4);this.ne=Math.max(0,(this.ne??1)-dt*.5);u.uNa.value.set(1-this.cr*.78,.9,0,this.ne);u.uNb.value.set(VW<VH?.5:.68,.62,.42,0);u.uNc.value.set('#8d98a4');u.uNd.value.w=0;u.uNe.value.set(7,46,VW/VH);u.uNf.value=.6},
  frame(dt){this.t+=dt;const a=title.a,L=this.lugar(),port=VW<VH,c=this.cr||0,s=Math.sin(this.t*.21)*.1;if(a){if(!Actua.C.fumar||a.pose!='fumar')this.pone(a);a.anim(dt,0);a.root.position.set(L.x-.3,.17,L.z);if(a.legR&&a.kneeR){a.body.rotation.x-=.13;a.legL.rotation.x-=.2;a.kneeL.rotation.x=.06;a.legR.rotation.x=-.62;a.legR.rotation.z=.05;a.kneeR.rotation.x=1.42;if(a.footR)a.footR.rotation.x=-.35}const f=Pitada.fase(a.a_t);if(f.x>.3&&(this.hh=(this.hh||0)-dt)<=0){this.hh=.05;a.hd.updateWorldMatrix(true,false);const q=new THREE.Vector3(0,.95,.3).applyMatrix4(a.hd.matrixWorld);Pitada.humo(q.x,q.y,q.z,-.9+rnd(-.2,.2),.25,rnd(-.15,.15),.09,rnd(.7,1.3),.55,3)}a.root.rotation.y=a.face;if(a.a_t>14)a.a_t=3.7;this.at=a.a_t;if(a.pr2)a.pr2.visible=false;a.root.updateMatrixWorld(true);const r=Pitada.fase(a.a_t);r.e=0;r.no=0;r.f=0;Pitada.uno(a,r,'pucho',dt,0);Pitada.tick(dt);
      // humo que queda subiendo de la brasa y la nube cuando larga
      const c=a.pi?.c;if(c&&(this.hb=(this.hb||0)-dt)<=0){this.hb=.16;const q=this.v||(this.v=new THREE.Vector3());q.set(0,0,.2);c.updateWorldMatrix(true,false);q.applyMatrix4(c.matrixWorld);Pitada.humo(q.x,q.y,q.z,rnd(-.03,.03),.3,rnd(-.03,.03),.03,rnd(.18,.34),.3,2.2)}
      if(r.x>.3&&(this.hh=(this.hh||0)-dt)<=0){this.hh=.04;const q=this.v;a.hd.updateWorldMatrix(true,false);q.set(0,.93,.27).applyMatrix4(a.hd.matrixWorld);const d=this.d||(this.d=new THREE.Vector3());d.set(0,-.05,1).transformDirection(a.hd.matrixWorld);const s=rnd(.9,1.6);Pitada.humo(q.x,q.y,q.z,d.x*s,d.y*s+.1,d.z*s,.08,rnd(.7,1.3),.62,3.2)}}
    Noir.revela();this.luz(Noir.u,dt);if(cam.fov!=34){cam.fov=34;cam.near=.1;cam.updateProjectionMatrix()}const y=1.16*(a?.look?.scale||1);
    if(port){cam.position.set(L.x-4.6+s,1.5,L.z+4.6);cam.lookAt(L.x-.5+s*.3,y-.42+c*.1,L.z-.05)}else{cam.position.set(L.x-4.1+s+c*.9,1.25,L.z+4.3-c*1.1);cam.lookAt(L.x-1.75+s*.3+c*.15,y+.12,L.z-.5)}cam.updateMatrixWorld();
    warm.position.set(L.x-2.2,4.4,L.z+2);warm.intensity=46;W.cut.value.w=0;
    const g=this.lluvia(),p=g.geometry.attributes.position.array;g.visible=true;g.position.set(L.x-3,0,L.z);this.D.forEach((d,i)=>{d[1]-=dt*11*d[3];if(d[1]<.1){d[1]=rnd(7,8.5);d[0]=rnd(-9,2.2);d[2]=rnd(-22,6)}const k=i*6;p[k]=d[0];p[k+1]=d[1];p[k+2]=d[2];p[k+3]=d[0]+.03;p[k+4]=d[1]+.42*d[3];p[k+5]=d[2]+.02});g.geometry.attributes.position.needsUpdate=true}};
{const se=title.set;title.set=function(look,w,p){try{se.call(this,look,'',p?{...p,eq:{...p.eq,arma:null}}:p)}catch(e){console.warn('portada',e)}if(this.a)Portada.pone(this.a)};const hi=title.hide;title.hide=function(){hi.call(this);if(Portada.ll)Portada.ll.visible=false;if(Noir.u)Noir.u.uNa.value.set(0,0,0,0);cam.near=.1;Primera.lens()};
 title.frame=function(dt){try{Portada.frame(dt)}catch(e){if(!Portada.er){Portada.er=1;console.warn('portada',e)}}me=me||null};
 const sh=title.show;title.show=function(...a){Portada.ne=1;return sh.apply(this,a)};
 const s=document.createElement('style');s.textContent=`
#title{background:linear-gradient(90deg,rgba(4,4,5,.93),rgba(4,4,5,.62) 34%,transparent 60%)!important}
#title .trb,#title .mch{display:none!important}
#title h1{color:#ece8df!important;text-shadow:0 0 26px rgba(0,0,0,.9)!important;transform:none!important;font-size:clamp(64px,8.2vw,124px)!important;margin:0!important}
#title p{color:#9b968c!important;font-weight:500;letter-spacing:.02em}
#menu{gap:0!important}#menu button{background:none!important;clip-path:none!important;color:#a9a49a!important;font-style:normal!important;font-weight:500!important;font-size:23px!important;padding:5px 0!important;min-height:44px;transition:color .15s,padding-left .2s;text-shadow:0 1px 4px #000}#menu button:first-child{color:#f2efe8!important;font-size:29px!important;font-weight:600!important}#menu button:hover,#menu button:focus-visible{color:#fff!important;padding-left:12px!important;transform:none!important;background:none!important}
#title small{color:#6f6b64!important}
@media(max-width:700px){#title{background:linear-gradient(0deg,rgba(4,4,5,.96) 40%,rgba(4,4,5,.35) 66%,transparent)!important}}
#load{background:#050506!important;color:#8b867d!important}#load span{color:#ece8df!important}`;document.head.append(s);
 const t0=Crudo.tono;Crudo.tono=function(dt){if(mode!='title')return t0.call(this,dt)}}
// Las ventanas, en el mismo tono: carbón, hueso y marrón. Sin turquesa ni rojo chillón
{const s=document.createElement('style');s.textContent=`
:root{--card:#131213;--card2:#1b191a;--ink:#d8d2c4;--sod:#a57f55;--aer:#8c6b4a;--red:#7d2a24;--yel:#b9a07c;--v1:#6d2822;--v2:#8c6b4a;--hu:#e6e1d6}
#win{border:1px solid #37322d!important;box-shadow:0 30px 90px rgba(0,0,0,.85)!important;background:#131213!important}
#win header{background:#0d0c0d!important;border-bottom:1px solid #2a2623}#win h2{text-shadow:none!important;color:#e6e1d6!important;font-size:33px}#win header button{background:none!important;color:#a49d91;clip-path:none!important}#win header button:hover{color:#fff}
#wb h3{color:#b9a07c!important;text-shadow:none!important}#wb,#wb p{color:#cdc7ba}#wb small,.li small{color:#948d81!important}.li{border-bottom:1px solid #2a2623!important}.box{background:#1b191a!important;color:#d8d2c4}
#win .b{background:#242122!important;color:#e0dacd!important;clip-path:none!important;border:1px solid #3a3531!important;border-radius:2px;font-weight:600;font-style:normal;text-shadow:none!important}#win .b.g{background:#6b5037!important;border-color:#836446!important}#win .b.r{background:#6d2822!important}#win .b:hover:not(:disabled){filter:brightness(1.25)}#win .b:disabled{opacity:.4}
#win .ch{background:#1e1b1c!important;color:#bdb6a9!important;clip-path:none!important;border:1px solid #312c29!important;font-weight:600}#win .ch.on{background:#4a3828!important;color:#f0ebe0!important;border-color:#836446!important}
#win input[type=text],#win input[type=password],#win select,#win textarea{background:#0d0c0d!important;color:#e6e1d6!important;border:1px solid #3a3531!important}#win input[type=range]{accent-color:#8c6b4a;filter:saturate(.35)}#win .it{background:#1b191a}`;document.head.append(s)}
{const s=document.createElement('style');s.textContent='#win canvas{background:#1b191a!important;border-color:#2a2623!important}#wb h3+.row+h3{margin-top:14px}#wb .row{margin-bottom:6px}';document.head.append(s)}
