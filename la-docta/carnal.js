// Gente de verdad: la misma ciudad dibujada, pero con personas de carne. Va al final de todo.
// 1 Proporciones: cabeza y manos más chicas, cuello más ancho, hombro que no se infla. 2 Cara: nariz, ojos y boca de tamaño creíble en todos,
// aunque no hayan elegido una cara dura. 3 Luz: sombra continua en vez de dos tonos, contorno fino y nada de planos ni rayado arriba de la gente.
// Cada persona deja marcado su lugar en el canal alfa (.5; los carteles de neón usan 0) y el pase final lee esa marca.
const Carnal={
  T:{_ml:{j:.3,ch:.0,c:.02,b:.012,n:.52,nh:.82,w:.96,e:.78,f:0,cj:.5,bo:1.35,oj:.04},_m:{j:.16,ch:.008,c:.03,b:.012,n:.52,nh:.82,w:.94,e:.74,f:0,cj:.55,bo:1.5,oj:.05},_f:{j:.1,ch:-.004,c:.03,b:0,n:.44,nh:.78,w:.92,e:.84,f:0,cj:.12,bo:1.5,oj:.05}},
  L(L){if(!L||L.obj||L.dog||L.du)return L;return{...L,du:(d=>d.fem?'_f':d.ca=='larga'?'_ml':'_m')(Mod.de(L))}},
  // ojos, ojeras y cejas al tamaño que tienen en una cara: se achica todo alrededor de cada ojo y la piel de al lado acompaña. Orejas más pegadas
  p(P,j){const x=P[j],y=P[j+1],z=P[j+2],ax=Math.abs(x),s=x<0?-1:1;if(z<.05){if(ax>.16&&y<1.2&&y>.84){const e=smo(.16,.19,ax);P[j]=s*(ax-(ax-.16)*.36*e);P[j+1]=mix(y,1.06+(y-1.06)*.76,e)}return}
    const dx=ax-.084,dy=y-1.083,r=Math.hypot(dx,dy*1.05);if(r>.17||r<1e-4)return;const f=(r<.1?r*.7:.07+(r-.1)*1.4286)/r,k=smo(.022,.052,ax)*smo(.05,.1,z);P[j]=s*(.084+dx*mix(1,f,k))-s*.004*k;P[j+1]=1.083+dy*mix(1,f,k);P[j+2]=z-.026*k*(1-smo(.08,.17,r))},
  // torso: cuello y hombros. y de .6 a .84 es cuello; el hombro inflado está arriba de .42
  torso(G){const P=G.attributes.position.array,J=G.attributes.skinIndex.array,W=G.attributes.skinWeight.array,H=RB.indexOf('head'),n=P.length/3;for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(y>.9||y<.5)continue;const r=Math.hypot(x,z-.0);const k=smo(.56,.66,y)*(1-smo(.8,.9,y))*(1-smo(.15,.2,r));if(k>0){P[i*3]*=1+.3*k;P[i*3+2]=z*(1+.22*k)}}},
  brazo(G){const P=G.attributes.position.array,n=P.length/3;for(let i=0;i<n;i++){const y=P[i*3+1];if(y<-.72)continue;const k=(1-smo(.2,.34,-y)),c=smo(.42,.56,-y)*(1-smo(.64,.72,-y));const f=1-.24*k-.13*c;P[i*3]*=f;P[i*3+2]*=f}},
  // botamanga: caía en abanico y con la pierna atrás quedaban unas puntas que parecían aletas. Ahora cae pareja, apenas más ancha que la rodilla
  pierna(G){const P=G.attributes.position.array,J=G.attributes.skinIndex.array,W=G.attributes.skinWeight.array,F=[RB.indexOf('footL'),RB.indexOf('footR')],n=P.length/3;for(let i=0;i<n;i++){const y=P[i*3+1];if(y>-.72)continue;let w=0;for(let a=0;a<4;a++)if(F.includes(J[i*4+a]))w+=W[i*4+a];if(w>.5)continue;const k=smo(.72,1.0,-y),x=P[i*3],z=P[i*3+2],r=Math.hypot(x,z),t=.168+.012*Math.sin(Math.atan2(x,z)*3+y*9);if(r>t){const f=mix(1,(t+(r-t)*.18)/r,k);P[i*3]*=f;P[i*3+2]*=f}if(y<-1.17)P[i*3+1]=-1.17-(y+1.17)*-.25}},
  // manos un poco más chicas, desde la muñeca
  mano(G){const P=G.attributes.position.array,n=P.length/3;for(let i=0;i<n;i++){const y=P[i*3+1],k=smo(.7,.76,-y);if(k<=0)continue;P[i*3]*=1-.12*k;P[i*3+2]*=1-.12*k;P[i*3+1]=-.7+(y+.7)*(1-.1*k)}},
  rampa(){const d=perGrad.image.data,n=d.length/4,A=[74,62,76],B=[226,217,208];for(let i=0;i<n;i++){const x=i/(n-1)*2-1,k=smo(-.32,.82,x),e=k*.86+.14*smo(-.02,.16,x),l=smo(-1,0,x)*.16;for(let q=0;q<3;q++)d[i*4+q]=Math.min(255,A[q]*(.8+l)+(B[q]-A[q]*(.8+l))*e)}perGrad.needsUpdate=true},
  luz(){PIEL.luz=PIEL.luz.replace('smoothstep(.5,.62,pow(nh,22.))*.035','smoothstep(.1,.95,pow(nh,18.))*.03')+`
#ifdef OPAQUE
#undef OPAQUE
 diffuseColor.a=.5;
#endif
`;const f=inkPer.onBeforeCompile;inkPer.onBeforeCompile=s=>{f(s);s.uniforms.uTh=this.th};inkPer.needsUpdate=true},
  th:{get value(){return L3.th.value*.4}},
  // El pase final: donde hay gente, tono continuo
  comp(){const c=FX.comp;let s=c.fragmentShader;const r=(a,b)=>{if(!s.includes(a)){console.warn('carnal',a.slice(0,50));return}s=s.replace(a,()=>b)};
    r('vec4 c=texture2D(tC,vU);','vec4 c=texture2D(tC,vU);float pj=clamp(1.15-abs(c.a-.5)*2.6,0.,1.);');
    r('k*mix(.88,.42,uCi*(1.-uPk))','k*mix(.88,.42,uCi*(1.-uPk))*(1.-.85*pj)');
    r('k*mix(mix(.9,.4,uCi),.97,uPk)','k*mix(mix(.9,.4,uCi),.97,uPk)*(1.-.55*pj)');
    r('Lp=mix(L,lq,mix(uPo*(1.-uCi),.5,uPk))','Lp=mix(L,lq,mix(uPo*(1.-uCi),.5,uPk)*(1.-pj))');
    r('float dk=1.-smoothstep(.1,.36,Lp);','float dk=(1.-smoothstep(.1,.36,Lp))*(1.-.9*pj);');
    r('sky?.3:.55);','sky?.3:.55*(1.-pj));');
    r('g*=mix(vec3(.74,.93,1.26),vec3(1.03,1.,.985),smoothstep(.1,.5,l));','g*=mix(mix(vec3(.74,.93,1.26),vec3(.9,.97,1.08),pj),vec3(1.03,1.,.985),smoothstep(.1,.5,l));');
    // la piel tiraba a naranja: menos amarillo arriba de la gente
    s=s.replace(/gl_FragColor=vec4\(g,1\.\);\}\s*$/,()=>'{float w=smoothstep(.05,.3,g.r-g.b)*pj;float q=dot(g,vec3(.3,.59,.11));g=mix(g,mix(vec3(q),g,.74)*vec3(1.035,.975,1.06),w);}gl_FragColor=vec4(g,1.);}');
    c.fragmentShader=s;c.needsUpdate=true;const b=FX.bright;b.fragmentShader=b.fragmentShader.replace('(1.-c.a)','max(0.,1.-2.*c.a)');b.needsUpdate=true}};
Object.assign(Rostro.T,Carnal.T);Forma.cab*=.88;
// sin las dos rayas negras que bajaban por los cachetes
{const pz=Mod.pz;Mod.pz=function(n){const r=pz.call(this,n);if(!/^h_/.test(n)||!Array.isArray(r))return r;return r.ll||(r.ll=r.filter(d=>d.c!='#1d1517'))}}
{const p0=Rostro.p;Rostro.p=function(P,j,t){p0.call(this,P,j,t);Carnal.p(P,j)};
 const c0=Mod.cuerpo;Mod.cuerpo=function(L,d){const g=c0.call(this,Carnal.L(L),d);if(g.torso&&!L.obj&&!L.dog){Carnal.torso(g.torso);Forma.fin(g.torso);for(const k of['legL','legR'])if(g[k]?.attributes?.skinIndex){Carnal.pierna(g[k]);Forma.fin(g[k])}}return g};
 const f0=Mod.cara;Mod.cara=function(L,e){return f0.call(this,Carnal.L(L),e)};
 const b0=Mod.brazo1;Mod.brazo1=function(L,k){const g=b0.call(this,L,k);Carnal.brazo(g);Carnal.mano(g);Forma.fin(g);return g}}
Carnal.rampa();Carnal.luz();
{const c0=Punk.comp;Punk.comp=function(){c0.call(this);Carnal.comp()}}
