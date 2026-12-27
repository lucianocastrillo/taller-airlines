// Materiales más reales para la ciudad (estilo realista): mugre, relieve fino, humedad abajo de las paredes y vidrios que reflejan el cielo.
// Una sola textura de ruido hecha al arrancar y dos o tres lecturas por píxel; no agrega objetos ni luces. En Baja no se usa.
const Real={tx:null,
  noise(){const n=256,H=new Float32Array(n*n),r=s=>{let a=s;return()=>{a=a*16807%2147483647;return a/2147483647}},R1=r(9137);for(const[f,k]of[[8,.42],[16,.26],[32,.17],[64,.1],[128,.05]]){const G=Float32Array.from({length:f*f},R1),c=n/f;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/c,Y=y/c,i=X|0,j=Y|0,u=X-i,v=Y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),a=G[j%f*f+i%f],b=G[j%f*f+(i+1)%f],d=G[(j+1)%f*f+i%f],e=G[(j+1)%f*f+(i+1)%f];H[y*n+x]+=k*(a+(b-a)*s+(d-a)*t+(a-b-d+e)*s*t)}}
    const D1=new Uint8Array(n*n*4),h=(x,y)=>H[((y+n)%n)*n+(x+n)%n];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;D1[i]=Math.max(0,Math.min(255,128+(h(x+1,y)-h(x-1,y))*900));D1[i+1]=Math.max(0,Math.min(255,128+(h(x,y+1)-h(x,y-1))*900));D1[i+2]=h(x,y)*255;D1[i+3]=R1()*255}
    const t=new THREE.DataTexture(D1,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t},
  // d: cuánta mugre, b: relieve, g: grano, v: tiene ventanas
  mat(m,{d=.5,b=.5,g=.2,v=0,s=1}){const f=m.onBeforeCompile;m.onBeforeCompile=q=>{f&&f(q);q.uniforms.tNo={value:this.tx};q.uniforms.rTop=Cielo.u?.uTop||{value:new THREE.Color('#4a5a8a')};q.uniforms.rHor=Cielo.u?.uHor||{value:new THREE.Color('#8a8aa0')};
      q.vertexShader=q.vertexShader.replace('void main() {','varying vec3 vRw;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\n vRw=(modelMatrix*vec4(transformed,1.)).xyz;');
      q.fragmentShader=q.fragmentShader.replace('void main() {','uniform sampler2D tNo;uniform vec3 rTop,rHor;varying vec3 vRw;\nvoid main() {\n vec4 rA,rB;vec3 rN=vec3(0.,1.,0.);float rW=0.;')
       .replace('#include <map_fragment>',`#include <map_fragment>
{rN=normalize(cross(dFdx(vRw),dFdy(vRw)));vec3 a=abs(rN);bool fl=a.y>.6;vec2 uv=fl?vRw.xz:a.x>a.z?vRw.zy:vRw.xy;rA=texture2D(tNo,uv*${(.071*s).toFixed(4)});rB=texture2D(tNo,uv*${(.83*s).toFixed(4)});vec4 rC=texture2D(tNo,uv*${(4.1*s).toFixed(4)});
 ${v?'float lm=dot(diffuseColor.rgb,vec3(.33));rW=smoothstep(.008,.018,sampledDiffuseColor.b-sampledDiffuseColor.r)*(1.-smoothstep(.06,.1,dot(sampledDiffuseColor.rgb,vec3(.33))));':''}
 float k=1.+(rA.b-.5)*${(d*.9).toFixed(3)}+(rB.b-.5)*${(d*.5).toFixed(3)}+(rC.a-.5)*${g.toFixed(3)}*clamp(1.-length(fwidth(uv))*7.,0.,1.);
 if(!fl){float st=texture2D(tNo,vec2(uv.x*.31,uv.y*.021)).b;k*=1.-${(d*.75).toFixed(3)}*smoothstep(.52,.8,st);k*=1.-${(d*.8).toFixed(3)}*smoothstep(1.3+rA.b,0.,vRw.y);}
 diffuseColor.rgb*=mix(k,1.,rW);}`)
       .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 a=abs(rN),U=a.y>.6?vec3(1.,0.,0.):a.x>a.z?vec3(0.,0.,1.):vec3(1.,0.,0.),V=a.y>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);float fd=clamp(1.-length(fwidth(vRw))*3.,0.,1.);normal=normalize(normal-(viewMatrix*vec4(U*(rB.r-.5)+V*(rB.g-.5),0.)).xyz*${b.toFixed(3)}*fd*(1.-rW));}`)
       .replace('#include <opaque_fragment>',`${v?`if(rW>.01){vec3 vd=normalize(vRw-cameraPosition),n=dot(vd,rN)>0.?-rN:rN,r=reflect(vd,n);float fr=pow(1.-clamp(dot(-vd,n),0.,1.),3.);vec3 sk=mix(rHor,rTop,clamp(r.y*1.4,0.,1.))*(r.y>.06+.22*rA.b?1.:.38);outgoingLight=mix(outgoingLight,sk,rW*(.3+.55*fr));}`:''}
#include <opaque_fragment>`)};const id='real'+(this.id=(this.id||0)+1);m.customProgramCacheKey=()=>id;m.needsUpdate=true},
  init(){if(!REAL||!OPT.q)return;this.tx=this.noise();const M=W.mats,F={d:.5,b:.55,g:.16,v:1};for(const k of['centro','brick','casa','deco','colonial','modern'])if(M[k])this.mat(M[k],F);if(M.piedra)this.mat(M.piedra,{d:.6,b:.8});if(M.shop)this.mat(M.shop,{d:.55,b:.3});if(M.flat)this.mat(M.flat,{d:.32,b:.32,g:.1});if(M.roof)this.mat(M.roof,{d:.8,b:.7});if(M.walk)this.mat(M.walk,{d:.7,b:.4,g:.3});if(M.road)this.mat(M.road,{d:.75,b:.38,g:.5});if(M.grass)this.mat(M.grass,{d:.8,b:1.2,g:.3});if(M.leaf)this.mat(M.leaf,{d:.7,b:.9,g:.3});if(M.awn)this.mat(M.awn,{d:.4,b:.3})}};
