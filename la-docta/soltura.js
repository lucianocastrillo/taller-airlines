// Soltura: la última capa sobre el esqueleto. Nada se mueve en bloque: la cadera manda, el pecho contesta, la cabeza llega tarde y las manos cuelgan y se hamacan.
// Todo son resortes que persiguen lo que hace el cuerpo, así cada frenada, giro o golpe se siente en los brazos y el cuello.
const Soltura={
  // resorte: x persigue a T. w qué tan firme, z cuánto rebota (menos de 1, se pasa y vuelve)
  sp(R,k,T,w,z,dt){const s=R.so||(R.so={}),q=s[k]||(s[k]={x:T,v:0});if(dt<=0)return q.x;const n=dt>.02?Math.ceil(dt/.016):1,h=dt/n;for(let i=0;i<n;i++){q.v+=((T-q.x)*w*w-2*z*w*q.v)*h;q.x+=q.v*h}if(!Number.isFinite(q.x)){q.x=T;q.v=0}return q.x},
  ok:A=>A.chest&&A.rg&&A.wriL&&A.pose!='dead'&&!A.ak&&!A.seated&&!A.moto&&!A.rui&&!A.pn&&!A.ago&&!A.roll&&!A.manos&&!(A.fol>0)&&!A.cam,
  // En el skate los brazos hacen equilibrio: se abren al doblar, cuelgan al ir derecho y la mano llega después
  tabla(A,dt){const R=A.rg,yw=A.root.rotation.y,dy=dt>0?wrap(yw-(R.yo??yw))/dt:0;R.yo=yw;const c=Math.cos(yw),s=Math.sin(yw),ax=(R.ax||0)*c-(R.az||0)*s,az=(R.ax||0)*s+(R.az||0)*c,gi=this.sp(R,'gi',clamp(dy,-4,4),6,.5,dt),fr=this.sp(R,'fr',clamp(az,-16,16),7,.45,dt),la=this.sp(R,'la',clamp(ax,-14,14),6,.45,dt),t=R.t||0,ab=Math.min(1,Math.abs(gi)*.35),b1=Math.sin(t*1.7),b2=Math.sin(t*2.3+1);
    A.chest.rotation.x+=.1-fr*.006+b1*.02;A.chest.rotation.z+=la*.012+b2*.025;A.chest.rotation.y+=gi*.05+b1*.03;A.head.rotation.z-=la*.008+gi*.02;A.head.rotation.x-=.08;
    for(const[n,sg]of[['L',-1],['R',1]]){const a=A['arm'+n].rotation,e=A['elb'+n].rotation,w=A['wri'+n].rotation,an=a.x,ve=dt>0?(an-(R['oa'+n]??an))/dt:0;R['oa'+n]=an;const at=this.sp(R,'at'+n,clamp(ve,-9,9),8,.38,dt);a.z+=sg*(-.14+ab*.5)+la*.02+sg*b2*.06;a.x+=-fr*.02+b1*.07*sg-gi*.1*sg;e.x=Math.min(-.08,e.x-this.sp(R,'cd'+n,A.cdo?A.cdo[sg>0?1:0]:.45,8,.5,dt)-ab*.15+b1*.06*sg-at*.07);w.x+=clamp(at*.13+b2*.12,-.7,.7);w.z+=sg*.12}},
  pone(A,dt){const R=A.rg;if(A.rui==2&&A.chest&&A.wriL&&A.pose!='dead'&&!A.ago)return this.tabla(A,dt);if(!this.ok(A)){if(R?.so)R.so.k&&(R.so.k.x=0);return}const atk=A.atk>0||A.gu>0,k=this.sp(R,'k',atk?0:1,atk?30:7,1,dt);if(k<.02)return;
    const sc=A.look.scale||1,v=Math.hypot(R.vx||0,R.vz||0)/sc,g=clamp(R.gw?.x??(v>.4?1:0),0,1),run=smo(2.2,4.9,v),ph=(R.ph||0)*6.2832,t=(R.t||0),sd=A.sd0??=(Math.random()*6.28),gd=clamp(A.grd||0,0,1),q=k*(1-gd*.6),yw=A.root.rotation.y;
    // giro y aceleración en el frente propio
    const dy=dt>0?wrap(yw-(R.yo??yw))/dt:0;R.yo=yw;const c=Math.cos(yw),s=Math.sin(yw),ax=(R.ax||0)*c-(R.az||0)*s,az=(R.ax||0)*s+(R.az||0)*c,gi=this.sp(R,'gi',clamp(dy,-6,6),9,.55,dt),fr=this.sp(R,'fr',clamp(az,-16,16),9,.5,dt),la=this.sp(R,'la',clamp(ax,-14,14),9,.5,dt);
    // ---- parado: el peso va de una pierna a la otra, respira y se acomoda
    const i0=(1-g)*q,w0=Math.sin(t*.42+sd),pe=this.sp(R,'pe',Math.sign(w0)*Math.min(1,Math.abs(w0)*2.4),2.2,.9,dt),re=Math.sin(t*1.55+sd);
    const cad=Math.cos(ph),sen=Math.sin(ph),m=g*q,am=mix(.8,.3,run);
    A.torso.rotation.z+=pe*.055*i0-m*sen*.035*am+la*.004*q;A.torso.rotation.y+=pe*.05*i0;A.torso.rotation.x+=.035*i0;
    const ch=A.chest.rotation;ch.z+=-pe*.085*i0+m*sen*.07*am;ch.y+=-pe*.06*i0-m*cad*mix(.09*.8,.15,run);ch.x+=.045*q*(1-run)+re*.012*i0+m*Math.cos(ph*2+.6)*.022-fr*.004*q;
    // la cabeza llega tarde a todo
    const hd=A.head.rotation;hd.z+=this.sp(R,'hz',pe*.06*i0-m*sen*.045*am-gi*.022,7,.5,dt)*q;hd.y+=this.sp(R,'hy',-clamp(gi,-4,4)*.06,8,.6,dt)*q;hd.x+=this.sp(R,'hx',m*Math.cos(ph*2+1.5)*.035-.02*q+fr*.007,10,.45,dt)*q;
    // ---- brazos: cuelgan del hombro y el codo y la muñeca llegan después
    const libre=(A.pose||'idle')=='idle'&&!A.cheer&&!A.cg,cl=A.look.cls,cruz=!g&&cl&&['pesado','curandera','skater'].includes(cl)&&g<.3;
    for(const[n,sg]of[['L',-1],['R',1]]){const a=A['arm'+n],e=A['elb'+n],w=A['wri'+n],an=a.rotation.x,ve=dt>0?(an-(R['oa'+n]??an))/dt:0;R['oa'+n]=an;const at=this.sp(R,'at'+n,clamp(ve,-9,9),11,.42,dt);
      if(libre&&!cruz&&!(A.bol>.3)){const z=q*(1-gd*.5);a.rotation.x+=(re*.018*(sg>0?1:-1)+Math.sin(t*.9+sd+sg)*.022)*i0+(-fr*.012)*z;a.rotation.z+=-sg*(A.af?0:.13*(1-g))*z+sg*(.03+Math.max(0,sg*pe)*.05)*i0+(la*.008-gi*.03)*z+sg*m*.03*(1-run);a.rotation.y+=-sg*m*Math.max(0,sg*cad)*.1*(1-run);
        // codo con retraso: se dobla cuando el brazo viene para adelante y se estira cuando se va
        e.rotation.x+=clamp(-at*.045*(1-run),-.4,.25)*z-.05*i0;if(e.rotation.x>.02)e.rotation.x=.02;
        const la2=this.sp(R,'mu'+n,at,9,.3,dt);w.rotation.x+=clamp(at*.05+(at-la2)*.05*run,-.6,.6)*z+.1*i0;w.rotation.y+=sg*clamp(la2*.03,-.3,.3)*z*run;w.rotation.z+=sg*(.08*i0+clamp(gi*.05,-.3,.3)*z)}else w.rotation.x+=clamp(at*.03,-.25,.25)*q}
    if(libre&&!cruz)Marcha.separa(A,q);
    // los hombros suben y bajan con el paso y la respiración
    if(A.armL.y0===undefined){A.armL.y0=A.armL.position.y;A.armR.y0=A.armR.position.y}if(A.armL.z0===undefined){A.armL.z0=A.armL.position.z;A.armR.z0=A.armR.position.z}/* el hombro va y viene con el brazo */A.armL.position.z=A.armL.z0-clamp(A.armL.rotation.x-.2,-1,1)*.045*m*run;A.armR.position.z=A.armR.z0-clamp(A.armR.rotation.x-.2,-1,1)*.045*m*run;A.armL.position.y=A.armL.y0+(re*.006*i0+m*sen*.02*am+pe*.012*i0)*q;A.armR.position.y=A.armR.y0+(re*.006*i0-m*sen*.02*am-pe*.012*i0)*q},
  // ---- Primera persona: sin pelea los brazos van abajo y se hamacan con el paso. Se ven apenas, como pasa de verdad
  fp:{u:0},
  brazos(V,dt){const A=me.a,R=A.rg,F=this.fp,en=mode=='play'&&(A.grd>.3||A.pn||Pinas.G||time-(F.pe??-9)<1.6),u=F.u=clamp(F.u+(en?dt*6:-dt*2.6),0,1);if(A.pn||Pinas.G)F.pe=time;if(u>=1)return 0;const e=u*u*(3-2*u),sc=A.look.scale||1,v=Math.hypot(R.vx||0,R.vz||0)/sc,g=clamp(R.gw?.x||0,0,1),run=smo(2.2,4.9,v),ph=(R.ph||0)*6.2832,c=Math.cos(ph),t=time;
    const yw=OPT.yaw,dy=dt>0?wrap(yw-(F.y??yw))/dt:0;F.y=yw;F.g=(F.g||0)+(clamp(dy,-7,7)-(F.g||0))*Math.min(1,dt*7);const o=F.o||(F.o=new Float32Array(6));
    for(const[i,sg]of[[0,-1],[3,1]]){const sw=sg*c,ad=Math.max(0,sw),b=Math.sin(t*1.5+i)*.008;o[i]=sg*(.4-ad*mix(.06,.1,run)*g)+F.g*.018;o[i+1]=-.13+b+g*(ad*mix(.2,.74,run)+mix(0,.12,run))-Math.abs(F.g)*.006;o[i+2]=.16+g*(sw*mix(.3,.26,run)+mix(.05,.2,run))+b}
    return 1-e}};
{const o0=Rig.one;Rig.one=function(A,dt){o0.call(this,A,dt);if(Crudo.G&&(A===me?.a||A===Crudo.G.m.a)&&A.armL)return Crudo.poseG(A);if(A.armL)Soltura.pone(A,dt)};
 // puños: la versión en guardia se mezcla con los brazos sueltos
 const p0=Pinas1.cam;Pinas1.cam=function(V,dt){const k=Soltura.brazos(V,dt);this.sue=k;return p0.call(this,V,dt)};
 const pc=Primera.cam,P1=new THREE.Vector3(),Q1=new THREE.Vector3();Primera.cam=function(dt){pc.call(this,dt);const A=me?.a,V=this;if(!V.vm?.visible||!V.R||!A||A.pu||me.drive||A.ak||FIE.u>.05||me.a.seated||me.ride||A.atk>0||A.roll||mode!='play'||Mira.on){return}const k=Soltura.brazos(V,Math.min(dt,.05));if(k<.02)return;const o=Soltura.fp.o;for(const[a,e,i,s]of[[V.L,V.Le,0,-1],[V.R,V.Re,3,1]]){const qa=a.quaternion.clone(),qe=e.quaternion.clone();P1.set(o[i],o[i+1]+(s>0?.12:0),o[i+2]+(s>0?.06:0)).sub(a.position);Rig.ik(a,e,P1,Q1.set(s*.6,-.3,-.9),AL,-1);a.quaternion.slerpQuaternions(qa,a.quaternion.clone(),k);e.quaternion.slerpQuaternions(qe,e.quaternion.clone(),k)}}}
