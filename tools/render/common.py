import bpy, math, numpy as np
from svgpathtools import parse_path
from mathutils import Vector
PATHS={'LB':"M10.2717 16.1129L10.2704 16.1136C10.0799 16.237 9.8578 16.3024 9.63088 16.3026L1.17807 16.3045C0.527552 16.3047 0 15.7771 0 15.1266V13.3104C0 12.5604 0.69158 12.0013 1.42495 12.1586L9.87888 13.9723C10.9049 14.1923 11.1527 15.543 10.2717 16.1129Z",
'ARMS':"M14.7139 13.6302L4.14621 6.8033C3.51622 6.39631 3.42198 5.51197 3.95213 4.98144L5.23656 3.69608C5.69636 3.23591 6.44224 3.23571 6.90241 3.69551L14.5202 11.3097C14.9803 11.7695 15.7262 11.7693 16.186 11.3092L23.7983 3.69141C24.2581 3.23142 25.0038 3.23105 25.464 3.69086L26.7492 4.97528C27.2799 5.50544 27.1862 6.38996 26.5564 6.79752L15.9927 13.6298C15.6036 13.8816 15.1031 13.8816 14.7139 13.6302Z",
'LEGS':"M15.9882 16.7161L26.5558 23.543C27.1858 23.95 27.28 24.8343 26.7499 25.3649L25.4655 26.6502C25.0056 27.1104 24.2598 27.1106 23.7996 26.6508L16.1819 19.0366C15.7217 18.5768 14.9758 18.577 14.516 19.0371L6.90368 26.6547C6.44388 27.1149 5.69819 27.1152 5.23802 26.6554L3.95284 25.371C3.42212 24.8409 3.51581 23.9563 4.14561 23.5488L14.7093 16.7165C15.0984 16.4647 15.5989 16.4647 15.9882 16.7161Z",
'RB':"M29.5267 16.3034L21.0733 16.3052C20.8464 16.3052 20.6243 16.2397 20.4338 16.1168C19.5524 15.5472 19.7995 14.1964 20.8253 13.9758L29.2789 12.1579C30.0122 12.0002 30.7044 12.5593 30.7044 13.3094V15.1255C30.7044 15.776 30.177 16.3032 29.5267 16.3034Z"}
CX,CY=15.352,14.0
def poly(name,n=260):
    p=parse_path(PATHS[name]); pts=[p.point(p.ilength(p.length()*i/n)) for i in range(n)]
    return [((z.real-CX),-(z.imag-CY)) for z in pts]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(h):
    h=h.lstrip('#');r=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in r)+(1,)
def mat(name,col,rough=.35,coat=.0,trans=0,sss=0,metal=0,ior=1.45,emit=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=lin(col) if isinstance(col,str) else col
    b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    b.inputs['Transmission Weight'].default_value=trans;b.inputs['Metallic'].default_value=metal;b.inputs['IOR'].default_value=ior
    b.inputs['Subsurface Weight'].default_value=sss
    if sss: b.inputs['Subsurface Scale'].default_value=.25
    if emit: b.inputs['Emission Color'].default_value=lin(col); b.inputs['Emission Strength'].default_value=emit
    return m
def shade(o,on=True):
    for p in o.data.polygons: p.use_smooth=on
def add(o): bpy.context.scene.collection.objects.link(o); return o
def sdf_mesh(name,f,lo,hi,res=.12):
    """implicit surface (f<0 inside, numpy arrays) -> smooth mesh"""
    from skimage.measure import marching_cubes
    ax=[np.arange(l,h+res,res) for l,h in zip(lo,hi)]
    X,Y,Z=np.meshgrid(*ax,indexing='ij'); V=f(X,Y,Z)
    v,fa,_,_=marching_cubes(V.astype(np.float32),0,spacing=(res,)*3); v+=np.array(lo)
    me=bpy.data.meshes.new(name); me.from_pydata(v.tolist(),[],fa[:,::-1].tolist()); me.update()
    o=add(bpy.data.objects.new(name,me)); shade(o); return o
def limb(name,depth=1.5,puff=1.15,res=.13):
    """logo silhouette inflated into a soft porcelain pillow; faces +y toward camera (-y)"""
    from shapely.geometry import Polygon
    from shapely import contains_xy, distance, points
    P=Polygon(poly(name)).buffer(0); a=P.bounds
    def f(X,Y,Z):
        x2=X[:,0,:];z2=Z[:,0,:]
        d=distance(points(x2,z2),P.exterior); s=np.where(contains_xy(P,x2,z2),-d,d)
        s=s[:,None,:]
        r=puff
        qx=s+r; qy=np.abs(Y)-(depth-r)
        return np.sqrt(np.maximum(qx,0)**2+np.maximum(qy,0)**2)+np.minimum(np.maximum(qx,qy),0)-r
    return sdf_mesh(name,f,(a[0]-.5,-depth-.4,a[1]-.5),(a[2]+.5,depth+.4,a[3]+.5),res)
def area(name,loc,target,size,power,col='#ffffff',spread=180):
    L=bpy.data.lights.new(name,'AREA');L.size=size;L.energy=power;L.color=lin(col)[:3]
    o=add(bpy.data.objects.new(name,L));o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,target,lens=70):
    c=bpy.data.cameras.new('cam');c.lens=lens;o=add(bpy.data.objects.new('cam',c));o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o;return o
def world(col,s=1):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background']
    b.inputs[0].default_value=lin(col);b.inputs[1].default_value=s
def setup(w,h,samples=24,alpha=False,threads=0):
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=samples;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE'
    c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.max_bounces=3;c.diffuse_bounces=2;c.glossy_bounces=2;c.denoising_quality='FAST';c.denoising_prefilter='FAST';c.transmission_bounces=5;c.caustics_reflective=False;c.caustics_refractive=False
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=alpha;s.render.use_persistent_data=True
    if threads: s.render.threads_mode='FIXED';s.render.threads=threads
    s.view_settings.view_transform='Standard'
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'
def render(path):
    bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)
