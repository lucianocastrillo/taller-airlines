# Los temas de La Docta. Cada uno es una composición original: acordes, motivos y arreglo escritos acá.
import sys
from musica_estudio import *
import musica_estudio as estudio
R16=lambda s:[(i,c) for i,c in enumerate(s.replace(' ','').replace('|','')) if c!='.']
def pw(p): return [p,p+7,p+12]
def rep(L,n): return (L*(n//len(L)+1))[:n]
CR,CH=49,51
# ---------- rap rock y metal callejero ----------
def raprock(nom,bpm,root,rA,rB,prog,seed,key,esc,mel,heavy=1,scr=1,intro='gtr'):
    S=Tema(nom,bpm,sw=.02,seed=seed,rev=1.1,lufs=-14.5,drive=1.25);q=nn(root)
    gl=[S.t(28,fx=ampli(16),pan=p,rev=.05,hum=.007,g=.82) for p in(-.85,.85)];go=[S.t(27,fx=ampli(20,1),pan=p,rev=.08,hum=.008,g=.8) for p in(-.8,.8)]
    bs=S.t(34,g=1.15,rev=0,fx=lambda y:eq(np.tanh(hp(y,35)*4),'ls',110,4));dr=S.t(16,kit=True,g=1.7,rev=.12,fx=lambda y:comp(y,-16,3,.006,.1,3));cl=S.t(27,g=.5,rev=.5,dly=.45,fx=coro,pan=.15);ld=S.t(30,g=.42,rev=.35,dly=.3,fx=ampli(8,2,5200),pan=-.1);pad=S.t(g=.35,rev=.4)
    def riff(b,r,soft=0):
        # r: lista de (paso, dur16, semitono, abierto)
        for st,d,s,o in r:
            for g,g2 in zip(gl,go): (g2 if o else g).c(b+st*.25,d*.25*(.96 if o else .55),pw(q+s) if o else [q+s,q+s+7],112 if not soft else 80)
            bs.n(b+st*.25,d*.25*.9,q+s-12+(12 if q-12+s<28 else 0),105)
    K1={36:'x..x..x...x..x..',38:'....x.......x...',42:'x.o.x.o.x.o.x.o.'};K2={36:'x.x...x.x..x..x.',38:'....x.......x..o',46:'x...x...x...x...'};K3={36:'x.....x..x......',38:'....x..o....x...',42:'x-o-x-o-x-o-x-o-'}
    def limpio(b,c,k):
        v=voz(c,52,4)
        for i,j in enumerate((0,2,1,3,2,1,3,2)): cl.n(b+i*.5,.9,v[j]+(12 if i==k%8 else 0),78)
    b=0
    def fill(b): S.bat(dr,b,{38:'........x.x.xxxx',50:'....xx..........',47:'......xx........',36:'x...x...x...x...'})
    for i in range(4):   # intro: guitarra limpia y charles
        limpio(b,prog[i%4],i);S.bat(dr,b,{42:'x...x...x...x...',**({36:'x...............'} if i<3 else {})});pad.c(b,3.9,voz(prog[i%4],48),60)
        if scr and i==3: S.m(b+2,spi('vinyl_scratch',1,.35),pan=.3);S.m(b+3,spi('vinyl_backspin',1.2,.3),pan=-.3)
        b+=4
    dr.n(b,1,CR,115)
    def bloque(n,rr,K,cr=1,sc=0):
        nonlocal b
        for i in range(n):
            riff(b,rr[i%len(rr)]);(fill(b) if i==n-1 else S.bat(dr,b,K))
            if cr and i%4==0: dr.n(b,1,CR,112)
            if sc and i%4==3: S.m(b+2,spi('vinyl_scratch',1+.2*(i%3),.4),pan=.35);S.m(b+2.75,spi('vinyl_scratch',1.35,.35),pan=-.35)
            b+=4
    def verso(n):
        nonlocal b
        for i in range(n):
            c=prog[i%4];S.bat(dr,b,K3 if i%8!=7 else {36:'x.....x..x......',38:'....x..o..x.xxxx'});limpio(b,c,i);r=(ch(c)[0]-q)%12;r=r-12 if r>7 else r
            for st,d in((0,3),(3,2),(6,3),(10,3),(13,2)): bs.n(b+st*.25,d*.25*.9,q+r-12+(12 if q+r-12<28 else 0),96)
            if i%2==1:
                for g in gl: g.c(b+3.5,.35,[q,q+7],95)
            if sc_ and i%4==3: S.m(b+3,spi('vinyl_scratch',1.1,.3),pan=.4)
            b+=4
    sc_=scr
    bloque(8,rA,K1,sc=scr);verso(8)
    melo(ld,b,rep(prog,8),mel,key,esc,4,96);bloque(8,rB,K2)
    verso(4);bloque(4,rA,K1,sc=scr)
    b+=0;   # corte: bajo solo
    for i in range(2): riff(b,rA[i%len(rA)],1) if 0 else [bs.n(b+st*.25,d*.25,q+s-12+(12 if q-12+s<28 else 0),112) for st,d,s,o in rA[i%len(rA)]];S.bat(dr,b,{37:'x...x...x...x.xx'});b+=4
    melo(ld,b,rep(prog,8),mel,key,esc,4,100);bloque(8,rB,K2,sc=scr)
    for g in go: g.c(b,3.5,pw(q),120)
    bs.n(b,3.5,q-12+(12 if q-12<28 else 0),110);dr.n(b,2,CR,120);dr.n(b,1,36,120);S.end=b+4;sinte(S,pad,'pad',cut=900);return S
# ---------- hip hop ----------
def boombap(nom,bpm,prog,key,esc,mel,seed,inst=0,lead=73,sw=.05,scr=1,hits=None,oct=5,lofi=0,bars=6):
    S=Tema(nom,bpm,sw=sw,seed=seed,rev=1.4,damp=3500,lufs=-16);k=S.t(inst,g=.85,rev=.25,fx=cinta,hum=.012);bs=S.t(32,g=1.35,rev=.03,hum=.01,fx=lambda y:eq(lp(np.tanh(y*3),1800),'ls',90,3));ld=S.t(lead,g=.6,rev=.4,dly=.35,pan=.2,hum=.012,fx=cinta if lofi else None);st=S.t(48,g=.45,rev=.5,fx=cinta);br=S.t(61,g=.6,rev=.3,pan=-.2)
    n=bars*8;kk=spi('bd_fat',.95,.62);sn=spi('sn_dub',1.05,.36) if not lofi else spi('drum_snare_soft',.92,.5);hh=lp(spi('drum_cymbal_closed',1.05,.17),7000);oh=lp(spi('drum_cymbal_open',1.1,.13,.35),7000);rim=spi('perc_snap',.9,.2)
    pk=['x.....xx..x.....','x..x....x.x.....','x.....x...x..x..'][seed%3];vh=lp(spi('vinyl_hiss',1,.05 if not lofi else .09),5000)
    L=len(vh)/SR*bpm/60;t=0
    while t<n*4: S.m(t,vh,rev=0);t+=L*.97
    pv=None
    for i in range(n):
        b=i*4;c=prog[i%len(prog)];s=i//8;pv=voz(c,55,4,pv);full=s not in(0,4);
        for j,(p,d) in enumerate(((0,1.6),(1.75,.7),(2.5,1.3)) if seed%2 else ((0,.9),(1.5,.4),(2,1.1),(3.5,.4))): k.c(b+p,d,pv if j!=1 else pv[1:],74-j*4,.012)
        r=ch(c)[2]+36-(12 if ch(c)[2]>7 else 0)
        if s>0:
            for p,d,o in((0,1.3,0),(1.5,.4,0),(2.5,.8,7),(3.5,.4,12 if i%2 else 10)): bs.n(b+p,d,r+(o if o!=10 else 0),98)
        if full or i%8>5:
            for p,_ in R16(pk): S.m(b+p*.25,kk,rev=.03)
            for p in(4,12): S.m(b+p*.25,sn,rev=.14)
            for p,x in R16('x.x.x.xox.x.x.x.'): S.m(b+p*.25,hh,(1 if x=='x' else .5)*(.8+.4*S.R.random()),pan=.2)
            if i%2: S.m(b+3.5,oh,pan=.2);S.m(b+3.75,kk,.7)
        else: S.m(b+1,rim,pan=.2,rev=.3);S.m(b+3,rim,pan=.2,rev=.3)
        if s in(2,3,6,7): st.c(b,3.8,[x+12 for x in pv[:3]],58)
        if hits and s in(3,5,7) and i%2==0: br.c(b,.35,[x for x in pv],100);br.c(b+hits,.3,[x for x in pv],92)
        if scr and i%8==7: S.m(b+2,spi('vinyl_scratch',1.1,.28),pan=.4);S.m(b+3,spi('vinyl_scratch',1.4,.24),pan=-.4)
        if i%8==0 and s: S.m(b,lp(spi('drum_splash_soft',.8,.22),7000),rev=.3)
    for s in(1,3,5,7) if bars>7 else (1,3,5): melo(ld,s*32,rep(prog,8),mel,key,esc,oct,80)
    S.end=n*4;return S
def trap(nom,bpm,prog,key,esc,mel,seed,inst=('fm',5),lead=108,choir=0,cut=1400):
    S=Tema(nom,bpm,seed=seed,rev=2.4,damp=4500,lufs=-15.5);sb=S.t(g=1.7,rev=0);pd=S.t(g=.5,rev=.5);bl=S.t(g=.62,rev=.55,dly=.5);l2=S.t(lead,g=.5,rev=.6,dly=.4,pan=-.25);co=S.t(52,g=.45,rev=.7)
    kk=spi('bd_808',1,.5,.35);sn=spi('sn_generic',1,.33) if seed%2 else spi('elec_hi_snare',.9,.34);hh=spi('drum_cymbal_closed',1.35,.13,.08);oh=spi('drum_cymbal_open',1.3,.1,.3);cl=spi('perc_snap2',1,.25);n=48
    P=['x......x..x.....','x.....x.....x..x','x..x......x.....','x......x....x.x.'];
    for i in range(n):
        b=i*4;c=prog[(i//2)%len(prog)] if len(prog)<=4 else prog[i%len(prog)];s=i//8;r=ch(c)[2]+24;r=r+12 if r<29 else r;v=voz(c,57);pd.c(b,4,v,70)
        if choir and s in(2,3,5): co.c(b,3.9,[x-12 for x in v]+[v[0]],66)
        if s in(0,) and i<4: continue
        dr=s not in(3,)
        if dr:
            for p,_ in R16(P[(i+seed)%4]): S.m(b+p*.25,kk,rev=0)
            pp=[p for p,_ in R16(P[(i+seed)%4])]+[16]
            for a,z in zip(pp,pp[1:]): sb.n(b+a*.25,(z-a)*.25*.92,r+(12 if a>10 and i%4==3 else 0),100)
            S.m(b+2,sn,rev=.2);S.m(b+2,cl,.6,rev=.25)
            st=0
            while st<16:   # charles con repiques
                if st in(6,14) and S.R.random()<.45:
                    k=3 if S.R.random()<.5 else 4
                    for j in range(k): S.m(b+st*.25+j*.5/k,hh,.5+.5*j/k,pan=.25)
                    st+=2;continue
                S.m(b+st*.25,hh,(1,.45,.8,.45)[st%4],pan=.25 if st%8 else -.1);st+=1 if s in(2,5) else 2
            if i%4==1: S.m(b+3.5,oh,pan=-.3,rev=.2)
        if i%8==7: S.m(b+2,spi('ambi_swoosh',1,.18),rev=.4)
        if i%16==8: S.m(b,spi('misc_cineboom',1,.35,3),rev=.2)
    for s in(0,1,2,4,5): melo(bl,s*32+ (16 if s==0 else 0),rep([prog[(i//2)%len(prog)] if len(prog)<=4 else prog[i%len(prog)] for i in range(8)],4 if s==0 else 8),mel,key,esc,5,84,.9)
    melo(l2,3*32,[prog[(i//2)%len(prog)] if len(prog)<=4 else prog[i%len(prog)] for i in range(8)],[mel[0]],key,esc,6,70)
    S.end=n*4;sinte(S,sb,'sub',dr=2.2,dec=.7);sinte(S,pd,'pad',cut=cut);sinte(S,bl,inst[0],**({'i':inst[1]} if inst[0]=='fm' else {'cut':2200}));return S
def triphop(nom,bpm,prog,key,esc,mel,seed,lead=27):
    S=Tema(nom,bpm,sw=.03,seed=seed,rev=2.6,damp=4000,lufs=-16.5);ep=S.t(4,g=.8,rev=.35,dly=.15,fx=lambda y:coro(cinta(y)));bs=S.t(32,g=1.4,rev=.05,fx=lambda y:eq(lp(np.tanh(y*4),1500),'ls',80,3));ld=S.t(lead,g=.65,rev=.7,dly=.6,pan=.25,fx=lambda y:y*(1+.55*np.sin(2*np.pi*5.2*np.arange(len(y))/SR))[:,None].astype(np.float32));st=S.t(48,g=.55,rev=.6);pd=S.t(g=.4,rev=.5);n=48;pv=None
    kk=lp(spi('drum_heavy_kick',.85,.6),3000);sn=lp(spi('drum_snare_hard',.82,.36),6500);hh=lp(spi('drum_cymbal_closed',.9,.15),6500);gh=lp(spi('drum_snare_soft',.8,.12),5000);rd=lp(spi('drum_cymbal_soft',.9,.13),6000)
    for i in range(n):
        b=i*4;c=prog[i%len(prog)];s=i//8;pv=voz(c,53,4,pv);ep.c(b,2.4,pv,72,.02);ep.c(b+2.75,.9,pv[1:],60,.02);r=ch(c)[2]+36-(12 if ch(c)[2]>6 else 0)
        if s:
            for p,d,o in((0,1.6,0),(1.75,.3,0),(2.25,1,7),(3.5,.4,12)): bs.n(b+p,d,r+o,96)
        if s in(1,2,3,5,6):
            for p,_ in R16('x..x......x.....' if i%2 else 'x.........x..x..'): S.m(b+p*.25,kk,rev=.05)
            for p in(4,12): S.m(b+p*.25,sn,rev=.25)
            for p in(7,9,15): S.m(b+p*.25,gh,.5+.6*S.R.random(),rev=.15)
            for p in range(0,16,2): S.m(b+p*.25,hh,.6+.5*(p%4==0),pan=.2)
        if i%8==0: S.m(b,rd,rev=.4)
        if s in(2,3,5,6): st.c(b,3.9,[x+12 for x in pv[1:]],56)
        pd.c(b,4,[x-12 for x in pv[:2]],50)
    for s in(1,2,4,5): melo(ld,s*32,rep(prog,8),mel,key,esc,5 if s!=4 else 4,78)
    vh=spi('vinyl_hiss',1,.06);L=len(vh)/SR*bpm/60;t=0
    while t<n*4: S.m(t,vh);t+=L*.97
    S.end=n*4;sinte(S,pd,'pad',cut=700);return S
# ---------- cumbia y cuarteto ----------
def cumbia(nom,bpm,pA,pB,key,esc,mA,mB,seed,lead='lead',l2=21,rebaj=0,bars=48,coros=None):
    S=Tema(nom,bpm,seed=seed,rev=1.5,lufs=-15,bright=1);bs=S.t(33 if not rebaj else 38,g=1.45,rev=.02,fx=lambda y:eq(lp(y,2200),'ls',100,3));kb=S.t(16,g=.5,rev=.15,pan=-.3,fx=coro);gt=S.t(27,g=.42,rev=.2,pan=.45);pc=S.t(0,kit=True,g=1.35,rev=.12);ac=S.t(l2,g=.62,rev=.25,dly=.12,pan=.12);ld=S.t(g=.62,rev=.3,dly=.28,pan=-.08) if lead in SY else S.t(lead,g=.75,rev=.35,dly=.25)
    kk=spi('bd_haus',1,.42,.25);n=bars
    for i in range(n):
        b=i*4;s=i//8;B=s in(2,5);p=(pB if B else pA);c=p[i%len(p)];r=ch(c)[2]+36-(12 if ch(c)[2]>7 else 0);v=voz(c,60)
        brk=s==4 and i%8<4
        # güira arrastrada, congas, timbaleta y campana
        for q in range(4):
            pc.n(b+q,.4,74,88);pc.n(b+q+.5,.1,73,74);pc.n(b+q+.75,.1,73,64)
        if not brk or 1:
            for q in(0,2): pc.n(b+q,.2,62,70);pc.n(b+q+1,.3,63,96);pc.n(b+q+1.5,.3,63,88);pc.n(b+q+.5,.2,62,58)
            pc.n(b+3.5,.3,64,92)
        if not brk:
            for q in(0,2): S.m(b+q,kk);S.kicks.append(b+q)
            for q in range(4): pc.n(b+q,.2,56,60 if not B else 82)
            if B:
                for q in(1.5,2.5,3.5): pc.n(b+q,.2,56,64)
            bs.n(b,.95,r,104);bs.n(b+2,.7,r+7 if r+7<48 else r-5,98);bs.n(b+3,.8,r+(12 if i%2 else 0),98)
        for q in range(4): kb.c(b+q+.5,.28,v,76);gt.c(b+q+.5,.16,[x+12 for x in v],70,.008)
        if i%8==7: [pc.n(b+2+j*.25,.2,65+(j%2),84+j*4) for j in range(8)]
        if i%8==0: pc.n(b,1,CR if i else 55,92)
        if s==1 or s==6 or brk: pass
    for s in range(n//8):
        P=[(pB if s in(2,5) else pA)[i%len(pA)] for i in range(8)]
        if s in(0,3,6): melo(ld,s*32,P,mA,key,esc,5,92)
        if s in(1,4): melo(ac,s*32,P,mA,key,esc,5,92)
        if s in(2,5): melo(ld,s*32,P,mB,key,esc,5,94);melo(ac,s*32,P,[[(x,d,g+2) for x,d,g in m] for m in mB],key,esc,5,80)
    S.end=n*4;pc.n(S.end-.01,1,CR,95)
    if lead in SY: sinte(S,ld,lead,**({'cut':3200,'sq':.55,'vib':6.2} if lead=='lead' else {}))
    if rebaj: S.drive=1.15
    return S
def cuarteto(nom,bpm,pA,pB,key,esc,mA,mB,seed,lead=21,l2=40,brass=1,bars=80):
    S=Tema(nom,bpm,seed=seed,rev=1.3,lufs=-14.5,bright=1.5);bs=S.t(33,g=1.45,rev=.02,fx=lambda y:eq(y,'ls',100,3));pl=S.t(1,g=.8,rev=.12,pan=-.2);pr=S.t(1,g=.72,rev=.15,pan=.25);pc=S.t(0,kit=True,g=1.5,rev=.1);ac=S.t(lead,g=.78,rev=.2,pan=.05,dly=.08);vi=S.t(l2,g=.55,rev=.4,pan=.3);br=S.t(61,g=.6,rev=.22,pan=-.3);tp=S.t(56,g=.5,rev=.3,pan=-.15);kk=spi('bd_haus',1.05,.38,.2)
    for i in range(bars):
        b=i*4;s=i//8;B=s in(2,3,6,7,9);p=(pB if B else pA);c=p[i%len(p)];r=ch(c)[2]+36-(12 if ch(c)[2]>7 else 0);v=voz(c,59);f5=r+7 if r+7<47 else r-5
        crt=s==5 and i%8<4
        # el tunga-tunga: bajo en 1 y 3, acorde de piano en 2 y 4
        bs.n(b,.85,r,108);bs.n(b+2,.85,f5,102);pl.c(b,.5,[r+12,r+24],82);pl.c(b+2,.5,[f5+12],78)
        for q in(1,3): pr.c(b+q,.42,[*v,v[0]+12],94)
        if i%2 and not crt: bs.n(b+3.5,.4,r+(2 if esc!='min' else 3),84)
        for q in range(8): pc.n(b+q*.5,.2,73 if q%2 else 74,84 if q%2==0 else 66)
        for q in(1,3): pc.n(b+q,.25,63,92);pc.n(b+q+.5,.2,63,82)
        for q in(0,2): pc.n(b+q,.2,64,80)
        if not crt:
            for q in(0,2): S.m(b+q,kk)
            for q in(1,3): pc.n(b+q,.1,40,62)
            if B: [pc.n(b+q,.2,56,84) for q in range(4)];[pc.n(b+q+.5,.2,56,58) for q in range(4)]
            else: [pc.n(b+q,.2,76,60) for q in(0,1.5,3)]
        if i%8==7: [pc.n(b+1+j*.25,.2,(66,65)[j%3==0],80+j*3) for j in range(12)]
        if i%8==0: pc.n(b,1,CR,96)
        if brass and B and i%2==1: br.c(b+2.5,.35,v,104);br.c(b+3,.3,v,98);br.c(b+3.5,.4,[x+12 for x in v[:1]]+v[1:],106)
    for s in range(bars//8):
        P=[(pB if s in(2,3,6,7,9) else pA)[i%len(pA)] for i in range(8)]
        if s in(0,4,8): melo(ac,s*32,P,mA,key,esc,5,98,.9)
        if s in(1,5): melo(vi,s*32,P,mA,key,esc,5,92,1);
        if s in(2,3,6,7,9): melo(ac,s*32,P,mB,key,esc,5,100,.92);melo(tp if s%2 else vi,s*32,P,[[(x,d,g+2) for x,d,g in m] for m in mB],key,esc,5,84,.92)
    S.end=bars*4;pc.n(S.end-.01,1,CR,100);return S
# ---------- tango, milonga, folclore ----------
def milonga(nom,bpm,pA,pB,key,mA,mB,seed,elec=0,bars=56):
    S=Tema(nom,bpm,seed=seed,rev=2,lufs=-16);bn=S.t(23,g=.9,rev=.35,pan=-.1,dly=.1 if elec else 0);pn=S.t(0,g=.8,rev=.22,pan=.2);cb=S.t(32,g=1.35,rev=.08);vl=S.t(40,g=.55,rev=.5,pan=.35);cu=S.t(48,g=.42,rev=.5);gt=S.t(24,g=.6,rev=.25,pan=-.35);pz=S.t(45,g=.45,rev=.4,pan=-.3);pd=S.t(g=.35,rev=.4)
    kk=spi('bd_ada',1,.42,.3);sn=lp(spi('elec_lo_snare',1,.2),6000);hh=spi('drum_cymbal_closed',1.1,.1,.06)
    for i in range(bars):
        b=i*4;s=i//8;B=s in(2,5);p=pB if B else pA;c=p[i%len(p)];r=ch(c)[2]+36-(12 if ch(c)[2]>7 else 0);v=voz(c,57)
        for q,o in((0,0),(1.5,7),(2,0),(3,7)): cb.n(b+q,.7,r+(o if r+o<50 else o-12),98 if q in(0,1.5) else 88)   # 3-3-2
        if s!=0 or i>3:
            for q in(.5,1.5,2.5,3): pn.c(b+q,.22,v,78 if q!=1.5 else 90)
        for q in(0,.75,1.5,2.25,3,3.5): gt.n(b+q,.6,v[int(q*4)%3]-0,74)
        if B: cu.c(b,3.9,v,64)
        if s in(3,6): [pz.n(b+q,.3,v[j%3]+12,76) for j,q in enumerate((0,.75,1.5,2,3,3.5))]
        if elec and s>0 and s!=4:
            for q in(0,1.5,3 if i%2 else 2.5): S.m(b+q,kk)
            S.kicks+= [b,b+1.5]
            for q in(1,3): S.m(b+q,sn,rev=.25)
            for q in range(16): S.m(b+q*.25,hh,(1,.4,.7,.4)[q%4],pan=.2)
            pd.c(b,4,[x-12 for x in v],60)
    for s in range(bars//8):
        P=[(pB if s in(2,5) else pA)[i%len(pA)] for i in range(8)]
        if s in(0,1,4,6): melo(bn,s*32,P,mA,key,'har',5,90,.85)
        if s in(2,5): melo(vl,s*32,P,mB,key,'har',5,88,1.02);melo(bn,s*32,P,[[(x,d,g-2) for x,d,g in m] for m in mB],key,'har',5,74)
        if s==3: melo(pn,s*32,P,mA,key,'har',5,88)
    S.end=bars*4;pn.c(S.end-4+3.5,.5,voz(pA[0],48,4),100);cb.n(S.end-.5,.5,ch(pA[0])[0]+24+(12 if ch(pA[0])[0]<4 else 0),100)
    if elec: sinte(S,pd,'pad',cut=900)
    return S
def chacarera(nom,bpm,pA,pB,key,esc,mA,mB,seed,bars=104):
    S=Tema(nom,bpm,seed=seed,rev=1.7,lufs=-16);g1=S.t(24,g=.85,rev=.18,pan=-.4,hum=.008);g2=S.t(25,g=.55,rev=.18,pan=.4,hum=.009);bo=S.t(0,kit=True,g=1.35,rev=.22,fx=lambda y:eq(lp(y,5000),'ls',110,5));cb=S.t(32,g=1,rev=.05);vi=S.t(40,g=.7,rev=.38,pan=.12);fl=S.t(75,g=.6,rev=.45,dly=.12,pan=-.12);ch_=S.t(25,g=.5,rev=.25,pan=.2,oct=1)
    for i in range(bars):
        b=i*3;s=i//8;B=s in(3,7,11);p=pB if B else pA;c=p[i%len(p)];v=voz(c,52,5);r=ch(c)[2]+36
        for q,x in((0,37),(.5,37),(1,41),(1.5,37),(2,41),(2.5,37)): bo.n(b+q,.2,x,(76 if x==37 else 112) if q not in(.5,1.5) else 54)
        if s==0 and i<4: g1.c(b,.9,v,70,.02);[g1.n(b+q,.5,v[j],72) for j,q in enumerate((1,1.5,2,2.5))];continue
        for q,vel,dn in((0,84,1),(.5,58,0),(1,96,1),(1.5,60,0),(2,92,1),(2.5,66,0)):   # rasguido
            w=v if dn else v[::-1];g1.c(b+q,.42 if q!=1 else .2,w,vel,.011);g2.c(b+q,.3,[x+12 for x in w[:4]],vel-10,.009)
        cb.n(b+1,.8,r+7 if r+7<48 else r-5,92);cb.n(b+2,.8,r,98)
    for s in range(1,bars//8):
        P=[(pB if s in(3,7,11) else pA)[i%len(pA)] for i in range(8)];w=(vi,vi,fl,vi,fl,vi,vi,vi,fl,vi,fl,vi,vi)[s];melo(w,s*24,P,mB if s in(3,7,11) else mA,key,esc,5,92,.93,bar=3)
        if s in(3,7,6,11): melo(fl if w is vi else vi,s*24,P,[[(x,d,g+2) for x,d,g in m] for m in (mB if s!=6 else mA)],key,esc,5,72,.93,bar=3)
    S.end=bars*3;g1.c(S.end-1,1,voz(pA[0],52,5),110,.01);bo.n(S.end-1,.3,41,120);return S
def folk(nom,bpm,prog,pB,key,esc,mel,seed,lead=73,bossa=0,bars=48):
    S=Tema(nom,bpm,seed=seed,rev=2.2,lufs=-17);g=S.t(24,g=1,rev=.25,pan=-.15,hum=.01);e=S.t(4 if bossa else 25,g=.5,rev=.3,pan=.35);cb=S.t(32,g=1,rev=.06);ld=S.t(lead,g=.68,rev=.5,dly=.2,pan=.1);st=S.t(48,g=.42,rev=.6);pc=S.t(40,kit=True,g=.8,rev=.2);pv=None
    for i in range(bars):
        b=i*4;s=i//8;P=pB if s in(3,) else prog;c=P[i%len(P)];pv=voz(c,52,4,pv);r=ch(c)[2]+36-(12 if ch(c)[2]>7 else 0)
        if bossa:
            for q in(0,1.5,3) if i%2==0 else (.5,2,3.5): g.c(b+q,.7,pv,78,.01)
            for q,o in((0,0),(1.5,7),(2,7),(3.5,0)): cb.n(b+q,.6,r+(o if r+o<49 else o-12),90)
            if s:
                for q in range(8): pc.n(b+q*.5,.1,82,58 if q%2 else 72)
                for q in(0,1.5,3,5,6.5) if i%2==0 else (): pc.n(b+q,.1,37,66)
                pc.n(b,.1,36,60);pc.n(b+2,.1,36,54)
        else:
            for j,q in enumerate((0,.5,1,1.5,2,2.5,3,3.5)): g.n(b+q,1.4,(pv[0]-12 if j in(0,4) else pv[(1,2,3,1,2,3,2)[j-1]]),84 if j%4==0 else 68)
            if s: cb.n(b,1.8,r,88);cb.n(b+2,1.7,r+7 if r+7<48 else r-5,80)
            if s>1: e.c(b,2,[x+12 for x in pv[1:]],52,.05);pc.n(b+1,.2,38,46);pc.n(b+3,.2,38,50);pc.n(b,.1,36,60);[pc.n(b+q*.5,.1,42,40) for q in range(8)]
        if s in(2,3,5): st.c(b,3.9,[x+12 for x in pv[:3]],54)
        if bossa and s%2: e.c(b+.5,2,[x+12 for x in pv[1:]],54,.02)
    for s in range(1,bars//8):
        if s!=4: melo(ld,s*32,rep(pB if s==3 else prog,8),mel,key,esc,5,82)
        else: melo(e,s*32,rep(prog,8),mel,key,esc,5,74)
    S.end=bars*4;g.c(S.end-.02,2,voz(prog[0],48,4),80,.03);return S
# ---------- electrónica ----------
def club(nom,bpm,prog,key,esc,arp,mel,seed,kind='house',bars=72):
    S=Tema(nom,bpm,seed=seed,rev=2,lufs=-14.5,drive=1.15,bright=1);hd=kind in('techno','hard');bs=S.t(g=1.15,rev=0);ar=S.t(g=.5,rev=.35,dly=.4,pan=.15);pd=S.t(g=.62,rev=.4);sb=S.t(g=1.0,rev=0);ld=S.t(g=.5,rev=.4,dly=.4,pan=-.1);st=S.t(0 if kind=='house' else 4,g=.62,rev=.28,dly=.15)
    for x,p in((bs,.75),(ar,.35),(pd,.75),(sb,.9),(st,.4),(ld,.25)): x.pump=p
    kk=spi({'house':'bd_haus','techno':'bd_tek','hard':'bd_klub','electro':'bd_fat'}[kind],1,.62,.4);cp=spi('sn_dolf',1.1,.3);hh=spi('drum_cymbal_closed',1.2,.14,.07);oh=spi('drum_cymbal_open',1.15,.17,.22);sh=spi('elec_tick',1,.1);rs=spi('elec_wood',1.1,.16);cr=spi('drum_cymbal_hard',1,.2);sw=spi('ambi_swoosh',1,.3);cj=spi('perc_snap',1.2,.2)
    for i in range(bars):
        b=i*4;s=i//8;c=prog[i%len(prog)];r=ch(c)[2]+36-(12 if ch(c)[2]>5 else 0);v=voz(c,57,3);dn=s==4;K=s not in(4,) and not(i%8==7 and s in(1,3,6));ks=(0,1,2,3) if kind!='electro' else ((0,1.5,2.5) if i%2 else (0,.75,2.5))
        if K:
            for q in ks: S.m(b+q,kk);S.kicks.append(b+q)
        elif dn: S.kicks+= []
        if s>0 and not dn:
            for q in range(4): S.m(b+q+.5,oh,.9,pan=.1)
            for q in(1,3): S.m(b+q,cp,rev=.18)
        if s>1 or dn:
            for q in range(16): S.m(b+q*.25,hh,(.5,.35,.9,.4)[q%4],pan=.25)
            for q in(.75,2.25,3.5): S.m(b+q,rs,pan=-.4,dly=.25)
        if s>0 and not dn:
            if kind=='house': [bs.n(b+q,d,r+o,100) for q,d,o in((.5,.4,0),(.75,.2,0),(1.5,.35,12),(2.5,.4,0),(2.75,.2,7),(3.5,.4,10 if esc!='maj' else 9))]
            elif kind=='electro': [bs.n(b+q,.2,r+o,104) for q,o in((0,0),(.5,0),(.75,12),(1.5,0),(2,0),(2.5,12),(3,3),(3.5,0))]
            else: [bs.n(b+q*.25,.2,r+(12 if q%8==6 else 0),104 if q%4==2 else 88) for q in range(16) if q%4]
        sb.n(b,3.9,r-(0 if r<34 else 12)+0,60) if s>0 else 0
        if s in(2,3,4,6,7): pd.c(b,4,[*v,v[0]+12],78)
        if kind=='house' and s in(1,2,3,5,6,7): st.c(b+.75,.3,[x+12 for x in v],84);st.c(b+2.25,.3,[x+12 for x in v],80);st.c(b+3.5,.25,[x+12 for x in v],74)
        A=arp[i%len(arp)]
        for q,g in enumerate(A):
            if g is not None: melo(ar,b,[c],[[(q*16//len(A),1.2,g)]],key,esc,5,60+int(35*min(1,(i%16)/12)))
        if i%8==0 and i: S.m(b,cr,rev=.3)
        if i%8==7: S.m(b,sw,rev=.3);[S.m(b+2+q*.125*(2 if q<8 else 1) if 0 else b+2+q*.125,cp,.25+.05*q) for q in range(16)] if s in(4,) else 0
    for s in(3,4,6,7): melo(ld,s*32,rep(prog,8),mel,key,esc,5,84)
    S.end=bars*4;sinte(S,bs,'acid' if hd else 'bajo',**({'cut':380,'q':6} if hd else {'cut':500,'env':1500}));sinte(S,ar,'pluck',cut=3200 if not hd else 4500);sinte(S,pd,'pad',cut=1700,at=.12);sinte(S,sb,'sub',dr=1.2,dec=3);sinte(S,ld,'lead',cut=2400);return S
def dnb(nom,bpm,prog,key,esc,mel,seed,bars=88,gtr=0):
    S=Tema(nom,bpm,seed=seed,rev=1.6,lufs=-14,drive=1.3,bright=1);bs=S.t(g=1.25,rev=.02,fx=lambda y:np.tanh(y*2.5)*.6);sb=S.t(g=1.1,rev=0);pd=S.t(g=.55,rev=.5);ld=S.t(g=.55,rev=.4,dly=.4);st=S.t(44,g=.5,rev=.4);gl=[S.t(28,fx=ampli(18),pan=p,g=.62,rev=.05) for p in(-.8,.8)];go=[S.t(27,fx=ampli(20),pan=p,g=.6,rev=.08) for p in(-.8,.8)]
    kk=spi('bd_gas',1.1,.6,.22);sn=spi('drum_snare_hard',1.15,.5,.3);s2=spi('sn_dolf',1.2,.26);gh=spi('drum_snare_soft',1.2,.18,.2);hh=spi('drum_cymbal_closed',1.3,.16,.08);rd=spi('drum_cymbal_soft',1.2,.1,.4);cr=spi('drum_cymbal_hard',1,.26);sr=spi('ambi_swoosh',1,.3)
    for i in range(bars):
        b=i*4;s=i//8;c=prog[(i//2)%len(prog)];r=ch(c)[0]+36-(12 if ch(c)[0]>4 else 0);v=voz(c,57);X=s in(2,3,4,7,8,9);st.c(b,3.9,v,58) if s in(0,1,5,6) else 0;pd.c(b,4,v,66)
        if s>0 and s!=5:
            for q in((0,2.5) if i%2==0 else (0,1.25,2.5)): S.m(b+q,kk)
            for q in(1,3): S.m(b+q,sn,rev=.1);S.m(b+q,s2,rev=.1)
            for q in(1.75,2.25,3.75) if i%2 else (1.75,3.5): S.m(b+q,gh,pan=-.15)
            for q in range(8): S.m(b+q*.5,hh,.7+.4*(q%2),pan=.2);
            for q in range(4): S.m(b+q+.5,rd,pan=-.25) if X else 0
            if i%8==7: [S.m(b+2+q*.25,sn,.5+.06*q,rev=.1) for q in range(8)]
        if X:
            for q,d,o in((0,.7,0),(.75,.7,0),(1.5,.4,3),(2,.4,0),(2.5,.9,-2 if i%2 else 0),(3.5,.4,5)): bs.n(b+q,d,r+o,108)
            if gtr:
                for g,g2 in zip(gl,go):
                    for q in(0,.5,.75,1.5,2,2.5,3,3.25): g.c(b+q,.18,[r+12,r+19],110)
                    if i%4==3: g2.c(b+3.5,.5,pw(r+15),112)
        elif s: sb.n(b,1.9,r,90);sb.n(b+2.5,1.3,r,86)
        if i%8==0 and i: S.m(b,cr,rev=.2)
        if i%8==7 and s in(1,6): S.m(b,sr,rev=.3)
    P=[prog[(i//2)%len(prog)] for i in range(8)]
    for s in(1,3,4,6,8,9): melo(ld,s*32,P,mel,key,esc,5,88)
    S.end=bars*4;sinte(S,bs,'acid',cut=300,q=3.5,env=1500);sinte(S,sb,'sub',dr=1.4,dec=2);sinte(S,pd,'pad',cut=1200);sinte(S,ld,'lead',cut=3000,sq=.3);return S
# ---------- rock ----------
def rock(nom,bpm,pI,pV,pC,key,esc,mel,seed,punk=0,ston=0,bars=None):
    S=Tema(nom,bpm,seed=seed,rev=1.3,lufs=-14.5,drive=1.2);G=[S.t(27,fx=ampli(11 if not ston else 24,0,4800 if not ston else 3400),pan=p,rev=.07,g=.85,hum=.008) for p in(-.85,.85)];PM=[S.t(28,fx=ampli(12),pan=p,rev=.05,g=.7) for p in(-.8,.8)];ag=S.t(27,g=.55,rev=.35,dly=.25,fx=coro,pan=.2);bs=S.t(34,g=1.2,rev=.02,fx=lambda y:np.tanh(y*4)*.6);dr=S.t(16 if not punk else 0,kit=True,g=1.75,rev=.14,fx=lambda y:comp(y,-16,3,.006,.1,3));ld=S.t(29,g=.6,rev=.35,dly=.3,fx=ampli(7,1.5,5200),pan=-.05);b=0
    def gol(b,c,pat,v=108,tr=G):
        r=ch(c)[0]+40;r=r-12 if r>47 else r
        for p,x in R16(pat):
            for g in tr: g.c(b+p*.25,(.23 if tr is PM else .24 if punk else .48)*(1 if x=='x' else 3.2),pw(r) if tr is G else [r,r+7],v)
    def baj(b,c,pat='x.x.x.x.x.x.x.x.'):
        r=ch(c)[0]+28;r=r+12 if r<28 else r;r=r-12 if r>39 else r
        for p,_ in R16(pat): bs.n(b+p*.25,.23 if 'xx' in pat else .45,r,104)
    Dv={36:'x.......x.x.....',38:'....x.......x...',42:'x.x.x.x.x.x.x.x.'} if not punk else {36:'x...x...x...x...',38:'..x...x...x...x.',42:'x.x.x.x.x.x.x.x.'};Dc={36:'x.....x.x.x.....',38:'....x.......x...',46:'x...x...x...x...',CR:'x...............'} if not punk else {36:'x..xx...x..xx...',38:'..x...x...x...x.',CH:'x.x.x.x.x.x.x.x.'}
    F={38:'x.xxx.xxxxxxxxxx',36:'x...x...x...x...'};bl=lambda i,n,D:F if i==n-1 else D
    def intro(n):
        nonlocal b
        for i in range(n):
            c=pI[i%len(pI)]
            if i<n//2: v=voz(c,52,4);[ag.n(b+j*.5,.9,v[(0,2,3,1,2,3,1,2)[j]],82) for j in range(8)];S.bat(dr,b,{42:'x...x...x...x...'})
            else: gol(b,c,'x..x..x.x..x..x.' if not ston else 'X.....x.x..x....');baj(b,c);S.bat(dr,b,bl(i,n,Dc))
            b+=4
    def ver(n):
        nonlocal b
        for i in range(n):
            c=pV[i%len(pV)];gol(b,c,'x.x.x.x.x.x.x.x.',96,PM);baj(b,c);S.bat(dr,b,bl(i,n,Dv));v=voz(c,55,4)
            if i%2: [ag.n(b+2+j*.5,.7,v[j]+12,74) for j in range(4)]
            b+=4
    def cor(n,m=1):
        nonlocal b
        if m: melo(ld,b,rep(pC,n),mel,key,esc,5 if not ston else 4,100)
        for i in range(n): c=pC[i%len(pC)];gol(b,c,'x.xxx.xxx.xxx.xx' if punk else 'x..x..x.x.x.x.x.' if not ston else 'X.....x...x.x...',114);baj(b,c,'xxxxxxxxxxxxxxxx' if punk else 'x.x.x.x.x.x.x.x.');S.bat(dr,b,bl(i,n,Dc));v=voz(c,57,4);[ag.n(b+j*.5,.5,v[j%4]+12,70) for j in range(8)];b+=4
    k=2 if punk else 1
    intro(4*k);ver(8*k);cor(8*k);ver(4*k);cor(8*k)
    for i in range(4*k):   # puente
        c=pI[i%len(pI)];baj(b,c);v=voz(c,52,4);[ag.n(b+j*.5,1,v[(0,2,3,1,2,3,1,2)[j]]+12,84) for j in range(8)];S.bat(dr,b,bl(i,4*k,{36:'x...x...x...x...',45:'..o...o...o...o.'}));b+=4
    cor(8*k)
    for g in G: g.c(b,3.6,pw((lambda r:r-12 if r>47 else r)(ch(pC[0])[0]+40)),120)
    bs.n(b,3.5,(lambda r:r+12 if r<28 else r)(ch(pC[0])[0]+28),110);dr.n(b,2,CR,120);dr.n(b,.5,36,120);S.end=b+4;return S
# ---------- jefes y raids ----------
def epico(nom,bpm,prog,key,esc,mel,seed,gt=1,elec=1,bars=56):
    S=Tema(nom,bpm,seed=seed,rev=2.8,lufs=-14.5,drive=1.25);co=S.t(52,g=.75,rev=.6);st=S.t(48,g=.7,rev=.35,pan=-.2);sc=S.t(42,g=.75,rev=.2,pan=.25);br=S.t(57,g=.7,rev=.4,pan=.1);hn=S.t(60,g=.65,rev=.5,pan=-.15);tk=S.t(116,g=1.1,rev=.35);dr=S.t(48,kit=True,g=1.1,rev=.35);rk=S.t(16,kit=True,g=1.4,rev=.12);gl=[S.t(28,fx=ampli(20),pan=p,g=.75,rev=.05) for p in(-.85,.85)];go=[S.t(27,fx=ampli(22),pan=p,g=.72,rev=.08) for p in(-.85,.85)];sb=S.t(g=1.15,rev=0);bd=S.t(23,g=.7,rev=.4,dly=.2)
    im=spi('perc_impact1',.8,.4);bm=spi('misc_cineboom',1,.55,3.5);ind=spi('elec_fuzz_tom',.7,.35)
    for i in range(bars):
        b=i*4;s=i//8;c=prog[i%len(prog)];r=ch(c)[0]+36;r=r-12 if r>44 else r;v=voz(c,55);F=s in(1,2,4,5,6)
        for q in range(8): sc.n(b+q*.5,.35,r+12+(0 if q%4 else 0)+(7 if q in(3,6) else 0),92 if q%4==0 else 74);sc.n(b+q*.5+.25,.2,r+12,66)
        if s in(0,2,3,5,6): co.c(b,3.95,[v[0],v[1],v[2],v[0]+12],84 if F else 64)
        for q in(0,1.5,2.5,3,3.5) if F else (0,2.5): tk.n(b+q,.5,48+(5 if q==3 else 0),112 if q==0 else 92)
        sb.n(b,3.8,r-12 if r>=36 else r,80)
        if F:
            if elec: S.bat(rk,b,{36:'x..x..x.x..x..x.' if s!=5 else 'xxxxxxxxxxxxxxxx',38:'....x.......x...',CH:'x...x...x...x...'} if i%8!=7 else {38:'x.x.x.x.xxxxxxxx',36:'x...x...x...x...'})
            else: S.m(b+1,ind,rev=.3);S.m(b+3,ind,rev=.3)
            if gt:
                for g,g2 in zip(gl,go):
                    for q in(0,.25,.75,1.5,1.75,2.25,3,3.25): g.c(b+q,.18,[r+4-4,r+7],114)
                    g2.c(b+2.5,.45,pw(r+(1 if i%4==3 else 3)),112);g2.c(b+3.5,.45,pw(r+(0 if i%4!=3 else 6)),112)
        if s in(2,6): br.c(b,1.4,[r+12,r+19],108);br.c(b+1.5,.4,[r+12,r+19],100);br.c(b+2,1.8,[r+15,r+22] if i%2 else [r+12,r+19],108)
        if i%8==0: S.m(b,bm,rev=.3);rk.n(b,2,CR,110) if i else 0
        if i%4==3 and F: S.m(b+3,im,rev=.3)
    for s in range(bars//8):
        P=[prog[i%len(prog)] for i in range(8)]
        if s in(1,3): melo(bd if s==3 else hn,s*32,P,mel,key,esc,4,96)
        if s in(2,5,6): melo(hn,s*32,P,mel,key,esc,4,104);melo(st,s*32,P,mel,key,esc,5,98)
        if s in(0,): melo(bd,s*32,P,[mel[0]],key,esc,4,72)
    S.end=bars*4;S.m(S.end-.02,bm,rev=.4);sinte(S,sb,'sub',dr=1.8,dec=3);return S
# ---------- la lista ----------
M=lambda *a:[list(x) for x in a]
LISTA={
'docta':lambda:epico('La Docta',88,['Dm','Bb','Gm','A7'],'D','har',M([(0,6,0),(6,2,1),(8,8,2)],[(0,4,4),(4,4,3),(8,8,2)],[(0,6,2),(6,2,3),(8,4,4),(12,4,5)],[(0,12,4)]),1,gt=0,elec=1,bars=48),
'vereda':lambda:raprock('Vereda Rota',94,'E2',[[(0,2,0,0),(2,1,0,0),(3,2,3,1),(6,1,0,0),(7,1,0,0),(8,2,5,1),(10,2,3,1),(13,3,1,1)],[(0,2,0,0),(2,1,0,0),(3,2,3,1),(6,1,0,0),(7,1,0,0),(8,2,6,1),(10,2,5,1),(12,4,3,1)]],[[(0,6,0,1),(6,2,3,1),(8,6,5,1),(14,2,3,1)],[(0,6,-2,1),(6,2,0,1),(8,8,1,1)]],['Em','C','Am','B7'],2,'E','min',M([(0,6,4),(6,2,3),(8,8,2)],[(0,4,2),(4,4,3),(8,8,4)])),
'contra':lambda:raprock('Contramano',106,'D2',[[(0,1,0,0),(1,1,0,0),(3,1,0,0),(4,2,0,1),(7,1,0,0),(8,1,0,0),(10,2,3,1),(12,2,1,1),(14,1,0,0)],[(0,1,0,0),(1,1,0,0),(3,1,0,0),(4,2,0,1),(7,1,0,0),(8,1,0,0),(10,2,6,1),(12,4,5,1)]],[[(0,4,0,1),(4,4,3,1),(8,4,5,1),(12,4,7,1)],[(0,4,8,1),(4,4,7,1),(8,8,1,1)]],['Dm','Bb','Gm','A7'],3,'D','min',M([(0,3,0),(3,3,2),(6,10,4)],[(0,3,5),(3,3,4),(6,4,2),(12,4,1)])),
'persecu':lambda:raprock('Barrio Bravo',88,'C#2',[[(0,3,0,1),(3,1,0,0),(4,1,0,0),(6,2,-2,1),(8,1,0,0),(9,1,0,0),(11,2,3,1),(14,2,1,1)],[(0,3,0,1),(3,1,0,0),(4,1,0,0),(6,2,-2,1),(8,4,6,1),(12,4,5,1)]],[[(0,8,0,1),(8,8,-4,1)],[(0,8,-2,1),(8,4,3,1),(12,4,1,1)]],['C#m','A','F#m','G#7'],4,'C#','min',M([(0,2,4),(2,2,4),(4,4,5),(8,8,4)],[(0,2,2),(2,2,2),(4,4,3),(8,8,1)])),
'hormigon':lambda:boombap('Hormigón',88,['Am7','Fmaj7','Dm7','E7'],'A','min',M([(0,2,4),(2,2,2),(4,6,3),(12,2,2),(14,2,1)],[(0,8,0),(10,2,1),(12,4,2)]),5,inst=0,lead=68,hits=1.5),
'colon':lambda:boombap('Esquina Colón',94,['Gm9','Gm9','Ebmaj7','D7'],'G','min',M([(2,2,0),(4,2,2),(6,2,4),(8,6,3)],[(2,2,4),(4,2,3),(6,2,2),(8,4,1),(14,2,0)]),4,inst=4,lead=65,hits=2.5),
'siesta':lambda:boombap('Siesta en el Patio',78,['Dmaj9','Bm7','Em9','A7'],'D','maj',M([(0,3,2),(3,3,4),(6,6,3)],[(0,3,1),(3,3,2),(6,8,0)]),7,inst=24,lead=73,sw=.07,scr=0,lofi=1,bars=5),
'terraza':lambda:boombap('Terraza',82,['Fmaj7','Em7','Dm9','Cmaj7'],'C','maj',M([(0,4,4),(4,2,3),(6,6,2),(14,2,1)],[(0,6,2),(8,4,4),(12,4,3)]),8,inst=4,lead=11,sw=.06,scr=0,lofi=1,bars=5),
'pieza':lambda:boombap('Tu Pieza',72,['Am9','Dm9','Gm7','Cmaj7'],'A','dor',M([(0,4,2),(4,4,4),(8,8,3)],[(2,2,1),(4,4,2),(8,8,0)]),9,inst=26,lead=11,sw=.07,scr=0,lofi=1,bars=5),
'sodio':lambda:triphop('Sodio',80,['Dm9','Bbmaj7','Gm9','A7'],'D','min',M([(0,6,4),(8,2,3),(10,6,2)],[(0,4,0),(4,4,2),(8,8,1)]),10),
'lluvia':lambda:triphop('Llueve en La Cañada',74,['Cm9','Abmaj7','Fm9','G7'],'C','min',M([(0,8,2),(8,4,3),(12,4,4)],[(0,12,4)],[(0,4,5),(4,4,4),(8,8,2)],[(0,12,1)]),11,lead=11),
'kiosco':lambda:trap('Kiosco 24',140,['Fm','Db','Bbm','C7'],'F','har',M([(0,3,0),(3,3,2),(6,2,4),(8,3,3),(11,5,2)],[(0,3,4),(3,3,3),(6,2,2),(8,8,1)]),12,inst=('fm',4),lead=108),
'cañada':lambda:trap('Monoblock',134,['Em','C','Am','B7'],'E','har',M([(0,4,4),(4,4,2),(8,8,0)],[(0,4,3),(4,4,1),(8,8,2)]),13,inst=('pluck',0),lead=73,choir=1,cut=1000),
'peaje':lambda:trap('Peaje',146,['Gm','Eb','Bb','F'],'G','min',M([(0,2,0),(2,2,4),(4,4,2),(8,2,0),(10,2,4),(12,4,3)],[(0,2,2),(2,2,1),(4,8,0)]),14,inst=('fm',2),lead=75,cut=1800),
'tierra':lambda:cumbia('Cumbia de Tierra',94,['Am','Am','E7','E7','Dm','Am','E7','Am'],['F','G','C','Am','F','G','E7','E7'],'A','min',M([(0,3,0),(3,1,1),(4,2,2),(6,2,4),(8,3,2),(12,2,1),(14,2,0)],[(0,2,2),(2,2,1),(4,4,0),(8,2,2),(10,2,1),(12,4,0)]),M([(0,4,4),(4,2,3),(6,2,2),(8,6,2)],[(0,4,3),(4,2,2),(6,2,1),(8,8,0)]),15),
'suquia':lambda:cumbia('Suquía',98,['Em','D','C','B7','Em','D','B7','Em'],['G','D','Am','Em','C','D','B7','B7'],'E','min',M([(0,2,4),(2,2,2),(4,4,0),(8,2,2),(10,2,3),(12,4,4)],[(0,2,2),(2,2,0),(4,8,1)]),M([(0,6,4),(6,2,5),(8,4,4),(12,4,2)],[(0,6,3),(6,2,2),(8,8,0)]),16,lead=75,l2=105 if 0 else 21),
'rebajada':lambda:cumbia('Rebajada',76,['Cm','Cm','G7','G7','Fm','Cm','G7','Cm'],['Ab','Bb','Eb','Cm','Ab','Bb','G7','G7'],'C','min',M([(0,4,0),(4,2,2),(6,2,1),(8,6,0)],[(0,3,4),(3,3,3),(6,2,2),(8,8,1)]),M([(0,4,2),(4,4,4),(8,8,3)],[(0,4,3),(4,4,2),(8,8,1)]),17,rebaj=1,bars=40),
'baile':lambda:cuarteto('Baile en la Cuadra',156,['C','C','G7','G7','G7','G7','C','C'],['F','F','C','C','G7','G7','C','C7'],'C','maj',M([(0,2,2),(2,2,4),(4,2,4),(6,2,4),(8,2,5),(10,2,4),(12,4,2)],[(0,2,0),(2,2,2),(4,4,4),(8,8,2)]),M([(0,4,4),(4,4,4),(8,2,5),(10,2,4),(12,4,3)],[(0,4,2),(4,4,1),(8,8,0)]),18),
'tunga':lambda:cuarteto('Tunga de Madrugada',160,['Am','Am','E7','E7','E7','E7','Am','Am'],['Dm','Dm','Am','Am','E7','E7','Am','A7'],'A','min',M([(0,2,4),(2,2,3),(4,2,2),(6,2,1),(8,4,0),(12,4,2)],[(0,2,2),(2,2,1),(4,2,0),(6,2,-1),(8,8,0)]),M([(0,3,0),(3,3,2),(6,2,4),(8,4,3),(12,4,2)],[(0,6,4),(6,2,3),(8,8,2)]),19,lead=21,l2=40),
'sabado':lambda:cuarteto('Sábado en San Vicente',150,['G','Em','C','D7','G','Em','D7','G'],['C','D7','Bm','Em','C','D7','G','G7'],'G','maj',M([(0,4,2),(4,4,4),(8,4,3),(12,4,2)],[(0,4,1),(4,4,2),(8,8,0)]),M([(0,2,4),(2,2,4),(4,4,5),(8,4,4),(12,4,2)],[(0,6,3),(6,2,2),(8,8,1)]),20,lead=40,l2=21),
'sobremesa':lambda:milonga('Sobremesa',112,['Dm','Dm','A7','A7','A7','A7','Dm','Dm'],['Gm','Gm','Dm','Dm','Bb','A7','Dm','A7'],'D',M([(0,2,0),(2,1,1),(3,1,2),(4,4,4),(8,2,3),(10,2,2),(12,4,1)],[(0,3,2),(3,3,1),(6,2,0),(8,8,0)]),M([(0,8,4),(8,4,3),(12,4,2)],[(0,12,1)],[(0,8,2),(8,4,4),(12,4,3)],[(0,14,0)]),21),
'casona':lambda:milonga('La Casona',116,['Am','F','Dm','E7','Am','F','E7','Am'],['Dm','G7','C','F','Bm7b5','E7','Am','E7'],'A',M([(0,3,4),(3,3,3),(6,2,2),(8,3,1),(11,5,0)],[(0,3,2),(3,3,1),(6,2,0),(8,6,2)]),M([(0,6,2),(6,2,3),(8,8,4)],[(0,6,3),(6,2,2),(8,8,1)]),22,elec=1,bars=64),
'mate':lambda:chacarera('Mate Amargo',168,['Am','Am','E7','E7','E7','E7','Am','Am'],['F','G','C','C','F','E7','Am','Am'],'A','har',M([(0,2,4),(2,2,3),(4,2,2),(6,2,1),(8,4,2)],[(0,4,0),(4,2,1),(6,2,2),(8,4,0)]),M([(0,4,2),(4,4,4),(8,4,3)],[(0,2,3),(2,2,2),(4,8,1)]),23),
'sierras':lambda:folk('Camino a las Sierras',84,['G','D/F#','Em','C','G','D','C','G'],['Em','Bm','C','G','Am','D','G','D'],'G','maj',M([(0,4,2),(4,4,4),(8,8,3)],[(0,4,1),(4,4,2),(8,8,0)],[(0,6,4),(6,2,3),(8,8,2)],[(0,12,2)]),24,lead=75),
'parque':lambda:folk('Parque a la Tarde',122,['Dmaj7','Dmaj7','Em7','A7','Dmaj7','B7','Em7','A7'],['Gmaj7','Gm6','Dmaj7','B7','Em7','A7','Dmaj7','A7'],'D','maj',M([(2,4,4),(6,2,3),(8,8,2)],[(2,2,1),(4,4,3),(8,8,2)]),25,lead=73,bossa=1,bars=64),
'guemes':lambda:club('Güemes 4 AM',124,['Am7','Am7','Fmaj7','G'],'A','min',[[0,None,2,None,4,None,2,6,None,4,None,2,0,None,4,2]],M([(0,6,4),(6,2,3),(8,8,2)],[(0,6,2),(6,2,1),(8,8,0)]),26,'house'),
'persiana':lambda:club('Persiana Baja',116,['Cm7','Cm7','Abmaj7','Bb'],'C','min',[[0,2,None,4,None,2,4,None,6,None,4,2,None,0,2,None]],M([(0,3,2),(3,3,2),(6,4,4),(10,6,3)],[(0,3,1),(3,3,1),(6,4,2),(10,6,0)]),27,'electro',bars=64),
'after':lambda:club('After del Río',128,['Fm','Db','Ab','Eb'],'F','min',[[0,2,4,7,4,2,0,4,2,7,4,2,9,7,4,2]],M([(0,8,4),(8,4,5),(12,4,4)],[(0,12,2)],[(0,8,3),(8,8,4)],[(0,14,1)]),28,'techno'),
'led':lambda:club('Pantalla Led',142,['Em','Em','C','D'],'E','min',[[0,4,7,0,4,7,0,4,9,0,4,9,7,4,2,0]],M([(0,4,4),(4,4,2),(8,8,3)],[(0,4,2),(4,4,1),(8,8,0)]),29,'hard',bars=80),
'ladrillo':lambda:rock('Ladrillo Visto',188,['E5','C','G','D'],['E5','E5','C','D'],['G','D','E5','C'],'G','maj',M([(0,4,4),(4,4,4),(8,8,2)],[(0,4,1),(4,4,2),(8,8,0)]),30,punk=1),
'alta':lambda:rock('Alta Córdoba',122,['Am','F','C','G'],['Am','Am','F','G'],['F','C','G','Am'],'A','min',M([(0,6,4),(6,2,3),(8,8,2)],[(0,6,2),(6,2,3),(8,8,4)],[(0,4,1),(4,4,2),(8,8,3)],[(0,14,0)]),31),
'ruta':lambda:rock('Ruta 9',96,['D5','D5','F','G'],['D5','D5','D5','C'],['D5','F','C','G'],'D','dor',M([(0,4,0),(4,4,2),(8,8,3)],[(0,4,4),(4,4,3),(8,8,0)]),32,ston=1),
'liberada':lambda:epico('Zona Liberada',112,['Em','Em','C','B7'],'E','har',M([(0,4,0),(4,2,1),(6,2,2),(8,8,4)],[(0,4,3),(4,4,2),(8,8,1)]),33,gt=1),
'fondo':lambda:epico('El Fondo del Túnel',100,['Cm','Ab','Fm','G7'],'C','har',M([(0,8,4),(8,4,5),(12,4,4)],[(0,8,2),(8,8,1)]),34,gt=1),
'jefe':lambda:epico('Último Golpe',132,['Dm','Eb','Dm','A7'],'D','har',M([(0,2,0),(2,2,0),(4,4,2),(8,4,4),(12,4,3)],[(0,6,2),(6,2,1),(8,8,0)]),35,gt=1,bars=64),
'cobani':lambda:dnb('Cobani',172,['Dm','Bb','Gm','A'],'D','har',M([(0,4,4),(4,4,3),(8,8,2)],[(0,4,1),(4,4,2),(8,8,0)]),36,gtr=1),
'azotea':lambda:dnb('Azotea',168,['Am','F','C','G'],'A','min',M([(0,8,2),(8,4,3),(12,4,4)],[(0,12,4)],[(0,8,1),(8,8,2)],[(0,12,0)]),37),
'rin':lambda:raprock('Rincón Rojo',100,'E2',[[(0,1,0,0),(2,1,0,0),(3,1,0,0),(4,2,7,1),(6,2,6,1),(8,1,0,0),(10,1,0,0),(11,1,0,0),(12,2,3,1),(14,2,1,1)]],[[(0,4,0,1),(4,2,0,0),(6,2,0,0),(8,4,1,1),(12,4,3,1)]],['Em','F','Em','B7'],38,'E','fri',M([(0,2,0),(2,2,1),(4,4,2),(8,8,1)],[(0,8,4),(8,8,2)])),
}
if __name__=='__main__':
    import time;os.makedirs('/tmp/mus/wav',exist_ok=True);q=sys.argv[1:] or list(LISTA)
    for k in q:
        t=time.time();S=LISTA[k]();L,lu=S.mez(f'/tmp/mus/wav/{k}.wav');print(f'{k:10s} {S.nom:24s} {L:6.1f}s {lu:6.1f} LUFS  {time.time()-t:5.1f}s',flush=True)
