// Sin tirones en la pelea. Lo que frenaba al disparar o explotar gente era esto:
// 1 la placa compilaba los programas de fuego, humo, balas, vidrio y armas la primera vez que aparecían, y los tiraba cuando no quedaba ninguno a la vista;
// 2 cada persona alcanzada se armaba de nuevo desde cero en el mismo cuadro, y con una explosión eran varias juntas.
const Fluido={n:0,ens:0,
  // un programa compilado no se tira más
  guarda(){const L=R.info.programs;if(!L)return;for(const p of L)if(!p.fijo){p.fijo=1;p.usedTimes++}},
  // ensayo: se crea uno de cada efecto, escondido, para que todo se compile al entrar
  ensayo(){if(this.ens)return;this.ens=1;const v=[],q=OPT.sfx,sk=me.shake,fl=Tiros.fl,on=AU.on;AU.on=0;const mudo=Son?.p,pb=[PUM.L?.length];try{const X=me.x,Z=me.z,Y=-60;
      Tiros.bala(X,Y,Z,X+1,Y,Z,{im:0});Tiros.fuego(X,Y,Z,0,0);Tiros.humo(X,Y,Z,2,'#fff',.2);for(const k of[0,1])Tiros.casq(X,Y,Z,0,k);Tiros.hueco({nx:1,ny:0,nz:0,x:X,y:Y,z:Z},.1);
      if(Mod?.cosa){}for(const k of[0,1,2,3])try{const g=FIE.make(k,1,'#ff5a8a'),o=g?.isObject3D?g:g?.g;if(o?.isObject3D){o.visible=false;o.position.y=Y;scene.add(o);v.push(o)}}catch(e){}
      const pl=new THREE.PlaneGeometry(1,1),add=(g,m)=>{const o=new THREE.Mesh(g,m);o.visible=false;scene.add(o);v.push(o);return o};
      Gol3.plano?.('raja',X,Y,Z,1,0,1,1,0);Gol3.plano?.('marco',X,Y,Z,1,0,1,1,0);Gol3.astillas?.(X,Y,Z,1,0,1);
      add(dropG,new THREE.MeshBasicMaterial({color:'#ffc93c'}));add(beamG,new THREE.MeshBasicMaterial({color:'#ffc93c',transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
      add(pl,inkCar);add(pl,Gore.mat());{const g=new THREE.Group();Gore.stump(g,0,0,0,.01);g.visible=false;scene.add(g);v.push(g)}
      add(pl,new THREE.MeshBasicMaterial({map:Tiros.quema(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:Tiros.fuegoT(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.visible=false;scene.add(s);v.push(s)}
      for(const t of[Tiros.tex('fuego'),Tiros.tex('humo'),Tiros.tex('hueco'),Tiros.tex('gota'),Tiros.quema(),Tiros.fuegoT(),Gol3.tex('raja'),Gol3.tex('marco'),Gore.mat().map])if(t)R.initTexture(t)}catch(e){console.warn('ensayo',e)}
    Tiros.limpia();Gol3.limpia?.();AU.on=on;me.shake=sk;Tiros.fl=fl;this.v=v},
  // de a uno por cuadro: los que cayeron por una explosión
  Q:[],
  tick(){if(!(++this.n%20))this.guarda();const q=this.Q.shift();if(q)q()}};
{const c=Rinde.calentar;Rinde.calentar=function(){if(mode=='play'&&me?.a)Fluido.ensayo();c.call(this)};
  const f=FX.render;FX.render=function(...a){Fluido.tick();return f.apply(this,a)};
  // El que cae por un tiro es el mismo que venía caminando: se usa ese cuerpo en vez de armar otro igual. Si estaba lejos, alcanza con la mancha
  Gore.fallen=function(x,z,f,k,s){const a=LIFE.A?.ped[s];let v=a?.act;if(v){a.act=null;if(a.q)Vere.suelta(a)}Gente.gone(s);AU.fx('hit');const d=Math.hypot(x-me.x,z-me.z);if(!v&&d>40){this.pool(x,z,2);return}
    const go=()=>{const n=!v;if(n){v=new Actor(Gente.look(s),null);scene.add(v.root)}v.seated=null;v.duck=v.pan=0;v.root.visible=true;v.face=v.root.rotation.y=n?f+Math.PI:v.root.rotation.y;v.root.position.set(x,0,z);v.root.updateMatrixWorld(true);v.pose='dead';v.setFace('dolor');this.V.push({v,t:0});this.gib(v,x,z,f,k,.78)};if(Fluido.Q.length||Fluido.u===time)Fluido.Q.push(go);else{Fluido.u=time;go()}}}
// Con fierros y explosiones el juego no se congela ni entra en cámara lenta: eso queda para las piñas, los remates y los jefes
{const h=hitMob;hitMob=function(m,k,o={}){const b=Gore.k!=null||Tiros.bal,H0=HS,s0=SKX.slow||0,r=h.call(this,m,k,o);if(b&&!m?.M?.boss){HS=Math.min(HS,Math.max(H0,.014));SKX.slow=s0}return r};
  const c=Cine.kill;Cine.kill=function(m){if(!m.M.boss&&m.gk&&time-m.gk.t<1)return;return c.call(this,m)}}
