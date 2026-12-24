// Truco de a dos, a 15, sin flor. El motor (TR) no sabe de pantallas: reparte con un número de sorteo y aplica una jugada por vez.
// Con un amigo los dos reparten igual, porque el sorteo sale del número de la invitación, y cada uno manda sus últimas jugadas numeradas (tc).
// La plata es la del juego.
const TR={
  // Cartas: palo*100+número. Palos: 0 espada, 1 basto, 2 oro, 3 copa
  deck:[0,1,2,3].flatMap(s=>[1,2,3,4,5,6,7,10,11,12].map(n=>s*100+n)),
  pw(c){const s=c/100|0,n=c%100;return n==1?[14,13,8,8][s]:n==7?[12,4,11,4][s]:{3:10,2:9,12:7,11:6,10:5,6:3,5:2,4:1}[n]},
  env(h){let b=0;for(let i=0;i<h.length;i++){const v=q=>q%100>9?0:q%100;b=Math.max(b,v(h[i]));for(let j=i+1;j<h.length;j++)if((h[i]/100|0)==(h[j]/100|0))b=Math.max(b,20+v(h[i])+v(h[j]))}return b},
  rng(a){a=Math.abs(a|0)+1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
  make(seed,tg=15){const G={seed,tg,h:-1,n:0,pts:[0,0],over:0,ev:[]};this.deal(G);return G},
  deal(G){G.h++;const r=this.rng(G.seed%1e9+G.h*7919),d=[...this.deck];for(let i=d.length;--i;){const j=r()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}Object.assign(G,{mano:G.h%2,all:[d.slice(0,3),d.slice(3,6)],hand:[d.slice(0,3),d.slice(3,6)],t:[[null,null]],r:[],turn:G.h%2,tv:1,to:-1,pend:null,stash:null,eD:0,done:0,env:null})},
  sum(c){let v=0;for(const k of c)v+=k=='E'?2:k=='R'?3:0;return v},
  // Qué puede hacer cada uno ahora
  can(G,p){if(G.over||G.done)return[];const L=[],first=G.t.length==1&&G.t[0][p]===null&&!G.eD;
    if(G.pend){const q=G.pend;if(q.by==p)return[];L.push('S','N');if(q.t=='T'){if(q.v<4)L.push('T');if(q.v==2&&first)L.push('E','R','F')}else{const c=q.c;if(c.join('')=='E')L.push('E');if(!c.includes('R')&&!c.includes('F'))L.push('R');if(!c.includes('F'))L.push('F')}return L}
    if(G.turn!=p)return[];G.hand[p].forEach(c=>L.push('c'+c));if(G.tv<4&&(G.to<0||G.to==p))L.push('T');if(first)L.push('E','R','F');L.push('M');return L},
  score(G,p,v){G.pts[p]+=v;if(G.pts[p]>=G.tg){G.over=1;G.win=p;G.done=1}},
  end(G,p){if(G.over)return;G.done=1;G.hw=p;G.hv=G.tv;this.score(G,p,G.tv)},
  act(G,p,a){if(!this.can(G,p).includes(a))return false;G.n++;const o=1-p,q=G.pend;G.last=[p,a];
    if(a[0]=='c'){const c=+a.slice(1),t=G.t[G.t.length-1];G.hand[p]=G.hand[p].filter(x=>x!=c);t[p]=c;if(t[o]===null){G.turn=o;return true}
      const x=this.pw(t[0]),y=this.pw(t[1]),w=x==y?-1:x>y?0:1;G.r.push(w);const r=G.r,l=r.length;let W=null;
      if(l==2){if(r[0]<0&&r[1]>=0)W=r[1];else if(r[0]>=0&&(r[1]<0||r[1]==r[0]))W=r[0]}else if(l==3)W=r[2]>=0?r[2]:r[0]>=0?r[0]:G.mano;
      if(W!==null)this.end(G,W);else{G.t.push([null,null]);G.turn=w<0?G.mano:w}return true}
    if(a=='T'){const v=q?q.v:G.tv;if(q){G.tv=v;G.to=p}G.pend={t:'T',by:p,v:v+1};return true}
    if('ERF'.includes(a)){if(q?.t=='T')G.stash=q;G.pend={t:'E',by:p,c:q?.t=='E'?[...q.c,a]:[a]};return true}
    if(a=='S'){if(q.t=='T'){G.tv=q.v;G.to=p;G.pend=null}else{const e=[this.env(G.all[0]),this.env(G.all[1])],w=e[0]==e[1]?G.mano:e[0]>e[1]?0:1,v=q.c.includes('F')?G.tg-Math.max(...G.pts):this.sum(q.c);G.eD=1;G.env={e,w,v};G.pend=G.stash;G.stash=null;this.score(G,w,v)}return true}
    if(a=='N'){if(q.t=='T'){G.pend=null;this.end(G,q.by)}else{G.eD=1;G.env={no:1,w:q.by,v:Math.max(1,this.sum(q.c.slice(0,-1)))};G.pend=G.stash;G.stash=null;this.score(G,q.by,G.env.v)}return true}
    if(a=='M'){this.end(G,o);return true}},
  // El del bar: canta según lo que tiene, a veces miente. No mira las cartas del otro
  ai(G,p,rn=Math.random){const L=this.can(G,p);if(!L.length)return null;const h=G.hand[p],e=this.env(G.all[p]),o=1-p,st=h.map(c=>this.pw(c)).sort((a,b)=>b-a),t=G.t[G.t.length-1],won=G.r.filter(w=>w==p).length,f=(st[0]||0)*.6+(st[1]||0)*.4+won*3.5,q=G.pend;
    if(q){if(q.t=='E'){const n=q.c.includes('F')?30:q.c.length>1||q.c[0]=='R'?28:25;return e>=31&&L.includes('R')&&rn()<.5?'R':e>=n||rn()<.12?'S':'N'}
      if(L.includes('E')&&e>=27)return'E';const n=[0,0,6.2,8.4,10.2][q.v]+(rn()-.5)*2.4;return f>n+2.6&&L.includes('T')&&rn()<.55?'T':f>=n?'S':'N'}
    if(L.includes('E')){if(e>=30&&rn()<.35)return'R';if(e>=26&&rn()<.8||rn()<.1)return'E'}
    if(L.includes('T')&&(f>8.2&&rn()<.6||rn()<.07))return'T';
    const cs=[...h].sort((a,b)=>this.pw(a)-this.pw(b)),op=t[o];if(op!==null){const w=cs.find(c=>this.pw(c)>this.pw(op));if(w!==undefined)return'c'+w;const k=cs.find(c=>this.pw(c)==this.pw(op));return'c'+(k!==undefined&&won?k:cs[0])}
    return'c'+(G.t.length==1?cs[1]??cs[0]:won?cs[0]:cs[cs.length-1])}};
if(typeof module!='undefined')module.exports=TR;
