// De qué está hecha cada parte de una persona: piel, tela, jean, cuero, pelo, ojo, metal o goma. persona.js lo pega en cada vértice (mq)
// y el sombreado lo lee, en vez de adivinarlo por el color. Todo sale de una sola textura de ruido, así que cuesta menos que antes.
// mq = material + 16 * parte del cuerpo (0 torso o cabeza, 1 brazo, 2 pierna, 3 mano, 4 cara), para saber dónde se arruga la ropa.
const PIEL={md:{value:1},
  M:{piel:1,tela:2,jean:3,cuero:4,pelo:5,ojo:6,iris:7,metal:8,goma:9,tinta:10},
  id(c,n,L){c=c.split('*')[0];const M=this.M,p=n[0]=='b'&&n[1]=='_'?1:n[0]=='p'&&n[1]=='_'?2:n.startsWith('m_')?3:/^(h_|or_|n_|g_|o_|labios|diente|barba|bigote|uniceja)/.test(n)?4:0;let m=M.tela;
    if(/^@(skin|mano|oje2?|parp2?|labiop?)$/.test(c))m=c=='@mano'&&L.glove?M.cuero:M.piel;else if(/^@(hairc|ceja|sombra|barba|rapa)$/.test(c))m=M.pelo;else if(c=='@ojo')m=M.ojo;else if(c=='@iris')m=M.iris;
    else if(/^@(chain|metal|grill|hebi)$/.test(c)||['#c9ccd6','#8d9098','#c9ad5a','#b59a4c','#e0b43a'].includes(c))m=M.metal;else if(c=='@hood'&&L.top=='cuero'||c=='@bag'||c=='@cinto'||c=='@shoe'&&['borce','botas'].includes(L.feet)||L.uni&&/^#231d1f$/.test(c))m=M.cuero;
    else if(c=='@pants'&&!L.uni&&['ancho','roto','chupin',undefined].includes(L.legs))m=M.jean;else if(c=='@suela'||c=='@shoe')m=M.goma;else if(c=='#1d1517'||c=='#2c1216'||c=='#120f10')m=M.tinta;return m+16*p},
  // manchas de cada persona, por material. La cara usa las mismas que el cuerpo
  uc:new WeakMap(),cara(m){let u=this.uc.get(m);if(!u)this.uc.set(m,u={value:[0,0,0,0].map(()=>new THREE.Vector4(0,-9,0,0))});return u},
  uh:new WeakMap(),her(m){let u=this.uh.get(m);if(!u)this.uh.set(m,u={value:[0,0,0].map(()=>new THREE.Vector4(0,-9,0,0)),n:0});return u},
  // centro y radio de cada iris, para dibujarle la pupila y el brillo donde van
  iris(d,P,U,v){for(const sg of[-1,1]){let x=0,y=0,n=0,r=0;for(let i=v;i<v+d.nv;i++)if(P[i*3]*sg>0){x+=P[i*3];y+=P[i*3+1];n++}if(!n)continue;x/=n;y/=n;for(let i=v;i<v+d.nv;i++)if(P[i*3]*sg>0)r=Math.max(r,Math.hypot(P[i*3]-x,P[i*3+1]-y));for(let i=v;i<v+d.nv;i++)if(P[i*3]*sg>0){U[i*4]=x;U[i*4+1]=y;U[i*4+2]=r;U[i*4+3]=0}}},
  // ruido en dos canales: el segundo es el primero corrido (37,17), y así una lectura da ruido de tres dimensiones
  ruido(){if(this.t)return this.t;const n=256,A=new Uint8Array(n*n),D=new Uint8Array(n*n*4);let s=4177;for(let i=0;i<n*n;i++){s=s*16807%2147483647;A[i]=(s>>8)&255}for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,j=(y+17&255)*n+(x+37&255);D[i*4]=A[i];D[i*4+1]=A[j];D[i*4+3]=255}
    const t=new THREE.DataTexture(D,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return this.t=t},
  pars:`uniform float uMd;uniform vec4 uH[3];uniform vec4 uFz[4];float mI=0.,mP=0.,mF=1.;vec3 mN=vec3(0.);
// pliegues: ruido estirado a lo ancho, más fuerte donde la ropa se junta (codo, puño, rodilla, ruedo, cintura)
float plg(vec3 p,float w){return n3(vec3(p.x*5.+p.y*4.,p.y*15.,p.z*5.+p.y*3.))*.65+n3(vec3(p.x*9.-p.y*7.,p.y*27.,p.z*9.))*.35;}`,
  nor:`mI=mod(vMq+.25,16.);mI=floor(mI);mP=floor((vMq+.25)/16.);mF=clamp(1.-length(fwidth(vSp))*38.,0.,1.);
if(uMd<.5||vMq<.5){vec3 q=vSp*vec3(13.,9.,13.);normal=normalize(normal+(vec3(n3(q),n3(q+31.),n3(q+57.))-.5)*.26);}
else if(mF>.01){vec3 q=vSp,g=vec3(0.);
 if(mI<1.5){vec3 u=q*150.;g=(vec3(n3(u),n3(u+31.),n3(u+57.))-.5)*.2;u=q*34.;g+=(vec3(n3(u),n3(u+31.),n3(u+57.))-.5)*.16;}
 else if(mI<4.5){float y=q.y,k=mP<.5?.35+.65*(1.-smoothstep(.06,.24,y))+.35*smoothstep(.36,.52,y):mP<1.5?.3+.8*exp(-pow((y+.35)*9.,2.))+.8*smoothstep(-.5,-.62,y):mP<2.5?.3+.8*exp(-pow((y+.62)*6.,2.))+.9*smoothstep(-.92,-1.1,y)+.5*smoothstep(-.2,.0,y):.4;
  float e=.018,a=plg(q,1.),b=plg(q+vec3(0.,e,0.),1.),c=plg(q+vec3(e,0.,0.),1.);g=vec3((a-c),(a-b),0.)*(mI>3.5?1.1:1.7)*k;q*=vec3(13.,9.,13.);g+=(vec3(n3(q),n3(q+31.),n3(q+57.))-.5)*.26;q=vSp;
  if(mI>3.5){vec3 u=q*46.;g+=(vec3(n3(u),n3(u+31.),n3(u+57.))-.5)*.1;}}
 else if(mI<5.5){float an=atan(q.x,q.z+.02);g=vec3(cos(an),0.,-sin(an))*(n3(vec3(an*17.,q.y*3.+q.x*6.,1.))-.5)*1.1;}
 mN=g;normal=normalize(normal+normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]))*0.+(vec4(g,0.)).xyz*mF);}
`,
  luz:`vec3 dc=diffuseColor.rgb,vd=normalize(vViewPosition),O=outgoingLight;float nv=clamp(dot(vd,normal),0.,1.),fr=pow(1.-nv,3.),bo=pow(1.-nv,2.)*(.35+.65*smoothstep(-.3,.6,normal.y));vec3 ld=vec3(0.,1.,0.),lc=vec3(0.);
#if NUM_DIR_LIGHTS > 0
 ld=directionalLights[0].direction;lc=directionalLights[0].color;
#endif
 float nl=dot(normal,ld),li=min(1.,dot(lc,vec3(.33))),so=smoothstep(.2,.6,dot(reflectedLight.directDiffuse,vec3(1.))/(dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(1.))+1e-4));vec3 h=normalize(ld+vd);float nh=max(dot(normal,h),0.);
 // luz del cielo sobre lo que mira para arriba y rebote del piso
 O*=.9+.12*normal.y;
 if(mI<1.5){ // piel: manchas finas, más roja en nariz, orejas y nudillos, grasa en la frente
  float a=n3(vSp*9.),b=n3(vSp*42.),c=n3(vSp*120.);float ro=mP>3.5?mix(.2,.55,smoothstep(.86,.97,vSp.y)):mP>2.5?.7:.2;O*=.93+.1*a+.07*(b-.5)*mF+.1*(c-.5)*mF;O*=mix(vec3(1.),vec3(1.07,.93,.9),ro*smoothstep(.35,.75,a));
  O+=dc*vec3(.42,.09,.04)*smoothstep(-.45,0.,nl)*(1.-smoothstep(0.,.42,nl))*li;O+=dc*vec3(.9,.25,.12)*pow(clamp(dot(-ld,vd),0.,1.),2.)*fr*li;
  float g=.75+.5*b;O+=min(lc,vec3(1.))*so*(smoothstep(.5,.62,pow(nh,22.))*.035+pow(nh,70.)*.06*g);O+=uLr*smoothstep(.45,.6,bo)*.14;}
 else if(mI<3.5){ // tela y jean: trama de cerca, pelusa en el borde, casi sin brillo
  vec2 tq=vec2(abs(vNp.x)>.72?vSp.z:vSp.x,vSp.y)*(mI>2.5?190.:150.);float tf=clamp(1.-length(fwidth(tq))*.75,0.,1.),lu=dot(dc,vec3(.33));
  float tr=mI>2.5?abs(fract((tq.x+tq.y)*.42)-.5)*2.-.5+.5*(n3(vec3(tq*.09,1.))-.5):abs(fract(tq.x*.5+.25*mod(floor(tq.y*.5),2.))-.5)+abs(fract(tq.y*.5)-.5)-.5;O*=1.-.26*tf*tr;
  float a=n3(vSp*6.),b=n3(vSp*27.);O*=(.93+.12*a+.05*(b-.5))*(1.-.16*smoothstep(.45,.95,lu));
  O*=1.-(mI>2.5?.17:.07)*smoothstep(.5,.56,n3(vSp*vec3(8.,5.,8.)+n3(vSp*31.)*.5)); // parches de pincel
  if(mI>2.5){float de=smoothstep(.25,.8,n3(vSp*vec3(7.,4.,7.)+3.))*.16+.12*exp(-pow((vSp.y+.6)*5.,2.));O=mix(O,O*1.45+li*.012,de);}
  O+=uLr*smoothstep(.45,.6,bo)*.16*(.5+lu);O+=(1.-smoothstep(0.,.13,lu))*(vec3(.06,.07,.1)*smoothstep(.12,.6,fr+.2*bo)+.008);}
 else if(mI<4.5){float b=n3(vSp*38.),a=n3(vSp*8.);O*=.86+.16*a-.08*b;O+=min(lc,vec3(1.))*so*(pow(nh,7.)*.015+pow(nh,26.)*.045);O+=mix(uLr,vec3(.5,.58,.7)*li,.5)*fr*.24;}
 else if(mI<5.5){float an=atan(vSp.x,vSp.z+.02),st=n3(vec3(an*26.,vSp.y*2.2+vSp.x*7.,4.)),t=dot(normal,normalize(h+(st-.5)*.7));O*=.72+.5*st;O+=(dc*.9+.03)*lc*so*pow(max(t,0.),22.)*.5;O+=uLr*bo*.32;}
 else if(mI<7.5){ // ojo mojado: sombra del párpado arriba y un punto de luz que siempre está
  if(mI>6.5&&vPt.z>0.){vec2 q=(vSp.xy-vPt.xy)/vPt.z;float r=length(q),an=atan(q.y,q.x);vec3 ic=dc*(1.35+.9*n3(vec3(an*5.,r*2.,7.)))+.02;ic=mix(ic*1.35,ic*.45,smoothstep(.5,.98,r));dc=mix(vec3(.008),ic,smoothstep(.4,.5,r));O=dc;}
  O=mix(O,dc*(reflectedLight.indirectDiffuse/(dc+.05)+.35*li+.12),.55);O*=.72+.34*smoothstep(.75,-.2,normal.y);if(mI<6.5)O*=mix(vec3(1.06,.9,.86),vec3(1.),smoothstep(.35,.8,nv));
  if(mI>6.5&&vPt.z>0.){vec2 q=(vSp.xy-vPt.xy)/vPt.z;O+=(.45+.5*li)*(smoothstep(.3,.2,length(q-vec2(-.32,.3)))+.35*smoothstep(.16,.08,length(q-vec2(.34,-.3))));}O+=min(lc,vec3(1.))*pow(nh,160.)*.7;}
 else if(mI<8.5){vec3 r=reflect(-vd,normal);float e=smoothstep(-.25,.75,r.y+.25*n3(vSp*60.))*.8+.6*smoothstep(.55,.7,r.y);O=dc*(.18+e*(.35+.9*li))+lc*so*pow(nh,70.)*.9+uLr*bo*.4;}
 else if(mI<9.5){float b=n3(vSp*30.);O*=.92+.12*b;O+=min(lc,vec3(1.))*so*(pow(nh,12.)*.04+pow(nh,48.)*.12);O+=uLr*bo*.3;
  // suela con mugre y borde gastado
  O*=1.-.25*smoothstep(.62,.85,n3(vSp*vec3(16.,30.,16.)+9.));}
 else O=mix(O,O*1.2+vec3(.03,.022,.02),.7);
 // manchas de los tiros: entran en la tela o la piel y se secan en el borde
 for(int i=0;i<3;i++){float w=uH[i].w;if(w<.01)continue;float pa=floor(w/10.+.001),r=w-pa*10.;if(abs((mP>2.5&&mP<3.5?1.:mP)-pa)>.5)continue;float d=length((vSp-uH[i].xyz)*vec3(1.,.8,1.))+.045*(n3(vSp*26.)-.5)+.03*(n3(vSp*70.)-.5),k=smoothstep(r,r*.55,d);if(k>.01){O=mix(O,vec3(.16,.012,.014)*(.35+.9*li)*(1.-.5*smoothstep(r*.4,r*.12,d)),k*.92);O+=min(lc,vec3(1.))*so*pow(nh,40.)*.25*k;}}
 // moretones: violeta en el medio, rojo alrededor
 if(mP>3.5&&mI<1.5)for(int i=0;i<4;i++){float w=abs(uFz[i].w);if(w<.001)continue;float d=length(vSp-uFz[i].xyz)+.02*(n3(vSp*40.)-.5),k=smoothstep(.1,.02,d)*min(1.,w*34.);O=mix(O,mix(vec3(.3,.07,.08),vec3(.12,.05,.13),smoothstep(.07,.02,d))*(.4+.9*li),k*.72);}
 // color más lleno y sombra con cuerpo
 {float L=dot(O,vec3(.3,.59,.11));O=max(vec3(0.),mix(vec3(L),O,mI<1.5?1.04:1.12));O*=.9+.16*smoothstep(.02,.4,L);}
 outgoingLight=O;`};
