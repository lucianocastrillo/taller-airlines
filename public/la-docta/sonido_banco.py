# Banco de sonidos: grabaciones libres (ver CREDITOS_SONIDO.md) y sonidos hechos acá, en un solo archivo con sus marcas.
import subprocess,glob,json,random,os
from musica_estudio import *
import musica_temas as temas
X='/tmp/deb/x/';A=X+'oad/audio/';RE=X+'redeclipse-data/usr/share/games/redeclipse/data/sounds/';ST=X+'supertuxkart-data/usr/share/games/supertuxkart/data/sfx/';MT=X+'minetest-data/usr/share/games/minetest/games/minetest_game/mods/'
R=np.random.default_rng(3);tt=lambda s:np.arange(int(s*SR))/SR
def rd(f,rate=1):
    f=f if f.endswith('.ogg') or f.endswith('.flac') else f+'.ogg';x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(int(SR/rate)),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy();assert len(x),f;return np.nan_to_num(x)
def cut(x,L=9,th=.02,fo=.03,pre=.004):
    x=x-x.mean();p=np.abs(x);k=np.where(p>p.max()*th)[0];a=max(0,k[0]-int(pre*SR));b=min(len(x),k[-1]+int(.02*SR),a+int(L*SR));x=x[a:b].copy();n=min(len(x)//2,int(fo*SR));x[-n:]*=np.linspace(1,0,n)**1.3;m=min(len(x)//4,40);x[:m]*=np.linspace(0,1,m);return x
def nz(s): return R.normal(size=int(s*SR)).astype(np.float32)
def ev(s,a,d): t=tt(s);return np.clip(t/a,0,1)*np.exp(-np.maximum(0,t-a)/d)
def su(*L):
    n=max(len(x) for x in L);o=np.zeros(n)
    for x in L:o[:len(x)]+=x
    return o
def at(x,t): return np.concatenate([np.zeros(int(t*SR)),x])
def nm(x,g=1): return x/np.abs(x).max()*g
def bp(x,a,b): return hp(lp(x,b),a)
def ton(f0,f1,s,d,a=.002): t=tt(s);return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t/(d*.35)))/SR)*ev(s,a,d)
def metal(fs,s,d): t=tt(s);return sum(np.sin(2*np.pi*f*t+i)*np.exp(-t/(d/(1+i*.35)))/(1+i*.4) for i,f in enumerate(fs))
def eco(x,s=.35,g=.25,cort=4000): 
    n=int(s*SR);h=lp(nz(s),cort)*np.exp(-tt(s)/(s/5));h/=np.sqrt((h**2).sum());y=fftconvolve(np.concatenate([x,np.zeros(n)]),h)[:len(x)+n];return np.concatenate([x,np.zeros(n)])+y*g
B={}
def add(k,xs,g=1,**c): B.setdefault(k,[]);B[k]+=[(cut(np.asarray(x,np.float32),**c),g) for x in xs]
def G(p,n=99): L=sorted(glob.glob(p));return L[:n]
def pick(p,ix): L=sorted(glob.glob(p));return [L[i%len(L)] for i in ix]
# pasos
paso=dict(L=.26,th=.3,fo=.1,pre=.014)
add('p_vereda',[eq(rd(f),'hs',3000,3) for f in G(A+'actor/singlesteps/fs_rock?.ogg',6)],**paso)
add('p_asfalto',[su(lp(rd(f),2600),.5*nm(hp(rd(g),900),.4)) for f,g in zip(G(A+'actor/singlesteps/fs_rock?.ogg')[2:8],G(A+'actor/singlesteps/fs_sand?.ogg'))],**paso)
add('p_pasto',[rd(f) for f in G(A+'actor/singlesteps/fs_grass?.ogg',6)],**paso)
add('p_tierra',[rd(f) for f in G(A+'actor/singlesteps/fs_gravel?.ogg',6)],**paso)
add('p_madera',[rd(f) for f in G(A+'actor/singlesteps/fs_wood?.ogg')]+[rd(f,.9) for f in G(A+'actor/singlesteps/fs_wood?.ogg',2)],**paso)
add('p_metal',[rd(f) for f in G(MT+'default/sounds/default_metal_footstep.*.ogg')],**paso)
add('p_agua',[rd(f) for f in G(MT+'default/sounds/default_water_footstep.*.ogg')],L=.5,th=.25,fo=.2)
add('p_baldosa',[eq(rd(f),'hs',2500,5) for f in G(MT+'default/sounds/default_hard_footstep.*.ogg')],**paso)
add('patas',[hp(rd(f,1.5),500) for f in G(A+'actor/singlesteps/fs_rock?.ogg',4)],g=.5,L=.12,th=.3)
add('ropa',[bp(nz(.22),900,5200)*ev(.22,.05,.05)*(1+.6*np.sin(2*np.pi*r*tt(.22))) for r in(14,19,24,11)],g=.4)
add('caer',[su(nm(lp(rd(RE+f'player/land{k}'),3000)),.7*ton(120,48,.2,.07)) for k in('','2','3')],L=.4)
add('salto',[su(.8*bp(nz(.18),500,2600)*ev(.18,.03,.05),.5*nm(rd(f))) for f in G(A+'actor/singlesteps/fs_rock?.ogg',2)],L=.3)
add('rodar',[su(bp(nz(.45),300,2600)*ev(.45,.1,.12)*(1+.7*np.sin(2*np.pi*9*tt(.45))),at(.8*nm(rd(RE+'player/land2')),.12)) for _ in(1,2)],g=.8,L=.55)
# golpes
fl=pick(A+'attack/impact/fleshimp_*.ogg',(0,1,2,3,4,5));th=[RE+f'weapons/{k}' for k in('thud','thud2','thud3','thwack','thwack2','thwack3')]
add('golpe',[su(nm(rd(f),.9),nm(lp(rd(q,1.1),3800),.7)[:int(.2*SR)],.8*ton(190,62,.14,.05),.35*bp(nz(.05),1200,4500)*ev(.05,.001,.012)) for f,q in zip(fl,th)],L=.32)
add('leve',[su(nm(hp(rd(f,1.15),250),.8),.4*ton(260,120,.08,.03),.3*bp(nz(.04),1800,6000)*ev(.04,.001,.01)) for f in fl[:4]],g=.75,L=.2)
add('fuerte',[su(nm(rd(f,.82),.8),nm(lp(rd(q,.75),3000),.8),1.1*ton(150,38,.35,.12),.4*bp(nz(.09),900,3800)*ev(.09,.001,.025)) for f,q in zip(fl[2:5],th[3:])],L=.5)
add('critico',[eco(su(nm(rd(f,.7),.8),1.1*ton(170,34,.4,.14),nm(rd(q,.9),.6),at(.3*metal((1760,2637,3951),.5,.16),.015)),.4,.3) for f,q in zip(pick(A+'attack/impact/fleshstab_*.ogg',(0,1,2)),th)],L=.8)
add('filo',[su(nm(rd(f),.8),nm(rd(q),.5)) for f,q in zip(pick(A+'attack/weapon/swordhit_*.ogg',(0,3,6,9)),fl)],g=.85,L=.55)
add('aire',[bp(nz(.24),f,f*3.2)*np.sin(np.pi*np.clip(tt(.24)/.24,0,1))**2.4 for f in(500,640,780,420,900)],g=.5)
add('aire_filo',[nm(rd(f)) for f in pick(A+'attack/weapon/sword_attack_*.ogg',(0,2,4,6))],g=.55,L=.5)
add('bloqueo',[su(nm(rd(f),.8),.7*ton(210,80,.1,.035)) for f in pick(A+'attack/impact/shield_wood_*.ogg',(0,3,6,9))],L=.35)
add('desvio',[eco(su(nm(rd(f),.8),.5*metal((1480,2210,3310,4980),.7,.22),.4*bp(nz(.05),3000,9000)*ev(.05,.001,.015)),.45,.3,7000) for f in pick(A+'attack/impact/shield_metal_*.ogg',(0,3,6))],L=.9)
add('metal',[nm(rd(f)) for f in pick(A+'attack/impact/shield_metal_*.ogg',(1,4,7,2))],g=.7,L=.45)
add('patada',[su(nm(rd(q,.85),.8),.9*ton(140,50,.2,.07),.4*bp(nz(.12),500,2200)*ev(.12,.01,.03)) for q in th[:2]],L=.4)
add('cuerpo',[su(nm(lp(rd(q,.7),1800)),.9*ton(95,40,.25,.09),at(.4*bp(nz(.2),300,1800)*ev(.2,.02,.05),.06)) for q in th[:3]],L=.5)
add('queja',[rd(RE+f'player/pain{k}') for k in('','2','3','4','5','6')],g=.7,L=.45)
add('muere',[rd(f) for f in pick(A+'actor/human/death/male_death_*.ogg',(0,5,9,14,20))],g=.75,L=1.1)
add('muere_f',[rd(f) for f in pick(A+'actor/human/death/female_death_*.ogg',(0,2,4))],g=.75,L=1.1)
add('hueso',[su(*(at(bp(nz(.03),900,5000)*ev(.03,.0008,.006)*r,t) for r,t in((1,0),(.7,.018),(.8,.034),(.4,.06))),.5*ton(170,60,.12,.04)) for _ in(1,2)],g=.8)
# fierros
def tiro(b,d,lo): return eco(su(bp(nz(.12),700,8000)*ev(.12,.0005,.018),.9*lp(nz(.35),b)*ev(.35,.001,d),1.2*ton(lo,40,.25,.07)),.8,.5,3000)
add('tiro',[tiro(2200,.05,160),tiro(2000,.055,150),tiro(2500,.045,175)],L=.9)
add('escopeta',[tiro(1300,.1,110),tiro(1150,.11,100)],L=1.2)
add('rafaga',[tiro(2800,.035,190),tiro(3000,.032,200)],L=.5)
add('vaina',[rd(RE+f'sfx/shell{k}') for k in('','3','5')]+[metal((3400,5200,7100),.12,.03)],g=.35)
add('recarga',[su(bp(nz(.04),1500,7000)*ev(.04,.001,.01),at(bp(nz(.05),900,5000)*ev(.05,.001,.014),.13),at(.8*bp(nz(.06),600,4000)*ev(.06,.001,.018),.34),.3*at(metal((2100,3300),.1,.02),.34))],g=.7)
add('bum',[nm(rd(A+'attack/destruction/explode_debris_20')),eco(su(1.3*ton(90,26,.9,.35),lp(nz(1.4),900)*ev(1.4,.002,.28),bp(nz(.2),700,5000)*ev(.2,.001,.04)),1.2,.5,1800),nm(rd(MT+'tnt/sounds/tnt_explode'))],L=2.2,fo=.5)
add('vidrio',[rd(f) for f in G(MT+'default/sounds/default_break_glass.?.ogg')],L=.8)
# pantallas y cosas
add('clic',[su(bp(nz(.018),1200,5200)*ev(.018,.0006,.004),.35*ton(900,520,.03,.01))],g=.5)
add('abrir',[su(.7*bp(nz(.2),600,3600)*ev(.2,.05,.05),at(bp(nz(.03),700,3000)*ev(.03,.001,.008),.1))],g=.55)
add('cerrar',[su(.6*bp(nz(.14),500,2600)*ev(.14,.02,.035),at(ton(300,140,.06,.02),.05))],g=.5)
add('equipar',[su(nm(rd(A+'attack/impact/shield_wood_01'),.5),.6*bp(nz(.2),900,4200)*ev(.2,.03,.05)),su(at(metal((2400,3700),.2,.04)*.3,.06),bp(nz(.16),700,3600)*ev(.16,.02,.045))],g=.6,L=.4)
def mon(k): return su(*(at(metal((2900+260*i+90*k,4700+310*i,7300),.28,.07)*(1-.12*i),.055*i+.01*R.random()) for i in range(4)))
add('plata',[mon(0),mon(1),mon(2)],g=.5)
add('billetes',[su(*(at(bp(nz(.05),1600,7500)*ev(.05,.004,.012)*(.6+.4*R.random()),.07*i) for i in range(5))) for _ in(1,2)],g=.5)
add('trago',[su(*(at(ton(190+r*30+i*22,420+i*40+r*50,.12,.05,.02)*.8+.15*bp(nz(.12),400,1500)*ev(.12,.02,.04),.17*i) for i in range(3))) for r in(0,1)],g=.7)
add('lata',[su(bp(nz(.03),2500,9000)*ev(.03,.0005,.006),at(.6*hp(nz(.5),4500)*ev(.5,.01,.13),.02))],g=.55)
add('morder',[su(*(at(bp(nz(.09),900,5200)*ev(.09,.002,.022)*(1+.8*np.sign(np.sin(2*np.pi*70*tt(.09)))),.21*i) for i in range(3))) for _ in(1,2)],g=.55)
add('aerosol',[np.concatenate([su(*(at(metal((1900,2900),.04,.01)*.5,.05*i) for i in range(3))),hp(nz(.75),3800)*np.clip(tt(.75)/.02,0,1)*np.clip((.75-tt(.75))/.08,0,1)*.5])],g=.55)
add('encendedor',[su(bp(nz(.03),2500,9000)*ev(.03,.0005,.007),at(bp(nz(.03),2000,8000)*ev(.03,.0005,.007),.05),at(.35*lp(nz(.4),1800)*ev(.4,.03,.12),.08))],g=.5)
add('pitada',[bp(nz(.9),700,3800)*np.sin(np.pi*tt(.9)/.9)**1.5,at(bp(nz(1),300,2200)*np.sin(np.pi*tt(1)/1)**1.3,0)],g=.35)
add('puerta',[rd(MT+'doors/sounds/doors_door_open'),rd(MT+'doors/sounds/doors_door_close')],g=.8)
add('puerta_v',[rd(MT+'doors/sounds/doors_glass_door_open'),rd(MT+'doors/sounds/doors_glass_door_close')],g=.7)
add('reja',[rd(MT+'doors/sounds/doors_steel_door_open'),rd(MT+'doors/sounds/doors_steel_door_close')],g=.7)
def persi(): 
    n=26;return su(*(at(nm(bp(nz(.09),500,4200))*ev(.09,.001,.02)*(.5+.5*R.random())+.12*metal((620+40*R.random(),1130,1870),.09,.03),.045*i*(1+.15*R.random())) for i in range(n)))
add('persiana',[eco(persi(),.6,.3)],g=.6,L=1.7)
add('dado',[su(*(at(bp(nz(.02),1500,6500)*ev(.02,.0005,.005)*(1-.1*i),t) for i,t in enumerate((0,.07,.12,.21,.26,.33,.37)))) for _ in(1,2)],g=.6)
add('pelota',[su(ton(240,110,.16,.05),.5*bp(nz(.04),700,2800)*ev(.04,.001,.01)) for _ in(1,2)],g=.7)
add('tabla',[su(nm(rd(A+'actor/singlesteps/fs_wood1',.9),.8),bp(nz(.05),900,5200)*ev(.05,.001,.012),.7*ton(190,80,.12,.04)),su(nm(rd(A+'actor/singlesteps/fs_wood3',.8),.9),.8*ton(150,70,.15,.05))],g=.85,L=.35)
add('riel',[su(metal((820,1430,2310,3890),.6,.2)*.5,hp(nz(.5),2500)*ev(.5,.01,.18)*.5)],g=.55)
add('salpica',[rd(RE+f'sfx/{k}') for k in('splosh','splosh2','splosh3','splashin')],g=.7,L=1.2)
add('caliente',[bp(nz(1.1),2500,9000)*ev(1.1,.03,.35)],g=.4)
# músiquitas cortas con instrumentos
def sting(f):
    S=temas.Tema('s',120,rev=1.4,lufs=-15);f(S);S.end=S.end or 4
    S.mez('/tmp/mus/_s.wav');x,_=sf.read('/tmp/mus/_s.wav',dtype='float32');return x.mean(1)
def s_nivel(S):
    b=S.t(61,g=.9,rev=.3);g=[S.t(27,fx=ampli(14),pan=p,g=.8) for p in(-.6,.6)];d=S.t(16,kit=True,g=1.6,rev=.2)
    for t,c in((0,'Dm'),(.5,'F'),(1,'G'),(1.5,'D')): b.c(t,.4 if t<1.5 else 1.8,[x+12 for x in voz(c,50)],108);[q.c(t,.4 if t<1.5 else 2,temas.pw(ch(c)[0]+38),110) for q in g];d.n(t,.2,36,110);d.n(t,.2,38,90)
    d.n(1.5,1,49,115);S.end=2.6
def s_mision(S):
    b=S.t(23,g=.9,rev=.4);p=S.t(0,g=.7,rev=.3);[b.n(t,d,n,95) for t,d,n in((0,.45,69),(.5,.45,72),(1,1.6,76))];p.c(0,.4,[57,60,64],80);p.c(1,1.6,[57,60,64,69],88);S.end=2
def s_mal(S):
    b=S.t(57,g=.9,rev=.4);p=S.t(0,g=.7,rev=.4);b.n(0,.45,58,96);b.n(.5,.45,57,92);b.n(1,1.6,50,96);p.c(1,1.6,[38,50,53,56],88);S.end=2
def s_raro(S):
    c=S.t(10,g=.8,rev=.6,dly=.3);h=S.t(46,g=.7,rev=.6);[c.n(i*.125,.6,n,84) for i,n in enumerate((69,72,76,81,84,88))];h.c(0,1.5,[57,64,69,76],84,.05);S.end=1.4
def s_muerte(S):
    s=S.t(48,g=.9,rev=.6);k=S.t(116,g=1,rev=.5);s.c(0,3,[38,45,50,53],96);s.c(3,3,[38,44,50,53],90);k.n(0,1,41,120);k.n(1.5,1,41,100);k.n(3,1,38,120);S.end=5
def s_ok(S):
    c=S.t(11,g=.8,rev=.4);c.n(0,.3,76,86);c.n(.18,.6,83,92);S.end=.8
def s_no(S):
    c=S.t(11,g=.8,rev=.3);c.n(0,.2,64,86);c.n(.18,.5,58,90);S.end=.7
def afila(S):
    f=S.t(75,g=.9,rev=.5,hum=.001);up=[72,74,76,79,81,84,86,88,91];[f.n(i*.09,.12,n,84+i*2) for i,n in enumerate(up)];[f.n(1+i*.075,.1,n,92) for i,n in enumerate(up[::-1])];f.n(1.75,.7,91,88);S.end=2.4
for k,f,g in(('nivel',s_nivel,.9),('mision',s_mision,.8),('mal',s_mal,.75),('raro',s_raro,.75),('muerte',s_muerte,.85),('bien',s_ok,.55),('no',s_no,.55),('afilador',afila,.6)): add(k,[sting(f)],g=g,L=4.5,th=.004,fo=.5)
# la calle
def boc(fs,s): t=tt(s);x=sum(_s(f,t) for f in fs);return lp(np.tanh(x*.8),3400)*np.clip(t/.012,0,1)*np.clip((s-t)/.03,0,1)
def _s(f,t): return 2*((f*t)%1)-1
add('bocina',[eco(boc((392,494),.32),.5,.3),eco(np.concatenate([boc((370,466),.12),np.zeros(3000),boc((370,466),.4)]),.5,.3),eco(boc((330,415),.55),.5,.3)],g=.7,L=1.2)
add('bocina_cole',[eco(boc((233,294,349),.7),.7,.35)],g=.75,L=1.4)
def moto(s,f0,f1,f2):
    t=tt(s);f=np.interp(t,[0,s*.45,s*.55,s],[f0,f1,f1*.86,f2]);p=np.cumsum(f)/SR;x=np.tanh(3*np.sin(2*np.pi*p)+1.6*np.sin(4*np.pi*p+.6)+.9*np.sin(np.pi*p)+.5*nz(s)[:len(t)]);e=np.exp(-((t-s*.5)/(s*.2))**2);return lp(x,2600)*(e*.95+.04)
add('moto',[moto(4,95,150,110),moto(3.2,130,190,120)],g=.6,L=4,th=.03,fo=.4)
def pasa(s,lo=900):
    t=tt(s);e=np.exp(-((t-s*.5)/(s*.17))**2);x=lp(nz(s),lo)*.9+.35*bp(nz(s),900,3200);f=np.where(t<s*.5,62,55);return x*e+.35*np.sin(2*np.pi*np.cumsum(f)/SR)*e
add('auto_pasa',[pasa(3.2),pasa(2.6,1200)],g=.5,L=3,th=.04,fo=.4)
add('cole_pasa',[su(pasa(4.4,600)*1.2,at(.5*hp(nz(.5),2500)*ev(.5,.01,.14),3.2))],g=.6,L=4.4,th=.03,fo=.5)
add('freno_aire',[hp(nz(.7),1800)*ev(.7,.01,.2)],g=.5)
def sir(s): t=tt(s);f=720+330*np.sin(2*np.pi*t*.42-1.57);return lp(np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR)),2600)*np.clip(t/.3,0,1)*np.clip((s-t)/.8,0,1)
add('sirena',[eco(sir(4.6),1,.5,2600)],g=.6,L=5,fo=.6)
add('sirena_corta',[eco(lp(np.tanh(2*np.sin(2*np.pi*np.cumsum(np.interp(tt(.9),[0,.45,.9],[620,1250,700]))/SR)),3200),.5,.35)],g=.6)
def camp(f): t=tt(4);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/d) for r,a,d in((.5,.5,2.6),(1,1,1.9),(1.19,.6,1.3),(1.5,.45,1.1),(2,.6,.9),(2.52,.3,.6),(3.01,.25,.4),(4.1,.15,.25)))
add('campana',[eco(camp(330),1.4,.45),eco(camp(262),1.4,.45)],g=.65,L=3.6,fo=1)
k=nm(rd(A+'interface/select/building/sel_kennel'));k2=nm(rd(A+'interface/complete/building/complete_kennel'))
add('ladrido',[k[int(.1*SR):int(1.25*SR)],k2[int(.2*SR):int(.7*SR)],k2[int(.2*SR):int(.42*SR)]],g=.7,L=1.2)
d13=rd(A+'ambient/dayscape/day_temperate_13');d12=rd(A+'ambient/dayscape/day_temperate_12');e1=rd(ST+'exotic-birds_2')
add('pajaro',[d13[int(a*SR):int(b*SR)] for a,b in((0,1),(4.7,6),(6,7.3),(9.2,10.6))],g=.5,L=1.5,fo=.2)
add('paloma',[su(*(at(ton(300,260,.35,.14,.06)*(1+.5*np.sin(2*np.pi*28*tt(.35)))*a,t) for a,t in((.6,0),(1,.38),(.7,.85))))],g=.35)
def tren(): x=su(*(boc((311,370,466),1.1),));return eco(np.concatenate([x,np.zeros(6000),boc((311,370,466),1.6)]),1.4,.6,2200)
add('tren',[lp(tren(),2200)],g=.55,L=4.5,fo=.8)
add('trueno',[nm(rd(A+'ambient/weather/thunder_10')),nm(rd(A+'ambient/weather/thunder_11'))],g=.9,L=6,th=.01,fo=1.5)
add('gol',[rd(ST+'goal_scored')],g=.7,L=5.5,fo=1.5)
def motito(): return np.concatenate([moto(1.2,60,90,75),moto(2.4,80,150,90)])
add('chispa',[su(*(at(hp(nz(.02),2500)*ev(.02,.0005,.004)*R.random(),.4*R.random()) for i in range(14)))],g=.35,L=.5)
add('radio',[bp(rd(ST+'static-radio')[SR*3:SR*4],500,3000)],g=.4)
def silb(): t=tt(.5);f=np.where(t<.2,2100+900*t/.2,3000-500*(t-.2)/.3);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*np.clip(t/.5,0,1))**.6
add('silbido',[eco(silb(),.5,.4),eco(np.concatenate([silb()[:9000],np.zeros(2500),silb()]),.5,.4)],g=.4)
add('silbato',[lp(np.sin(2*np.pi*2350*tt(.55)+3*np.sin(2*np.pi*38*tt(.55))),6000)*np.clip(tt(.55)/.01,0,1)*np.clip((.55-tt(.55))/.05,0,1)],g=.45)
# ---- salida ----
os.makedirs('/tmp/mus/son',exist_ok=True);out=[];pos=0;M={}
for k,L in B.items():
    M[k]=[]
    for x,g in L:
        rms=np.sqrt((x**2).mean());x=nm(x)*g*.9;M[k].append([round(pos/SR,4),round(len(x)/SR,3)]);out+= [x,np.zeros(int(.06*SR))];pos+=len(x)+int(.06*SR)
Y=np.concatenate(out).astype(np.float32);sf.write('/tmp/mus/son/golpes.wav',Y,SR);print(len(B),'sonidos,',sum(map(len,B.values())),'variantes,',round(len(Y)/SR,1),'s')
# ambientes en bucle: cada uno se une consigo mismo y lleva margen a los costados
def loop(x,L,xf=1.5):
    n=int(L*SR);m=int(xf*SR);x=x[:n+m]
    if len(x)<n+m: n=len(x)-m
    y=x[:n].copy();w=np.sin(np.linspace(0,np.pi/2,m));y[:m]=x[:m]*w+x[n:n+m]*np.cos(np.linspace(0,np.pi/2,m));return y
def lar(x,L):   # estira un ambiente corto encimándolo consigo mismo
    n=int(L*SR);o=np.zeros(n+len(x));p=0;m=len(x)//3;w=np.ones(len(x));w[:m]=np.sin(np.linspace(0,np.pi/2,m));w[-m:]=np.cos(np.linspace(0,np.pi/2,m))
    while p<n:o[p:p+len(x)]+=x*w;p+=len(x)-m
    return o
t20=tt(24);Am={}
res=rd(ST+'lenautile_restaurant');res=np.clip(res/np.percentile(np.abs(res),99.5),-1,1);tr=rd(A+'ambient/building/amb_trade_20');tr2=rd(A+'ambient/building/amb_trade_10')
Am['pajaros']=su(d12[:SR*26],.0*t20);Am['grillos']=lar(hp(rd(RE+'ambience/nightcrickets'),900),20);Am['chicharras']=lar(hp(rd(RE+'ambience/cycadas'),1200),16)
Am['ciudad']=su(nm(lp(rd(RE+'ambience/distant_cars'),1800)),.8*nm(lp(nz(21),180))*(1+.4*np.sin(2*np.pi*.11*tt(21))))[:SR*21]
Am['rio']=rd(A+'ambient/water/river_slow_21')[:SR*17];Am['fuente']=lar(rd(MT+'env_sounds/sounds/env_sounds_water.1'),14)
Am['lluvia']=rd(A+'ambient/weather/rain_12')[:SR*18];Am['viento']=rd(A+'ambient/weather/wind_11')[SR*4:SR*24]
Am['gente']=su(nm(lp(tr,2600)),.8*nm(lp(lar(tr2,11),2200))[:len(tr)]) if 1 else 0;Am['bar']=bp(res,120,4200)
Am['fuego']=lar(su(rd(A+'attack/fire/c_11'),.4*nm(hp(rd(A+'attack/fire/sz11'),2500),.3)),12);g=rd(ST+'goal_scored');Am['cancha']=lar(g[int(1.2*SR):int(8*SR)],16)
Am['zumbido']=lp(np.tanh(2*np.sin(2*np.pi*100*tt(8))+.7*np.sin(2*np.pi*300*tt(8))),900)*(1+.15*np.sin(2*np.pi*.5*tt(8)))+.04*nz(8)
Am['tunel']=su(nm(rd(RE+'ambience/hollowwind')),.6*nm(lar(rd(RE+'ambience/cavedrip'),18))[:SR*18]);Am['motor']=lar(rd(ST+'engine_small'),8)
LM={}
for k,x in Am.items():
    x=np.asarray(x,np.float64);x=x-x.mean();y=loop(x,min(22,len(x)/SR-1.6),1.5 if len(x)>SR*6 else .6);y=y/np.sqrt((y**2).mean())*.09;y=np.tanh(y*1.2)/1.2;p=int(.25*SR);z=np.concatenate([y[-p:],y,y[:p]]);sf.write(f'/tmp/mus/son/a_{k}.wav',z.astype(np.float32),SR);LM[k]=round(len(y)/SR,4)
print(LM);json.dump({'s':M,'a':LM},open('/tmp/mus/son/marcas.json','w'),separators=(',',':'))
