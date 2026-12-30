import sys; KE=sys.argv[1]; sys.argv=["x","1300","820","24","x"]; exec(open("/home/claude/ufuk/seni/langit.py").read())
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(.55,.72,.95,1); w.node_tree.nodes["Background"].inputs[1].default_value=.7
s=bpy.data.lights.new("s","SUN"); s.energy=7.2; s.color=(1,.87,.68); so=bpy.data.objects.new("s",s); so.rotation_euler=(math.radians(50),0,math.radians(-48)); sc.collection.objects.link(so)
c=bpy.data.cameras.new("c"); c.type="ORTHO"; c.ortho_scale=1180; c.clip_end=9000; co=bpy.data.objects.new("c",c); co.location=(0,-1500,900); co.rotation_euler=(math.radians(61),0,0); sc.collection.objects.link(co); sc.camera=co
r=sc.render; r.engine="CYCLES"; sc.cycles.samples=20; sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; r.film_transparent=True; r.resolution_x=1300; r.resolution_y=820; r.image_settings.color_mode="RGBA"; sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Punchy"; sc.view_settings.exposure=.95
for i,(l,t,b,q) in enumerate(((620,150,3,.9),(460,120,8,1.0),(560,190,15,.8),(330,90,22,1.1))):
    o=awan("a",(0,0,0),l,t,b,4.2,tebal=q); r.filepath=f"{KE}/awan{i}.png"; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
