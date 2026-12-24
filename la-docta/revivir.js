// Levantar a un amigo en la calle: si caés y hay alguien cerca, tenés 25 segundos para que te levanten (E al lado del caído). Si no, volvés a la plaza.
// Usa el mismo aviso que las raids (rv: a quién y cuándo). El que se salva recupera la experiencia que había perdido.
const Rev={
  around(r=70){return Net.list().filter(a=>a.a&&!a.s.i&&a.s.h>0&&dist(a,me)<r)},
  down(l){me.xl=l;this.wait()},
  wait(){if(T||me.wt||!this.around().length)return;me.dead=25;me.wt=1;say(me,pick(['¡Levantame, culiado!','¡Una mano acá!','Decile a mi vieja que la quiero...']),4)},
  near(){if(me.dead||T||me.drive||me.ride)return null;const a=Net.list().filter(a=>a.a&&!a.s.i&&a.s.h<=0&&dist(a,me)<2.6).sort((a,b)=>dist(a,me)-dist(b,me))[0];return a?{k:'levantar',o:a,t:'Levantar a '+a.s.n}:null},
  go(a){me.a.face=face(me,a);job('Levantando a '+a.s.n,2.2,'armar',()=>{if(a.s.h>0||dist(a,me)>4)return;Net.rv=[a.id,Date.now()];Rank.add('sal');AU.fx('ok');Gesto.love(a);say(me,pick(['¡Arriba, hermano!','Dale que no fue nada','¡Vamos, que falta poco!']),2.6)})},
  give(){if(me.wt&&me.dead<23.5){me.wt=0;me.dead=0;respawn()}},
  tick(){if(mode!='play')return;for(const a of Net.list()){const v=a.s.rv,k=v?v[1]:0;if(a.rvK===undefined){a.rvK=k;continue}if(a.rvK===k)continue;a.rvK=k;if(!v||T||!me.dead||v[0]!=Net.id||dist(a,me)>6)continue;me.dead=0;me.wt=0;me.a.pose='idle';P.hp=D.mhp*.5;P.mp=Math.max(P.mp,D.mmp*.4);P.xp+=me.xl||0;me.inv=4;for(const m of mobs)m.agg=0;$('#dead').hidden=true;ui.banner('¡Arriba!',a.s.n+' te levantó');log(a.s.n+' te levantó. Recuperaste la experiencia que habías perdido.','q');AU.fx('lvl');ring(me.x,me.z,3,'#8af58a',.7);ui.dirty=1}
    if(me.dead&&!T&&!me.wt)this.wait();if(!me.wt)return;if(!me.dead){me.wt=0;$('#dead button').hidden=true;$('#dead button').textContent='Levantarte solo';return}if(!this.around(90).length&&me.dead>3.4)me.dead=3.4;const p=$('#dead p'),t=`Que te levante un amigo: le quedan ${Math.ceil(me.dead)} s`,b=$('#dead button');if(p.textContent!=t)p.textContent=t;b.hidden=me.dead>23.5;b.textContent='Volver a la plaza'},
  // Sobre cada amigo caído, para encontrarlo rápido
  hud(){if(T)return;for(const a of Net.list())if(a.a&&!a.s.i&&a.s.h<=0){const p=proj(a.x,2.2+Math.sin(time*5)*.12,a.z),x=clamp(p.x,60,VW-60),y=clamp(p.y,90,VH-120);txt('¡Levantalo!',x,y,'#ff7a6a',`800 22px ${F}`,5);if(!p.on)txt(Math.round(dist(a,me))+' m',x,y+20,'#fff3dc',`700 16px ${F}`,4)}}};
RKS.push(['sal','Amigos levantados']);
