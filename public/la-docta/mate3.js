// Materiales de verdad: cada pared, vereda y calle se dibuja de nuevo con junta fina, relieve propio y mugre, y las ventanas tienen un ambiente adentro.
// Va después de urbeTinta (que entintaba las texturas) y de luz.js. No cambia medidas, choques ni lugares: sólo dibujos y sombreado.
// De cada frente salen tres dibujos: color, altura (de ahí sale el relieve) y vidrio (dónde hay ventana). Las piezas chicas de ladrillo se calculan
// por píxel en metros reales, así se ven nítidas de cerca y se funden de lejos.
const M3={N:512,K:['centro','brick','casa','deco','colonial','modern','piedra','shop','roof','awn'],
  // ventanas por textura (10 m de ancho, 4 pisos): sirve para que cada una tenga su cuarto
  CO:{centro:4,brick:2,casa:3,deco:5,colonial:3,modern:4,shop:1},
  rnd(s){let a=s;return()=>(a=a*16807%2147483647)/2147483647},
  // lienzo triple en unidades de 256
  hoja(k,base,f){const N=this.N,r=this.rnd(k.length*977+k.charCodeAt(0)*131+7),mk=c=>{const q=document.createElement('canvas');q.width=q.height=N;const g=q.getContext('2d',{willReadFrequently:true});g.fillStyle=c;g.fillRect(0,0,N,N);g.scale(N/256,N/256);return q},C=mk(base),H=mk('#808080'),V=mk('#000'),c=C.getContext('2d'),h=H.getContext('2d'),v=V.getContext('2d');
    const o={c,h,v,r,R(x,y,w,e,col,al){if(col){c.fillStyle=col;c.fillRect(x,y,w,e)}if(al!=null){h.fillStyle=`rgb(${al},${al},${al})`;h.fillRect(x,y,w,e)}},
      // sombra o luz suave hacia abajo
      G(x,y,w,e,a,b){const g=c.createLinearGradient(0,y,0,y+e);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,w,e)},
      // ventana: hueco con sombra arriba, marco de aluminio o madera, hojas y alféizar con chorreadura
      W(x,y,w,e,m='#3a3c42',n=2,al=1){o.R(x-1.2,y-1.2,w+2.4,e+2.4,'rgba(0,0,0,.28)',70);o.R(x,y,w,e,m,96);const t=1.1,p=(w-t)/n;for(let i=0;i<n;i++){const a=x+t+i*p,b=p-t;o.R(a,y+t,b,e-t*2,'#1a2230',60);v.fillStyle='#fff';v.fillRect(a,y+t,b,e-t*2)}
        o.G(x,y,w,5,'rgba(0,0,0,.55)','rgba(0,0,0,0)');if(al){o.R(x-2.5,y+e+.6,w+5,2.2,'rgba(255,250,240,.35)',190);o.G(x-2.5,y+e+2.8,w+5,3,'rgba(0,0,0,.35)','rgba(0,0,0,0)');for(const q of[x-1.5,x+w-.5])if(r()<.7)o.G(q,y+e+3,1.6+r()*1.4,10+r()*9,'rgba(50,38,30,.28)','rgba(50,38,30,0)')}},
      // cornisa o losa
      L(y,e,col='rgba(255,250,240,.3)',al=185){o.R(0,y,256,e,col,al);o.G(0,y+e,256,4,'rgba(0,0,0,.34)','rgba(0,0,0,0)')}};
    f(o);
    // grano fino y manchas grandes, parejo en todo el dibujo
    const D=c.getImageData(0,0,N,N),d=D.data;for(let i=0;i<d.length;i+=4){const q=(r()-.5)*11;d[i]+=q;d[i+1]+=q;d[i+2]+=q}c.putImageData(D,0,0);return[C,H,V]},
  // relieve: de la altura a la normal; en el alfa va el vidrio
  nor(H,V,k=1){const n=H.width,m=H.height,a=H.getContext('2d').getImageData(0,0,n,m).data,b=V?V.getContext('2d').getImageData(0,0,n,m).data:null,D=new Uint8Array(n*m*4),q=(x,y)=>a[(((y+m)%m)*n+(x+n)%n)*4];
    for(let y=0;y<m;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;D[i]=clamp(128+(q(x-1,y)-q(x+1,y))*k,0,255);D[i+1]=clamp(128+(q(x,y+1)-q(x,y-1))*k,0,255);D[i+2]=b?q(x,y):235;D[i+3]=b?b[i]:255}return D},
  F:{
    centro(o){for(let r=0;r<4;r++){const y=r*64;o.L(y+57,5);for(let k=1;k<7;k++)o.R(0,y+k*8.2,256,.5,'rgba(0,0,0,.13)',104);for(let c=0;c<4;c++){const x=c*64+16;o.R(x-4,y+7,40,3,'rgba(255,250,240,.22)',170);o.W(x,y+12,32,34,'#d8d4cc')}}},
    brick(o){for(let r=0;r<4;r++){const y=r*64;o.R(0,y+57,256,7,'#b4aca0',160);o.G(0,y+57,256,1.5,'rgba(255,255,255,.3)','rgba(255,255,255,0)');o.G(0,y,256,4,'rgba(0,0,0,.35)','rgba(0,0,0,0)');for(let c=0;c<2;c++){const x=c*128+14;o.W(x,y+9,62,46,'#c9c6c0',3,0);o.W(x+80,y+14,20,24,'#c9c6c0',1);
      // baranda de hierro
      o.R(x-5,y+33,72,1.4,'#1b1c20',200);o.R(x-5,y+55,72,1.6,'#1b1c20',200);for(let k=0;k<25;k++)o.R(x-5+k*2.97,y+34,.8,22,'#1b1c20',190);o.v.fillStyle='rgba(0,0,0,.25)';o.v.fillRect(x,y+33,62,23)}}},
    casa(o){for(let r=0;r<4;r++){const y=r*64;o.L(y,3.4,'rgba(255,250,240,.32)');for(let c=0;c<3;c++){const x=c*85+24;o.W(x,y+16,34,40,'#5a4232');for(const s of[x-13,x+35]){o.R(s,y+15,12,42,'#5d4433',150);for(let k=0;k<14;k++)o.R(s+1.4,y+17+k*2.8,9.2,1.2,'rgba(0,0,0,.32)',118)}}}},
    deco(o){for(let c=0;c<5;c++){o.R(c*51+1,0,9,256,'rgba(255,250,240,.2)',175);o.R(c*51+10,0,1.6,256,'rgba(0,0,0,.25)',110);o.R(c*51+4.5,0,.7,256,'rgba(0,0,0,.18)',130)}for(let r=0;r<4;r++)for(let c=0;c<5;c++){const x=c*51+15,y=r*64;o.W(x,y+7,28,46,'#2f3236');for(let k=0;k<3;k++)o.R(x-1,y+56+k*2.4,30,1,'rgba(0,0,0,.24)',105)}},
    colonial(o){for(let r=0;r<4;r++){const y=r*64;o.L(y+59,4);for(let c=0;c<3;c++){const x=c*85+26;o.R(x-3,y+6,36,3,'rgba(255,250,240,.35)',178);o.W(x,y+10,30,44,'#4a3626');for(const s of[x-13,x+31]){o.R(s,y+9,12,46,'#2c5a48',155);for(let k=0;k<16;k++)o.R(s+1.4,y+11+k*2.7,9.2,1.1,'rgba(0,0,0,.34)',120)}
      for(let k=0;k<7;k++)o.R(x+2+k*4.3,y+9,.7,46,'#17181b',210);for(const q of[y+20,y+40])o.R(x,q,30,.9,'#17181b',205)}}},
    modern(o){for(let r=0;r<4;r++){const y=r*64;o.R(0,y+43,256,21,'#7b828b',140);o.G(0,y+43,256,2,'rgba(255,255,255,.35)','rgba(255,255,255,0)');for(let c=0;c<8;c++){o.R(c*32-.5,y+43,1,21,'rgba(0,0,0,.4)',90);o.W(c*32+1.4,y+3,29.2,39,'#50565e',1,0)}}},
    piedra(o){for(let r=0;r<16;r++)for(let c=-1;c<9;c++){const x=c*32+(r%2)*16,q=o.r()*.22;o.R(x,r*16,32,16,o.r()<.5?`rgba(70,50,34,${q})`:`rgba(255,246,226,${q})`,138+o.r()*24);o.c.fillStyle='rgba(60,46,34,.42)';o.c.fillRect(x,r*16,32,.7);o.c.fillRect(x,r*16,.7,16);o.h.fillStyle='#4a4a4a';o.h.fillRect(x,r*16,32,1);o.h.fillRect(x,r*16,1,16)}},
    // membrana de azotea con solapas y remiendos
    roof(o){for(let i=0;i<4;i++){o.R(i*64,0,.8,256,'rgba(0,0,0,.3)',90);o.R(i*64+.8,0,3,256,'rgba(255,255,255,.12)',165)}for(let i=0;i<5;i++)o.R(o.r()*220,o.r()*220,14+o.r()*26,10+o.r()*20,`rgba(${o.r()<.5?'255,255,255':'0,0,0'},.1)`,150)},
    awn(o){for(let i=0;i<8;i++){o.R(i*32,0,32,256,i%2?'#ffffff':'#c4bdb6',128);o.R(i*32,0,.8,256,'rgba(0,0,0,.18)',100)}},
    // planta baja: persianas de chapa, vidriera y puerta. La textura mide 10 m x 3,4 m, así que acá 1 a lo alto son 1,3 cm
    shop(o){const c=o.c;o.R(0,0,256,34,'#3a3638',165);o.G(0,34,256,9,'rgba(0,0,0,.45)','rgba(0,0,0,0)');o.R(0,236,256,20,'#4e494a',150);
      [[7,75,0],[145,75,1]].forEach(([x,w,k])=>{o.R(x-1.5,48,w+3,190,'#2c2a2d',80);const n=26;for(let i=0;i<n;i++){const y=51+i*7.1;o.R(x,y,w,7.1,k?'#8b9096':'#96928c',150);o.G(x,y,w,7.1,'rgba(255,255,255,.2)','rgba(0,0,0,.3)');o.R(x,y+6.2,w,.9,'rgba(0,0,0,.4)',60)}
        // óxido y polvo
        for(let i=0;i<9;i++)o.G(x+o.r()*(w-4),60+o.r()*120,1+o.r()*3,20+o.r()*50,'rgba(120,70,40,.22)','rgba(120,70,40,0)');
        c.save();c.translate(x+w/2,168);c.scale(1,3);c.rotate(-.07);c.font='700 25px "Sedgwick Ave Display",cursive';c.textAlign='center';c.lineWidth=3;c.strokeStyle='rgba(20,16,24,.85)';const t=k?'CBA':'LDC';c.strokeText(t,0,8);c.globalAlpha=.86;c.fillStyle=k?'#2fa898':'#d8703c';c.fillText(t,0,8);c.restore()});
      o.R(89.5,46,48,192,'#26262a',90);o.R(91,51,45,170,'#141a22',50);o.v.fillStyle='#fff';o.v.fillRect(91,51,45,170);
      o.R(226.5,58,25,180,'#2a2420',80);o.R(228,62,22,174,'#4a3428',130);for(const y of[74,150])o.R(231,y,16,66,'rgba(0,0,0,.25)',100);o.R(246,150,1.4,12,'#b89a5a',200)}},
  B:{centro:'#b9b0a4',brick:'#a35a40',casa:'#cdc2b0',deco:'#d4c6aa',colonial:'#dcc79e',modern:'#9aa0a8',piedra:'#c4b192',roof:'#8d8784',awn:'#ffffff',shop:'#757074'},
  // baldosa vainilla de Córdoba: 20 cm, cuatro canaletas, junta finita. La textura cubre 3 m
  vereda(){const n=1024,r=this.rnd(4421),H=cv(n,n,g=>{g.fillStyle='#808080';g.fillRect(0,0,n,n)}),h=H.getContext('2d'),C=cv(n,n,g=>{g.fillStyle='#8f8a86';g.fillRect(0,0,n,n)}),c=C.getContext('2d'),t=n/15;
    for(let i=0;i<15;i++)for(let j=0;j<15;j++){const x=i*t,y=j*t,k=r(),v=(r()-.5)*.16,al=130+r()*26|0;c.fillStyle=v>0?`rgba(255,250,240,${v})`:`rgba(20,14,12,${-v})`;c.fillRect(x,y,t,t);h.fillStyle=`rgb(${al},${al},${al})`;h.fillRect(x,y,t,t);const giro=(i+j)%2;
      if(k>.03)for(let q=1;q<5;q++){const p=q*t/5;h.fillStyle='#585858';c.fillStyle='rgba(30,24,22,.17)';giro?(h.fillRect(x+p-2,y+3,4,t-6),c.fillRect(x+p-1.5,y+3,3,t-6)):(h.fillRect(x+3,y+p-2,t-6,4),c.fillRect(x+3,y+p-1.5,t-6,3))}
      h.fillStyle='#3c3c3c';h.fillRect(x-1.5,y,3,t);h.fillRect(x,y-1.5,t,3);c.fillStyle='rgba(28,22,22,.42)';c.fillRect(x-1,y,2,t);c.fillRect(x,y-1,t,2);
      if(k<.03){c.fillStyle='rgba(40,34,32,.35)';c.fillRect(x+2,y+2,t-4,t-4);h.fillStyle='#606060';h.fillRect(x+2,y+2,t-4,t-4)}
      if(k>.965){c.strokeStyle='rgba(20,14,14,.5)';c.lineWidth=1.6;c.beginPath();c.moveTo(x+r()*t,y);c.lineTo(x+t*.5,y+t*.5);c.lineTo(x+r()*t,y+t);c.stroke()}}
    for(let i=0;i<34;i++){c.fillStyle=`rgba(28,24,26,${.12+r()*.2})`;c.beginPath();c.ellipse(r()*n,r()*n,3+r()*5,2+r()*5,r()*3,0,7);c.fill()}
    this.grano(c,n,r,13);return[C,H]},
  grano(c,n,r,k){const D=c.getImageData(0,0,n,n),d=D.data;for(let i=0;i<d.length;i+=4){const q=(r()-.5)*k*2;d[i]+=q;d[i+1]+=q;d[i+2]+=q}c.putImageData(D,0,0)},
  // asfalto: piedra partida fina, parches, juntas de brea y aceite. 8 m
  calle(){const n=1024,r=this.rnd(977),H=cv(n,n,g=>{g.fillStyle='#808080';g.fillRect(0,0,n,n)}),h=H.getContext('2d'),C=cv(n,n,g=>{g.fillStyle='#4b4a50';g.fillRect(0,0,n,n)}),c=C.getContext('2d');
    for(let i=0;i<5;i++){const x=r()*n*.7,y=r()*n*.7,w=90+r()*220,e=70+r()*160;c.fillStyle=`rgba(${r()<.6?'18,17,22':'120,116,116'},.16)`;c.fillRect(x,y,w,e);c.strokeStyle='rgba(14,13,17,.4)';c.lineWidth=3;c.strokeRect(x,y,w,e);h.strokeStyle='#606060';h.lineWidth=3;h.strokeRect(x,y,w,e)}
    for(let i=0;i<30000;i++){const x=r()*n,y=r()*n,s=1+r()*2.2,v=r();c.fillStyle=v>.6?`rgba(190,184,178,${r()*.2})`:`rgba(12,11,15,${r()*.34})`;c.fillRect(x,y,s,s);const a=v>.6?170:92;h.fillStyle=`rgba(${a},${a},${a},.55)`;h.fillRect(x,y,s+.6,s+.6)}
    for(let i=0;i<7;i++){c.strokeStyle='rgba(12,11,15,.6)';h.strokeStyle='#484848';c.lineWidth=1.5+r()*1.5;h.lineWidth=2.6;c.beginPath();h.beginPath();let x=r()*n,y=r()*n,a=r()*6.3;c.moveTo(x,y);h.moveTo(x,y);for(let k=0;k<16;k++){a+=(r()-.5)*1.1;x+=Math.cos(a)*20;y+=Math.sin(a)*20;c.lineTo(x,y);h.lineTo(x,y)}c.stroke();h.stroke()}
    for(let i=0;i<9;i++){const x=r()*n,y=r()*n,s=16+r()*46,g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(8,8,12,.34)');g.addColorStop(1,'rgba(8,8,12,0)');c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2)}
    return[C,H]},
  pasto(){const n=512,r=this.rnd(311);return cv(n,n,g=>{g.fillStyle='#4b6838';g.fillRect(0,0,n,n);const P=['#56753e','#435f33','#64803f','#3b5630','#6f8547','#7d8250','#4f6d3a'];for(let i=0;i<26000;i++){const x=r()*n,y=r()*n,l=3+r()*6,a=(r()-.5)*1.3;g.strokeStyle=P[r()*P.length|0];g.globalAlpha=.3+r()*.4;g.lineWidth=.8+r()*.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+a*3,y-l);g.stroke()}g.globalAlpha=1})},
  nt(D,n,rep=1){const t=new THREE.DataTexture(D,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.flipY=false;t.needsUpdate=true;return t},
  voltea(C){return cv(C.width,C.height,(g,w,h)=>{g.translate(0,h);g.scale(1,-1);g.drawImage(C,0,0)})},
  hacer(){const M=W.mats;this.L={};for(const k of this.K){if(!M[k]?.map)continue;const[C,H,V]=this.hoja(k,this.B[k],this.F[k]);M[k].map.dispose();M[k].map=tex(C);if(M[k].emissiveMap){M[k].emissiveMap=tex(V)}this.L[k]=[H,V]}
    const an=t=>(t.anisotropy=8,t),[vc,vh]=this.vereda();M.walk.map=an(tex(vc));M.walk.normalMap=this.nt(this.nor(this.voltea(vh),null,.9),1024);M.walk.normalScale=new THREE.Vector2(.9,.9);
    const[rc,rh]=this.calle();M.road.map=an(tex(rc));M.road.normalMap=this.nt(this.nor(this.voltea(rh),null,.55),1024);M.road.normalScale=new THREE.Vector2(.8,.8);
    M.grass.map=an(tex(this.pasto()));for(const k of['vid','liso','cris','madera','ceram'])M[k]=cutout(new THREE.MeshLambertMaterial({vertexColors:true}));
    // charco: agua oscura y quieta que devuelve el cielo
    M.charca=new THREE.MeshPhongMaterial({color:0x14161c,transparent:true,opacity:.5,depthWrite:false,shininess:220,specular:0x8a8a90});M.charca.onBeforeCompile=s=>{s.uniforms.rTop=Luz.u.rTop;s.uniforms.rHor=Luz.u.rHor;s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vCh;varying vec2 vCu;\nvoid main() {vCu=uv;').replace('#include <project_vertex>','#include <project_vertex>\nvCh=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('void main() {','uniform vec3 rTop,rHor;varying vec3 vCh;\nvoid main() {').replace('#include <opaque_fragment>','{vec3 v=normalize(cameraPosition-vCh);float f=.12+.7*pow(1.-clamp(v.y,0.,1.),2.2);outgoingLight+=mix(rHor,rTop,clamp(v.y*1.2,0.,1.))*f*.75;diffuseColor.a=clamp(.42+f*.6,0.,.92);}\n#include <opaque_fragment>')}},
  // relieve de los frentes, en las mismas capas que el color
  capas(){const S=Urbe.S,A=[];for(const k in S)if(S[k][0]===0)A[S[k][3]]=A[S[k][3]]||k;const n=this.N,m=Urbe.U.tA0.value.image.depth,D=new Uint8Array(n*n*4*m),co=new Float32Array(12);for(let i=0;i<m;i++){const k=A[i],o=i*n*n*4;co[i]=this.CO[k]||0;if(this.L[k]){const[H,V]=this.L[k];D.set(this.nor(this.voltea(H),this.voltea(V),1.15),o)}else for(let q=o;q<o+n*n*4;q+=4){D[q]=D[q+1]=D[q+2]=128;D[q+3]=0}}
    const t=new THREE.DataArrayTexture(D,n,n,m);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;this.L=null;return[t,co]},
  de:{value:1},
  GL:`uniform highp sampler2DArray tN0;uniform float uCo[12],uDe;float m3V=0.;vec3 m3I=vec3(0.),m3T=vec3(1.,0.,0.),m3B=vec3(0.,1.,0.),m3N=vec3(0.,0.,1.);
float m3h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
// un cuarto detrás del vidrio: se sigue la mirada hasta la pared, el piso o el techo. tipo 0 departamento, 1 local
vec3 cuarto(vec2 o,vec3 d,vec3 z,float s,float tp,vec3 co){vec3 iv=1./max(abs(d),vec3(1e-3));float tx=(d.x>0.?z.x-o.x:o.x)*iv.x,ty=(d.y>0.?z.y-o.y:o.y)*iv.y,tz=z.z*iv.z,t=min(min(tx,ty),tz);vec3 p=vec3(o,0.)+d*t,c;float a=m3h(vec2(s,3.)),fo=1.-.5*p.z/z.z;
 vec3 w=tp>.5?mix(vec3(.62,.58,.52),co,.4):mix(vec3(.62,.56,.48),vec3(.5+.3*a,.55,.62-.25*a),.45);
 if(t==ty)c=d.y>0.?w*1.15+(tp>.5?.9*step(abs(fract(p.x*.7)-.5),.12)*step(.3,p.z):0.):mix(vec3(.2,.14,.1),vec3(.42,.38,.34),tp)*(.75+.25*step(.5,fract((p.x+floor(p.z*2.)*.5)*1.4)));
 else{vec2 q=t==tz?p.xy:vec2(p.z+7.,p.y);c=w*(t==tz?.92:.72);
  if(tp>.5){float r=floor(q.y/.46),u=fract(q.y/.46)*.46,i=floor(q.x/.19+r*3.7),h=m3h(vec2(i+s*7.,r));if(q.y<z.y-.35&&r>0.){c*=.55;if(u<.045)c=vec3(.42,.32,.22);else if(u<.08+h*.3&&abs(fract(q.x/.19+r*3.7)-.5)<.42)c=(.5+.5*cos(6.28*(vec3(0.,.33,.62)+m3h(vec2(i,r+s)))))*.6+.12;}}
  else{if(t==tz&&abs(p.x-z.x*(.3+.4*a))<.42&&abs(p.y-1.5)<.3)c=mix(vec3(.25,.2,.18),vec3(.7,.5,.35),step(abs(p.x-z.x*(.3+.4*a)),.36))*(.6+.6*m3h(floor(p.xy*9.)));if(q.y<.75&&t==tz)c=mix(c,vec3(.24,.16,.13)+.16*a,step(.18,m3h(vec2(floor(p.x/1.1),s))));}}
 c*=fo*(.62+.5*clamp(p.y/z.y,0.,1.));
 // lo que está cerca del vidrio: maniquíes y exhibidores, o las cortinas
 float n=tp>.5?.55:.12,tn=n*iv.z;if(tn<t){vec3 k=vec3(o,0.)+d*tn;if(tp>.5){float i=floor(k.x/.74),h=m3h(vec2(i,s+1.));vec2 q=vec2(fract(k.x/.74)*.74-.37,k.y);vec3 g=(.5+.5*cos(6.28*(vec3(.02,.35,.64)+h*1.7)))*.55+.14;
   if(h<.42){float b=length((q-vec2(0.,1.62))*vec2(1.15,.9))-.1,to=length(vec2(q.x*(1.+.25*sin(q.y*5.)),max(abs(q.y-1.12)-.24,0.)))-.17,l=max(abs(abs(q.x)-.085)-.062,abs(q.y-.5)-.42);if(b<0.)c=vec3(.66,.6,.54);else if(to<0.)c=g*(.75+.35*smoothstep(-.17,.1,q.x));else if(l<0.)c=g.bgr*.5;}
   else if(h<.8){float H=.35+h*.7;if(q.y<H&&abs(q.x)<.27)c=vec3(.5,.45,.4)*(.7+.3*step(H-.06,q.y));else if(q.y<H+.26&&abs(q.x)<.16)c=g*(.8+.3*step(0.,q.x));}}
  else{float cw=z.x*(.12+.24*m3h(vec2(s,8.)));if(k.x<cw||k.x>z.x-cw)c=mix(vec3(.72,.68,.6),vec3(.4+.4*a,.42,.4),.4)*(.68+.32*sin(k.x*46.)*.6);}}
 return c;}
`,
  shader(m){const f=m.onBeforeCompile,k=m.customProgramCacheKey(),T=this.capas();m.onBeforeCompile=s=>{f(s);s.uniforms.tN0={value:T[0]};s.uniforms.uCo={value:T[1]};s.uniforms.uDe=this.de;const r=(a,b)=>{if(!s.fragmentShader.includes(a)){console.warn('mate3',a.slice(0,50));return}s.fragmentShader=s.fragmentShader.replace(a,()=>b)};
      r('#include <common>','#include <common>\n'+this.GL);r('if(vU.w>3.5)','if(mod(vU.w,8.)>3.5)');
      // el relieve sacado del color ya no hace falta: ahora cada frente trae el suyo
      if(s.fragmentShader.includes('*.07*fd);'))r('*.07*fd);','*.0*fd);');
      // los carteles, los autos y lo chico van lisos; las paredes, con menos arruga que antes
      if(s.fragmentShader.includes('?.3:.85;'))r('?.3:.85;','?.3:(vU.w>15.5||vU.x>.5?0.:.42);');
      r('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
{float kd=mod(vU.w,4.);vec3 a1=dFdx(vUw),a2=dFdy(vUw);vec2 s1=dFdx(vQ),s2=dFdy(vQ);m3N=normalize(cross(a1,a2));if(dot(m3N,cameraPosition-vUw)<0.)m3N=-m3N;float dt=s1.x*s2.y-s2.x*s1.y;
 if(uDe>.5&&vU.x<.5&&kd<.5&&abs(dt)>1e-12){m3T=normalize((a1*s2.y-a2*s1.y)*sign(dt));m3B=normalize((a2*s1.x-a1*s2.x)*sign(dt));vec4 n=textureGrad(tN0,vec3(vQ,vU.y),s1,s2);m3V=mod(floor(vU.w/8.),2.)>.5?1.:vU.w>15.5?0.:n.a;float fd=clamp(1.-length(fwidth(vUw))*4.,0.,1.);vec2 g=(n.rg*2.-1.)*1.25;
  if(vU.y==${'BRK'}&&abs(m3N.y)<.5){vec2 q=vec2(abs(m3N.x)>.5?vUw.z:vUw.x,vUw.y),e=q/vec2(.25,.078);float an=step(uTc.g*1.25,uTc.r)*(1.-m3V),fb=an*clamp(1.4-length(fwidth(e))*1.6,0.,1.),l=floor(e.y);e.x+=mod(l,2.)*.5;vec2 b=fract(e),w=vec2(.045,.13);float j=smoothstep(0.,w.x,min(b.x,1.-b.x))*smoothstep(0.,w.y,min(b.y,1.-b.y)),h=m3h(vec2(floor(e.x),l));
   diffuseColor.rgb*=mix(1.,.72+.5*h,fb*.75);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.31,.28)*dot(vColor.rgb,vec3(.4)),(1.-j)*fb*.72);g+=vec2(smoothstep(w.x,0.,1.-b.x)-smoothstep(w.x,0.,b.x),smoothstep(w.y,0.,1.-b.y)-smoothstep(w.y,0.,b.y))*.5*fb;}
  normal=normalize(normal+(viewMatrix*vec4(m3T*g.x+m3B*g.y,0.)).xyz*fd*(1.-m3V)*(dot(normal,(viewMatrix*vec4(m3N,0.)).xyz)>0.?1.:-1.));
  // pisos de adentro: tablas de madera con veta, o cerámica con junta
  if(vU.w>63.5&&m3N.y>.6){vec2 q=vUw.xz;if(vU.w<127.5){float f=floor(q.y/.19),o=m3h(vec2(f,2.))*2.1,l=floor((q.x+o)/2.1),h=m3h(vec2(l,f));vec2 b=vec2(fract((q.x+o)/2.1)*2.1,fract(q.y/.19)*.19);float fw=fwidth(q.x)+fwidth(q.y),j=smoothstep(0.,.006+fw,min(b.y,.19-b.y))*smoothstep(0.,.006+fw,min(b.x,2.1-b.x)),v=texture2D(tNo,vec2(q.x*.12+h*7.,q.y*1.9+h*3.)).b,w=texture2D(tNo,vec2(q.x*.5+h*5.,q.y*7.+h)).b;
    diffuseColor.rgb*=(.72+.42*h)*(.8+.4*v)*(.9+.2*w);diffuseColor.rgb=mix(diffuseColor.rgb*.25,diffuseColor.rgb,mix(1.,j,clamp(1.6-fw*40.,0.,1.)));lzR=.34+.3*v;normal=normalize(normal+(viewMatrix*vec4((v-.5)*.05,0.,(w-.5)*.12,0.)).xyz);}
   else{vec2 e=q/.5,b=abs(fract(e)-.5);float h=m3h(floor(e)),fw=fwidth(e.x)+fwidth(e.y),j=1.-smoothstep(.49-fw*.4,.494+fw*.2,max(b.x,b.y))*clamp(1.3-fw*6.,0.,1.),v=texture2D(tNo,q*.21+h).b;diffuseColor.rgb*=(.88+.16*h)*(.9+.2*v);diffuseColor.rgb=mix(diffuseColor.rgb*.55,diffuseColor.rgb,j);lzR=mix(.9,.2+.15*v,j);normal=normalize(normal+(viewMatrix*vec4(h-.5,0.,fract(h*7.)-.5,0.)).xyz*.025);}}
  // muebles y maderas: veta a lo largo y vetas finas
  if(abs(vU.w-32.)<.5){vec2 q=abs(m3N.y)>.6?vUw.xz:abs(m3N.x)>.5?vUw.zy:vUw.xy;float v=texture2D(tNo,q*vec2(.16,1.7)).b,w=texture2D(tNo,q*vec2(.6,9.)).b;diffuseColor.rgb*=(.72+.56*v)*(.86+.28*w);lzR=.45;}
  // hueco: lo hundido recibe menos luz
  diffuseColor.rgb*=mix(1.,.55+.9*n.b,.5*(1.-m3V));}}`);
      // copas: el borde se deshace en hojas y la luz las envuelve
      r('if(abs(mod(vU.w,4.)-3.)<.5)normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));',`if(abs(mod(vU.w,4.)-3.)<.5){if(uCut.w>0.&&vViewPosition.z<uCut.w+2.4&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(.45,.75,distance(gl_FragCoord.xy,uCut.xy)/uCut.z)*1.01)discard;if(uDe<.5)normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));else{vec3 q=vUw*5.5;float a=uh(floor(q.xy+q.z*.37)),b=uh(floor(q.zy*1.07+q.x*.41+9.)),nv=abs(dot(normal,normalize(vViewPosition)));if(nv<.52&&max(a,b*.8)>nv*1.5+.22)discard;normal=normalize(normal+(vec3(a,b,fract(a+b*3.))-.5)*1.1);diffuseColor.rgb*=.72+.5*a;}}`);
      r('totalEmissiveRadiance=uTc.rgb*uTc.a*vU.z*.01*uLamp;',`totalEmissiveRadiance=uDe>.5&&vU.x<.5?vec3(0.):uTc.rgb*uTc.a*vU.z*.01*uLamp;
if(uDe>.5&&m3V>.02&&abs(m3N.y)<.5){bool vd=mod(floor(vU.w/8.),2.)>.5,sh=vU.y==${'SHP'};vec3 w=normalize(vUw-cameraPosition),d=vec3(dot(w,m3T),dot(w,m3B),max(.05,-dot(w,m3N))),z;vec2 o;float s=floor(dot(floor(vUw.xz/32.),vec2(7.,13.)))+floor(dot(m3N.xz,vec2(3.,5.))+.5),li;
 if(vd){o=vQ;z=vec3(2.7,2.05,2.1);s+=floor(dot(floor(vUw.xz-m3T.xz*vQ.x+.213),vec2(3.,7.))+.5);}else if(sh){vec2 c=floor(vQ);o=(vQ-c-vec2(.3555,.1367))*vec2(10.,3.4);z=vec3(1.76,2.26,2.2);s+=c.x*3.;}
 else{float n=max(1.,uCo[int(vU.y+.5)]);vec2 g=vec2(n,4.),c=floor(vQ*g);o=(vQ*g-c)*vec2(10./n,3.);z=vec3(10./n,3.,3.2);s+=c.x*5.+c.y*17.;}
 float tp=vd||sh?1.:0.,x=length(fwidth(vUw)),hs=m3h(vec2(s,1.7));li=tp>.5?.3+.95*uLamp:step(.58,hs)*uLamp*1.1+.1;vec3 c=x<.12?cuarto(o,normalize(d),z,s,tp,vColor.rgb):vec3(.34,.3,.26);c*=tp>.5?vec3(1.06,.97,.84):mix(vec3(1.12,.86,.58),vec3(.78,.93,1.1),step(.8,m3h(vec2(s,4.))));
 float fr=pow(1.-clamp(-dot(w,m3N),0.,1.),3.);vec3 r=reflect(w,m3N);float sk=smoothstep(.12,.2,r.y+.09*m3h(floor(vec2(atan(r.z,r.x)*9.,1.))));m3I=c*li*(1.-fr*.7);m3I+=mix(rHor*.22,mix(rHor,rTop,clamp(r.y*1.4,0.,1.)),sk)*(.13+.62*fr)*(1.-.35*tp);}`);
      // vidrio de auto: oscuro adentro, con los asientos apenas, y el cielo y las casas de enfrente reflejados
      r('#include <opaque_fragment>',`if(uDe>.5&&abs(vU.w-48.)<.5){vec3 w=normalize(vUw-cameraPosition),r=reflect(w,m3N);float fr=pow(1.-clamp(-dot(w,m3N),0.,1.),2.5),sk=smoothstep(.16,.24,r.y+.12*m3h(floor(vec2(atan(r.z,r.x)*7.,2.))));vec3 c=vec3(.018,.02,.026)+reflectedLight.indirectDiffuse*.25;c+=mix(rHor*.3,mix(rHor,rTop,clamp(r.y*1.3,0.,1.)),sk)*(.12+.68*fr);outgoingLight=c;}
#include <opaque_fragment>`);
      r('#include <opaque_fragment>',`if(uDe>.5&&m3V>.02&&abs(m3N.y)<.5)outgoingLight=mix(outgoingLight,m3I,m3V);
if(uDe>.5&&vU.x<.5&&mod(vU.w,4.)<.5){vec2 q=abs(m3N.y)>.6?vUw.xz:abs(m3N.x)>.5?vUw.zy:vUw.xy;float n=texture2D(tNo,q*.043).b,st=texture2D(tNo,vec2(q.x*.33,q.y*.024)).b,g=1.-.16*(n-.5);if(abs(m3N.y)<.5){g*=1.-(vUw.x>600.?.1:.3)*smoothstep(.55,.82,st)*(1.-m3V);g*=1.-(vUw.x>600.?.22:.42)*smoothstep(1.5,0.,vUw.y+(n-.5))*(1.-m3V*.6);}
 // pintura de la calle gastada por las gomas
 else if(vUw.y<.05&&vUw.y>-.05){float a=texture2D(tNo,q*.9).b,b=texture2D(tNo,q*4.1).a;outgoingLight=mix(outgoingLight,outgoingLight*.5,.8*step(.8,uDe)*smoothstep(.5,.78,a*.75+b*.32));}
 outgoingLight*=g;}
#include <opaque_fragment>`);
      const L=Urbe.S;s.fragmentShader=s.fragmentShader.replace(/vU\.y==BRK/g,`abs(vU.y-${L.brick[3]}.)<.5`).replace(/vU\.y==SHP/g,`abs(vU.y-${L.shop[3]}.)<.5`)};m.customProgramCacheKey=()=>k+'|m3';m.needsUpdate=true},
  // cordón de cemento alrededor de cada vereda de manzana
  cordon(x0,z0,x1,z1,y){const d=DET;DET=0;const a=.26,c='#9c978e',t=y+.012;for(const[p,q,r,s]of[[x0-.04,z0-.04,x1+.04,z0+a],[x0-.04,z1-a,x1+.04,z1+.04],[x0-.04,z0+a,x0+a,z1-a],[x1-a,z0+a,x1+.04,z1-a]])box('flat',p,q,r,s,-.05,t,1,1,c,c);DET=d}};
Urbe.SZ[0]=M3.N;Urbe.S.shop=[0,90,0];Urbe.S.vid=[0,0,8];Urbe.S.liso=[0,0,16];Urbe.S.cris=[0,0,48];Urbe.S.madera=[0,0,64];Urbe.S.ceram=[0,0,128];
G.copa=(()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1.06+.1*Math.sin(x*5.1+1)*Math.sin(y*4.3)+.09*Math.sin(z*6.2+y*3);p.setXYZ(i,x*r,y*r,z*r);n.setXYZ(i,x,y,z)}return g})();
{const g0=geo;geo=function(m,g,x,y,z,c,sx,...r){if(m=='leaf'&&g===G.ico&&sx>.75)g=G.copa;if(m=='water'&&g===G.cha)m='charca';return g0(m,g,x,y,z,c,sx,...r)}}
{const mm=makeMats;makeMats=function(){mm();try{M3.hacer()}catch(e){console.warn('mate3',e)}};const mk=Urbe.make;Urbe.make=function(){const m=mk.call(this);M3.shader(m);return m}}
// vidriera con marco de aluminio, zócalo y vidrio: la mercadería la dibuja el cuarto de adentro
vitrine=function(f,w,p,col,top){(W.vit=W.vit||[]).push({f,w,p,hp:3});const L=2.9,S=(o,y,h,a,d,c,m,q=0)=>{const[x,z]=onFace(f,w,p+q,o);cube(x,y,z,f=='x'?d:a,h,f=='x'?a:d,c,m)};S(.07,.16,.4,L+.1,.16,'#5c5654');S(.05,.55,2.05,L-.2,.04,col,'vid');for(const q of[-1,1])S(.08,.5,2.2,.07,.1,'#3a3c42','flat',q*(L/2-.06));S(.08,.5,.07,L,.1,'#3a3c42');S(.08,2.58,.08,L,.1,'#3a3c42');S(.09,.5,2.1,.045,.07,'#3a3c42','flat',.35);S(.1,2.68,.38,L+.2,.18,top)};
{const ct=Cielo.tick;Cielo.tick=function(dt){ct.call(this,dt);M3.de.value=OPT.q>0?OPT.cine!==0?1:.7:0}}
{const i=FX.init;FX.init=function(...a){i.apply(this,a);moon.shadow.bias=-.0011;moon.shadow.normalBias=.085}}
