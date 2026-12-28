# Manos grandes de dedos largos, esculpidas con campos de distancia y pasadas a malla liviana. Genera manos.js
# Mano derecha, desde la muñeca: los dedos van para -y, la palma mira a -x, el pulgar sale para +z
import numpy as np, base64, json, sys
from skimage import measure
import fast_simplification as fs
def sm(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def cap(p,a,b,ra,rb):
    a=np.array(a);b=np.array(b);pa=p-a;ba=b-a;h=np.clip((pa@ba)/(ba@ba),0,1);return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
def rot(v,ax,an):
    c,s=np.cos(an),np.sin(an);x,y,z=v
    return np.array([x*c-y*s,x*s+y*c,z]) if ax=='z' else np.array([x,y*c-z*s,y*s+z*c]) if ax=='x' else np.array([x*c+z*s,y,-x*s+z*c])
# dedo: base, largos, dobleces hacia la palma (acumulados), apertura para los costados
def dedo(b,L,cu,ab,r):
    P=[np.array(b,float)];a=0
    for l,c in zip(L,cu):
        a+=c; d=rot(np.array([0,-1.,0]),'z',-a); d=rot(d,'x',ab); P.append(P[-1]+d*l)
    return P,r
KN=[(-.0,-.218,.078),(.004,-.235,.026),(.002,-.226,-.026),(-.004,-.2,-.072)]
LN=[(.094,.07,.058),(.104,.08,.062),(.098,.074,.06),(.076,.056,.05)]
RD=[.0315,.0325,.031,.0275]
def mano(cu,ab,th,tr=.033,mid=.8,junto=.007):
    F=[dedo(KN[i],LN[i],cu[i],ab[i],RD[i]) for i in range(4)]
    def f(p,raya=0):
        # antebrazo que se angosta en la muñeca y se abre en el dorso
        d=cap(p,(0,.075,0),(0,-.02,.0),.074,.062)
        q=(p-np.array([.002,-.125,.004]))/np.array([.052,.128,.104]);n=np.linalg.norm(q,axis=-1);palm=(n-1)*np.minimum.reduce([np.full(n.shape,.06)])
        d=sm(d,palm,.05)
        for k in KN: d=sm(d,cap(p,(.0,-.06,k[2]*.55),k,.03,.036),.03)      # tendones y nudillos
        d=sm(d,cap(p,(-.022,-.07,.05),(-.03,-.13,.07),.04,.034),.035)        # base del pulgar
        D=None;S=[]
        for P,r in F:
            g=None
            for i in range(3):
                a,b=P[i],P[i+1]; m=(a+b)/2; ra=[r*1.1,r*1.0,r*.98][i]; rb=[r*1.0,r*.98,r*1.16][i]
                # cada falange se afina al medio y se infla en el nudo: dedo ondulado
                s=sm(cap(p,a,m,ra,r*mid),cap(p,m,b,r*mid,rb),.012); g=s if g is None else sm(g,s,.012)
            D=g if D is None else sm(D,g,junto);S.append(g)
        pal=d;d=sm(d,D,.026)
        T=[np.array(t,float) for t in th]; g=sm(cap(p,T[0],T[1],tr*1.2,tr*.86),cap(p,T[1],T[2],tr*.98,tr*1.2),.014)
        if not raya: return sm(d,g,.024)
        # la raya entre dedo y dedo, y la del pulgar contra lo que toca: se pinta de tinta
        S=np.sort(np.stack(S),0);ln=np.clip(1-(S[1]-S[0])/.017,0,1)*np.clip((pal-S[0]+.012)/.016,0,1)
        lt=np.clip(1-np.abs(g-np.minimum(pal,D))/.012,0,1)*np.clip((np.linalg.norm(p-T[0],axis=-1)-.045)/.03,0,1)
        return np.maximum(ln,lt)
    lo=np.array([-.36,-.52,-.26]);hi=np.array([.2,.085,.36]);h=.0085
    ax=[np.arange(lo[i],hi[i],h) for i in range(3)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32)
    V=f(G);v,t,_,_=measure.marching_cubes(V,0,spacing=(h,)*3);v+=lo
    v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=TRI,agg=4)
    e=.002;g=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9
    # orientación hacia afuera
    a,b,c=(v[t[:,i]] for i in range(3));nn=np.cross(b-a,c-a);
    if (nn*g[t[:,0]]).sum()<0: t=t[:,::-1]
    # fuera la tapa de arriba, queda metida en la manga
    k=~(v[t][:,:,1]>.071).all(1);t=t[k];u,inv=np.unique(t,return_inverse=True);v=v[u];g=g[u];t=inv.reshape(-1,3)
    # cuánto es yema: para pintar las puntas
    tip=np.full(len(v),9.)
    for P,r in F: tip=np.minimum(tip,np.linalg.norm(v-P[-1],axis=1)/r)
    tip=np.minimum(tip,np.linalg.norm(v-np.array(th[2]),axis=1)/tr)
    return v,g,t,np.clip(1-(tip-1.2)/1.1,0,1),f(v,1)
TRI=1800
SP=[-.10,-.03,.05,.13]
P={
 # colgando: dedos sueltos, cada uno doblado distinto
 'abierta':mano([(.16,.3,.24),(.2,.36,.26),(.25,.41,.28),(.3,.46,.3)],[.05,.015,-.015,-.05],[(-.03,-.1,.08),(-.058,-.185,.118),(-.085,-.262,.104)],mid=.93,junto=.005),
 'puno':mano([(1.35,1.5,1.2),(1.4,1.55,1.2),(1.4,1.55,1.2),(1.35,1.5,1.2)],[0,0,0,0],[(-.035,-.1,.078),(-.095,-.185,.09),(-.118,-.232,.034)]),
 # señalando
 'indice':mano([(.0,.05,.04),(1.4,1.5,1.2),(1.42,1.55,1.2),(1.35,1.5,1.2)],[0,0,0,0],[(-.035,-.1,.078),(-.095,-.185,.075),(-.115,-.235,.01)]),
 # rockera: índice y meñique
 'cuernos':mano([(-.05,.1,.12),(1.4,1.5,1.2),(1.42,1.55,1.2),(-.05,.14,.14)],[-.1,0,0,.2],[(-.035,-.1,.078),(-.095,-.185,.05),(-.118,-.235,-.01)]),
 # abierta del todo, para saludar y tirar poderes
 'palma':mano([(-.12,.08,.1),(-.08,.06,.1),(-.1,.1,.1),(-.1,.12,.12)],[-.3,-.08,.13,.38],[(-.02,-.09,.08),(-.02,-.155,.175),(-.015,-.215,.245)]),
 # garra: junta la bola
 'garra':mano([(.35,.55,.45),(.4,.6,.45),(.42,.6,.45),(.4,.55,.45)],[-.26,-.07,.12,.34],[(-.03,-.09,.08),(-.085,-.15,.165),(-.15,-.205,.185)]),
 # pinza: pucho y papelillo
 'pinza':mano([(.55,.75,.35),(.62,.7,.35),(1.0,1.2,.8),(1.05,1.25,.8)],[-.02,.02,.02,.04],[(-.035,-.1,.078),(-.1,-.175,.12),(-.155,-.235,.098)]),
}
buf=b'';M={}
for n,(v,g,t,w,z) in P.items():
    o=len(buf);buf+=np.round(v*12000).astype('<i2').tobytes()+t.astype('<u2').tobytes()+np.round(g*127).astype('i1').tobytes()+np.round(w*127).astype('i1').tobytes()+np.round(z*127).astype('i1').tobytes()
    if len(buf)%2: buf+=b'\0'
    M[n]=[o,len(v),len(t)*3]; print(n,len(v),len(t),v.min(0).round(2),v.max(0).round(2))
open(sys.argv[1],'w').write('// Manos de los personajes, esculpidas con manos.py. No editar a mano.\n// Cada pose: [dónde empieza, vértices, índices]. Posición int16/12000, índices uint16, normal int8, cuánto es yema int8 y raya entre dedos int8.\nconst MANI='+json.dumps(M,separators=(',',':'))+',MANB="'+base64.b64encode(buf).decode()+'";\n')
if len(sys.argv)>2:
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;from mpl_toolkits.mplot3d.art3d import Poly3DCollection
    fig=plt.figure(figsize=(21,9))
    for i,(n,(v,g,t,w,z)) in enumerate(P.items()):
        for j,(el,az) in enumerate([(5,-170),(5,-60)]):
            a=fig.add_subplot(2,len(P),i+1+j*len(P),projection='3d');q=v[:,[0,2,1]];nr=g[t].mean(1)[:,[0,2,1]];l=np.array([-.5,-.5,.7]) if j==0 else np.array([.3,-.8,.6]);s=np.clip(nr@l/np.linalg.norm(l),0,1)*.75+.25
            a.add_collection3d(Poly3DCollection(q[t],facecolors=np.stack([s*.95,s*.85,s*.75],1),edgecolor='none'));a.set_xlim(-.3,.3);a.set_ylim(-.3,.3);a.set_zlim(-.5,.1);a.view_init(el,az);a.set_axis_off();a.set_title(n)
    plt.tight_layout();plt.savefig(sys.argv[2],dpi=60)
