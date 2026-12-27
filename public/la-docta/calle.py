# Rasgos de cara, marcas, piercings y todo lo punk, rock y calle. Se carga dentro de piezas.py.
OX={}
for hn,h in HE.items():
    p=Q(); CUR[0]='_'; p.cabeza(C,SZ,fren=.1,nuca=.1,**h); a,r=OJ[hn]; zo=.09; zb=-.56 if hn!='redonda' else -.6; w=.3 if hn!='menuda' else .24
    q=CABZ(p.pt(a,zo,-.006)); OX[hn]=[round(v,4) for v in q]+[round(v,4) for v in CABZ(p.pt(1.62,-.02,-.004))]
    pieza('or_'+hn,CABZ); p.orejas(-.02,.042)
    pieza('uniceja_'+hn,CABZ); tubo([p.pt(-.26,.31,.008),p.pt(0,.27,.014),p.pt(.26,.31,.008)],[(.006,.005),(.009,.008),(.006,.005)],'@ceja',n=6,steps=2,ink=.003)
    pieza('labios_'+hn,CABZ)
    for dz,rr in((.045,.0085),(-.05,.0115)): tubo([p.pt(-w*.85,zb+.01,.0),p.pt(-w*.35,zb+dz*1.3,.007),p.pt(0,zb+dz*(.75 if dz>0 else 1.3),.009),p.pt(w*.35,zb+dz*1.3,.007),p.pt(w*.9,zb+.03,.0)],[(.003,.003),(rr,.007),(rr*.95,.007),(rr,.007),(.003,.003)],'@labiop',n=7,steps=2,ink=.0035)
    # marcas
    pieza('m_pecas_'+hn,CABZ); random.seed(4)
    for i in range(20): s=-1 if i%2 else 1; bola(p.pt(s*random.uniform(.16,.85),random.uniform(-.34,-.06),.001),(.0042,.002,.0042),'@skin*.62',ink=0,u=6,v=4)
    pieza('m_lunar_'+hn,CABZ); bola(p.pt(.44,-.44,.002),(.006,.004,.006),'#2a1a16',ink=0,u=7,v=5)
    pieza('m_cicatriz_'+hn,CABZ); L=[(.62,.42),(.54,.2),(.5,-.05),(.52,-.3)]; tubo([p.pt(a_,z_,.012 if abs(z_-.1)<.16 else .003) for a_,z_ in L],[.002,.0052,.0052,.002],'@skin*1.12',n=5,steps=3,ink=.003); [linea([p.pt(a_-.05,z_+.02,.012 if abs(z_-.1)<.16 else .006),p.pt(a_+.05,z_-.02,.012 if abs(z_-.1)<.16 else .006)],.0026,'#7a2f2a') for a_,z_ in((.58,.32),(.51,-.1),(.51,-.22))]
    pieza('m_curita_'+hn,CABZ); q0=p.pt(-.62,-.24,.004); n_=(p.pt(-.62,-.24,.1)-q0).normalized(); R_=n_.to_track_quat('-Y','Z').to_matrix()@Matrix.Rotation(.5,3,'Y'); bola(q0,(.03,.005,.011),'#e0b78a',rot=R_,ink=.004,u=12,v=6); bola(q0+n_*.003,(.011,.005,.009),'#c99a6c',rot=R_,ink=0,u=8,v=5)
    pieza('m_lagrima_'+hn,CABZ); mechon([p.pt(.44,-.2,.001),p.pt(.44,-.15,.0045),p.pt(.44,-.05,.002)][::-1],.0075,'#1c2430',th=.4,ink=0)
    pieza('m_estrella_'+hn,CABZ); q0=p.pt(-.44,.09,.0); u_=(p.pt(-.44,.12,0)-q0).normalized(); n_=(p.pt(-.44,.09,.1)-q0).normalized(); v_=u_.cross(n_); S5=[]
    for i in range(10): an=i*math.pi/5; rr=.062 if i%2==0 else .027; S5.append(q0+u_*math.cos(an)*rr+v_*math.sin(an)*rr)
    def pegado(P,c,off): # apoya una figura plana sobre la cara
        ps=[]
        for v in P:
            d=v-p.c; th=math.acos(max(-1,min(1,d.z/SZ[2]/1.05))); aa=math.atan2(d.x,-d.y); lo_=-.99; hi_=.99; z=0
            for _ in range(14):
                z=(lo_+hi_)/2
                if p.pt(aa,z,0).z>v.z: hi_=z
                else: lo_=z
            ps.append(p.pt(aa,z,off))
        c0=sum(ps,V())/len(ps); obj([c0]+ps,[(0,i+1,(i+1)%len(ps)+1) for i in range(len(ps))],c,ink=0,sheet=.001,smooth=False)
    pegado(S5,'@pint',.0035)
    pieza('m_metal_'+hn,CABZ)
    for s in(-1,1):
        for top in(1,-1): z0,z1=(.24,.86) if top>0 else(-.03,-.52); A=[p.pt(s*(a-.22),z0,.003),p.pt(s*(a-.1),mix(z0,z1,.5),.003),p.pt(s*a,z1,.003),p.pt(s*(a+.12),mix(z0,z1,.5),.003),p.pt(s*(a+.24),z0,.003)]; obj([p.pt(s*a,mix(z0,z1,.35),.0045)]+A,[(0,1,2),(0,2,3),(0,3,4),(0,4,5),(0,5,1)],'@pint',ink=0,sheet=.001,smooth=False)
    pieza('m_antifaz_'+hn,CABZ); R=[]
    for j in range(5): R.append([p.pt(aa,mix(-.12,.27,j/4)+.05*abs(aa),.0025 if j in(1,2,3) else -.002) for aa in[-1.3+2.6*i/16 for i in range(17)]])
    obj([t for r_ in R for t in r_],[(j*17+i,j*17+i+1,(j+1)*17+i+1,(j+1)*17+i) for j in range(4) for i in range(16)],'@pint',ink=0,sheet=.0005)
    pieza('m_barras_'+hn,CABZ)
    for s in(-1,1):
        for i in range(2): tubo([p.pt(s*(.34+.0*i),-.18-.12*i,.002),p.pt(s*.62,-.16-.12*i,.003),p.pt(s*.86,-.12-.12*i,.002)],[(.009,.003),(.01,.003),(.008,.003)],'@pint',n=5,steps=2,ink=0)
    # metales
    M_='@metal'
    def aro3(c0,rr,eje,g=.0032,n=12): 
        e1=eje.orthogonal().normalized(); e2=eje.cross(e1).normalized(); tubo([c0+e1*math.cos(t)*rr+e2*math.sin(t)*rr for t in[2*math.pi*i/n for i in range(n+1)]],[g]*(n+1),M_,n=5,steps=1,ink=.003)
    pieza('x_ceja_'+hn,CABZ); [bola(p.pt(.66,z_,.01),(.0062,)*3,M_,ink=.003,u=7,v=5) for z_ in(.25,.41)]
    pieza('x_labio_'+hn,CABZ); aro3(p.pt(-.16,zb-.09,.006),.0105,V((1,0,.2)))
    pieza('x_mejilla_'+hn,CABZ); [bola(p.pt(s*.5,-.42,.003),(.006,)*3,M_,ink=.003,u=7,v=5) for s in(-1,1)]
    for nn,(lg,zz_,cai) in dict(gancho=(.088,0,.05),papa=(.05,-.05,0),chica=(.034,-.09,0),larga=(.07,-.02,.13)).items():
        pieza(f'x_septum_{nn}_{hn}',CABZ); q0=mix(p.pt(0,zz_-.15-cai,lg),p.pt(0,zz_-.22-cai,-.004),.45) if 0 else p.pt(0,zz_-.15-cai,lg)*.6+p.pt(0,zz_-.22-cai,-.004)*.4; aro3(q0+V((0,-.004,-.02)),.0125,V((0,1,.25)).normalized(),.0034)
    for s in(1,):
        pieza('x_argolla_'+hn,CABZ)
        for s in(-1,1): b_=p.pt(s*1.62,-.02,0)+V((s*.012,-.004,-.05)); aro3(b_+V((s*.003,0,-.02)),.02,V((1,.25*s,0)).normalized(),.0036,14)
        pieza('x_expansor_'+hn,CABZ)
        for s in(-1,1): b_=p.pt(s*1.62,-.02,0)+V((s*.016,-.004,-.046)); tubo([b_-V((s*.01,0,0)),b_+V((s*.01,0,0))],[.0165,.0165],'#1a1618',n=10,steps=1,ink=.004); bola(b_+V((s*.0105,0,0)),(.003,.0095,.0095),M_,ink=0,u=8,v=5)
        pieza('x_tachitas_'+hn,CABZ)
        for s in(-1,1): [bola(p.pt(s*1.62,-.02,0)+V((s*.02,.012-.004*i,.03-.024*i)),(.006,)*3,M_,ink=.003,u=7,v=5) for i in range(4)]
p=Q(); CUR[0]='_'; p.cabeza(C,SZ,fren=.1,nuca=.1,mand=.8,ment=.2,pom=.125)
# púas: cresta de estacas
for n,z0 in(('pelo_puas',1),):
    pieza(n,CABZ); casco(corte,.0085,'@hairc*.55',ink=.004,hon=0)
    for s in(-1,0,1):
        for i in range(8 if s==0 else 5):
            t=(i+.3)/(8 if s==0 else 5)*.92; b0=rampa(t); b0=p.c+Matrix.Rotation(s*.62,3,'Y')@(b0-p.c); n_=(b0-p.c).normalized(); L=(.2 if s==0 else .15)*(.75+.4*math.sin(t*3)); tubo([b0-n_*.014,b0+n_*.03,b0+n_*L*.55,b0+n_*L],[(.024,.024),(.025,.025),(.014,.014),(.0015,.0015)],'@hairc',n=6,steps=1,ink=.008)
pieza('pelo_metalero',CABZ); largo(0,.4,16,.04,raya,abre=.026); pieza('pelo_metalero_g',CABZ); largo(1,.4,16,.04,None,abre=.026)
# pañuelo en la cabeza, capucha puesta, sombrero de cuero
pieza('gorra_panuelo',CABZ); copa(lambda a:.36-.62*ss(1.5,2.5,a),.027,'@cap',ink=.01); q0=p.pt(math.pi,-.05,.03); bola(q0,(.022,.018,.018),'@cap*.85',ink=.006,u=9,v=6)
for s in(-1,1): mechon([q0,q0+V((s*.03,.022,-.045)),q0+V((s*.045,.02,-.11))],.021,'@cap*.92',th=.3,ink=.006)
pieza('gorra_capucha',CABZ); R=[]
for ex,(off,adel) in enumerate(((.062,.02),(.056,.0),(.034,.004),(.026,.03))):
    r=[]
    for i in range(19):
        u=i/18; an=mix(-2.35,2.35,u); d=V((math.sin(an),0,math.cos(an))); r.append(p.c+V((d.x*(SZ[0]*1.02+off),-SZ[1]*(.62)-adel*.6-(.03 if d.z>0 else -.02)*abs(d.z),d.z*(SZ[2]*1.02+off)-.012*(1 if d.z<0 else 0))))
    R.append(r)
BB=[]
for ph in(.0,.35,.7,1.05,1.35,1.571):
    r=[]
    for i in range(19):
        u=i/18; an=mix(-2.35,2.35,u); d=V((math.sin(an),0,math.cos(an))); k=max(0,math.cos(ph)); r.append(p.c+V((d.x*(SZ[0]*1.02+.062)*max(.02,k**.55),-SZ[1]*.62+math.sin(ph)*SZ[1]*2.05,(d.z*max(.02,k**.55)*(SZ[2]*1.02+.062))-.02*math.sin(ph))))
    BB.append(r)
GG=R[::-1][:3]+BB; m=19; obj([t for r in GG for t in r],[(j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i) for j in range(len(GG)-1) for i in range(m-1)],'@hood*.96',ink=.011,sheet=.004)
pieza('gorra_cuero',CABZ); q0=p.c+V((0,.012,.05)); tubo([q0,q0+V((0,0,.003)),q0+V((0,0,.012))],[(.12,.13),(.2,.215),(.12,.13)],'@cap',n=20,steps=2,ink=.009,wr=.03); tubo([q0+V((0,0,.004)),q0+V((0,0,.07)),q0+V((0,-.01,.11)),q0+V((0,-.01,.115))],[(.112,.12),(.104,.114),(.086,.1),(.06,.08)],'@cap',n=18,steps=2,ink=.011,wr=.03); tubo([q0+V((0,0,.012)),q0+V((0,0,.036))],[(.115,.123),(.113,.121)],'#2a2022',n=18,steps=1,ink=.005); [bola(q0+V((math.sin(a_)*.116,-math.cos(a_)*.124,.024)),(.007,)*3,'#c9ccd6',ink=.002,u=6,v=4) for a_ in[2*math.pi*i/14 for i in range(14)]]
# ---- ropa ----
def tacha(q,n_,r=.009,c='#c9ccd6'): tubo([q-n_*.002,q+n_*.004,q+n_*r*1.7],[(r,r),(r*.85,r*.85),(.001,.001)],c,n=5,steps=1,ink=.002)
for b in BU:
    sd={'f':1,'m':4,'p':7,'g':9}[b]; ax=BU[b]['ax']; x=ax/K; w=dict(f=1,m=1.14,p=1.38,g=1.42)[b]; w3=1+(w-1)*.75; O=brz(ax); zz=1.421
    flr=lambda P,a,c:[(q.__setitem__(1,q[1]+a*(1-ss(.93,1.12,q[0]))),q.__setitem__(2,q[2]+c*(1-ss(.93,1.12,q[0])))) for q in P]
    # campera de cuero abierta
    pieza('t_cuero_'+b,TOR); P=perfil(b,.008,.87); flr(P,.024,.02); prenda(P,'@intp',seed=sd+2,wr=.015); tubo([(0,.012,1.462),(0,.012,1.482)],[(.062,.056),(.055,.051)],'@intp*.8',n=12,steps=1,ink=.004)
    P=perfil(b,.034,.93); flr(P,.02,.018); nx,nz=18,8; R=[]
    for j in range(nz+1):
        z=mix(.93,1.43,j/nz); A0=.3+.12*j/nz; R.append([sup(P,mix(A0,2*math.pi-A0,i/nx),z,.003*math.sin(i*2.1+z*40)) for i in range(nx+1)])
    m=nx+1; obj([t for r in R for t in r],[(j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i) for j in range(nz) for i in range(nx)],'@hood',ink=.012,sheet=.009)
    for s in(-1,1):
        Lp=[sup(P,s*.4,1.42,.014),sup(P,s*.74,1.36,.016),sup(P,s*.62,1.3,.016),sup(P,s*.36,1.2,.012)]; obj([sup(P,s*.42,1.33,.022)]+Lp,[(0,1,2),(0,2,3),(0,3,4),(0,4,1)],'@hood*1.25',ink=.007,sheet=.008,smooth=False)
        tubo([V((0,.075,1.48)),V((s*.066,.035,1.5)),sup(P,s*.55,1.435,.016)],[(.024,.009),(.026,.01),(.014,.008)],'@hood*1.15',n=6,steps=2,ink=.007,up=V((s*.3,-.6,.6)).normalized())
        hilo(P,[(s*.31,.95),(s*.34,1.05),(s*.37,1.18)],.004,'#c9ccd6',.01,ink=.002)
        for i in range(3): a_=s*(1.0+.3*i); q=sup(P,a_,1.405,.004); tacha(q,(q-V((0,0,1.2))).normalized(),.012)
        for i in range(2): q=sup(P,s*(.5+.1*i),1.35-.035*i,.026); tacha(q,V((0,-1,0)),.008)
        hilo(P,[(s*.55,1.12),(s*.95,1.08)],.0045,'#c9ccd6',.008,ink=.002)
    C_=perfil(b,.045,.93); prenda([[.93]+at0(C_,.93),[.932]+at0(C_,.93),[.972]+at0(C_,.97),[.974]+at0(C_,.97)],'@hood*.8',wr=0,cierra=.93,ink=.008) if 0 else None
    pieza('b_cuero_'+b,O); tubo([(x,0,q) for q in[zz+.022,zz+.014,zz-.022,zz-.1,zz-.2,zz-.27,zz-.36,zz-.45,zz-.495,zz-.5]],[(r*w*1.1,r*w*1.14) for r in[.02,.045,.056,.052,.048,.049,.045,.04,.041,.034]],'@hood',n=12,ink=.0115,steps=2,wr=.06,seed=sd,pl=[(.5,-1.5,-.3,.03),(.56,-1.4,-.4,-.02),(.62,.6,1.8,.02)]); [tacha(V((x+math.sin(t)*.052*w,-math.cos(t)*.052*w,zz+.0)),V((math.sin(t)*.7,-math.cos(t)*.7,.7)),.011) for t in(.6,1.2,1.8,2.4)]
    # muñequera, collar de tachas, cadena del pantalón, funda de viola, estampas
    pieza('mun_'+b,O); tubo([(x,0,zz-.445),(x,0,zz-.495)],[(.041*w,.042*w)]*2,'#1c181a',n=12,steps=1,ink=.006)
    for i in range(8): t=i*math.pi/4; tacha(V((x+math.sin(t)*.042*w,-math.cos(t)*.042*w,zz-.47)),V((math.sin(t),-math.cos(t),0)),.011)
    pieza('cadp_'+b,TOR); P=perfil(b,.03,.93); 
    for k_ in(0,1): hilo(P,[(1.0,.935),(1.25,.86 if k_ else .89),(1.65,.83 if k_ else .865),(2.1,.86 if k_ else .885),(2.4,.935)],.005,'@metal',.004,ink=.003,st=3)
    for top,ad in(('l',.02),('g',.052)):
        P=perfil(b,ad+.004,.93); yb=at0(P,1.2)[1]+at0(P,1.2)[2]; pieza(f'funda_{top}_{b}',TOR); Rr=[]; M=Matrix.Rotation(.32,3,'Y'); c0=V((0,yb+.05,1.2))
        for z,rx in((-.27,.03),(-.26,.07),(-.2,.115),(-.12,.115),(-.05,.082),(.02,.092),(.08,.075),(.13,.035),(.34,.03),(.42,.038),(.43,.02)): Rr.append([c0+M@V((math.copysign(abs(math.sin(a))**.7,math.sin(a))*rx,-math.copysign(abs(math.cos(a))**.7,math.cos(a))*.038,z)) for a in[2*math.pi*i/12 for i in range(12)]])
        v,f=rings(Rr); obj(v,f,'@bag',ink=.011); hilo(P,[(-.95,1.03),(-.6,1.2),(-.2,1.32),(.35,1.41)] if 0 else [(-1.5,1.0),(-.8,1.15),(-.1,1.3),(.6,1.41)],.011,'@bag*.7',.006,ink=.005)
        pieza(f'pcal_{top}_{b}',TOR)
        def disco(a_,z_,ra,rz,c,o=.004): 
            n=12; Pp=[sup(P,a_,z_,o)]+[sup(P,a_+ra*math.cos(t),z_+rz*math.sin(t),o) for t in[2*math.pi*i/n for i in range(n)]]; obj(Pp,[(0,i+1,(i+1)%n+1) for i in range(n)],c,ink=0,sheet=.0012)
        disco(0,1.22,.4,.062,'@print'); disco(0,1.165,.24,.03,'@print'); disco(-.16,1.215,.11,.02,'#171214',.007); disco(.16,1.215,.11,.02,'#171214',.007); disco(0,1.185,.04,.01,'#171214',.007); [hilo(P,[(u_,1.17),(u_,1.145)],.0025,'#171214',.007,ink=0,n=4,st=1) for u_ in(-.13,-.045,.045,.13)]
        pieza(f'pest_{top}_{b}',TOR); St=[sup(P,0,1.21,.006)]+[sup(P,(.42 if i%2==0 else .17)*math.sin(i*math.pi/5),1.21+(.08 if i%2==0 else .033)*math.cos(i*math.pi/5),.005) for i in range(10)]; obj(St,[(0,i+1,(i+1)%10+1) for i in range(10)],'@print',ink=0,sheet=.0012,smooth=False)
        pieza(f'pray_{top}_{b}',TOR); Z=[(.14,1.3),(-.24,1.2),(-.02,1.205),(-.16,1.11),(.26,1.225),(.03,1.222)]; obj([sup(P,.0,1.212,.006)]+[sup(P,u_,z_,.005) for u_,z_ in Z],[(0,i+1,(i+1)%6+1) for i in range(6)],'@print',ink=0,sheet=.0012,smooth=False)
pieza('collar',TOR); tubo([(0,.004,1.52),(0,.002,1.548)],[(.053,.052)]*2,'#1c181a',n=12,steps=1,ink=.005); [tacha(V((math.sin(t)*.053,-math.cos(t)*.052+.003,1.534)),V((math.sin(t),-math.cos(t),0)),.01) for t in[2*math.pi*i/9 for i in range(9)]]
pieza('bandana',TOR); tubo([(0,.012,1.45),(0,.006,1.49),(0,.004,1.53),(0,.006,1.535)],[(.078,.07),(.082,.075),(.064,.06),(.05,.05)],'@band',n=14,steps=2,ink=.008,wr=.08); obj([V((-.06,-.05,1.49)),V((.06,-.05,1.49)),V((.03,-.105,1.42)),V((0,-.115,1.36)),V((-.03,-.105,1.42)),V((0,-.09,1.46))],[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)],'@band*.92',ink=.007,sheet=.006)
for b,w in(('f',1.0),('g',1.2)):
    def pant(rad,z,c,**k): tubo([(XH,0,q) for q in z],[(r*w,q*w) for r,q in rad],c,n=12,ink=.0105,steps=3,**k)
    pieza('p_roto_'+b,PIE); pant([(.028,.036),(.064,.082),(.074,.092),(.07,.084),(.06,.072),(.061,.073),(.058,.068),(.05,.06),(.053,.064),(.046,.056),(.05,.06),(.036,.044)],[1.075,1.06,.98,.8,.62,.54,.38,.24,.2,.16,.115,.12],'@pants',wr=.055,seed=8,pl=[(.9,-1.2,.3,.018),(.18,-1,.4,.015),(.14,.1,1.2,-.012)])
    for z,rx,rz in((.555,.04,.042),(.79,.032,.022)): 
        y_=-(.072 if z<.7 else .083)*w; bola((XH+.004,y_+.012,z),(rx*w,.018,rz),'@skin',ink=.004,u=10,v=6); [linea([(XH-rx*w*.95,y_+.004,z+dz),(XH,y_-.008,z+dz-.004),(XH+rx*w*.95,y_+.004,z+dz)],.0028,'#e9e0cc') for dz in((-.02,.0,.02) if z<.7 else(-.006,.008))]
    pp=Q(); pieza('z_borce_'+b,PIE); SLOT[0]=1; T=pp.zapato((XH,.0,0),0,'@shoe','#171315',L=.335,w=.074*w**.4,alto=.14,punta=1.14); [lib.tubo([T(-.026,-.035-i*.03,.15-i*.016),T(0,-.042-i*.03,.158-i*.016),T(.026,-.035-i*.03,.15-i*.016)],[.0055]*3,'@lace',n=5,steps=1,ink=.003) for i in range(3)]
    pieza('zcana_'+b,PIE); k=w**.4; tubo([(XH,.02,.11),(XH,.018,.2),(XH,.008,.3),(XH,.006,.36),(XH,.006,.345)],[(.058*k,.07),(.054*k,.062),(.06*k,.068),(.067*k,.075),(.053*k,.06)],'@shoe',n=12,steps=2,wr=.03,ink=.01); [linea([(XH-.024,-.045-.0*i,.19+.035*i),(XH,-.056-.002*i,.2+.035*i),(XH+.024,-.045,.19+.035*i)],.0045,'@lace') for i in range(4)]
