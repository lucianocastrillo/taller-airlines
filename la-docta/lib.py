# Herramientas para modelar personajes por código en Blender: tubos con perfil, cabezas deformadas, mechones, contorno de tinta y sombreado de dos tonos.
import bpy, math, random
from mathutils import Vector as V, Matrix, noise
def col(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
MATS={}
INK='#1d1517'
def mat(c,hatch=.0,sh=None):
    k=(c,hatch,sh)
    if k in MATS: return MATS[k]
    m=bpy.data.materials.new(c); m.use_nodes=True; t=m.node_tree; N=t.nodes; N.clear(); L=t.links
    out=N.new('ShaderNodeOutputMaterial'); em=N.new('ShaderNodeEmission'); geo=N.new('ShaderNodeNewGeometry')
    # luz: producto con una direccion fija mas oclusion; se corta en tonos como una acuarela con tinta
    dot=N.new('ShaderNodeVectorMath'); dot.operation='DOT_PRODUCT'; dot.inputs[1].default_value=V((-.52,-.62,.6)).normalized()
    L.new(geo.outputs['Normal'],dot.inputs[0])
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.samples=6; ao.only_local=True; ao.inputs['Distance'].default_value=.1
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=5; nz.inputs['Detail'].default_value=5
    tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],nz.inputs['Vector'])
    a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.5; a.inputs[2].default_value=.5; L.new(dot.outputs['Value'],a.inputs[0])
    b=N.new('ShaderNodeMath'); b.operation='MULTIPLY'; L.new(a.outputs[0],b.inputs[0]); L.new(ao.outputs['AO'],b.inputs[1])
    d=N.new('ShaderNodeMath'); d.operation='MULTIPLY_ADD'; d.inputs[1].default_value=.16; L.new(nz.outputs[0],d.inputs[0]); L.new(b.outputs[0],d.inputs[2])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='EASE'; base=col(c); s=col(sh) if sh else (base[0]*.42,base[1]*.38,base[2]*.46,1)
    mid=tuple(base[i]*.74+s[i]*.1 for i in range(3))+(1,)
    e=r.color_ramp.elements; e[0].position=.30; e[0].color=s; e[1].position=.36; e[1].color=mid
    for p,cc in ((.565,mid),(.61,base),(.86,base),(.93,tuple(min(1,x*1.18+.015) for x in base[:3])+(1,))):
        q=e.new(p); q.color=cc
    L.new(d.outputs[0],r.inputs[0]); L.new(r.outputs[0],em.inputs['Color']); L.new(em.outputs[0],out.inputs[0]); MATS[k]=m; return m
def inkmat():
    if 'ink' in MATS: return MATS['ink']
    m=bpy.data.materials.new('ink'); m.use_nodes=True; t=m.node_tree; N=t.nodes; N.clear(); L=t.links
    out=N.new('ShaderNodeOutputMaterial'); mx=N.new('ShaderNodeMixShader'); em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=col(INK); tr=N.new('ShaderNodeBsdfTransparent'); g=N.new('ShaderNodeNewGeometry')
    L.new(g.outputs['Backfacing'],mx.inputs[0]); L.new(em.outputs[0],mx.inputs[1]); L.new(tr.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],out.inputs[0]); MATS['ink']=m; return m
def flat(c):
    k='f'+c
    if k in MATS: return MATS[k]
    m=bpy.data.materials.new(k); m.use_nodes=True; N=m.node_tree.nodes; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=col(c); m.node_tree.links.new(e.outputs[0],o.inputs[0]); MATS[k]=m; return m
PAR=[None]
LN=[6,4]
import bmesh
def tinta(o,ink):
    me=o.data.copy(); me.flip_normals(); q=bpy.data.objects.new(o.name+'_t',me); bpy.context.scene.collection.objects.link(q); q.parent=o.parent
    me.materials.clear(); me.materials.append(inkmat())
    for m in o.modifiers:
        n=q.modifiers.new(m.name,m.type)
        if m.type=='SUBSURF': n.levels=n.render_levels=m.levels
        if m.type=='BEVEL': n.width=m.width; n.segments=m.segments
        if m.type=='SOLIDIFY': n.thickness=m.thickness; n.offset=-m.offset
    if 'nub' not in bpy.data.textures: t=bpy.data.textures.new('nub','CLOUDS'); t.noise_scale=.09; t.noise_depth=1
    d=q.modifiers.new('d','DISPLACE'); d.texture=bpy.data.textures['nub']; d.texture_coords='GLOBAL'; d.mid_level=0; d.strength=-ink*1.75
def obj(verts,faces,c,name='o',sub=1,ink=.011,smooth=True,fl=False,sheet=0,m0=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts],[],faces); me.update(); me.validate()
    bm=bmesh.new(); bm.from_mesh(me)
    if sheet:
        c0=sum((v.co for v in bm.verts),V())/len(bm.verts); bm.normal_update()
        if sum((f.calc_center_median()-c0).dot(f.normal)*f.calc_area() for f in bm.faces)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    else: bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); me.materials.append(m0 or (flat(c) if fl else mat(c)))
    for p in me.polygons: p.use_smooth=smooth
    o.parent=PAR[0]
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    if sheet: s=o.modifiers.new('h','SOLIDIFY'); s.thickness=sheet; s.offset=1
    if ink: tinta(o,ink)
    return o
def rings(R,cap0=True,cap1=True,rev=False):
    n=len(R[0]); v=[p for r in R for p in r]; f=[]
    for j in range(len(R)-1):
        for i in range(n):
            a=j*n+i; b=j*n+(i+1)%n; q=(a,b,b+n,a+n); f.append(q[::-1] if rev else q)
    if cap0: f.append(tuple(range(n)) if rev else tuple(range(n))[::-1])
    if cap1: q=tuple(range((len(R)-1)*n,len(R)*n)); f.append(q[::-1] if rev else q)
    return v,f
# Prenda alrededor de una linea: puntos, radios (ancho,fondo) y arrugas. tw: hacia donde mira el frente
def tubo(pts,rad,c,n=14,sq=1.0,wr=0,seed=0,up=V((0,-1,0)),steps=3,fold=None,pl=None,**k):
    P=[V(p) for p in pts]; R0=[(r,r) if not hasattr(r,'__len__') else r for r in rad]
    def cr(a,b,c0,d,t): return .5*((2*b)+(c0-a)*t+(2*a-5*b+4*c0-d)*t*t+(3*b-a-3*c0+d)*t**3)
    Q=[];RR=[];T=[]
    for i in range(len(P)-1):
        a,b,c0,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]; ra,rb,rc,rd=R0[max(0,i-1)],R0[i],R0[i+1],R0[min(len(P)-1,i+2)]
        for s in range(steps):
            t=s/steps; Q.append(V([cr(a[q],b[q],c0[q],d[q],t) for q in range(3)])); RR.append(tuple(max(.002,cr(ra[q],rb[q],rc[q],rd[q],t)) for q in range(2))); T.append((i+t)/(len(P)-1))
    Q.append(P[-1]);RR.append(R0[-1]);T.append(1); out=[]
    for j,(q,r) in enumerate(zip(Q,RR)):
        d=(Q[min(j+1,len(Q)-1)]-Q[max(j-1,0)]).normalized(); fr=(up-d*up.dot(d)); fr=fr.normalized() if fr.length>1e-4 else V((1,0,0)); sd=d.cross(fr).normalized(); ring=[]
        for i in range(n):
            a=2*math.pi*i/n; ca,sa=math.cos(a),math.sin(a); x=math.copysign(abs(sa)**sq,sa); y=math.copysign(abs(ca)**sq,ca)
            w=1
            if wr: w+=wr*noise.noise(V((x*1.7+seed,y*1.7,T[j]*9+seed)))*1.6+wr*.8*math.sin(T[j]*34+a*2+seed)
            if fold: w+=fold(a,T[j])
            ring.append(q+sd*x*r[0]*w+fr*y*r[1]*w)
        out.append(ring)
    # arrugas dibujadas: (t, ángulo inicial, ángulo final, caída)
    for t,a0,a1,ca in (pl or []):
        L=[]
        for q in range(5):
            u=q/4; tt=max(0,min(len(out)-1.001,(t+ca*u)*(len(out)-1))); j=int(tt); ff=tt-j; aa=(a0+(a1-a0)*u)/(2*math.pi)*n%n; i=int(aa); fa=aa-i; P2=lambda r:r[i%n]*(1-fa)+r[(i+1)%n]*fa; L.append((P2(out[j])*(1-ff)+P2(out[j+1])*ff)+(P2(out[j])-Q[j]).normalized()*.0015)
        linea(L,.0042)
    v,f=rings(out,rev=True); return obj(v,f,c,**k)
# Bola deformable: f(p) devuelve el punto corrido
def bola(ctr,s,c,f=None,u=20,v=14,rot=None,**k):
    vs=[];fs=[];ctr=V(ctr);s=V(s if hasattr(s,'__len__') else (s,s,s))
    for j in range(v+1):
        th=math.pi*j/v
        for i in range(u):
            ph=2*math.pi*i/u; p=V((math.sin(th)*math.sin(ph),-math.sin(th)*math.cos(ph),math.cos(th)))
            if f: p=f(p)
            p=V((p.x*s.x,p.y*s.y,p.z*s.z))
            if rot: p=rot@p
            vs.append(ctr+p)
    for j in range(v):
        for i in range(u):
            a=j*u+i;b=j*u+(i+1)%u
            fs.append((a,a+u,b+u,b))
    o=obj(vs,fs,c,**k); return o
# Mechon: cinta gruesa que se afina en punta
def mechon(pts,w,c,th=.35,n=6,ink=.009,st=3,**k):
    m=len(pts); rad=[(w*(1-(i/(m-1))**1.6)+.002,(w*(1-(i/(m-1))**1.6)+.002)*th) for i in range(m)]
    return tubo(pts,rad,c,n=n,steps=LN[2] if len(LN)>2 else st,sub=0,ink=ink,**k)
def linea(pts,r,c=INK,**k): return tubo(pts,[r*.35]+[r]*(len(pts)-2)+[r*.3],c,n=LN[0],steps=LN[1],sub=0,ink=0,fl=True,**k)
def caja(ctr,s,c,rot=(0,0,0),bev=.02,ink=.009,sub=0,fl=False):
    h=V(s)/2; v=[V((x*h.x,y*h.y,z*h.z)) for x in(-1,1) for y in(-1,1) for z in(-1,1)]; M=Matrix.Rotation(rot[2],3,'Z')@Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X'); v=[M@p+V(ctr) for p in v]
    o=obj(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],c,sub=0,ink=0,smooth=False,fl=fl)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    if ink: tinta(o,ink)
    return o
