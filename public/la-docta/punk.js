// Cómic punk: la ciudad como historieta de tinta gruesa. Contorno desparejo que respira, luz en planos duros, rayado cruzado en lo oscuro,
// óxido y mugre pintados a mano, sombras frías contra neones fuertes, bruma pastel a lo lejos y motas que flotan. Lo ácido va apenas, de acento.
// OPT.pk: 1 cómic punk (de fábrica), 0 cine o historieta como antes. Va después de luz3 y sombra: cambia sus números, no los repite.
const Punk={u:{uPk:{value:1},uHz:{value:new THREE.Color()},uHk:{value:.3}},on:()=>OPT.pk!==0&&OPT.q>0,
  // lo que se suma al dibujo de la ciudad: óxido con borde de tinta, chorreado y rayado que sigue la pared
  URB:`if(uPk>.5&&vU.x<.5&&mod(vU.w,4.)<.5&&m3V<.5){bool pa=abs(m3N.y)<.5;vec2 q=!pa?vUw.xz:abs(m3N.x)>.5?vUw.zy:vUw.xy;float fw=length(fwidth(q)),n1=texture2D(tNo,q*.083).b,n2=texture2D(tNo,q*.61+.3).b,st=texture2D(tNo,vec2(q.x*.52,q.y*.031)).b,ad=vUw.x>600.?.55:1.;
 float al=dot(diffuseColor.rgb,vec3(.3,.59,.11))+.03,sd=dot(outgoingLight,vec3(.3,.59,.11))/al;
 // óxido: manchas arriba y chorros para abajo, con el borde marcado como con pincel
 float ox=(pa?n1*.62+st*.52:n1*.7+.24)+(n2-.5)*.16,o1=smoothstep(.735,.765,ox)*ad,bo=(1.-smoothstep(.0,.012+fw*.35,abs(ox-.742)))*ad*clamp(1.3-fw*9.,0.,1.);
 vec3 rx=mix(vec3(.62,.25,.085),vec3(.82,.42,.12),n2)*(.32+sd*.62);outgoingLight=mix(outgoingLight,mix(outgoingLight*vec3(1.1,.66,.42),rx,.5),o1*(pa?.62:.3));
 // mugre: lo de abajo de la pared y los rincones, más fría y oscura
 float mu=smoothstep(.62,.7,n2*.55+n1*.5)*(pa?.34:.2)*ad;outgoingLight*=1.-mu*vec3(.92,.8,.72);
 outgoingLight*=1.-bo*.62;
 // rayado: una dirección en la sombra, dos en lo más oscuro. La separación crece con la distancia para no ensuciar
 float sp=.105*exp2(ceil(clamp(log2(fw*62.),-2.,6.))),j=(n2-.5)*.7,a=abs(fract((q.x+q.y)*.7071/sp+j)-.5)*2.,b=abs(fract((q.x-q.y)*.7071/sp-j)-.5)*2.,d1=1.-smoothstep(.3,.72,sd),d2=1.-smoothstep(.1,.36,sd),e=.14+fw/sp*2.;
 float h1=1.-smoothstep(d1*.46-e,d1*.46,a),h2=1.-smoothstep(d2*.46-e,d2*.46,b);outgoingLight*=1.-.5*max(h1*step(.03,d1),h2*step(.03,d2));}
#include <opaque_fragment>`,
  urbe(m){const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=s=>{f(s);if(!s.fragmentShader.includes('m3V')||!s.fragmentShader.includes('tNo')){console.warn('punk urbe');return}s.uniforms.uPk=this.u.uPk;s.fragmentShader=s.fragmentShader.replace('#include <common>','uniform float uPk;\n#include <common>');const i=s.fragmentShader.lastIndexOf('#include <opaque_fragment>');s.fragmentShader=s.fragmentShader.slice(0,i)+this.URB+s.fragmentShader.slice(i+26)};m.customProgramCacheKey=()=>k+'|pk';m.needsUpdate=true},
  // el pase final
  comp(){const c=FX.comp;Object.assign(c.uniforms,this.u);let s=c.fragmentShader;const r=(a,b)=>{if(!s.includes(a)){console.warn('punk',a.slice(0,50));return}s=s.split(a).join(b)};
    r('uniform float uCi;','uniform float uCi,uPk,uHk;uniform vec3 uHz;\nfloat pkh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}\nfloat pkn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pkh(i),pkh(i+vec2(1.,0.)),f.x),mix(pkh(i+vec2(0.,1.)),pkh(i+1.),f.x),f.y);}\n');
    // tinta: vuelve el grosor pleno y además cambia a lo largo de la línea
    r('mix(.88,.42,uCi)','mix(.88,.42,uCi*(1.-uPk))');r('uTi*mix(1.7,1.05,uCi)','uTi*mix(mix(1.7,1.05,uCi),.95+1.7*pkn(vU*vec2(38.,24.)+floor(uUT*4.)*.37),uPk)');r('k*mix(.9,.4,uCi)','k*mix(mix(.9,.4,uCi),.97,uPk)');r('uK0*.35','mix(uK0*.35,vec3(.03,.022,.035),uPk)');
    r('uPo*(1.-uCi)','mix(uPo*(1.-uCi),.5,uPk)');r('float sa=mix(.42,.46,uSn)','float sa=mix(mix(.42,.46,uSn),mix(.74,.6,uSn),uPk)');
    r('uMx*mix(1.,sky?.08:.3,uCi)','uMx*mix(mix(1.,sky?.08:.3,uCi),.1,uPk)');
    const a='g=mix(g,q,uSo);}';
    r(a,a+`
if(uPk>.5){float dz=texture2D(tD,vU).r,z0=lin(dz);bool sky=dz>.99999;float l=dot(g,vec3(.3,.59,.11)),S=max(g.r,max(g.g,g.b))-min(g.r,min(g.g,g.b));
 // planos de luz duros con un filo apenas blando
 float b=l*5.,f=floor(b),lq=(f+smoothstep(.38,.62,b-f))/5.;g*=mix(1.,(lq+.012)/(l+.012),sky?.3:.55);
 // frío en lo oscuro, cálido en lo claro; lo que ya tenía color sube
 g*=mix(vec3(.74,.93,1.26),vec3(1.03,1.,.985),smoothstep(.1,.5,l));float m=dot(g,vec3(.3,.59,.11));g=max(vec3(0.),mix(vec3(m),g,1.1+.22*smoothstep(.12,.4,S)));
 {float am=smoothstep(.1,.4,g.r-g.b)*smoothstep(.0,.14,g.g-g.b)*smoothstep(.45,.15,g.r-g.g)*mix(.45,1.,uSn);g=mix(g,mix(vec3(dot(g,vec3(.3,.59,.11))),g,.62)*vec3(1.02,.97,1.16),am*.75);}
 g=clamp((g-.42)*1.1+mix(.43,.385,uSn),0.,1.);
 if(sky)g=mix(g,m*mix(vec3(1.1,.95,1.),vec3(.72,1.02,1.2),smoothstep(.35,1.,vU.y)),.6*(1.-uSn));
 // bruma pastel con el borde deshilachado
 if(!sky){float h=smoothstep(24.,96.,z0+(pkn(vU*vec2(7.,5.)+uUT*.02)-.5)*14.);g=mix(g,uHz,h*uHk);}
 g+=(pkh(gl_FragCoord.xy+floor(uUT*8.))-.5)*.022;}`);c.fragmentShader=s;c.needsUpdate=true},
  // motas: pelusa de día; de noche, chispas de color contadas con los dedos
  motas(){const N=150,p=[],s=[];for(let i=0;i<N;i++){p.push(Math.random()*34,Math.random()*9,Math.random()*34);s.push(Math.random())}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('s',new THREE.Float32BufferAttribute(s,1));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uN:{value:0},uP:{value:600}},
      vertexShader:`attribute float s;uniform float uT,uN,uP;uniform vec3 uC;varying float vS,vA;void main(){vec3 p=position;p.y=mod(p.y+uT*(.05+s*.16),9.);p.x+=sin(uT*.35+s*40.)*.9;p.z+=cos(uT*.28+s*57.)*.9;p.x=uC.x+mod(p.x-uC.x,34.)-17.;p.z=uC.z+mod(p.z-uC.z,34.)-17.;p.y+=.2;vS=s;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(uP*(.018+.03*fract(s*7.))/-v.z,1.5,11.);vA=smoothstep(0.,1.2,p.y)*smoothstep(9.,6.,p.y)*smoothstep(1.2,3.,-v.z)*(.55+.45*sin(uT*2.+s*90.));if(s>mix(.62,.5,uN))gl_Position=vec4(2.,2.,2.,1.);}`,
      fragmentShader:'uniform float uN;varying float vS,vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float k=fract(vS*13.);vec3 n=k<.5?vec3(1.,.42,.12):k<.8?vec3(1.,.16,.52):vec3(.45,.95,.4),c=mix(vec3(1.,.95,.84),n*1.5,uN);gl_FragColor=vec4(c,(1.-smoothstep(.28,.5,d))*vA*mix(.5,.95,uN));\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=6;scene.add(m);return m},
  tick(){const on=this.on();this.u.uPk.value=on?1:0;const n=Cielo.out?Cielo.k:.7;this.u.uHz.value.set('#d9cfe0').lerp(this.c1||(this.c1=new THREE.Color('#3b3566')),clamp(n*1.15,0,1));this.u.uHk.value=(T||In.r?.12:.3+.12*n)*(Primera.on?.7:1);if(!this.p&&W.city)this.p=this.motas();if(this.p){this.p.visible=on&&mode=='play'&&!In.r&&!me.room&&!(Cielo.r>.25);if(this.p.visible){const u=this.p.material.uniforms;u.uT.value=time;u.uC.value.set(me.x,0,me.z);u.uN.value=T?.8:clamp(n*1.3-.2,0,1);u.uP.value=VH*R.getPixelRatio()}}}};
{const i0=FX.init;FX.init=function(){i0.call(this);Punk.comp()};const mk=Urbe.make;Urbe.make=function(){const m=mk.call(this);Punk.urbe(m);return m};const ct=Cielo.tick;Cielo.tick=function(dt){ct.call(this,dt);Punk.tick()};
  const op=WIN.opts;WIN.opts=function(){const r=op.call(this);r[1]=r[1].replace('<h3>Dibujo</h3><div class="row">',()=>`<h3>Dibujo</h3><div class="row"><button class="ch ${OPT.pk!==0?'on':''}" data-pk="1">Cómic punk</button>`).replace('Cine: luz continua','Cómic punk: tinta gruesa, planos duros, óxido y rayado. Cine: luz continua');if(OPT.pk!==0)r[1]=r[1].replace('class="ch on" data-cine','class="ch" data-cine');return r}}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-cine]')){OPT.pk=0;sOpt();return}if(e.target.closest?.('[data-pk]')){OPT.pk=1;sOpt();AU.fx('click');ui.draw()}},true);
