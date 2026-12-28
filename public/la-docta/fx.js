// Gráficos que dependen de la calidad (OPT.q). Baja: nada de esto, se dibuja directo como siempre.
// Media: los detalles de las fachadas (W.det), sombras de la luna, brillo en neones y faroles, y lluvia con charcos las noches que llueve. Alta: además oclusión y sombras más finas.
// La hora y el clima los lleva Cielo (cielo.js): FX.wet dice si está lloviendo.
const FX={q:-1,
  init(){const T3=THREE,quad=new T3.Mesh(new T3.PlaneGeometry(2,2));this.post={scene:new T3.Scene().add(quad),cam:new T3.OrthographicCamera(-1,1,1,-1,0,1),quad};
    const V='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',S=(f,u)=>new T3.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 vU;'+f,uniforms:u,depthTest:false,depthWrite:false});
    this.rt=new T3.WebGLRenderTarget(1,1,{samples:4});this.rt.depthTexture=new T3.DepthTexture(1,1);this.ra=new T3.WebGLRenderTarget(1,1);this.rb=new T3.WebGLRenderTarget(1,1);
    // solo brillan los neones, carteles y faroles: sus materiales escriben alfa 0, todo lo demás 1
    for(const k of['glow','sign','sign2','neon']){const m=W.mats[k],f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=0.;')}}
    this.bright=S('uniform sampler2D tC;void main(){vec4 c=texture2D(tC,vU);gl_FragColor=vec4(c.rgb*(1.-c.a)*smoothstep(.3,.8,max(c.r,max(c.g,c.b))),1.);}',{tC:{value:null}});
    this.blur=S('uniform sampler2D tC;uniform vec2 uD;void main(){vec3 c=texture2D(tC,vU).rgb*.227;for(int i=1;i<5;i++){float w=float(5-i)*.054;c+=(texture2D(tC,vU+uD*float(i))+texture2D(tC,vU-uD*float(i))).rgb*w;}gl_FragColor=vec4(c,1.);}',{tC:{value:null},uD:{value:new T3.Vector2()}});
    // oclusión en dos bandas, teñida de violeta: sombra de dibujito, no de foto
    this.comp=S(`uniform sampler2D tC,tB,tD,tV,tW;uniform float uVo,uWi;uniform float uEx,uAO,uN,uF,uB,uD,uMB;uniform vec2 uR,uTi;uniform mat4 uIV,uPV;uniform vec4 uCa;
float lin(float d){return uN*uF/(uF-d*(uF-uN));}
void main(){vec4 c=texture2D(tC,vU);
 if(uMB>0.){float dz=texture2D(tD,vU).r;vec4 q=uIV*vec4(vec3(vU,dz)*2.-1.,1.);q/=q.w;vec4 p=uPV*vec4(q.xyz,1.);vec2 ve=(vU-(p.xy/p.w*.5+.5))*uMB;float l=length(ve);if(l>.05)ve*=.05/l;float k=smoothstep(uCa.w,uCa.w+1.,distance(q.xz,uCa.xz)+max(0.,q.y-2.)*3.);ve*=k;if(l>.0008){float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.00584))))-.5;for(int i=1;i<8;i++)c+=texture2D(tC,vU-ve*((float(i)+j)/7.-.5));c/=8.;}}
 if(uAO>0.){float z=lin(texture2D(tD,vU).r),o=0.;for(int i=0;i<4;i++){float a=float(i)*.785+.3;vec2 d=vec2(cos(a),sin(a))*uR*(i<2?1.:.6);float s1=lin(texture2D(tD,vU+d).r),s2=lin(texture2D(tD,vU-d).r);o+=clamp((z-2./(1./s1+1./s2)-.05)/.5,0.,1.)*${REAL?'(1.-smoothstep(.35,1.1,max(z-s1,z-s2)))':'step(max(z-s1,z-s2),3.)'};}
  ${REAL?'for(int i=0;i<4;i++){float a=float(i)*.785+.7;vec2 d=vec2(cos(a),sin(a))*uR*(i<2?.32:1.7);float s1=lin(texture2D(tD,vU+d).r),s2=lin(texture2D(tD,vU-d).r);o+=clamp((z-2./(1./s1+1./s2)-.03)/(i<2?.22:.9),0.,1.)*(1.-smoothstep(.35,1.1,max(z-s1,z-s2)));}o=clamp(o/8.*1.5,0.,1.);c.rgb*=mix(vec3(1.),vec3(.34,.35,.42),o*.85);':'o=floor(o/4.*3.+.25)/3.;c.rgb=mix(c.rgb,c.rgb*vec3(.5,.42,.68),o*.8);'}}
 // tinta: marca el borde de lo que está adelante. En una pared plana 1/z es una recta, así que ahí da cero
 {float w0=1./lin(texture2D(tD,vU).r),k=0.;for(int i=0;i<2;i++){vec2 d=i<1?vec2(uTi.x,uTi.y*.35):vec2(-uTi.x*.35,uTi.y);float a=1./lin(texture2D(tD,vU+d).r),b=1./lin(texture2D(tD,vU-d).r);k=max(k,(2.*w0-a-b)/w0);}k=smoothstep(.045,.13,k)*(1.-smoothstep(38.,95.,1./w0));c.rgb=mix(c.rgb,c.rgb*.12+vec3(.006,.004,.005),k*.88);}
 if(uVo>.5){vec4 v=texture2D(tV,vU);c.rgb=c.rgb*v.a+v.rgb;}
 c.rgb*=1.+.42*uD;c.rgb+=texture2D(tB,vU).rgb*.9*uB;if(uWi>.5)c.rgb+=texture2D(tW,vU).rgb*.42*uB;${REAL?'vec3 x=max(c.rgb,0.)*uEx;c.rgb=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);c=linearToOutputTexel(c);vec3 g=c.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,.98)*vec3(1.02,.995,.96);vec2 e=vU-.5;g*=1.-dot(e,e)*(.5-.3*uD);g+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)*.014;':'c=linearToOutputTexel(c);vec3 g=c.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,1.1);g=mix(g,g*g*(3.-2.*g),.28);vec2 e=vU-.5;g*=1.-dot(e,e)*(.62-.42*uD);'}gl_FragColor=vec4(g,1.);}`,{tC:{value:this.rt.texture},tB:{value:this.rb.texture},tD:{value:this.rt.depthTexture},tV:{value:null},tW:{value:null},uVo:{value:0},uWi:{value:0},uAO:{value:0},uEx:{value:.84},uB:{value:1},uD:{value:0},uN:{value:0},uF:{value:0},uR:{value:new T3.Vector2()},uTi:{value:new T3.Vector2()},uMB:{value:0},uIV:{value:new T3.Matrix4()},uPV:{value:new T3.Matrix4()},uCa:{value:new T3.Vector4()}});
    scene.add(moon.target);this.sky=scene.children.find(o=>o.isHemisphereLight);moon.shadow.bias=-.0006;moon.shadow.normalBias=.05;moon.shadow.radius=REAL?2.4:1;
    // lluvia: rayitas que caen en el shader, envueltas alrededor de la cámara; la CPU no mueve nada
    const N=1400,p=[],e=[];for(let i=0;i<N;i++){const x=Math.random()*60,y=Math.random()*24,z=Math.random()*60;p.push(x,y,z,x,y,z);e.push(0,1)}
    const rg=new T3.BufferGeometry();rg.setAttribute('position',new T3.Float32BufferAttribute(p,3));rg.setAttribute('e',new T3.Float32BufferAttribute(e,1));
    this.rain=new T3.LineSegments(rg,new T3.ShaderMaterial({uniforms:{uT:{value:0},uC:{value:new T3.Vector3()},uN:{value:0}},transparent:true,depthWrite:false,
      vertexShader:'attribute float e;uniform float uT;uniform vec3 uC;uniform float uN;void main(){vec3 p=position;p.y=mod(p.y-uT*22.,24.);p.x=uC.x+mod(p.x-uC.x,60.)-30.+e*.35;p.z=uC.z+mod(p.z-uC.z,60.)-30.+e*.35;p.y-=e*1.1;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(distance(p.xz,cameraPosition.xz)<uN)gl_Position=vec4(2.,2.,2.,1.);}',
      fragmentShader:'void main(){gl_FragColor=vec4(.72,.86,1.,.42);}'}));this.rain.frustumCulled=false;scene.add(this.rain);
    // asfalto mojado: el reflejo de cada farol, una franja cortada hacia la cámara, como en una historieta
    const st=tex(cv(32,128,g=>{for(let y=0;y<128;y+=6){const k=Math.exp(-(((y-84)/34)**2)),w=(4+12*k)*(.7+Math.random()*.5);g.fillStyle=`rgba(255,255,255,${.25+.75*k})`;g.fillRect(16-w,y,w*2,4)}}),0);
    const lp=[],lu=[],lc=[];for(const[x,h,z,c]of W.lamps){tmpC.set(c);const L=h*1.05,a=[x-.63,z+.21],b=[x+.21,z-.63],A=[a[0]+L*.71,a[1]+L*.71],B2=[b[0]+L*.71,b[1]+L*.71];
      for(const[q,u]of[[a,[0,0]],[b,[1,0]],[B2,[1,1]],[a,[0,0]],[B2,[1,1]],[A,[0,1]]]){lp.push(q[0],.22,q[1]);lu.push(...u);lc.push(tmpC.r*1.6,tmpC.g*1.6,tmpC.b*1.6)}}
    const lg=new T3.BufferGeometry();lg.setAttribute('position',new T3.Float32BufferAttribute(lp,3));lg.setAttribute('uv',new T3.Float32BufferAttribute(lu,2));lg.setAttribute('color',new T3.Float32BufferAttribute(lc,3));
    this.puddles=new T3.Mesh(lg,new T3.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,vertexColors:true}));this.puddles.renderOrder=3;scene.add(this.puddles)},
  // cambia todo lo que depende de la calidad; las sombras necesitan recompilar los materiales
  apply(){const q=this.q=OPT.q;R.shadowMap.enabled=moon.castShadow=q>0;this.sky.intensity=q?1.3:1.75;moon.intensity=q?2.3:1.5;R.shadowMap.type=THREE.PCFShadowMap;
    const s=q>1?2048:1024,r=q>1?34:22,c=moon.shadow.camera;moon.shadow.mapSize.set(s,s);if(moon.shadow.map){moon.shadow.map.dispose();moon.shadow.map=null}
    c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=90;c.updateProjectionMatrix();
    scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});
    for(const m of W.det)m.visible=q>0;},
  render(){if(!this.post)this.init();if(this.q!=OPT.q)this.apply();const q=this.q,out=mode=='play'&&(T||me.room);if(this.wet&&q&&!out&&mode=='play'&&!this.said){this.said=1;log('Está garuando finito, culiado. El asfalto está como jabón.','y')}
    // la luna sigue a lo que mira la cámara, así la sombra cubre la pantalla con un mapa chico
    cam.getWorldDirection(V);const k=Primera.on?12:-cam.position.y/V.y,fx=cam.position.x+V.x*k,fz=cam.position.z+V.z*k;moon.target.position.set(fx,0,fz);const sd=Cielo.out&&Cielo.dir||[16,36,28];moon.position.set(fx+sd[0],sd[1],fz+sd[2]);
    this.rain.visible=this.puddles.visible=this.wet&&q>0&&!out&&!In.r;this.puddles.material.opacity=clamp(Cielo.r*1.6,0,1)*Cielo.k;if(!this.puddles.material.opacity)this.puddles.visible=false;this.rain.material.uniforms.uT.value=time;this.rain.material.uniforms.uN.value=Manejo.inn()?2.6:0;this.rain.material.uniforms.uC.value.set(fx,0,fz);
    Manejo.env();Manejo.mirror();if(!q){R.render(scene,cam);return}
    const P0=this.post,sz=R.getDrawingBufferSize(new THREE.Vector2()),w=sz.x,h=sz.y;
    if(this.rt.width!=w||this.rt.height!=h){this.rt.setSize(w,h);this.ra.setSize(w>>2,h>>2);this.rb.setSize(w>>2,h>>2)}
    R.setRenderTarget(this.rt);R.render(scene,cam);
    const pass=(m,to)=>{P0.quad.material=m;R.setRenderTarget(to);R.render(P0.scene,P0.cam)};
    this.bright.uniforms.tC.value=this.rt.texture;pass(this.bright,this.ra);
    for(const[a,b,x,y]of[[this.ra,this.rb,1,0],[this.rb,this.ra,0,1],[this.ra,this.rb,2,0],[this.rb,this.ra,0,2]]){this.blur.uniforms.tC.value=a.texture;this.blur.uniforms.uD.value.set(x/a.width,y/a.height);pass(this.blur,b)}
    const u=this.comp.uniforms;u.tB.value=this.ra.texture;u.uAO.value=q>1?1:0;u.uEx.value=Cielo.out?.84+.3*Cielo.k:1.3;u.uB.value=Cielo.out?.25+.75*Cielo.k:1;u.uD.value=Cielo.out?1-Cielo.k:0;u.uN.value=cam.near;u.uF.value=cam.far;u.uR.value.set(h*.014/w,.014);{const p=Math.max(1,h/640);u.uTi.value.set(p/w,p/h)}{const vp=this.vp=this.vp||new THREE.Matrix4(),dv=mode=='play'&&Manejo.on&&OPT.shake&&this.vp0;cam.updateMatrixWorld();u.uPV.value.copy(vp);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);u.uIV.value.copy(vp).invert();u.uMB.value=dv?clamp(.0095/Math.max(.004,Manejo.dt||.016),.3,2)*(Manejo.tb?1.5:1):0;const o=me?.drive?Cars.m:me?.ride&&Cars.o.get(me.ride.id);if(o)u.uCa.value.set(o.position.x,0,o.position.z,2.5);this.vp0=1}Luz.pase(pass,w,h);pass(this.comp,null)}};
