// Conexión entre jugadores por Supabase Realtime, fuera de Claude.
// Da a net.js lo mismo que el room de Claude: onPeers, onConnection y presence.
{
  // El mismo proyecto de Supabase de Taller Airlines, en un canal aparte. La clave es pública: solo abre canales públicos.
  const CFG={on:true,url:'wss://nsgoezcltjnecgzjyvzd.supabase.co/realtime/v1',key:'sb_publishable__3OP_pw7W1-XxQlm1vQC6w_kIRwwhMZ',channel:location.hostname=='lucianocastrillo.github.io'?'la-docta':'la-docta-local',...(window.LIVE_CFG||{})};
  const id='d'+Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>b.toString(36).padStart(2,'0')).join('').slice(0,15);
  let api=null;
  const open=()=>{
    const states=new Map(),fP=[],fC=[],fS=[],meter=new Map();let mine={},joined=false,ch,fails=0,since=0,roster=new Set(),dirty=false;
    // Plan gratis: 100 mensajes por segundo contando cada copia. Con más gente cada uno manda más espaciado
    const every=raid=>{const n=roster.size||1;return Math.max(raid?.16:.3,n*n/75)};
    const wait=()=>{if(performance.now()-since>10000)fails=0;return Math.min(60000,1000*2**fails++)};
    const client=new RealtimeClient(CFG.url,{params:{apikey:CFG.key},reconnectAfterMs:wait,vsn:'1.0.0',decode(t,cb){try{cb(JSON.parse(t))}catch(e){}}});
    const snap=()=>[{peer:id,sameTab:true,isMe:true,kind:'viewer',presence:mine},...[...states].filter(([k])=>roster.has(k)).map(([peer,presence])=>({peer,sameTab:false,isMe:false,kind:'viewer',presence}))];
    const tell=()=>{if(dirty)return;dirty=true;queueMicrotask(()=>{dirty=false;const peers=snap();fP.forEach(f=>f({peers,joined:[],left:[],updated:[]}))})};
    const link=v=>{joined=v;fC.forEach(f=>f(v))};
    const send=()=>{if(joined&&client.isConnected()&&ch.state=='joined'&&mine.v1&&roster.size>1)ch.send({type:'broadcast',event:'s',payload:{id,p:mine}})};
    const join=()=>{ch=client.channel(CFG.channel,{config:{presence:{key:id},broadcast:{self:false}}});
      ch.on('presence',{event:'sync'},()=>{const now=new Set(Object.keys(ch.presenceState()).slice(0,60)),fresh=[...now].some(k=>!roster.has(k)&&k!=id);roster=now;for(const k of states.keys())if(!now.has(k))states.delete(k);if(fresh)setTimeout(send,Math.random()*600);tell()})
        .on('broadcast',{event:'s'},({payload:m})=>{if(!m||typeof m.id!='string'||m.id==id||!roster.has(m.id)||!m.p||typeof m.p!='object')return;
          const t=performance.now(),q=meter.get(m.id)||{n:0,t};q.n=Math.max(0,q.n-(t-q.t)/1000*9)+1;q.t=t;meter.set(m.id,q);if(q.n>30)return;states.set(m.id,m.p);tell()})
        // Mensajes de uno a otro, para abrir la voz (voz.js). Pocos y chicos: el resto va directo entre las compus
        .on('broadcast',{event:'v'},({payload:m})=>{if(!m||typeof m.id!='string'||m.to!=id||m.id==id||!roster.has(m.id)||!m.d||typeof m.d!='object')return;const t=performance.now(),k='v'+m.id,q=meter.get(k)||{n:0,t};q.n=Math.max(0,q.n-(t-q.t)/1000)+1;q.t=t;meter.set(k,q);if(q.n>12)return;fS.forEach(f=>f(m.id,m.d))})
        .subscribe(s=>{if(s=='SUBSCRIBED'){since=performance.now();ch.track({v:1});link(true);send()}else{roster=new Set();states.clear();link(false);tell();if(s=='CLOSED')setTimeout(join,wait())}})};
    join();
    // Cada tanto se repite el estado, por si alguno se perdió
    setInterval(()=>!document.hidden&&send(),8000);
    return{every,sig(to,d){if(joined&&ch.state=='joined')ch.send({type:'broadcast',event:'v',payload:{id,to,d}})},onSig(f){fS.push(f)},onPeers(f){fP.push(f);tell()},onConnection(f){fC.push(f);queueMicrotask(()=>f(joined))},presence(p){for(const k in p)p[k]===null?delete mine[k]:mine[k]=p[k];mine={...mine};if(!mine.v1&&joined)ch.send({type:'broadcast',event:'s',payload:{id,p:{}}});send();return Promise.resolve()}};
  };
  window.LiveRoom={use:async n=>n=='room'&&CFG.on&&window.RealtimeClient?(api||(api=open())):null};
}
