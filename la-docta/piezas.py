# Exporta a modelos.js las piezas de los personajes. Se modela parado en metros de Blender (z arriba, frente en -y) y se pasa al espacio de cada hueso del juego.
import sys,base64,json,struct; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from gente import *
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
K=1.33; HIP=1.34; T0=HIP-.05
OUT={}; CUR=[None]; ORG=[None]
# color: '@ranura' o '@ranura*0.8' o '#hex'
def emit(o,c,thin=0,rig=0):
    dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); f=ORG[0]; key={}; P=[];N=[];I=[]
    M=me.corner_normals
    for t in me.loop_triangles:
        for li,vi in zip(t.loops,t.vertices):
            n=M[li].vector; p=me.vertices[vi].co; k=(vi,round(n.x,1),round(n.y,1),round(n.z,1))
            if k not in key: key[k]=len(P); P.append(f(p)); N.append((n.x,n.z,-n.y))
            I.append(key[k])
    e.to_mesh_clear(); bpy.data.objects.remove(o,do_unlink=True)
    OUT.setdefault(CUR[0],[]).append(dict(c=c,t=thin,r=rig,P=P,N=N,I=I))
import lib
SLOT=[0,0]
def _obj(verts,faces,c,name='o',sub=1,ink=.011,smooth=True,fl=False,sheet=0,m0=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts],[],faces); me.update(); me.validate(); bm=bmesh.new(); bm.from_mesh(me)
    if sheet:
        c0=sum((v.co for v in bm.verts),V())/len(bm.verts); c0.y=0; bm.normal_update()
        if sum((f.calc_center_median()-c0).dot(f.normal)*f.calc_area() for f in bm.faces)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    else: bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=smooth
    if sheet: s=o.modifiers.new('h','SOLIDIFY'); s.thickness=sheet; s.offset=1
    if 'bev' in name: b=o.modifiers.new('b','BEVEL'); b.width=float(name[3:]); b.segments=1
    emit(o,'#1d1517' if c==INK else c,1 if ink==0 else max(0,1-ink/.0095) if ink<.0095 else 0,SLOT[0]); return None
import bmesh
for m in (lib,sys.modules['gente'],sys.modules[__name__]): m.obj=_obj; 
def _osc(c,k):
    if c[0]=='@': b,_,q=c.partition('*'); return f'{b}*{round(float(q or 1)*k,3)}'
    c=c.lstrip('#'); return '#'+''.join('%02x'%max(0,min(255,int(int(c[i:i+2],16)*k))) for i in(0,2,4))
sys.modules['gente'].osc=_osc; osc=_osc
def _caja(ctr,s,c,rot=(0,0,0),bev=.02,ink=.009,sub=0,fl=False):
    h=V(s)/2; v=[V((x*h.x,y*h.y,z*h.z)) for x in(-1,1) for y in(-1,1) for z in(-1,1)]; M=Matrix.Rotation(rot[2],3,'Z')@Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X'); v=[M@p+V(ctr) for p in v]
    _obj(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],c,name='bev%g'%bev if bev else 'o',ink=ink,smooth=False)
for m in (lib,sys.modules['gente'],sys.modules[__name__]): m.caja=_caja
_t=lib.tubo
def tubo(*a,**k): k.pop('sub',None); return _t(*a,**k)
_b=lib.bola
def bola(*a,**k): k.pop('sub',None); return _b(*a,**k)
for m in (lib,sys.modules['gente'],sys.modules[__name__]): m.tubo=tubo; m.bola=bola
PAR[0]=None; lib.LN[:]=[3,2,2]
class Q(Per):
    def __init__(s): s.sk='@skin'; s.e=None
def pieza(n,org): CUR[0]=n; ORG[0]=org; SLOT[0]=0; OUT.setdefault(n,[])
TOR=lambda p:(p.x*K,p.z*K-T0,-p.y*K)
HS=1.36; Z0=1.578
CABZ=lambda p:TOR(V((p.x*HS,p.y*HS+.004,Z0+(p.z-Z0)*HS)))
def brz(ax): return lambda p:((p.x-ax/K)*K,p.z*K-T0-.60,-p.y*K)
XH=.09/K
PIE=lambda p:((p.x-XH)*K,p.z*K-HIP,-p.y*K)
# ---- superficie de torso: perfil por altura ----
G=lambda z,c,w: math.exp(-((z-c)/w)**2)
BASE=[(.93,.138,.106),(.97,.137,.106),(1.03,.128,.1),(1.1,.118,.092),(1.2,.118,.09),(1.3,.132,.092),(1.37,.146,.09),(1.415,.139,.08),(1.45,.103,.067),(1.475,.062,.054),(1.495,.048,.048)]
BU={'f':dict(ax=.222),'m':dict(ax=.252),'p':dict(ax=.29),'g':dict(ax=.318)}
def perfil(b,add=0,z0=.93,z1=1.495,dz=0):
    o=[]
    for z,rx,ry in BASE:
        cy=.004
        if b=='m': rx*=1.2; ry*=1.2
        if b=='p': g=G(z,1.08,.14); rx=rx*1.33+.09*g; ry=ry*1.26+.115*g; cy-=.055*g
        if b=='g': k=ss(1.0,1.36,z); rx*=mix(1.43,1.62,k); ry*=mix(1.4,1.5,k)
        q=1-ss(1.42,1.49,z); o.append([z,rx+add*q,ry+add*q,cy])
    r=[]
    for i,(z,rx,ry,cy) in enumerate(o):
        if z0-1e-6<=z<=z1+1e-6: r.append([z,rx,ry,cy])
    if r[0][0]>z0+.004: f=o[0]; r.insert(0,[z0]+at0(o,z0))
    return r
def at0(o,z):
    if z<=o[0][0]: return o[0][1:]
    for a,b in zip(o,o[1:]):
        if a[0]<=z<=b[0]: t=(z-a[0])/(b[0]-a[0]); return [mix(a[i],b[i],t) for i in(1,2,3)]
    return o[-1][1:]
SQ=.86
def sup(P,a,z,off=0):
    rx,ry,cy=at0(P,z); s,c=math.sin(a),math.cos(a); return V((math.copysign(abs(s)**SQ,s)*(rx+off),-math.copysign(abs(c)**SQ,c)*(ry+off)+cy,z))
def prenda(P,c,wr=.02,seed=1,n=16,fold=None,pl=None,ink=.011,cierra=.72):
    R=[(z,rx,ry,cy) for z,rx,ry,cy in P]; pts=[];D=[]
    for i in range(len(R)-1):
        for s in range(2):
            t=s/2; z=mix(R[i][0],R[i+1][0],t); D.append(z)
    D.append(R[-1][0]); rr=[]
    zmin,zmax=D[0],D[-1]
    a0=[sup(P,2*math.pi*i/n,zmin,0) for i in range(n)]; c0=sum(a0,V())/n; rr.append([c0+(p-c0)*cierra+V((0,0,.012)) for p in a0])
    for z in D:
        t=(z-zmin)/(zmax-zmin); r=[]
        for i in range(n):
            a=2*math.pi*i/n; w=wr*(noise.noise(V((math.sin(a)*1.6+seed,math.cos(a)*1.6,z*13)))*1.5+.6*math.sin(z*62+a*2+seed)*(G(z,1.08,.08)+G(z,.97,.05))); 
            if fold: w+=fold(a,z)
            r.append(sup(P,a,z,w*.13))
        rr.append(r)
    v,f=rings(rr); obj(v,f,c,ink=ink)
    for (z,a,b,dz) in (pl or []): linea([sup(P,a+(b-a)*u,z+dz*u,.0045) for u in(0,.25,.5,.75,1)],.0038)
def parche(P,a0,a1,z0,z1,c,off=.008,ink=.006,nx=None,nz=None):
    nx=nx or max(2,int(abs(a1-a0)*4.5)); nz=nz or max(2,int(abs(z1-z0)*22)); u=[0]+[i/nx for i in range(nx+1)]+[1]; w=[0]+[i/nz for i in range(nz+1)]+[1]; R=[]
    for j,vv in enumerate(w): R.append([sup(P,mix(a0,a1,uu),mix(z0,z1,vv),-.012 if (i in(0,len(u)-1) or j in(0,len(w)-1)) else off) for i,uu in enumerate(u)])
    m=len(u); obj([p for r in R for p in r],[(j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i) for j in range(len(R)-1) for i in range(m-1)],c,ink=ink,sheet=-1e-9 if 0 else .0005)
def hilo(P,L,r,c,off=.006,ink=.004,n=5,st=2): tubo([sup(P,a,z,off) for a,z in L],[r]*len(L),c,n=n,steps=st,ink=ink)
for b in BU:
    sd={'f':1,'m':4,'p':7,'g':9}[b]; pz=1.16 if b=='p' else 1.12
    pl=lambda:[(1.12,-1.3,-.5,.012),(1.16,.5,1.3,-.012),(1.05,.7,1.4,.008),(1.02,-1.2,-.6,-.006),(1.34,.95,1.35,-.05),(1.34,-.95,-1.35,-.05)]
    # cuello
    pieza('cue',TOR) if b=='f' else pieza('_',TOR)
    tubo([(0,.012,1.455),(0,.012,1.51),(0,-.004,1.57),(0,-.012,1.65)],[(.058,.054),(.047,.046),(.047,.048),(.05,.056)],'@skin*.96',n=10,ink=.009)
    linea([(-.03,-.03,1.57),(-.018,-.036,1.53),(-.006,-.036,1.49)],.0028)
    # buzo con capucha, bolsillo y cordones
    pieza('t_buzo_'+b,TOR); P=perfil(b,.034,.875)
    for q in P: f=(1-ss(.93,1.1,q[0])); q[1]+=.02*f; q[2]+=.018*f
    prenda(P,'@hood',seed=sd,pl=pl(),fold=lambda a,z:.22*G(z,.95,.026)-.26*G(z,.905,.014))
    parche(P,-.72,.72,.985,1.085,'@hood*.93',.009); hilo(P,[(-.34,1.415),(-.33,1.36),(-.3,1.3),(-.32,1.25)],.0042,'#e9e0cc'); hilo(P,[(.34,1.415),(.33,1.35),(.35,1.28),(.31,1.21)],.0042,'#e9e0cc')
    e=1.0 if b=='f' else 1.15 if b=='m' else 1.3
    R=[]
    for z,rx,ry,cy in((1.36,.05,.02,.098),(1.375,.09,.045,.085),(1.42,.105,.07,.05),(1.47,.096,.075,.026),(1.515,.082,.07,.014),(1.52,.07,.06,.012),(1.49,.058,.052,.012)): R.append([V((math.sin(a)*rx*e,-math.cos(a)*ry*(e*.5+.5)+cy,z-.012*math.cos(a)*(1 if z>1.4 else 0))) for a in[2*math.pi*i/14 for i in range(14)]])
    v,f=rings(R); obj(v,f,'@hood*.9',ink=.01)
    # remera
    pieza('t_remera_'+b,TOR); P=perfil(b,.018,.85)
    for q in P: f=(1-ss(.93,1.12,q[0])); q[1]+=.03*f; q[2]+=.026*f
    prenda(P,'@hood',seed=sd+2,pl=pl()); tubo([(0,.012,1.462),(0,.012,1.482)],[(.062,.056),(.055,.051)],'@cuello',n=12,steps=1,ink=.004)
    pieza('rayas_'+b,TOR)
    for i in range(8): a=i*.7854+.39; parche(P,a-.19,a+.19,.9,1.385,'@tq',.003,ink=0,nx=2,nz=9)
    # campera inflada
    pieza('t_campera_'+b,TOR); P=perfil(b,.052,.89)
    for q in P: f=(1-ss(.93,1.1,q[0])); q[1]+=.012*f; q[2]+=.01*f
    prenda(P,'@hood',seed=sd+3,wr=.03,fold=lambda a,z:(-.2*abs(math.cos((z-.93)*30))**7)*(z<1.4)-.18*G(z,.93,.012),n=18)
    for z in(1.0,1.105,1.21,1.31):
        for s in(-1,1): linea([sup(P,s*a,z-.006*math.sin(a*2),.002) for a in(.25,.6,1.0,1.5,2.0)],.0032)
    parche(P,-.045,.045,.93,1.42,'#8d9098',.004,ink=.004,nx=2); tubo([(0,.012,1.43),(0,.008,1.475),(0,.004,1.535),(0,.006,1.532),(0,.01,1.49)],[(.1*e**.5,.078),(.088,.078),(.079,.074),(.066,.062),(.055,.052)],'@hood*.92',n=14,ink=.01)
    # camisa de uniforme con cinturón
    pieza('t_uni_'+b,TOR); P=perfil(b,.003,.955); prenda(P,'@hood',seed=sd+5,pl=pl()+[(1.38,.02,.03,-.34)]); C=[[z,r+.011,q+.011,c] for z,r,q,c in P if z<1.05]; prenda([[.955]+at0(C,.96),[.96]+at0(C,.96),[1.0]+at0(C,1.0),[1.003]+at0(C,1.0)],'#1f191b',wr=0,cierra=.9,ink=.008); parche(C,-.2,.2,.962,.998,'#b59a4c',.006)
    for s in(-1,1): parche(P,s*.55-.24,s*.55+.24,1.2,1.272,'@hood*.84',.006); parche(P,s*.55-.26,s*.55+.26,1.258,1.28,'@hood*.72',.01,ink=.004)
    for z in(1.06,1.14,1.22,1.3): p0=sup(P,.03,z,.004); bola(p0,(.0075,.004,.0075),'#b59a4c',ink=.002,u=8,v=5)
    for s in(-1,1): q=sup(P,s*1.45,1.4,.0); parche(P,s*1.1,s*1.75,1.385,1.415,'@charre',.01,ink=.005)
    pieza('placa_'+b,TOR); parche(P,-.72,-.42,1.29,1.34,'#c9ad5a',.011)
    pieza('chaleco_'+b,TOR); X=perfil(b,.026,1.0,1.42); prenda(X,'@vest',seed=sd+6,wr=.012,ink=.01); R=[[1.1]+at0(X,1.1),[1.101]+at0(X,1.1),[1.145]+at0(X,1.145),[1.146]+at0(X,1.145)]
    for r in R: r[1]+=.007; r[2]+=.007
    prenda(R,'@stripe',wr=0,cierra=.93,ink=.006)
    for s in(-1,1): parche(X,s*.5-.22,s*.5+.22,1.19,1.27,'@vest*.82',.01)
    pieza('pel_'+b,TOR); X=perfil(b,-.012,.93,1.12); X=[[.865,X[0][1]*.5,X[0][2]*.62,X[0][3]],[.885,X[0][1]*.86,X[0][2]*.9,X[0][3]]]+X; prenda(X,'@pants',wr=.02,seed=sd,cierra=.5)
    # accesorios
    for top,ad in(('l',.02),('g',.052)):
        P=perfil(b,ad+.004,.93)
        ln=lambda zb,r,nm:(pieza(f'cad_{nm}_{top}_{b}',TOR),hilo(P,[(a*1.0,zb+(1.425-zb)*abs(a)**1.6) for a in[-1+i*.2 for i in range(11)]],r,'@chain',.007,ink=.004,st=1,n=4))
        ln(1.22,.0085,'gruesa'); p0=sup(P,0,1.205,.012); bola(p0,(.022,.008,.024),'@chain',ink=.005,u=9,v=6)
        ln(1.17,.0045,'medallon'); p0=sup(P,0,1.14,.012); bola(p0,(.038,.008,.038),'@chain',ink=.006,u=12,v=6); bola(p0+V((0,-.006,0)),(.024,.005,.024),'@chain*.7',ink=0,u=12,v=6)
        ln(1.18,.0045,'dije'); p0=sup(P,0,1.16,.01); caja(p0,(.034,.01,.034),'@chain',rot=(0,.785,0),bev=.003,ink=.005)
        pieza(f'print_{top}_{b}',TOR); 
        for q in(-1,1): tubo([sup(P,q*-.42,1.26,.002),sup(P,0,1.215,.004),sup(P,q*.42,1.17,.002)],[(.013,.004),(.016,.004),(.012,.004)],'@print',n=6,ink=0,up=V((0,-1,0)))
        pieza(f'mochila_{top}_{b}',TOR); yb=at0(P,1.2)[1]+at0(P,1.2)[2]
        R=[]
        for z,rx,ry in((.99,.07,.03),(1.0,.115,.055),(1.08,.13,.07),(1.22,.128,.07),(1.33,.112,.058),(1.375,.06,.03)): R.append([V((math.copysign(abs(math.sin(a))**.6,math.sin(a))*rx,yb+.05-math.copysign(abs(math.cos(a))**.6,math.cos(a))*ry,z)) for a in[2*math.pi*i/14 for i in range(14)]])
        v,f=rings(R); obj(v,f,'@bag',ink=.011); caja((0,yb+.125,1.1),(.16,.03,.12),'@bag*.84',bev=.015,ink=.007)
        for s in(-1,1): parche(P,s*.75-.09,s*.75+.09,1.02,1.4,'@bag*.8',.008,ink=.006,nx=2)
    # ---- brazos ----
    ax=BU[b]['ax']; x=ax/K; w=dict(f=1,m=1.14,p=1.38,g=1.42)[b]; W1=w; O=brz(ax); zz=1.421; pe=[(.5,-1.5,-.3,.03),(.56,-1.4,-.4,-.02),(.62,.6,1.8,.02),(.2,.3,1.3,.05)]
    def manga(rad,z,c,e=1,**k): tubo([(x,.0,q) for q in z],[(r*w*e,r*w*1.05*e) for r in rad],c,n=12,ink=.0105,steps=2,**k)
    pieza('b_buzo_'+b,O); manga([.018,.041,.052,.054,.053,.054,.059,.063,.038,.037],[zz+.02,zz+.013,zz-.022,zz-.1,zz-.2,zz-.27,zz-.36,zz-.43,zz-.462,zz-.495],'@hood',e=1.17,wr=.075,seed=sd,pl=pe)
    pieza('b_campera_'+b,O); manga([.022,.052,.066,.066,.062,.06,.06,.058,.042,.042],[zz+.024,zz+.016,zz-.022,zz-.1,zz-.2,zz-.27,zz-.36,zz-.43,zz-.455,zz-.49],'@hood',e=1.12,wr=.045,seed=sd,fold=lambda a,t:-.13*abs(math.cos(t*16))**7)
    pieza('b_uni_'+b,O); manga([.018,.04,.049,.046,.042,.041,.04,.038,.037],[zz+.018,zz+.011,zz-.022,zz-.1,zz-.2,zz-.27,zz-.36,zz-.44,zz-.49],'@hood',wr=.05,seed=sd+1,pl=pe); tubo([(x,0,zz-.45),(x,0,zz-.492)],[(.041*w,.042*w)]*2,'@hood*.8',n=12,steps=1,ink=.007)
    pieza('b_remera_'+b,O); manga([.018,.041,.052,.058,.066,.06,.045],[zz+.018,zz+.011,zz-.022,zz-.09,zz-.2,zz-.202,zz-.17],'@hood',e=1.1,wr=.06,seed=sd+2,pl=[(.4,-1.3,-.3,.12)]); w0=w; w=1+(w-1)*.75; manga([.036,.038,.036,.033,.035,.037,.033,.026,.025],[zz-.1,zz-.15,zz-.21,zz-.26,zz-.285,zz-.33,zz-.4,zz-.47,zz-.515],'@skin'); w=w0; linea([(x-.02*w,-.026*w,zz-.262),(x+.004,-.031*w,zz-.268),(x+.02*w,-.022*w,zz-.26)],.0026)
    # manos
    p=Q(); p.sk='@mano'; k=1.42*(1 if b=='f' else 1.05 if b=='m' else 1.16)
    for nm,cu in(('abierta',None),('puno',1)):
        pieza(f'm_{nm}_{b}',O); SLOT[0]=1; tubo([(x,0,zz-.48),(x,0,zz-.515)],[(.027*w,.025*w),(.021*k,.0185*k)],'@mano',n=8,steps=1,ink=.006); p.mano((x,.0,zz-.525),(0,-.06,-1),(1,-.25,0),k,.32,side=1,pose=[1.45,1.5,1.5,1.45] if cu else None)
# ---- piernas ----
for b,w in(('f',1.0),('g',1.2)):
    y=.0; pp=[(.42,-1.1,.5,.03),(.48,-.2,1.2,-.035),(.54,-1.2,-.1,.02),(.9,-1.2,.3,.018),(.94,.0,1.3,-.025),(.07,-.2,.9,.08)]
    def pant(rad,z,c,**k): tubo([(XH,y,q) for q in z],[(r*w,q*w) for r,q in rad],c,n=12,ink=.0105,steps=3,**k)
    pieza('p_ancho_'+b,PIE); pant([(.028,.036),(.066,.084),(.082,.098),(.086,.1),(.083,.094),(.082,.092),(.087,.097),(.1,.112),(.09,.1),(.106,.122),(.098,.112),(.112,.13),(.07,.09)],[1.075,1.06,.98,.8,.6,.52,.36,.235,.2,.165,.125,.075,.09],'@pants',wr=.075,seed=2,pl=pp+[(.12,-1.3,.1,.025),(.17,.3,1.5,-.02),(.2,-.9,.4,.015),(.3,-1.2,-.2,-.03)])
    pieza('p_uni_'+b,PIE); pant([(.028,.036),(.06,.078),(.07,.086),(.068,.08),(.056,.064),(.052,.06),(.05,.058),(.046,.054),(.03,.04)],[1.075,1.06,.98,.8,.6,.52,.36,.24,.22],'@pants',wr=.045,seed=5,pl=pp[:4]+pp[5:])
    pieza('p_jog_'+b,PIE); pant([(.028,.036),(.062,.08),(.078,.094),(.082,.094),(.076,.085),(.075,.084),(.078,.088),(.078,.09),(.046,.052),(.045,.052),(.03,.034)],[1.075,1.06,.98,.8,.6,.52,.32,.2,.17,.115,.12],'@pants',wr=.06,seed=7,pl=pp[:3]+[(.72,-1.2,.2,.02),(.76,.1,1.3,-.02),pp[5]]); tubo([(XH+.08*w,0,.99),(XH+.083*w,0,.8),(XH+.078*w,0,.6),(XH+.079*w,0,.35),(XH+.077*w,0,.22)],[(.004,.011)]*5,'#e9e0cc',n=6,ink=0,steps=2,up=V((0,-1,0)))
    pieza('p_cargo_'+b,PIE); pant([(.028,.036),(.066,.084),(.084,.1),(.096,.108),(.106,.116),(.09,.1),(.06,.07)],[1.075,1.06,.98,.8,.5,.498,.54],'@pants',wr=.05,seed=3,pl=[(.5,-1.2,.2,.05),(.62,.1,1.2,-.05),(.12,-.2,.9,.12)]); caja((XH+.097*w,.0,.74),(.024,.115,.12),'@pants*.86',bev=.008,ink=.007)
    pant([(.045,.054),(.043,.05),(.045,.053),(.039,.046),(.042,.05),(.034,.04),(.026,.032),(.027,.034)],[.66,.6,.52,.46,.36,.24,.14,.06],'@skin'); linea([(XH-.028*w,-.04*w,.55),(XH,-.052*w,.535),(XH+.026*w,-.042*w,.55)],.003); pant([(.034,.041),(.037,.045),(.03,.038),(.029,.036)],[.2,.196,.14,.07],'#e9e0cc')
    # pies: rígidos
    p=Q()
    def cordones(T,z0,c='@lace'):
        for i in range(3): lib.tubo([T(-.024,-.045-i*.032,z0-i*.013),T(0,-.05-i*.032,z0+.012-i*.015),T(.024,-.045-i*.032,z0-i*.013)],[.0052]*3,c,n=5,steps=2,ink=.003)
    pieza('z_gordas_'+b,PIE); SLOT[0]=1; T=p.zapato((XH,.0,0),0,'@shoe','@suela',L=.35,w=.082*w**.4,alto=.135,punta=1.16); cordones(T,.137); bola(T(0,.012,.165),(.04,.018,.052),'@shoe*.8',ink=.008,u=10,v=7); lib.tubo([T(-.05,-.17,.04),T(-.034,-.185,.085),T(0,-.19,.098),T(.034,-.185,.085),T(.05,-.17,.04)],[.004]*5,'@shoe*.6',n=4,steps=1,ink=0); [lib.tubo([T(s*.085,.05,.075),T(s*.092,-.03,.1),T(s*.082,-.1,.07)],[(.004,.012),(.004,.016),(.003,.006)],'@lace',n=6,steps=2,ink=.003) for s in(-1,1)]; parche_=0
    linea([T(.084*w**.4,.03,.07),T(.087*w**.4,-.04,.072),T(.09*w**.4,-.12,.06)],.0045)
    pieza('z_skate_'+b,PIE); SLOT[0]=1; T=p.zapato((XH,.0,0),0,'@shoe','@suela',L=.335,w=.07*w**.4,alto=.108,punta=1.08); cordones(T,.11)
    pieza('z_botas_'+b,PIE); SLOT[0]=1; T=p.zapato((XH,.0,0),0,'@shoe','#2b2424',L=.335,w=.075*w**.4,alto=.135,punta=1.12,cana=.03); cordones(T,.13)
    pieza('z_borcego_'+b,PIE); SLOT[0]=1; T=p.zapato((XH,.0,0),0,'#231d1f','#120f10',L=.33,w=.07*w**.4,alto=.13,punta=1.05); pieza('cana_'+b,PIE); tubo([(XH,.02,.1),(XH,.018,.19),(XH,.006,.29),(XH,.004,.345),(XH,.004,.33)],[(.053*w**.4,.064),(.05*w**.5,.058),(.056*w**.6,.064),(.063*w**.6,.072),(.05,.058)],'#231d1f',n=12,steps=2,wr=.03,ink=.01,pl=[(.3,-1,.2,.02),(.36,.2,1.2,-.02)])
# ---- cabezas ----
SZ=(.096,.11,.12); C=(0,-.03,1.715)
HE={'larga':dict(mand=.56,ment=.42,pom=.06),'redonda':dict(mand=.84,ment=.12,pom=.12),'cuadrada':dict(mand=.97,ment=.3,pom=.05),'menuda':dict(mand=.52,ment=.17,pom=.1)}
OJ=dict(larga=(.4,.03),redonda=(.4,.031),cuadrada=(.38,.027),menuda=(.43,.037))
for hn,h in HE.items():
    p=Q(); pieza('h_'+hn,CABZ)
    _B=sys.modules['gente'].bola; sys.modules['gente'].bola=lambda *a,**k:_B(*a,**{**k,'u':18,'v':14}); p.cabeza(C,SZ,fren=.1,nuca=.1,**h); sys.modules['gente'].bola=_B
    if hn in('larga','cuadrada'): p.arruga([(.62,-.2),(.6,-.35),(.5,-.48)],[(-.62,-.2),(-.6,-.35),(-.5,-.48)])
    p.orejas(-.02,.042)
    for nn,f in(('gancho',lambda:p.nariz(.088,.022,z=0,cai=.05,punta=1.15)),('papa',lambda:p.nariz(.05,.031,z=-.05,punta=1.3)),('chica',lambda:p.nariz(.034,.018,z=-.09,punta=1.2)),('larga',lambda:p.nariz(.07,.026,z=-.02,cai=.13,punta=1.3))): pieza(f'n_{nn}_{hn}',CABZ); f()
    a,r=OJ[hn]; zo=.09
    pieza('o_'+hn,CABZ)
    for s in(-1,1):
        q0=p.pt(s*a,zo,-.006); n=(p.pt(s*a,zo,.1)-q0).normalized(); q=n.to_track_quat('-Y','Z').to_matrix(); bola(q0-n*.006+V((0,0,-r*.3)),(r*1.4,r*.5,r*1.26),'@skin*.66' if hn!='menuda' else '@skin*.85',rot=q,ink=0,u=9,v=6); bola(q0,(r,r*.62,r*.88),'@ojo',rot=q,ink=.0035,u=10,v=7); bola(q0+n*r*.5+q@V((0,0,-r*.06)),(r*.36,r*.2,r*.38),INK,rot=q,ink=0,u=10,v=6)
    pe=hn=='menuda'
    if pe:
        for s in(-1,1): tubo([p.pt(s*(a-.26),zo+.2,.004),p.pt(s*a,zo+.29,.012),p.pt(s*(a+.27),zo+.21,.012),p.pt(s*(a+.42),zo+.26,.022)],[.003,.0055,.0055,.002],INK,n=5,steps=2,ink=0)
    for e,(lid,inc,by,bi,bo) in dict(calma=(.5,.07,.33,-.025,.02),bronca=(.5,.34,.25,-.09,.06),dolor=(.8,-.2,.34,.1,-.05),risa=(.46,-.1,.44,.02,0),guiño=(.5,0,.42,.02,.02)).items():
        pieza(f'g_{e}_{hn}',CABZ)
        for s in(-1,1):
            l=1 if e=='guiño' and s>0 else lid; q0=p.pt(s*a,zo,-.006); n=(p.pt(s*a,zo,.1)-q0).normalized(); q=n.to_track_quat('-Y','Z').to_matrix(); lf=lambda v,l=l:V((v.x,v.y,max(v.z,1-2*l+.12*v.x*v.x))); bola(q0,(r*1.13,r*.78,r*.99),'@skin*.86',lf,rot=q@Matrix.Rotation(inc*s,3,'Y'),ink=.004,u=10,v=7)
            if e in('risa','dolor'): bola(q0,(r*1.1,r*.74,r*.97),'@skin*.9',lambda v:V((v.x,v.y,min(v.z,-.42))),rot=q,ink=.003,u=9,v=6)
            W0=.0075 if pe else .0125; L=[p.pt(s*.17,by+bi,.008),p.pt(s*(a+.02),by+.06,.012),p.pt(s*.72,by+bo-.03,.008)]; tubo(L,[(W0,W0*.8),(W0*1.1,W0*.9),(.002,.002)],'@hairc',n=6,steps=2,ink=.003)
        zb=-.56 if hn!='redonda' else -.6; w=.3 if not pe else .24; li=lambda pts,r=.0048,c=INK:linea([p.pt(x,z,.004) for x,z in pts],r,c)
        def abierta(w,h,cu,arr,aba):
            m=9; R=[]; 
            for j in range(5):
                v=j/4*2-1; R.append([p.pt(w*u,zb+cu*u*u+v*h*(1-u*u)**.5,.002+(.004 if abs(v)<.9 and abs(u)<.95 else 0)) for u in[-1+2*i/(m-1) for i in range(m)]])
            obj([t for r1 in R for t in r1],[(j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i) for j in range(4) for i in range(m-1)],'#2c1216',ink=.0045,sheet=.0005)
            for y0,y1 in([arr] if arr else [])+([aba] if aba else []):
                nt=7
                for i in range(nt):
                    u=(-1+2*(i+.5)/nt)*.8; hh=h*(1-u*u)**.5; z0,z1=zb+cu*u*u+y0*hh,zb+cu*u*u+y1*hh; dx=w*.8/nt*.92; Z=[p.pt(w*u-dx,z0,.009),p.pt(w*u+dx,z0,.009),p.pt(w*u+dx,z1,.009),p.pt(w*u-dx,z1,.009)]; obj(Z,[(0,1,2,3)],'@grill',ink=0,smooth=False,sheet=.001)
        if e in('calma','guiño'):
            if pe: tubo([p.pt(-w*.8,zb,.0),p.pt(0,zb-.02,.009),p.pt(w*.8,zb+.03,.0)],[.003,.012,.003],'@labio',n=8,steps=3,ink=.003)
            li([(-w,zb+.01),(-w*.4,zb-.01),(w*.25,zb-.01),(w*.8,zb+.03),(w*1.05,zb+.1)]); li([(-w*.35,zb-.15),(0,zb-.17),(w*.35,zb-.15)],.003)
            pieza('diente_'+hn,CABZ); [obj([p.pt(.04+i*.075,zb-.055,.009),p.pt(.1+i*.075,zb-.055,.009),p.pt(.1+i*.075,zb+.0,.009),p.pt(.04+i*.075,zb+.0,.009)],[(0,1,2,3)],'@grill',ink=.002,smooth=False,sheet=.001) for i in range(2)]
        if e=='bronca': abierta(w*1.05,.12,-.12,(.02,.85),(-.8,-.08))
        if e=='dolor': abierta(w*.7,.15,-.1,(.45,.85),None)
        if e=='risa': abierta(w*1.35,.17,.2,(.1,.88),None); [li([(s*w*1.45,zb+.33),(s*w*1.6,zb+.2),(s*w*1.55,zb+.05)],.0035) for s in(-1,1)]
    # barba, bigote, barbijo
    pieza('barba_'+hn,CABZ)
    def cara(a0,a1,z0,z1,c,off=.012,nx=14,nz=6,ink=.007):
        R=[]
        for j in range(nz+1):
            v=j/nz; r=[]
            for i in range(nx+1): u=i/nx; aa=mix(a0,a1,u); lo=z0(aa) if callable(z0) else z0; hi=z1(aa) if callable(z1) else z1; e_=-.008 if (i in(0,nx) or j in(0,nz)) else off; r.append(p.pt(aa,mix(lo,hi,v),e_))
            R.append(r)
        m=nx+1; obj([t for r in R for t in r],[(j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i) for j in range(nz) for i in range(nx)],c,ink=ink,sheet=.0005)
    cara(-1.65,1.65,lambda a:-.995+.55*ss(.7,1.6,abs(a)),lambda a:-.72+.2*ss(.25,.6,abs(a))+.5*ss(1.0,1.65,abs(a)),'@hairc')
    pieza('bigote_'+hn,CABZ)
    for s in(-1,1): tubo([p.pt(s*.02,-.38,.016),p.pt(s*.24,-.42,.022),p.pt(s*.46,-.56,.014),p.pt(s*.5,-.64,.012)],[(.009,.008),(.017,.012),(.012,.009),(.002,.002)],'@hairc',n=7,steps=3,ink=.005)
    pieza('barbijo_'+hn,CABZ); cara(-2.0,2.0,-.985,lambda a:-.06-.12*ss(.6,1.6,abs(a))+.0*a,'@mask',.016,nx=18,nz=7,ink=.009); [linea([p.pt(-.5,z,.019),p.pt(0,z-.05,.02),p.pt(.5,z,.019)],.003) for z in(-.3,-.52)]
p=Q(); CUR[0]='_'; p.cabeza(C,SZ,fren=.1,nuca=.1,**HE['larga'])
pieza('lentes',CABZ)
for s in(-1,1):
    R=[]; 
    for j in range(4): R.append([p.pt(s*mix(.1,.74,i/5),mix(-.08,.27,j/3),.03-.012*(i/5)) for i in range(6)])
    obj([t for r in R for t in r],[(j*6+i,j*6+i+1,(j+1)*6+i+1,(j+1)*6+i) for j in range(3) for i in range(5)],'#141014',ink=.006,sheet=.006); tubo([p.pt(s*.72,.2,.02),p.pt(s*1.1,.16,.014),p.pt(s*1.6,.1,.01)],[.005]*3,'#141014',n=5,steps=2,ink=.003)
    linea([p.pt(s*.2,.2,.04),p.pt(s*.32,.0,.04)],.0035,'#b8b4c4')
tubo([p.pt(-.12,.2,.034),p.pt(0,.22,.036),p.pt(.12,.2,.034)],[.005]*3,'#141014',n=5,steps=2,ink=.003)
# ---- pelo ----
def gorro(borde,off,c='@hairc',nx=22,nz=6,ink=.009,wr=.1):
    R=[]
    for j in range(nz+1):
        t=j/nz; r=[]
        for i in range(nx):
            a=2*math.pi*i/nx; A=a if a<=math.pi else a-2*math.pi; z=mix(.995,borde(abs(A)),t**.8); o=(-.008 if j==nz else off*(1-.45*t)*(1+wr*noise.noise(V((math.sin(a)*3,math.cos(a)*3,t*3))))); r.append(p.pt(A,z,o)+V((0,0,off*.5*(1-t))))
        R.append(r)
    v,f=rings(R[::-1],cap0=False,cap1=True); obj(v,f,c,ink=ink)
CORTE=lambda a:.6-.32*ss(.75,1.05,a)-.5*ss(1.15,1.35,a)+.35*ss(1.5,1.75,a)-.75*ss(2.0,2.7,a)
random.seed(3)
pieza('pelo_short',CABZ); gorro(CORTE,.02)
for i in range(7): a=-.8+i*.27; b0=p.pt(a,.74,.012); mechon([b0,p.pt(a+.08,.66,.03),p.pt(a+.18,.5+.05*(i%2),.018)],.019,'@hairc',ink=.006)
pieza('pelo_rapado',CABZ); gorro(CORTE,.005,'@hairc',ink=.004)
pieza('pelo_long',CABZ); gorro(CORTE,.02)
for i in range(13):
    a=1.45+i*.282; b0=p.pt(a,.2,.012); r=random.random(); mechon([b0,b0+V((math.sin(a)*.012,.012,-.09)),b0+V((math.sin(a)*.026,.02+.01*r,-.18-.04*r)),b0+V((math.sin(a)*.04,.03,-.24-.05*r))],.024,'@hairc',ink=.007)
for i in range(6): a=-.75+i*.3; b0=p.pt(a,.8,.012); mechon([b0,p.pt(a+.1,.64,.028),p.pt(a+.22,.44+.05*(i%2),.018)],.019,'@hairc',ink=.006)
pieza('pelo_rasta',CABZ); gorro(CORTE,.02)
for i in range(15):
    a=1.3+i*.262; b0=p.pt(a,.35-.3*(i%2),.014); L=.2+.06*random.random(); tubo([b0,b0+V((math.sin(a)*.03,-math.cos(a)*.02,-L*.35)),b0+V((math.sin(a)*.035,-math.cos(a)*.025+.01,-L*.7)),b0+V((math.sin(a)*.03,.02,-L))],[.013,.015,.014,.008],'@hairc',n=6,steps=2,ink=.006)
pieza('pelo_afro',CABZ); c0=p.c+V((0,.03,.075)); bola(c0,(.165,.15,.14),'@hairc',lambda q:q*(1+.12*noise.noise(q*3.2)),ink=.012,u=22,v=15)
for i in range(30):
    u=random.uniform(-.45,1); a=random.uniform(0,6.283); s=math.sqrt(1-u*u); d=V((s*math.sin(a),-s*math.cos(a),u))
    if d.y<-.3 and d.z<.35: continue
    bola(c0+V((d.x*.16,d.y*.145,d.z*.135)),(random.uniform(.034,.05),)*3,'@hairc',ink=.009,u=9,v=7)
pieza('pelo_rulos',CABZ); gorro(CORTE,.02)
for i in range(34):
    u=random.uniform(-.15,1); a=random.uniform(0,6.283)
    if abs((a+math.pi)%(2*math.pi)-math.pi)<1.1 and u<.62: u=random.uniform(.62,.95)
    bola(p.pt(a,u*.97,.018),(random.uniform(.022,.033),)*3,'@hairc',ink=.007,u=9,v=7)
pieza('pelo_patillas',CABZ)
for i in range(22):
    a=1.45+i*.166; bola(p.pt(a,random.uniform(-.25,.12),.02),(random.uniform(.026,.038),)*3,'@hairc',ink=.007,u=9,v=7)
pieza('pelo_bun',CABZ); gorro(CORTE,.016); bola(p.c+V((0,.06,.16)),(.052,.05,.046),'@hairc',lambda q:q*(1+.1*math.sin(q.z*9+q.x*4)),ink=.01,u=10,v=7); tubo([p.c+V((0,.045,.118)),p.c+V((0,.05,.13))],[.03,.03],'@cinta',n=10,steps=1,ink=.005); [mechon([p.pt(s*1.15,.35,.01),p.pt(s*1.2,.0,.022),p.pt(s*1.12,-.4,.02)],.011,'@hairc',ink=.005) for s in(-1,1)]
pieza('pelo_mohawk',CABZ); gorro(CORTE,.004,'@hairc',ink=.004)
for i in range(9): t=i/8; b0=p.pt(0,.62+.38*min(1,t*2),.0) if t<.5 else p.pt(math.pi,1-.9*(t-.5)*2*.8,.0); d=V((0,-.5+t*1.1,1)).normalized(); mechon([b0,b0+d*.06,b0+(d+V((0,.35,0))).normalized()*.125*(1-.5*abs(t-.35))],.026,'@hairc',th=.45,ink=.008)
pieza('pelo_trenzas',CABZ); gorro(CORTE,.018)
for s in(-1,1):
    for i in range(6): bola(p.pt(s*1.75,-.15,.03)+V((s*.008*i,.0,-.042*i)),(.027-.0022*i,.025-.002*i,.029),'@hairc' if i<5 else '@cinta',ink=.007,u=10,v=8)
pieza('pelo_colita',CABZ); gorro(CORTE,.016); b0=p.pt(math.pi,.55,.01); bola(b0,(.024,.024,.024),'@cinta',ink=.005,u=10,v=7); [mechon([b0,b0+V((dx,.07,.012)),b0+V((dx*1.6,.1,-.08)),b0+V((dx*1.2,.09,-.2-abs(dx)))],.028,'@hairc',th=.7,ink=.008) for dx in(-.018,.0,.018)]
pieza('pelo_cresta',CABZ); 
for i in range(7): b0=p.pt(0,.6+.38*min(1,i/3),.0) if i<4 else p.pt(math.pi,1-(i-3)*.24,.0); mechon([b0,b0+V((0,.01*i,.1)),b0+V((0,.02*i,.24-abs(i-3)*.02))],.03,'#3fcf6a' if i%2 else '#1fa84a',th=.4,ink=.009)
# ---- gorras ----
def aro(z,off,h,c,ink=.007,n=24):
    R=[]
    for zz,o in((z-h,off-.01),(z-h,off),(z+h,off),(z+h,off-.01)): R.append([p.pt(2*math.pi*i/n,zz,o) for i in range(n)])
    v,f=rings(R,cap0=False,cap1=False); obj(v,f,c,ink=ink)
def copa(borde,off,c,ink=.01,inf=None): gorro(borde,off,c,ink=ink,wr=.03 if not inf else inf)
pieza('gorra_flat',CABZ); copa(lambda a:.4,.022,'@cap'); aro(.42,.026,.05,'@cap*.75'); v0=p.pt(0,.42,.018)
R=[]
for j,(yy,w,dz) in enumerate(((.03,.088,.004),(-.01,.09,.004),(-.05,.082,-.004),(-.085,.06,-.014),(-.105,.03,-.021))): R.append([v0+V((w*u,yy+.02*u*u,dz-.022*u*u)) for u in[-1+2*i/8 for i in range(9)]])
obj([t for r in R for t in r],[(j*9+i,j*9+i+1,(j+1)*9+i+1,(j+1)*9+i) for j in range(4) for i in range(8)],'@cap*.82',ink=.007,sheet=.008); bola(p.pt(0,1,.028),(.012,.012,.006),'@cap*.7',ink=.004,u=8,v=5)
for s in(-1,1): linea([p.pt(s*.6,.5,.021),p.pt(s*.7,.78,.022),p.pt(s*.9,.96,.022)],.0028)
pieza('gorra_beanie',CABZ); copa(lambda a:.28,.03,'@cap',inf=.12); R=[]
for zz,o in((.2,.012),(.18,.036),(.28,.046),(.44,.042),(.46,.016)): R.append([p.pt(2*math.pi*i/26,zz,o+.0022*(i%2)) for i in range(26)])
v,f=rings(R,cap0=False,cap1=False); obj(v,f,'@cap*.82',ink=.009); [linea([p.pt(a,.5,.031),p.pt(a+.08,.72,.032),p.pt(a+.2,.9,.03)],.0028) for a in(-.9,-.2,.6,1.4)]
pieza('gorra_bucket',CABZ); tubo([p.c+V((0,.012,.03)),p.c+V((0,.012,.034)),p.c+V((0,.012,.066)),p.c+V((0,.014,.12)),p.c+V((0,.014,.152))],[(.12,.13),(.165,.172),(.118,.128),(.1,.11),(.094,.104)],'@cap',n=20,steps=2,ink=.011,wr=.03); aro(.5,.024,.05,'@cap*.72')
pieza('gorra_peak',CABZ); q0=p.c+V((0,.018,.045)); tubo([q0,q0+V((0,0,.04)),q0+V((0,-.006,.1)),q0+V((0,-.004,.128))],[(.11,.12),(.114,.124),(.172,.18),(.15,.158)],'@cap',n=20,steps=2,ink=.011); tubo([q0+V((0,0,-.004)),q0+V((0,0,.03))],[(.116,.126),(.118,.128)],'#1b1517',n=20,steps=1,ink=.006); bola(q0+V((0,-.128,-.008)),(.092,.066,.011),'#1b1517',lambda q:V((q.x,q.y,q.z-.6*q.x*q.x)),rot=Matrix.Rotation(math.radians(20),3,'X'),ink=.007,u=12,v=6); bola(q0+V((0,-.142,.066)),(.022,.01,.027),'#c9ad5a',ink=.005,u=10,v=7)
pieza('gorra_helmet',CABZ); copa(lambda a:-.28+.62*(1-ss(.55,.85,a)),.034,'@cap'); 
R=[[p.pt(a,z,.045) for a in[-.85+1.7*i/8 for i in range(9)]] for z in(-.22,-.05,.15,.34)]; obj([t for r in R for t in r],[(j*9+i,j*9+i+1,(j+1)*9+i+1,(j+1)*9+i) for j in range(3) for i in range(8)],'#7f9aa6',ink=.007,sheet=.006); aro(.36,.038,.05,'@cap*.7'); linea([p.pt(-.5,.2,.054),p.pt(-.25,-.1,.054)],.005,'#dfeaec')
pieza('gorra_army',CABZ); copa(lambda a:.3,.034,'@cap',ink=.011); R=[]
for zz,o in((.36,.026),(.28,.036),(.24,.056),(.26,.058),(.33,.036)): R.append([p.pt(2*math.pi*i/24,zz,o) for i in range(24)])
v,f=rings(R,cap0=False,cap1=False); obj(v,f,'@cap*.85',ink=.008)
pieza('gorra_top',CABZ); q0=p.c+V((0,.012,.055)); tubo([q0,q0+V((0,0,.004)),q0+V((0,0,.012))],[(.12,.13),(.185,.19),(.12,.13)],'@cap',n=20,steps=2,ink=.009); tubo([q0+V((0,0,.004)),q0+V((0,0,.1)),q0+V((0,0,.215)),q0+V((0,0,.225))],[(.112,.12),(.106,.114),(.122,.13),(.1,.108)],'@cap',n=20,steps=2,ink=.011,wr=.02); tubo([q0+V((0,0,.012)),q0+V((0,0,.05))],[(.115,.123),(.113,.121)],'#8a2a34',n=20,steps=1,ink=.005)
pieza('gorra_vincha',CABZ); aro(.5,.03,.07,'@cap'); [mechon([p.pt(math.pi+s*.1,.5,.02),p.pt(math.pi+s*.2,.2,.04),p.pt(math.pi+s*.25,-.2,.05)],.018,'@cap',ink=.006) for s in(-1,1)]
pieza('gorra_corona',CABZ); aro(.52,.026,.06,'#d8a83a'); [mechon([p.pt(i*.785,.56,.024),p.pt(i*.785,.56,.024)+V((0,0,.035)),p.pt(i*.785,.56,.028)+V((0,0,.085))],.03,'#d8a83a',th=.25,ink=.006) for i in range(8)]; [bola(p.pt(i*.785,.52,.034),(.011,.011,.011),'@cap',ink=.003,u=8,v=5) for i in range(8)]
# ---- skate: en metros del juego ----
JUE=lambda p:(p.x,p.z,-p.y)
pieza('skate',JUE)
def tabla(w0,z0,z1,c,ink,L=.64):
    n=16; T=[];B=[]
    for i in range(n+1):
        u=-1+2*i/n; y=u*L; w=w0*max(.03,(1-abs(u)**7))**.5; k=max(0,abs(y)-.41); h=k*k*1.6+k*.18
        for j in range(5):
            v=-1+j/2; cc=.012*v*v*(1-abs(u)**4); T.append(V((v*w,y,z1+h+cc))); B.append(V((v*w*.97,y,z0+h+cc)))
    m=5; N=len(T); F=[]
    for i in range(n):
        for j in range(4): a=i*m+j; F+=[(a,a+1,a+m+1,a+m),(N+a,N+a+m,N+a+m+1,N+a+1)]
        F+=[(i*m,i*m+m,N+i*m+m,N+i*m),(i*m+4,N+i*m+4,N+i*m+m+4,i*m+m+4)]
    for i in(0,n): F.append(tuple([i*m+j for j in range(5)]+[N+i*m+j for j in range(4,-1,-1)]))
    obj(T+B,F,c,ink=ink)
tabla(.172,.165,.19,'#c08a52',.009); tabla(.166,.188,.196,'#2c272a',0,.63); tabla(.15,.16,.168,'@deck',0,.6)
for s in(-1,1):
    caja((0,s*.33,.135),(.09,.15,.05),'#a7abb5',bev=.01,ink=.006); tubo([(-.15,s*.33,.09),(.15,s*.33,.09)],[.02,.02],'#c9ccd6',n=7,steps=1,ink=.005)
    for a in(-.03,.03):
        for b in(-.045,.045): bola((a,s*.33+b,.199),(.009,.009,.004),'#d9d4c4',ink=0,u=6,v=4)
    caja((0,s*.12,.1595),(.2,.03,.004),'@deck2',bev=0,ink=0)
pieza('rueda',JUE); tubo([(-.038,0,0),(-.03,0,0),(.03,0,0),(.038,0,0)],[.045,.062,.062,.045],'@wh',n=12,steps=1,ink=.006); [caja((0,.03*math.cos(a),.03*math.sin(a)),(.08,.016,.016),'#c8562c',bev=0,ink=0) for a in(0,2.1,4.2)]
# ---- salida ----
OUT.pop('_',None); J={}; B=bytearray(); tv=ti=0
for n,L in OUT.items():
    J[n]=[]
    for q in L:
        P=np.clip(np.round(np.array(q['P'])*12000),-32767,32767).astype('<i2'); N=np.clip(np.round(np.array(q['N'])*127),-127,127).astype('i1'); I=np.array(q['I']).astype('<u2'); nv,ni=len(P),len(I)
        while len(B)%2: B.append(0)
        J[n].append([q['c'],round(q['t'],2),q['r'],len(B),nv,ni]); B+=P.tobytes()+I.tobytes()+N.tobytes(); tv+=nv; ti+=ni//3
s='// Piezas de los personajes, modeladas en Blender (piezas.py). No editar a mano: se vuelve a exportar.\n// Cada pieza: [color o ranura, sin contorno, rígida, dónde empieza, vértices, índices]. Posición int16/12000, índices uint16, normal int8.\nconst MODI='+json.dumps(J,separators=(',',':'))+';\nconst MODB="'+base64.b64encode(bytes(B)).decode()+'";\n'
open(sys.argv[-1],'w').write(s); print('piezas',len(J),'vert',tv,'tri',ti,'KB',len(s)//1024)
