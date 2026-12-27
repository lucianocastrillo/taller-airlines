# Pelo, barbas y prendas nuevas. Se carga dentro de piezas.py (usa sus funciones).
p=Q(); CUR[0]='_'; p.cabeza(C,SZ,fren=.1,nuca=.1,mand=.8,ment=.2,pom=.125)
W2=lambda a:(a+math.pi)%(2*math.pi)-math.pi
def corte(a,pat=-.24,nuca=-.66): return .62-.3*ss(.72,1.02,a)-(.32-pat)*ss(1.1,1.3,a)+(.16-pat)*ss(1.36,1.52,a)-(.16-nuca)*ss(1.8,2.35,a)
def casco(borde,off,c='@hairc',nx=34,nz=7,ink=.009,sur=11,top=.995,hon=.22,gira=1.2):
    R=[]
    for j in range(nz+1):
        t=j/nz; r=[]
        for i in range(nx):
            a=W2(2*math.pi*i/nx); z=mix(top,borde(abs(a)),t**.85); g=1-hon*(.5+.5*math.cos(a*sur+t*gira*2))*ss(0,.25,t); o=(-.01 if j==nz else off*g*(1-.35*t)*(.55 if j==nz-1 else 1)); r.append(p.pt(a,z,o))
        R.append(r)
    v,f=rings(R[::-1],cap0=False,cap1=True); obj(v,f,c,ink=ink)
# mechón apoyado en la cabeza: de (a0,z0) a (a1,z1)
def lock(a0,z0,a1,z1,w=.02,o=.018,alto=.012,c='@hairc',n=4,th=.45):
    P=[]
    for i in range(n): u=i/(n-1); P.append(p.pt(mix(a0,a1,u),mix(z0,z1,u),mix(.004,o,min(1,u*2.4))+alto*math.sin(u*math.pi)-(.004 if i==n-1 else 0)))
    m=(P[0]+P[-1])/2-p.c; tubo(P,[(w*.55,w*.3)]+[(w,w*th)]*(n-2)+[(.002,.002)],c,n=6,steps=2,ink=.006,up=m.normalized())
# mechón que nace arriba, pega en la cabeza y cae
def caida(a,L,w=.03,z0=.8,abre=.02,ond=0,c='@hairc',th=.36,punta=.003,o=.02,seg=3,ink=.007,atr=.0):
    d=V((math.sin(a),-math.cos(a),0)); P=[p.pt(a,z0,.0)]; 
    if z0>.5: P+=[p.pt(a,.5,o)]
    P+=[p.pt(a,.05,o+.004)]; q=p.pt(a,-.06,o+.006); k=len(P)
    for i in range(seg+1):
        u=i/seg; P.append(q+V((0,0,-L*u))+d*(abre*u+ond*math.sin(i*2.2+a*3))+V((ond*1.2*math.cos(i*2.1+a*2),atr*u,0)))
    m=len(P); R=[]
    for i in range(m): u=i/(m-1); R.append((w*(.5+.6*ss(0,.35,u))*(1-ss(.72,1,u))+punta,(w*(.5+.6*ss(0,.35,u))*(1-ss(.72,1,u))+punta)*th))
    tubo(P,R,c,n=6,steps=2,ink=ink,up=d)
def lineas(L,r=.0026,o=.022):
    for q in L: linea([p.pt(a,z,o) for a,z in q],r)
def banda(o=.011):
    R=[]
    for j in range(5):
        t=j/4; R.append([p.pt(W2(2*math.pi*i/30),mix(.52,corte(abs(W2(2*math.pi*i/30))),t),[-.004,o,o,o*.7,-.01][j]) for i in range(30)])
    v,f=rings(R[::-1],cap0=False,cap1=False); obj(v,f,'@hairc',ink=.006)
def atras(n,a0=1.42): return [a0+(2*math.pi-2*a0)*i/(n-1) for i in range(n)]
random.seed(5); pieza('pelo_g',CABZ); banda()
pieza('pelo_short',CABZ); casco(corte,.02)
for i in range(8): a=-.86+i*.235; lock(a-.12,.9,a+.2,.5+.07*(i%2),.024,.022)
pieza('pelo_rapado',CABZ); casco(corte,.0085,'@hairc*.8',ink=.004,hon=0)
pieza('pelo_degrade',CABZ); casco(lambda a:corte(a,-.1,-.5),.0075,'@hairc*.6',ink=0,hon=0); casco(lambda a:.62-.12*ss(.7,1.1,a)-.06*ss(1.9,2.7,a),.03,sur=9)
for i in range(16): a=-1.0+i*.42; lock(a,.99 if i%3 else .93,a+.35,.62+.06*(i%2)-(.02 if abs(W2(a))<.8 else .08),.026,.034,.018)
pieza('pelo_jopo',CABZ); casco(lambda a:corte(a,-.2,-.6),.012,'@hairc*.8',ink=.005,hon=0); casco(lambda a:.6-.1*ss(.7,1.2,a)-.1*ss(1.9,2.7,a),.024,sur=9)
for i in range(7):
    a=-.72+i*.24; b0=p.pt(a,.64,.0); tubo([b0,b0+V((math.sin(a)*.012,-.024,.034)),b0+V((math.sin(a)*.006,-.012,.078)),b0+V((-math.sin(a)*.01,.034,.082)),p.pt(a+math.pi*.0,.97,.04)+V((0,.05,0))],[(.02,.012),(.03,.02),(.032,.022),(.028,.018),(.003,.003)],'@hairc',n=7,steps=2,ink=.007,up=V((0,-1,.3)).normalized())
pieza('pelo_taza',CABZ); casco(lambda a:.27+.02*math.cos(a*9)-.1*ss(1.2,2.6,a),.03,sur=15,hon=.16); casco(lambda a:corte(a,-.12,-.5),.008,'@hairc*.62',ink=0,hon=0); lineas([[(a,.8),(a+.03,.55),(a+.04,.34)] for a in(-.9,-.55,-.2,.15,.5,.85)],.003,.032)
def largo(hat,L=.27,n=15,w=.036,fleq=None,ond=0,abre=.018,a0=1.3,atr=.012):
    z0=.42 if hat else .82; (banda() if hat else casco(corte,.02))
    for i,a in enumerate(atras(n,a0)):
        k=abs(W2(a)); caida(a,L*(1-.1*(i%2))*(.9+.14*ss(1.3,2.4,k)),w,z0-(0 if hat else .06*(i%2)),abre,ond,o=.012 if hat else .02+.004*(i%2),atr=atr if k>1.7 else 0,seg=5 if ond else 3)
    if not hat and fleq: fleq()
def raya():
    for s in(-1,1):
        for i in range(4): lock(s*.04,.95-.03*i,s*(1.12-.1*i),.12+.2*i,.03,.024,.008,n=5)
def flequillo():
    for i in range(8): a=-.84+i*.24; lock(a-.02,.93,a+.03,.33+.04*(i%2),.03,.026,.008)
for n,g in(('',0),('_g',1)):
    pieza('pelo_long'+n,CABZ); largo(g,fleq=raya)
    pieza('pelo_rolinga'+n,CABZ); largo(g,.2,14,.036,flequillo)
    pieza('pelo_ondas'+n,CABZ); largo(g,.3,14,.04,raya,ond=.0135,abre=.03)
    pieza('pelo_carre'+n,CABZ); largo(g,.095,17,.036,flequillo,abre=-.004,a0=1.16,atr=-.006)
    pieza('pelo_cubana'+n,CABZ); (banda() if g else casco(lambda a:corte(a,-.12,-.6),.017))
    if not g:
        for i in range(9): a=-.95+i*.24; lock(a-.1,.93,a+.16,.5+.09*(i%2),.024,.024)
    for i,a in enumerate(atras(9,2.12)): caida(a,.17-.02*(i%2),.034,.42 if g else .7,.016,.006,o=.014,atr=.014)
    pieza('pelo_rasta'+n,CABZ); (banda() if g else casco(corte,.018,sur=8,hon=.35))
    for i in range(19):
        a=1.18+i*.218; d=V((math.sin(a),-math.cos(a),0)); z0=(.4 if g else .72-.24*(i%3)); L=.2+.08*random.random(); q=p.pt(a,-.05,.024+.007*(i%2)); tubo([p.pt(a,z0,.002),p.pt(a,mix(z0,-.05,.5),.018+.006*(i%2)),q,q+d*.012+V((.004*(-1)**i,0,-L*.5)),q+d*.014+V((-.004*(-1)**i,.004,-L))],[.01,.0145,.0155,.0145,.007],'@hairc' if i%5 else '@hairc*.8',n=6,steps=2,ink=.006); 
        if i%4==1: tubo([q+d*.011+V((0,0,-L*.42)),q+d*.012+V((0,0,-L*.5))],[.0175,.0175],'@cinta',n=6,steps=1,ink=.004)
    pieza('pelo_trenzas'+n,CABZ); (banda() if g else (casco(corte,.017),raya()))
    for s in(-1,1):
        b0=p.pt(s*1.72,.02,.016); tubo([p.pt(s*1.5,.36 if g else .5,.002),p.pt(s*1.68,.2,.02),b0+V((s*.006,0,-.012))],[(.02,.014),(.026,.02),(.024,.022)],'@hairc',n=7,steps=2,ink=.006)
        for i in range(7):
            q=b0+V((s*(.008+.003*i),-.004*i,-.022-.036*i)); k=1-.06*i; bola(q,(.025*k,.021*k,.0265*k),'@hairc',lambda v:V((v.x+.35*v.z*(-1)**i,v.y,v.z)),ink=.006,u=8,v=6)
        q=b0+V((s*.03,-.026,-.262)); tubo([q+V((0,0,.014)),q],[.016,.016],'@cinta',n=7,steps=1,ink=.005); tubo([q,q+V((0,0,-.02)),q+V((0,0,-.05))],[.012,.019,.003],'@hairc',n=6,steps=1,ink=.005)
    pieza('pelo_colita'+n,CABZ); (banda() if g else casco(corte,.015,sur=7,hon=.3,gira=.3)); b0=p.pt(math.pi,.34 if g else .52,.006); tubo([p.pt(math.pi,.4 if g else .58,-.01),b0+V((0,.018,.004)),b0+V((0,.03,.004))],[.026,.024,.024],'@cinta',n=9,steps=1,ink=.006)
    for dx in(-.026,-.012,.004,.018,.03): b=b0+V((0,.022,0)); tubo([b,b+V((dx*.7,.045,.016)),b+V((dx*1.5,.075,-.05)),b+V((dx*1.7,.066,-.14)),b+V((dx*1.2,.05,-.225-abs(dx)))],[(.012,.012),(.025,.018),(.029,.019),(.023,.014),(.003,.003)],'@hairc',n=6,steps=2,ink=.007,up=V((0,1,.2)).normalized())
def rul(n,o,r,sem,zmin,cara=.6,zc=.64,g=0):
    random.seed(sem); k=0
    while k<n:
        i=k; u=mix(.99,zmin,(i+.5)/n); a=W2(i*2.39996)
        k+=1
        if abs(a)<1.12 and u<zc: continue
        if g and u>.32: continue
        bola(p.pt(a,u,o),(random.uniform(r*.82,r*1.18),)*3,'@hairc' if i%4 else '@hairc*.86',lambda q:q*(1+.1*noise.noise(q*4+V((i,0,0)))),ink=.007,u=8,v=6)
pieza('pelo_rulos',CABZ); casco(corte,.018); rul(74,.022,.029,3,-.45)
pieza('pelo_rulos_g',CABZ); banda(); rul(60,.02,.027,3,-.5,g=1)
pieza('pelo_afro',CABZ); casco(corte,.02); c0=p.c+V((0,.028,.05)); bola(c0,(.172,.158,.15),'@hairc',lambda q:V((q.x,q.y if q.y>0 else q.y*(.5+.5*ss(-.05,.45,q.z)),max(q.z,-.62)))*(1+.1*noise.noise(q*3)),ink=.012,u=20,v=13)
for i in range(44):
    u=mix(.98,-.5,(i+.5)/44); a=i*2.39996; s=math.sqrt(1-u*u); d=V((s*math.sin(a),-s*math.cos(a),u))
    if d.y<-.25 and d.z<.42: continue
    bola(c0+V((d.x*.166,d.y*.152,d.z*.145)),(.03+.014*((i*7)%5)/5,)*3,'@hairc' if i%4 else '@hairc*.88',ink=.009,u=8,v=6)
pieza('pelo_afro_g',CABZ); banda(); rul(80,.034,.036,8,-.5,g=1)
def peinado(s=1): casco(corte,.015,sur=7,hon=.3,gira=.3)
pieza('pelo_bun',CABZ); peinado(); q=p.c+V((0,.052,.132)); bola(q+V((0,0,.018)),(.054,.052,.045),'@hairc',lambda v:v*(1+.11*math.sin(v.z*8+math.atan2(v.x,v.y)*2)),ink=.01,u=14,v=9); tubo([p.c+V((0,.044,.098)),p.c+V((0,.05,.124))],[.036,.033],'@cinta',n=10,steps=1,ink=.005)
for s in(-1,1): caida(s*1.16,.07,.011,.5,.004,.004,o=.014,seg=2)
pieza('pelo_dosrod',CABZ); casco(corte,.016); raya()
for s in(-1,1): q=p.c+V((s*.076,.02,.118)); bola(q,(.044,.044,.04),'@hairc',lambda v:v*(1+.11*math.sin(v.z*8+math.atan2(v.x,v.y)*2)),ink=.009,u=12,v=8); tubo([q-V((s*.02,.004,.036)),q-V((s*.012,.002,.02))],[.028,.027],'@cinta',n=9,steps=1,ink=.005)
def rampa(t): return p.pt(0,.66+.34*min(1,t*2.4),.0) if t<.42 else p.pt(math.pi,1-1.35*(t-.42)/.58,.0)
pieza('pelo_mohawk',CABZ); casco(corte,.0085,'@hairc*.7',ink=.004,hon=0)
for i in range(12):
    t=i/11; b0=rampa(t); n_=(b0-p.c).normalized(); d=(n_+V((0,.25,.35))).normalized(); L=.13*(.62+.6*math.sin(min(1,t*1.25)*math.pi*.9)); tubo([b0-n_*.012,b0+n_*.03,b0+n_*L*.55+d*.012,b0+d*L],[(.02,.012),(.031,.014),(.026,.011),(.002,.002)],'@hairc' if i%3 else '@hairc*.86',n=6,steps=2,ink=.008,up=V((1,0,0)))
pieza('pelo_cresta',CABZ); casco(corte,.0085,'#1d6a35',ink=.004,hon=0)
for i in range(10):
    t=i/9; b0=rampa(t); n_=(b0-p.c).normalized(); L=.23*(.6+.5*math.sin(min(1,t*1.2)*math.pi*.9)); tubo([b0-n_*.012,b0+n_*.05,b0+n_*L*.6,b0+(n_+V((0,.2,.2))).normalized()*L],[(.024,.013),(.036,.016),(.026,.012),(.002,.002)],'#3fcf6a' if i%2 else '#1fa84a',n=6,steps=2,ink=.009,up=V((1,0,0)))
# ---- barbas y bigotes nuevos: por forma de cara ----
for hn,h in HE.items():
    p=Q(); CUR[0]='_'; p.cabeza(C,SZ,fren=.1,nuca=.1,**h); zb=-.56 if hn!='redonda' else -.6
    def cara2(a0,a1,z0,z1,c='@hairc',off=.011,nx=14,nz=6,ink=.007):
        R=[]
        for j in range(nz+1):
            v=j/nz; r=[]
            for i in range(nx+1): u=i/nx; aa=mix(a0,a1,u); r.append(p.pt(aa,mix(z0(aa),z1(aa),v),-.007 if (i in(0,nx) or j in(0,nz)) else off*(1+.25*math.cos(i*2.6))))
            R.append(r)
        m=nx+1; obj([t for r in R for t in r],[(j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i) for j in range(nz) for i in range(nx)],c,ink=ink,sheet=.0005)
    lo=lambda a:-.995+.6*ss(.7,1.6,abs(a)); hi=lambda a:-.72+.2*ss(.25,.6,abs(a))+.55*ss(1.0,1.6,abs(a))
    pieza('barba_sombra_'+hn,CABZ); cara2(-1.62,1.62,lo,hi,'@sombra',.0035,ink=0)
    pieza('barba_chivo_'+hn,CABZ); cara2(-.42,.42,lambda a:-.995,lambda a:-.74+.1*ss(.1,.4,abs(a)),nx=8); q=p.pt(0,-.93,.004); [mechon([q+V((dx,0,.01)),q+V((dx*1.1,-.01,-.03)),q+V((dx*.5,-.012,-.075+abs(dx)))],.019,'@hairc',th=.7,ink=.006) for dx in(-.018,0,.018)]
    pieza('barba_candado_'+hn,CABZ); cara2(-.5,.5,lambda a:-.995,lambda a:-.72+.22*ss(.2,.44,abs(a)),nx=10)
    for s in(-1,1): tubo([p.pt(s*.03,zb+.2,.012),p.pt(s*.3,zb+.15,.016),p.pt(s*.43,zb-.02,.012),p.pt(s*.42,zb-.22,.008)],[(.009,.007),(.014,.01),(.012,.008),(.009,.006)],'@hairc',n=6,steps=2,ink=.005)
    pieza('barba_larga_'+hn,CABZ); cara2(-1.65,1.65,lo,hi,off=.017)
    for i in range(9): a=-1.0+i*.25; q=p.pt(a,-.82+.12*abs(a),.006); mechon([q+V((0,0,.012)),q+V((math.sin(a)*.012,-.014,-.05)),q+V((math.sin(a)*-.004,-.012,-.135+.05*abs(a)))],.026,'@hairc',th=.55,ink=.007)
    pieza('barba_patillas_'+hn,CABZ)
    for s in(-1,1): cara2(*sorted((s*1.05,s*1.6)),lambda a:-.55+.2*ss(1.1,1.5,abs(a)),lambda a:.12,nx=5,nz=5)
    pieza('bigote_fino_'+hn,CABZ)
    for s in(-1,1): tubo([p.pt(s*.03,zb+.17,.01),p.pt(s*.2,zb+.14,.012),p.pt(s*.4,zb+.06,.009)],[(.004,.004),(.0055,.005),(.002,.002)],'@hairc',n=5,steps=2,ink=.003)
    pieza('bigote_manubrio_'+hn,CABZ)
    for s in(-1,1): tubo([p.pt(s*.02,zb+.2,.018),p.pt(s*.26,zb+.12,.026),p.pt(s*.52,zb+.02,.024),p.pt(s*.7,zb+.12,.03),p.pt(s*.72,zb+.26,.026)],[(.01,.009),(.017,.013),(.012,.01),(.007,.007),(.002,.002)],'@hairc',n=7,steps=2,ink=.005)
# ---- prendas ----
for b in BU:
    sd={'f':1,'m':4,'p':7,'g':9}[b]; ax=BU[b]['ax']; x=ax/K; w=dict(f=1,m=1.14,p=1.38,g=1.42)[b]; w3=1+(w-1)*.75; O=brz(ax); zz=1.421
    flr=lambda P,a,c:[(q.__setitem__(1,q[1]+a*(1-ss(.93,1.12,q[0]))),q.__setitem__(2,q[2]+c*(1-ss(.93,1.12,q[0])))) for q in P]
    pieza('t_musc_'+b,TOR); P=perfil(b,-.004,.93); prenda(P,'@skin',seed=sd,wr=.008); P=perfil(b,.01,.85,1.37); flr(P,.03,.026); prenda(P,'@hood',seed=sd+2,wr=.02,cierra=.7,pl=[(1.12,-1.3,-.5,.012),(1.05,.7,1.4,.008)])
    PP=perfil(b,.01)
    for s in(-1,1): tubo([sup(PP,s*.62,1.36,.0),sup(PP,s*.8,1.41,.004),V((s*.085*(1+(w-1)*.8),.012,1.462+.0)),sup(PP,math.pi-s*.8,1.41,.004),sup(PP,math.pi-s*.62,1.36,.0)],[(.022,.007)]*5,'@hood',n=6,steps=2,ink=.006,up=V((0,0,1)))
    pieza('b_musc_'+b,O); tubo([(x,0,q) for q in[zz+.018,zz+.01,zz-.025,zz-.1,zz-.15,zz-.21,zz-.26,zz-.285,zz-.33,zz-.4,zz-.47,zz-.515]],[(r*w3,r*w3*1.04) for r in[.016,.036,.046,.041,.039,.036,.033,.035,.037,.033,.026,.025]],'@skin',n=12,ink=.0105,steps=2); linea([(x-.02*w,-.03*w3,zz-.262),(x+.004,-.036*w3,zz-.268),(x+.02*w,-.026*w3,zz-.26)],.0026)
    # camisa abierta sobre una remera
    pieza('t_camisa_'+b,TOR); P=perfil(b,.01,.86); flr(P,.026,.022); prenda(P,'@intp',seed=sd+2,wr=.015); tubo([(0,.012,1.462),(0,.012,1.482)],[(.062,.056),(.055,.051)],'@intp*.8',n=12,steps=1,ink=.004)
    P=perfil(b,.03,.84); flr(P,.034,.03); A0=.36; nx,nz=18,8; R=[]
    for j in range(nz+1):
        z=mix(.84,1.425,j/nz); r=[]
        for i in range(nx+1): a=mix(A0+.12*(1-j/nz),2*math.pi-A0-.12*(1-j/nz),i/nx); r.append(sup(P,a,z,.004*math.sin(a*7+z*30)))
        R.append(r)
    m=nx+1; o=_obj([t for r in R for t in r],[(j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i) for j in range(nz) for i in range(nx)],'@hood',ink=.011,sheet=.007)
    for s in(-1,1): tubo([V((0,.07,1.475)),V((s*.062,.03,1.49)),sup(P,s*.5,1.43,.012),sup(P,s*.36,1.37,.012)],[(.02,.008),(.022,.008),(.026,.007),(.004,.004)],'@hood*.9',n=6,steps=2,ink=.006,up=V((s*.3,-.6,.6)).normalized())
    parche(P,.5,.85,1.24,1.31,'@hood*.88',.007)
    pieza('b_camisa_'+b,O); tubo([(x,0,q) for q in[zz+.02,zz+.013,zz-.022,zz-.09,zz-.215,zz-.217,zz-.18]],[(r*w*1.16,r*w*1.2) for r in[.018,.041,.053,.06,.07,.064,.045]],'@hood',n=12,ink=.0105,steps=2,wr=.05,seed=sd); tubo([(x,0,q) for q in[zz-.1,zz-.15,zz-.21,zz-.26,zz-.285,zz-.33,zz-.4,zz-.47,zz-.515]],[(r*w3,r*w3) for r in[.036,.038,.036,.033,.035,.037,.033,.026,.025]],'@skin',n=12,ink=.0105,steps=2)
    # pollera tableada y riñonera
    pieza('pol_'+b,TOR); P0=perfil(b,.006,.93); rx,ry,cy=P0[1][1:]; R=[]
    for z,k in((1.12,.86),(1.09,1.0),(1.0,1.12),(.86,1.36),(.72,1.58),(.715,1.52),(.74,1.4)): R.append([V((math.sin(a)*rx*k*(1+(.045 if i%2 else -.02)*(k-.9)),-math.cos(a)*ry*k*(1+(.045 if i%2 else -.02)*(k-.9))+cy,z)) for i,a in enumerate([2*math.pi*i/28 for i in range(28)])])
    v,f=rings(R[::-1],cap0=False,cap1=False); obj(v,f,'@pants',ink=.01)
    for t_,ad in(('l',.024),('g',.056)):
        pieza(f'rin_{t_}_{b}',TOR); P=perfil(b,ad,.93); hilo(P,[(-1.15,1.41),(-.7,1.34),(-.1,1.21),(.5,1.11),(1.3,1.04),(2.2,1.06),(3.14,1.2),(4.2,1.36),(5.13,1.41)],.0085,'@rin*.7',.004,ink=.005,st=2); q=sup(P,.05,1.19,.022); caja(q,(.14,.045,.075),'@rin',rot=(0,.42,0),bev=.018,ink=.009); caja(q+V((0,-.026,.006)),(.1,.012,.012),'#c9ccd6',rot=(0,.42,0),bev=0,ink=.003)
for b,w in(('f',1.0),('g',1.2)):
    def pant(rad,z,c,**k): tubo([(XH,0,q) for q in z],[(r*w,q*w) for r,q in rad],c,n=12,ink=.0105,steps=3,**k)
    PIERNA=([(.05,.06),(.052,.062),(.045,.054),(.047,.056),(.04,.048),(.043,.052),(.035,.042),(.027,.034),(.028,.035)],[1.0,.8,.62,.52,.46,.36,.24,.14,.06])
    pieza('p_short_'+b,PIE); pant([(.028,.036),(.066,.084),(.084,.1),(.098,.11),(.108,.12),(.09,.1),(.06,.07)],[1.075,1.06,.98,.84,.7,.698,.74],'@pants',wr=.05,seed=3); parche_=0; pant(*PIERNA,'@skin'); linea([(XH-.028*w,-.05*w,.55),(XH,-.06*w,.535),(XH+.026*w,-.05*w,.55)],.003); pant([(.036,.044),(.041,.05),(.034,.042),(.031,.038)],[.26,.255,.16,.07],'#e9e0cc')
    pieza('p_calza_'+b,PIE); pant([(.028,.036),(.06,.074),(.062,.076)]+PIERNA[0][1:],[1.075,1.05,.95]+PIERNA[1][1:],'@calza')
    pieza('p_chupin_'+b,PIE); pant([(.028,.036),(.062,.08),(.07,.088),(.064,.078),(.052,.063),(.054,.066),(.05,.06),(.044,.053),(.047,.057),(.041,.05),(.045,.055),(.032,.04)],[1.075,1.06,.98,.8,.62,.54,.38,.24,.2,.16,.115,.12],'@pants',wr=.05,seed=6,pl=[(.5,-1.1,.5,.03),(.55,-1.2,-.1,.02),(.9,-1.2,.3,.018),(.18,-1,.4,.015),(.14,.1,1.2,-.012)])
    pp=Q()
    pieza('z_ojotas_'+b,PIE); SLOT[0]=1; k=w**.4; R=[]
    for z,e in((.0,.97),(.012,1),(.036,1),(.04,.97)): R.append([V((XH+math.sin(a)*(.062+.012*math.cos(a))*k*e,-.045-math.cos(a)*.155*e,z)) for a in[2*math.pi*i/16 for i in range(16)]])
    v,f=rings(R); obj(v,f,'@shoe',ink=.009)
    tubo([(XH,.075,.07),(XH,.05,.09),(XH,0,.095),(XH,-.07,.078),(XH,-.13,.062),(XH,-.165,.05)],[(.012,.02),(.036,.044),(.038,.042),(.045,.032),(.05,.022),(.03,.012)],'@skin',n=10,steps=2,ink=.009,up=V((0,-.3,1)).normalized())
    for i in range(5): bola((XH+(-.036+.018*i)*k,-.168+.006*abs(i-1),.052),(.0105 if i else .015,.018,.012),'@skin',ink=.004,u=7,v=5)
    for s in(-1,1): tubo([(XH-.004,-.135,.066),(XH+s*.03,-.08,.098),(XH+s*.058*k,-.01,.075),(XH+s*.058*k,.02,.04)],[(.009,.007)]*4,'@lace',n=6,steps=2,ink=.004)
    pieza('z_alpargatas_'+b,PIE); SLOT[0]=1; T=pp.zapato((XH,.0,0),0,'@shoe','#d8b98a',L=.31,w=.062*w**.4,alto=.085,punta=1.02); [linea([T(-.066*k,-.12+.03*i,.022),T(-.067*k,-.105+.03*i,.03)],.003) for i in range(7)]; tubo([(XH,.04,.06),(XH,.02,.1),(XH,.005,.2)],[(.034,.05),(.036,.046),(.028,.035)],'@skin',n=10,steps=2,ink=.008)
p=Q(); CUR[0]='_'; p.cabeza(C,SZ,fren=.1,nuca=.1,mand=.8,ment=.2,pom=.125)
pieza('gorra_boina',CABZ); q0=p.c+V((0,.01,.06)); R=[]
for z,k,dx in((.0,1,0),(.016,1.04,0),(.022,1.5,.012),(.045,1.62,.02),(.066,1.4,.022),(.078,.8,.02),(.08,.2,.018)): R.append([q0+V((math.sin(a)*.108*k+dx,-math.cos(a)*.117*k+.012*(k-1)*2,z-dx*.7*math.sin(a))) for a in[2*math.pi*i/20 for i in range(20)]])
v,f=rings(R); obj(v,f,'@cap',ink=.011); aro(.5,.02,.05,'@cap*.72'); mechon([q0+V((.018,.01,.076)),q0+V((.02,.012,.092)),q0+V((.024,.014,.106))],.008,'@cap*.8',ink=.005)
