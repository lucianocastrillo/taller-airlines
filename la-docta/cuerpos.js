// Cuerpos de acá. Nadie es modelo ni superhéroe: cintura sin marcar, hombros caídos, panza, flacos consumidos, petisos anchos, gente doblada de laburar.
// 1 La base de todos cambia (también la tuya). 2 A cada vecino y enemigo sin cuerpo elegido le toca un tipo, siempre el mismo según su pinta. 3 Cada tipo se para distinto.
// po: [cuánto se dobla el pecho, cuánto adelanta la cabeza, cuánto tira el cuerpo para atrás, de costado, rodillas, hombros para adelante]
const TIPO=[
  {n:'Consumido',cu:'f',fo:{pz:-4,ho:-3,pc:-4,ca:-3,cl:2,br:-4,ma:3,pi:-4,zp:2,na:2,jo:1},po:[.26,.1,0,.05,.16,.3]},
  {n:'Panza de birra',fo:{pz:1,ho:-2,pc:1,ca:0,cl:-3,md:3,br:-1,ma:1,pi:-3,zp:1,na:2},pa:1,po:[.06,.05,.13,0,.03,.1]},
  {n:'Petiso ancho',fo:{pz:1,ho:2,pc:1,ca:2,cl:-4,cz:2,md:3,br:3,ma:2,pi:3,ch:2,zp:1},pa:.45,po:[.13,.07,0,0,.08,.22],al:.9},
  {n:'Largo doblado',cu:'f',fo:{pz:-1,ho:-2,pc:-3,ca:-2,cl:4,br:-2,ma:3,pi:-3,zp:2,na:3,or:2,jo:1},po:[.3,.11,0,-.04,.1,.26],al:1.07},
  {n:'Gastado',fo:{pz:0,ho:-2,pc:-2,ca:1,cl:-1,br:-1,ma:1,pi:0,zp:1,na:1,or:1},pa:.4,po:[.2,.1,.04,.03,.06,.22]},
  {n:'Ex boxeador',fo:{pz:1,ho:2,pc:1,ca:0,cl:-4,md:4,br:2,ma:3,pi:-1,ch:-3,zp:1,na:4,or:3},pa:.6,po:[.24,.1,0,-.05,.13,.36]},
  {n:'Cadera vencida',fo:{pz:1,ho:-3,pc:0,ca:3,cl:-2,br:1,pi:3,ma:0,zp:0},pa:.5,po:[.14,.07,.05,.07,.05,.14]}];
for(const t of TIPO)t.F=fo(t.fo);
const Cuerpos={
  tipo(L){if(!L||L.obj||L.dog)return null;const f=Forma.re.test(L.fo||'')?L.fo:'';if(f)return TIPO.find(t=>t.F==f)||null;if('cls'in L)return null;const h=Mod.hash(`${L.skin}${L.hairc}${L.hood}${L.pants}${L.cap}${L.hair}`);if(L.lindo)return TIPO[4];return(L.scale||1)>1.5?TIPO[h%2?5:2]:TIPO[h%7]},
  // torso de todos: se ensancha la cintura, se achica el pecho y el hombro cae
  base(L,g){const G=g.torso;if(!G)return g;const fm=Mod.de(L).fem?.45:1,pa=this.tipo(L)?.pa||0,P=G.attributes.position.array,J=G.attributes.skinIndex.array,W=G.attributes.skinWeight.array,H=RB.indexOf('head'),n=P.length/3;for(let i=0;i<n;i++){let hw=0;for(let a=0;a<4;a++)if(J[i*4+a]==H)hw+=W[i*4+a];if(hw>.5)continue;const j=i*3,y=P[j+1],x=P[j],z=P[j+2],ci=Math.exp(-(((y-.19)/.16)**2)),pe=Math.exp(-(((y-.47)/.13)**2)),ho=smo(.44,.6,y)*(1-smo(.66,.78,y)),ax=Math.abs(x);
      P[j]=x*(1+.2*fm*ci-.13*pe-.07*ho);P[j+2]=z*(1+(z>0?.13:.05)*ci-(z>0?.2:.02)*pe)+.035*fm*ci*(z>0?1:0);if(pa){const e=pa*Math.exp(-(((y-.2)/(y>.2?.19:.13))**2)),f=Math.max(0,P[j+2])/(Math.hypot(x,P[j+2])||1);P[j]*=1+.2*e;P[j+2]+=.17*e*Math.sqrt(f)}
      // ninguna panza vuela como pollera: pasado un ancho creíble la tela se junta, y el borde de abajo vuelve hacia la cadera
      if(y<.46){const q=smo(.46,.34,y),lx=.315-.05*smo(.14,-.02,y),lz=.3-.06*smo(.14,-.02,y),a1=Math.abs(P[j]),z1=P[j+2];if(a1>lx)P[j]=Math.sign(P[j])*mix(a1,lx+(a1-lx)*.22,q);if(z1>lz)P[j+2]=mix(z1,lz+(z1-lz)*.3,q);else if(z1<-.24)P[j+2]=mix(z1,-.24+(z1+.24)*.3,q)}P[j+1]=y-.075*smo(.12,.36,ax)*smo(.36,.56,y)}
    Forma.fin(G);return g},
  pone(A){const L=A.look,t=this.tipo(L);A.po=t?t.po:[.09,.045,0,.012,.03,.1];A.armL.position.x*=.9;A.armR.position.x*=.9;A.armL.position.y-=.055;A.armR.position.y-=.055;A.head.position.z+=A.po[1]*.75;A.head.position.y-=A.po[1]*.22},
  post(A){const q=A.po;if(!q||!A.chest||A.look.dog||['dead','floor'].includes(A.pose)||A.moto||A.manos||A.pies||A.cg)return;const v=Math.hypot(A.rg?.vx||0,A.rg?.vz||0),at=A.atk>0||A.ak||A.grd>.3?.35:1,k=at*(1-.6*smo(2.5,6,v)),s=A.seated?.6:1;
    A.chest.rotation.x+=q[0]*k*s;A.head.rotation.x-=q[0]*k*s*.72;if(!A.seated){A.torso.rotation.x-=q[2]*k;A.torso.rotation.z+=q[3]*k;A.head.rotation.z-=q[3]*k*.6}
    if(at==1&&!A.pa){A.armL.rotation.x+=q[0]*k*.8;A.armR.rotation.x+=q[0]*k*.8;A.armL.rotation.y+=q[5]*k;A.armR.rotation.y-=q[5]*k}}};
{const m0=Mod.de;Mod.de=function(L){const r=m0.call(this,L);if(L&&!L.cu&&!('cls'in L)){const t=Cuerpos.tipo(L);if(t?.cu)return{...r,cu:t.cu}}return r};
 const d0=Forma.de;Forma.de=function(L){if(this.re.test(L.fo||''))return L.fo;const t=Cuerpos.tipo(L);return t?t.F:d0.call(this,L)};
 const c0=Mod.cuerpo;Mod.cuerpo=function(L,d){return Cuerpos.base(L,c0.call(this,L,d))};
 const b0=Rig.build;Rig.build=function(A,g,w){b0.call(this,A,g,w);if(!A.look.dog&&!A.look.obj&&A.chest)Cuerpos.pone(A)};
 const o0=Rig.one;Rig.one=function(A,dt){o0.call(this,A,dt);Cuerpos.post(A)};
 // en el creador, los tipos de acá van primero
 FEOS.unshift(...TIPO.map(t=>[t.n,t.fo]))}
// los que te buscan: el consumido, el ex boxeador, el de la panza y el largo que camina doblado
Crudo.F=[0,5,1,3].map(i=>TIPO[i].fo);
