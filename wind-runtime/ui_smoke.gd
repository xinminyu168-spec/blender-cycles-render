extends SceneTree

func _initialize():
	run.call_deferred()

func verify(ok: bool, label: String) -> bool:
	if not ok:
		push_error("UI_SMOKE_FAIL " + label)
		quit(1)
		return false
	print("UI_SMOKE_PASS " + label)
	return true

func run():
	var app = load("res://main.tscn").instantiate()
	root.add_child(app)
	await process_frame
	await process_frame
	if not verify(is_instance_valid(app.world_model),"world loaded"):
		return
	if not verify(app.picker.item_count >= 1,"scene picker"):
		return
	app.set_mode(true)
	if not verify(not app.jump_button.visible and not app.fly_button.visible,"orbit controls"):
		return
	app.set_mode(false)
	app.fly_button.button_pressed = true
	if not verify(app.down_button.visible,"flight controls"):
		return
	app.fly_button.button_pressed = false
	if not verify(not app.down_button.visible,"walk controls"):
		return
	app.set_immersive(true)
	if not verify(app.restore_hud.visible and not app.top_bar.visible,"immersive enter"):
		return
	app.set_immersive(false)
	if not verify(not app.restore_hud.visible and app.top_bar.visible,"immersive exit"):
		return
	var touch := InputEventScreenTouch.new()
	touch.index = 4
	touch.pressed = true
	touch.position = root.get_visible_rect().size * Vector2(0.1,0.8)
	app._unhandled_input(touch)
	if not verify(app.move_id == 4,"move touch claimed"):
		return
	touch.pressed = false
	app._input(touch)
	if not verify(app.move_id == -1 and app.move == Vector2.ZERO,"GUI-consumed release recovery"):
		return
	app.on_setting(1)
	if not verify(not app.sunlight.shadow_enabled,"shadow toggle"):
		return
	var old = app.world_model
	app.load_world(-1)
	if not verify(app.world_model == old,"invalid scene preserves current"):
		return
	app.scene_library.selected_id = 0
	app.scene_library.refresh_list()
	if not verify(app.scene_library.list.item_count >= 1,"scene library populated"):
		return
	app.scene_library.search.text = "__no_match__"
	app.scene_library.refresh_list()
	if not verify(app.scene_library.list.item_count == 0 and app.scene_library.enter_button.disabled,"search empty"):
		return
	app.scene_library.search.text = ""
	app.scene_library.selected_id = 0
	app.scene_library.refresh_list()
	if not verify(not app.scene_library.rename_scene(0," "),"empty name rejected"):
		return
	if not verify(app.scene_library.rename_scene(0,"测试场景"),"alias saved"):
		return
	var saved := ConfigFile.new()
	saved.load("user://scene_labels.cfg")
	if not verify(saved.get_value("aliases",app.paths[0],"") == "测试场景","alias persists"):
		return
	app.scene_library.selected_id = 0
	app.scene_library.show_rename()
	if not verify(app.scene_library.editing_id == 0 and app.scene_library.edit_row.visible,"inline rename opens"):
		return
	app.scene_library.edit_name.text = " "
	app.scene_library.save_inline_rename()
	if not verify(app.scene_library.editing_id == 0 and app.scene_library.edit_error.visible,"invalid rename stays open"):
		return
	app.scene_library.edit_name.text = "风境收藏"
	app.scene_library.save_inline_rename()
	if not verify(app.scene_library.editing_id == -1 and app.scene_library.display_name(0) == "风境收藏","inline rename saves"):
		return
	if not verify(app.scene_library.toggle_favorite(0) and app.scene_library.is_favorite(0),"favorite saved"):
		return
	app.scene_library.favorite_filter.button_pressed = true
	if not verify(app.scene_library.list.item_count == 1,"favorite filter"):
		return
	saved.load("user://scene_labels.cfg")
	if not verify(saved.get_value("favorites",app.paths[0],false),"favorite persists"):
		return
	if not verify(app.scene_library.toggle_favorite(0) and app.scene_library.list.item_count == 0,"unfavorite updates list"):
		return
	app.scene_library.favorite_filter.button_pressed = false
	app.scene_library.selected_id = 0
	app.scene_library.refresh_list()
	app.scene_library.hold_index = 7
	app.scene_library.hold_id = 0
	app.scene_library.on_hold_timeout()
	if not verify(app.scene_library.editing_id == 0 and app.scene_library.hold_fired,"long press opens inline rename"):
		return
	app.scene_library.cancel_inline_rename()
	print("UI_SMOKE_ALL_PASS")
	quit(0)
