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
	list = ItemList.new()
	list.size_flags_vertical = Control.SIZE_EXPAND_FILL
	list.fixed_icon_size = Vector2i(48,48)
	list.add_theme_constant_override("v_separation",16)
	list.add_theme_font_size_override("font_size",22)
	list.item_selected.connect(on_selected)
	list.item_activated.connect(func(_row): enter_scene())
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
	var close := Button.new()
	close.text = "关闭"
	close.custom_minimum_size.y = 56
	close.pressed.connect(panel.hide)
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
		if not keyword.is_empty() and not label.to_lower().contains(keyword) and not base_name(id).to_lower().contains(keyword):
			continue
		var row := list.add_item(label + ("  · 当前" if id == host.current_index else ""))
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

func enter_scene():
	if selected_id < 0 or host.loading:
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
	if labels.save(LABELS_PATH) != OK:
		labels.parse(old)
		return false
	refresh_title()
	refresh_list()
	return true

func show_rename():
	var id := selected_id
	if id < 0:
		return
	var dialog := ConfirmationDialog.new()
	dialog.title = "重命名场景"
	dialog.ok_button_text = "保存"
	dialog.cancel_button_text = "取消"
	var edit := LineEdit.new()
	edit.text = display_name(id)
	edit.max_length = 32
	edit.custom_minimum_size = Vector2(300,56)
	dialog.add_child(edit)
	dialog.register_text_enter(edit)
	dialog.confirmed.connect(func():
		if not rename_scene(id,edit.text):
			info.text = "名称为空、重复或保存失败"
		dialog.queue_free()
	)
	dialog.canceled.connect(dialog.queue_free)
	panel.add_child(dialog)
	dialog.popup_centered()
	edit.grab_focus()
	edit.select_all()
