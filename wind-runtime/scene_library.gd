extends Node
const LABELS_PATH = "user://scene_labels.cfg"
var host: Node
var open_button: Button
var panel: PopupPanel
var search: LineEdit
var list: ItemList
var rename_button: Button
var enter_button: Button
var info: Label
var labels := ConfigFile.new()
var selected_id := -1
var favorite_filter: CheckButton
var favorite_button: Button
var edit_row: HBoxContainer
var edit_name: LineEdit
var edit_error: Label
var editing_id := -1
var hold_timer: Timer
var hold_index := -1
var hold_origin := Vector2.ZERO
var hold_id := -1
var hold_fired := false

func setup(owner_node: Node, bar: HBoxContainer):
	host = owner_node
	labels.load(LABELS_PATH)
	open_button = Button.new()
	open_button.custom_minimum_size = Vector2(220,64)
	open_button.clip_text = true
	bar.add_child(open_button)
	open_button.pressed.connect(show_library)
	panel = PopupPanel.new()
	panel.title = "场景资源库"
	add_child(panel)
	var margin := MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for side in ["left","right","top","bottom"]:
		margin.add_theme_constant_override("margin_"+side,16)
	panel.add_child(margin)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation",12)
	margin.add_child(col)
	var title_label := Label.new()
	title_label.text = "场景资源库"
	title_label.add_theme_font_size_override("font_size",28)
	col.add_child(title_label)
	search = LineEdit.new()
	search.placeholder_text = "搜索已安装场景"
	search.custom_minimum_size.y = 52
	search.text_changed.connect(func(_value): refresh_list())
	col.add_child(search)
	favorite_filter = CheckButton.new()
	favorite_filter.text = "只看收藏"
	favorite_filter.toggled.connect(func(_on): refresh_list())
	col.add_child(favorite_filter)
	edit_row = HBoxContainer.new()
	col.add_child(edit_row)
	edit_name = LineEdit.new()
	edit_name.placeholder_text = "输入场景名称"
	edit_name.max_length = 32
	edit_name.custom_minimum_size.y = 56
	edit_name.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	edit_name.text_submitted.connect(func(_value): save_inline_rename())
	edit_row.add_child(edit_name)
	var save := Button.new()
	save.text = "保存"
	save.custom_minimum_size = Vector2(80,56)
	save.pressed.connect(save_inline_rename)
	edit_row.add_child(save)
	var cancel := Button.new()
	cancel.text = "取消"
	cancel.custom_minimum_size = Vector2(80,56)
	cancel.pressed.connect(cancel_inline_rename)
	edit_row.add_child(cancel)
	edit_row.hide()
	edit_error = Label.new()
	edit_error.add_theme_color_override("font_color",Color(1.0,0.65,0.45))
	col.add_child(edit_error)
	edit_error.hide()
	list = ItemList.new()
	list.size_flags_vertical = Control.SIZE_EXPAND_FILL
	list.fixed_icon_size = Vector2i(48,48)
	list.add_theme_constant_override("v_separation",16)
	list.add_theme_font_size_override("font_size",22)
	list.item_selected.connect(on_selected)
	list.item_activated.connect(func(_row):
		if not hold_fired and editing_id < 0:
			enter_scene()
	)
	list.gui_input.connect(on_list_input)
	hold_timer = Timer.new()
	hold_timer.one_shot = true
	hold_timer.wait_time = 0.5
	hold_timer.timeout.connect(on_hold_timeout)
	add_child(hold_timer)
	col.add_child(list)
	info = Label.new()
	col.add_child(info)
	var buttons := HBoxContainer.new()
	col.add_child(buttons)
	enter_button = Button.new()
	enter_button.text = "进入场景"
	enter_button.custom_minimum_size.y = 56
	enter_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	enter_button.pressed.connect(enter_scene)
	buttons.add_child(enter_button)
	rename_button = Button.new()
	rename_button.text = "重命名"
	rename_button.custom_minimum_size.y = 56
	rename_button.pressed.connect(show_rename)
	buttons.add_child(rename_button)
	favorite_button = Button.new()
	favorite_button.text = "收藏"
	favorite_button.custom_minimum_size.y = 56
	favorite_button.pressed.connect(func(): toggle_favorite(selected_id))
	buttons.add_child(favorite_button)
	var close := Button.new()
	close.text = "关闭"
	close.custom_minimum_size.y = 56
	close.pressed.connect(func(): cancel_inline_rename(); panel.hide())
	panel.popup_hide.connect(func(): cancel_inline_rename(); cancel_hold())
	buttons.add_child(close)
	refresh_title()

func base_name(id: int) -> String:
	for i in range(host.picker.item_count):
		if host.picker.get_item_id(i) == id:
			return host.picker.get_item_text(i)
	return "未知场景"

func display_name(id: int) -> String:
	if id < 0 or id >= host.paths.size():
		return "未知场景"
	return str(labels.get_value("aliases",host.paths[id],base_name(id)))

func refresh_title():
	open_button.text = "场景 · " + display_name(host.current_index)

func show_library():
	host.clear_touch()
	selected_id = host.current_index
	cancel_inline_rename()
	search.text = ""
	refresh_list()
	var v := host.get_viewport().get_visible_rect().size
	panel.popup_centered(Vector2i(int(minf(v.x*0.9,720.0)),int(v.y*0.8)))
	list.grab_focus()

func refresh_list():
	list.clear()
	var keyword := search.text.strip_edges().to_lower()
	var selected_row := -1
	for i in range(host.picker.item_count):
		var id: int = host.picker.get_item_id(i)
		var label := display_name(id)
		if favorite_filter.button_pressed and not is_favorite(id):
			continue
		if not keyword.is_empty() and not label.to_lower().contains(keyword) and not base_name(id).to_lower().contains(keyword):
			continue
		var row := list.add_item(("★  " if is_favorite(id) else "") + label + ("  · 当前" if id == host.current_index else ""))
		list.set_item_metadata(row,id)
		if id == selected_id:
			selected_row = row
	if selected_row >= 0:
		list.select(selected_row)
	else:
		selected_id = -1
	info.text = "%d 个场景 · %d 个匹配" % [host.picker.item_count,list.item_count]
	sync_actions()

func on_selected(row: int):
	selected_id = int(list.get_item_metadata(row))
	sync_actions()

func sync_actions():
	enter_button.disabled = selected_id < 0
	rename_button.disabled = selected_id < 0
	favorite_button.disabled = selected_id < 0
	favorite_button.text = "取消收藏" if is_favorite(selected_id) else "收藏"

func enter_scene():
	if selected_id < 0 or host.loading or editing_id >= 0:
		return
	panel.hide()
	host.request_world(selected_id)

func rename_scene(id: int, raw: String) -> bool:
	var label := raw.strip_edges()
	if id < 0 or id >= host.paths.size() or label.is_empty() or label.length() > 32 or label.contains("\n") or label.contains("\r"):
		return false
	for i in range(host.picker.item_count):
		var other: int = host.picker.get_item_id(i)
		if other != id and display_name(other).to_lower() == label.to_lower():
			return false
	var old := labels.encode_to_text()
	labels.set_value("aliases",host.paths[id],label)
	if not persist_labels():
		labels.parse(old)
		return false
	refresh_title()
	refresh_list()
	return true

func persist_labels() -> bool:
	var tmp := LABELS_PATH + ".part"
	if labels.save(tmp) != OK:
		return false
	if DirAccess.rename_absolute(tmp,LABELS_PATH) != OK:
		DirAccess.remove_absolute(tmp)
		return false
	return true

func is_favorite(id: int) -> bool:
	if id < 0 or id >= host.paths.size():
		return false
	return bool(labels.get_value("favorites",host.paths[id],false))

func toggle_favorite(id: int) -> bool:
	if id < 0 or id >= host.paths.size():
		return false
	var previous := labels.encode_to_text()
	labels.set_value("favorites",host.paths[id],not is_favorite(id))
	if not persist_labels():
		labels.parse(previous)
		info.text = "收藏保存失败，原状态未改变"
		return false
	refresh_list()
	return true

func show_rename():
	if selected_id < 0:
		return
	editing_id = selected_id
	edit_name.text = display_name(editing_id)
	edit_error.hide()
	edit_row.show()
	edit_name.grab_focus()
	edit_name.select_all()

func cancel_inline_rename():
	editing_id = -1
	edit_row.hide()
	edit_error.hide()
	if edit_name.has_focus():
		edit_name.release_focus()

func save_inline_rename():
	if editing_id < 0:
		return
	if not rename_scene(editing_id,edit_name.text):
		edit_error.text = "名称为空、重复或保存失败"
		edit_error.show()
		return
	cancel_inline_rename()

func cancel_hold():
	hold_timer.stop()
	hold_index = -1
	hold_id = -1

func on_list_input(event: InputEvent):
	if event is InputEventScreenTouch:
		if event.pressed:
			if hold_index != -1:
				cancel_hold()
				return
			hold_fired = false
			var row := list.get_item_at_position(event.position,true)
			if row < 0:
				return
			hold_index = event.index
			hold_origin = event.position
			hold_id = int(list.get_item_metadata(row))
			hold_timer.start()
		elif event.index == hold_index:
			cancel_hold()
	elif event is InputEventScreenDrag and event.index == hold_index:
		if event.position.distance_to(hold_origin) > 14.0:
			cancel_hold()

func on_hold_timeout():
	if hold_index < 0 or hold_id < 0:
		return
	hold_fired = true
	selected_id = hold_id
	refresh_list()
	show_rename()
	cancel_hold()
