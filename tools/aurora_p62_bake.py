import bpy, math, json, re
from pathlib import Path
from collections import Counter
import numpy as np
s=bpy.context.scene;s.frame_set(49)
out=Path('aurora_p62_output').resolve();out.mkdir(exist_ok=True)
maps=out/'textures';maps.mkdir(exist_ok=True)
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=8
s.render.bake.use_selected_to_active=False;s.render.bake.margin=8;s.render.bake.use_clear=True
original={o.name:tuple(tuple(r) for r in o.matrix_world) for o in s.objects if o.type=='MESH'}
heroes=sorted([o for o in s.objects if o.type=='MESH' and o.name.startswith('P55_crystal')],key=lambda o:o.name)
terrain=sorted([o for o in s.objects if o.type=='MESH' and o.name.startswith(('GLACIER_terraced','MOUNTAIN_ridge'))],key=lambda o:o.name)
core=bpy.data.objects['CROWN_hovering_core']
lake=sorted([o for o in s.objects if o.type=='MESH' and o.name.startswith('LAKE_plate')],key=lambda o:o.name)
assert len(heroes)==6 and len(terrain)==7 and lake
targets=heroes+terrain+[core,lake[len(lake)//2]]
qa=[]
def image_pixels(im):
    a=np.empty(len(im.pixels),dtype=np.float32);im.pixels.foreach_get(a);return a.reshape(-1,4)
def bake(obj,source,kind,size,key):
    image=bpy.data.images.new(key+'_'+kind,width=size,height=size,alpha=False,float_buffer=False)
    image.colorspace_settings.name='sRGB' if kind=='basecolor' else 'Non-Color'
    saved=[]
    for mat in source:
        n=mat.node_tree.nodes;l=mat.node_tree.links
        p=next(x for x in n if x.type=='BSDF_PRINCIPLED')
        o=next(x for x in n if x.type=='OUTPUT_MATERIAL' and x.is_active_output)
        tex=n.new('ShaderNodeTexImage');tex.image=image
        for nd in n:nd.select=False
        tex.select=True;n.active=tex
        old=o.inputs['Surface'].links[0].from_socket
        volume=o.inputs['Volume'].links[0].from_socket if o.inputs['Volume'].is_linked else None
        if volume:l.remove(o.inputs['Volume'].links[0])
        em=None
        if kind!='normal':
            em=n.new('ShaderNodeEmission')
            socket=p.inputs[{'basecolor':'Base Color','roughness':'Roughness','metallic':'Metallic'}[kind]]
            if socket.is_linked:l.new(socket.links[0].from_socket,em.inputs['Color'])
            else:
                v=socket.default_value
                em.inputs['Color'].default_value=(float(v),float(v),float(v),1) if isinstance(v,(int,float)) else tuple(v)
            l.new(em.outputs[0],o.inputs['Surface'])
        saved.append((mat,o,old,volume,em,tex))
    bpy.context.view_layer.objects.active=obj
    result=bpy.ops.object.bake(type='NORMAL' if kind=='normal' else 'EMIT',normal_space='TANGENT')
    assert 'FINISHED' in result,(obj.name,kind,result)
    for mat,o,old,volume,em,tex in saved:
        n=mat.node_tree.nodes;l=mat.node_tree.links
        l.new(old,o.inputs['Surface'])
        if volume:l.new(volume,o.inputs['Volume'])
        if em:n.remove(em)
        n.remove(tex)
    a=image_pixels(image)
    assert np.isfinite(a).all() and a[:,:3].max()>.025,(obj.name,kind,'empty map')
    file=maps/(key+'_'+kind+'.png');image.filepath_raw=str(file);image.file_format='PNG';image.save()
    image.pack()
    return image,{'file':file.name,'size':size,'min':float(a[:,:3].min()),'max':float(a[:,:3].max()),'std':float(a[:,:3].std())}
for index,obj in enumerate(targets):
    key='%02d_'%index+re.sub(r'[^A-Za-z0-9_]+','_',obj.name)
    print('BAKE_START',obj.name,flush=True)
    # Detach the instance before UV edits. Keep original transforms and geometry.
    old_slots=[slot.material for slot in obj.material_slots]
    obj.data=obj.data.copy()
    for i,mat in enumerate(old_slots):
        assert mat and mat.use_nodes,obj.name
        slot=obj.material_slots[i];slot.link='DATA';slot.material=mat.copy()
    source=list(dict.fromkeys(slot.material for slot in obj.material_slots))
    bpy.ops.object.select_all(action='DESELECT');obj.hide_set(False);obj.select_set(True);bpy.context.view_layer.objects.active=obj
    # Dedicated unique UV atlas; original layers remain untouched.
    uv=obj.data.uv_layers.new(name='P62_BakeUV');obj.data.uv_layers.active=uv;uv.active_render=True
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.025)
    bpy.ops.object.mode_set(mode='OBJECT')
    size=1024 if obj in heroes or obj==core else 512
    images={};stats={}
    for kind in (['basecolor','roughness','normal','metallic'] if obj==core else ['basecolor','roughness','normal']):
        images[kind],stats[kind]=bake(obj,source,kind,size,key)
    m=bpy.data.materials.new('P62 baked '+obj.name);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
    tc=n.new('ShaderNodeUVMap');tc.uv_map='P62_BakeUV'
    for kind,im in images.items():
        tex=n.new('ShaderNodeTexImage');tex.image=im;l.new(tc.outputs[0],tex.inputs['Vector'])
        if kind=='normal':
            normal=n.new('ShaderNodeNormalMap');normal.uv_map='P62_BakeUV';l.new(tex.outputs['Color'],normal.inputs['Color']);l.new(normal.outputs['Normal'],p.inputs['Normal'])
        else:l.new(tex.outputs['Color'],p.inputs[{'basecolor':'Base Color','roughness':'Roughness','metallic':'Metallic'}[kind]])
    # Volumetric absorption and frost-dependent transmission are approximated, not baked.
    if obj in heroes:
        p.inputs['IOR'].default_value=1.31;p.inputs['Transmission Weight'].default_value=.35
    elif obj==core:
        p.inputs['IOR'].default_value=1.46;p.inputs['Transmission Weight'].default_value=.24
        p.inputs['Emission Color'].default_value=(.6,.19,.02,1);p.inputs['Emission Strength'].default_value=.25
    elif obj in lake:
        p.inputs['IOR'].default_value=1.31;p.inputs['Transmission Weight'].default_value=.05
    for slot in obj.material_slots:slot.link='DATA'
    obj.data.materials.clear();obj.data.materials.append(m)
    for face in obj.data.polygons:face.material_index=0
    qa.append({'object':obj.name,'vertices':len(obj.data.vertices),'maps':stats})
    print('BAKE_COMPLETE',obj.name,flush=True)
assert all(tuple(tuple(r) for r in bpy.data.objects[k].matrix_world)==v for k,v in original.items())
# Native source P61 remains unchanged. Save a separate mobile candidate.
s.cycles.samples=16
s.render.resolution_x=960;s.render.resolution_y=540;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.filepath=str(out/'P62_baked_preview.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'P62_mobile_candidate.blend'))
bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action='DESELECT')
for ob in s.objects:
    if ob.type in {'MESH','CURVE'} and not ob.hide_render and not ob.name.startswith(('P58 aurora','P58 local crown volume')):ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'P62_Aurora_mobile.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=True)
(out/'qa.json').write_text(json.dumps({'source':'P61_Aurora.blend','blender':bpy.app.version_string,'original_meshes_preserved':len(original),'transforms_preserved':True,'baked_objects':len(qa),'maps':sum(len(x['maps']) for x in qa),'objects':qa,'all_scene_materials_baked':False,'volume_absorption_baked':False,'runtime_verified':False},indent=2))
