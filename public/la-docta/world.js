// La ciudad: geometría unida por material y por sector, choques y mapa.
const W={stalls:[],rooms:[],doors:[],glass:[],loot:[],seats:[],safe:[],room:{value:null},buckets:{},solids:[],walls:[],lamps:[],mats:{},det:[],spots:[],cut:{value:null}};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rep=1)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
W.cut.value=new THREE.Vector4(0,0,1,0);W.room.value=new THREE.Vector4(1e6,0,1e6,0);

// Recorta lo que tapa al jugador. Adentro de una casa saca el techo y baja las paredes que quedan del lado de la cámara, la mire de donde la mire.
function cutout(m){m.onBeforeCompile=s=>{s.uniforms.uCut=W.cut;s.uniforms.uRoom=W.room;
  s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vW;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform vec4 uCut;uniform vec4 uRoom;varying vec3 vW;
void main() { bool inR=vW.x>uRoom.x-.5&&vW.x<uRoom.z+.5&&vW.z>uRoom.y-.5&&vW.z<uRoom.w+.5;
 if(inR){if(vW.y>3.12)discard;if((cameraPosition.x>uRoom.z&&vW.x>uRoom.z-.42||cameraPosition.x<uRoom.x&&vW.x<uRoom.x+.42||cameraPosition.z>uRoom.w&&vW.z>uRoom.w-.42||cameraPosition.z<uRoom.y&&vW.z<uRoom.y+.42)&&vW.y>.95)discard;}
 else if(vViewPosition.z<uCut.w){float d=distance(gl_FragCoord.xy,uCut.xy)/uCut.z;
 float n=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 if(n>smoothstep(.72,1.,d)*1.01)discard;}`)};return m}

function noise(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=`rgba(${RND()>.5?'255,240,220':'0,0,0'},${RND()*a})`;g.fillRect(RND()*w,RND()*h,1+RND()*3,1+RND()*3)}}
// Fachadas: cada textura cubre 10 m de ancho por 12 m de alto (4 pisos)
function facade(base,draw){
  const e=cv(256,256,(g)=>{g.fillStyle='#000';g.fillRect(0,0,256,256)}),eg=e.getContext('2d');
  const c=cv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);draw(g,eg);noise(g,w,h,900,.07)});
  return cutout(new THREE.MeshLambertMaterial({map:tex(c),emissiveMap:tex(e),emissive:0xffffff,emissiveIntensity:.85,vertexColors:true}))}
const LIT=['#ffcf7a','#ffb65a','#ffe2a8','#9fd8ff'];
function win(g,eg,x,y,w,h,p){const on=RND()<p,c=pick2(LIT);g.fillStyle=on?c:'#1d2233';g.fillRect(x,y,w,h);if(on){eg.fillStyle=c;eg.fillRect(x,y,w,h);
  if(RND()<.4){g.fillStyle=eg.fillStyle='rgba(40,20,20,.55)';g.fillRect(x,y,w*.4,h);eg.fillRect(x,y,w*.4,h)}}
  g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=2;g.strokeRect(x,y,w,h);g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.stroke()}
const pick2=a=>a[RND()*a.length|0];
// Azar fijo por lugar, para los detalles: no toca RND, así la ciudad sigue saliendo igual.
const HSH=(x,z,k=0)=>{const s=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return s-Math.floor(s)},hpick=(a,x,z,k)=>a[HSH(x,z,k)*a.length|0];
// Mientras DET vale 1, lo que se arma va a mallas aparte que en Baja no se dibujan (balcones, toldos, cables, basura).
let DET=0;

function makeMats(){
  const M=W.mats;
  M.centro=facade('#b9ada0',(g,e)=>{for(let r=0;r<4;r++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,r*64+58,256,6);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,r*64+55,256,3);for(let c=0;c<4;c++)win(g,e,c*64+16,r*64+12,32,34,.3)}});
  M.brick=facade('#a5573c',(g,e)=>{g.strokeStyle='rgba(60,20,10,.35)';for(let y=0;y<256;y+=6){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}
    for(let r=0;r<4;r++)for(let c=0;c<2;c++){const x=c*128+14,y=r*64+10;win(g,e,x,y,62,40,.42);g.fillStyle='#d9cfc2';g.fillRect(x-6,y+40,78,5);g.fillStyle='rgba(20,18,24,.75)';for(let k=0;k<13;k++)g.fillRect(x-5+k*6,y+27,2,14);g.fillRect(x-6,y+26,78,2);win(g,e,x+80,y+4,20,24,.3)}});
  M.casa=facade('#cfc2ae',(g,e)=>{for(let r=0;r<4;r++){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,r*64,256,5);for(let c=0;c<3;c++){const x=c*85+24;win(g,e,x,r*64+16,34,40,.35);g.fillStyle='#4a3a30';g.fillRect(x-7,r*64+16,7,40);g.fillRect(x+34,r*64+16,7,40)}}});
  M.deco=facade('#d8c8a8',(g,e)=>{for(let c=0;c<5;c++){g.fillStyle='rgba(255,255,255,.22)';g.fillRect(c*51+2,0,8,256)}g.fillStyle='rgba(60,40,30,.3)';g.fillRect(0,0,256,10);
    for(let r=0;r<4;r++)for(let c=0;c<5;c++){win(g,e,c*51+15,r*64+8,28,46,.32);g.fillStyle='rgba(70,50,40,.45)';g.fillRect(c*51+13,r*64+54,32,4)}});
  M.colonial=facade('#e0c89a',(g,e)=>{for(let r=0;r<4;r++){g.fillStyle='rgba(120,80,50,.3)';g.fillRect(0,r*64+60,256,4);for(let c=0;c<3;c++){const x=c*85+26;win(g,e,x,r*64+10,30,44,.3);
    g.fillStyle='#2f6a52';g.fillRect(x-12,r*64+10,11,44);g.fillRect(x+31,r*64+10,11,44);g.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<6;k++){g.fillRect(x-12,r*64+14+k*7,11,2);g.fillRect(x+31,r*64+14+k*7,11,2)}
    g.fillStyle='rgba(20,18,24,.8)';for(let k=0;k<5;k++)g.fillRect(x+3+k*6,r*64+10,2,44)}}});
  M.modern=facade('#9aa0a8',(g,e)=>{for(let r=0;r<4;r++){g.fillStyle='#6f7680';g.fillRect(0,r*64+44,256,20);for(let c=0;c<8;c++){const on=RND()<.4,col=pick2(['#9fd8ff','#ffe2a8','#ffcf7a']);g.fillStyle=on?col:'#27344a';g.fillRect(c*32+2,r*64+6,28,36);if(on){e.fillStyle=col;e.fillRect(c*32+2,r*64+6,28,36)}}
    g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,r*64+44,256,3)}});
  M.piedra=facade('#c6b190',(g)=>{g.strokeStyle='rgba(70,50,30,.4)';for(let r=0;r<16;r++)for(let c=0;c<9;c++)g.strokeRect(c*32-(r%2)*16,r*16,32,16)});
  // planta baja: persianas, vidrieras y puertas. 10 m x 3,4 m
  const se=cv(512,170,g=>{g.fillStyle='#000';g.fillRect(0,0,512,170)}),eg=se.getContext('2d');
  const sc=cv(512,170,(g,w,h)=>{g.fillStyle='#6b6068';g.fillRect(0,0,w,h);
    [[14,150,0],[182,90,1],[290,150,2],[456,44,3]].forEach(([x,ww,k])=>{
      if(k==1){const gr=g.createLinearGradient(0,30,0,160);gr.addColorStop(0,'#ffd48a');gr.addColorStop(1,'#c8813c');g.fillStyle=eg.fillStyle=gr;g.fillRect(x,34,ww,120);eg.fillRect(x,34,ww,120);g.fillStyle=eg.fillStyle='rgba(40,20,30,.7)';for(let i=0;i<4;i++){const q=x+8+i*21,hh=18+RND()*36;g.fillRect(q,154-hh,14,hh);eg.fillRect(q,154-hh,14,hh)}}
      else if(k==3){g.fillStyle='#3d2a2a';g.fillRect(x,40,ww,130);g.fillStyle='#d8a24a';g.fillRect(x+34,106,4,8)}
      else{g.fillStyle=k?'#7f8794':'#8d8a86';g.fillRect(x,34,ww,136);g.fillStyle='rgba(0,0,0,.28)';for(let y=36;y<170;y+=7)g.fillRect(x,y,ww,2);
        g.save();g.translate(x+ww/2,112);g.rotate(-.08);g.font='700 58px "Sedgwick Ave Display",cursive';g.textAlign='center';g.lineWidth=11;g.strokeStyle='#15101a';const t=k?'CBA':'LDC';g.strokeText(t,0,16);g.fillStyle=k?'#25d0b5':'#ff7a3c';g.fillText(t,0,16);g.restore()}
      g.strokeStyle='#221b24';g.lineWidth=3;g.strokeRect(x,34,ww,136)});
    g.fillStyle='#2a2230';g.fillRect(0,0,w,24);noise(g,w,h,800,.08)});
  M.shop=cutout(new THREE.MeshLambertMaterial({map:tex(sc),emissiveMap:tex(se),emissive:0xffffff,emissiveIntensity:.9,vertexColors:true}));
  M.flat=cutout(new THREE.MeshLambertMaterial({vertexColors:true}));
  {const m=Manejo.mat(),c=cutout(new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x6a6a70})),f=c.onBeforeCompile,h=m.onBeforeCompile;c.onBeforeCompile=s=>{f(s);h(s)};M.chapa=c}
  M.leaf=cutout(new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));
  M.glow=new THREE.MeshBasicMaterial({vertexColors:true});
  const fino=(g,w,h,C,n,a,b)=>{if(REAL)for(let i=0;i<n;i++){g.fillStyle=C[Math.random()*C.length|0];g.fillRect(Math.random()*w,Math.random()*h,a,b)}},K2=REAL?2:1;
  const as=cv(256*K2,256*K2,(g,w,h)=>{g.scale(K2,K2);w/=K2;h/=K2;g.fillStyle='#4a4653';g.fillRect(0,0,w,h);noise(g,w,h,5000,.09);g.strokeStyle='rgba(20,16,26,.5)';for(let i=0;i<5;i++){g.beginPath();let x=RND()*w,y=RND()*h;g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+=RND()*40-20,y+=RND()*40-20);g.stroke()}fino(g,w,h,['rgba(255,245,230,.16)','rgba(10,8,14,.22)','rgba(150,140,150,.18)'],26000,.5,.5)});
  M.road=new THREE.MeshPhongMaterial({map:tex(as),vertexColors:true,shininess:55,specular:0x5a4a42});
  const ve=cv(128,128,(g,w,h)=>{g.fillStyle='#8f8583';g.fillRect(0,0,w,h);g.strokeStyle='rgba(40,30,40,.42)';g.lineWidth=2;for(let i=0;i<4;i++)for(let k=0;k<4;k++){g.fillStyle=`rgba(${RND()>.5?'255,240,220':'20,10,20'},${RND()*.12})`;g.fillRect(i*32,k*32,32,32);g.strokeRect(i*32,k*32,32,32)}noise(g,w,h,700,.08)});
  M.walk=new THREE.MeshLambertMaterial({map:tex(ve),vertexColors:true});
  M.roof=cutout(new THREE.MeshLambertMaterial({map:tex(ve),vertexColors:true}));
  const gr=cv(256*K2,256*K2,(g,w,h)=>{g.scale(K2,K2);w/=K2;h/=K2;g.fillStyle='#3f6b3d';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=pick2(['#4d7d46','#335a35','#5b8a4c','#2f5232']);g.fillRect(RND()*w,RND()*h,2,4)}fino(g,w,h,['#4a7440','#3a5c36','#587f45','#2f4f2e','#6a8a4c','#7a8a50'],42000,.5,2.4)});
  M.grass=new THREE.MeshLambertMaterial({map:tex(gr),vertexColors:true});
  const wa=cv(256,256,(g,w,h)=>{g.fillStyle='#24566a';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.strokeStyle=`rgba(160,225,235,${RND()*.3})`;g.beginPath();const x=RND()*w,y=RND()*h;g.moveTo(x,y);g.quadraticCurveTo(x+14,y-5,x+28,y);g.stroke()}});
  M.water=new THREE.MeshPhongMaterial({map:tex(wa),shininess:90,specular:0xffb060,emissive:0x0c2a36});W.water=M.water.map;
  // carteles con nombres inventados
  W.signs=['Kiosco 24','Galería Oeste','Lomitos Beto','Farmacia','Hotel Sol','Disquería','Pizza y Fugazza','Locutorio','Zapas','Café','Pancho 3x1','Ferretería','La Vereda','El Sótano','Unión y Fernet','Taller'];
  const sg=cv(1024,512,(g)=>{W.signs.forEach((t,i)=>{const x=i%4*256,y=(i>>2)*128,[bg,fg]=[['#c8322f','#fff3d8'],['#17131c','#25d0b5'],['#ffb52e','#2a1216'],['#17131c','#ff7ab0'],['#1f5fa8','#fff3d8'],['#f3e7cf','#c8322f']][i%6];
    g.fillStyle=bg;g.fillRect(x,y,256,128);g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(x+9,y+9,238,110);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=66;do g.font=`800 ${s-=3}px "Barlow Condensed",sans-serif`;while(g.measureText(t).width>214);g.fillText(t,x+128,y+67)})});
  M.sign=cutout(new THREE.MeshLambertMaterial({map:tex(sg,0),emissiveMap:tex(sg,0),emissive:0xffffff,emissiveIntensity:.75,vertexColors:true,side:THREE.DoubleSide}));
  const bn=[...new Set(BARS.map(b=>b.n))],s2=cv(512,1344,g=>bn.forEach((t,i)=>{const y=i*168;g.fillStyle='#1c1218';g.fillRect(0,y,512,168);g.strokeStyle='#ffb52e';g.lineWidth=7;g.strokeRect(10,y+10,492,148);g.textAlign='center';g.textBaseline='middle';let z=104;do g.font=`${z-=4}px "Sedgwick Ave Display",cursive`;while(g.measureText(t).width>440);g.shadowColor='#ff5a3c';g.shadowBlur=22;g.fillStyle='#ffe6b0';g.fillText(t,256,y+88);g.shadowBlur=0}));W.barSign=n=>bn.indexOf(n);
  M.sign2=cutout(new THREE.MeshLambertMaterial({map:tex(s2,0),emissiveMap:tex(s2,0),emissive:0xffffff,emissiveIntensity:.9,vertexColors:true,side:THREE.DoubleSide}));
  // toldos a rayas: el color lo pone cada toldo
  M.awn=cutout(new THREE.MeshLambertMaterial({map:tex(cv(64,16,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffffff':'#bdb6b0';g.fillRect(i*8,0,8,16)}})),vertexColors:true,side:THREE.DoubleSide}));
  // afiches pegados en las persianas, todos inventados
  const PO=[['CUARTETO','EN VIVO','SÁBADO','#ffd23f','#c8322f'],['SE ALQUILA','LOCAL','351 000','#fff3dc','#17131c'],['PEÑA','FOLCLÓRICA','VIERNES','#25d0b5','#17131c'],['SE BUSCA','PERRO','RULO','#f3e7cf','#2f6fc4'],
    ['CLASES DE','GUITARRA','BARATO','#ff7ab0','#17131c'],['FIESTA EN','EL GALPÓN','HASTA LAS 7','#6b3fa0','#ffd23f'],['RAP DE','ESQUINA','DOMINGO','#17131c','#ff7a3c'],['VENDO','FERNET','POR MAYOR','#c8322f','#fff3dc']];
  const pt=tex(cv(512,384,g=>PO.forEach(([a,b,c,bg,fg],i)=>{const x=i%4*128,y=(i>>2)*192;g.fillStyle=bg;g.fillRect(x+4,y+4,120,184);g.fillStyle=fg;g.textAlign='center';
    g.font='800 30px "Barlow Condensed",sans-serif';g.fillText(a,x+64,y+48);g.font='800 34px "Barlow Condensed",sans-serif';g.fillText(b,x+64,y+92);g.fillRect(x+20,y+112,88,4);g.font='700 22px "Barlow Condensed",sans-serif';g.fillText(c,x+64,y+150);noise(g,512,384,40,.2)})),0);
  M.poster=cutout(new THREE.MeshLambertMaterial({map:pt,emissiveMap:pt,emissive:0xffffff,emissiveIntensity:.3,vertexColors:true}));
  // murales grandes, inventados: 8 de 256x512, en el mismo orden de celdas que los afiches
  const O='#17131c',MU=[
    g=>{const r=g.createLinearGradient(0,0,0,512);r.addColorStop(0,'#6b3fa0');r.addColorStop(.6,'#ff7a3c');g.fillStyle=r;g.fillRect(0,0,256,512);g.fillStyle='#ffd23f';g.beginPath();g.arc(128,190,72,0,7);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=8;for(let a=0;a<12;a++){g.beginPath();g.moveTo(128+Math.cos(a*.52)*88,190+Math.sin(a*.52)*88);g.lineTo(128+Math.cos(a*.52)*112,190+Math.sin(a*.52)*112);g.stroke()}
      for(const[c,y]of[['#4a2f6b',300],['#2f6b5a',360]]){g.fillStyle=c;g.beginPath();g.moveTo(0,512);g.lineTo(0,y+40);for(let x=0;x<=256;x+=32)g.lineTo(x,y+(x/32%2?-50:30));g.lineTo(256,512);g.fill()}g.fillStyle='#25d0b5';for(let y=440;y<512;y+=22)g.fillRect(0,y,256,9)},
    g=>{g.fillStyle='#25a08e';g.fillRect(0,0,256,512);g.fillStyle='#2a1a2a';g.beginPath();g.ellipse(110,200,110,150,0,0,7);g.fill();g.fillStyle='#e8b090';g.beginPath();g.arc(140,250,86,0,7);g.fill();g.fillRect(110,320,60,140);
      for(const[x,y,c]of[[40,110,'#ff7ab0'],[90,70,'#ffd23f'],[150,60,'#ff7ab0'],[30,190,'#ffd23f'],[60,290,'#ff7a3c']]){g.fillStyle=c;for(let a=0;a<5;a++){g.beginPath();g.arc(x+Math.cos(a*1.26)*14,y+Math.sin(a*1.26)*14,12,0,7);g.fill()}g.fillStyle=O;g.beginPath();g.arc(x,y,7,0,7);g.fill()}
      g.strokeStyle=O;g.lineWidth=6;g.beginPath();g.arc(165,240,16,.2,2.9);g.stroke();g.fillStyle='#c8322f';g.fillRect(150,290,40,12)},
    g=>{g.fillStyle='#ffd23f';g.fillRect(0,0,256,512);g.strokeStyle='#5a3a2a';g.lineWidth=18;g.beginPath();g.moveTo(0,330);g.lineTo(256,290);g.stroke();g.fillStyle='#b8724a';g.beginPath();g.arc(70,440,70,Math.PI,0);g.fill();g.fillStyle=O;g.beginPath();g.arc(60,420,16,0,7);g.fill();g.fillRect(0,440,256,72);
      g.fillStyle='#8a5a36';g.beginPath();g.ellipse(150,230,62,44,-.3,0,7);g.fill();g.fillStyle='#e8a060';g.beginPath();g.ellipse(170,250,36,30,-.3,0,7);g.fill();g.fillStyle='#8a5a36';g.beginPath();g.arc(200,180,30,0,7);g.fill();g.fillStyle='#e8b92f';g.beginPath();g.moveTo(226,172);g.lineTo(256,180);g.lineTo(226,190);g.fill();g.fillStyle=O;g.beginPath();g.arc(206,174,6,0,7);g.fill();g.fillRect(120,266,8,40);g.fillRect(150,270,8,36)},
    g=>{g.fillStyle=O;g.fillRect(0,0,256,512);const c=['#ff7ab0','#25d0b5','#ffd23f','#ff7a3c','#2f6fc4'];for(let i=-8;i<12;i++){g.fillStyle=c[(i+8)%5];g.beginPath();g.moveTo(i*40,0);g.lineTo(i*40+20,0);g.lineTo(i*40+276,512);g.lineTo(i*40+256,512);g.fill()}
      for(const[x,y,r]of[[128,150,90],[70,380,70],[200,400,50]])for(let k=0;k<4;k++){g.fillStyle=k%2?O:c[k];g.beginPath();g.arc(x,y,r-k*r/4,0,7);g.fill()}},
    g=>{g.fillStyle='#ff7ab0';g.fillRect(0,0,256,512);g.fillStyle=O;g.strokeStyle=O;g.lineCap='round';for(const[x,s]of[[85,1],[175,-1]]){g.beginPath();g.arc(x,150,26,0,7);g.fill();g.lineWidth=40;g.beginPath();g.moveTo(x,190);g.lineTo(x+s*10,300);g.stroke();g.lineWidth=16;
      g.beginPath();g.moveTo(x,200);g.lineTo(x+s*50,140);g.moveTo(x,210);g.lineTo(x-s*40,260);g.moveTo(x+s*10,300);g.lineTo(x+s*50,400);g.moveTo(x+s*10,300);g.lineTo(x-s*20,410);g.stroke()}
      g.fillStyle='#fff3dc';for(const[x,y]of[[40,60],[200,70],[128,450],[50,470]]){g.beginPath();g.ellipse(x,y,12,9,-.4,0,7);g.fill();g.fillRect(x+9,y-40,5,40)}},
    g=>{const r=g.createLinearGradient(0,0,0,512);r.addColorStop(0,'#1f5fa8');r.addColorStop(1,'#9fd8ff');g.fillStyle=r;g.fillRect(0,0,256,512);g.fillStyle='#e8f0ff';g.beginPath();g.moveTo(0,512);g.lineTo(60,380);g.lineTo(130,460);g.lineTo(200,360);g.lineTo(256,420);g.lineTo(256,512);g.fill();
      g.fillStyle=O;g.beginPath();g.moveTo(128,200);g.lineTo(0,120);g.lineTo(20,170);g.lineTo(0,190);g.lineTo(40,230);g.lineTo(110,250);g.lineTo(128,300);g.lineTo(146,250);g.lineTo(216,230);g.lineTo(256,190);g.lineTo(236,170);g.lineTo(256,120);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(128,196,22,10,0,0,7);g.fill();g.fillStyle='#c8322f';g.beginPath();g.arc(128,178,14,0,7);g.fill()},
    g=>{g.fillStyle='#c8322f';g.fillRect(0,0,256,512);g.textAlign='center';g.lineJoin='round';for(const[t,y,s]of[['LA',170,130],['DOC',300,104],['TA',420,130]]){g.font=`700 ${s}px "Sedgwick Ave Display",cursive`;g.lineWidth=16;g.strokeStyle=O;g.strokeText(t,128,y);g.fillStyle='#25d0b5';g.fillText(t,128,y)}
      g.fillStyle='#25d0b5';for(let i=0;i<7;i++)g.fillRect(30+i*32,430,7,20+HSH(i,1)*60)},
    g=>{const r=g.createLinearGradient(0,0,0,512);r.addColorStop(0,'#e8b92f');r.addColorStop(1,'#d8562c');g.fillStyle=r;g.fillRect(0,0,256,512);g.strokeStyle='#fff3dc';g.lineWidth=8;for(const x of[100,140]){g.beginPath();g.moveTo(x,220);g.bezierCurveTo(x-30,170,x+30,130,x,70);g.stroke()}
      g.fillStyle='#6a3f2a';g.beginPath();g.arc(128,350,90,0,7);g.fill();g.fillStyle='#c9ccd6';g.fillRect(48,250,160,28);g.fillStyle='#3f9a55';g.fillRect(58,262,140,14);g.strokeStyle='#c9ccd6';g.lineWidth=10;g.beginPath();g.moveTo(150,270);g.lineTo(200,130);g.stroke()}];
  const mt=tex(cv(1024,1024,g=>MU.forEach((f,i)=>{g.save();g.translate(i%4*256,i<4?0:512);g.beginPath();g.rect(0,0,256,512);g.clip();f(g);noise(g,256,512,500,.12);g.restore()})),0);
  M.mural=cutout(new THREE.MeshLambertMaterial({map:mt,emissiveMap:mt,emissive:0xffffff,emissiveIntensity:.35,vertexColors:true}));
  // carteles de neón que salen de la pared, con el texto en vertical; brillan como los demás carteles
  const NE=[['HOTEL','#ff5a8a'],['BAR','#25d0b5'],['PIZZA','#ffd23f'],['BAILE','#ff7ab0'],['CAFÉ','#ffb52e'],['TATUAJE','#7fd8ff'],['BILLAR','#c8f58a'],['KIOSCO','#ff7a3c']];
  M.neon=cutout(new THREE.MeshLambertMaterial({map:tex(cv(512,256,g=>NE.forEach(([t,c],i)=>{const x=i*64;g.fillStyle=O;g.fillRect(x,0,64,256);g.strokeStyle=c;g.lineWidth=4;g.shadowColor=c;g.shadowBlur=10;g.strokeRect(x+5,5,54,246);
    g.fillStyle='#fff8ee';g.textAlign='center';g.textBaseline='middle';const s=Math.min(44,236/t.length);g.font=`800 ${s}px "Barlow Condensed",sans-serif`;[...t].forEach((l,k)=>g.fillText(l,x+32,128+(k-(t.length-1)/2)*s));g.shadowBlur=0})),0),emissive:0xffffff,emissiveIntensity:.9,vertexColors:true,side:THREE.DoubleSide}));
  M.neon.emissiveMap=M.neon.map;
  // carteles con el nombre de cada lugar conocido
  M.name=cutout(new THREE.MeshLambertMaterial({map:tex(cv(512,512,g=>LANDMARKS.slice(0,4).forEach((l,i)=>{const y=i*128;g.fillStyle='#14324a';g.fillRect(0,y,512,128);g.strokeStyle='#fff3dc';g.lineWidth=6;g.strokeRect(10,y+10,492,108);
    g.fillStyle='#fff3dc';g.textAlign='center';g.textBaseline='middle';let z=76;do g.font=`800 ${z-=4}px "Barlow Condensed",sans-serif`;while(g.measureText(l.n).width>450);g.fillText(l.n,256,y+67)})),0),emissive:0xffffff,emissiveIntensity:.55,vertexColors:true,side:THREE.DoubleSide}));
  const pl=cv(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,178,92,.85)');r.addColorStop(.45,'rgba(255,140,60,.32)');r.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
  W.poolTex=tex(pl,0);
  M.pool=new THREE.MeshBasicMaterial({map:W.poolTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,opacity:.62});
}

const tmpC=new THREE.Color();
function bucket(mat,x,z){const k=(DET?'d|':'')+mat+'|'+Math.floor((x+176)/64)+','+Math.floor((z+112)/64);return W.buckets[k]||(W.buckets[k]={mat,det:DET,p:[],n:[],u:[],c:[]})}
function quad(mat,a,b,c,d,n,uv,col){const k=bucket(mat,(a[0]+c[0])/2,(a[2]+c[2])/2);tmpC.set(col||'#fff');
  for(const[v,t]of[[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]]){k.p.push(...v);k.n.push(...n);k.u.push(uv[t][0],uv[t][1]);k.c.push(tmpC.r,tmpC.g,tmpC.b)}}
const flat=(mat,x0,z0,x1,z1,y,s=8,col)=>{if(mat=='walk'&&y>.1&&y<.165&&x1-x0>19&&z1-z0>19&&typeof M3!='undefined')M3.cordon(x0,z0,x1,z1,y);quad(mat,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],[[x0/s,-z1/s],[x1/s,-z1/s],[x1/s,-z0/s],[x0/s,-z0/s]],col)};
const flatUV=(mat,x0,z0,x1,z1,y,col)=>{if(mat=='pool'&&typeof Int3!='undefined')Int3.luz(x0,z0,x1,z1,col);quad(mat,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],col)};
function box(mat,x0,z0,x1,z1,y0,y1,us,vs,col,top){const w=x1-x0,d=z1-z0,h=y1-y0,U=w/us,V=h/vs,D=d/us;
  quad(mat,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],[[0,0],[U,0],[U,V],[0,V]],col);
  quad(mat,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],[[0,0],[D,0],[D,V],[0,V]],col);
  quad(mat,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],[[0,0],[U,0],[U,V],[0,V]],col);
  quad(mat,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],[[0,0],[D,0],[D,V],[0,V]],col);
  if(top!==null)flat(w>5?'roof':'flat',x0,z0,x1,z1,y1,5,top||'#4d4650')}
const cube=(x,y,z,w,h,d,col,mat='flat')=>{box(mat,x-w/2,z-d/2,x+w/2,z+d/2,y,y+h,1,1,col,mat=='flat'?col:null);if(mat=='glow'&&w*d>.04)flat(y>1.4&&h<Math.min(w,d)?'flat':'glow',x-w/2,z-d/2,x+w/2,z+d/2,y+h,1,y>1.4&&h<Math.min(w,d)?'#26222c':h<.06?dark(col,.42):col)};
const mtx=new THREE.Matrix4(),eul=new THREE.Euler(),qua=new THREE.Quaternion(),v3=new THREE.Vector3(),nm=new THREE.Matrix3();
function geo(mat,g,x,y,z,col,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g;mtx.compose(new THREE.Vector3(x,y,z),qua.setFromEuler(eul.set(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));nm.getNormalMatrix(mtx);tmpC.set(col);
  const k=bucket(mat,x,z),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
  for(let i=0;i<p.count;i++){v3.fromBufferAttribute(p,i).applyMatrix4(mtx);k.p.push(v3.x,v3.y,v3.z);v3.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();k.n.push(v3.x,v3.y,v3.z);k.u.push(u?u.getX(i):0,u?u.getY(i):0);k.c.push(tmpC.r,tmpC.g,tmpC.b)}}
const solid=(x0,z0,x1,z1,low)=>W.solids.push({x0,z0,x1,z1,low});
const G={cyl:new THREE.CylinderGeometry(1,1,1,10),cone:new THREE.ConeGeometry(1,1,10),ico:new THREE.IcosahedronGeometry(1,1),sph:new THREE.SphereGeometry(1,14,10),dome:new THREE.SphereGeometry(1,16,8,0,6.284,0,1.571),tor:new THREE.TorusGeometry(1,.16,6,18),arc:new THREE.TorusGeometry(1,.14,5,10,Math.PI),tri:new THREE.CylinderGeometry(1,1,1,3,1,false,Math.PI/2),wire:new THREE.CylinderGeometry(1,1,1,4,1,true)};
// Bolsa de basura llena (arrugada, con el nudo arriba) y charco de borde irregular
G.bol=(()=>{const g=new THREE.SphereGeometry(1,16,12),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x),r=1+.09*Math.sin(a*7+y*3)*(1-y*y)+.07*Math.sin(a*3+1.3+y*5)+.05*Math.sin(a*11-y*9)*Math.max(0,y+.4);let k=r;if(y>.72)k*=1-(y-.72)*2.6;y=y<-.55?-.55-(y+.55)*.12:y>.8?.8+(y-.8)*2.2:y;p.setXYZ(i,x*Math.max(.12,k),y,z*Math.max(.12,k))}g.computeVertexNormals();return g})();
G.cha=(()=>{const n=26,P=[0,0,0],I=[];for(let i=0;i<n;i++){const a=i/n*6.2832,r=.78+.16*Math.sin(a*2+.6)+.11*Math.sin(a*3+2.1)+.05*Math.sin(a*7);P.push(Math.cos(a)*r,0,Math.sin(a)*r);I.push(0,(i+1)%n+1,i+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:(n+1)*2},(_,i)=>i%2?P[(i>>1)*3+2]*.5+.5:P[(i>>1)*3]*.5+.5),2));g.setIndex(I);return g})();

function lamp(x,z,col='#ffb060',h=5.4){geo('flat',G.cyl,x,h/2,z,'#2b2631',.07,h,.07);cube(x,h,z,.5,.16,.5,'#2b2631');geo('glow',G.sph,x,h-.08,z,col,.2,.14,.2);
  flatUV('pool',x-6,z-6,x+6,z+6,.19+RND()*.02,col);W.lamps.push([x,h,z,col]);solid(x-.15,z-.15,x+.15,z+.15,1)}
function tree(x,z,s=1,col){col=col||pick2(['#3f7044','#4c8048','#35623e','#5d8a45']);geo('flat',G.cyl,x,1.6*s,z,'#4b372c',.2*s,3.2*s,.2*s);
  for(const[a,b,c,r]of[[0,4.2,0,1.7],[1,3.7,.5,1.2],[-.9,3.8,-.6,1.3],[.2,3.6,-1,1.1],[-.3,3.5,1,1.15]])geo('leaf',G.ico,x+a*s,b*s,z+c*s,col,r*s,r*.8*s,r*s,RND()*3,RND()*3);solid(x-.3,z-.3,x+.3,z+.3,1)}
const seat=(x,z,f,h=.5)=>W.seats.push({x,z,f,h});
function chair(x,z,f,c='#8a5a36'){cube(x,.16,z,.5,.42,.5,c);cube(x-Math.sin(f)*.24,.5,z-Math.cos(f)*.24,Math.abs(Math.cos(f))>.5?.5:.08,.6,Math.abs(Math.cos(f))>.5?.08:.5,c);seat(x,z,f)}
function table(x,z,c='#6a4a32'){geo('flat',G.cyl,x,.5,z,'#2b2631',.08,.8,.08);geo('flat',G.cyl,x,.94,z,c,.7,.08,.7);solid(x-.5,z-.5,x+.5,z+.5,1);for(const[a,b,k]of[[-.2,.1,'#5a3a2a'],[.25,-.15,'#ffc24a']])geo('flat',G.cyl,x+a,1.1,z+b,k,.09,.26,.09)}
function set4(x,z,c,cc){table(x,z,c);chair(x-1.15,z,1.571,cc);chair(x+1.15,z,-1.571,cc);chair(x,z-1.15,0,cc)}
function bench(x,z,r){for(const k of[-.5,.5])seat(x+(r?0:k),z+(r?k:0),r?(x%32>0?-1.571:1.571):0,.42);const w=r?.6:2,d=r?2:.6;cube(x,.35,z,w,.12,d,'#8a5a36');cube(x,.0,z,w*.8,.36,d*.5,'#2b2631');solid(x-w/2,z-d/2,x+w/2,z+d/2,1)}
function car(x,z,r,col){const a=r?1.9:4.2,b=r?4.2:1.9;Manejo.poste(x,z,r,col);solid(x-a/2,z-b/2,x+a/2,z+b/2,1);W.solids[W.solids.length-1].car=r?1:2}
function bus(x,z,r){const l=9,w=2.5,a=r?w:l,b=r?l:w;cube(x,.45,z,a,1,b,'#d8562c');cube(x,1.45,z,a*.985,.9,b*.985,'#ffd98f','glow');cube(x,2.35,z,a,.5,b,'#f0e6d2');for(let i=-3;i<=3;i++)cube(x+(r?0:i*1.35),1.45,z+(r?i*1.35:0),r?w*1.01:.14,.9,r?.14:w*1.01,'#d8562c');solid(x-a/2,z-b/2,x+a/2,z+b/2,1)}
function sign(i,x,y,z,ax,w=3.2,h=1.3){const u=i%4*.25,v=1-(i>>2)*.25-.25,uv=[[u,v],[u+.25,v],[u+.25,v+.25],[u,v+.25]];
  ax=='z'?quad('sign',[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],[0,0,1],uv):quad('sign',[x,y,z+w/2],[x,y,z-w/2],[x,y+h,z-w/2],[x,y+h,z+w/2],[1,0,0],uv)}
// Detalles de fachada. f: 'x' es la cara que mira a +x, 'z' la que mira a +z (las dos que ve la cámara). p: posición a lo largo de la cara.
const onFace=(f,w,p,out)=>f=='x'?[w+out,p]:[p,w+out];
// t: 'baranda' la de siempre, 'hierro' reja oscura con macetas, 'vidrio' cerrado con vidrios (algunos con luz), 'ropa' con ropa colgada
function balcony(f,w,p,y,col,t){const[x,z]=onFace(f,w,p,.45),a=f=='x'?.9:2.2,d=f=='x'?2.2:.9;cube(x,y,z,a,.12,d,'#cfc6ba');
  if(t=='vidrio'){const lit=HSH(x,z,16)<.4;cube(x,y+.12,z,a*.94,1.7,d*.94,lit?'#8fb8d0':'#5f86a6',lit?'glow':'flat');cube(x,y+1.82,z,a,.1,d,'#cfc6ba');return}
  const[fx,fz]=onFace(f,w,p,.88);cube(fx,y+.12,fz,f=='x'?.06:2.2,.85,f=='x'?2.2:.06,t=='hierro'?'#2a2630':col);if(HSH(x,z,3)<(t=='hierro'?.8:.35))for(const k of t=='hierro'?[-.6,.6]:[0])geo('leaf',G.ico,x+(f=='x'?0:k),y+.45,z+(f=='x'?k:0),'#4c8048',.3,.35,.3);
  if(t=='ropa'){const[lx,lz]=onFace(f,w,p,.7);for(let k=0;k<4;k++){const s=-.75+k*.5,[cx,cz]=[lx+(f=='x'?0:s),lz+(f=='x'?s:0)];cube(cx,y+1.25,cz,f=='x'?.04:.38,.55+HSH(cx,cz,17)*.2,f=='x'?.38:.04,hpick(['#c8322f','#fff3dc','#2f6fc4','#e8b92f','#ff7ab0'],cx,cz,18))}
    cube(lx,y+1.84,lz,f=='x'?.02:2,.02,f=='x'?2:.02,'#e8e2d6')}}
// mural grande en los pisos de arriba: i es la celda del atlas, de p0 a p1 sobre la cara, de y0 a y1
// sin estirar: si es más bajo que la celda se ve la parte de arriba del dibujo
function mural(f,w,p0,p1,y0,y1,i){const u=i%4*.25,v=i<4?.5:0,t=v+.5*(1-Math.min(1,(y1-y0)/(2*(p1-p0)))),uv=[[u,t],[u+.25,t],[u+.25,v+.5],[u,v+.5]],o=w+.03;
  f=='x'?quad('mural',[o,y0,p1],[o,y0,p0],[o,y1,p0],[o,y1,p1],[1,0,0],uv):quad('mural',[p0,y0,o],[p1,y0,o],[p1,y1,o],[p0,y1,o],[0,0,1],uv)}
// cartel de neón que sale de la pared desde el primer piso (dos pisos de alto si hay), con su cara a la cámara
function blade(f,w,p,i,h){const y0=3.95,y1=h>1?8.8:6.2,u=i/8,uv=[[u,0],[u+.125,0],[u+.125,1],[u,1]],[x,z]=onFace(f,w,p,.58);cube(x,y0,z,f=='x'?.92:.14,y1-y0,f=='x'?.14:.92,'#17131c');
  for(const y of[y0+.3,y1-.3]){const[bx,bz]=onFace(f,w,p,.06);cube(bx,y,bz,f=='x'?.12:.06,.06,f=='x'?.06:.12,'#2b2631')}
  f=='x'?quad('neon',[w+.12,y0,p+.075],[w+1.04,y0,p+.075],[w+1.04,y1,p+.075],[w+.12,y1,p+.075],[0,0,1],uv):quad('neon',[p+.075,y0,w+1.04],[p+.075,y0,w+.12],[p+.075,y1,w+.12],[p+.075,y1,w+1.04],[1,0,0],uv)}
// vidriera con luz y mercadería sobre una de las persianas de la planta baja; sobresale apenas, no choca
function vitrine(f,w,p,col,top){const L=2.9,S=(o,y,h,a,d,c,m)=>{const[x,z]=onFace(f,w,p,o);cube(x,y,z,f=='x'?d:a,h,f=='x'?a:d,c,m)};
  S(.06,.4,2.35,L+.1,.12,'#2a2230');S(.13,.55,2.05,L-.2,.02,col,'glow');S(.1,2.75,.32,L+.2,.18,top);
  for(let k=0;k<4;k++){const s=-1.05+k*.7,h=.4+HSH(w+k,p,19)*.9,[x,z]=onFace(f,w,p+s,.2);cube(x,.6,z,f=='x'?.18:.42,h,f=='x'?.42:.18,hpick(['#3a2a3a','#c8322f','#2f6fc4','#e8e2d6','#5a3a2a'],x,z,20))}}
// tanque de agua en la terraza: 'negro' y 'celeste' de plástico sobre un soporte, 'hormigon' la caja vieja sobre pilares
function tank(x,y,z,t){for(const a of[-.55,.55])for(const b of[-.55,.55])cube(x+a,y,z+b,.14,t=='hormigon'?1:1.3,.14,'#4a4450');
  if(t=='hormigon'){cube(x,y+1,z,1.9,1.5,1.9,'#b8b0a4');cube(x+.3,y+2.5,z+.3,.6,.08,.6,'#6b6068');return}
  cube(x,y+1.3,z,1.5,.1,1.5,'#4a4450');const c=t=='negro'?'#1f1d24':'#8cc4dc';geo('flat',G.cyl,x,y+2.05,z,c,.72,1.3,.72);geo('flat',G.dome,x,y+2.7,z,c,.72,.3,.72);geo('flat',G.cyl,x,y+3,z,c,.25,.12,.25)}
function awning(f,w,p,col){const L=2.6,o=1.2,y0=3.05,y1=2.5;
  const P=f=='x'?[[w,y0,p-L/2],[w,y0,p+L/2],[w+o,y1,p+L/2],[w+o,y1,p-L/2]]:[[p+L/2,y0,w],[p-L/2,y0,w],[p-L/2,y1,w+o],[p+L/2,y1,w+o]];
  quad('awn',P[0],P[1],P[2],P[3],f=='x'?[.42,.9,0]:[0,.9,.42],[[0,0],[3,0],[3,1],[0,1]],col);const[x,z]=onFace(f,w,p,o);cube(x,y1-.3,z,f=='x'?.04:L,.3,f=='x'?L:.04,col)}
function cable(a,b,sag,col='#1a161e'){const n=6,pt=i=>{const t=i/n;return new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t)};
  for(let i=0;i<n;i++){const p=pt(i),q=pt(i+1),d=q.clone().sub(p),l=d.length();eul.setFromQuaternion(qua.setFromUnitVectors(v3.set(0,1,0),d.normalize()));geo('flat',G.wire,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,col,.025,l,.025,eul.x,eul.y,eul.z)}
  if(HSH(a[0],a[2],9)<.25){const p=pt(3);for(const k of[-.12,.12]){geo('flat',G.cyl,p.x+k,p.y-.25,p.z,'#e8e2d6',.008,.5,.008);cube(p.x+k,p.y-.62,p.z,.14,.12,.3,'#f4f0e8')}}}
function litter(x,z){const k=HSH(x,z,5);if(k<.3)geo('flat',G.ico,x,.2,z,'#ece6d8',.09,.07,.09,k*9,k*7);else if(k<.5)geo('flat',G.cyl,x,.22,z,pick2(['#c8322f','#c9ccd6','#2f8a55']),.05,.16,.05,1.571,k*20,0);
  else if(k<.7)flat('flat',x-.2,z-.15,x+.2,z+.15,.18,1,'#ddd2bc');else{geo('flat',G.bol,x,.36,z,'#201d25',.32,.3,.3,0,k*9);geo('flat',G.bol,x+.38,.31,z+.2,'#2b2833',.25,.25,.25,0,k*17)}}
// Puestos de vereda, de frente a la calle (+z), 2.2 de largo y .9 de fondo: la estructura es sólida y baja y se ve siempre; la mercadería es detalle (DET).
function stall(a,b,t,c){const L=(dl,dz,y,sl,sz,h,col,m)=>cube(a+dl,y,b+dz,sl,h,sz,col,m),D=f=>{DET=1;f();DET=0},C=['#c8322f','#ffd23f','#2f6fc4','#3f9a55','#ff7ab0','#ff8a2a','#f4f0e8'],hc=k=>hpick(C,a+k,b,k),legs=()=>{for(const p of[-1,1])for(const q of[-.38,.38])L(p,q,.15,.08,.08,.6,'#3a3340')};
  if(t=='kiosco'){L(0,0,.15,2.2,.9,2.3,c);L(0,.1,2.45,2.5,1.2,.14,'#ffd23f');L(0,.46,1,1.8,.02,.85,'#ffe6ad','glow');L(0,.52,.9,2,.2,.08,'#8a5a36');poster('x',a+1.1,b,0);D(()=>{for(let k=0;k<6;k++)L(-.8+k*.32,.52,.98,.2,.16,.14+HSH(a,k)*.12,hc(k))})}
  else if(t=='diarios'){L(0,-.05,.15,2.2,.8,1.6,'#2f6a4a');L(0,.05,1.95,2.4,1,.1,'#1f4a34');poster('x',a+1.1,b,1);for(let k=0;k<3;k++)L(0,.42-k*.1,.45+k*.42,2,.14,.06,'#1f4a34');D(()=>{for(let k=0;k<3;k++)for(let m=0;m<6;m++)L(-.85+m*.34,.4-k*.1,.51+k*.42,.26,.03,.34,hc(k*6+m))})}
  else if(t=='fruta'){legs();L(0,0,.75,2.2,.9,.08,'#8a5a36');for(const p of[-1.05,1.05])L(p,-.4,.83,.06,.06,1.6,'#3a3340');for(let k=0;k<4;k++)L(-.825+k*.55,-.05,2.43,.55,1.1,.06,k%2?'#f4f0e8':c);
    D(()=>{for(let k=0;k<3;k++){L(-.7+k*.7,0,.83,.62,.7,.2,'#b8864a');const fc=hpick(['#ff8a2a','#c8322f','#ffe04a','#6fbf4a'],a,b,k);for(const[p,q]of[[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]])geo('flat',G.sph,a-.7+k*.7+p,1.12,b+q,fc,.13,.12,.13)}L(1,.46,.85,.3,.02,.2,'#f4f0e8')})}
  else if(t=='choripan'){L(0,0,.4,1.8,.8,.8,c);L(0,0,1.2,1.7,.7,.06,'#2b2631');for(const p of[-.6,.6])geo('flat',G.cyl,a+p,.3,b,'#17131c',.3,.9,.3,1.571,0,0);L(.8,-.3,1.2,.06,.06,1.6,'#3a3340');geo('flat',G.cone,a+.8,3.05,b-.3,'#ffd23f',1.3,.5,1.3);
    D(()=>{L(0,0,1.26,1.5,.5,.02,'#ff6a2a','glow');for(let k=0;k<4;k++)geo('flat',G.cyl,a-.5+k*.33,1.34,b,'#8a3a22',.07,.5,.07,1.571,0,0);L(.6,.25,1.26,.45,.28,.12,'#e8b070')})}
  else if(t=='flores'){L(0,-.2,.15,2.2,.5,.5,'#5a4a42');L(0,.2,.15,2.2,.4,.3,'#5a4a42');L(0,-.42,.65,2.2,.06,1.2,c);D(()=>{for(let k=0;k<10;k++){const px=-.9+k%5*.45,r=k<5?-.2:.2,y=k<5?.65:.45;geo('flat',G.cyl,a+px,y+.12,b+r,'#c9ccd6',.13,.25,.13);geo('flat',G.ico,a+px,y+.42,b+r,hc(k),.2,.18,.2)}})}
  else{legs();L(0,0,.75,2.2,.9,.06,c);L(0,.46,.25,2.2,.02,.56,c);for(const p of[-1.05,1.05])L(p,-.42,.81,.06,.06,1.3,'#3a3340');L(0,-.42,2.05,2.2,.06,.06,'#3a3340');
    D(()=>{for(let k=0;k<4;k++){geo('flat',G.cyl,a-.8+k*.4,.9,b+.1,hc(k),.09,.18,.09);geo('flat',G.cyl,a-.76+k*.4,1.05,b+.1,'#c9ccd6',.012,.2,.012)}L(.6,-.1,.81,.6,.5,.12,'#c8322f');for(let k=0;k<5;k++)L(-.8+k*.4,-.42,1.6,.14,.04,.42,hc(k+4))})}
  solid(a-1.1,b-.45,a+1.1,b+.45,1);W.stalls.push({x0:a-1.1,z0:b-.45,x1:a+1.1,z1:b+.45,t,zone:zoneAt(a,b)})}
// Vereda de una manzana (con DET puesto): charcos en el cordón, calcomanías en el farol de la esquina y, en edificios, bolsas junto al tacho.
function dress(x,z,bld){const h=k=>HSH(x,z,40+k);
  for(const[px,pz,r]of[[x+13.4+h(0)*2.4,z-9+h(1)*18,.7+h(2)*.6],[x-9+h(3)*18,z+13.6+h(4)*2,.6+h(5)*.7]])geo('water',G.cha,px,.012,pz,'#c8d8e8',r*1.1,1,r*.7,0,h(6)*3,0);
  if(h(7)<.5)geo('water',G.cha,x-10.8,.162,z-4+h(8)*8,'#c8d8e8',.5,1,.34);
  for(let k=0;k<4;k++){const c=hpick(['#ff7ab0','#ffd23f','#25a08e','#f4f0e8','#2f6fc4'],x,z,50+k);k%2?cube(x+11.3,1.1+k*.24,z+11.37,.12,.14,.01,c):cube(x+11.37,1.1+k*.24,z+11.3,.01,.14,.12,c)}
  if(!bld)return;for(const[bx,bz]of[[x-8.6,z+11.55],[x+11.55,z+9.2]])for(let k=0;k<2+(h(bx)*2|0);k++)geo('flat',G.bol,bx+(k%2?.42:-.1),.36,bz+(k>1?.38:0),k==2?'#3f6a50':'#201d25',.32,.31,.3,0,k*2.1,0)}
function poster(f,w,p,k){const[x,z]=onFace(f,w,p,.04+k*.004),i=(HSH(x,z,k)*8)|0,u=i%4*.25,v=i<4?.5:0,uv=[[u,v],[u+.25,v],[u+.25,v+.5],[u,v+.5]],y=.85+HSH(z,x,k)*.25,h=1.05,ww=.7;
  f=='x'?quad('poster',[x,y,z+ww/2],[x,y,z-ww/2],[x,y+h,z-ww/2],[x,y+h,z+ww/2],[1,0,0],uv):quad('poster',[x-ww/2,y,z],[x+ww/2,y,z],[x+ww/2,y+h,z],[x-ww/2,y+h,z],[0,0,1],uv)}
const nameSign=(i,x,y,z,f,w=5,h=1.25)=>{const v=1-(i+1)/4,uv=[[0,v],[1,v],[1,v+.25],[0,v+.25]];f=='x'?quad('name',[x,y,z+w/2],[x,y,z-w/2],[x,y+h,z-w/2],[x,y+h,z+w/2],[1,0,0],uv):quad('name',[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],[0,0,1],uv)};
// pared pintable: lugar en la pared y hacia dónde mira
const wall=(x,z,ax)=>W.walls.push({x,z,ax,zone:zoneAt(x+(ax=='x'?2:0),z+(ax=='z'?2:0)),id:'w'+Math.round(x)+'_'+Math.round(z)});

// Paleta de cada barrio: colores de frente (TINT) y de vereda (WALK), bien distintos entre barrios para que se sepa dónde se está.
const TINT={centro:['#d8dce6','#c0c8d8','#e6e2da','#aab4c8','#cfd3dc'],nueva:['#e8866a','#d0644e','#f4e2d0','#e0a080'],guemes:['#ffd27a','#8fd8c8','#ff9d86','#c9e08a','#e8b8dc'],alberdi:['#7cb8ec','#f4f4ee','#a8d4f4','#5c9ce0'],cuartel:['#c9cfae','#b4b89c','#dcd6bc'],obs:['#e8c9a0','#d8a27a','#f2e2c0','#b8c8a0'],altalb:['#8aa8e8','#e8e0d0','#b0c8f0','#7090d0'],alta:['#f0c050','#e8a040','#f4d890','#d88a30'],vicente:['#e86a58','#f4a888','#d04c44','#f4c8a0'],cerro:['#ffffff','#d0f0dc','#b8e8d0','#eef8f0'],uni:['#fff','#ffe8c8','#e8e0d8'],libertador:['#e89a5a','#f0d0a0','#7ab8a8','#d87a4a','#e8e0c8'],sancarlos:['#e8ecf4','#c8d4e4','#f4ead8','#d8c8b8','#b8c8d8'],jardin:['#f4f0e0','#c8e0b0','#f0b8a0','#a8c8b8']};
const WALK={centro:'#b8bcc8',nueva:'#e0b0a0',guemes:'#e6b894',alberdi:'#a8c8e0',cuartel:'#c0c0a0',obs:'#e0c8a0',altalb:'#b0c0e8',alta:'#e8cc78',vicente:'#e09a88',cerro:'#c8e8d0',uni:'#e8dcc8',libertador:'#d8a878',jardin:'#c0dcb0',sancarlos:'#c0ccd8'};
// Puestos de vereda por barrio: probabilidad por manzana, tipos y colores.
const STALL={centro:[.5,['diarios','kiosco','flores'],['#2f6fc4','#c8322f']],nueva:[.45,['kiosco','flores','kiosco'],['#17131c','#c8609a']],guemes:[.8,['feria','feria','choripan','flores'],['#6b3fa0','#25a08e','#ff7ab0']],
  alberdi:[.6,['choripan','fruta','kiosco'],['#2f6fc4','#e8e2d6']],altalb:[.5,['fruta','choripan'],['#2f6fc4']],alta:[.6,['fruta','kiosco','diarios'],['#d8562c','#e8b92f']],obs:[.4,['fruta','kiosco'],['#d8562c']],
  vicente:[.65,['fruta','choripan','kiosco'],['#c8322f','#e8b92f']],libertador:[.7,['feria','choripan','fruta'],['#d8562c','#e8b92f']],sancarlos:[.25,['flores','kiosco'],['#2f6fc4']],jardin:[.35,['flores','kiosco'],['#25a08e']],cerro:[.3,['flores','diarios'],['#25a08e']],uni:[.3,['diarios','kiosco'],['#2f6fc4']]};
// Carácter de cada barrio en sus fachadas: la probabilidad de cada detalle y de qué tipo o color.
// bal: tipo de balcón; ne y mu: los neones y murales que le tocan (índices de sus atlas); tk: tanques de agua; vc: luz de las vidrieras.
const STY={
  centro:{awn:.8,aw:['#c8322f','#2f6fc4','#e8b92f'],bal:'hierro',balP:.55,ac:.3,neon:.55,ne:[0,4,6,2],mur:.3,mu:[0,1,7,6],tank:.45,tk:['hormigon','negro'],cab:.4,vit:.75,vc:['#e0a050','#d8b070']},
  nueva:{awn:.25,aw:['#17131c','#e8e2d6'],bal:'vidrio',balP:.7,ac:.6,neon:.9,ne:[1,3,5,2],mur:.55,mu:[3,5,4,6],tank:.25,tk:['celeste'],cab:.1,vit:.9,vc:['#4a9ad0','#c8609a','#d8a860']},
  alberdi:{awn:.55,aw:['#25a08e','#d8562c','#e8b92f'],bal:'ropa',balP:.65,ac:.5,neon:.25,ne:[7,3,6],mur:.8,mu:[2,4,7,0],tank:.9,tk:['negro','celeste'],cab:.95,vit:.3,vc:['#d89040']},
  guemes:{awn:.9,aw:['#ff7ab0','#25a08e','#e8b92f','#6b3fa0'],bal:'hierro',balP:.6,ac:.4,neon:.8,ne:[1,4,5,3],mur:.85,mu:[1,3,4,6],tank:.5,tk:['negro'],cab:.6,vit:.7,vc:['#d89040','#c8609a']},
  alta:{awn:.7,aw:['#d8562c','#c8322f','#e8e2d6'],bal:'hierro',balP:.45,ac:.7,neon:.3,ne:[7,0,4],mur:.35,mu:[0,7,2],tank:.85,tk:['hormigon','negro'],cab:.7,vit:.5,vc:['#d89040','#d8b070']},
  vicente:{awn:.45,aw:['#2f6fc4','#e8b92f','#c8322f'],bal:'ropa',balP:.6,ac:.75,neon:.35,ne:[7,6,3],mur:.7,mu:[4,2,3,6],tank:.95,tk:['negro'],cab:1,vit:.3,vc:['#d89040']},
  cuartel:{awn:.15,aw:['#5d6a60'],bal:'baranda',balP:.3,ac:.4,neon:.1,ne:[0],mur:.1,mu:[5],tank:.6,tk:['hormigon'],cab:.3,vit:.15,vc:['#c8b080']},
  cerro:{awn:.6,aw:['#25a08e','#e8e2d6'],bal:'vidrio',balP:.6,ac:.35,neon:.15,ne:[4],mur:.15,mu:[5,1],tank:.3,tk:['celeste'],cab:.15,vit:.7,vc:['#d8c090']}};
STY.libertador=STY.vicente;STY.jardin=STY.sancarlos=STY.cerro;STY.altalb=STY.alberdi;STY.obs=STY.alta;STY.uni=STY.cerro;
const LOWZ=['sancarlos','libertador','jardin','guemes','alberdi','obs','altalb','vicente','cerro'],CASA=['cuartel','alta',...LOWZ];
function buildings(cx,cz,zone){
  const tall=zone=='nueva',low=LOWZ.includes(zone),mats=tall?['brick','modern','brick']:zone=='uni'?['piedra']:CASA.includes(zone)?['casa','colonial']:['centro','deco','colonial'];
  for(const a of[-1,1])for(const b of[-1,1]){
    const x0=cx+(a<0?-10:0),z0=cz+(b<0?-10:0),front=a>0||b>0;
    let h=tall?5+(RND()*4|0):low?1+(RND()*2|0):zone=='cuartel'||zone=='alta'||zone=='uni'?1+(RND()*2|0):1+(RND()*3|0);
    if(a>0&&b>0&&!low)h=Math.max(1,h-1);
    const col=pick2(TINT[zone]||TINT.centro),y=3.4+h*3,mat=hpick(mats,x0,z0,1),S=STY[zone]||STY.centro;
    box('shop',x0,z0,x0+10,z0+10,.15,3.55,10,3.4,col,null);box(mat,x0,z0,x0+10,z0+10,3.55,y,10,12,col,low?'#d9785a':pick2(['#9a93a8','#b98f78','#8b9aa0']));
    box('flat',x0-.15,z0-.15,x0+10.15,z0+10.15,3.4,3.62,1,1,'#3a3340',null);
    for(const[p,q,r,s]of[[x0,z0,x0+10,z0+.3],[x0,z0+9.7,x0+10,z0+10],[x0,z0,x0+.3,z0+10],[x0+9.7,z0,x0+10,z0+10]])box('flat',p,q,r,s,y,y+.6,1,1,col);Ciu.frente(x0,z0,y,zone,col);
    if(RND()<.6){geo('flat',G.cyl,x0+3+RND()*4,y+1,z0+3+RND()*4,pick2(['#5d6a7c','#8a8790','#a05a3c']),.9,1.5,.9)}
    for(let q=0;q<2;q++){const a=x0+1.5+RND()*7,b=z0+1.5+RND()*7;cube(a,y,b,1,.6,.7,'#c9ccd6');cube(a,y+.6,b,.6,.06,.5,'#5b5563')}
    if(RND()<.35){const b=z0+2+RND()*5;for(const q of[1.2,8.8])cube(x0+q,y,b,.1,1.5,.1,'#3a3340');for(let q=0;q<5;q++)cube(x0+2+q*1.4,y+.65,b,.9,.8,.05,pick2(['#c8322f','#e8b92f','#fff3dc','#2f6fc4','#25a08e']))}
    if(RND()<.5)cube(x0+2+RND()*6,y,z0+2+RND()*6,2.4,1.7,2.4,'#6b6068');
    if(HSH(x0,z0,22)<S.tank){DET=1;tank(x0+5.5,y,z0+5.5,hpick(S.tk,x0,z0,23));if(HSH(z0,x0,22)<S.tank*.5)tank(x0+2.4,y,z0+5.5,hpick(S.tk,z0,x0,23));DET=0}
    if(b>0&&RND()<.8)sign(RND()*12|0,x0+5,3.7,z0+10.12,'z');
    if(a>0&&RND()<.8)sign(RND()*12|0,x0+10.12,3.7,z0+5,'x');
    // las dos caras que se ven: afiches o vidrieras abajo (más adelante), mural y neón siempre; balcones, aires, toldos, cables y basura solo de Media para arriba.
    // Cuánto de cada cosa y de qué tipo lo dice el barrio (STY). El mural ocupa media cara, y ahí no van balcones ni aires.
    for(const f of[a>0?'x':0,b>0?'z':0]){if(!f)continue;const w=f=='x'?x0+10:z0+10,o=f=='x'?z0:x0,mu=HSH(w,o,13)<S.mur?(HSH(o,w,13)<.5?0:1):-1,inM=p=>mu>=0&&(p-o<5)==(mu==0),at=(p,y)=>{const[x,z]=onFace(f,w,p,.2);return[x,y,z]};
      W.spots.push([f,w,o+1.6,S,o+(f=='x'?2.87:1.74)],[f,w,o+8.4,S,o+(f=='x'?8.26:7.13)]);
      if(mu>=0)mural(f,w,o+.6+mu*4.4,o+5+mu*4.4,3.75,3.2+Math.min(h,4)*3,hpick(S.mu,w,o,14));
      if(HSH(o,w,15)<S.neon)blade(f,w,o+(mu==0?9.3:.7),hpick(S.ne,w,o,16),h);
      DET=1;
      if(HSH(w,o,2)<S.awn)awning(f,w,o+4.45,hpick(S.aw,w,o,4));
      if(mat!='piedra')for(let r=1;r<=h;r++)for(const q of[2.4,7.6])if(!inM(o+q)&&HSH(w+r,o+q,6)<S.balP)balcony(f,w,o+q,3.55+(r-1)*3+.38,hpick(['#3a3340','#cfc6ba','#8a6a5a'],w,o+r,7),S.bal);
      for(let r=0;r<h;r++)if(HSH(w,o+r,8)<S.ac){const p=o+1+HSH(o,w,r)*8;if(inM(p))continue;const[x,z]=onFace(f,w,p,.22),[gx,gz]=onFace(f,w,p,.46);cube(x,4.4+r*3,z,f=='x'?.45:.75,.5,f=='x'?.75:.45,'#c9ccd6');geo('flat',G.cyl,gx,4.65+r*3,gz,'#3a3340',.17,.02,.17,f=='z'?1.571:0,0,f=='x'?1.571:0)}
      for(let r=1;r<=Math.min(h,2);r++)if(HSH(w+r,o,21)<S.cab){const y=3.4+r*3-.25;cable(at(o+.2,y),at(o+9.8,y-.2),.35)}
      for(let q=0;q<3;q++){const[x,z]=onFace(f,w,o+1+HSH(w,o,10+q)*8,.7+HSH(o,w,q)*1.1);litter(x,z)}DET=0}
  }
  solid(cx-10,cz-10,cx+10,cz+10);
}
// Un ambiente al que se entra. gaps: {s:lado, c:centro, t:'d' puerta | 'w' ventana}
function room(x0,z0,x1,z1,o){const T0=.3,H=3.3,R0={x0,z0,x1,z1,...o,id:W.rooms.length};W.rooms.push(R0);flat(typeof Int3!='undefined'?Int3.piso(o):'walk',x0,z0,x1,z1,.17,2.4,o.floor||'#c89a6a');
  for(const sd of['n','s','w','e']){const hz=sd=='n'||sd=='s',a0=hz?x0:z0,a1=hz?x1:z1,f=sd=='n'?z0:sd=='s'?z1-T0:sd=='w'?x0:x1-T0,B4=(p,q,y0,y1,c)=>hz?box('flat',p,f,q,f+T0,y0,y1,1,1,c||o.col,c||o.col):box('flat',f,p,f+T0,q,y0,y1,1,1,c||o.col,c||o.col),Z4=(p,q)=>{if(q-p>.2&&typeof Int3!='undefined')Int3.zocalo(sd,hz,f,p,q,T0,o)},S4=(p,q)=>{const L=hz?{x0:p,z0:f,x1:q,z1:f+T0,h:H+.1}:{x0:f,z0:p,x1:f+T0,z1:q,h:H+.1};W.solids.push(L);return L};
    let p=a0;for(const g of o.gaps.filter(g=>g.s==sd).sort((a,b)=>a.c-b.c)){const w=g.t=='d'?1.8:1.7,l=g.c-w/2,h=g.c+w/2;B4(p,l,.1,H);Z4(p,l);S4(p,l);p=h;const X=hz?g.c:f+T0/2,Z=hz?f+T0/2:g.c;
      if(g.t=='d'){B4(l,h,2.65,H);const d={x:X,z:Z,hz,open:o.open?1:0,lock:o.lock?1:0,col:o.door||'#6a3f2a',r:R0,i:W.doors.length};d.so=S4(l,h);d.so.off=d.open;W.doors.push(d)}
      else{B4(l,h,.1,1.15);Z4(l,h);B4(l,h,2.35,H);S4(l,h);W.glass.push({x:X,z:Z,hz,r:R0,w,lit:o.lit,i:W.glass.length})}}
    B4(p,a1,.1,H);Z4(p,a1);S4(p,a1)}
  box('roof',x0-.35,z0-.35,x1+.35,z1+.35,H,H+.3,5,5,o.roof||'#b8624a',o.roof||'#b8624a');return R0}
const stash=(x,z,k,w,h,d,c)=>{cube(x,.17,z,w,h,d,c);solid(x-w/2,z-d/2,x+w/2,z+d/2,1);W.loot.push({x,z,k,id:'l'+Math.round(x*10)+'_'+Math.round(z*10)})};
function house(x0,z0,door,zone){const x1=x0+9,z1=z0+9,col=pick2(TINT[zone]||TINT.alberdi),lit=RND()<.5;
  room(x0,z0,x1,z1,{col,lit,lock:RND()<.7,k:'casa',roof:pick2(['#b8624a','#a07058','#8a7a78']),floor:pick2(['#c89a6a','#b8a890','#a88a78']),door:pick2(['#6a3f2a','#2f5a4a','#3a4a6a']),gaps:[{s:door,c:door=='e'?z0+6.5:x0+2.5,t:'d'},{s:'s',c:x0+(door=='s'?6.5:4.5),t:'w'},{s:'e',c:z0+(door=='e'?2.5:4.5),t:'w'},{s:'n',c:x0+6.5,t:'w'}]});
  stash(x0+1,z0+.9,'heladera',.9,1.9,.8,'#e8e8ee');cube(x0+2.9,.17,z0+.8,2.6,.95,.8,'#b8b0a8');cube(x0+2.9,1.12,z0+.8,2.7,.07,.9,'#4a4048');solid(x0+1.6,z0+.3,x0+4.2,z0+1.2,1);
  stash(x1-.8,z0+3.4,'ropero',.8,2.1,1.8,'#7a5236');cube(x1-1.7,.17,z0+1.4,2,.5,1.5,'#7a5236');cube(x1-1.7,.67,z0+1.4,1.9,.16,1.4,pick2(['#c8322f','#2f6fc4','#3f9a55','#e8b92f']));cube(x1-.95,.8,z0+1.4,.5,.14,1,'#fff');solid(x1-2.7,z0+.7,x1-.7,z0+2.1,1);
  set4(x0+3.4,z0+4.9,'#8a5a36','#5a4a42');stash(x0+.8,z0+6.6,'cajonera',.8,1,1.6,'#8a6a4a');cube(x0+.8,1.17,z0+6.6,.3,.7,1.1,'#17131c');cube(x0+.97,1.25,z0+6.6,.05,.55,.95,'#8fc8ff','glow');
  if(lit)geo('glow',G.sph,x0+4.5,2.9,z0+4.5,'#ffe0a0',.18,.12,.18);flatUV('pool',x0+.4,z0+.4,x1-.4,z1-.4,.2,lit?'#ffc880':'#5a5a80');
  const S=STY[zone]||STY.centro;if(HSH(x0,z0,22)<S.tank){DET=1;tank(x0+5.5,3.6,z0+5.5,hpick(S.tk,x0,z0,23));DET=0}}
function houses(cx,cz,zone){house(cx-10,cz-10,'s',zone);house(cx+1,cz-10,'e',zone);house(cx-10,cz+1,'s',zone);house(cx+1,cz+1,RND()<.5?'s':'e',zone);lamp(cx+11.3,cz+11.3);lamp(cx+11.3,cz-.4);tree(cx-11.2,cz+.2,.6)}
// Galpón del club Alma de Diamante: de afuera es chapa, luces y cola; adentro se entra por la puerta (lugares.js)
function galponC(x,z){flat('walk',x-12,z-12,x+12,z+12,.15,3,'#8a80a8');W.safe.push([x-13,z-13,x+13,z+13]);box('flat',x-11,z-11,x+11,z+10.4,.1,6,1,1,'#3a3450','#2a2438');solid(x-11,z-11,x+11,z+10.4);for(let i=0;i<22;i++)cube(x-10.5+i,.2,z+10.45,.12,5.6,.08,'#4a4468');for(let i=0;i<6;i++)cube(x-9+i*3.6,6,z-1,1.4,.7,9,'#4a4468');for(const y of[1,5.6])cube(x,y,z+10.5,21.6,.12,.06,y>3?'#7fd8ff':'#ff3fa4','glow');for(const a of[-8.5,8.5]){cube(x+a,.15,z+11.2,.12,1,1.4,'#c9ccd6');geo('glow',G.sph,x+a,6.4,z+10.2,'#ff3fa4',.3,.3,.3)}lamp(x+11.3,z+11.3,'#7fd8ff');lamp(x-11.3,z+11.3,'#ff5ab0')}
function bar(b){const cx=b.i*B,cz=b.j*B,x0=cx-11,z0=cz-11,x1=cx+5,z1=cz+3;flat('walk',cx-12,cz-12,cx+12,cz+12,.15,3,'#e0b088');W.safe.push([cx-13,cz-13,cx+13,cz+13]);
  room(x0,z0,x1,z1,{k:b.club?'club':'bar',n:b.n,col:b.c,open:1,lit:1,floor:b.club?'#4a3a5a':'#a8744a',roof:'#4a3a42',door:'#3a2418',gaps:[{s:'s',c:cx-2.5,t:'d'},{s:'e',c:cz-4.5,t:'d'},{s:'s',c:cx-7.5,t:'w'},{s:'s',c:cx+2.5,t:'w'},{s:'e',c:cz+.5,t:'w'}]});
  cube(cx-4,.17,cz-8.2,9,1.05,.9,'#5a3422');cube(cx-4,1.22,cz-8.2,9.3,.1,1.2,'#8a5a36');solid(cx-8.6,cz-8.7,cx+.6,cz-7.6,1);cube(cx-4,.17,cz-10.3,9,2.7,.5,'#3a2418');for(let q=0;q<22;q++)cube(cx-8.2+q%11*.82,1.1+(q>10?.8:0),cz-9.98,.2,.5,.2,pick2(['#ffc24a','#8fe07a','#ff7a5a','#7ac8ff','#fff0c0']),'glow');
  for(let q=0;q<5;q++){geo('flat',G.cyl,cx-7.6+q*1.8,.5,cz-6.8,'#2b2631',.06,.7,.06);geo('flat',G.cyl,cx-7.6+q*1.8,.88,cz-6.8,'#c8322f',.27,.12,.27);seat(cx-7.6+q*1.8,cz-6.8,3.14,.75)}
  if(b.club){for(let q=0;q<16;q++)cube(cx-7.5+q%4*1.7,.18,cz-4.4+(q>>2)*1.5,1.6,.04,1.4,pick2(['#ff3fa4','#25d0b5','#ffd23f','#6b7bff']),'glow');geo('glow',G.ico,cx-5,2.8,cz-2,'#e8f0ff',.4,.4,.4);set4(cx+2.5,cz-1.2,'#2b2631','#c44a8c')}
  else{set4(cx-8,cz-3,'#6a4a32');set4(cx-3.6,cz-3.4,'#6a4a32');set4(cx-8,cz+.6,'#6a4a32');cube(cx+2.6,.17,cz-1.5,1.6,.85,2.8,'#5a3422');cube(cx+2.6,1.02,cz-1.5,1.4,.06,2.6,'#2f8a55');solid(cx+1.7,cz-3,cx+3.5,cz,1);cube(cx+4,.17,cz-9.8,1.1,1.9,.8,'#c8322f');cube(cx+4,1,cz-9.38,.8,.8,.05,'#ffd23f','glow')}
  flatUV('pool',x0,z0,x1,z1,.21,b.club?'#ff7ad0':'#ffb060');
  for(const[a,c]of[[-8,7.2],[-2.5,8],[3.5,7.2],[8.7,-7],[8.7,-1.5],[9,4]]){set4(cx+a,cz+c,'#8a5a36','#c8322f');geo('flat',G.cyl,cx+a,1.9,cz+c,'#e8e2d6',.04,1.8,.04);geo('flat',G.cone,cx+a,2.95,cz+c,b.c,1.5,.6,1.5)}
  const si=W.signs.length?W.barSign(b.n):0;sign2(si,cx-3,3.75,cz+3.5,6.4,2.1);for(let q=0;q<=12;q++)geo('glow',G.sph,cx-11+q*1.85,4.2-Math.sin(q/12*3.14)*.7,cz+10.5,pick2(['#ffcf7a','#ff7ab0','#7fd8ff']),.12,.12,.12);lamp(cx+11.3,cz+11.3);lamp(cx-11.3,cz+11)}
const sign2=(i,x,y,z,w,h)=>{const v=1-(i+1)/8;quad('sign2',[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],[0,0,1],[[0,v],[1,v],[1,v+.125],[0,v+.125]])};
const isRoadCell=(i,j)=>{const z=zoneAt(i*B,j*B);return z!='parque'&&z!='costanera'&&!Mundo.ab(z)};

function buildWorld(scene){
  makeMats();Manejo.init();
  const NB={}; // manzanas especiales
  NB['0,0']=()=>{ // Plaza San Martín
    flat('walk',-12,-12,12,12,.16,3,'#d8c8b4');for(const a of[-1,1])for(const b of[-1,1])flat('grass',Math.min(a*3.6,a*10),Math.min(b*3.6,b*10),Math.max(a*3.6,a*10),Math.max(b*3.6,b*10),.2,6);
    for(const[x,z]of[[-9,-9],[9,-9],[-9,9],[9,9],[-5,-9],[9,-5]])tree(x,z,.95,pick2(['#a86fc0','#8f62b4','#4c8048']));
    cube(0,.16,0,3.6,.4,3.6,'#a49a92');cube(0,.5,0,2.2,2.6,1.5,'#c7bcae');solid(-1.8,-1.8,1.8,1.8);
    const br='#4f6b58';geo('flat',G.sph,0,4.1,0,br,1.05,.5,.42);for(const[x,z]of[[-.7,-.2],[-.7,.2],[.6,-.2],[.6,.2]])geo('flat',G.cyl,x,3.5,z,br,.1,.9,.1);geo('flat',G.cyl,1,4.6,0,br,.2,.9,.18,0,0,-.6);geo('flat',G.sph,1.35,5,0,br,.36,.2,.16);geo('flat',G.cyl,0,4.9,0,br,.24,.9,.2);geo('flat',G.sph,0,5.5,0,br,.2,.22,.2);geo('flat',G.cyl,.4,5.3,.2,br,.07,1.1,.07,0,0,-1);
    bench(-4,-3,1);bench(4,3,1);bench(-3,4);bench(3,-4);for(const[x,z]of[[-11,0],[11,0],[0,-11],[0,11],[-3,-3]])lamp(x,z)};
  NB['-1,0']=()=>{ // Catedral y Cabildo, frente a la plaza
    const x=-32,c='#fff';flat('walk',x-12,-12,x+12,12,.15,3);
    box('piedra',x-9,-10,x+8,0,.15,9,10,12,c,'#a08a6c');box('piedra',x+4,-10,x+9,-7,.15,12,10,12,c);box('piedra',x+4,-3,x+9,0,.15,12,10,12,c);
    for(const z of[-8.5,-1.5]){geo('flat',G.dome,x+6.5,12,z,'#d9c39c',1.5,1.7,1.5);geo('flat',G.cone,x+6.5,14.2,z,'#d9c39c',.2,1.4,.2)}
    geo('piedra',G.cyl,x-3,10.2,-5,c,3.6,2.6,3.6);geo('flat',G.dome,x-3,11.5,-5,'#cdb48a',3.7,3.6,3.7);geo('flat',G.cyl,x-3,15.6,-5,'#cdb48a',.6,1.4,.6);geo('flat',G.cone,x-3,16.9,-5,'#cdb48a',.7,1.2,.7);
    cube(x+9.05,.15,-5,.2,4,2.4,'#3d2a22');cube(x+9.1,4.6,-5,.15,1.8,1.8,'#ffcf7a','glow');
    box('piedra',x-9,1,x+7,10,4,8,10,12,'#fff','#a0604a');box('piedra',x-9,1,x+4.5,10,.15,4,10,12,'#d8ccba',null);
    for(let i=0;i<6;i++)cube(x+6.7,.15,1.4+i*1.68,.6,3.9,.6,'#e8dcc6');for(let i=0;i<5;i++)geo('glow',G.sph,x+5.4,3.2,2.2+i*1.68,'#ffcf7a',.15,.15,.15);
    // frontón, portal en arco, campanarios con campana y los arcos de la recova del Cabildo
    geo('flat',G.tri,x+8.15,9.75,-5,'#f0e6d2',1.5,.3,2.3,0,0,1.571);geo('flat',G.arc,x+9.14,4.15,-5,'#e8dcc6',1.25,1.25,1.6,0,1.571,0);for(const q of[-6.6,-3.4])cube(x+9.1,.15,q,.4,4.3,.4,'#e8dcc6');
    nameSign(0,x+8.06,6.6,-5,'x',3.4,.85);
    for(const[q,fz]of[[-8.5,0],[-1.5,0],[-1.5,1]]){const bx=fz?x+6.5:x+9.04,bz=fz?.04:q;cube(bx,9.3,bz,fz?1.3:.06,1.9,fz?.06:1.3,'#2a1e1a');geo('flat',G.arc,bx,11.2,bz,'#e8dcc6',.65,.65,.65,0,fz?0:1.571,0);geo('glow',G.cone,fz?bx:bx-.3,10.1,fz?bz-.3:bz,'#ffcf7a',.4,.6,.4)}
    for(let i=0;i<5;i++)geo('flat',G.arc,x+6.7,3.2,1.4+(i+.5)*1.68,'#e8dcc6',.84,.84,2.2,0,1.571,0);
    solid(x-9,-10,x+9,0);solid(x-9,1,x+7.2,10)};
  NB['0,3']=()=>{ // Paseo del Buen Pastor
    const z=96;flat('walk',-12,z-12,12,z+12,.16,3,'#e0b8a0');cube(0,.16,z,9,.5,5,'#c8b8a8');flat('water',-4.2,z-2.2,4.2,z+2.2,.7,6);W.fount=[0,z];solid(-4.6,z-2.6,4.6,z+2.6,1);
    box('piedra',-10,z-10,10,z-7,.15,5,10,12,'#ffc8a8','#8a4a3a');solid(-10,z-10,10,z-7);for(const x of[-10,-5,5,10])lamp(x,z+8);
    // la capilla: torre de ladrillo rosado con aguja, rosetón y ventanales en arco; los chorros que bailan están en life.js
    box('piedra',5.2,z-9.8,7.8,z-7.2,5,12,10,12,'#f0a890',null);geo('flat',G.cone,6.5,14.2,z-8.5,'#7a4a52',1.7,4.4,1.7);for(const[a,b]of[[5.3,-9.7],[7.7,-9.7],[5.3,-7.3],[7.7,-7.3]])geo('flat',G.cone,a,12.6,z+b,'#7a4a52',.25,1.2,.25);
    geo('glow',G.tor,6.5,10,z-7.12,'#ff9a6a',.6,.6,.6);geo('glow',G.sph,6.5,10,z-7.14,'#ffc36a',.45,.45,.05);
    for(let q=0;q<5;q++){cube(-8+q*2.6,1,z-6.97,.8,2,.06,'#ffcf7a','glow');geo('flat',G.arc,-8+q*2.6,3,z-6.95,'#fff0e0',.4,.4,.5)}nameSign(1,-2.8,3.55,z-6.94,'z',6,1.2);tree(-9,z+3,.8);tree(9,z+3,.8);tree(9,z-3,.8);bench(-3,z+6);bench(3,z+6)};
  NB['-1,3']=()=>{ // Capuchinos
    const x=-32,z=96;flat('walk',x-12,z-12,x+12,z+12,.15,3);box('piedra',x-9,z-6,x+5,z+6,.15,11,10,12,'#ffd8b8','#5d4450');
    for(const[q,h]of[[-5,17],[5,13]]){for(let k=0;k<h;k+=1)cube(x+7,.15+k,z+q,4,1,4,k%2?'#d8b48c':'#9c5a44');if(q<0){geo('flat',G.cone,x+7,h+3.2,z+q,'#6b5a72',2.2,6,2.2)}}
    cube(x+7,.15,z,3.6,12,6,'#c99a78');geo('glow',G.tor,x+8.9,8,z,'#ff8a5c',1.5,1.5,1.5,0,1.571);geo('glow',G.sph,x+8.85,8,z,'#ffc36a',.1,1.2,1.2);cube(x+8.85,.15,z,.2,4,2.6,'#2e1c1c');solid(x-9,z-7,x+9,z+7);lamp(x+11,z-9);lamp(x+11,z+9)};
  NB['-1,2']=()=>{ // Palacio de la esquina
    const x=-32,z=64;flat('walk',x-12,z-12,x+12,z+12,.15,3);box('shop',x-9,z-9,x+9,z+9,.15,3.55,10,3.4,'#ffe9c9',null);box('centro',x-9,z-9,x+9,z+9,3.55,10,10,12,'#ffdfb0','#7a6a72');for(const[a,b]of[[-7,-7],[7,-7],[-7,7],[7,7]]){box('piedra',x+a-2,z+b-2,x+a+2,z+b+2,10,12,10,12,'#ffe2b8');geo('flat',G.dome,x+a,12,z+b,'#6d8a84',2,2.2,2)}solid(x-9,z-9,x+9,z+9);lamp(x+11,z);lamp(x,z+11);wall(x+9.06,z+4,'x')};
  NB['-5,-1']=()=>estadio(1);
  NB['-2,-6']=()=>estadio(3);NB['5,9']=()=>estadio(2);
  NB['-4,3']=()=>{ // Paseo de Güemes: la juntada
    const x=-128,z=96;flat('walk',x-16,z-16,x+16,z+16,.16,3,'#e6b894');
    const loc=[[x+6,z-14,x+15,z-9,12,'#ffcf7a'],[x+6,z+9.5,x+15,z+14.5,13,'#b98cff'],[x-15,z+9.5,x-6,z+14.5,14,'#8fc2ff'],[x-15,z-14,x-6,z-9,15,'#ffb06a']];
    loc.forEach(([a,b,c,d,s,col],i)=>{box('casa',a,b,c,d,.15,i%2?6:5,10,12,col,'#7a4a3c');solid(a,b,c,d);if(b<z){sign(s,(a+c)/2,3.3,d+.12,'z',4.4,1.5);cube((a+c)/2,.15,d+.05,1.8,2.8,.2,'#ffd08a','glow')}else sign(s,(a+c)/2,i%2?6.8:5.8,b+.6,'z',5.4,1.9)});
    for(const[a,b]of[[8,-4],[12,-5],[9,0]]){geo('flat',G.cyl,x+a,.5,z+b,'#2b2631',.08,.8,.08);geo('flat',G.cyl,x+a,.95,z+b,'#c8322f',.7,.08,.7);solid(x+a-.6,z+b-.6,x+a+.6,z+b+.6,1);for(const[p,q]of[[1.1,0],[-1.1,0]])cube(x+a+p,.16,z+b+q,.5,.5,.5,'#8a5a36')}
    cube(x-9,.16,z+4,2.6,.8,1.5,'#7a5236');cube(x-9,.96,z+4,2.4,.08,1.3,'#3f9a55');solid(x-10.3,z+3.2,x-7.7,z+4.8,1);
    for(const[a,b,c]of[[-3,-6,'#ffb060'],[4,3,'#ff8ab8'],[-4,6,'#7fd8ff'],[13,3,'#ffb060'],[-13,0,'#ffb060']])lamp(x+a,z+b,c);tree(x-3,z+1,.9);box('casa',x-6,z-11,x+6,z-10,.15,6,10,12,'#cbb',null);solid(x-6,z-14,x+6,z-10);bench(x-12,z-3);bench(x+3,z+7);
    for(let i=0;i<=14;i++)for(const q of[-7,7]){const t=i/14;geo('glow',G.sph,x-15+30*t,5.6-Math.sin(t*3.14)*1.1,z+q,pick2(['#ffcf7a','#ff7ab0','#7fd8ff','#c8f58a']),.13,.13,.13)}};
  NB['-4,2']=()=>{ // Usados Don Cacho: lote de autos con oficinita y banderines; los autos están en cars.js
    const x=LOT.x,z=LOT.z;flat('walk',x-12,z-12,x+12,z+12,.15,3,'#d8c8b4');flat('road',x-10,z-6,x+10,z+7,.16,8);
    box('casa',x-10,z-11,x-2,z-7,.15,3.4,10,12,'#ffd27a','#7a4a3c');solid(x-10,z-11,x-2,z-7);cube(x-6,.15,z-6.95,1.4,2.4,.1,'#ffd08a','glow');
    for(const[,a,b]of LOT.show){cube(a,.16,b,2.6,.06,5.2,'#e8e2d6');solid(a-.95,b-2.5,a+.95,b+2.5,1)}
    for(const a of[-11,11])geo('flat',G.cyl,x+a,2.2,z+8,'#2b2631',.07,4.4,.07);for(let i=0;i<=14;i++){const t=i/14;geo('glow',G.sph,x-11+22*t,4.3-Math.sin(t*3.14)*.9,z+8,['#ffd23f','#c8322f','#2f6fc4','#25d0b5'][i%4],.14,.14,.14)}
    for(let k=0;k<3;k++)geo('flat',G.cyl,x+9,.35+k*.4,z-9,'#17131c',.45,.38,.45);solid(x+8.5,z-9.5,x+9.5,z-8.5,1);lamp(x+11,z-10);lamp(x-11,z-4)};
  NB['5,-1']=()=>{ // Cuartel ficticio
    const x=160,z=-32;flat('road',x-12,z-12,x+12,z+12,.12,8,'#b9b79a');box('casa',x-2,z-10,x+10,z-2,.15,8,10,12,'#a8ae86','#4c5038');solid(x-2,z-10,x+10,z-2);for(const[a,b]of[[-11,-11],[-11,11],[11,11]]){cube(x+a,.1,z+b,1.8,6,1.8,'#6b7050');cube(x+a,6,z+b,2.6,1.6,2.6,'#565b40');geo('glow',G.sph,x+a,6.8,z+b,'#fff0c0',.4,.4,.4);solid(x+a-1,z+b-1,x+a+1,z+b+1)}for(let i=0;i<5;i++)cube(x-8+i*1.3,.12,z+7,1.2,.8,.7,'#8a7f5c');solid(x-8.6,z+6.6,x-2.2,z+7.4,1);lamp(x-5,z);lamp(x+5,z+5)};

  NB['1,-5']=()=>{ // Plaza de la Estación
    const x=32,z=-160;flat('walk',x-12,z-12,x+12,z+12,.16,3,'#e0c8a0');box('piedra',x-11,z-11,x+11,z-5,.15,7,10,12,'#ffdca8','#a05a40');box('piedra',x-3,z-11,x+3,z-4.6,7,10,10,12,'#ffe6bc','#a05a40');geo('glow',G.cyl,x,8.6,z-4.5,'#fff3d0',1,.1,1,1.571);solid(x-11,z-11,x+11,z-4.6);
    for(let i=0;i<5;i++)cube(x-8+i*4,.15,z-4.9,1.6,3.4,.3,'#ffcf7a','glow');for(const q of[-9,-3,3,9])lamp(x+q,z+1);tree(x-8,z+7,.9);tree(x+8,z+7,.9);bench(x-3,z+4);bench(x+3,z+4);
    for(let i=0;i<4;i++){cube(x-9+i*2.2,.16,z+10,.8,.7,.6,pick2(['#8a5a36','#2f6fc4','#7a3f3a']))}};
  NB['1,4']=()=>{ // La Torre Tomada
    const x=32,z=128;flat('walk',x-12,z-12,x+12,z+12,.15,3,'#a890a8');box('shop',x-9,z-9,x+9,z+9,.15,3.55,10,3.4,'#b8a8c8',null);
    for(let k=0;k<4;k++){const r=9-k*.9;box('centro',x-r,z-r,x+r,z+r,3.55+k*6,9.55+k*6,10,12,['#a898b8','#9888b0','#8878a0','#786890'][k],'#5a4a68');box('flat',x-r-.3,z-r-.3,x+r+.3,z+r+.3,9.2+k*6,9.6+k*6,1,1,'#2e2438',null)}
    for(const[a,b]of[[-5,-5],[5,-5],[-5,5],[5,5]])cube(x+a,27.55,z+b,.3,3,.3,'#2e2438');cube(x,27.55,z,5,2.4,5,'#4a3a58');geo('glow',G.sph,x,31,z,'#ff3b30',.7,.7,.7);
    cube(x+9.1,.15,z+3,.4,3.2,3.4,'#ff5a8a','glow');cube(x+9.3,.15,z+3,.3,2.8,2.6,'#17131c');for(const q of[-1.6,7.6])lamp(x+11,z+q,'#ff6a9a');
    for(let i=0;i<4;i++){cube(x+11,.15,z-9+i*1.5,.5,1,1.2,i%2?'#e8b92f':'#17131c')}solid(x+10.7,z-9.8,x+11.3,z-3.7,1);solid(x-9,z-9,x+9,z+9)};
  // Villa El Libertador: la feria del domingo, zona segura
  NB['-5,6']=()=>Villa.arma();
  NB['-3,9']=()=>{const x=-96,z=288;flat('walk',x-12,z-12,x+12,z+12,.16,3,'#e0c090');W.safe.push([x-13,z-13,x+13,z+13]);for(let i=0;i<3;i++)for(const q of[-6,5]){const a=x-7+i*7;for(const k of[-1.5,1.5])cube(a+k,.16,z+q,.1,2.4,.1,'#5a3a2a');cube(a,2.5,z+q,3.6,.14,2.4,['#c8322f','#ffd23f','#2f6fc4','#25a08e','#ff7ab0','#d8562c'][i*2+(q>0?1:0)]);cube(a,.16,z+q,3,.85,1.2,'#8a5a36');for(let k=0;k<5;k++)geo('flat',G.sph,a-1.1+k*.55,1.15,z+q,pick2(['#ff7a3c','#c8322f','#8fc84a','#ffd23f']),.2,.2,.2);solid(a-1.5,z+q-.6,a+1.5,z+q+.6,1)}bench(x-4,z);bench(x+4,z);tree(x-10,z,.9);tree(x+10,z,.9);for(const[a,b]of[[-11,-11],[11,-11],[-11,11],[11,11]])lamp(x+a,z+b);for(let i=0;i<=16;i++)geo('glow',G.sph,x-11+i*1.375,4.6-Math.sin(i/16*3.14)*.9,z,pick2(['#ffcf7a','#ff7ab0','#7fd8ff']),.12,.12,.12)};
  // Barrio Jardín: plaza con rampas de skate y fuente, zona segura
  NB['3,9']=()=>{const x=96,z=288;flat('walk',x-12,z-12,x+12,z+12,.16,3,'#d8e0c8');W.safe.push([x-13,z-13,x+13,z+13]);for(const a of[-1,1])flat('grass',x+Math.min(a*7,a*11.5),z-11,x+Math.max(a*7,a*11.5),z+11,.2,6);for(const[a,b,w]of[[-3,-7,5],[3.5,4,4]]){for(let k=0;k<4;k++)cube(x+a,.16,z+b-k*.45,w,.3+k*.28,.45,'#a8b0b8');cube(x+a,.16,z+b-2.4,w,1.45,1.6,'#8a929c');solid(x+a-w/2,z+b-3.2,x+a+w/2,z+b+.2,1)}cube(x-1,.16,z+8,4.5,.5,.5,'#c8322f');solid(x-3.3,z+7.7,x+1.3,z+8.3,1);for(const[a,b]of[[-9.5,-8],[-9.5,0],[-9.5,8],[9.5,-8],[9.5,0],[9.5,8]])tree(x+a,z+b,1,pick2(['#a86fc0','#6f9445','#8f62b4']));bench(x-5.8,z+2,1);bench(x+5.8,z-2,1);for(const[a,b]of[[-6,-11],[6,-11],[-6,11],[6,11]])lamp(x+a,z+b)};
  NB['2,11']=()=>Shop.bloque();NB['1,11']=()=>{};
  NB['7,2']=()=>{const x=224,z=64;flat('road',x-12,z-12,x+12,z+12,.12,8,'#a8a098');box('casa',x-10,z-10,x+8,z+9,.15,6.5,40,40,'#8a8478','#5a5a4a');for(let q=0;q<6;q++)cube(x-8.5+q*3,6.5,z-.5,1.4,1.1,18.4,q%2?'#7a7468':'#6a6458');cube(x+8.05,.15,z+3,.3,4.2,4.6,'#c8f542','glow');cube(x+8.2,.15,z+3,.25,3.8,3.8,'#17131c');for(let i=0;i<5;i++)geo('flat',G.cyl,x+10.6,.65,z-9+i*1.5,['#c8322f','#5d6a60','#e8b92f'][i%3],.55,1.1,.55);solid(x+10,z-9.7,x+11.2,z-2.3,1);solid(x-10,z-10,x+8,z+9);lamp(x+10.8,z+7.5,'#c8f542');lamp(x+10.8,z-.8,'#c8f542')};
  NB['-7,-5']=()=>{const x=-224,z=-160;flat('grass',x-12,z-12,x+12,z+12,.16,6);for(let k=0;k<26;k++){const a=k/26*6.283;for(let q=0;q<4;q++)cube(x+Math.cos(a)*(9+q*.9),.15,z+Math.sin(a)*(8+q*.9),2.2,.8+q*.9,1.6,q%2?'#e8e2d6':'#4f9a86')}for(const[a,b]of[[-11,-11],[11,-11],[-11,11],[11,11]])lamp(x+a,z+b,'#e6f4ff',9);solid(x-12,z-12,x+12,z+12)};
  Object.assign(NB,NBX); // nuevacba.js
  for(let j=MAP.j0;j<=MAP.j1;j++)for(let i=MAP.i0;i<=MAP.i1;i++){
    const x=i*B,z=j*B,zo=zoneAt(x,z);reseed(i*7919+j*104729+77);
    if(zo=='costanera')continue;
    if(zo=='parque'){flat('grass',x-16,z-16,x+16,z+16,.02,6);continue}if(Mundo.manzana(x,z,zo,i,j))continue;
    if(zo=='canada'){ // calle, arroyo y tipas
      flat('road',x-16,z-16,x-12,z+16,0);flat('road',x+12,z-16,x+16,z+16,0);flat('road',x-12,z-16,x+12,z-12,0);flat('road',x-12,z+12,x+12,z+16,0);
      flat('walk',x-12,z-12,x-3,z+12,.15,3);flat('walk',x+3,z-12,x+12,z+12,.15,3);flat('water',x-3,z-12,x+3,z+12,-1.6,6);
      const st='#d8c6a8';quad('piedra',[x-3,-1.7,z+12],[x-3,-1.7,z-12],[x-3,.15,z-12],[x-3,.15,z+12],[1,0,0],[[0,0],[2.4,0],[2.4,.2],[0,.2]],st);quad('piedra',[x-3,-1.7,z-12],[x+3,-1.7,z-12],[x+3,.15,z-12],[x-3,.15,z-12],[0,0,1],[[0,0],[.6,0],[.6,.2],[0,.2]],st);
      quad('piedra',[x+3,-1.7,z-12],[x+3,-1.7,z+12],[x+3,.15,z+12],[x+3,.15,z-12],[-1,0,0],[[0,0],[2.4,0],[2.4,.2],[0,.2]],st);quad('piedra',[x+3,-1.7,z+12],[x-3,-1.7,z+12],[x-3,.15,z+12],[x+3,.15,z+12],[0,0,-1],[[0,0],[.6,0],[.6,.2],[0,.2]],st);
      // puente de piedra en arco a mitad de cuadra: por ahí se cruza el arroyo
      for(const[a,b]of[[z-12,z-1.3],[z+1.3,z+12]]){box('piedra',x-3.5,a,x-3,b,.15,.95,10,12,st,st);box('piedra',x+3,a,x+3.5,b,.15,.95,10,12,st,st);solid(x-3.5,a,x+3.5,b,1)}
      box('piedra',x-3.5,z-1.3,x+3.5,z+1.3,-.25,.2,10,12,st,'#cdbb9c');for(const q of[-1.3,1.3]){box('piedra',x-3.5,z+q-(q<0?.25:0),x+3.5,z+q+(q>0?.25:0),.2,.75,10,12,st,st);geo('piedra',G.arc,x,-1.75,z+q,st,3,1.5,1.6)}
      for(let q=-10.5;q<=10.5;q+=3)if(Math.abs(q)>2)for(const a of[-3.25,3.25])cube(x+a,.95,z+q,.45,.22,.45,'#e8dcc6');
      if(j==0){for(const a of[5.9,9.1]){geo('flat',G.cyl,x+a,1.1,z+3.5,'#2b2631',.06,2,.06);solid(x+a-.1,z+3.4,x+a+.1,z+3.6,1)}nameSign(2,x+7.5,1.9,z+3.52,'z',3.4,.85)}
      box('piedra',x-3.5,z+12,x+3.5,z+12.4,.05,.95,10,12,st,st);box('piedra',x-3.5,z-12.4,x+3.5,z-12,.05,.95,10,12,st,st);
      for(const b of[-9,-2,5]){tree(x-6.5,z+b,1.15,'#6f9445');tree(x+6.5,z+b+3,1.15,'#5f8a42')}lamp(x-5,z-6);lamp(x+5,z+9);if(j==0){const q=KIOSK;cube(q.x,.15,q.z,3,2.5,2.4,'#c8322f');cube(q.x,2.65,q.z,3.6,.2,3.2,'#ffd23f');cube(q.x,1.1,q.z+1.22,2.4,.9,.08,'#ffe6ad','glow');cube(q.x,.9,q.z+1.5,2.6,.12,.6,'#8a5a36');solid(q.x-1.5,q.z-1.2,q.x+1.5,q.z+1.75);set4(-87,4,'#e8e2d6','#2f6fc4');set4(-86.6,-9,'#e8e2d6','#2f6fc4');W.safe.push([-93,-12,-83.5,8])}lamp(x+5,z-9);bench(x+9,z,1);continue}
    if(zo=='uni'&&(i+j)%2){flat('grass',x-16,z-16,x+16,z+16,.02,6);flat('walk',x-16,z-2,x+16,z+2,.05,3,'#c8a888');flat('walk',x-2,z-16,x+2,z+16,.055,3,'#c8a888');for(let q=0;q<6;q++){const a=(RND()<.5?-1:1)*(5+RND()*8),b=(RND()<.5?-1:1)*(5+RND()*8);tree(x+a,z+b,.9+RND()*.5)}lamp(x+3,z+3);lamp(x-9,z-3);bench(x+7,z+3.2);continue}
    flat('road',x-16,z-16,x+16,z+16,0);
    const k=i+','+j,br=BARS.find(b=>b.i==i&&b.j==j);
    if(NB[k])NB[k]();else if(zo=='ferro')Mundo.fabrica(x,z,i,j);else if(br?.club)galponC(x,z);else if(br)bar(br);else if((LOWZ.includes(zo)||zo=='alta')&&zo!='guemes'&&RND()<.42){flat('walk',x-12,z-12,x+12,z+12,.15,3,WALK[zo]);houses(x,z,zo);(W.hou||(W.hou=[])).push([x,z])}else{flat('walk',x-12,z-12,x+12,z+12,.15,3,WALK[zo]);buildings(x,z,zo);(W.bld||(W.bld=new Set)).add(k);lamp(x+11.3,z+11.3);if(RND()<.7)lamp(x+11.3,z-6);if(RND()<.6)lamp(x-6,z+11.3);
      if(RND()<.8)wall(x+10.06,z+(RND()<.5?-5:5),'x');if(RND()<.7)wall(x+(RND()<.5?-5:5),z+10.06,'z');
      if(RND()<.45)tree(x+11,z+2,.7);
      if(RND()<.6)cube(x+11,.15,z+6+RND()*2,.8,1,.8,pick2(['#3f7a55','#4a4653'])) }
    if(!NB[k]||k=='-1,0'||k=='1,4'||k=='7,2'){const cc=['#c8322f','#d8d4cc','#4a5a78','#e8b92f','#5d6a60','#2f2a36'];
      if(RND()<.75&&zo!='guemes')car(x-6+RND()*8,z+13.2,0,pick2(cc));if(RND()<.6&&zo!='guemes')car(x+13.2,z-7+RND()*6,1,pick2(cc))}
    for(let q=-12;q<=12;q+=4){flat('flat',x+15.9,z+q-1,x+16.1,z+q+1,.02,1,'#d8cba8');if(j<MAP.j1)flat('flat',x+q-1,z+15.9,x+q+1,z+16.1,.02,1,'#d8cba8')}
    for(let q=0;q<5;q++){flat('flat',x+12.4+q*1.6,z+10.2,x+13.2+q*1.6,z+12.2,.021,1,'#cfc8c0');flat('flat',x+10.2,z+12.4+q*1.6,x+12.2,z+13.2+q*1.6,.021,1,'#cfc8c0')}
  }
  // cables que cruzan la calle entre dos manzanas de edificios, y basura en el cordón
  // puestos en la vereda: a mitad de la cara que mira a +z, donde no hay nada sólido; queda libre el paso pegado a la pared y la calle
  for(const k of W.bld){const[i,j]=k.split(',').map(Number),x=i*B,z=j*B,zo=zoneAt(x,z),P=STALL[zo];if(!P||HSH(x,z,30)>=P[0])continue;const a=x+HSH(z,x,31)*2-1,b=z+11.45;
    if(!W.doors.some(d=>Math.hypot(d.x-a,d.z-b)<4)&&!STOPS.some(s=>Math.hypot(s[1]-a,s[2]-b)<5))stall(a,b,hpick(P[1],x,z,32),hpick(P[2],z,x,33))}
  // bolsas junto al tacho, charcos en el cordón y calcomanías en el farol de la esquina; en casas, charcos y calcomanías
  DET=1;for(const[x,z]of W.hou||[]){dress(x,z,0)}
  for(const k of W.bld){const[i,j]=k.split(',').map(Number),x=i*B,z=j*B,many=(STY[zoneAt(x,z)]||STY.centro).cab>.6;
    if(W.bld.has((i+1)+','+j))for(const q of many?[-4.5,-.5,3.5,7.5]:[-4.5,3.5])cable([x+10,5.4+HSH(x,z+q)*.8,z+q+HSH(z,x)],[x+22,5.2+HSH(z+q,x)*.8,z+q-HSH(x,q)],.7);
    if(W.bld.has(i+','+(j+1)))for(const q of many?[-7.5,-3.5,.5,4.5]:[-3.5,4.5])cable([x+q,5.6,z+10],[x+q+HSH(q,z)*2-1,5.3,z+22],.8);
    for(let q=0;q<4;q++){const t=HSH(x,z,20+q)*22-11;litter(q%2?x+12.4:x+t,q%2?z+t:z+12.4)}dress(x,z,1);Ciu.esquina(x,z)}DET=0;
  // vidrieras sobre las persianas, según el barrio, y si no afiches; todo lejos de las paredes que se pintan
  for(const[f,w,p,S,c]of W.spots){const[x,z]=onFace(f,w,p,0),[vx,vz]=onFace(f,w,c,0);
    if(HSH(c,w,24)<S.vit&&!W.walls.some(a=>Math.hypot(a.x-vx,a.z-vz)<4)){DET=1;vitrine(f,w,c,hpick(S.vc,w,c,25),hpick(S.aw,c,w,26));DET=0;continue}
    if(HSH(w,p,11)>.6||W.walls.some(a=>Math.hypot(a.x-x,a.z-z)<3.4))continue;poster(f,w,p,0);if(HSH(p,w,12)<.5)poster(f,w,p+.45,1)}
  reseed(4242);{const F=f=>W.walls.filter(f);W.newW=[...F(w=>w.z>272&&w.x<=272),...F(w=>w.x>272)];W.walls=F(w=>w.z<=272&&w.x<=272)}
  // Alberdi: rejas y veredas ya están; murales extra
  wall(-150+.06,32+5,'x');
  // Parque Sarmiento: lago, islas, escalinata, faro
  const px=112,pz=112;{const n=26,L=[];for(let i=0;i<n;i++){const a=i/n*6.283;L.push([px+Math.cos(a)*(20+3*Math.sin(a*3)),pz+Math.sin(a)*(14+2*Math.cos(a*2))])}
    L.forEach((p,i)=>{const q=L[(i+1)%n];quad('water',[px,.06,pz],[q[0],.06,q[1]],[p[0],.06,p[1]],[px,.06,pz],[0,1,0],[[px/6,pz/6],[q[0]/6,q[1]/6],[p[0]/6,p[1]/6],[px/6,pz/6]]);
      geo('piedra',G.ico,p[0],.1,p[1],'#b8a890',.7,.35,.7,RND(),RND());
      if(i%4==0)lamp(px+(p[0]-px)*1.18,pz+(p[1]-pz)*1.18)});
    for(let a=-20;a<20;a+=2){const h=14*Math.sqrt(Math.max(0,1-(a/21)**2));if(h>1)solid(px+a,pz-h,px+a+2,pz+h,1)}
    geo('grass',G.dome,px+3,0,pz+1,'#fff',4,.8,3);tree(px+3,pz+1,1.2,'#7a9a4a');
    // botes cisne en el lago
    for(const[a,b,r]of[[-10,-4,.4],[-4,7,2.1],[11,-5,-1],[13,6,3.5],[-14,3,1.2]]){const x=px+a,z=pz+b,c=Math.cos(r),s=Math.sin(r);geo('flat',G.sph,x,.3,z,'#f4f0e8',.85,.38,.55,0,r,0);
      geo('flat',G.cyl,x+c*.5,.8,z-s*.5,'#f4f0e8',.09,.8,.09);geo('flat',G.sph,x+c*.62,1.22,z-s*.62,'#f4f0e8',.16,.14,.14);geo('flat',G.cone,x+c*.8,1.2,z-s*.8,'#ff8a2a',.06,.18,.06,0,0,-1.571);geo('flat',G.cyl,x-c*.2,.62,z+s*.2,'#2f6fc4',.36,.06,.36)}}
  // portón de entrada del parque, arriba de la escalinata
  for(const a of[142,158]){cube(a,.15,63.6,.6,5.2,.6,'#e8dcc6');geo('flat',G.sph,a,5.6,63.6,'#e8dcc6',.4,.4,.4);solid(a-.3,63.3,a+.3,63.9,1)}cube(150,4.9,63.6,16.6,.45,.4,'#2b2631');nameSign(3,150,4.0,63.82,'z',7,1.5);
  for(let q=0;q<2;q++){flat('walk',52,78+q*66-2,172,78+q*66+2,.05,3,'#c8a888');flat('walk',78+q*68-2,52,78+q*68+2,172,.055,3,'#c8a888')}
  {const x=66,z=132;for(let k=0;k<12;k++)cube(x,.05+k*2.6,z,3-k*.1,2.6,3-k*.1,k%2?'#e8e2d6':'#b8b2ac');for(let k=0;k<44;k++){const a=k*.42;geo('glow',G.sph,x+Math.cos(a)*1.9,1+k*.7,z+Math.sin(a)*1.9,['#7fd8ff','#ffffff','#ffcf7a'][k%3],.16,.3,.16)}solid(x-1.6,z-1.6,x+1.6,z+1.6)}
  for(let s=0;s<6;s++)cube(150,.02,62-s*1.1,18,.25+s*.3,1.1,'#d8ccba');solid(141,56,159,62.6,1);
  for(let i=0;i<78;i++){const x=54+RND()*116,z=54+RND()*116;if(Math.hypot((x-px)/25,(z-pz)/19)<1||Math.abs(x-78)<4||Math.abs(x-146)<4||Math.abs(z-78)<4||Math.abs(z-144)<4||Math.hypot(x-66,z-132)<5||x<78&&z>146||(x>138&&z<66))continue;tree(x,z,.9+RND()*.6)}
  for(const[x,z]of[[82,60],[82,120],[82,160],[142,88],[142,150],[110,82],[110,148],[60,82],[165,82],[165,148]])lamp(x,z);
  bench(84,96,1);bench(84,130,1);bench(120,75);bench(120,141);
  // Costanera y río Suquía
  const X0=MAP.i0*B-16,X1=MAP.i1*B+16,BR=[-208,-112,-16,48,144,208,304,368];
  for(let x=X0;x<X1;x+=32){flat('road',x,-84,x+32,-80,0);flat('grass',x,-96,x+32,-84,.05,6);flat('walk',x,-91,x+32,-88,.09,3,'#c9bcae');flat('water',x,-109,x+32,-97,-1.2,6);flat('grass',x,-112,x+32,-109,.05,6)}
  let px0=X0;for(const b of[...BR,X1+5]){const q=b-5;for(const[z0,z1]of[[-97.4,-97],[-109,-108.6]])box('piedra',px0,z0,q,z1,-1.4,.8,10,12,'#d0c2b0','#d0c2b0');solid(px0,-109,q,-97,1);px0=b+5;
    if(b<X1){flat('road',b-5,-112,b+5,-84,.1,8);for(const k of[-5,5]){box('piedra',b+k-.3,-110,b+k+.3,-96,.05,1,10,12,'#e0d2c0','#e0d2c0');solid(b+k-.3,-110,b+k+.3,-96,1)}lamp(b-5,-103);lamp(b+5,-98)}}
  for(let x=X0+8;x<X1;x+=14){lamp(x,-86);if(RND()<.85&&!BR.some(b=>Math.abs(b-x-6)<7))tree(x+6,-94,1.1);if(RND()<.4)bench(x+3,-87)}
  // paradas de colectivo
  for(const[,x,z]of STOPS){cube(x,.1,z,.18,3,.18,'#2b2631');cube(x,2.6,z,1.1,1,.14,'#ffb52e','glow');cube(x+1.4,.1,z,2.2,.5,.6,'#2f6fc4');solid(x+.3,z-.3,x+2.5,z+.3,1)}
  bus(208.6,20,1);bus(-20,-144.4,0);bus(-90,208.6,0);bus(16.6,-22,1);bus(-60,17.8,0);bus(-34,145.2,0);

  W.walls.push(...W.newW);Mundo.hitos();Cba.hitos();flush(scene);
  // puertas y vidrios sueltos, para abrir y romper
  {const dm=W.doorM=new THREE.InstancedMesh(new THREE.BoxGeometry(1.7,2.5,.12).translate(.85,1.4,0),new THREE.MeshLambertMaterial(),W.doors.length),gm=W.glassM=new THREE.InstancedMesh(new THREE.BoxGeometry(1.7,1.2,.08),new THREE.MeshLambertMaterial({transparent:true,opacity:.6,emissive:0x332a1a}),W.glass.length);dm.frustumCulled=gm.frustumCulled=false;W.doors.forEach(d=>{setDoor(d);dm.setColorAt(d.i,tmpC.set(d.col))});W.glass.forEach(g=>{setGlass(g);gm.setColorAt(g.i,tmpC.set(g.lit?'#ffd890':'#6a8ab0'))});scene.add(dm,gm)}
  // halos de los faroles
  const hp=[],hc=[];for(const[x,y,z,c]of W.lamps){hp.push(x,y,z);tmpC.set(c);hc.push(tmpC.r,tmpC.g,tmpC.b)}
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));hg.setAttribute('color',new THREE.Float32BufferAttribute(hc,3));
  scene.add(new THREE.Points(hg,new THREE.PointsMaterial({map:W.poolTex,size:3.4,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,opacity:.75})));
  // grilla de choques
  W.gx=X0;W.gz=MAP.j0*B-16;W.gw=X1-X0;W.gh=(MAP.j1-MAP.j0+1)*B;W.name='city';W.dz=1;W.grid=new Uint8Array(W.gw*W.gh);W.hash=new Map();
  for(const s of W.solids){for(let a=Math.floor(s.x0/8);a<=Math.floor(s.x1/8);a++)for(let b=Math.floor(s.z0/8);b<=Math.floor(s.z1/8);b++){const k=a*1000+b;(W.hash.get(k)||W.hash.set(k,[]).get(k)).push(s)}
    const r=.42;for(let a=Math.floor(s.x0-r-W.gx);a<=Math.floor(s.x1+r-W.gx);a++)for(let b=Math.floor(s.z0-r-W.gz);b<=Math.floor(s.z1+r-W.gz);b++){const cx=a+.5+W.gx,cz=b+.5+W.gz;if(a>=0&&b>=0&&a<W.gw&&b<W.gh&&cx>s.x0-r&&cx<s.x1+r&&cz>s.z0-r&&cz<s.z1+r)W.grid[b*W.gw+a]=1}}
  W.city={gx:W.gx,gz:W.gz,gw:W.gw,gh:W.gh,grid:W.grid,hash:W.hash};
  for(const d of W.doors)gridDoor(d);
  // mapa dibujado
  W.map=cv(W.gw*2,W.gh*2,g=>{g.scale(2,2);g.translate(-W.gx,-W.gz);g.fillStyle='#4b4550';g.fillRect(W.gx,W.gz,W.gw,W.gh);g.fillStyle='#3f6b46';g.fillRect(48,48,128,128);g.fillRect(W.gx,-112,W.gw,28);g.fillStyle='#3b7f98';g.fillRect(W.gx,-109,W.gw,12);g.fillStyle='#6b6470';for(const b of BR)g.fillRect(b-5,-112,10,28);g.fillStyle='#3b7f98';g.beginPath();g.ellipse(112,112,20,14,0,0,7);g.fill();
    for(let j=MAP.j0;j<=MAP.j1;j++)for(let i=MAP.i0;i<=MAP.i1;i++){const zo=zoneAt(i*B,j*B);if(zo=='parque'||zo=='costanera')continue;if(zo=='canada'){g.fillStyle='#7d9a62';g.fillRect(i*B-12,j*B-12,24,24);g.fillStyle='#3b7f98';g.fillRect(i*B-3,j*B-16,6,32);continue}
      if(Mundo.ab(zo)){g.fillStyle=ZONES[zo].c;g.fillRect(i*B-16,j*B-16,32,32);continue}g.fillStyle=i==1&&j==4?'#ff5a8a':ZONES[zo].c;g.globalAlpha=ZONES[zo].safe||i==1&&j==4?1:.75;g.fillRect(i*B-12,j*B-12,24,24);g.globalAlpha=1}Mundo.mapa(g)});
}
function flush(par){for(const k in W.buckets){const b=W.buckets[k],g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));
    g.computeBoundingSphere();const m=new THREE.Mesh(g,W.mats[b.mat]);m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=!/^(road|walk|grass|water|pool|glow)$/.test(b.mat);if(b.mat=='pool')m.renderOrder=2;if(b.det)W.det.push(m);par.add(m)}W.buckets={}}
function hashSolids(L,gx,gz,gw,gh){const o={gx,gz,gw,gh,grid:new Uint8Array(gw*gh),hash:new Map()};for(const s of L){for(let a=Math.floor(s.x0/8);a<=Math.floor(s.x1/8);a++)for(let b=Math.floor(s.z0/8);b<=Math.floor(s.z1/8);b++){const k=a*1000+b;(o.hash.get(k)||o.hash.set(k,[]).get(k)).push(s)}
    const r=.42;for(let a=Math.floor(s.x0-r-gx);a<=Math.floor(s.x1+r-gx);a++)for(let b=Math.floor(s.z0-r-gz);b<=Math.floor(s.z1+r-gz);b++){const cx=a+.5+gx,cz=b+.5+gz;if(a>=0&&b>=0&&a<gw&&b<gh&&cx>s.x0-r&&cx<s.x1+r&&cz>s.z0-r&&cz<s.z1+r)o.grid[b*gw+a]=1}}return o}
const D4=new THREE.Matrix4();
function setDoor(d){const x=d.hz?d.x-.85:d.x,z=d.hz?d.z:d.z+.85,a=(d.hz?0:1.571)-(d.open?1.45:0);D4.compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,a,0)),new THREE.Vector3(1,1,1));W.doorM.setMatrixAt(d.i,D4);W.doorM.instanceMatrix.needsUpdate=true;d.so.off=d.open;if(W.city)gridDoor(d)}
function setGlass(g){D4.compose(new THREE.Vector3(g.x,g.broke?-9:1.75,g.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,g.hz?0:1.571,0)),new THREE.Vector3(1,1,1));W.glassM.setMatrixAt(g.i,D4);W.glassM.instanceMatrix.needsUpdate=true}
function gridDoor(d){const C=W.city,a=Math.floor(d.x-C.gx),b=Math.floor(d.z-C.gz);for(let i=-1;i<2;i++){const q=(b+(d.hz?i:0))*C.gw+a+(d.hz?0:i);C.grid[q]=d.open?0:1}}
const safeAt=(x,z)=>x>600?In.r&&!Ring.on?1:0:Bvb.S?0:ZONES[zoneAt(x,z)].safe||W.safe.some(s=>x>s[0]&&x<s[2]&&z>s[1]&&z<s[3])?1:0;
const roomAt=(x,z)=>W.rooms.find(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1);
const useMap=o=>Object.assign(W,o);
function blocked(x,z){const a=Math.floor(x-W.gx),b=Math.floor(z-W.gz);return a<0||b<0||a>=W.gw||b>=W.gh||W.grid[b*W.gw+a]}
function collide(p,r=.42){for(let it=0;it<2;it++)for(const da of[-1,1])for(const db of[-1,1]){const L=W.hash.get(Math.floor((p.x+da*r)/8)*1000+Math.floor((p.z+db*r)/8));if(L)for(const s of L){if(s.off)continue;
    const cx=clamp(p.x,s.x0,s.x1),cz=clamp(p.z,s.z0,s.z1),dx=p.x-cx,dz=p.z-cz,d=dx*dx+dz*dz;
    if(d>=r*r)continue;if(d>1e-8){const l=Math.sqrt(d);p.x=cx+dx/l*r;p.z=cz+dz/l*r}else{const o=[p.x-s.x0,s.x1-p.x,p.z-s.z0,s.z1-p.z],m=Math.min(...o),i=o.indexOf(m);if(i==0)p.x=s.x0-r;else if(i==1)p.x=s.x1+r;else if(i==2)p.z=s.z0-r;else p.z=s.z1+r}}}
  p.x=clamp(p.x,W.gx+1,W.gx+W.gw-1);p.z=clamp(p.z,W.gz+1,W.gz+W.gh-1)}
function free(x,z){for(let r=0;r<14;r++)for(let k=0;k<Math.max(1,r*6);k++){const a=k/(r*6||1)*6.283,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(!blocked(X,Z))return{x:X,z:Z}}return{x,z}}
function lineFree(a,b){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d*2);for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true}
function findPath(a,b,lim=9000){b=free(b.x,b.z);if(lineFree(a,b))return[b];
  const w=W.gw,id=(x,z)=>Math.floor(z-W.gz)*w+Math.floor(x-W.gx),s0=free(a.x,a.z),S=id(s0.x,s0.z),T=id(b.x,b.z),tx=T%w,tz=T/w|0,g=new Map([[S,0]]),from=new Map(),h=[[0,S]];
  const push=e=>{h.push(e);let i=h.length-1;while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const r=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=h[i][0])break;[h[c],h[i]]=[h[i],h[c]];i=c}}return r};
  let n=0;while(h.length&&n++<lim){const c=pop()[1];if(c==T){const P=[];let q=c;while(q!=S){P.push({x:q%w+.5+W.gx,z:(q/w|0)+.5+W.gz});q=from.get(q)}P.reverse();const O=[];let k=a;for(let i=0;i<P.length;){let m=i;for(let e=Math.min(P.length-1,i+24);e>i;e--)if(lineFree(k,P[e])){m=e;break}O.push(k=P[m]);i=m+1}return O}
    const cx=c%w,cz=c/w|0;for(let dx=-1;dx<2;dx++)for(let dz=-1;dz<2;dz++){if(!dx&&!dz)continue;const X=cx+dx,Z=cz+dz;if(X<0||Z<0||X>=w||Z>=W.gh)continue;const q=Z*w+X;if(W.grid[q]||(dx&&dz&&(W.grid[cz*w+X]||W.grid[Z*w+cx])))continue;const G2=g.get(c)+(dx&&dz?1.414:1);if(G2<(g.get(q)??1e9)){g.set(q,G2);from.set(q,c);push([G2+Math.hypot(X-tx,Z-tz),q])}}}
  return[]}
