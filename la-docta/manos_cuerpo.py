# Torso y brazo desnudos, esculpidos con la misma forma que forma.js. La sombra de cada músculo va en un canal aparte (como aerógrafo). Agrega CUEI/CUEB a manos.js
import numpy as np, base64, json, sys
from skimage import measure
import fast_simplification as fs
def sm(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def cap(p,a,b,ra,rb):
    a=np.array(a,float);b=np.array(b,float);pa=p-a;ba=b-a;h=np.clip((pa@ba)/(ba@ba),0,1);return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
def ell(p,c,r):
    q=(p-np.array(c))/np.array(r);n=np.linalg.norm(q,axis=-1);return (n-1)*min(r)
def malla(f,lo,hi,h,tri,cort):
    lo=np.array(lo);ax=[np.arange(lo[i],hi[i],h) for i in range(3)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32)
    V=f(G)[0];v,t,_,_=measure.marching_cubes(V,0,spacing=(h,)*3);v+=lo;v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tri,agg=4)
    e=.002;g=np.stack([f(v+np.eye(3)[i]*e)[0]-f(v-np.eye(3)[i]*e)[0] for i in range(3)],-1);g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9
    a,b,c=(v[t[:,i]] for i in range(3))
    if (np.cross(b-a,c-a)*g[t[:,0]]).sum()<0:t=t[:,::-1]
    k=~cort(v[t]).all(1);t=t[k];u,inv=np.unique(t,return_inverse=True);v=v[u];g=g[u];return v,g,inv.reshape(-1,3),np.clip(f(v)[1],0,1)
def surco(d,k,w=.016): return np.clip(1-np.abs(d)/w,0,1)*k
def torso(p):
    x,y,z=p[...,0],p[...,1],p[...,2];q=np.stack([np.abs(x),y,z],-1);ax=q[...,0]
    d=sm(cap(q,(0,-.08,0),(0,.12,-.005),.125,.112),cap(q,(0,.12,-.005),(0,.42,-.02),.112,.15),.08)      # panza chata y caja
    d=sm(d,cap(q,(.075,.12,-.01),(.13,.44,-.03),.062,.085),.07)                                         # dorsales en V
    d=sm(d,cap(q,(.03,.6,-.04),(.2,.575,-.025),.075,.066),.07)                                          # clavícula y trapecio
    d=sm(d,cap(q,(0,.5,-.03),(0,.74,-.01),.09,.062),.07)                                                # cuello
    d=sm(d,cap(q,(.055,-.1,0),(.085,-.06,0),.1,.1),.06)
    pec=ell(q,(.088,.47,.085),(.094,.075,.062)); d=sm(d,pec,.018)
    ab=np.full(x.shape,9.)
    for yy,r in((.29,.034),(.215,.036),(.135,.037)): ab=np.minimum(ab,ell(q,(.036,yy,.098),(.036,r,.026)))
    d=sm(d,ab,.014)
    rib=np.full(x.shape,9.)
    for i in range(3): rib=np.minimum(rib,cap(q,(.105,.36-i*.055,.075),(.15,.385-i*.055,.0),.016,.013))
    d=sm(d,rib,.016)
    omo=ell(q,(.085,.5,-.125),(.07,.1,.035)); d=sm(d,omo,.03)
    # sombras: bajo el pecho, línea del medio, costillas, columna, clavícula, ombligo
    f=(z>0);s=np.zeros(x.shape)
    s=np.maximum(s,f*np.clip(1-np.abs(pec)/.02,0,1)*(y<.475)*.95);s=np.maximum(s,f*np.clip(1-ax/.014,0,1)*(y>.09)*(y<.53)*.85)
    s=np.maximum(s,f*np.clip(1-np.abs(ab)/.016,0,1)*(y<.33)*.6);s=np.maximum(s,np.clip(1-np.abs(rib-.004)/.011,0,1)*(rib>.0)*.75*(z>-.02))
    s=np.maximum(s,(~f)*np.clip(1-ax/.02,0,1)*(y<.6)*.9);s=np.maximum(s,(~f)*np.clip(1-np.abs(omo)/.018,0,1)*(y<.52)*.6)
    s=np.maximum(s,f*np.clip(1-np.abs(y-.585-ax*.06)/.014,0,1)*(ax>.03)*(ax<.2)*.7);s=np.maximum(s,f*np.clip(1-np.hypot(ax,(y-.075)*1.4)/.018,0,1)*.9)
    return d,s
def brazo(p):   # derecho; afuera es +x. Mismo largo que forma.js
    x,y,z=p[...,0],p[...,1],p[...,2]
    d=ell(p,(.012,-.055,0),(.128,.128,.128))
    bi=cap(p,(.0,-.13,.022),(.0,-.29,.02),.06,.05);tri=cap(p,(.004,-.12,-.03),(.004,-.3,-.018),.058,.042);u=sm(bi,tri,.018);d=sm(d,u,.03)
    d=sm(d,cap(p,(0,-.3,-.01),(0,-.41,-.008),.056,.06),.03)                                             # codo
    fa=ell(p,(.034,-.525,.008),(.092,.135,.086));fb=ell(p,(-.034,-.52,.0),(.074,.125,.088));w=sm(fa,fb,.02);d=sm(d,w,.045)
    d=sm(d,cap(p,(0,-.6,0),(0,-.79,0),.086,.07),.05)
    v1=np.abs(np.hypot(x-.09-.012*np.sin(y*45),0*z))                                                   # una vena
    s=np.clip(1-np.abs(bi-tri)/.013,0,1)*(y<-.16)*(y>-.31)*.8;de=ell(p,(.012,-.055,0),(.128,.128,.128))
    s=np.maximum(s,np.clip(1-np.abs(de-.006)/.02,0,1)*(y<-.12)*.85);s=np.maximum(s,np.clip(1-np.abs(fa-fb)/.014,0,1)*(y<-.42)*(y>-.64)*.7)
    s=np.maximum(s,np.clip(1-np.hypot(y+.375,z+.055)/.03,0,1)*.7);s=np.maximum(s,(x>.03)*np.clip(1-np.abs(z-.03-.012*np.sin(y*48))/.007,0,1)*(y<-.43)*(y>-.68)*.75)
    return d,s
P={'t_pelado':malla(torso,(-.36,-.2,-.26),(.36,.8,.26),.01,3000,lambda a:(a[:,:,1]>.735)|(a[:,:,1]<-.15)),
 'b_pelado':malla(brazo,(-.2,-.86,-.2),(.24,.14,.2),.0085,1700,lambda a:a[:,:,1]<-.775)}
buf=b'';M={}
for n,(v,g,t,w) in P.items():
    o=len(buf);buf+=np.round(v*12000).astype('<i2').tobytes()+t.astype('<u2').tobytes()+np.round(g*127).astype('i1').tobytes()+np.round(w*127).astype('i1').tobytes()
    if len(buf)%2: buf+=b'\0'
    M[n]=[o,len(v),len(t)*3];print(n,len(v),len(t),v.min(0).round(2),v.max(0).round(2))
open(sys.argv[1],'a').write('const CUEI='+json.dumps(M,separators=(',',':'))+',CUEB="'+base64.b64encode(buf).decode()+'";\n')
