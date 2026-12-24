import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
# ---- sdf helpers (z up, y toward the back)
def sph(X,Y,Z,c,r): return np.sqrt((X-c[0])**2+(Y-c[1])**2+(Z-c[2])**2)-r
def ell(X,Y,Z,c,r):
    k0=np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2);return (k0-1)*min(r)
def cap(X,Y,Z,a,b,ra,rb=None):
    rb=ra if rb is None else rb;a=np.array(a,float);b=np.array(b,float);ba=b-a
    h=np.clip(((X-a[0])*ba[0]+(Y-a[1])*ba[1]+(Z-a[2])*ba[2])/ba.dot(ba),0,1)
    return np.sqrt((X-a[0]-ba[0]*h)**2+(Y-a[1]-ba[1]*h)**2+(Z-a[2]-ba[2]*h)**2)-(ra+(rb-ra)*h)
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k): h=np.clip(.5-.5*(a+b)/k,0,1);return a+(-b-a)*h+k*h*(1-h)
def tube(X,Y,Z,pts,rs,k=.3):
    d=None
    for i in range(len(pts)-1):
        c=cap(X,Y,Z,pts[i],pts[i+1],rs[i],rs[i+1]);d=c if d is None else su(d,c,k)
    return d
B=5.4;LO=(-B,-B,-B);HI=(B,B,B)
def glass():
    g=mat('g','#dff6f5',rough=.05,coat=1);g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.2;return g
def M(): return dict(p=mat('p','#fafbfa',rough=.24,coat=.6),t=mat('t','#1f8a91',rough=.25,coat=.6),m=mat('m','#a9dcd8',rough=.3,coat=.5),y=mat('y','#86bfe0',rough=.3,coat=.5),c=mat('c','#ff8f7a',rough=.3,coat=.5),d=mat('d','#0d4a50',rough=.3,coat=.4),g=glass())
def obj(f,m,name='o',res=.09,lo=LO,hi=HI,smooth=14):
    o=sdf_mesh(name,f,lo,hi,res);o.data.materials.append(m)
    if smooth: q=o.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=smooth
    return o
def heart(m,ecg=True):
    def f(X,Y,Z):
        x=X/3.1;y=Y/2.6;z=(Z+.2)/3.1;q=x*x+2.1*y*y+z*z-1
        g=q**3-x*x*z**3-.12*y*y*z**3; return np.sign(g)*np.abs(g)**(1/3)*.9
    obj(f,m['c'],smooth=45);
    if ecg: obj(lambda X,Y,Z:tube(X,Y,Z,[(-3.9,-2.15,-.2),(-2.1,-2.5,-.2),(-1.35,-2.6,1.2),(-.4,-2.65,-1.7),(.5,-2.6,1.0),(1.1,-2.5,-.2),(3.9,-2.1,-.2)],[.2]*7,.05),m['p'],res=.07)
def tooth(m):
    def f(X,Y,Z):
        c=ell(X,Y,Z,(0,0,1.3),(2.7,2.2,2.2))
        for a,b in ((-1.3,-.8),(1.3,-.8),(-1.3,.8),(1.3,.8)): c=su(c,sph(X,Y,Z,(a,b,2.5),1.15),.7)
        c=ss(c,ell(X,Y,Z,(0,0,4.5),(1.7,1.3,1.2)),.6)
        r=su(cap(X,Y,Z,(-1.35,0,0),(-1.75,0,-3.6),1.35,.5),cap(X,Y,Z,(1.35,0,0),(1.75,0,-3.6),1.35,.5),.5)
        return su(c,r,.8)
    obj(f,m['p']);obj(lambda X,Y,Z:su(cap(X,Y,Z,(3.5,-1.6,2.9),(3.5,-1.6,3.9),.22),cap(X,Y,Z,(3,-1.6,3.4),(4,-1.6,3.4),.22),.08),m['y'],res=.07)
def lungs(m):
    def L(s):
        def f(X,Y,Z):
            x=X*s
            b=su(ell(x,Y,Z,(2.15,0,-1.5),(1.75,1.6,2.4)),ell(x,Y,Z,(1.65,0,.9),(1.15,1.25,2.3)),.8)
            b=ss(b,ell(x,Y,Z,(.35,-.2,-1.4),(1.0,2.4,2.0)),.4)
            cr=np.abs((Z+.4)-.5*(x-1.5))-.07
            return np.maximum(b,-np.maximum(cr,-(b+.22)))
        return f
    obj(L(1),m['c'],res=.08);obj(L(-1),m['c'],res=.08)
    obj(lambda X,Y,Z:su(su(cap(X,Y,Z,(0,0,4.2),(0,0,1.7),.5),cap(X,Y,Z,(0,0,1.7),(1.4,0,.5),.4,.3),.3),cap(X,Y,Z,(0,0,1.7),(-1.4,0,.5),.4,.3),.3),m['p'])
def tubes(m):
    for x,h,mm in ((-2.4,-.4,'c'),(0,.9,'y'),(2.4,.2,'t')):
        obj(lambda X,Y,Z:np.maximum(cap(X,Y,Z,(x,0,-3),(x,0,3.6),1.0),Z-3.6),m['g'],res=.09)
        obj(lambda X,Y,Z:np.maximum(cap(X,Y,Z,(x,0,-3),(x,0,3),.8),Z-h),m[mm],res=.08)
        obj(lambda X,Y,Z:np.maximum(np.sqrt((X-x)**2+Y**2)-1.2,np.abs(Z-3.9)-.45)-.12,m['p'],res=.08)
    obj(lambda X,Y,Z:np.maximum(np.maximum(np.abs(X)-4.1,np.abs(Y)-1.7),np.abs(Z+1.6)-.32)-.2,m['p'],res=.09)
    obj(lambda X,Y,Z:np.maximum(np.maximum(np.abs(X)-4.1,np.abs(Y)-1.7),np.abs(Z+4.2)-.25)-.2,m['p'],res=.09)
def ct(m):
    def g(X,Y,Z):
        z=Z-.5;r=np.sqrt(X*X+z*z);q=np.maximum(r-3.9,np.abs(Y-1.2)-1.15)-.35;q=su(q,np.maximum(np.maximum(np.abs(X)-2.6,np.abs(Y-1.2)-1.1),np.abs(Z+3.6)-.8)-.25,.4)
        return ss(q,r-1.95,.5)
    obj(g,m['p'])
    bpy.ops.mesh.primitive_torus_add(major_radius=2.35,minor_radius=.14,major_segments=90,location=(0,-.42,.5),rotation=(math.pi/2,0,0));o=bpy.context.object;shade(o);o.data.materials.append(m['t'])
    obj(lambda X,Y,Z:np.maximum(np.maximum(np.abs(X)-.95,np.abs(Y+1.2)-3.6),np.abs(Z+.55)-.12)-.18,m['t'])
    obj(lambda X,Y,Z:np.maximum(np.maximum(np.abs(X)-.7,np.abs(Y+3)-1.0),np.abs(Z+2.6)-1.7)-.2,m['p'])
def capsules(m):
    def two(a,b,r,ma,mb):
        a=np.array(a,float);b=np.array(b,float);c=(a+b)/2;n=(b-a)/np.linalg.norm(b-a)
        pl=lambda X,Y,Z:(X-c[0])*n[0]+(Y-c[1])*n[1]+(Z-c[2])*n[2]
        obj(lambda X,Y,Z:np.maximum(cap(X,Y,Z,a,b,r),pl(X,Y,Z)),ma);obj(lambda X,Y,Z:np.maximum(cap(X,Y,Z,a,b,r*.955),-pl(X,Y,Z)),mb)
    two((-2.6,0,-2.2),(1.2,-.4,2.3),1.35,m['p'],m['t'])
    obj(lambda X,Y,Z:ss(np.maximum(np.sqrt((X-2.7)**2+(Z+1.9)**2)-1.45,np.abs(Y+.6)-.35)-.3,np.maximum(np.abs((X-2.7)-(Z+1.9))/1.41-.08,-(Y+1.1)-.2),.1),m['y'])
    obj(lambda X,Y,Z:np.maximum(np.sqrt((X+2.7)**2+(Z-2.6)**2)-.75,np.abs(Y+.2)-.2)-.25,m['m'])
def bone(m):
    def f(X,Y,Z):
        x=(X+Z)/1.414;z=(Z-X)/1.414
        d=cap(x,Y,z,(0,0,-3),(0,0,3),.95)
        for s in (-1,1):
            for q in (-1,1): d=su(d,sph(x,Y,z,(q*1.05,0,s*3.7),1.25),.6)
        return d
    obj(f,m['p'])
    for a in (-.45,.45):
        o=obj(lambda X,Y,Z:np.maximum(np.abs(np.sqrt(((X+Z)/1.414)**2+Y**2)-1.12)-.12,np.abs((Z-X)/1.414-a*2)-.32)-.05,m['t'],res=.07)
def bear(m):
    P=m['m'];e=.4
    def f(X,Y,Z):
        d=su(ell(X,Y,Z,(0,0,-1.9),(2.2,1.9,2.2)),sph(X,Y,Z,(0,-.1,1.7),2.05),.35)
        for s in (-1,1):
            d=su(d,sph(X,Y,Z,(s*1.65,.1,3.35),.85),.25);d=su(d,cap(X,Y,Z,(s*1.9,-.4,-.7),(s*3.0,-1.2,-2.0),.75,.8),.25);d=su(d,cap(X,Y,Z,(s*1.2,-.9,-3.2),(s*1.7,-2.4,-3.5),.95),.25)
        return d
    obj(f,P);obj(lambda X,Y,Z:ell(X,Y,Z,(0,-1.75,1.15),(.95,.75,.75)),m['p'])
    for s in (-1,1):
        obj(lambda X,Y,Z:sph(X,Y,Z,(s*.8,-1.85,2.1),.2),m['d'],res=.05);obj(lambda X,Y,Z:sph(X,Y,Z,(s*1.65,-.42,3.35),.5),m['p'],res=.07)
    obj(lambda X,Y,Z:ell(X,Y,Z,(0,-2.5,1.4),(.3,.2,.22)),m['d'],res=.05)
    obj(lambda X,Y,Z:ell(X,Y,Z,(0,-1.35,-1.9),(1.35,.75,1.4)),m['p'])
    obj(lambda X,Y,Z:su(su(ell(X,Y,Z,(-.75,-2.0,-.15),(.7,.35,.45)),ell(X,Y,Z,(.75,-2.0,-.15),(.7,.35,.45)),.2),sph(X,Y,Z,(0,-2.1,-.15),.3),.1),m['y'],res=.06)
def brain(m):
    def f(X,Y,Z):
        d=su(ell(X,Y,Z,(0,0,.5),(3.1,3.9,2.7)),ell(X,Y,Z,(0,1.9,-1.4),(1.9,1.4,1.2)),.4)
        a=np.sin(X*1.7+np.sin(Y*1.3)*1.6+np.sin(Z*1.1)*1.1);b=np.sin(Y*1.8+np.sin(Z*1.7+X)*1.5+np.cos(X*1.2));g=np.sin(Z*2.0+a*1.3+b*1.2)
        gy=np.clip(1-np.abs(g)*2.3,0,1)**1.3
        fis=np.exp(-(X/.17)**2)*np.clip(Z+1.2,0,1)
        return d+.3*gy+.55*fis
    obj(f,m['c'],res=.075);obj(lambda X,Y,Z:cap(X,Y,Z,(0,.7,-1.5),(0,1.0,-3.9),.75,.55),m['p'])
def stomach(m):
    def f(X,Y,Z):
        return tube(X,Y,Z,[(.2,0,4.6),(.3,0,3.0),(1.2,0,2.2),(1.75,0,1.0),(1.7,0,-.4),(1.1,0,-1.7),(-.1,0,-2.4),(-1.4,0,-2.3),(-2.5,0,-1.6),(-3.3,0,-1.9)],[.55,.62,1.35,1.75,1.8,1.65,1.45,1.15,.8,.7],1.1)
    obj(f,m['c']);obj(lambda X,Y,Z:np.maximum(np.abs(np.sqrt((X+2.6)**2*0+((X+2.45)*.75-(Z+1.75)*.62)**2+Y**2)-.95)-.13,np.abs((X+2.45)*.62+(Z+1.75)*.75)-.28)-.05,m['p'],res=.07)
def kidney(m):
    for s in (-1,1):
        def f(X,Y,Z):
            x=X*s;d=ell(x,Y,Z,(2.3,0,.5),(1.75,1.35,2.7));return ss(d,ell(x,Y,Z,(.55,0,.4),(.95,1.4,.95)),.55)
        obj(f,m['c']);obj(lambda X,Y,Z:tube(X*s,Y,Z,[(1.5,0,.4),(.9,0,-.2),(.75,0,-2.2),(.35,0,-4.3)],[.32]*4,.2),m['y'],res=.07)
def drop(m):
    def f(X,Y,Z):
        r=np.sqrt(X*X+Y*Y);return su(sph(X,Y,Z,(0,0,-1.1),2.7),cap(X,Y,Z,(0,0,.4),(0,0,3.9),1.85,.1),.8)
    obj(f,m['t']);obj(lambda X,Y,Z:sph(X,Y,Z,(-3.3,-.6,2.2),.85),m['m']);obj(lambda X,Y,Z:sph(X,Y,Z,(3.3,-.3,1.3),.55),m['p'])
def flower(m):
    for i in range(6):
        a=i*math.pi/3+.26
        def f(X,Y,Z):
            u=X*math.cos(a)+Z*math.sin(a);v=-X*math.sin(a)+Z*math.cos(a);return ell(u,Y+.10*u*u*.8,v,(2.45,.0,0),(1.95,.5,1.25))
        obj(f,m['c' if i%2 else 'p'])
    obj(lambda X,Y,Z:ell(X,Y,Z,(0,-.35,0),(1.2,.8,1.2)),m['y'])
def apple(m):
    def f(X,Y,Z):
        r=np.sqrt(X*X+Y*Y);d=su(ell(X,Y,Z,(0,0,.2),(3.1,3.1,2.8)),ell(X,Y,Z,(0,0,-1.6),(2.0,2.0,1.6)),.9)
        d=ss(d,ell(X,Y,Z,(0,0,3.3),(1.1,1.1,1.0)),.9);return ss(d,ell(X,Y,Z,(0,0,-3.6),(.8,.8,.6)),.5)
    obj(f,m['c']);obj(lambda X,Y,Z:tube(X,Y,Z,[(0,0,2.0),(.1,0,3.2),(.45,0,4.2)],[.2,.18,.24],.1),m['d'],res=.06)
    obj(lambda X,Y,Z:ell((X-1.5)*.86+(Z-3.7)*.5,Y,-(X-1.5)*.5+(Z-3.7)*.86,(0,0,0),(1.25,.28,.6)),m['t'],res=.06)
def helix(m):
    pts=lambda ph:[(2.0*math.cos(t*.9+ph),2.0*math.sin(t*.9+ph),t) for t in np.arange(-4.4,4.41,.4)]
    A,Bp=pts(0),pts(math.pi)
    obj(lambda X,Y,Z:tube(X,Y,Z,A,[.42]*len(A),.05),m['t']);obj(lambda X,Y,Z:tube(X,Y,Z,Bp,[.42]*len(Bp),.05),m['p'])
    for i in range(1,len(A)-1,2): obj(lambda X,Y,Z:cap(X,Y,Z,A[i],Bp[i],.2),m['y' if i%4==1 else 'c'],res=.08)
def bubbles(m):
    def bub(cx,cz,rx,rz,tx,mm,y):
        obj(lambda X,Y,Z:su(np.sqrt(np.maximum(np.abs(X-cx)-rx,0)**2+np.maximum(np.abs(Y-y)-.35,0)**2+np.maximum(np.abs(Z-cz)-rz,0)**2)-.95,cap(X,Y,Z,(cx+tx*.6,y,cz-rz-.5),(cx+tx,y,cz-rz-1.7),.55,.12),.3),mm)
    bub(-.9,1.4,2.1,.9,-1.2,m['t'],.4);bub(1.6,-1.7,1.5,.45,1.0,m['p'],-1.2)
    for i in (-1,0,1): obj(lambda X,Y,Z:sph(X,Y,Z,(-.9+i*1.15,-.95,1.4),.32),m['p'],res=.06)
    obj(lambda X,Y,Z:tube(X,Y,Z,[(.6,-2.5,-1.5),(1.1,-2.5,-1.95),(1.6,-2.5,-2.1),(2.1,-2.5,-1.95),(2.6,-2.5,-1.5)],[.17]*5,.1),m['c'],res=.06)
def dumbbell(m):
    r=lambda X,Y,Z:((X+Z*.35)*.944,(Z-X*.35)*.944)
    obj(lambda X,Y,Z:(lambda u,v:cap(u,Y,v,(-2.6,0,0),(2.6,0,0),.42))(*r(X,Y,Z)),m['p'])
    for s in (-1,1):
        for x,R,mm in ((2.0,2.0,'t'),(3.15,1.45,'y')):
            obj(lambda X,Y,Z:(lambda u,v:np.maximum(np.sqrt(Y*Y+v*v)-R+.25,np.abs(u-s*x)-.22)-.25)(*r(X,Y,Z)),m[mm])
def pollen(m):
    n=26;g=math.pi*(3-5**.5);D=[(math.cos(g*i)*math.sqrt(1-(1-2*(i+.5)/n)**2),math.sin(g*i)*math.sqrt(1-(1-2*(i+.5)/n)**2),1-2*(i+.5)/n) for i in range(n)]
    def f(X,Y,Z):
        d=sph(X,Y,Z,(0,0,0),2.55)
        for a in D: d=su(d,cap(X,Y,Z,[2.4*c for c in a],[3.5*c for c in a],.3,.2),.3)
        return d
    obj(f,m['y'])
    for a in D: obj(lambda X,Y,Z:sph(X,Y,Z,[3.65*c for c in a],.36),m['c'],res=.09,lo=tuple(3.65*c-.6 for c in a),hi=tuple(3.65*c+.6 for c in a),smooth=2)
def plaster(m):
    def strip(a,mm,y,L=3.4):
        c,s=math.cos(a),math.sin(a)
        obj(lambda X,Y,Z:(lambda u,v:np.sqrt(np.maximum(np.maximum(np.sqrt(np.maximum(np.abs(u)-L+.6,0)**2+np.maximum(np.abs(v)-.75,0)**2)-.6,0),0)**2+np.maximum(np.abs(Y-y-.02*u*u)-.12,0)**2)-.2)(X*c+Z*s,-X*s+Z*c),mm,smooth=6)
        obj(lambda X,Y,Z:(lambda u,v:np.sqrt(np.maximum(np.abs(u)-.9,0)**2+np.maximum(np.abs(v)-.9,0)**2+np.maximum(np.abs(Y-y+.32)-.02,0)**2)-.2)(X*c+Z*s,-X*s+Z*c),m['p'],smooth=4)
    strip(-.8,m['t'],.5);strip(.8,m['c'],-.35)
def ear(m):
    def f(X,Y,Z):
        d=ell(X,Y,Z,(0,.3,.3),(2.35,.8,3.3));d=su(d,ell(X,Y,Z,(-.75,.2,-2.9),(1.05,.7,1.15)),.7)
        a=np.linspace(-.7,3.75,30);pts=[(2.0*math.cos(t)+.05,-.35,2.35*math.sin(t)*1.18+.75) for t in a]
        d=su(d,tube(X,Y,Z,pts,[.5]*30,.2),.35)
        d=ss(d,ell(X,Y,Z,(-.15,-.75,.45),(1.25,.85,1.9)),.4)
        return su(d,tube(X,Y,Z,[(1.0,-.4,1.5),(.75,-.4,.2),(.1,-.4,-.9),(-.9,-.4,-1.2)],[.32,.36,.38,.35],.2),.25)
    obj(f,m['c'],smooth=20)
    for i,R in enumerate((3.4,4.4)):
        A=np.linspace(-.42,.42,9);obj(lambda X,Y,Z:tube(X,Y,Z,[(R*math.cos(t)+.1,-.2,R*math.sin(t)+.3) for t in A],[.2]*9,.05),m['t' if i==0 else 'y'],res=.07)
ALL=dict(bubbles=bubbles,dumbbell=dumbbell,pollen=pollen,plaster=plaster,ear=ear,heart=heart,tooth=tooth,lungs=lungs,tubes=tubes,ct=ct,capsules=capsules,bone=bone,bear=bear,brain=brain,stomach=stomach,kidney=kidney,drop=drop,flower=flower,apple=apple,helix=helix)
def scene(name,px,smp,th):
    reset();m=M();ALL[name](m);piv=add(bpy.data.objects.new('piv',None))
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH': o.parent=piv
    area('key',(-15,-20,20),(0,0,0),8,4600,'#fff1dc');area('fill',(20,-16,-2),(0,0,0),16,1100,'#c9f1f2');area('rim',(5,16,16),(0,0,0),10,1100,'#d6fbfa')
    world('#e6f6f5',.45);cam((0,-46,9.5),(0,0,-.1),142);setup(px,px,smp,alpha=True,threads=th);return piv
if __name__=='__main__':
    names,out,px,smp,th,frames=sys.argv[1].split(','),sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6])
    for n in (ALL if names==['all'] else names):
        T=time.time();piv=scene(n,px,smp,th)
        for i in range(frames):
            p=f'{out}/{n}_{i:02d}.png'
            if os.path.exists(p): continue
            piv.rotation_euler=(0,0,math.radians(-24 if frames==1 else -44+88*i/(frames-1)));render(p)
        print('icon',n,round(time.time()-T,1),flush=True)
