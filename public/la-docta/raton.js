// Mirar con el mouse: una sola velocidad, con o sin el click apretado, con el fierro o en primera persona.
// De fábrica el puntero no se traba (OPT.ml 0): se esconde, y contra el borde de la ventana la cámara sigue girando. Así el navegador no muestra su cartel.
// Con OPT.ml en 1 se traba como en cualquier juego de tiros, con el aviso del navegador. OPT.ms es la sensibilidad.
const Raton={x:null,y:null,f:0,
  v:()=>.0031*(OPT.ms||1),
  on:()=>mode=='play'&&!ui.cur&&(Mira.on||Primera.on)&&!isTouch,
  tick(dt){const on=this.on();if(this.o!==on){this.o=on;GL.style.cursor=on?'none':'';document.body.classList.toggle('mraton',on&&!OPT.ml)}if(!on||OPT.ml||this.x==null||!document.hasFocus())return;
    // borde: gira cada vez más rápido cuanto más cerca. Afuera de la ventana sigue un momento y para
    const m=Math.min(70,VW*.06),e=(v,t)=>v<m?-(1-Math.max(0,v)/m):v>t-m?1-Math.max(0,t-v)/m:0,X=e(this.x,VW),Y=e(this.y,VH);if(this.f&&performance.now()-this.f>700)return;
    if(X||Y){const q=dt/this.v()*2.7*Math.min(1.5,OPT.ms||1);Mira.on?Mira.mirar(X*Math.abs(X)*q,Y*Math.abs(Y)*q*.3,this.v()):Primera.look(X*Math.abs(X)*q,Y*Math.abs(Y)*q*.3,this.v())}},
  ui(){const l=!!OPT.ml,s=OPT.ms||1;return`<h3>Mouse para apuntar</h3><div class="row"><button class="ch ${l?'':'on'}" data-ml="0">Libre, sin cartel</button><button class="ch ${l?'on':''}" data-ml="1">Trabado</button></div><p>Libre: contra el borde de la pantalla la cámara sigue girando. Trabado: gira sin límite, pero el navegador muestra su aviso cada vez.</p><div class="row">${[.6,.8,1,1.3,1.7,2.2].map((v,i)=>`<button class="ch ${s==v?'on':''}" data-ms="${v}">${['Muy lenta','Lenta','Normal','Rápida','Muy rápida','Al palo'][i]}</button>`).join('')}</div>`}};
addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;const dx=Raton.x==null?0:e.clientX-Raton.x,dy=Raton.x==null?0:e.clientY-Raton.y;Raton.x=e.clientX;Raton.y=e.clientY;Raton.f=0;if(!OPT.ml&&Primera.on&&!Mira.on&&Raton.on())Primera.look(clamp(dx,-200,200),clamp(dy,-200,200),Raton.v())},true);
document.addEventListener('mouseleave',()=>{Raton.f=performance.now()});
addEventListener('click',e=>{const b=e.target.closest?.('[data-ml],[data-ms]');if(!b)return;if(b.dataset.ml!=null){OPT.ml=+b.dataset.ml;if(!OPT.ml&&document.pointerLockElement)document.exitPointerLock()}else OPT.ms=+b.dataset.ms;sOpt();AU.fx('click');ui.draw()});
{const s=document.createElement('style');s.textContent='.mraton{cursor:none}.mraton .pn,.mraton .pn *{pointer-events:none!important}';document.head.append(s)}
{const t=Primera.tick;Primera.tick=function(dt){t.call(this,dt);Raton.tick(dt)};const op=WIN.opts;WIN.opts=function(){const r=op.call(this);r[1]=r[1].replace('<h3>Luz</h3>',()=>Raton.ui()+'<h3>Luz</h3>');return r}}
