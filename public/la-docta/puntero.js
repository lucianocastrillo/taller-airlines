// El mouse para mirar, hecho de nuevo. Mientras apuntás o vas en primera persona el puntero queda trabado y escondido, como en cualquier juego de tiros.
// Se traba con el primer click o la primera tecla. Al abrir una ventana lo suelta el juego (no vos), y así el navegador lo vuelve a trabar sin mostrar su cartel de nuevo.
// Escape lo suelta: aparece el puntero y con un click volvés. Si el navegador no deja trabarlo, queda el modo libre de antes.
const Puntero={L:0,mio:0,esc:0,t:0,no:0,sk:0,
  va:()=>mode=='play'&&!isTouch&&!ui.cur&&(Mira.on||Primera.on)&&!me?.dead,
  pide(){if(this.L||this.no>2||!OPT.ml||performance.now()-this.t<250)return;this.t=performance.now();try{const p=GL.requestPointerLock({unadjustedMovement:false});p?.then?.(()=>{},e=>{this.falla(e)})}catch(e){this.falla(e)}},
  falla(e){if(e?.name=='InUseAttributeError')return;this.no+=e?.name=='SecurityError'?.34:1},
  suelta(){if(document.pointerLockElement){this.mio=1;document.exitPointerLock()}},
  tick(){const v=this.va();if(v!=this.v){this.v=v;if(!v)this.suelta();else{this.esc=0;if(this.hubo)this.pide()}}
    const on=v&&(this.L||!this.esc);if(on!=this.o){this.o=on;GL.style.cursor=on?'none':'';document.body.classList.toggle('mraton',!!on)}
    const c=this.c||(this.c=(()=>{const d=document.createElement('div');d.id='ptr';d.textContent='Click para volver a apuntar';document.body.append(d);return d})());c.style.display=v&&this.esc&&!this.L?'block':'none'},
  mueve(x,y){if(Mira.on)Mira.mirar(x,y,Raton.v());else if(Primera.on)Primera.look(x,y,Raton.v())}};
{ if(OPT.mlv!=3){OPT.mlv=3;OPT.ml=1}
  // Nadie más pide ni suelta la traba
  Mira.traba=()=>{};const sa=Mira.sale;Mira.sale=function(){const e=document.exitPointerLock;try{document.exitPointerLock=()=>{};return sa.call(this)}finally{delete document.exitPointerLock;if(document.exitPointerLock!==e)document.exitPointerLock=e}};
  Primera.free=()=>{};Primera.locked=()=>true;
  document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement==GL?1:0;if(l){Puntero.hubo=1;Puntero.no=0;Puntero.sk=2;Puntero.esc=0;if(!Puntero.va())Puntero.suelta()}else{if(!Puntero.mio&&Puntero.va()){Puntero.esc=1;Mira.held=0}Puntero.mio=0}Puntero.L=l});
  document.addEventListener('pointerlockerror',()=>{Puntero.no+=.5});
  const q=()=>{if(Puntero.va()&&!Puntero.L)Puntero.pide()};
  addEventListener('mousedown',e=>{if(e.target==GL){Puntero.t=0;q()}},true);
  addEventListener('keydown',e=>{if(e.key!='Escape'&&!Puntero.esc)setTimeout(q,30)},true);
  // Un solo lugar por donde entra el movimiento
  addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;if(!Puntero.va())return;if(Puntero.L){if(Puntero.sk>0)return void Puntero.sk--;let x=e.movementX,y=e.movementY;const m=Math.max(260,VW*.3);if(Math.abs(x)>m||Math.abs(y)>m)return;Puntero.mueve(x,y)}else if(Puntero.esc)e.stopImmediatePropagation()},true);
  const s=document.createElement('style');s.textContent='#ptr{display:none;position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:6;pointer-events:none;background:#0c0a10;color:#ffb02e;font:italic 800 24px/1.2 "Barlow Condensed",sans-serif;padding:8px 26px;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}';document.head.append(s);
  const t=Raton.tick;Raton.tick=function(dt){Puntero.tick();if(Puntero.L||Puntero.esc||!Puntero.va())return;const c=GL.style.cursor;t.call(this,dt)};
  Raton.ui=()=>{const v=OPT.ms||1;return`<h3>Mouse para apuntar</h3><div class="row">${[.6,.8,1,1.3,1.7,2.2].map((k,i)=>`<button class="ch ${v==k?'on':''}" data-ms="${k}">${['Muy lenta','Lenta','Normal','Rápida','Muy rápida','Al palo'][i]}</button>`).join('')}</div><div class="row"><button class="ch ${OPT.ml?'on':''}" data-ml="1">Trabado</button><button class="ch ${OPT.ml?'':'on'}" data-ml="0">Libre</button></div><p>Trabado gira sin límite, y el aviso del navegador sale una sola vez. Con Escape soltás el puntero.</p>`}}
// Si tenías el fierro en la mano y abriste una ventana, al cerrarla seguís apuntando
{const o=ui.open;ui.open=function(...a){if(!ui.cur)Puntero.re=mode=='play'&&!isTouch&&Mira.on?{y:OPT.yaw,p:Mira.pt}:0;return o.apply(this,a)};const c=ui.close;ui.close=function(...a){const r=c.apply(this,a),q=Puntero.re;Puntero.re=0;if(q&&mode=='play'&&!Mira.on&&Mira.entra()){OPT.yaw=q.y;Mira.pt=q.p}return r}}
// Con el fierro en la mano, la rueda cambia de fierro
{let w=0,t=0;addEventListener('wheel',e=>{if(!Puntero.va()||!Mira.on)return;e.preventDefault();e.stopImmediatePropagation();const n=performance.now();if(n-t>300)w=0;w+=e.deltaY;if(Math.abs(w)<24||n-t<130)return;const s=Math.sign(w);w=0;t=n;if(Olas.loan)return Armas.next();const a=Armas.ar(),L=(Armas.orden||AK).filter(k=>a.own[k]);if(L.length<2)return;a.sel=L[(L.indexOf(Armas.sel())+s+L.length)%L.length];Armas.rl=0;FIE.show();AU.fx('click');ui.dirty=1;log(ARM[a.sel].n+'.')},{capture:true,passive:false})}
