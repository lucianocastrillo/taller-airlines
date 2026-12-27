import sys; sys.path.insert(0,'/tmp/ble')
from lib import *
def ss(a,b,x): x=max(0,min(1,(x-a)/(b-a))); return x*x*(3-2*x)
def mix(a,b,t): return a+(b-a)*t
def osc(c,k): c=c.lstrip('#'); return '#'+''.join('%02x'%max(0,min(255,int(int(c[i:i+2],16)*k))) for i in(0,2,4))
class Per:
    def __init__(s,n,x,rot,skin): 
        s.e=bpy.data.objects.new(n,None); bpy.context.scene.collection.objects.link(s.e); s.x=x; s.r=rot; s.sk=skin; PAR[0]=s.e
    def fin(s,y=0): s.e.location=(s.x,y,0); s.e.rotation_euler=(0,0,math.radians(s.r)); PAR[0]=None
    # cabeza: mandíbula, mentón, frente y nuca
    def cabeza(s,c,sz,mand=.62,ment=.35,fren=0,nuca=.12,pom=.08,tilt=0,yaw=0):
        s.c=V(c); s.sz=V(sz); s.M=Matrix.Rotation(math.radians(yaw),3,'Z')@Matrix.Rotation(math.radians(tilt),3,'X')
        def f(p):
            x,y,z=p; k=ss(.25,-.95,z); x*=mix(1,mand,k); x*=1+pom*math.exp(-((z+.12)/.22)**2)*(1 if y<.3 else .4)
            if z<0: z*=1+ment*(.5+.5*ss(.4,-.6,y)); y=y*(1-.36*k) if y>0 else y*(1-.06*k)
            if y>0 and z>-.2: y*=1+nuca
            if y<0 and z>.15: y*=1-fren*ss(.15,1,z)
            return V((x,y,z))
        s.f=f; bola(c,sz,s.sk,f,rot=s.M)
    # punto de la cara: a angulo (0 frente, + derecha del que mira), z -1..1
    def pt(s,a,z,o=0):
        th=math.acos(max(-1,min(1,z))); p=V((math.sin(th)*math.sin(a),-math.sin(th)*math.cos(a),math.cos(th))); q=s.f(p); q=V((q.x*s.sz.x,q.y*s.sz.y,q.z*s.sz.z)); q+=p*o; return s.c+s.M@q
    def ojos(s,a=.42,z=.06,r=.036,lid=.45,pup=.3,ojera=1,mir=(0,0),sl=0,blanco='#e9e2cf',iris=INK):
        for k in(-1,1):
            p=s.pt(k*a,z,-.006); n=(s.pt(k*a,z,.1)-p).normalized(); q=n.to_track_quat('-Y','Z').to_matrix()
            if ojera: bola(p-n*.007+V((0,0,-r*.35)),(r*1.42,r*.5,r*1.3),osc(s.sk,.62),rot=q,ink=0,u=14,v=10)
            bola(p,(r,r*.62,r*.86),blanco,rot=q,ink=.0035,fl=True,u=16,v=12)
            bola(p+n*r*.5+q@V((mir[0]*r,0,mir[1]*r-r*.08)),(r*pup,r*.2,r*pup*1.05),iris,rot=q,ink=0,fl=True,u=12,v=8)
            # parpado pesado
            def lf(p,l=lid): return V((p.x,p.y,max(p.z,1-2*l+.12*p.x*p.x)))
            R=q@Matrix.Rotation(math.radians(sl*k),3,'Y'); bola(p,(r*1.13,r*.78,r*.98),osc(s.sk,.86),lf,rot=R,ink=.004,u=16,v=14)
    def cejas(s,c,a=(.18,.7),z=(.24,.34),w=.013,o=.008):
        for k in(-1,1): mechon([s.pt(k*a[0],z[0],o),s.pt(k*mix(*a,.45),mix(*z,.7),o),s.pt(k*a[1],z[1]-.03,o)],w,c,th=.8,ink=.003)
    def nariz(s,l=.07,w=.022,z=-.02,cai=.0,punta=1.25,c=None):
        a=s.pt(0,z+.2,-.006); b=s.pt(0,z,l*.72); d=s.pt(0,z-.15-cai,l); e=s.pt(0,z-.22-cai,-.004)
        c=c or s.sk; tubo([a,b,d,e],[(w*.55,w*.6),(w*.8,w*.8),(w*punta,w*punta*.9),(w*.9,w*.5)],c,n=10,sub=1,ink=.006)
        for k in(-1,1): bola((d+e)/2+s.M@V((k*w*1.05,.004,.004)),(w*.62,w*.75,w*.55),c,ink=.004,u=10,v=8)
    def orejas(s,z=.0,r=.045,abre=.35,c=None):
        for k in(-1,1):
            p=s.pt(k*1.62,z,-.004); R=s.M@Matrix.Rotation(k*(-1.571+abre),3,'Z'); bola(p,(r*.28 if 0 else r*.75,r*.3,r*1.15),c or s.sk,rot=R@Matrix.Rotation(0,3,'Z'),ink=.006,u=14,v=10)
            q=R@V((0,-r*.3,0)); linea([p+q+R@V((r*.3,0,r*.7)),p+q*1.1+R@V((-r*.35,0,r*.45)),p+q*1.1+R@V((-r*.2,0,-r*.3)),p+q+R@V((r*.15,0,-r*.5))],.0035)
    def boca(s,z=-.52,w=.3,cur=.02,lad=0,r=.0052,labio=None,o=.004):
        pts=[s.pt(-w,z+cur-lad*.5,o),s.pt(-w*.4,z+cur*.15-lad*.2,o),s.pt(w*.2,z,o),s.pt(w,z+cur+lad,o)]
        linea(pts,r); linea([s.pt(-w*.35,z-.16,o),s.pt(0,z-.18,o),s.pt(w*.35,z-.16,o)],r*.6)
        if labio: tubo([s.pt(-w*.75,z-.02,.0),s.pt(0,z-.05,.008),s.pt(w*.75,z-.02,.0)],[.003,.011,.003],labio,n=8,ink=.003,sub=0)
    def arruga(s,*L,r=.003):
        for q in L: linea([s.pt(a,z,.003) for a,z in q],r)
    def cuello(s,a,b,r=.042,c=None): tubo([a,(V(a)+V(b))/2+V((0,.008,0)),b],[(r*1.25,r*1.2),(r,r),(r*1.05,r*1.1)],c or s.sk,n=12,ink=.009)
    # mano huesuda. d: direccion de los dedos, up: dorso
    def mano(s,p,d,up,k=1,curl=.5,c=None,side=1,pose=None):
        c=c or s.sk; d=V(d).normalized(); up=V(up); up=(up-d*up.dot(d)).normalized(); x=d.cross(up).normalized()*side; p=V(p)
        tubo([p-d*.03*k,p+d*.02*k,p+d*.075*k],[(.021*k,.017*k),(.034*k,.018*k),(.037*k,.016*k)],c,n=10,sq=.8,up=up,ink=.007)
        for i in range(4):
            u=(i-1.5)*.0185*k; l=[.082,.092,.086,.066][i]*k; cc=curl if not pose else pose[i]; b=p+d*.072*k+x*u; q1=b+(d*math.cos(cc*.5)-up*math.sin(cc*.5))*l*.45; q2=q1+(d*math.cos(cc*1.5)-up*math.sin(cc*1.5))*l*.35; q3=q2+(d*math.cos(cc*2.5)-up*math.sin(cc*2.5))*l*.28
            tubo([b,q1,q2,q3],[.0105*k,.0112*k,.0095*k,.006*k],c,n=8,steps=2,sub=0,ink=.0055)
        b=p+x*.027*k+d*.01*k; tubo([b,b+(x*.7+d*.55-up*.15)*.045*k,b+(x*.62+d*1.0-up*.35)*.078*k],[.0135*k,.0125*k,.007*k],c,n=8,steps=2,sub=0,ink=.0055)
    # calzado con suela gruesa
    def zapato(s,ank,ang,c,suela='#d8cfbb',L=.27,w=.052,alto=.1,punta=1.0,cana=0,h=.0):
        a=V(ank); R=Matrix.Rotation(math.radians(ang),3,'Z'); T=lambda x,y,z:R@V((x,y,0))+V((a.x,a.y,z)); 
        def ring(y,ww,z0,z1,n=14,sq=.62):
            o=[]
            for i in range(n):
                t=2*math.pi*i/n; X=math.copysign(abs(math.sin(t))**sq,math.sin(t)); Z=math.copysign(abs(math.cos(t))**.8,math.cos(t)); o.append(T(X*ww*(1-.25*max(0,Z)**2),y,(z0+z1)/2+Z*(z1-z0)/2))
            return o
        b=.07; P=[(b,.62,.13),(b-.02,.86,.15),(b-.07,.9,.145),(-.03,.92,.115),(-.09,1.0,.085),(b-L+.055,1.08*punta,.07),(b-L+.02,.86*punta,.056),(b-L,.4*punta,.04)]
        v,f=rings([ring(y,w*q,.022,.022+zz*alto/.1+h) for y,q,zz in P]); obj(v,f,c,ink=.01)
        v,f=rings([ring(y*1.02,w*q*1.09+.003,0,.034,sq=.7) for y,q,zz in P]); obj(v,f,suela,ink=.008)
        if cana: tubo([T(0,.015,.12*alto/.1),T(0,.02,.12+cana*.5),T(0,.012,.12+cana)],[(w*.95,w*1.15),(w*1.0,w*1.05),(w*1.22,w*1.3)],c,n=14,wr=.03,seed=ang,ink=.01)
        return T
    def cordon(s,T,z=.115,c='#efe6d2'):
        for i in range(3): linea([T(-.026,-.045-i*.03,z-.016*i-.006),T(0,-.05-i*.03,z+.006-.017*i),T(.026,-.045-i*.03,z-.016*i-.006)],.0052,c)
