extends Node3D
var camera: Camera3D
var player: CharacterBody3D
var spawn := Vector3(2,8,68)
var extent := 65.0
var flying := false
var jump_requested := false
var jump_button: Button
var fly_button: Button
var lift := 0.0
var eye_y := 0.0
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
var local_assets := "user://scenes"
var top_bar: HBoxContainer
var mode_bar: HBoxContainer
var action_bar: VBoxContainer
var down_button: Button
var notice: Label
var loading := false
var current_index := 0
var look_id := -1
var scene_library: Node
var settings_menu: PopupMenu
var restore_hud: Button
var immersive := false
var camera_sensitivity := 0.003
var sunlight: DirectionalLight3D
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
	sunlight = sun
	add_child(sun)
	camera = Camera3D.new()
	add_child(camera)
	camera.current = true
	player = CharacterBody3D.new()
	player.floor_snap_length = 0.55
	player.floor_max_angle = deg_to_rad(52.0)
	player.floor_constant_speed = true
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
	top_bar = bar
	var modes := HBoxContainer.new()
	hud.add_child(modes)
	mode_bar = modes
	action_bar = VBoxContainer.new()
	hud.add_child(action_bar)
	action_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	action_bar.add_theme_constant_override("separation",12)
	var reset := Button.new()
	reset.text = "复位"
	action_bar.add_child(reset)
	reset.custom_minimum_size = Vector2(128,64)
	reset.pressed.connect(func(): set_mode(mode))
	jump_button = Button.new()
	jump_button.text = "跳跃 / 上升"
	action_bar.add_child(jump_button)
	jump_button.custom_minimum_size = Vector2(128,64)
	jump_button.button_down.connect(func(): jump_requested = true; lift = 1.0)
	jump_button.button_up.connect(func(): lift = 0.0)
	fly_button = Button.new()
	fly_button.text = "飞行"
	fly_button.toggle_mode = true
	action_bar.add_child(fly_button)
	fly_button.custom_minimum_size = Vector2(128,64)
	fly_button.toggled.connect(func(on):
		flying = on
		player.velocity = Vector3.ZERO
		lift = 0.0
		down_button.visible = on and not mode
		jump_button.text = "上升" if on else "跳跃"
		layout_hud.call_deferred()
	)
	var down := Button.new()
	down.text = "下降"
	action_bar.add_child(down)
	down_button = down
	down.custom_minimum_size = Vector2(128,64)
	down.hide()
	down.button_down.connect(func(): lift = -1.0)
	down.button_up.connect(func(): lift = 0.0)
	down.set_meta("flight_control",true)
	stick = Control.new()
	hud.add_child(stick)
	stick.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stick.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	stick.draw.connect(draw_stick)
	picker = OptionButton.new()
	picker.fit_to_longest_item = false
	picker.clip_text = true
	picker.custom_minimum_size = Vector2(220,64)
	bar.add_child(picker)
	picker.add_item("风蚀之境",0)
	if ResourceLoader.exists(paths[1]):
		picker.add_item("永冻之境",1)
	if ResourceLoader.exists(paths[2]):
		picker.add_item("熔岩之心",2)
	DirAccess.make_dir_recursive_absolute(local_assets)
	var folder := DirAccess.open(local_assets)
	if folder:
		for filename in folder.get_files():
			if filename.ends_with(".glb.bak"):
				var original := local_assets.path_join(filename.trim_suffix(".bak"))
				if not FileAccess.file_exists(original):
					DirAccess.rename_absolute(local_assets.path_join(filename),original)
		for filename in folder.get_files():
			if filename.get_extension().to_lower() == "glb" and not filename.ends_with(".part.glb"):
				var idx := paths.size()
				paths.append(local_assets.path_join(filename))
				picker.add_item(filename.get_basename(),idx)
	picker.item_selected.connect(func(i): request_world(picker.get_item_id(i)))
	picker.hide()
	scene_library = preload("res://scene_library.gd").new()
	add_child(scene_library)
	scene_library.setup(self,bar)
	for i in range(2):
		var b := Button.new()
		b.text = ["第一人称","上帝视角"][i]
		modes.add_child(b)
		b.toggle_mode = true
		mode_buttons.append(b)
		b.pressed.connect(set_mode.bind(i == 1))
	notice = Label.new()
	notice.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	notice.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(notice)
	notice.hide()
	get_viewport().size_changed.connect(layout_hud)
	load_world(0)
	if not OS.get_cmdline_user_args().has("--ui-smoke"):
		var updater = preload("res://scene_updates.gd").new()
		add_child(updater)
		updater.setup(self,bar)
	var settings := MenuButton.new()
	settings.text = "设置"
	settings.custom_minimum_size = Vector2(92,64)
	bar.add_child(settings)
	settings_menu = settings.get_popup()
	settings_menu.add_check_item("沉浸模式",0)
	settings_menu.add_check_item("场景阴影",1)
	settings_menu.set_item_checked(1,true)
	settings_menu.add_item("镜头速度：标准",2)
	settings_menu.id_pressed.connect(on_setting)
	settings_menu.about_to_popup.connect(clear_touch)
	restore_hud = Button.new()
	restore_hud.text = "显示界面"
	restore_hud.custom_minimum_size = Vector2(128,64)
	hud.add_child(restore_hud)
	restore_hud.pressed.connect(func(): set_immersive(false))
	restore_hud.hide()
	layout_hud.call_deferred()
func on_setting(id: int):
	match id:
		0:
			set_immersive(not immersive)
		1:
			sunlight.shadow_enabled = not sunlight.shadow_enabled
			settings_menu.set_item_checked(settings_menu.get_item_index(1),sunlight.shadow_enabled)
		2:
			if camera_sensitivity < 0.0025:
				camera_sensitivity = 0.003
			elif camera_sensitivity < 0.004:
				camera_sensitivity = 0.005
			else:
				camera_sensitivity = 0.002
			var speed_name := "慢" if camera_sensitivity < 0.0025 else ("标准" if camera_sensitivity < 0.004 else "快")
			settings_menu.set_item_text(settings_menu.get_item_index(2),"镜头速度：" + speed_name)
func set_immersive(enabled: bool):
	clear_touch()
	immersive = enabled
	top_bar.visible = not enabled
	mode_bar.visible = not enabled
	action_bar.visible = not enabled
	stick.visible = not enabled
	restore_hud.visible = enabled
	settings_menu.set_item_checked(settings_menu.get_item_index(0),enabled)
	layout_hud.call_deferred()
func layout_hud():
	if not is_instance_valid(top_bar):
		return
	var v := get_viewport().get_visible_rect().size
	var u := clampf(minf(v.x / 900.0,v.y / 720.0),0.5,1.5)
	var pad := 20.0 * u
	for c in [top_bar,mode_bar,action_bar]:
		c.scale = Vector2.ONE * u
		c.reset_size()
	top_bar.position = Vector2(pad,pad)
	var ms := mode_bar.get_combined_minimum_size() * u
	var stacked := top_bar.get_combined_minimum_size().x * u + ms.x + pad * 3 > v.x
	mode_bar.position = Vector2(maxf(pad,v.x-ms.x-pad),pad + (top_bar.get_combined_minimum_size().y*u+pad if stacked else 0.0))
	var a := action_bar.get_combined_minimum_size() * u
	action_bar.position = Vector2(maxf(pad,v.x-a.x-pad),maxf(pad,v.y-a.y-pad))
	notice.position = Vector2(0,v.y*0.4)
	notice.size.x = v.x
	if is_instance_valid(restore_hud):
		restore_hud.scale = Vector2.ONE * u
		restore_hud.position = Vector2(v.x - restore_hud.get_combined_minimum_size().x*u-pad,pad)
func request_world(index: int):
	if loading:
		return
	loading = true
	clear_touch()
	picker.disabled = true
	scene_library.open_button.disabled = true
	notice.text = "正在载入场景…"
	notice.show()
	await get_tree().process_frame
	await get_tree().process_frame
	load_world(index)
	loading = false
	picker.disabled = false
	scene_library.open_button.disabled = false
	if current_index == index:
		notice.hide()
	else:
		notice.text = "载入失败，已保留原场景"
		for i in range(picker.item_count):
			if picker.get_item_id(i) == current_index:
				picker.select(i)
				break
func load_world(index: int):
	if index < 0 or index >= paths.size():
		return
	var candidate: Node3D
	if paths[index].begins_with("user://"):
		var doc := GLTFDocument.new()
		var state := GLTFState.new()
		if doc.append_from_file(paths[index],state) == OK:
			candidate = doc.generate_scene(state) as Node3D
	else:
		var scene = load(paths[index])
		if scene is PackedScene:
			candidate = scene.instantiate()
	if not is_instance_valid(candidate):
		push_warning("Scene load failed: " + paths[index])
		return
	if is_instance_valid(world_model):
		remove_child(world_model)
		world_model.queue_free()
	world_model = candidate
	current_index = index
	if is_instance_valid(scene_library):
		scene_library.refresh_title()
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
	flying = false
	lift = 0.0
	jump_requested = false
	fly_button.set_pressed_no_signal(false)
	fly_button.visible = not mode
	jump_button.visible = not mode
	down_button.hide()
	jump_button.text = "跳跃"
	layout_hud.call_deferred()
	for i in range(mode_buttons.size()):
		mode_buttons[i].set_pressed_no_signal((i == 1) == mode)
	stick.queue_redraw()
	move = Vector2.ZERO
	move_id = -1
	fingers.clear()
	look_id = -1
	yaw = 0
	pitch = -0.55 if mode else -0.08
	player.position = spawn
	eye_y = spawn.y + 0.65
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
func _physics_process(delta: float):
	if loading:
		return
	if not mode:
		var forward := Vector3(-sin(yaw),0,-cos(yaw))
		var right := Vector3(cos(yaw),0,-sin(yaw))
		var motion := (right * move.x - forward * move.y) * 6.0
		player.velocity.x = motion.x
		player.velocity.z = motion.z
		if flying:
			player.velocity.y = lift * 6.0
		else:
			if jump_requested and player.is_on_floor():
				player.velocity.y = 5.5
			else:
				player.velocity.y -= 9.8 * delta
			if player.is_on_floor() and motion.length() > 0.1:
				var step_motion: Vector3 = motion * delta
				if player.test_move(player.global_transform,step_motion):
					var raised := player.global_transform
					raised.origin.y += 0.45
					if not player.test_move(player.global_transform,Vector3.UP*0.45) and not player.test_move(raised,step_motion):
						player.position.y += 0.45
		jump_requested = false
		player.move_and_slide()
		if player.position.y < spawn.y - extent * 3.0:
			player.position = spawn
			player.velocity = Vector3.ZERO
		eye_y = lerpf(eye_y,player.position.y+0.65,1.0-exp(-14.0*delta))
		camera.position = Vector3(player.position.x,eye_y,player.position.z)
func clear_touch():
	move = Vector2.ZERO
	move_id = -1
	look_id = -1
	fingers.clear()
	lift = 0.0
	jump_requested = false
	if is_instance_valid(stick):
		stick.queue_redraw()
func _notification(what):
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_APPLICATION_PAUSED:
		clear_touch()
func _input(event):
	if event is InputEventScreenTouch and not event.pressed:
		fingers.erase(event.index)
		if event.index == move_id:
			move_id = -1
			move = Vector2.ZERO
		if event.index == look_id:
			look_id = -1
			if mode and not fingers.is_empty():
				look_id = int(fingers.keys()[0])
		if is_instance_valid(stick):
			stick.queue_redraw()
func _unhandled_input(event):
	if loading or (is_instance_valid(scene_library) and scene_library.panel.visible) or (is_instance_valid(settings_menu) and settings_menu.visible):
		return
	if event is InputEventScreenTouch:
		if event.pressed:
			fingers[event.index] = event.position
			if not mode and move_id == -1 and event.position.x < get_viewport().get_visible_rect().size.x * 0.42 and event.position.y > get_viewport().get_visible_rect().size.y * 0.45:
				move_id = event.index
				start = event.position
			elif look_id == -1:
				look_id = event.index
			stick.queue_redraw()
		else:
			fingers.erase(event.index)
			if event.index == move_id:
				move_id = -1
				move = Vector2.ZERO
			if event.index == look_id:
				look_id = -1
			stick.queue_redraw()
	if event is InputEventScreenDrag:
		if not fingers.has(event.index):
			return
		if mode and fingers.size() == 2 and fingers.has(event.index):
			for k in fingers:
				if k != event.index:
					var old: float = fingers[event.index].distance_to(fingers[k])
					var now: float = event.position.distance_to(fingers[k])
					distance = clamp(distance * old / maxf(now,1.0),maxf(extent*0.02,1.0),extent*5.0)
		elif event.index == move_id:
			move = ((event.position-start)/90.0).limit_length()
			stick.queue_redraw()
		elif event.index == look_id:
			yaw -= event.relative.x * camera_sensitivity
			pitch = clamp(pitch-event.relative.y*camera_sensitivity,-1.45,1.45)
		fingers[event.index] = event.position
		update_view()
