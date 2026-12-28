// La nube: el mismo personaje en cualquier compu o celular. Cuenta con apodo y clave, sin mail ni datos reales.
// Sube los tres personajes (docta.v1) y el depósito (docta.dep), cada uno comprimido y solo si cambió. Fotos, videos VHS y opciones quedan en cada equipo.
// Habla solo con las funciones nube_* de Supabase (nube.sql). Nunca borra lo de este equipo: lo que reemplaza queda en docta.nube.resp.
// S.h guarda la huella de cada lugar al último guardado: comparando las tres (acá, nube, último) se sabe quién cambió y si hay que preguntar.
const Nube={URL:'https://nsgoezcltjnecgzjyvzd.supabase.co/rest/v1/rpc/',KEY:'sb_publishable__3OP_pw7W1-XxQlm1vQC6w_kIRwwhMZ',K:['0','1','2','dep'],
  S:{h:{}},f:{a:'',c:'',n:'',b:''},msg:'',est:'',conf:[],ver:[],busy:0,ask:'',
  ERR:{datos:'Apodo o clave incorrectos. Después de 5 intentos mal hay que esperar 15 minutos.',tomado:'Ese apodo ya lo tiene otro. Probá con otro.',apodo:'El apodo va de 3 a 16 letras, números, punto o guiones. Sin espacios.',clave:'La clave tiene que tener entre 6 y 72 caracteres.',lleno:'Se abrieron muchas cuentas en la última hora. Probá más tarde.',grande:'Es demasiado para la nube. Quedó guardado en este equipo.',formato:'La nube no entendió lo que mandamos. Quedó guardado en este equipo.',sesion:'Se venció la sesión. Entrá de nuevo.',version:'Esa versión ya no está.',red:'Sin internet. Seguís jugando acá y se sube cuando vuelva.',off:'La nube todavía no está prendida.'},
  init(){try{Object.assign(this.S,JSON.parse(localStorage['docta.nube']||'{}'))}catch(e){}this.S.h=this.S.h||{}},
  keep(){try{localStorage['docta.nube']=JSON.stringify(this.S)}catch(e){}},
  say(e){this.msg=this.ERR[e]||String(e);this.draw()},
  draw(){if(ui.cur=='nube')ui.draw()},
  open(){if(ui.cur=='nube')return ui.draw();this.no=1;ui.open('nube');this.no=0},
  fresh(){if(mode=='title'&&!ui.cur)title.show()},
  hash(s){if(!s)return'';let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)},
  // Lo de este equipo en un lugar, como texto ('' si está vacío), y escribirlo guardando antes una copia de lo que había
  loc(k){if(k=='dep')return localStorage['docta.dep']||'';const p=saves()[+k];return p?JSON.stringify(p):''},
  put(k,s){const o=this.loc(k);if(o&&o!=s)this.resp(k,o);if(k=='dep'){if(s)localStorage['docta.dep']=s;else localStorage.removeItem('docta.dep')}else{const a=saves();a[+k]=s?JSON.parse(s):null;localStorage['docta.v1']=JSON.stringify(a)}},
  resps(){try{return JSON.parse(localStorage['docta.nube.resp']||'[]')}catch(e){return[]}},
  resp(k,s){const L=[...this.resps(),{k,s,t:Date.now()}];while(L.length){try{localStorage['docta.nube.resp']=JSON.stringify(L.slice(-6));return}catch(e){L.shift()}}},
  sum(k,s){if(!s)return null;try{const o=JSON.parse(s);return k=='dep'?{n:'Depósito',l:(o.g||[]).length,p:o.$||0,t:0}:{n:o.name,l:o.lvl,p:o.$,t:o.ts||0}}catch(e){return null}},
  async pack(k,s,plain){if(!s)return null;let o={j:s};if(!plain&&window.CompressionStream){const b=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let t='';for(let i=0;i<b.length;i+=32768)t+=String.fromCharCode(...b.subarray(i,i+32768));o={z:btoa(t)}}return{...this.sum(k,s),h:this.hash(s),...o}},
  async unz(v){if(!v)return'';if(typeof v.j=='string')return v.j;return new Response(new Blob([Uint8Array.from(atob(v.z),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()},
  // Una función de nube.sql. 404 es que el SQL no se corrió todavía; sin respuesta es que no hay internet
  async rpc(f,a,ka){const body=JSON.stringify(a||{});let r;try{r=await fetch(this.URL+f,{method:'POST',headers:{apikey:this.KEY,'Content-Type':'application/json'},body,keepalive:!!ka&&body.length<60000})}catch(e){throw'red'}
    if(r.status==404){this.est='off';throw'off'}if(!r.ok)throw'red';this.est='ok';return r.json()},
  fail(e){if(e=='red')this.S.pend=1;this.keep();if(e=='sesion'){this.S.tk='';this.keep()}this.say(e)},
  async probe(){if(this.est=='ok'||this.est=='probando')return;this.est='probando';try{await this.rpc('nube_hola')}catch(e){if(e!='off'){this.est='';this.msg=this.ERR.red}}this.draw()},
  async entrar(nueva){const a=this.f.a.trim().toLowerCase(),c=this.f.c;if(nueva&&!/^[a-z0-9_.ñ-]{3,16}$/.test(a))return this.say('apodo');if(nueva&&(c.length<6||c.length>72))return this.say('clave');if(!a||!c)return this.say('datos');
    this.msg='Entrando...';this.draw();try{const r=await this.rpc(nueva?'nube_crear':'nube_entrar',{p_apodo:a,p_clave:c});if(r.error)return this.say(r.error);
      const same=this.S.a==r.apodo;this.S={a:r.apodo,tk:r.token,rev:0,h:same?this.S.h:{},sub:same?this.S.sub:undefined};this.f.c='';this.msg='';this.keep();await this.sync()}catch(e){this.say(e)}},
  async sync(){if(!this.S.tk||this.busy)return;this.busy=1;let r;try{r=await this.rpc('nube_cargar',{p_token:this.S.tk})}catch(e){this.busy=0;return this.fail(e)}this.busy=0;if(r.error)return this.fail(r.error);
    this.ver=r.versiones||[];this.S.cu=r.cuando;this.S.pend=0;await this.merge(r.datos||{},r.rev);this.draw()},
  // Lugar por lugar: si cambió de un solo lado se copia al otro; si cambió de los dos (o es el personaje que estás jugando) se pregunta
  async merge(C,rev){const conf=[];let up=0;for(const k of this.K){const s=this.loc(k),Lh=this.hash(s),c=C[k]||null,Ch=c?.h||'';let B=this.S.h[k];
      if(Lh==Ch){this.S.h[k]=Ch;continue}
      if(B===undefined){if(!Ch)B=Ch;else if(!Lh)B=Lh}
      const lc=Lh!=B||mode=='play'&&P&&k==String(slot),cc=Ch!=B;
      if(!cc){up=1;continue}
      if(!lc){this.put(k,await this.unz(c));this.S.h[k]=Ch;continue}
      conf.push({k,c,s})}
    this.S.rev=rev;this.conf=conf;if(this.S.sub===undefined&&!conf.length)this.S.sub=up?0:1;this.keep();this.fresh();
    if(conf.length||up&&!this.S.sub)return this.open();if(up)await this.push()},
  async push(ka){const S=this.S;if(!S.tk||!S.sub||this.busy||this.conf.length||this.est=='off')return 0;this.busy=1;let n=0;
    try{const ch={},h={};for(const k of this.K){const s=this.loc(k),x=this.hash(s);if(x!=(S.h[k]??'')){ch[k]=await this.pack(k,s,ka);h[k]=x}}
      if(!(n=Object.keys(ch).length)){S.pend=0;return 0}
      const r=await this.rpc('nube_guardar',{p_token:S.tk,p_base:S.rev|0,p_cambios:ch},ka);
      if(r.conflicto){this.busy=0;await this.merge(r.datos||{},r.rev);return n}
      if(r.error){this.fail(r.error);return 0}
      S.rev=r.rev;Object.assign(S.h,h);S.cu=r.cuando;S.pend=0}
    catch(e){this.fail(e);return 0}finally{this.busy=0;this.keep();this.draw()}return n},
  async guardar(){this.S.sub=1;if(mode=='play'&&P)save();const n=await this.push();if(this.S.tk&&!this.S.pend&&!this.conf.length&&this.est!='off'){this.msg=n?'Guardado en la nube.':'Ya estaba todo guardado.';await this.sync()}},
  async elegir(k,w){const x=this.conf.find(x=>x.k==k);if(!x)return;if(w=='nube'){if(mode=='play'&&P&&k==String(slot))leave();this.put(k,await this.unz(x.c))}
    this.S.h[k]=x.c?.h||'';this.conf=this.conf.filter(y=>y!=x);this.keep();this.fresh();if(!this.conf.length){this.S.sub=1;await this.push();await this.sync();this.msg='Listo. Lo que no elegiste quedó guardado como copia.'}this.open()},
  async volver(rev){this.ask='';try{const r=await this.rpc('nube_volver',{p_token:this.S.tk,p_rev:rev});if(r.error)return this.fail(r.error);if(mode=='play'&&P)leave();
      for(const k of this.K){const c=r.datos?.[k]||null;this.put(k,await this.unz(c));this.S.h[k]=c?.h||''}this.S.rev=r.rev;this.keep();this.fresh();this.msg='Volviste a esa versión. Lo de antes quedó como copia.';await this.sync();this.open()}catch(e){this.fail(e)}},
  async clave(){if(this.f.n.length<6||this.f.n.length>72)return this.say('clave');try{const r=await this.rpc('nube_clave',{p_token:this.S.tk,p_vieja:this.f.c,p_nueva:this.f.n});if(r.error)return this.fail(r.error);this.f.c=this.f.n='';this.say('Clave cambiada. Los otros equipos tienen que entrar de nuevo.')}catch(e){this.fail(e)}},
  async salir(){this.rpc('nube_salir',{p_token:this.S.tk}).catch(()=>{});this.S.tk='';this.conf=[];this.keep();this.fresh();this.say('Cerraste la sesión. Lo de este equipo sigue acá.')},
  async borrar(){try{const r=await this.rpc('nube_borrar',{p_token:this.S.tk,p_clave:this.f.b});if(r.error)return this.fail(r.error);this.S={h:{}};this.f.b='';this.ask='';this.conf=[];this.keep();this.fresh();this.say('Cuenta borrada, y todo lo que había en la nube. Lo de este equipo sigue acá.')}catch(e){this.fail(e)}},
  rec(i){const x=this.resps()[i];if(!x)return;const a=saves(),j=[0,1,2].find(j=>!a[j]);if(j==null)return this.say('No hay lugar libre. Liberá uno en Personajes.');a[j]=JSON.parse(x.s);try{localStorage['docta.v1']=JSON.stringify(a)}catch(e){}this.fresh();this.say(`Recuperado en el lugar ${j+1}.`);this.push()},
  act(a,v){this.msg='';switch(a){case'entrar':case'crear':return this.entrar(a=='crear');case'elegir':return this.elegir(...v.split(':'));case'guardar':return this.guardar();case'nosubir':this.S.sub=0;this.keep();break;
    case'pvolver':this.ask='v'+v;break;case'volver':return this.volver(+v);case'clave':return this.clave();case'salir':return this.salir();case'pborrar':this.ask='borrar';break;case'borrar':return this.borrar();case'nada':this.ask='';break;case'rec':return this.rec(+v)}this.draw()},
  // La ventana: apagada, entrar, elegir en un conflicto, o la cuenta
  fecha:t=>new Date(t).toLocaleString('es-AR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),
  b:(t,a,v='',c='')=>`<button class="b ${c}" data-nb="${a}" data-v="${esc(v)}">${t}</button>`,
  in:(id,l,v,pw,ac)=>`<label class="nb-l">${l}<input type="${pw?'password':'text'}" id="${id}" maxlength="${pw?72:16}" autocomplete="${ac}" value="${esc(v)}"></label>`,
  card(k,t,o,w){const s=o?`${k=='dep'?o.l+' cosas':'Nivel '+o.l}, ${money(o.p||0)}${o.t?', '+this.fecha(o.t):''}`:'';return`<div class="box"><small>${t}</small><b>${o?esc(o.n):'Vacío'}</b><small>${s}</small>${this.b('Quedarme con este','elegir',k+':'+w,'g')}</div>`},
  html(){const S=this.S,m=this.msg?`<p class="nb-m">${esc(this.msg)}</p>`:'',fv='<p><small>Se suben tus tres personajes y el depósito. Las fotos, los videos VHS y las opciones quedan en cada equipo.</small></p>';
    if(this.est=='off')return`<h3>La nube todavía no está prendida.</h3><p>Falta que el que maneja el juego la prenda. Mientras tanto se guarda todo en este equipo, como siempre, y no se pierde nada.</p><div class="row">${btn('Seguir sin cuenta','close')}</div>`;
    if(this.conf.length)return`<h3>Otro equipo guardó después</h3><p>Elegí con cuál te quedás. No se pierde nada: el otro queda como versión en la nube o como copia en este equipo.</p>${this.conf.map(x=>`<h3>${x.k=='dep'?'Depósito':'Lugar '+(+x.k+1)}</h3><div class="nb-two">${this.card(x.k,'En la nube',x.c,'nube')}${this.card(x.k,'En este equipo',this.sum(x.k,x.s),'local')}</div>`).join('')}${m}`;
    if(!S.tk)return`<p>Entrá con un apodo y una clave que inventes, sin mail ni datos reales, y seguí con tu personaje en otra compu o en el celu.</p>${this.est=='probando'?'<p>Fijándonos si la nube anda...</p>':''}${this.in('nb-a','Apodo',this.f.a,0,'username')}${this.in('nb-c','Clave',this.f.c,1,'current-password')}${m}<div class="row">${this.b('Entrar','entrar','','g')}${this.b('Crear cuenta','crear')}${btn('Seguir sin cuenta','close')}</div>${fv}`;
    const L=[0,1,2].map(i=>saves()[i]).filter(Boolean),R=this.resps().map((x,i)=>[x,i]).filter(([x])=>x.k!='dep');
    return`<h3>Entraste como ${esc(S.a)}</h3><p>${S.pend?'Sin internet: lo nuevo quedó en este equipo y se sube cuando vuelva.':S.cu?'Último guardado en la nube: '+this.fecha(S.cu):'Todavía no hay nada guardado en la nube.'}</p>
      ${S.sub===0?`<div class="box"><b>¿Subimos los personajes de este equipo?</b><small>${L.map(p=>esc(p.name)+', nivel '+p.lvl).join(' · ')||'Ninguno todavía.'}</small><div class="row">${this.b('Subir los personajes de este equipo','guardar','','g')}${this.b('Ahora no','nosubir')}</div></div>`:`<div class="row">${this.b('Guardar ahora','guardar','','g')}</div>`}${m}
      <h3>Versiones</h3>${this.ver.length?this.ver.map(v=>`<div class="li"><div><b>Guardado ${this.fecha(v.cuando)}</b><small>${['0','1','2'].map(k=>v.res?.[k]).filter(Boolean).map(o=>esc(o.n)+', nivel '+o.l+', '+money(o.p||0)).join(' · ')||'Sin personajes'}</small></div>${this.ask=='v'+v.rev?this.b('Sí, volver','volver',v.rev,'r')+this.b('No','nada'):this.b('Volver a esta','pvolver',v.rev)}</div>`).join(''):'<p>Todavía no hay versiones anteriores. Se guardan las últimas tres.</p>'}
      ${R.length?`<h3>Copias en este equipo</h3>${R.map(([x,i])=>{const o=this.sum(x.k,x.s);return`<div class="li"><div><b>${esc(o?.n||'?')}</b><small>Nivel ${o?.l}, ${money(o?.p||0)}, reemplazado el ${this.fecha(x.t)}</small></div>${this.b('Recuperar','rec',i)}</div>`}).join('')}`:''}
      <h3>Cambiar la clave</h3><div class="nb-two">${this.in('nb-c','Clave actual',this.f.c,1,'current-password')}${this.in('nb-n','Clave nueva',this.f.n,1,'new-password')}</div><div class="row">${this.b('Cambiar la clave','clave')}</div>
      <h3>Cuenta</h3>${this.ask=='borrar'?`<p>Se borra la cuenta y todo lo que hay en la nube. Lo de este equipo no se toca.</p>${this.in('nb-b','Tu clave, para confirmar',this.f.b,1,'current-password')}<div class="row">${this.b('Sí, borrar la cuenta','borrar','','r')}${this.b('No','nada')}</div>`:`<div class="row">${this.b('Cerrar sesión','salir')}${this.b('Borrar la cuenta','pborrar','','r')}</div>`}${fv}`}};
Nube.init();
WIN.nube=()=>['La nube',Nube.html()];
{const s=document.createElement('style');s.textContent='#wb input[type=password]{width:100%;background:#fff6e2;border:3px solid var(--k);padding:8px 11px;height:46px;font-size:20px;font-weight:700;color:var(--ink);user-select:text;-webkit-user-select:text}.nb-l{display:block;margin:0 0 9px;font-weight:700}.nb-l input{margin-top:3px}.nb-m{background:var(--ink);color:#fff3dc;padding:8px 11px}.nb-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.nb-two .box{margin:0;display:flex;flex-direction:column;gap:4px}.nb-two .box .b{margin-top:auto}@media(max-width:700px){.nb-two{grid-template-columns:1fr}}';document.head.append(s)}
// En el menú de inicio y en Opciones; la primera vez que aparece el menú se pone al día con la nube
{const t=title.show;title.show=function(){t.call(this);$('#menu').insertAdjacentHTML('beforeend',`<button data-m="nube">${Nube.S.tk?'Nube: '+esc(Nube.S.a):'La nube'}</button>`);if(!Nube.up){Nube.up=1;Nube.sync()}};
  const o=WIN.opts;WIN.opts=()=>{const[t,h]=o();return[t,h.replace('<div class="row" style="margin-bottom:10px">',`$&<button class="b g" data-o="nube">${Nube.S.tk?'Nube: '+esc(Nube.S.a):'Guardar en la nube'}</button>`)]};
  const u=ui.open;ui.open=function(k){if(k=='nube'&&!Nube.no){Nube.msg='';Nube.ask='';if(Nube.S.tk)Nube.sync();else Nube.probe()}return u.call(this,k)};
  const g=gainXp;gainXp=function(n){const l=P?.lvl;g(n);if(P&&P.lvl>l){save();Nube.push()}}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-nb]');if(b)Nube.act(b.dataset.nb,b.dataset.v)},true);
document.addEventListener('input',e=>{const k={'nb-a':'a','nb-c':'c','nb-n':'n','nb-b':'b'}[e.target.id];if(k)Nube.f[k]=e.target.value});
// Lo que se escribe en la ventana no mueve al personaje ni abre otras ventanas
for(const ev of['keydown','keyup'])addEventListener(ev,e=>{const id=e.target.id||'';if(!id.startsWith('nb-')||e.key=='Escape')return;e.stopImmediatePropagation();if(ev=='keydown'&&e.key=='Enter')Nube.act(id=='nb-b'?'borrar':id=='nb-n'||Nube.S.tk?'clave':'entrar')},true);
// Cada minuto si algo cambió, al volver internet, y al cerrar o esconder la pestaña (sin comprimir, para que salga antes de cerrarse)
setInterval(()=>Nube.push(),60000);
addEventListener('online',()=>Nube.S.pend&&Nube.push());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode=='play'&&P)save();Nube.push()}});
addEventListener('pagehide',()=>Nube.push(true));
