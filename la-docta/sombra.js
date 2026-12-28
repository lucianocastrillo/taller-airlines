// Ciudad sombría: cielo pesado, bruma marrón grisácea, colores gastados, negros de verdad y luz de sodio.
// Acá está toda la gradación de color. OPT.som=0 vuelve a la de antes. El color que queda (rojos, naranjas, neones) es a propósito: que llame la atención lo que importa.
const Som={on:()=>OPT.som!==0,
  // hora, cielo arriba, horizonte, niebla, luz de cielo, luz de piso, fuerza, sol o luna, fuerza, faroles
  K:[[0,'#07090d','#2a2620','#15161a','#7f8ea6','#2e2a26',1.12,'#93a4c4',1.35,1],[5.2,'#0d1016','#352e28','#1c1d21','#828fa4','#302b27',1.14,'#93a2be',1.3,1],[6.6,'#3a4048','#8a7a68','#6a655f','#a9a8a4','#443e38',1.25,'#c9a684',1.35,.8],[8.2,'#6b767e','#b0aca0','#969690','#c3c8c8','#5c564c',1.5,'#d6d0be',1.7,.22],[13,'#7a868c','#bdbbb0','#a5a69f','#cdd2d0','#686256',1.6,'#e2dccb',1.95,.1],[17.2,'#6a7078','#b3a48c','#968f82','#c6c0b2','#5e564a',1.45,'#dcc39c',1.8,.3],[19.2,'#2e3038','#96603c','#5e5048','#a08f84','#40342e',1.15,'#cf8450',1.55,.9],[20.6,'#10131a','#4a3426','#25221f','#818ca2','#322b27',1.16,'#8f9fbe',1.3,1],[24,'#07090d','#2a2620','#15161a','#7f8ea6','#2e2a26',1.12,'#93a4c4',1.35,1]],
  C:{claro:['Despejado',.35,0,.16],nubes:['Nublado',.9,0,.3],garua:['Garuando',.95,.55,.42],tormenta:['Tormenta',1,1,.5],niebla:['Niebla',.8,0,1]},
  // Lo de siempre se guarda para poder volver
  init(){this.k0=CKEY.map(k=>[...k]);this.c0=Object.fromEntries(Object.entries(CLIM).map(([k,v])=>[k,[...v]]));this.w0=warm.color.clone();this.pone()},
  pone(){const s=this.on();CKEY.forEach((k,i)=>{const o=(s?this.K:this.k0)[i];for(let j=0;j<10;j++)k[j]=o[j]});for(const k in CLIM)CLIM[k].splice(0,4,...(s?this.C:this.c0)[k]);if(s)warm.color.set('#ffb684');else warm.color.copy(this.w0);const p=Cielo.pet?.material.uniforms;if(p){p.uA.value.set(s?'#a39c8c':'#b48ae0');p.uB.value.set(s?'#6e5238':'#d8a04a')}this.u.uSo.value=s?1:0;Cielo.lk=null;if(typeof Tinta!='undefined'){this.t0=this.t0||Tinta.PAL;Tinta.PAL=s?this.T:this.t0;Tinta.C={}}},
  // Tintas de la ciudad en versión gris: sombra, medio y luz
  T:{siesta:['#30383b','#8f897b','#e4dfd0'],tarde:['#2c2630','#8a5238','#dfb488'],noche:['#171b26','#454b60','#cf9658'],tormenta:['#1b2826','#4c5f58','#b9c6b8'],mojada:['#101d1c','#3a5650','#a9c4ae']},
  u:{uSo:{value:1},uSn:{value:0}},
  // Gradación al final de todo: sombras frías, luces gastadas, casi sin color salvo lo cálido fuerte y lo que brilla
  G:`{float L=dot(g,vec3(.3,.59,.11)),mx=max(g.r,max(g.g,g.b)),mn=min(g.r,min(g.g,g.b)),S=(mx-mn)/(mx+.001);
 float wa=smoothstep(.16,.5,g.r-max(g.b,g.g*.9))*smoothstep(.5,.85,S)*smoothstep(.16,.34,L)*smoothstep(.62,.8,g.r/(g.g+.35)),vi=smoothstep(.62,.95,S)*smoothstep(.6,.92,mx);
 float ve=smoothstep(.0,.14,g.g-max(g.r,g.b)),mo=smoothstep(.02,.14,min(g.r,g.b)-g.g);
 float sa=mix(.42,.46,uSn)*(1.-.5*max(ve,mo)*(1.-vi));
 vec3 q=mix(vec3(L),g,mix(sa,.9,max(wa*.85,vi*.75)));
 q*=mix(vec3(.92,1.,1.04),vec3(1.05,1.01,.9),smoothstep(.1,.7,L));
 q=pow(max(q,0.),vec3(mix(.86,.62,uSn)))*mix(.96,1.02,uSn);q=mix(q,q*q*(3.-2.*q),.16);
 vec2 e2=vU-.5;q*=1.-dot(e2,e2)*.28;q+=(fract(sin(dot(gl_FragCoord.xy+uSn,vec2(41.3,289.1)))*43758.5)-.5)*.022*(1.-L);
 g=mix(g,q,uSo);}`,
  tick(dt){if(!this.k0&&Cielo.dome)this.init();if(!this.k0)return;const s=this.on(),out=Cielo.out;this.u.uSn.value=out?Cielo.k:1;
    if(s)warm.intensity*=.38;if(s&&!out&&scene.fog){scene.fog.color.set('#17181c');scene.background.set('#17181c')}
    if(!s||mode!='play'||T||In.r||me.room||paused)return;const z=me.zone;
    // papeles y hojas secas en toda la ciudad, no solo en las plazas
    if(Cielo.pet&&Cielo.r<.2&&OPT.q>0&&Son.URB.includes(z)){Cielo.pet.visible=true;const U=Cielo.pet.material.uniforms;U.uC.value.set(me.x,0,me.z);U.uL.value=.3+.5*(1-Cielo.k);U.uP.value=VH*R.getPixelRatio()/2/Math.tan(cam.fov*Math.PI/360)*.8}
    // vapor de las alcantarillas: siempre las mismas esquinas
    if((this.vt=(this.vt||0)-dt)<0){this.vt=.11;const ci=Math.round(me.x/B),cj=Math.round(me.z/B);for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){if(HSH(i,j,911)>.5||!isRoadCell(i,j)||!Son.URB.includes(zoneAt(i*B,j*B)))continue;const x=i*B+15.6,Z=j*B+(HSH(i,j,912)-.5)*16;if(Math.hypot(x-me.x,Z-me.z)>30)continue;puff(x,.3,Z,Cielo.k>.5?'#6a665f':'#a3a29c',1,.25,1.5,1.7)}}}};
{const i0=FX.init;FX.init=function(){i0.call(this);const c=this.comp;Object.assign(c.uniforms,Som.u);const f=c.fragmentShader,a='gl_FragColor=vec4(g,1.);}';if(f.includes(a)){c.fragmentShader=f.replace('uniform float uEx','uniform float uSo,uSn;uniform float uEx').replace(a,Som.G+a)}};
  // Más nublado, garúa y niebla que sol. Sale del reloj, igual para todos
  const kd=Cielo.kind;Cielo.kind=function(i){if(!Som.on())return kd.call(this,i);const x=Math.imul((i|0)^0x5bd1,2654435761)>>>0,v=(x^x>>>13)%100;return v<20?'claro':v<56?'nubes':v<78?'garua':v<86?'tormenta':'niebla'};
  const ct=Cielo.tick;Cielo.tick=function(dt){ct.call(this,dt);Som.tick(dt)};
  // En calidad Baja no hay gradación en el dibujo: la hace el navegador
  const tr=trip;trip=function(dt){tr(dt);if(Som.on()&&!OPT.q&&!GL.style.filter)GL.style.filter='saturate(.62) contrast(1.12) brightness(.86) sepia(.1)'};
  const op=WIN.opts;WIN.opts=function(){const r=op.call(this);r[1]=r[1].replace('<h3>Cómo se ve la ciudad</h3>',()=>`<h3>Ambiente</h3><div class="row"><button class="ch ${Som.on()?'on':''}" data-som="1">Sombrío</button><button class="ch ${Som.on()?'':'on'}" data-som="0">Con más color, como antes</button></div><h3>Cómo se ve la ciudad</h3>`);return r}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-som]');if(!b)return;OPT.som=+b.dataset.som;Som.k0&&Som.pone();if(!OPT.som)GL.style.filter='';sOpt();ui.draw()});
