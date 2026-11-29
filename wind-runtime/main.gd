extends Node3D
var camera: Camera3D
var hud: Label
var yaw := 0.0
var pitch := -0.08
func _ready():
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_material := ProceduralSkyMaterial.new()
	sky.sky_material = sky_material
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	var world := WorldEnvironment.new()
	world.environment = env
	add_child(world)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-22, 130, 0)
	sun.light_color = Color(1.0, 0.84, 0.65)
	sun.shadow_enabled = true
	add_child(sun)
	camera = Camera3D.new()
	add_child(camera)
	camera.position = Vector3(2, 8, 68)
	camera.rotation = Vector3(pitch, yaw, 0)
	camera.far = 500
	camera.current = true
	var layer := CanvasLayer.new()
	add_child(layer)
	hud = Label.new()
	layer.add_child(hud)
	hud.position = Vector2(24, 24)
	var path := "res://assets/wind_mobile.glb"
	if ResourceLoader.exists(path):
		var packed = load(path)
		if packed is PackedScene:
			add_child(packed.instantiate())
	else:
		push_error("Missing wind_mobile.glb")
func _process(delta):
	hud.text = "FPS: %d | %.2f ms | Draws: %d | Triangles: %d" % [Engine.get_frames_per_second(), delta * 1000.0, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)]
	var move := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	camera.position += camera.global_transform.basis * Vector3(move.x, 0, move.y) * delta * 12.0
func _input(event):
	if event is InputEventScreenDrag:
		if event.position.x < get_viewport().get_visible_rect().size.x * 0.4:
			camera.position += camera.global_transform.basis * Vector3(-event.relative.x, 0, -event.relative.y) * 0.04
		else:
			yaw -= event.relative.x * 0.003
			pitch = clamp(pitch - event.relative.y * 0.003, -1.4, 1.4)
			camera.rotation = Vector3(pitch, yaw, 0)
