// Lo que queda tirado en el piso se ve como lo que es: fajo de billetes, birra, mate, chapa, bolsita, granada, prenda. Antes eran cubos blancos.
const Cosas={G:{},
  formas:{
    $:()=>[[S.box,'#5f9a5a',0,.05,0,.44,.1,.2,0,.2],[S.box,'#7ab872',.03,.14,.02,.44,.08,.2,0,-.15],[S.box,'#e9dfc6',.03,.145,.02,.09,.09,.205,0,-.15],[S.cyl,'#e5b52c',-.26,.03,.16,.07,.03,.07],[S.cyl,'#e5b52c',.28,.03,-.14,.07,.03,.07]],
    botella:c=>[[S.cyl,c||'#5a3a1c',0,.2,0,.09,.36,.09],[S.cyl,c||'#5a3a1c',0,.44,0,.035,.16,.035],[S.cyl,'#e5b52c',0,.53,0,.042,.03,.042],[S.cyl,'#e9dfc6',0,.2,0,.094,.15,.094]],
    mate:()=>[[S.sph,'#7a4a26',0,.13,0,.15,.15,.15],[S.cyl,'#c9ccd6',0,.25,0,.1,.05,.1],[S.cyl,'#4f7a34',0,.27,0,.085,.02,.085],[S.cyl,'#c9ccd6',.05,.34,0,.013,.28,.013,0,0,-.35]],
    chapa:()=>[[S.box,'#8f95a2',0,.05,0,.42,.03,.32,.12,.3],[S.box,'#b9bfcc',.04,.1,.03,.36,.03,.3,-.1,-.4],[S.box,'#c2352b',.04,.118,.03,.1,.012,.3,-.1,-.4],[S.cyl,'#5a5f6b',-.2,.04,.2,.05,.04,.05]],
    lata:c=>[[S.cyl,c||'#ffd23f',0,.17,0,.1,.32,.1],[S.cyl,'#e9ecf2',0,.34,0,.085,.03,.085],[S.cyl,'#23242a',0,.385,0,.04,.06,.04]],
    bolsita:c=>[[S.box,'#e9ecf2',0,.12,0,.26,.24,.1,.25,.2],[S.box,c||'#5f9a4a',0,.1,.02,.2,.13,.11,.25,.2],[S.box,'#c2352b',0,.235,.03,.27,.03,.05,.25,.2]],
    pan:()=>[[S.box,'#c98a42',-.09,.07,0,.17,.12,.17,0,.3],[S.box,'#dba75c',.1,.07,.06,.17,.12,.17,0,-.2],[S.box,'#c98a42',.0,.18,.02,.17,.11,.17,0,.7]],
    vaso:()=>[[S.cyl,'#7a4a2a',0,.15,0,.09,.3,.09],[S.cyl,'#efe6d2',0,.31,0,.098,.03,.098],[S.cyl,'#efe6d2',0,.15,0,.094,.1,.094]],
    granada:()=>[[S.sph,'#5a7a3a',0,.15,0,.13,.15,.13],[S.box,'#c9ccd6',0,.31,0,.08,.06,.08],[S.tor,'#c9ccd6',.09,.33,0,.05,.05,.05]],
    puchos:()=>[[S.box,'#c2352b',0,.05,0,.2,.08,.28,0,.3],[S.box,'#f2efe6',.02,.05,-.12,.19,.075,.06,0,.3],[S.cyl,'#f2efe6',.16,.03,.12,.018,.17,.018,1.571,0,.5]],
    bolso:()=>[[S.box,'#2f3a55',0,.17,0,.5,.3,.26],[S.box,'#e8742a',0,.18,.135,.5,.05,.01],[S.tor,'#17181c',0,.36,0,.13,.13,.05],[S.box,'#c9ccd6',.0,.33,.12,.3,.02,.02]],
    caja:()=>[[S.box,'#b07a42',0,.16,0,.36,.3,.32],[S.box,'#e9dfc6',0,.16,0,.08,.305,.325],[S.box,'#8a5a30',0,.315,0,.37,.02,.33]]},
  k:{birra:['botella','#4a2f16'],fernet:['botella','#1f1a18'],agua:['botella','#6ab8e0'],coca:['botella','#2a1512'],vino:['botella','#4a1024'],mate:['mate'],chapa:['chapa'],lata:['lata'],criollo:['pan'],alf:['pan'],cafe:['vaso'],granada:['granada'],pucho:['puchos'],tabaco:['puchos'],porro:['bolsita'],flores:['bolsita'],caramelo:['bolsita','#ff4fa0']},
  de(o){const[f,c]=o.$?['$']:o.g?['bolso']:this.k[o.it]||['caja'],q=f+(c||'');return this.G[q]||(this.G[q]=merge(this.formas[f](c)))},
  brillo(c){this.H=this.H||{};return this.H[c]||(this.H[c]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}))}};
{const mk=mkDrop;mkDrop=function(o,x,z){const d=mk(o,x,z);const m=new THREE.Mesh(Cosas.de(o),Cosas.m||(Cosas.m=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad})));m.castShadow=true;m.position.set(d.x,.3,d.z);m.scale.setScalar(1.35);const r=new THREE.Mesh(Cosas.r||(Cosas.r=new THREE.RingGeometry(.36,.42,20)),Cosas.brillo(d.c||'#8fe0c8'));r.rotation.x=-1.571;r.position.y=-.2;m.add(r);if(d.m){for(const b of d.m.children.slice(1))m.add(b);scene.remove(d.m)}scene.add(m);d.m=m;return d}}
