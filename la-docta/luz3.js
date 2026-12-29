// Luz de noche de verdad y dibujo de cine. Va al final: envuelve lo que hicieron fx, sombra, urbeTinta y luz.
// 1 Los seis faroles más cercanos alumbran todo lo que tiene luz (paredes, calle, gente, autos), con su caída y su cono, no una mancha pegada en el piso.
// 2 El dibujo deja de ir en escalones con trama: tonos continuos, tinta fina, negros con aire. OPT.cine=0 vuelve a la historieta de antes.
// 3 Bordes suaves (FXAA) al final. En calidad Baja no corre nada de esto.
const L3={N:6,th:{value:1},on:()=>OPT.cine!==0&&OPT.q>0,
  P:Array.from({length:6},()=>new THREE.Vector4(0,-99,0,1)),C:Array.from({length:6},()=>new THREE.Vector4()),X:[new THREE.Vector4()],
  // Los arreglos se comparten entre todos los materiales: three copia la lista pero no los vectores de adentro
  parche(){const C=THREE.ShaderChunk;for(const k of['toon','phong','lambert','physical','standard']){const u=THREE.ShaderLib[k]?.uniforms;if(u){u.l3P={value:this.P};u.l3C={value:this.C};u.l3X={value:this.X}}}
    C.lights_pars_begin+=`\nuniform vec4 l3P[${this.N}];uniform vec4 l3C[${this.N}];uniform vec4 l3X[1];\n`;
    C.lights_fragment_end+=`
if(l3X[0].x>.01){vec3 l3d=vec3(0.),l3s=vec3(0.),l3u=viewMatrix[1].xyz,l3v=normalize(vViewPosition);for(int i=0;i<${this.N};i++){vec3 q=(viewMatrix*vec4(l3P[i].xyz,1.)).xyz+vViewPosition;float d2=dot(q,q),r2=l3P[i].w*l3P[i].w;if(d2>r2)continue;vec3 l=q*inversesqrt(d2);float w=1.-d2/r2,nl=dot(geometryNormal,l),co=.12+.88*smoothstep(-.1,.62,dot(l,l3u)),at=w*w*co/(1.+d2*.05);l3d+=l3C[i].rgb*at*max(0.,(nl+.25)/1.25);l3s+=l3C[i].rgb*at*pow(max(dot(geometryNormal,normalize(l+l3v)),0.),42.)*step(0.,nl);}
 l3d/=1.+.13*max(l3d.r,max(l3d.g,l3d.b)); // varias lámparas juntas no lavan la imagen
 reflectedLight.directDiffuse+=material.diffuseColor*l3d;reflectedLight.directSpecular+=l3s*l3X[0].y;}
`},
  // Rampa de luz de la gente y las paredes: la de cine pasa de sombra a luz de a poco; la otra, de golpe
  rampa(){const on=this.on(),d=bleGrad.image.data;if(!this.r0)this.r0=d.slice();if(this.ra===on)return;this.ra=on;if(!on)d.set(this.r0);else{const n=d.length/4,A=[88,90,102],B=[255,250,242];for(let i=0;i<n;i++){const x=i/(n-1)*2-1,k=clamp((x+.12)/.86,0,1),e=k*k*(3-2*k),l=clamp((x+1)/1,0,1)*.22;for(let q=0;q<3;q++)d[i*4+q]=Math.min(255,A[q]*(.84+l)*(1-e)+B[q]*e)}}bleGrad.needsUpdate=true},
  sombra(){if(this.sm)return;this.sm=1;const m=Actor.shM;m.map=tex(cv(64,64,g=>{const q=g.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.45,'rgba(255,255,255,.62)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}),0);m.opacity=.85;const g=Actor.shG,p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXY(i,p.getX(i)*1.45,p.getY(i)*1.45);p.needsUpdate=true;g.computeBoundingSphere();m.needsUpdate=true},
  // Charco de luz: el piso lejano sigue usando la mancha, ahora redonda y suave
  charco(){const t=W.poolTex;if(!t||this.pt)return;this.pt=1;const c=t.image,g=c.getContext('2d'),n=c.width,q=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.clearRect(0,0,n,n);for(const[a,b]of[[0,.95],[.12,.7],[.3,.36],[.55,.13],[.8,.03],[1,0]])q.addColorStop(a,`rgba(255,176,92,${b})`);g.fillStyle=q;g.fillRect(0,0,n,n);t.needsUpdate=true},
  tick(){this.rampa();const on=this.on();this.th.value=on?.42:1;this.ci.value=on?1:0;const o=on&&mode=='play'&&Cielo.out&&W.city!==0,k0=o?clamp((Cielo.k-.28)/.5,0,1):0,k=k0*k0*(3-2*k0),X=this.X[0];X.x=k;if(FX.comp?.uniforms.uCi)FX.comp.uniforms.uCi.value=on?1:0;if(!on)return;this.sombra();this.charco();
    X.y=.1+.9*Manejo.uW.value;
    if(o){const sol=(1-Cielo.k)*(1-.75*Cielo.nb);moon.intensity*=1+1.5*sol+.5*Cielo.k*(1-Cielo.nb);FX.sky.intensity*=(1+.12*Cielo.k)*(1-.3*sol);this.ex=1+.16*(1-Cielo.k);warm.intensity*=Manejo.on?1:1-.62*Cielo.k;W.mats.pool.opacity=this.pool0(k)}
    if(!k)return;const x=me.x,z=me.z;if(!((this.n=(this.n|0)+1)%10)||!this.L){const L=[];for(const l of W.lamps){const d=(l[0]-x)**2+(l[2]-z)**2;if(d<42*42)L.push([Math.sqrt(d),l])}L.sort((a,b)=>a[0]-b[0]);this.L=L.slice(0,this.N);this.lm=L[this.N]?Math.min(40,L[this.N][0]):40}
    for(let i=0;i<this.N;i++){const q=this.L[i],c=this.C[i];if(!q){c.set(0,0,0,0);continue}const l=q[1],d=Math.hypot(l[0]-x,l[2]-z),f=clamp((this.lm-d)/5,0,1);this.P[i].set(l[0],Math.max(2.6,l[1]-.25),l[2],17);tmpC.set(l[3]);const g=15*k*f;c.set(tmpC.r*g,tmpC.g*g,tmpC.b*g,1)}},
  pool0(k){return(Cielo.pool||.62)*k*.42},
  SRGB:'vec4(mix(pow(max(c.rgb,0.),vec3(.41666))*1.055-.055,c.rgb*12.92,vec3(lessThanEqual(c.rgb,vec3(.0031308)))),1.)',
  comp(){const m=FX.comp,r=(a,b)=>{const s=m.fragmentShader;if(!s.includes(a)){console.warn('luz3',a.slice(0,40));return}m.fragmentShader=s.replace(a,()=>b)};m.uniforms.uCi={value:1};
    r('uniform float uUT,','uniform float uCi;uniform float uUT,');r('c=linearToOutputTexel(c);','c='+this.SRGB+';');
    r('k*.88);}','k*mix(.88,.42,uCi));}');r('vec2 d=vec2(cos(an),sin(an))*uTi*1.7;','vec2 d=vec2(cos(an),sin(an))*uTi*mix(1.7,1.05,uCi);');r('g=mix(g,uK0*.35,k*.9);}','g=mix(g,uK0*.35,k*mix(.9,.4,uCi));}');
    r('g=clamp((g-.45)*1.18+.45,0.,1.);','g=clamp((g-.45)*mix(1.18,1.03,uCi)+.45,0.,1.);');r('Lp=mix(L,lq,uPo)','Lp=mix(L,lq,uPo*(1.-uCi))');r(',uMx*(1.-clamp(',',uMx*mix(1.,sky?.08:.3,uCi)*(1.-clamp(');
    r('step(dd,.5*sqrt(t))*.55)','step(dd,.5*sqrt(t))*.55*(1.-uCi))');r('g*=1.-pg*.06;','g*=1.-pg*.06*(1.-uCi*.7);');r('step(dd,.6*sqrt(dk))*dk*.75);','step(dd,.6*sqrt(dk))*dk*.75*(1.-uCi));');r('g*=1.-pg*.09*dk;','g*=1.-pg*.09*dk*(1.-uCi*.6);');
    // sombras con aire: lo oscuro no se va a negro
    r('gl_FragColor=vec4(g,1.);}','g=mix(g,g+(uK0*.55+vec3(.02,.022,.03))*pow(1.-clamp(dot(g,vec3(.3,.59,.11))*2.2,0.,1.),2.)*.4,uCi);gl_FragColor=vec4(g,1.);}');m.needsUpdate=true;
    this.fx=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:null},uP:{value:new THREE.Vector2()}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vU;uniform sampler2D tC;uniform vec2 uP;
void main(){vec3 L=vec3(.299,.587,.114),m=texture2D(tC,vU).rgb;float a=dot(texture2D(tC,vU+vec2(-1.,-1.)*uP).rgb,L),b=dot(texture2D(tC,vU+vec2(1.,-1.)*uP).rgb,L),c=dot(texture2D(tC,vU+vec2(-1.,1.)*uP).rgb,L),d=dot(texture2D(tC,vU+vec2(1.,1.)*uP).rgb,L),e=dot(m,L),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));
 if(hi-lo<max(.035,hi*.1)){gl_FragColor=vec4(m,1.);return;}
 vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float q=max((a+b+c+d)*.03125,.0078),i=1./(min(abs(r.x),abs(r.y))+q);r=clamp(r*i,-6.,6.)*uP;
 vec3 A=.5*(texture2D(tC,vU+r*(1./3.-.5)).rgb+texture2D(tC,vU+r*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(tC,vU+r*-.5).rgb+texture2D(tC,vU+r*.5).rgb);float l=dot(B,L);gl_FragColor=vec4(l<lo||l>hi?A:B,1.);}`});this.rc=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false})},
  // Cielo: degradé continuo, nubes de borde blando con panza oscura y sin línea de tinta en las sierras
  cielo(m){let s=m.fragmentShader;const r=(a,b)=>{if(!s.includes(a)){console.warn('luz3 cielo',a);return}s=s.replace(a,()=>b)};m.uniforms.uCi=this.ci;r('void main()','uniform float uCi;\nvoid main()');
    r('floor(pow(clamp(y*1.25,0.,1.),.55)*5.+.5)/5.','mix(floor(pow(clamp(y*1.25,0.,1.),.55)*5.+.5)/5.,pow(clamp(y*1.1,0.,1.),.62),uCi)');
    r('k=smoothstep(e,e+.012,f)*step(.04,y),k2=smoothstep(e+.13,e+.14,f)','k=mix(smoothstep(e,e+.012,f)*step(.04,y),smoothstep(e-.02,e+.2,f)*smoothstep(.02,.2,y)*.9,uCi),k2=mix(smoothstep(e+.13,e+.14,f),smoothstep(e+.06,e+.34,f),uCi)');
    r('if(abs(y-m)<.0035&&y>m2||abs(y-m2)<.0035)c=vec3(.11,.08,.1);','if(uCi<.5&&(abs(y-m)<.0035&&y>m2||abs(y-m2)<.0035))c=vec3(.11,.08,.1);');m.fragmentShader=s;m.needsUpdate=true},
  ci:{value:1},
  fin(pass,w,h){if(!this.on()||!this.fx)return pass(FX.comp,null);if(this.rc.width!=w||this.rc.height!=h)this.rc.setSize(w,h);FX.comp.uniforms.uEx.value*=this.ex||1;pass(FX.comp,this.rc);this.fx.uniforms.tC.value=this.rc.texture;this.fx.uniforms.uP.value.set(1/w,1/h);pass(this.fx,null)}};
L3.parche();
{const i0=FX.init;FX.init=function(){i0.call(this);L3.comp()};const ci=Cielo.init;Cielo.init=function(...a){ci.apply(this,a);L3.cielo(this.dome.material)};const ct=Cielo.tick;Cielo.tick=function(dt){ct.call(this,dt);L3.tick()};
  const op=WIN.opts;WIN.opts=function(){const r=op.call(this);r[1]=r[1].replace('<h3>Luz</h3>',()=>`<h3>Dibujo</h3><div class="row"><button class="ch ${OPT.cine!==0?'on':''}" data-cine="1">Cine</button><button class="ch ${OPT.cine!==0?'':'on'}" data-cine="0">Historieta</button></div><p>Cine: luz continua, faroles que alumbran de verdad y línea fina. Historieta: escalones de color, trama de puntos y tinta gruesa.</p><h3>Luz</h3>`);return r}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-cine]');if(!b)return;OPT.cine=+b.dataset.cine;sOpt();ui.draw()});
{const t=L3.tick;L3.tick=function(){t.call(this);PIEL.md.value=this.on()?1:0}}
