// Que rinda: el juego dibujaba todos los cuadros que podía (180 por segundo en un monitor rápido) y a resolución completa de Retina,
// así que la placa estaba siempre al 100%: ventiladores, calor y tirones. Acá se dibuja a ritmo parejo y la resolución se acomoda sola a lo que la compu aguanta.
// La capa de textos y carteles (OV) queda siempre nítida: solo cambia la resolución de la ciudad.
const Rinde={
  iv:16.7,I:[],F:[],G:[],r:0,tope:9,topeT:0,at:0,fr:0,nq:0,fps:60,gms:0,
  max(){return Math.min(devicePixelRatio||1,[1,1.25,1.6][OPT.q])},min(){return Math.min(devicePixelRatio||1,[.75,.8,.9][OPT.q])},
  poner(r){r=Math.round(clamp(r,this.min(),this.max())*20)/20;r=clamp(r,this.min(),this.max());if(Math.abs(r-this.r)<.03)return false;this.r=r;R.setPixelRatio(r);return true},
  // Cuántas pasadas del monitor hay que esperar entre un cuadro y otro para quedar cerca del ritmo elegido
  paso(){const lim=OPT.fps===0?0:!document.hasFocus()?30:OPT.fps||60;return lim?Math.max(1,Math.round(1000/this.iv/lim)):1},
  meta(){return this.iv*this.paso()},
  // Tiempo real de la placa, medido uno de cada diez cuadros cuando el navegador lo permite
  medir(f){const gl=R.getContext();if(this.x===undefined)this.x=gl.getExtension?.('EXT_disjoint_timer_query_webgl2')||null;if(this.q){const ok=gl.getQueryParameter(this.q,gl.QUERY_RESULT_AVAILABLE);if(ok){if(!gl.getParameter(this.x.GPU_DISJOINT_EXT)){const v=gl.getQueryParameter(this.q,gl.QUERY_RESULT)/1e6;if(v>.2&&v<400)this.G.push(v)}gl.deleteQuery(this.q);this.q=null}}
    if(!this.x||this.q||++this.nq%10)return f();const q=gl.createQuery();gl.beginQuery(this.x.TIME_ELAPSED_EXT,q);try{f()}finally{gl.endQuery(this.x.TIME_ELAPSED_EXT);this.q=q}},
  // Cada segundo y medio: si se pierden cuadros o la placa va justa, baja; si sobra bastante, sube. Si subir salió mal, no insiste por un minuto
  ver(t){const n=this.F.length;if(t-this.at<1500||n<20)return;this.at=t;const M=this.meta(),mal=this.F.filter(v=>v>M*1.45).length/n;this.fps=Math.round(1000*n/this.F.reduce((a,b)=>a+b,0));const g=this.G.length?this.G.sort((a,b)=>a-b)[this.G.length>>1]:0;this.gms=g;this.F=[];this.G=[];if(OPT.res||mode!='play'||document.hidden)return;
    if(g?g>M*.86||mal>.06&&g>M*.6:mal>.12){this.tope=this.r-.04;this.topeT=t+6e4;this.poner(this.r*(g?clamp(Math.sqrt(M*.7/g),.8,.95):.92))}
    else if(mal<.04&&(g?g<M*.62:mal<.01)&&this.r<this.max()){if(t>this.topeT)this.tope=9;const q=this.r+.1;if(q<=this.tope)this.poner(q)}},
  // Los programas de la placa se compilan antes de jugar, no en el medio de una pelea
  calentar(){try{const a=R.getRenderTarget();if(!FX.post)FX.init();if(OPT.q)R.setRenderTarget(FX.rt);(R.compileAsync?R.compileAsync(scene,cam):Promise.resolve(R.compile(scene,cam))).catch(()=>0);R.setRenderTarget(a)}catch(e){console.warn('calentar',e)}},
  txt(){const f=this.fps,r=Math.round(this.r/Math.min(devicePixelRatio||1,2)*100);return`Ahora: ${f} cuadros por segundo, ciudad al ${r}% de tu pantalla${this.gms?`, la placa tarda ${this.gms.toFixed(1)} ms de ${this.meta().toFixed(0)}`:''}.`}};
{const rz=resize;resize=function(){rz.apply(this,arguments);Rinde.r=0;Rinde.poner(OPT.res?OPT.res==1?Rinde.max():Rinde.min():Rinde.ini||Math.min(Rinde.max(),1.3))};
  let lt=0,lr=0;loop=function(t){requestAnimationFrame(loop);const d=t-lr;lr=t;if(d>2&&d<60){const I=Rinde.I;I.push(d);if(I.length>=80){I.sort((a,b)=>a-b);const v=Rinde.ivr=I[I.length>>2];Rinde.iv=clamp(v,4,v>25&&Rinde.gms&&Rinde.gms<12?34:17);Rinde.I=[]}}
    if(window.HOLD)return;const e=t-lt,p=Rinde.paso();if(p>1&&e<Rinde.iv*(p-.5))return;lt=t;if(e<250)Rinde.F.push(e);const dt=Math.min(.05,e/1000||.016);frame(dt);Rinde.ver(t)};
  const fr=FX.render;FX.render=function(...a){const s=OPT.q>1&&(devicePixelRatio||1)<1.3?4:2;if(this.rt&&this.rt.samples!=s){this.rt.dispose();this.rt.samples=s}Rinde.medir(()=>fr.apply(this,a))};
  const en=enter;enter=function(...a){const r=en.apply(this,a);Rinde.calentar();setTimeout(()=>mode=='play'&&Rinde.calentar(),2500);return r};
  const op=WIN.opts;WIN.opts=function(){const r=op.call(this),b=(k,v,t,on)=>`<button class="ch ${on?'on':''}" data-rd="${k}:${v}">${t}</button>`,f=OPT.fps??60,q=OPT.res||0;r[1]=r[1].replace('<h3>Luz</h3>',()=>`<h3>Fluidez</h3><div class="row">${b('fps',60,'Pareja, 60',f==60)}${b('fps',0,'Sin límite',f===0)}${b('fps',30,'Ahorro, 30',f==30)}</div><div class="row" style="margin-top:6px">${b('res',0,'Resolución automática',!q)}${b('res',1,'Siempre alta',q==1)}${b('res',2,'Siempre baja',q==2)}</div><p>${Rinde.txt()} Pareja y automática es lo mejor para notebooks: calienta menos y no pega tirones.</p><h3>Luz</h3>`);return r}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-rd]');if(!b)return;const[k,v]=b.dataset.rd.split(':');OPT[k]=+v;sOpt();resize();ui.draw()});
