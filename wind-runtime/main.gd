extends Node3D
var camera: Camera3D
var world_model: Node3D
var picker: OptionButton
var mode := false
var yaw := 0.0
var pitch := -0.15
var distance := 65.0
var center := Vector3.ZERO
var fingers := {}
var move := Vector2.ZERO
var move_id := -1
var start := Vector2.ZERO
var paths := ["res://assets/wind_mobile.glb", "res://assets/aurora.glb"]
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
	camera.far = 2000
	var layer := CanvasLayer.new()
	add_child(layer)
	var bar := HBoxContainer.new()
	layer.add_child(bar)
	bar.position = Vector2(24,24)
	picker = OptionButton.new()
	bar.add_child(picker)
	picker.add_item("风蚀之境",0)
	if ResourceLoader.exists(paths[1]):
		picker.add_item("永冻之境",1)
	picker.item_selected.connect(load_world)
	for i in range(2):
		var b := Button.new()
		b.text = ["第一人称","上帝视角"][i]
		bar.add_child(b)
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
	center = Vector3.ZERO
	distance = 65.0
	set_mode(mode)
func set_mode(orbit: bool):
	mode = orbit
	move = Vector2.ZERO
	move_id = -1
	fingers.clear()
	yaw = 0
	pitch = -0.55 if mode else -0.08
	camera.position = Vector3(2,8,68)
	update_view()
func update_view():
	camera.rotation = Vector3(pitch,yaw,0)
	if mode:
		camera.position = center + camera.basis.z * distance
func _process(delta):
	if not mode:
		var forward := Vector3(-sin(yaw),0,-cos(yaw))
		var right := Vector3(cos(yaw),0,-sin(yaw))
		camera.position += (right * move.x - forward * move.y) * delta * 12.0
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
					distance = clamp(distance * old / maxf(now,1.0),3.0,500.0)
		elif event.index == move_id:
			move = ((event.position-start)/90.0).limit_length()
		else:
			yaw -= event.relative.x * 0.003
			pitch = clamp(pitch-event.relative.y*0.003,-1.45,1.45)
		fingers[event.index] = event.position
		update_view()
