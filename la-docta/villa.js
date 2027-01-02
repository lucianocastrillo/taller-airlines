// Villa El Charco: una manzana de casillas de ladrillo hueco y chapa con pasillos de un metro y medio. Pasa una persona o una moto, un auto no.
// Se entra por el sur (la calle), por el este (el pasillo de la canilla) y por un agujero en el alambrado del oeste. En el fondo está el patio de Los del Fondo, con un solo portón.
// Hay gente viviendo: el comedor de Rosa, ropa tendida, la canchita de bolitas, la virgencita. Los que afanan son cuatro, y los vecinos los tienen podridos.
// Medidas desde el centro de la manzana. villa.js es el lugar; lo que pasa adentro está en changas.js
const Villa={x:-160,z:192,
  // casillas: [x0, z0, x1, z1, alto, pared (l ladrillo, r revoque, c chapa), color, piso de arriba]
  C:[[-12,5.3,-7.6,12,2.9,'r','#8fc0b0',0],[-12,-.7,-7.6,3.6,2.8,'l','#b0684a',1],[-12,-6.5,-7.6,-2.4,2.7,'c','#7a8a94',0],[-12,-12,-7.6,-8.2,2.8,'l','#a8624a',0],
    [-5.9,8.9,-1.2,12,2.8,'l','#b56c4c',0],[-5.9,5.3,-1.2,8.9,2.9,'r','#e0c27a',1],[-5.9,-.7,-1.2,3.6,2.7,'l','#aa6446',1],[-5.9,-6.5,-1.2,-2.4,2.9,'r','#d88a8a',0],
    [.6,8.4,5.6,12,2.8,'r','#9ab0d0',1],[.6,5.3,5.6,8.4,2.7,'c','#8a8478',0],[.6,-.7,5.6,3.6,2.9,'l','#b0684a',0],[.6,-6.5,5.6,-2.4,2.8,'l','#a8624a',1],
    [7.3,7,12,12,2.9,'l','#b56c4c',1],[7.3,-.7,12,5.3,2.8,'r','#c8b89a',0],[7.3,-6.5,12,-2.4,2.7,'c','#74808a',0],[7.3,-12,12,-8.2,2.8,'l','#aa6446',0]],
  // cercos de chapa que cierran pasillos: [x0, z0, x1, z1]
  F:[[-7.6,-12.1,-5.9,-11.9],[5.6,-12.1,7.3,-11.9],[-5.9,-12.1,5.6,-11.9],[-5.9,-8.3,-1.4,-8.1],[.8,-8.3,5.6,-8.1],[-7.6,-2.4,-5.9,-2.2],[5.6,3.6,7.3,3.8],[-12.1,3.7,-11.9,5.2],[-12.1,-8.1,-11.9,-6.6],[11.9,5.35,12.1,6.95],[11.9,-8.1,12.1,-6.6]],
  // lugares con nombre, para changas.js
  P:{sur:[-.3,13.4],este:[13.2,-1.5],oeste:[-13.2,-1.5],fondo:[0,-10.2],porton:[-.3,-7.4],comedor:[-6.7,9.6],luz:[6.5,9.8],tablero:[6.4,10.9],parlante:[-6.8,-4.4],llave:[6.5,.4],canilla:[9.4,-7.4],patio:[-3,-10.3]},
  en(p){const q=this.P[p];return{x:this.x+q[0],z:this.z+q[1]}},
  dentro(x,z,m=12){return Math.abs(x-this.x)<m&&Math.abs(z-this.z)<m},
  arma(){const X=this.x,Z=this.z,bx=(x,y,z,w,h,d,c,m)=>cube(X+x,y,Z+z,w,h,d,c,m),so=(a,b,c,d,l)=>solid(X+a,Z+b,X+c,Z+d,l),H=(a,b,c=1)=>HSH(a*7+300,b*7+500,c),cy=(x,y,z,c,r,h,...q)=>geo('flat',G.cyl,X+x,y,Z+z,c,r,h,r,...q);
    // piso de tierra, con charcos y huella de cemento
    bx(0,0,0,25.2,.1,25.2,'#a3845c');for(let i=0;i<46;i++){const a=H(i,1)*24-12,b=H(i,2)*24-12;bx(a,.101,b,.5+H(i,3)*1.1,.012,.4+H(i,4)*.9,['#7a6248','#8a7050','#94785a','#6a543e'][i%4])}
    for(const[a,b,w,d]of[[-.3,9,1,6],[-.3,1.5,1,7],[-6.7,7.5,.9,7],[6.45,-1.5,.9,8],[-3,-1.55,8,.8]])bx(a,.105,b,w,.02,d,'#8f8c84');for(const[a,b,r]of[[-.2,4.4,.9],[6.1,-7.3,.8],[-6.8,-7.2,.7],[2.8,4.5,.6]])geo('water',G.cyl,X+a,.118,Z+b,'#6a6a62',r,.012,r*.7);
    const chapa=(x0,z0,x1,z1,y,h,c,k=0)=>{const ho=x1-x0>z1-z0,l=ho?x1-x0:z1-z0,n=Math.max(2,Math.round(l/.26)),zx=(x0+x1)/2,zz=(z0+z1)/2;bx(zx,y,zz,ho?l:.05,h,ho?.05:l,dark(c,.8));for(let i=0;i<n;i++){const u=-l/2+(i+.5)*l/n,q=H(i+k,l|0,7);bx(ho?zx+u:zx,y,ho?zz:zz+u,ho?.1:.1,h,ho?.1:.1,q<.16?'#8a5230':q<.3?'#7a6a5a':c)}};
    const ladri=(x0,z0,x1,z1,y,h,c,k)=>{ // hiladas de hueco: juntas claras y algún ladrillo más oscuro
      const w=x1-x0,d=z1-z0;bx((x0+x1)/2,y,(z0+z1)/2,w,h,d,c);for(let r=1;r<h/.3;r++)bx((x0+x1)/2,y+r*.3,(z0+z1)/2,w+.02,.025,d+.02,'#c8b49a');for(let i=0;i<14;i++){const s=i%4,u=H(i+k,3),v=Math.floor(H(i+k,5)*h/.3)*.3+.03,cc=H(i,k)<.5?'#8a4a34':'#c8805c';if(s<2)bx(x0+.3+u*(w-.6),y+v,s?z1:z0,.42,.24,.05,cc);else bx(s>2?x1:x0,y+v,z0+.3+u*(d-.6),.05,.24,.42,cc)}};
    this.C.forEach(([x0,z0,x1,z1,h,t,c,up],k)=>{const w=x1-x0,d=z1-z0,mx=(x0+x1)/2,mz=(z0+z1)/2,y=.1;so(x0,z0,x1,z1);
      if(t=='c'){bx(mx,y,mz,w-.1,h,d-.1,'#3a3632');chapa(x0,z0,x1,z0+.06,y,h,c,k);chapa(x0,z1-.06,x1,z1,y,h,c,k+3);chapa(x0,z0,x0+.06,z1,y,h,c,k+5);chapa(x1-.06,z0,x1,z1,y,h,c,k+9)}else if(t=='l')ladri(x0,z0,x1,z1,y,h,c,k);else{bx(mx,y,mz,w,h,d,c);bx(mx,y,mz,w+.03,.5,d+.03,dark(c,.62));for(let i=0;i<5;i++){const u=H(i+k,9);bx(x0+.4+u*(w-.8),y+.5+H(k,i)*1.4,i%2?z0-.01:z1+.01,.5+H(i,k)*.7,.3+H(k+i,2)*.5,.03,'#b0684a')}}
      // techo: chapa con piedras y cubiertas encima, o losa con columnas y una pieza a medio hacer
      if(up){bx(mx,y+h,mz,w+.25,.2,d+.25,'#9a958a');const q=k%2?-1:1,pw=w*.58,px=mx-q*(w-pw)/2;ladri(px-pw/2,z0+.12,px+pw/2,z1-.12,y+h+.2,2.3,'#b0684a',k+20);chapa(px-pw/2-.15,z0,px+pw/2+.15,z1,y+h+2.5,.08,'#8a9098',k);bx(px,y+h+2.5,mz,pw+.3,.06,d,'#8a9098');bx(px,y+h+.75,z1-.1,.9,1,.06,'#17131c');bx(px,y+h+.82,z1-.06,.8,.86,.03,H(k,7)<.6?'#ffcf7a':'#2a2c38',H(k,7)<.6?'glow':undefined);for(const a of[z0+.25,z1-.25]){bx(mx+q*(w/2-.25),y+h+.2,a,.2,1.1,.2,'#8f8a80');for(const e of[-.05,.05])cy(mx+q*(w/2-.25)+e,y+h+1.6,a,'#6a4030',.012,.6)}cy(mx+q*(w/2-.9),y+h+.75,mz,H(k,4)<.5?'#2a3c5a':'#2b2a2e',.45,1.1)}
      else{bx(mx,y+h,mz,w+.3,.1,d+.3,'#7f868c');for(let i=0;i<w/.3;i++)bx(x0-.1+i*.3,y+h+.1,mz,.1,.05,d+.3,H(i,k,3)<.2?'#8a5230':'#949ba2');for(let i=0;i<4;i++){const a=x0+.5+H(i,k+1)*(w-1),b=z0+.5+H(k,i+2)*(d-1);if(i%2)geo('flat',G.ico,X+a,y+h+.25,Z+b,'#6a645c',.2,.14,.2);else geo('flat',S.tor,X+a,y+h+.2,Z+b,'#1d1b20',.36,.36,.5,1.571)}if(H(k,8)<.7){cy(x0+.5,y+h+.9,z0+.5,'#5a5660',.03,1.7);geo('flat',G.cyl,X+x0+.7,y+h+1.5,Z+z0+.6,'#b8b4b0',.38,.05,.38,1.1,0,.5)}}
      // puertas y ventanas que dan a los pasillos
      const S4=[[mx+w*.18,z1,0],[x1,mz,1],[mx-w*.18,z0,2],[x0,mz,3]];for(const[a,b,s]of S4){if(Math.abs(a)>11.7||Math.abs(b)>11.9&&s!=0)continue;const e=s%2,o=(s==0||s==1)?1:-1,r=H(k,s+20);if(r<.42){const pc=pick2(['#2f6a5a','#7a3a2a','#3a5a7a','#8a8478','#a87838']);bx(a+(e?o*.03:0),y,b+(e?0:o*.03),e?.06:.95,2,e?.95:.06,'#17131c');bx(a+(e?o*.06:0),y+.02,b+(e?0:o*.06),e?.05:.84,1.92,e?.84:.05,pc)}else if(r<.85){const on=H(k+s,31)<.45;bx(a+(e?o*.03:0),y+1.05,b+(e?0:o*.03),e?.06:.95,.85,e?.95:.06,'#17131c');bx(a+(e?o*.06:0),y+1.12,b+(e?0:o*.06),e?.03:.8,.71,e?.8:.03,on?'#ffc870':'#232838',on?'glow':undefined);for(let i=-2;i<=2;i++)cy(a+(e?o*.1:i*.17),y+1.47,b+(e?i*.17:o*.1),'#2b2631',.014,.78)}}});
    for(const[a,b,c,d]of this.F){chapa(a,b,c,d,.1,2.2,(a*3|0)%2?'#7a8a94':'#8a8478',a|0);so(a,b,c,d)}
    // el agujero del oeste y la entrada con el arco pintado
    for(const[a,b]of[[-12,-2.4],[-12,-.7]])cy(a,1.1,b,'#6a6a70',.05,2);bx(-.3,3,12.1,1.9,.5,.08,'#e8dcc0');for(const a of[-1.2,.6])bx(a,.1,12.1,.12,3,.12,'#5a4a3a');
    nameSign&&0;{const s=In.sign('EL CHARCO',1.8,.42,'#1f6b3a','#e8dcc0','400 74px "Sedgwick Ave Display",cursive');s.position.set(X-.3,3.25,Z+12.16);Alto.en=1;scene.add(s);Alto.en=0;this.s=s}
    // cables de todos colgados del mismo poste, y luces de pasillo
    const ca=(a,b,c,d,y0,y1)=>{let px=a,pz=b,py=y0;for(let i=1;i<=6;i++){const u=i/6,x=a+(c-a)*u,z=b+(d-b)*u,y=y0+(y1-y0)*u-Math.sin(u*3.14)*.5,l=Math.hypot(x-px,y-py,z-pz);geo('flat',S.box,X+(x+px)/2,(y+py)/2,Z+(z+pz)/2,'#1d1b20',.025,.025,l,-Math.asin((y-py)/l),Math.atan2(x-px,z-pz),0);px=x;pz=z;py=y}};
    cy(5.78,2.9,11.5,'#5a4634',.11,5.8);so(5.6,11.38,5.9,11.62,1);for(const[a,b,y]of[[-8,11,3.4],[-3,7,5.6],[3,3,3.4],[9,9,5.6],[-3,1,5.4],[9,-4,3.3],[3,-4,5.4],[-9,-1,5.4]])ca(5.78,11.5,a,b,5.5,y);bx(5.78,1.2,11.3,.4,.7,.2,'#8a9098');
    for(const[a,b]of[[-.3,4.4],[-6.7,2],[6.45,-4],[-.3,-4.4],[0,-10.4]]){cy(a,3.35,b,'#2b2631',.02,.5);geo('glow',G.sph,X+a,3.05,Z+b,'#ffc870',.09,.12,.09);flatUV('pool',X+a-3,Z+b-3,X+a+3,Z+b+3,.14,'#ffb060');W.lamps.push([X+a,3.1,Z+b,'#ffb060'])}
    // ropa tendida de lado a lado
    for(const[a,b,c,d]of[[-7.6,7,-5.9,7.4],[-1.2,2.4,.6,2],[5.6,-4,7.3,-3.6],[-1.2,-5,.6,-4.6],[-7.6,-5.4,-5.9,-5]]){ca(a,b,c,d,2.85,2.85);for(let i=0;i<3;i++){const u=(i+.7)/3.6;bx(a+(c-a)*u,1.75+H(i,b,2)*.2,b+(d-b)*u,.42,.75-H(b,i)*.25,.03,['#e8e2d6','#3b8fc4','#c8322f','#8fc0b0','#e8b92f'][(i+(b|0)+20)%5])}}
    // comedor de Rosa: olla, mesa larga, cartel
    {const s=In.sign('COMEDOR ROSA',2.2,.42,'#b83a5a','#f4efe4');s.position.set(X-7.55,2.45,Z+9.4);s.rotation.y=1.571;Alto.en=1;scene.add(s);Alto.en=0}bx(-7.15,.1,7,.6,.62,1.5,'#8a5a36');so(-7.5,6.2,-6.85,7.8,1);cy(-7.15,.9,7.3,'#8a8790',.26,.36);cy(-7.15,1.1,7.3,'#c87a3a',.23,.03);for(let i=0;i<3;i++)cy(-7.1+(i%2)*.15,.78,6.5+i*.2,['#c8322f','#2f6fc4','#e8b92f'][i],.06,.12);
    // virgencita, canilla, parlante en la ventana, tablero de luz
    bx(-5.6,.1,4.95,.5,.9,.4,'#e8e2d6');bx(-5.6,1,4.95,.44,.6,.34,'#3b8fc4');bx(-5.6,1.06,5.13,.3,.44,.02,'#ffe0a0','glow');cy(-5.6,1.22,5.1,'#e8e2d6',.05,.24);geo('flat',G.sph,X-5.6,1.38,Z+5.1,'#d8a888',.05,.06,.05);for(let i=0;i<4;i++)geo('flat',G.ico,X-5.8+i*.13,1.02,Z+5.16,['#ff7ab0','#ffd23f','#c8322f','#fff'][i],.05,.05,.05);so(-5.85,4.75,-5.35,5.3,1);
    cy(9.4,.6,-7.9,'#8a8790',.04,1);cy(9.4,1.05,-7.8,'#8a8790',.03,.2,1.571);bx(9.4,.1,-7.7,.8,.1,.6,'#8f8c84');cy(9.9,.28,-7.5,'#2f6fc4',.17,.34);cy(10.3,.28,-7.75,'#e8e2d6',.17,.34);
    bx(-7.5,.1,-4.4,.5,1.3,.8,'#17131c');for(const y of[.45,1.02])cy(-7.22,y,-4.4,'#3a3840',.27,.04,0,0,1.571);so(-7.6,-4.85,-7.2,-3.95,1);
    // clavo con las llaves al lado de la puerta de chapa
    bx(7.24,1.15,.4,.05,.34,.24,'#8a5a36');
    // patio del fondo: motos desarmadas, motores, cubiertas, mesa y un sillón
    for(const[a,b,r]of[[-4.9,-11.2,0],[-4.2,-9,.5],[3.9,-11.3,-.3]]){geo('flat',S.tor,X+a,.5,Z+b,'#1d1b20',.4,.4,.5,0,r);geo('flat',S.tor,X+a+.9,.5,Z+b+.3,'#1d1b20',.4,.4,.5,0,r+.2);geo('flat',S.box,X+a+.45,.62,Z+b+.15,['#c8322f','#2f5fb4','#3a3a40'][(a*10&3)%3],1,.1,.1,0,-.3,.15)}so(-5.4,-11.7,-3.6,-10.8,1);so(3.4,-11.8,5.1,-10.7,1);for(let i=0;i<4;i++)geo('flat',S.tor,X+4.5,.22+i*.18,Z-9,'#1d1b20',.38,.38,.7,1.571);so(4.05,-9.45,4.95,-8.55,1);
    bx(2.6,.1,-9,1.5,.72,.7,'#6a4a30');bx(2.3,.82,-9,.4,.16,.3,'#8a2a24');cy(2.9,.9,-9,'#c9ccd6',.05,.2);so(1.85,-9.35,3.35,-8.65,1);bx(-2.6,.1,-11.5,1.9,.42,.7,'#5a3a34');bx(-2.6,.5,-11.8,1.9,.5,.2,'#5a3a34');so(-3.55,-11.85,-1.65,-11.1,1);
    // basura, bidones, ladrillos apilados y una pelota
    for(const[a,b,w,h,d,c]of[[5.9,8.7,.4,.6,.5,'#3a3a3c'],[6.98,8.1,.4,.45,.4,'#1d1b20'],[-7.3,-9.8,.5,.8,.5,'#2f6fc4'],[-6.3,-10.4,.5,.8,.5,'#3a6a3a'],[-7,3.1,.9,.6,.5,'#b0684a'],[6.7,-9.7,.9,.75,.6,'#b0684a'],[11.2,-1.2,.5,.5,.5,'#8a8478']]){bx(a,.1,b,w,h,d,c);so(a-w/2,b-d/2,a+w/2,b+d/2,1)}geo('flat',G.sph,X-5.2,.24,Z-7.3,'#e8e2d6',.14,.14,.14);
    lamp(X+11.5,Z+13.2)}};
