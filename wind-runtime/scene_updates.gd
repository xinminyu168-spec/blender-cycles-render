extends Node
const MANIFEST = "https://raw.githubusercontent.com/xinminyu168-spec/blender-cycles-render/main/wind-updates/manifest.json"
var host: Node
var status: Button
var busy := false
func setup(owner_node: Node, bar: HBoxContainer):
	host = owner_node
	status = Button.new()
	status.text = "检查更新"
	bar.add_child(status)
	status.pressed.connect(check)
	check.call_deferred()
func request(url: String, target: String = "") -> Array:
	var http := HTTPRequest.new()
	add_child(http)
	http.timeout = 120
	http.body_size_limit = 268435456 if not target.is_empty() else 1048576
	http.download_file = target
	var err := http.request(url)
	if err != OK:
		http.queue_free()
		return []
	var result: Array = await http.request_completed
	http.queue_free()
	if result[0] != HTTPRequest.RESULT_SUCCESS or result[1] != 200:
		return []
	return result
func check():
	if busy:
		return
	busy = true
	status.text = "检查中"
	var response := await request(MANIFEST)
	var pending: Array = []
	var system_update: Dictionary = {}
	if not response.is_empty():
		var data = JSON.parse_string(response[3].get_string_from_utf8())
		if data is Dictionary and data.get("schema") == 1 and data.get("scenes") is Array:
			var release = data.get("client",{})
			if release is Dictionary and int(release.get("version_code",0)) > int(ProjectSettings.get_setting("application/config/version_code",2)):
				var apk_url := str(release.get("url",""))
				if apk_url.begins_with("https://github.com/xinminyu168-spec/blender-cycles-render/releases/download/") and apk_url.ends_with(".apk") and str(release.get("sha256","")).length() == 64 and int(release.get("bytes",0)) > 0 and int(release.get("bytes",0)) <= 268435456:
					system_update = release
			for item in data.scenes:
				if not item is Dictionary:
					continue
				var filename := str(item.get("file",""))
				var url := str(item.get("url",""))
				var sha := str(item.get("sha256",""))
				var size := int(item.get("bytes",0))
				if filename != filename.get_file() or not filename.ends_with(".glb") or filename.contains("..") or not url.begins_with("https://github.com/xinminyu168-spec/blender-cycles-render/releases/download/") or sha.length()!=64 or size<=0 or size>268435456:
					continue
				var dest := "user://scenes/".path_join(filename)
				if not FileAccess.file_exists(dest) or FileAccess.get_sha256(dest) != sha:
					pending.append(item)
		else:
			status.text = "清单无效"
			busy = false
			return
	else:
		status.text = "检查失败，重试"
		busy = false
		return
	if not system_update.is_empty():
		show_client_update(system_update, pending)
		return
	if pending.is_empty():
		status.text = "已是最新"
		busy = false
		return
	var dialog := ConfirmationDialog.new()
	dialog.title = "发现新场景"
	dialog.dialog_text = "有 %d 个场景资源可下载，是否更新？" % pending.size()
	dialog.ok_button_text = "立即更新"
	dialog.cancel_button_text = "稍后"
	add_child(dialog)
	dialog.confirmed.connect(func(): dialog.queue_free(); install(pending))
	dialog.canceled.connect(func(): dialog.queue_free(); busy = false; status.text = "检查更新")
	dialog.popup_centered()
func install(items: Array):
	for item in items:
		status.text = "下载 " + str(item.file)
		var dest := "user://scenes/".path_join(str(item.file))
		var temp := dest + ".part.glb"
		var response := await request(str(item.url),temp)
		var file := FileAccess.open(temp,FileAccess.READ)
		var valid := not response.is_empty() and file != null
		if valid:
			valid = file.get_length() == int(item.bytes) and file.get_buffer(4).get_string_from_ascii() == "glTF"
		if file:
			file.close()
		if not valid or FileAccess.get_sha256(temp) != str(item.sha256):
			DirAccess.remove_absolute(temp)
			status.text = "校验失败，重试"
			busy = false
			return
		var doc := GLTFDocument.new()
		var state := GLTFState.new()
		if doc.append_from_file(temp,state) != OK:
			DirAccess.remove_absolute(temp)
			status.text = "模型无效"
			busy = false
			return
		var backup := dest + ".bak"
		if FileAccess.file_exists(dest):
			DirAccess.remove_absolute(backup)
			if DirAccess.rename_absolute(dest,backup) != OK:
				DirAccess.remove_absolute(temp)
				status.text = "备份失败"
				busy = false
				return
		if DirAccess.rename_absolute(temp,dest) != OK:
			if FileAccess.file_exists(backup):
				DirAccess.rename_absolute(backup,dest)
			status.text = "保存失败"
			busy = false
			return
		DirAccess.remove_absolute(backup)
		if not host.paths.has(dest):
			var idx: int = host.paths.size()
			host.paths.append(dest)
			host.picker.add_item(str(item.get("name",str(item.file).get_basename())),idx)
	status.text = "更新完成"
	busy = false

func show_client_update(release: Dictionary, pending: Array):
	var dialog := ConfirmationDialog.new()
	dialog.title = "发现游戏系统更新"
	dialog.dialog_text = "新版本：" + str(release.get("version_name","")) + "\n" + str(release.get("notes","")) + "\n确认后在应用内下载并校验新版。请勿卸载旧版。"
	dialog.ok_button_text = "下载新版"
	dialog.cancel_button_text = "仅更新场景" if not pending.is_empty() else "稍后"
	add_child(dialog)
	dialog.confirmed.connect(func():
		dialog.queue_free()
		download_client(release)
	)
	dialog.canceled.connect(func():
		dialog.queue_free()
		if not pending.is_empty():
			install(pending)
		else:
			busy = false
			status.text = "检查更新"
	)
	dialog.popup_centered()

func download_client(release: Dictionary):
	var folder := "user://updates"
	DirAccess.make_dir_recursive_absolute(folder)
	var dest := folder.path_join("client-%d.apk" % int(release.version_code))
	var temp := dest + ".part"
	status.text = "下载系统更新"
	if FileAccess.file_exists(dest) and FileAccess.get_sha256(dest) == str(release.sha256):
		status.text = "系统包已缓存"
		busy = false
		offer_install(dest)
		return
	var response := await request(str(release.url),temp)
	var file := FileAccess.open(temp,FileAccess.READ)
	var valid := not response.is_empty() and file != null
	if valid:
		valid = file.get_length() == int(release.bytes)
	if file:
		file.close()
	if not valid or FileAccess.get_sha256(temp) != str(release.sha256):
		DirAccess.remove_absolute(temp)
		status.text = "系统包校验失败"
		busy = false
		return
	if DirAccess.rename_absolute(temp,dest) != OK:
		status.text = "系统包保存失败"
		busy = false
		return
	status.text = "系统包已下载"
	busy = false
	offer_install(dest)

func offer_install(dest: String):
	var notice := ConfirmationDialog.new()
	notice.title = "系统更新包已校验"
	notice.dialog_text = "安装包已校验，确认后请求系统覆盖安装。请勿卸载旧版。"
	add_child(notice)
	notice.confirmed.connect(func():
		if Engine.has_singleton("UpdateInstaller"):
			var result = Engine.get_singleton("UpdateInstaller").installApk(ProjectSettings.globalize_path(dest))
			status.text = str(result)
		else:
			status.text = "安装桥接不可用"
		notice.queue_free()
	)
	notice.canceled.connect(notice.queue_free)
	notice.popup_centered()
