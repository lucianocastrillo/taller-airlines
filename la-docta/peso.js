// Caminar con peso: arrancar, frenar y doblar llevan un instante, y el cuerpo (rig.js) se inclina solo con esa aceleración.
// Los números son cortos a propósito: se siente el peso sin que el personaje deje de obedecer. Con patines o skate resbala más.
const Peso={V:{x:0,z:0,k:0},t:0,
  // hacia (tx,tz) metros por segundo; devuelve la velocidad de este cuadro. PV.k es la rapidez
  va(tx,tz,dt,man,l){const V=this.V;if(time-this.t>.15){const s=me.dash||me.roll?1:0;V.x=tx*s;V.z=tz*s}this.t=time;
    if(this.ro){this.ro=0;V.x=tx;V.z=tz}
    const s0=Math.hypot(V.x,V.z),s1=Math.hypot(tx,tz),co=s0>.5&&s1>.5?(V.x*tx+V.z*tz)/s0/s1:1,ru=Ruedas.on;
    // ritmo: arrancar 7, frenar 9, media vuelta 6 (se clava y sale); peleando responde más rápido: 10, 13 y 8. Con el fierro en la mano o yendo solo por un camino, más directo
    const pe=mobs.some(m=>m.agg&&m.a&&m.st!='dead'&&dist(m,me)<7);let r=pe?l>.02?co<-.2?8:co<.6?11:10:13:l>.02?co<-.2?6:co<.6?8:7:9;if(ru)r=l>.02?4.5:2.2;if(Mira.on)r=18;if(!man&&l>.02)r=24;if(!man&&me.path&&!me.path.length&&!ru&&l<.02&&s0<2.4)r=20;
    const e=1-Math.exp(-r*dt);V.x+=(tx-V.x)*e;V.z+=(tz-V.z)*e;V.k=Math.hypot(V.x,V.z);if(l<=.02&&V.k<.12){V.x=V.z=V.k=0}
    // frenada o media vuelta a la carrera: polvo y ruido de suela
    if(!ru&&s0>4.2&&(l<.02||co<-.3)&&(this.fr||0)<time){this.fr=time+.45;puff(me.x+V.x*.05,.2,me.z+V.z*.05,'#b8ac9a',4,.9,.5,.35)}
    return V},
  // contra una pared se pierde la velocidad que iba hacia ella; si venías corriendo, el cuerpo acusa el golpe
  pared(V,dt){const x=me.x,z=me.z;collide(me);if(!T&&!In.r)Ram.muro(me,Math.max(me.y||0,Salta.y||0));const dx=me.x-x,dz=me.z-z,d=Math.hypot(dx,dz);if(d>1e-4&&dt>0){const nx=dx/d,nz=dz/d,h=V.x*nx+V.z*nz;if(h<0){V.x-=nx*h;V.z-=nz*h;V.k=Math.hypot(V.x,V.z);if(h<-4&&(this.gp||0)<time){this.gp=time+.8;me.a.imp={x:nx,z:nz,m:Math.min(.5,-h*.07)}}}}this.gente(V)},
  // hombro con hombro: el que va por la vereda se corre, trastabilla y te lo dice
  D:['¡Eh, mirá por dónde vas!','Tranqui, culiado','¡Permiso se dice!','¿Qué hacés, loco?','Uh, perdón, perdón','Fijate, che'],
  gente(V){if(V.k<1.5||me.y>.4||!LIFE.A)return;for(const a of LIFE.A.ped){if(!a.act?.root.visible||(a.pc||0)>time||a.hide>0)continue;const dx=a.x-me.x,dz=a.z-me.z,d=Math.hypot(dx,dz);if(d>.62||d<.01||(dx*V.x+dz*V.z)<0)continue;const nx=dx/d,nz=dz/d,f=Math.min(1,V.k/6);a.pc=time+1.6;a.wait=.5+f*.6;a.act.imp={x:nx,z:nz,m:.35+.5*f};me.a.imp={x:-nx,z:-nz,m:.16+.2*f};
      // la ronda no se corre: el empujón es un desvío que vuelve solo
      a.ex=nx*(.35+.4*f);a.ez=nz*(.35+.4*f);if(blocked(a.x+a.ex,a.z+a.ez))a.ex=a.ez=0;V.x*=.55;V.z*=.55;V.k*=.55;AU.fx?.('hit');if((this.dt||0)<time&&Math.random()<.6){this.dt=time+5;say({x:a.x,z:a.z,a:a.act},this.D[Math.random()*this.D.length|0],2)}}}};
{const n=Gente.near;Gente.near=function(a,on,x,z,f,mv,dt){if(on&&a.wait>0){a.wait-=dt;a.t-=a.v*a.dir*dt*(a.go||0);mv=0}if(on&&a.ex){const k=Math.exp(-dt*1.6);if(!(a.wait>0)){a.ex*=k;a.ez*=k}if(Math.abs(a.ex)+Math.abs(a.ez)<.02)a.ex=a.ez=0;a.sx=(a.sx||0)+(a.ex-(a.sx||0))*Math.min(1,dt*9);a.sz=(a.sz||0)+(a.ez-(a.sz||0))*Math.min(1,dt*9);x+=a.sx;z+=a.sz}return n.call(this,a,on,x,z,f,mv,dt)}}
