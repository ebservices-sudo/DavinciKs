import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import common
FPS=24;INTRO=2.75;LOOP=3.0
cl=lambda x:max(0,min(1,x)); R=lambda t,a,b:cl((t-a)/(b-a)); sm=lambda x:x*x*(3-2*x)
def back(x,c=1.9): x-=1; return 1+(c+1)*x**3+c*x**2
def bounce(x):
    if x<.55: return (x/.55)**2
    if x<.82: u=(x-.685)/.135; return 1-.16*(1-u*u)
    u=(x-.91)/.09; return 1-.04*(1-u*u)
def build(sq=False):
    reset()
    P=mat('porcelain','#fafbfa',rough=.24,coat=.6);W=mat('wall','#1f8a91',rough=.8);G=mat('rail','#46adb1',rough=.4,coat=.3)
    o={k:limb(k,depth=1.9,puff=1.55,res=.14) for k in PATHS}
    for x in o.values(): x.data.materials.append(P)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=72,ring_count=44,radius=3.35);h=bpy.context.object;shade(h);h.data.materials.append(P);h.location=(0,0,CY-3.479);o['HEAD']=h
    bpy.ops.mesh.primitive_plane_add(size=600,location=(0,5.2,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(W)
    bpy.ops.mesh.primitive_torus_add(major_radius=21.5,minor_radius=.2,major_segments=220,minor_segments=16,location=(0,4.9,0),rotation=(math.pi/2,0,0));c=bpy.context.object;shade(c);c.data.materials.append(G);o['RING']=c
    q=bpy.data.curves.new('sq','CURVE');q.dimensions='3D';sp=q.splines.new('POLY');k=17.6;sp.points.add(3)
    for i,p in enumerate([(-k,-k),(k,-k),(k,k),(-k,k)]): sp.points[i].co=(p[0],0,p[1],1)
    sp.use_cyclic_u=True;q.bevel_depth=.2;s=add(bpy.data.objects.new('SQ',q));s.location=(0,4.9,-1.2);q.materials.append(G);o['SQ']=s
    area('key',(-34,-40,40),(0,0,0),13,34000,'#fff1dc');area('fill',(44,-40,-6),(0,0,0),34,4200,'#c9f1f2');area('top',(4,-10,46),(0,2,0),12,5000)
    world('#bfe9e8',.30)
    c=cam((-30,-112,15),(0,0,-.4),57);c.data.shift_x=0 if sq else -.215;c.data.shift_y=.012
    for k in ('ARMS','LEGS','LB','RB'):
        m=o[k].data;a=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',a);o[k]['n']=len(m.vertices);REST[k]=a.reshape(-1,3).copy()
    return o
REST={}
def bend(o,k,deg,piv):
    v=REST[k].copy();x=v[:,0];w=np.clip(np.abs(x)/4.5,0,1);w=w*w*(3-2*w);th=np.radians(deg)*w*np.sign(x)
    dx=x;dz=v[:,2]-piv;v[:,0]=dx*np.cos(th)-dz*np.sin(th);v[:,2]=piv+dx*np.sin(th)+dz*np.cos(th)
    o[k].data.vertices.foreach_set('co',v.ravel());o[k].data.update()
def pose(o,t):
    """t seconds. 0..INTRO assembles and stretches; INTRO..INTRO+LOOP is a seamless breath."""
    st=R(t,1.35,2.6);j=math.sin(st*math.pi*2)*(1-st)**.55*1.5 if 0<st<1 else 0   # one stretch, damped
    b=(1-math.cos(2*math.pi*(t-INTRO)/LOOP))/2 if t>INTRO else 0
    arm=(9 if j>0 else 24)*j+3.5*b; leg=-15*j-3*b; side=17*j+6*b; hop=1.9*max(0,j)+.5*b
    bend(o,'ARMS',arm,1.4);bend(o,'LEGS',leg,-3.7)
    s=back(sm(R(t,.05,.8)));o['LEGS'].scale=(max(s,.001),)*3;o['LEGS'].location=(0,(1-s)*-10,(1-s)*-12+hop*.35)
    s=back(sm(R(t,.25,1.0)));o['ARMS'].scale=(max(s,.001),)*3;o['ARMS'].location=(0,(1-s)*-10,(1-s)*12+hop)
    for k,sg,a in (('LB',-1,.42),('RB',1,.5)):
        s=back(sm(R(t,a,a+.7)));px=sg*9.5;pz=-.8;o[k].scale=(max(s,.001),)*3;an=math.radians(-sg*(side+(1-s)*120))
        # rotate about the limb's own centre
        o[k].rotation_euler=(0,an,0);c,sn=math.cos(an),math.sin(an);sc=max(s,.001)
        o[k].location=(px-sc*(c*px+sn*pz),(1-s)*-9,pz-sc*(-sn*px+c*pz)+hop*.7)
    d=bounce(R(t,.72,1.4));o['HEAD'].location=(0,(1-d)*-6,CY-3.479+(1-d)*26+hop*1.7);o['HEAD'].scale=(1,1,1) if t>.72 else (.001,)*3
    s=back(sm(R(t,0,1.05)),1.2);o['RING'].scale=(max(s,.01),)*3
    s=back(sm(R(t,.12,1.2)),1.2);o['SQ'].scale=(max(s,.01),)*3;o['SQ'].rotation_euler=(0,(1-s)*1.5,0)
if __name__=='__main__':
    out,w,h,smp,th,frames=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
    o=build();setup(w,h,smp,threads=th);bpy.context.scene.cycles.adaptive_threshold=.05 if smp<20 else .02
    if ':' in frames: a,b,st=map(int,frames.split(':'));fr=range(a,b,st)
    else: fr=[int(x) for x in frames.split(',')]
    for f in fr:
        p=f'{out}/{f:04d}.png'
        if os.path.exists(p): continue
        T=time.time();pose(o,f/FPS);render(p);print('frame',f,round(time.time()-T,1),flush=True)
