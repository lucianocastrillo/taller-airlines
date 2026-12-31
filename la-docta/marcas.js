// Avisos de ataque dibujados con tinta en el piso: contorno de pincel, rayado que se va llenando y un borde que avanza hasta el momento del golpe.
// Reemplazan los círculos y las líneas rojas. El golpe de cerca es un gajo delante del que pega, no una rueda: si te corrés al costado, zafás.
// Todo sale de un grupo fijo que se reusa y comparte un solo programa.
const Marca={L:[],N:30,n:0,
  // color según lo que hace
  C:{golpe:'#ffe2b0',fuerte:'#ff9a2e',zona:'#ffb45a',hielo:'#8fe4ff',gas:'#b8e04a',agarre:'#c79bff',mio:'#ffffff'},
  mat(){const u=()=>({uK:{value:0},uM:{value:0},uR:{value:1},uW:{value:1},uA:{value:.8},uS:{value:0},uO:{value:1},uT:{value:0},uF:{value:0},uC:{value:new THREE.Color()}});if(!this.m0)this.m0=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:u(),vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float uK,uM,uR,uW,uA,uS,uO,uT,uF;uniform vec3 uC;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){vec2 p=vec2(v.x*uW,v.y*uR);float w=(n(p*1.7+uS)-.5)*.16+(n(p*6.+uS*3.)-.5)*.06,e,f,hz;
 if(uM<1.5){float r=length(p),a=abs(atan(v.x,v.y));e=uR-r+w;if(uM>.5){float s=sin(min(uA-a,1.5708))*r+w*.6;e=min(e,a>uA?-1.:s);}f=r/uR;hz=p.x*.7071+p.y*.7071;}
 else{e=min(uW-abs(p.x),min(p.y,uR-p.y))+w*.7;f=p.y/uR;hz=abs(p.x)*.9-p.y+uT*3.2;}
 if(e<0.)discard;
 float ink=1.-smoothstep(.05,.085,e),ln=smoothstep(.06,.09,e)*(1.-smoothstep(.15,.2,e)),dry=smoothstep(.2,.55,n(p*vec2(9.,9.)+uS)+.35);
 float k=mix(uK,1.,uF),in1=1.-smoothstep(k-.01,k+.01,f+w*.25/uR),rim=(1.-smoothstep(0.,.075,abs(f-k)*uR))*(1.-uF)*step(.02,k);
 float th=mix(.2,.46,k),ha=smoothstep(th+.07,th,abs(fract(hz*(uM>1.5?.75:1.9)+w)-.5)*2.*.5)*in1;
 float fl=uF>.5?0.:smoothstep(.8,1.,uK)*(.55+.45*sin(uT*46.));
 vec3 c=mix(uC,vec3(1.,.97,.9),max(rim*.7,fl*.55));float al=max(max(ink*.82*dry,ln*.96),max(rim*.9,in1*(.13+.12*k)+ha*mix(.3,.42,k)+fl*.2));
 c=mix(c,vec3(.018,.012,.02),ink*dry*(1.-ln));
 gl_FragColor=vec4(c,al*uO);
 #include <colorspace_fragment>
}`});const m=this.m0.clone();m.uniforms=u();return m},
  // tipo: 0 redondo, 1 gajo, 2 carril. s: a quién sigue. mio: zona amiga que dura, sin cuenta regresiva
  pon(M,x,z,r,c,t,o={}){let q=this.L.find(q=>!q.on);if(!q){if(this.L.length<this.N){const g=this.g||(this.g=new THREE.PlaneGeometry(2.1,2.1)),m=new THREE.Mesh(g,this.mat());m.rotation.order='YXZ';m.frustumCulled=false;m.renderOrder=4;scene.add(m);this.L.push(q={m})}else{q=this.L.reduce((a,b)=>a.t<b.t?a:b)}}
    const u=q.m.material.uniforms;Object.assign(q,{on:1,t,T:t,M,x,z,r,s:o.s||null,f:o.f||0,mio:o.mio?1:0,w:o.w||r,inv:0});u.uM.value=M;u.uR.value=r;u.uW.value=M==2?q.w:r;u.uA.value=o.a||.82;u.uS.value=(this.n=(this.n+1)%97)*1.37;u.uF.value=q.mio;u.uC.value.set(c);u.uO.value=0;u.uK.value=0;q.m.visible=true;this.va(q);return q},
  va(q){const s=q.s;if(s){q.x=s.x;q.z=s.z;q.f=s.f}q.m.position.set(q.x,.235+(this.L.indexOf(q)%9)*.004,q.z);q.m.rotation.set(-Math.PI/2,q.f+Math.PI,0);q.m.scale.set(q.M==2?q.w:q.r,q.r,1)},
  tick(dt){for(const q of this.L){if(!q.on)continue;q.t-=dt;const s=q.s;if(s&&(s.st=='dead'||s.stun>0||s.kd>0||s.gone))q.t=Math.min(q.t,0);if(q.t<=0||mode!='play'){q.on=0;q.m.visible=false;continue}const u=q.m.material.uniforms,k=1-q.t/q.T;u.uK.value=Math.min(1,k*1.04);u.uT.value=time;u.uO.value=Math.min(1,k*9)*(q.mio?Math.min(1,q.t*2.5)*.62:1);if(s)this.va(q)}},
  tipo(c){return c=='#b8e04a'?'gas':c=='#ff8a1a'?'fuerte':0}};
{const ROJO=new Set(['#ff3a2a','#ff8a1a','#ff4a3a','#b8e04a']),r0=ring,l0=lane;
  ring=function(x,z,r,c,t=.45,fill){
    if(!fill)return r0(x,z,r,c=='#ff4a3a'?'#ffc98a':c,t);
    if(!ROJO.has(c))return Marca.pon(0,x,z,r,c=='#9ad03a'?Marca.C.gas:c,t,{mio:1});
    if(c!='#b8e04a'){const m=mobs.find(m=>m.a&&m.x===x&&m.z===z);if(m&&!m.M?.huge)return Marca.pon(1,x,z,r+.35,c=='#ff8a1a'?Marca.C.fuerte:Marca.C.golpe,t,{s:m,a:.8})}
    return Marca.pon(0,x,z,r,Marca.C[Marca.tipo(c)||(r<1.4?'golpe':'zona')],t)};
  // el carril va desde quien embiste hacia adelante
  lane=function(x,z,dx,dz,l,w,c,t){if(!ROJO.has(c))return l0(x,z,dx,dz,l,w,c,t);return Marca.pon(2,x,z,l,Marca.C.fuerte,t,{f:Math.atan2(dx,dz),w})};
  const s0=stepFx;stepFx=function(dt){s0(dt);Marca.tick(dt)}}
