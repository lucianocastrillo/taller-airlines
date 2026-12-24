// Parlante: suena un video de YouTube con el reproductor oficial, a la vista, y lo escuchan los que están cerca.
const Radio={mine:null,cur:null,pl:null,ready:0,vol:.7,hear:1,meshes:new Map(),recent:[],off:'',R:34,g:0,
  ok:()=>!window.claude?.use,
  parse(u){u=String(u||'').trim();const m=u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})(?![\w-])/)||u.match(/^([\w-]{11})$/);return m?m[1]:null},
  space:()=>T?T.id+'.'+T.fl:In.hs()||'',
  play(id,add){if(!this.ok())return;const m=this.mine;if(add&&m){if(m.q.length>19)return log('La lista está llena.');m.q.push(id);log('Tema sumado a la lista.','y')}else{this.mine={id,t0:Date.now(),c:m?m.c:1,x:m?.x||0,z:m?.z||0,sp:m?.sp||'',q:m?m.q:[]};this.off='';log('Prendiste el parlante.','q');emit('radio')}this.recent=[id,...this.recent.filter(x=>x!=id)].slice(0,8);this.keep();this.tk=0},
  next(){const m=this.mine;if(!m)return;if(m.q.length){m.id=m.q.shift();m.t0=Date.now()}else this.stop();if(ui.cur=='radio')ui.draw()},
  stop(){this.mine=null;this.tk=0},
  place(){const m=this.mine;if(!m)return;if(m.c){const f=me.a.face,q=free(me.x+Math.sin(f)*1.1,me.z+Math.cos(f)*1.1);m.c=0;m.x=+q.x.toFixed(1);m.z=+q.z.toFixed(1);m.sp=this.space();log('Dejaste el parlante en el piso.')}else{m.c=1;log('Levantaste el parlante.')}AU.fx('click')},
  keep(){try{localStorage['docta.radio']=JSON.stringify({vol:this.vol,hear:this.hear,recent:this.recent})}catch(e){}},
  load(){try{Object.assign(this,JSON.parse(localStorage['docta.radio']||'{}'))}catch(e){}},
  // Lo que se manda a los demás: video, inicio, encima o piso, lugar y piso de raid
  wire(){const m=this.mine;return m?[m.id,m.t0,m.c,m.x,m.z,m.sp]:null},
  all(){const L=[];if(this.mine)L.push({k:'yo',n:P.name,own:1,...this.mine,x:this.mine.c?me.x:this.mine.x,z:this.mine.c?me.z:this.mine.z,f:me.a.face,here:this.mine.c||this.mine.sp==this.space()});
    for(const a of Net.list()){const r=a.s?.r;if(r)L.push({k:a.id,n:a.s.n,id:r[0],t0:r[1],c:r[2],x:r[2]?a.x:r[3],z:r[2]?a.z:r[4],f:a.s.f,here:r[2]?!!a.a:r[5]==this.space()})}return L},
  // Cuánto llega del parlante a mis oídos, de 0 a 1: pleno al lado y después cae rápido, como en la calle; atrás suena menos,
  // las paredes y esquinas lo tapan de a poco según lo gruesas que sean, y en el borde se apaga del todo
  heard(r){const dx=me.x-r.x,dz=me.z-r.z,d=Math.hypot(dx,dz);if(r.c&&r.own)return 1;let g=(2.2/Math.max(2.2,d))**.95;const e=clamp((this.R-d)/(this.R*.4),0,1);g*=e*e*(3-2*e);
    if(!r.c&&d>1)g*=.86+.14*(dx+dz)/d/1.4142;
    let w=0;const n=Math.ceil(d*2);for(let i=1;i<n;i++)if(blocked(r.x+dx*i/n,r.z+dz*i/n))w+=.5;return g*(1-.68*Math.min(1,w/2))},
  // El volumen sigue al oído sin saltos: sube rápido y baja un poco más lento
  ease(dt){const b=this.b;if(!this.cur||!b||!this.pl?.setVolume)return;if(b.own&&this.mine){b.c=this.mine.c;b.x=b.c?me.x:this.mine.x;b.z=b.c?me.z:this.mine.z}
    const to=this.heard(b);this.g+=(to-this.g)*Math.min(1,dt*(to>this.g?7:4.5));if((this.vt=(this.vt||0)-dt)>0)return;this.vt=.08;const v=Math.round(this.g*this.vol*100);if(v!=this.lv){this.lv=v;this.pl.setVolume(v)}},
  mesh(){const g=this.geo||(this.geo=merge([[S.box,'#2b2631',0,.32,0,1.15,.6,.36],[S.cyl,'#17131c',-.32,.32,.19,.21,.05,.21,1.571],[S.cyl,'#17131c',.32,.32,.19,.21,.05,.21,1.571],[S.cyl,'#ff9a3c',-.32,.32,.22,.09,.04,.09,1.571],[S.cyl,'#ff9a3c',.32,.32,.22,.09,.04,.09,1.571],[S.box,'#25d0b5',0,.45,.19,.2,.12,.03],[S.box,'#ff5a8a',0,.24,.19,.2,.06,.03],[S.cyl,'#c9ccd6',0,.72,0,.035,.8,.035,0,0,1.571],[S.cyl,'#c9ccd6',.42,.85,-.1,.015,.5,.015,0,0,-.4]])),o=new THREE.Group();o.add(new THREE.Mesh(g,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})),new THREE.Mesh(g,outMat));scene.add(o);return o},
  tick(dt){if(mode!='play')return;const L=this.all(),seen=new Set();
    for(const r of L){if(!r.here||Math.hypot(r.x-me.x,r.z-me.z)>45)continue;seen.add(r.k);let o=this.meshes.get(r.k);if(!o)this.meshes.set(r.k,o=this.mesh());const b=1+Math.abs(Math.sin(time*4.8))*.07;o.scale.setScalar(b*(r.c?.72:1));
      if(r.c){o.position.set(r.x+Math.cos(r.f)*.5-Math.sin(r.f)*.1,1.62,r.z-Math.sin(r.f)*.5-Math.cos(r.f)*.1);o.rotation.y=r.f}else{o.position.set(r.x,.17,r.z);o.rotation.y=.785}
      if(Math.random()<.09)puff(r.x,r.c?2.6:1.1,r.z,['#25e0c4','#ff5a8a','#ffd23f'],1,.6,1.5,1.1)}
    for(const[k,o]of this.meshes)if(!seen.has(k)||me.cine){scene.remove(o);this.meshes.delete(k)}
    this.ease(dt);if((this.tk=(this.tk||0)-dt)>0)return;this.tk=.4;
    let b=null,bd=this.R;for(const r of L){if(!r.here||!r.own&&!this.hear||this.off==r.k+r.id+r.t0)continue;const d=Math.hypot(r.x-me.x,r.z-me.z);if(d<bd){bd=d;b=r}}
    // los que andan cerca se ponen a bailar
    for(const n of npcs)if(!n.job&&!n.st){const c=L.some(r=>r.here&&Math.hypot(r.x-n.x,r.z-n.z)<9);if(c&&n.a.pose=='idle'){n.a.pose='dance';n.rd=1}else if(!c&&n.rd){n.a.pose='idle';n.rd=0}}
    this.show(b)},
  show(b){this.b=b;const box=$('#yt');if(!b){if(this.cur){this.cur=null;this.g=0;box.hidden=true;AU.radio=0;AU.back?.();try{this.pl?.stopVideo?.()}catch(e){}}return}
    if(!this.pl){this.boot();return}if(!this.ready)return;const key=b.k+b.id+b.t0;
    if(!this.cur||this.cur.key!=key){this.cur={key,own:b.own};box.hidden=false;$('#yt b').textContent=b.own?'Tu parlante':'Parlante de '+b.n;AU.radio=1;this.g=0;this.lv=0;this.pl.setVolume(0);this.pl.loadVideoById({videoId:b.id,startSeconds:Math.max(0,(Date.now()-b.t0)/1000)});this.sy=0}
    // si se corrió más de 4 segundos respecto del dueño, se acomoda
    if(!b.own&&++this.sy%25==0&&this.pl.getPlayerState?.()==1){const w=(Date.now()-b.t0)/1000,du=this.pl.getDuration?.()||0;if(Math.abs(this.pl.getCurrentTime()-w)>4&&w>0&&w<du-3)this.pl.seekTo(w,true)}},
  boot(){if(this.bt)return;this.bt=1;window.onYouTubeIframeAPIReady=()=>{this.pl=new YT.Player('ytp',{width:256,height:200,playerVars:{playsinline:1,rel:0,origin:location.origin},events:{onReady:()=>{this.ready=1},onStateChange:e=>{if(e.data==0&&this.cur?.own)this.next()},onError:e=>{log([101,150,153].includes(e.data)?'Ese video no deja escucharse fuera de YouTube. Probá otra versión.':'No se pudo abrir ese video.','w');if(this.cur?.own)this.next();else if(this.cur)this.off=this.cur.key}}})};
    const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{this.bt=0;this.stop();log('No se pudo conectar con YouTube.','w')};document.head.append(s)}
};
Radio.load();
