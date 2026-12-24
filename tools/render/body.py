import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from icons import *
import icons
def shellmat(col='#ffffff',edge='#1f8a91',lo=.10,hi=.95):
    m=bpy.data.materials.new('shell');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];o=n.nodes['Material Output']
    b.inputs['Base Color'].default_value=lin(edge);b.inputs['Roughness'].default_value=.18;b.inputs['Coat Weight'].default_value=1
    t=n.nodes.new('ShaderNodeBsdfTransparent');x=n.nodes.new('ShaderNodeMixShader');w=n.nodes.new('ShaderNodeLayerWeight');w.inputs[0].default_value=.32
    r=n.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=lo;r.inputs[4].default_value=hi
    n.links.new(w.outputs['Facing'],r.inputs[0]);n.links.new(r.outputs[0],x.inputs[0]);n.links.new(t.outputs[0],x.inputs[1]);n.links.new(b.outputs[0],x.inputs[2]);n.links.new(x.outputs[0],o.inputs[0]);return m
def man(X,Y,Z):
    X=np.abs(X)
    h=su(ell(X,Y,Z,(0,0,9.9),(1.35,1.5,1.8)),cap(X,Y,Z,(0,.1,8.4),(0,.15,7.2),.72,.8),.5)
    t=su(ell(X,Y,Z,(0,0,5.0),(2.35,1.4,2.7)),ell(X,Y,Z,(0,0,1.4),(1.75,1.2,2.4)),1.3)
    t=su(t,ell(X,Y,Z,(0,.1,-1.0),(2.15,1.4,1.7)),1.1);d=su(h,t,.8)
    d=su(d,tube(X,Y,Z,[(1.7,0,6.6),(2.7,0,6.75),(5.6,0,7.55),(8.5,-.1,8.5)],[.8,.88,.62,.42],.35),.75)
    d=su(d,ell(X,Y,Z,(9.35,-.15,8.8),(.95,.32,.55)),.45)
    d=su(d,tube(X,Y,Z,[(1.15,0,-1.6),(2.1,0,-5.9),(2.35,.05,-6.6),(3.15,.15,-11.2)],[1.22,.82,.8,.45],.5),.7)
    d=su(d,cap(X,Y,Z,(3.2,.2,-11.7),(3.75,-1.3,-12.1),.5,.42),.4);return d
def group(fn,m,scale,loc,rot=0,**k):
    before=set(bpy.data.objects);fn(m,**k);e=add(bpy.data.objects.new('g',None))
    for o in set(bpy.data.objects)-before:
        if o.type=='MESH': o.parent=e
    e.scale=(scale,)*3;e.location=loc;e.rotation_euler=(0,0,rot);return e
def bones(m):
    P=m['p']
    for s in (-1,1):
        def B(a,b,r): 
            f=lambda X,Y,Z:su(su(cap(X,Y,Z,a,b,r*.6),sph(X,Y,Z,a,r*1.15),r*.6),sph(X,Y,Z,b,r*1.1),r*.6)
            lo=tuple(min(p,q)-1.1 for p,q in zip(a,b));hi=tuple(max(p,q)+1.1 for p,q in zip(a,b));obj(f,P,res=.06,lo=lo,hi=hi,smooth=6)
        B((s*1.3,0,-1.7),(s*2.1,0,-5.7),.42);B((s*2.25,0,-6.7),(s*3.05,.1,-10.9),.34);B((s*2.9,0,6.8),(s*5.3,0,7.45),.34);B((s*5.9,0,7.65),(s*8.3,-.1,8.42),.28)
LAY=dict(brain=lambda m:group(brain,m,.31,(0,-.1,10.35)),lungs=lambda m:group(lungs,m,.44,(0,.1,5.1)),heart=lambda m:group(heart,m,.24,(.42,-.95,4.7),ecg=False),
 stomach=lambda m:group(stomach,m,.27,(.3,-.35,2.0)),kidney=lambda m:group(kidney,m,.32,(0,.1,.35)),bones=bones)
if __name__=='__main__':
    which,out,px,smp,th=sys.argv[1].split(','),sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
    for w in which:
        T=time.time();reset();m=M()
        if w=='shell':
            o=sdf_mesh('man',man,(-11,-2.6,-13),(11,2.6,12.4),.09);o.data.materials.append(shellmat());q=o.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=10
        elif w=='geo':
            G=mat('rail','#1f8a91',rough=.35,coat=.5)
            bpy.ops.mesh.primitive_torus_add(major_radius=13.4,minor_radius=.085,major_segments=220,location=(0,1.8,.9),rotation=(math.pi/2,0,0));c=bpy.context.object;shade(c);c.data.materials.append(G)
            q=bpy.data.curves.new('sq','CURVE');q.dimensions='3D';sp=q.splines.new('POLY');k=11.4;sp.points.add(3)
            for i,p in enumerate([(-k,-12.5),(k,-12.5),(k,-12.5+2*k),(-k,-12.5+2*k)]): sp.points[i].co=(p[0],1.8,p[1],1)
            sp.use_cyclic_u=True;q.bevel_depth=.085;s=add(bpy.data.objects.new('SQ',q));q.materials.append(G)
        else: LAY[w](m)
        area('key',(-22,-30,30),(0,0,2),14,11000,'#fff1dc');area('fill',(30,-26,-2),(0,0,0),24,2600,'#c9f1f2');area('rim',(8,20,24),(0,0,2),14,1600,'#d6fbfa')
        world('#e6f6f5',.5);cam((-10,-86,6),(0,0,.7),108);setup(px,px,smp,alpha=True,threads=th)
        bpy.context.scene.cycles.transparent_max_bounces=12;bpy.context.scene.cycles.adaptive_threshold=.02
        render(f'{out}/{w}.png');print('layer',w,round(time.time()-T,1),flush=True)
