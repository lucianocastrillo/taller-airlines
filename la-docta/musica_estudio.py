# Estudio de La Docta: arma temas originales con instrumentos libres (MuseScore General, licencia MIT; muestras de Sonic Pi, CC0).
import numpy as np, mido, subprocess, os, hashlib, re, tempfile
from scipy.signal import sosfilt, fftconvolve, resample_poly, butter, lfilter
import soundfile as sf
SR=44100
SFN=os.environ.get('SFN','/usr/share/sounds/sf2/MuseScore_General_Full.sf2'); SPI='/usr/share/sonic-pi/samples/'
CACHE='/tmp/mus/cache'; os.makedirs(CACHE,exist_ok=True)
N0={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nn(s):
    m=re.match(r'([A-G])([#b]?)(-?\d)?$',s); return N0[m[1]]+(m[2]=='#')-(m[2]=='b')+12*(int(m[3])+1 if m[3] else 0)
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'dim':(0,3,6),'m9':(0,3,7,10,14),'maj9':(0,4,7,11,14),'sus4':(0,5,7),'sus2':(0,2,7),'5':(0,7),'6':(0,4,7,9),'m6':(0,3,7,9),'m7b5':(0,3,6,10),'9':(0,4,7,10,14),'add9':(0,4,7,14)}
def ch(s):
    m=re.match(r'([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?$',s); r=nn(m[1])%12; return r,Q[m[2]],(nn(m[3])%12 if m[3] else r)
SC={'min':(0,2,3,5,7,8,10),'maj':(0,2,4,5,7,9,11),'dor':(0,2,3,5,7,9,10),'fri':(0,1,3,5,7,8,10),'mix':(0,2,4,5,7,9,10),'har':(0,2,3,5,7,8,11)}
def voz(c,lo,n=3,prev=None):
    r,q,_=ch(c); pc=[(r+i)%12 for i in q]; best=None
    for inv in range(len(pc)):
        L=[];x=lo
        for i in range(max(n,len(pc)) if n>3 else n):
            p=pc[(inv+i)%len(pc)]; x=x+((p-x)%12) if not L else L[-1]+1+((p-L[-1]-1)%12); L.append(x)
        d=sum(abs(a-b) for a,b in zip(L,prev)) if prev else sum(L)/n-lo-6
        if best is None or abs(d)<abs(best[0]): best=(d,L)
    return best[1]
class T:
    """Pista: lista de notas en negras (inicio, duración, nota, fuerza)."""
    def __init__(s,prog=0,bank=0,g=1,pan=0,rev=.15,dly=0,fx=None,hum=.006,kit=False,cut=None,oct=0):
        s.prog,s.bank,s.g,s.pan,s.rev,s.dly,s.fx,s.hum,s.kit,s.ev,s.oct=prog,bank,g,pan,rev,dly,fx,hum,kit,[],oct; s.wav=None;s.pump=0;s.ml=0
    def n(s,t,d,p,v=90): s.ev.append((t,d,p+12*s.oct,v)); return s
    def c(s,t,d,ps,v=80,st=0):
        for i,p in enumerate(ps): s.n(t+i*st,d,p,v)
        return s
class Tema:
    def __init__(s,nom,bpm,sw=0,seed=1,rev=1.6,damp=5000,lufs=-15.5,drive=1.0,bright=0):
        s.nom,s.bpm,s.sw,s.tr,s.smp,s.R=nom,bpm,sw,[],[],np.random.default_rng(seed); s.rt,s.damp,s.lufs,s.drive,s.bright=rev,damp,lufs,drive,bright; s.end=0;s.kicks=[]
    def t(s,*a,**k): x=T(*a,**k); s.tr.append(x); return x
    def sec(s,b):
        f=b*4%1; w=s.sw*(1 if abs(f-round(f))<.02 and int(round(b*4))%2 else 0); return (b+w)*60/s.bpm
    def bat(s,tr,b0,pat,vel=100):
        """pat: {nota:'x..o'} por compás de 16; x fuerte, o medio, - suave"""
        for k,p in pat.items():
            for i,c in enumerate(p.replace(' ','').replace('|','')):
                if c!='.': tr.n(b0+i*4/len(p.replace(' ','').replace('|','')) if len(p.replace(' ','').replace('|',''))<=16 else b0+i*.25,.2,k,int(vel*{'x':1,'o':.72,'-':.45,'X':1.2}[c]))
        for i,c in enumerate(pat.get(36,'').replace(' ','').replace('|','')):
            if c!='.': s.kicks.append(b0+i*.25)
    def m(s,b,arr,g=1,pan=0,rev=.1,dly=0): s.smp.append((b,arr,g,pan,rev,dly))
    # ---- render ----
    def midi(s,tr,L):
        mf=mido.MidiFile(ticks_per_beat=960); k=mido.MidiTrack(); mf.tracks.append(k); k.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(120)))
        cn=9 if tr.kit else 0; M=[]
        M.append((0,0,mido.Message('control_change',channel=cn,control=0,value=tr.bank)));M.append((0,1,mido.Message('program_change',channel=cn,program=tr.prog)))
        for t,d,p,v in tr.ev:
            a=max(0,s.sec(t)+s.R.normal(0,tr.hum)); e=a+max(.03,d*60/s.bpm); v=int(np.clip(v+s.R.normal(0,5),12,127)); p=int(np.clip(p,0,127))
            M+= [(a,3,mido.Message('note_on',channel=cn,note=p,velocity=v)),(e,2,mido.Message('note_off',channel=cn,note=p))]
        M.sort(key=lambda x:(x[0],x[1])); last=0
        for a,_,m in M:
            tk=int(a*1920); k.append(m.copy(time=max(0,tk-last))); last=max(last,tk)
        k.append(mido.MetaMessage('end_of_track',time=1920)); b=tempfile.mktemp('.mid'); mf.save(b); return b
    def pista(s,tr,n):
        if tr.wav is not None: x=tr.wav; x=x if x.ndim==2 else np.stack([x,x],1)
        else:
            f=s.midi(tr,n); h=hashlib.md5(open(f,'rb').read()+SFN.encode()).hexdigest(); w=f'{CACHE}/{h}.wav'
            if not os.path.exists(w): subprocess.run(['fluidsynth','-ni','-F',w,'-r',str(SR),'-g','.6','-R','0','-C','0','-O','s16','-o','synth.dynamic-sample-loading=1',SFN,f],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            os.remove(f); x,_=sf.read(w,dtype='float32')
        y=np.zeros((n,2),np.float32); m=min(n,len(x)); y[:m]=x[:m]
        if tr.fx: y=tr.fx(y)
        return y
    def mez(s,out):
        L=s.end*60/s.bpm+2.5; n=int(L*SR); mix=np.zeros((n,2),np.float32); rv=np.zeros((n,2),np.float32); dl=np.zeros((n,2),np.float32)
        pump=np.ones(n,np.float32); tt=np.arange(int(.32*SR))/SR; e=1-np.exp(-tt/.09)
        for b in s.kicks:
            i=int(s.sec(b)*SR); m=min(len(e),n-i)
            if m>0: pump[i:i+m]=np.minimum(pump[i:i+m],e[:m])
        for tr in s.tr:
            if not tr.ev and tr.wav is None: continue
            y=s.pista(tr,n); pk=np.sqrt(np.mean(y[np.abs(y).max(1)>.004]**2)) if np.abs(y).max()>.004 else 1; y=y/pk*.1*tr.g*(1.2 if tr.ml else 1)   # cada pista a un nivel parejo antes de la mezcla
            if tr.pump: y=y*(1-tr.pump+tr.pump*pump)[:,None]
            l,r=np.cos((tr.pan+1)*np.pi/4)*1.414,np.sin((tr.pan+1)*np.pi/4)*1.414
            if tr.pan: mo=y.mean(1); y=np.stack([y[:,0]*.4+mo*.6,y[:,1]*.4+mo*.6],1)*[l,r]
            mix+=y; rv+=y*tr.rev; dl+=y*tr.dly
        for b,a,g,pan,rev,dly in s.smp:
            i=int(s.sec(b)*SR); a=a if a.ndim==2 else np.stack([a,a],1); m=min(len(a),n-i)
            if m<=0: continue
            y=a[:m]*g*[np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414]; mix[i:i+m]+=y; rv[i:i+m]+=y*rev; dl[i:i+m]+=y*dly
        if np.abs(dl).max()>0:
            D=int(60/s.bpm*.75*SR); d=np.zeros_like(dl); f=dl
            for k in range(1,6):
                f=lp(f,3200)*.5; j=k*D
                if j<n: d[j:]+=(f[:n-j] if k%2 else f[:n-j,::-1])
            mix+=d; rv+=d*.2
        mix+=reverb(hp(rv,180),s.rt,s.damp)
        mix=hp(mix,32); mix=comp(mix,-20,2.2,.012,.16)
        mix=balance(mix)
        if s.bright: mix=eq(mix,'hs',9000,s.bright)
        import pyloudnorm as pl; me=pl.Meter(SR); lu=me.integrated_loudness(mix); mix*=10**((s.lufs+1.5-lu)/20)*s.drive
        mix=np.tanh(mix*1.15)/1.15; lu=me.integrated_loudness(mix); mix*=10**((s.lufs-lu)/20); mix=lim(mix,.89)
        k=int(.012*SR); mix[:k]*=np.linspace(0,1,k)[:,None]; k=int(2.2*SR); mix[-k:]*=(np.linspace(1,0,k)**1.5)[:,None]
        sf.write(out,mix,SR,subtype='PCM_16'); return len(mix)/SR,me.integrated_loudness(mix)
# ---- proceso ----
def _bq(k,f,g=0,q=.707):
    A=10**(g/40);w=2*np.pi*f/SR;c,s=np.cos(w),np.sin(w);a=s/2/q
    if k=='pk': b=[1+a*A,-2*c,1-a*A];d=[1+a/A,-2*c,1-a/A]
    elif k=='ls': r=2*np.sqrt(A)*a;b=[A*((A+1)-(A-1)*c+r),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-r)];d=[(A+1)+(A-1)*c+r,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-r]
    elif k=='hs': r=2*np.sqrt(A)*a;b=[A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)];d=[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]
    return np.array([[*b,*d]])/d[0]
def eq(x,k,f,g,q=.707): return sosfilt(_bq(k,f,g,q),x,axis=0).astype(np.float32)
def lp(x,f,o=2): return sosfilt(butter(o,f,fs=SR,output='sos'),x,axis=0).astype(np.float32)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x,axis=0).astype(np.float32)
def comp(x,th,ra,at,re,mk=0):
    H=128;m=np.abs(x).max(1) if x.ndim==2 else np.abs(x);p=np.maximum.reduceat(m,np.arange(0,len(m),H));db=20*np.log10(p+1e-6);g=np.minimum(0,(th-db)*(1-1/ra));o=np.empty_like(g);c=0;a=np.exp(-H/SR/at);r=np.exp(-H/SR/re)
    for i,v in enumerate(g): k=a if v<c else r; c=k*c+(1-k)*v; o[i]=c
    G=10**((np.interp(np.arange(len(m)),np.arange(len(o))*H,o)+mk)/20); return (x*(G[:,None] if x.ndim==2 else G)).astype(np.float32)
def lim(x,c):
    H=64;m=np.abs(x).max(1);p=np.maximum.reduceat(m,np.arange(0,len(m),H));p=np.maximum(p,np.maximum(np.roll(p,1),np.roll(p,-1)));g=np.minimum(1,c/np.maximum(p,1e-6));o=np.empty_like(g);v=1
    for i in range(len(g)): v=min(g[i],v+.004); o[i]=v
    for i in range(len(g)-2,-1,-1): o[i]=min(o[i],o[i+1]+.12)
    return np.clip(x*np.interp(np.arange(len(m)),np.arange(len(o))*H,o)[:,None],-c,c).astype(np.float32)
def balance(x):
    """Acerca el tema a un balance parejo de graves, medios y aire, sin pasarse de 5 dB"""
    from scipy.signal import welch
    for k in range(2):
        f,p=welch(x.mean(1),SR,nperseg=8192);t=p.sum();e=lambda a,b:10*np.log10(p[(f>=a)&(f<b)].sum()/t+1e-9)
        for (a,b,o,kd,fc,q) in((30,70,-8,'ls',60,.7),(70,140,-6,'pk',100,1),(200,450,-8,'pk',310,.9),(1000,2000,-11.5,'pk',1500,.9),(2000,4000,-13.5,'pk',2900,.9),(4000,8000,-17,'pk',5600,.9),(8000,16000,-23,'hs',9000,.7)):
            d=float(np.clip((o-e(a,b))*.45,-3,3.2))
            if abs(d)>.4: x=eq(x,kd,fc,d,q)
    return x
_ir={}
def reverb(x,rt,damp):
    k=(rt,damp)
    if k not in _ir:
        n=int(rt*1.3*SR);R=np.random.default_rng(7);t=np.arange(n)/SR;h=np.zeros((n,2),np.float32)
        for f0,f1,d in((180,700,1.0),(700,2500,.85),(2500,damp,.6),(damp,min(15000,damp*2.4),.35)):
            z=R.normal(size=(n,2));z=hp(lp(z,f1),f0);h+=z*np.exp(-6.9*t/(rt*d))[:,None]
        p=int(.018*SR);h=np.vstack([np.zeros((p,2)),h]);h[p:p+300]*=np.linspace(0,1,300)[:,None];_ir[k]=h/np.sqrt((h**2).sum(0)).mean()*.9
    return fftconvolve(x,_ir[k],axes=0)[:len(x)].astype(np.float32)
def ampli(g=12,tono=0,cab=4600,mid=0):
    def f(y):
        x=hp(y.mean(1),110);x=x/(np.percentile(np.abs(x),99)+1e-6);x=eq(x,'pk',750,4,.8);u=resample_poly(x,2,1);u=np.tanh(u*g+.15)-np.tanh(.15);u=np.tanh(u*1.6);x=resample_poly(u,1,2)[:len(y)].astype(np.float32)
        x=hp(x,85);x=eq(x,'pk',120,3.5,1);x=eq(x,'pk',420,-4+mid,1);x=eq(x,'pk',2600,4+tono,.9);x=lp(lp(x,cab),cab*1.15);return np.stack([x,x],1)
    return f
def cadena(*fs):
    def f(y):
        for q in fs: y=q(y)
        return y
    return f
def coro(y,d=.004,r=.6):
    n=len(y);t=np.arange(n);o=[]
    for c in(0,1):
        k=t-(.012+d*np.sin(2*np.pi*r*t/SR+c*1.7))*SR;o.append(np.interp(k,t,y[:,c]))
    return (y*.7+np.stack(o,1)*.55).astype(np.float32)
def cinta(y): return lp(np.tanh(eq(y,'ls',160,2)*2.2)/2.2,6500)
# ---- sintes ----
def _env(n,a,d,s,r,L):
    e=np.empty(n);t=np.arange(n)/SR;e=np.where(t<a,t/max(a,1e-4),s+(1-s)*np.exp(-(t-a)/max(d,1e-3)));k=t>L;e[k]=e[min(n-1,int(L*SR))]*np.exp(-(t[k]-L)/max(r,1e-3));return e
def _saw(f,n,ph=0):
    dt=f/SR;p=(np.arange(n)*dt+ph)%1 if np.isscalar(f) else (np.cumsum(dt)+ph)%1;s=2*p-1;dt=np.broadcast_to(dt,p.shape);a=p<dt;b=p>1-dt;x=p[a]/dt[a];s[a]-=x+x-x*x-1;x=(p[b]-1)/dt[b];s[b]-=x*x+x+x+1;return s
def _svf(x,fc,q):
    H=64;o=np.empty_like(x);z=None
    for i in range(0,len(x),H):
        f=float(np.clip(fc[i],40,15000));w=2*np.pi*f/SR;c,s=np.cos(w),np.sin(w);a=s/2/q;b=np.array([(1-c)/2,1-c,(1-c)/2])/(1+a);d=np.array([1,-2*c/(1+a),(1-a)/(1+a)])
        if z is None:z=np.zeros(2)
        o[i:i+H],z=lfilter(b,d,x[i:i+H],zi=z)
    return o
_nc={}
def sinte(tm,tr,kind,**k):
    """Toca las notas de tr con un sinte propio y las deja en tr.wav"""
    n=int((tm.end*60/tm.bpm+2.5)*SR);out=np.zeros((n,2),np.float32)
    for t,d,p,v in tr.ev:
        L=d*60/tm.bpm;key=(kind,p,round(L,4),v,tuple(sorted(k.items())))
        if key not in _nc: _nc[key]=SY[kind](440*2**((p-69)/12),L,v/100,**k)
        a=_nc[key];i=int(tm.sec(t)*SR);m=min(len(a),n-i)
        if m>0: out[i:i+m]+=a[:m] if a.ndim==2 else a[:m,None]
    tr.wav=out;_nc.clear()
def s_sub(f,L,v,gl=0,dr=1.6,dec=.6):
    n=int((L+.12)*SR);t=np.arange(n)/SR;fq=f*(1+3.2*np.exp(-t/.018))*2**(gl/12*np.clip((t-L*.5)/(L*.5),0,1));x=np.sin(2*np.pi*np.cumsum(fq)/SR);return np.tanh(x*dr*_env(n,.002,dec,.35,.04,L))*v
def s_bajo(f,L,v,cut=900,q=1.6,env=1800):
    n=int((L+.1)*SR);t=np.arange(n)/SR;x=_saw(f,n)*.6+_saw(f*1.004,n,.3)*.4+np.sin(2*np.pi*f*t)*.7;return _svf(x,cut+env*np.exp(-t/.09),q)*_env(n,.003,.25,.7,.03,L)*v
def s_acid(f,L,v,cut=500,q=7,env=2600):
    n=int((L+.08)*SR);t=np.arange(n)/SR;return np.tanh(_svf(_saw(f,n),cut+env*v*np.exp(-t/.11),q)*1.6)*_env(n,.002,.2,.6,.02,L)*v
def s_pad(f,L,v,cut=1500,at=.4):
    n=int((L+1.2)*SR);t=np.arange(n)/SR;o=[]
    for c in(0,1): o.append(sum(_saw(f*2**(dt/1200),n,(i*.37+c*.21)%1) for i,dt in enumerate((-13,-6,0,7,12)))/5)
    e=_env(n,at,1,.85,.5,L);w=cut*(1+.35*np.sin(2*np.pi*.13*t));return np.stack([_svf(x,w,.8)*e*v for x in o],1)
def s_lead(f,L,v,cut=2600,vib=5.5,sq=.0,gl=.03):
    n=int((L+.2)*SR);t=np.arange(n)/SR;fq=f*2**((.18*np.sin(2*np.pi*vib*t)*np.clip((t-.15)/.2,0,1)-.7*np.exp(-t/gl))/12);x=_saw(fq,n)+_saw(fq*1.006,n,.4);
    if sq: x=x*(1-sq)+np.sign(np.sin(2*np.pi*np.cumsum(fq)/SR))*sq
    return _svf(x,np.full(n,cut)*(1+.8*np.exp(-t/.12)),1.3)*_env(n,.006,.3,.75,.09,L)*v
def s_pluck(f,L,v,cut=3500,q=1.2,dec=.18):
    n=int((L+.35)*SR);t=np.arange(n)/SR;x=_saw(f,n)+_saw(f*1.007,n,.5);return _svf(x,250+cut*np.exp(-t/(dec*.7)),q)*np.exp(-t/dec)*v
def s_fm(f,L,v,r=2,i=3,dec=.5):
    n=int((L+.5)*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*f*t+i*np.exp(-t/(dec*.4))*np.sin(2*np.pi*f*r*t))*np.exp(-t/dec)*np.clip(t/.003,0,1)*v
SY={'sub':s_sub,'bajo':s_bajo,'acid':s_acid,'pad':s_pad,'lead':s_lead,'pluck':s_pluck,'fm':s_fm}
_sp={}
def spi(n,rate=1,g=1,L=None):
    if n not in _sp:
        x,r=sf.read(SPI+n+'.flac',dtype='float32'); x=x if x.ndim==2 else np.stack([x,x],1); _sp[n]=resample_poly(x,SR,r).astype(np.float32) if r!=SR else x
    x=_sp[n]
    if rate!=1: m=int(len(x)/rate);k=np.arange(m)*rate;x=np.stack([np.interp(k,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32)
    if L: x=x[:int(L*SR)].copy();q=min(len(x),int(.02*SR));x[-q:]*=np.linspace(1,0,q)[:,None]
    return x/np.abs(x).max()*g
# ---- melodía: un motivo que se muda con cada acorde ----
def melo(tr,b0,prog,mot,key,esc,oct,vel=88,leg=.95,bar=4,adorn=None):
    """mot: lista (por compás, se repite) de [(paso16, dur16, grado)]; el grado cuenta desde la raíz del acorde dentro de la escala"""
    tr.ml=1;k=nn(key)%12;sc=[(k+i)%12 for i in SC[esc]]
    for i,c in enumerate(prog):
        r,q,_=ch(c);al={}
        for z in q:
            pc=(r+z)%12
            if pc not in sc: al[min(sc,key=lambda s:min((s-pc)%12,(pc-s)%12))]=pc
        base=min(range(7),key=lambda j:min((sc[j]-r)%12,(r-sc[j])%12));b=12*(oct+1)
        for st,d,g in mot[i%len(mot)]:
            ix=base+g;p=sc[ix%7];p=al.get(p,p);full=b+12*(ix//7)+((p-k)%12)+k
            tr.n(b0+i*bar+st*.25,d*.25*leg,full,vel+(6 if st%4==0 else 0))
