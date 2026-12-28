// Urbe, el kit: árboles de Córdoba dibujados como los personajes (pocas caras, dos tonos, la tinta la pone urbeTinta.js)
// y pisos pintados en las peatonales del Centro. Solo se ve: no agrega ni mueve paredes, puertas, puestos ni spawns.
// tree() gasta los mismos RND() que antes (pick2 si no hay color, y diez más) para que el mapa salga igual.
const UrbeKit={
  // plátano, jacarandá, palo borracho y tipa: [tronco, copas, forma]
  SP:{platano:['#a89874',['#5f8a42','#6f9445','#4f7a3e']],jaca:['#4b372c',['#8f62b4','#a86fc0','#7a52a8']],
    borracho:['#7f9a6a',['#ff8ac0','#f07ab0','#ffb0d0']],tipa:['#5a4434',['#9aa848','#8a9a3e','#b0b850']]},
  sp(x,z,col){const zo=zoneAt(x,z);if(col&&/^#[89a][0-9a-f]6/.test(col))return'jaca';
    return zo=='canada'?'tipa':zo=='parque'||zo=='costanera'||zo=='sierras'?'borracho':zo=='nueva'||zo=='uni'||zo=='plaza'||zo=='obs'?'jaca':'platano'},
  tree(x,z,s=1,col){if(!col)pick2([0,0,0,0]);const r=[];for(let k=0;k<10;k++)r.push(RND());
    const t=this.sp(x,z,col),[tc,cs]=this.SP[t],c=k=>t=='platano'&&col?col:cs[(r[k]*cs.length)|0];
    if(t=='tipa'){ // se inclina sobre el arroyo
      const d=Math.sign(Math.round(x/B)*B-x)||1,lean=.35;geo('flat',G.cyl,x+d*.55*s,1.6*s,z,tc,.2*s,3.4*s,.2*s,0,0,-d*lean);
      for(const[a,b,q,w]of[[1.4,4.1,0,2.1],[2.4,3.8,.9,1.5],[.6,3.9,-1,1.5]])geo('leaf',G.ico,x+d*a*s,b*s,z+q*s,c(q+1|0),w*s,w*.45*s,w*s,r[3]*3,r[4]*3);
    }else if(t=='borracho'){ // tronco de botella con espinas y copa rosa chica
      geo('flat',G.sph,x,1.2*s,z,tc,.55*s,1.25*s,.55*s);geo('flat',G.cyl,x,2.9*s,z,tc,.16*s,1.4*s,.16*s);
      for(const[a,b,q,w]of[[0,3.9,0,1.3],[.8,3.5,.3,.9],[-.7,3.6,-.4,.9]])geo('leaf',G.ico,x+a*s,b*s,z+q*s,c(1+a|0),w*s,w*.7*s,w*s,r[5]*3,r[6]*3);
    }else if(t=='jaca'){ // copa ancha y chata, violeta
      geo('flat',G.cyl,x,1.5*s,z,tc,.17*s,3*s,.17*s);
      for(const[a,b,q,w]of[[0,3.9,0,1.9],[1,3.6,.6,1.3],[-1,3.6,-.5,1.3]])geo('leaf',G.ico,x+a*s,b*s,z+q*s,c(Math.abs(a)|0),w*s,w*.55*s,w*s,r[1]*3,r[2]*3);
    }else{ // plátano: tronco claro manchado, copa en tres masas
      geo('flat',G.cyl,x,1.6*s,z,tc,.21*s,3.2*s,.21*s);geo('flat',G.cyl,x+.02*s,1.1*s,z+.02*s,'#d8cfae',.17*s,.7*s,.22*s);
      for(const[a,b,q,w]of[[0,4.2,0,1.7],[.9,3.7,.5,1.25],[-.8,3.8,-.6,1.3]])geo('leaf',G.ico,x+a*s,b*s,z+q*s,c(Math.abs(a)+.5|0),w*s,w*.8*s,w*s,r[7]*3,r[8]*3)}
    solid(x-.3,z-.3,x+.3,z+.3,1)},
  // pisos pintados: baldosas de colores en las calles que cruzan el Centro alrededor de la plaza
  piso(){const P=['#e0703f','#2f6fc4','#ffd23f','#c8609a','#3f9a55','#f4efe2'];
    for(let i=-2;i<=1;i++)for(let j=-2;j<=2;j++){const x=i*B,z=j*B;if(zoneAt(x,z)!='centro'&&zoneAt(x,z)!='plaza')continue;
      if(j==0||j==-1)for(let q=-11;q<11;q+=2)for(let a=0;a<2;a++)flat('flat',x+12.2+a*1.9,z+q+.1,x+13.8+a*1.9,z+q+1.9,.012,1,hpick(P,x+a,z+q,61));
      if(i==0||i==-1)for(let q=-11;q<11;q+=2)for(let a=0;a<2;a++)flat('flat',x+q+.1,z+12.2+a*1.9,x+q+1.9,z+13.8+a*1.9,.012,1,hpick(P,x+q,z+a,62))}}
};
tree=function(x,z,s,col){UrbeKit.tree(x,z,s,col)};
(()=>{const h=Mundo.hitos;Mundo.hitos=function(){const r=h.apply(this,arguments);try{UrbeKit.piso()}catch(e){console.warn('urbeKit',e)}return r}})();
