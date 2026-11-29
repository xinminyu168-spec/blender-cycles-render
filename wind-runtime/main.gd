extends Node3D
var camera: Camera3D
var player: CharacterBody3D
var spawn := Vector3(2,8,68)
var extent := 65.0
var world_model: Node3D
var picker: OptionButton
var hud: Control
var stick: Control
var mode_buttons: Array[Button] = []
var mode := false
var yaw := 0.0
var pitch := -0.15
var distance := 65.0
var center := Vector3.ZERO
var fingers := {}
var move := Vector2.ZERO
var move_id := -1
var start := Vector2.ZERO
var paths := ["res://assets/wind_mobile.glb", "res://assets/aurora.glb", "res://assets/lava.glb"]
func _ready():
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	sky.sky_material = ProceduralSkyMaterial.new()
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-22,130,0)
	sun.shadow_enabled = true
	add_child(sun)
	camera = Camera3D.new()
	add_child(camera)
	camera.current = true
	player = CharacterBody3D.new()
	add_child(player)
	var collider := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.35
	capsule.height = 1.8
	collider.shape = capsule
	player.add_child(collider)
	camera.far = 2000
	var layer := CanvasLayer.new()
	add_child(layer)
	hud = Control.new()
	layer.add_child(hud)
	hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var theme_ui := Theme.new()
	theme_ui.default_font_size = 24
	for kind in ["Button","OptionButton"]:
		for state in ["normal","hover","pressed","focus"]:
			var style := StyleBoxFlat.new()
			style.bg_color = Color(0.06,0.09,0.12,0.76) if state != "pressed" else Color(0.22,0.35,0.40,0.9)
			style.set_corner_radius_all(14)
			style.set_border_width_all(1)
			style.border_color = Color(0.85,0.9,0.92,0.35)
			style.content_margin_left = 20
			style.content_margin_right = 20
			style.content_margin_top = 12
			style.content_margin_bottom = 12
			theme_ui.set_stylebox(state,kind,style)
	hud.theme = theme_ui
	var bar := HBoxContainer.new()
	hud.add_child(bar)
	bar.position = Vector2(36,28)
	var modes := HBoxContainer.new()
	hud.add_child(modes)
	modes.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	modes.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	modes.position = Vector2(get_viewport().get_visible_rect().size.x-350,28)
	var reset := Button.new()
	reset.text = "复位"
	hud.add_child(reset)
	reset.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_RIGHT)
	reset.position = get_viewport().get_visible_rect().size - Vector2(150,100)
	reset.pressed.connect(func(): set_mode(mode))
	stick = Control.new()
	hud.add_child(stick)
	stick.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stick.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	stick.draw.connect(draw_stick)
	picker = OptionButton.new()
	bar.add_child(picker)
	picker.add_item("风蚀之境",0)
	if ResourceLoader.exists(paths[1]):
		picker.add_item("永冻之境",1)
	if ResourceLoader.exists(paths[2]):
		picker.add_item("熔岩之心",2)
	picker.item_selected.connect(func(i): load_world(picker.get_item_id(i)))
	for i in range(2):
		var b := Button.new()
		b.text = ["第一人称","上帝视角"][i]
		modes.add_child(b)
		b.toggle_mode = true
		mode_buttons.append(b)
		b.pressed.connect(set_mode.bind(i == 1))
	load_world(0)
func load_world(index: int):
	if is_instance_valid(world_model):
		remove_child(world_model)
		world_model.queue_free()
	var scene = load(paths[index])
	if scene is PackedScene:
		world_model = scene.instantiate()
		add_child(world_model)
	var bounds := AABB()
	var first := true
	if is_instance_valid(world_model):
		for n in world_model.find_children("*","MeshInstance3D",true,false):
			if n.mesh == null:
				continue
			var box: AABB = n.global_transform * n.get_aabb()
			bounds = box if first else bounds.merge(box)
			first = false
			n.create_trimesh_collision()
	center = bounds.get_center()
	extent = maxf(bounds.size.length() * 0.65, 10.0)
	distance = extent
	spawn = Vector3(center.x,bounds.end.y+2.0,center.z)
	set_mode(mode)
func set_mode(orbit: bool):
	mode = orbit
	for i in range(mode_buttons.size()):
		mode_buttons[i].set_pressed_no_signal((i == 1) == mode)
	stick.queue_redraw()
	move = Vector2.ZERO
	move_id = -1
	fingers.clear()
	yaw = 0
	pitch = -0.55 if mode else -0.08
	player.position = spawn
	player.velocity = Vector3.ZERO
	camera.position = spawn
	update_view()
func update_view():
	camera.rotation = Vector3(pitch,yaw,0)
	if mode:
		camera.position = center + camera.basis.z * distance
func draw_stick():
	if mode:
		return
	var p := start if move_id != -1 else Vector2(150,get_viewport().get_visible_rect().size.y-150)
	stick.draw_circle(p,74,Color(0.08,0.12,0.15,0.25))
	stick.draw_arc(p,74,0,TAU,64,Color(1,1,1,0.35),2,true)
	stick.draw_circle(p+move*60,28,Color(1,1,1,0.38))
func _physics_process(delta):
	stick.queue_redraw()
	if not mode:
		var forward := Vector3(-sin(yaw),0,-cos(yaw))
		var right := Vector3(cos(yaw),0,-sin(yaw))
		var motion := (right * move.x - forward * move.y) * 6.0
		player.velocity.x = motion.x
		player.velocity.z = motion.z
		player.velocity.y -= 9.8 * delta
		player.move_and_slide()
		if player.position.y < spawn.y - extent * 3.0:
			player.position = spawn
			player.velocity = Vector3.ZERO
		camera.position = player.position + Vector3(0,0.65,0)
func _unhandled_input(event):
	if event is InputEventScreenTouch:
		if event.pressed:
			fingers[event.index] = event.position
			if not mode and event.position.x < get_viewport().get_visible_rect().size.x * 0.4:
				move_id = event.index
				start = event.position
		else:
			fingers.erase(event.index)
			if event.index == move_id:
				move_id = -1
				move = Vector2.ZERO
	if event is InputEventScreenDrag:
		if mode and fingers.size() == 2 and fingers.has(event.index):
			for k in fingers:
				if k != event.index:
					var old: float = fingers[event.index].distance_to(fingers[k])
					var now: float = event.position.distance_to(fingers[k])
					distance = clamp(distance * old / maxf(now,1.0),maxf(extent*0.02,1.0),extent*5.0)
		elif event.index == move_id:
			move = ((event.position-start)/90.0).limit_length()
		else:
			yaw -= event.relative.x * 0.003
			pitch = clamp(pitch-event.relative.y*0.003,-1.45,1.45)
		fingers[event.index] = event.position
		update_view()
