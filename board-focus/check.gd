extends SceneTree
# Run with Godot --path . --script res://check.gd in a graphical session.
func _init():
	call_deferred("exercise")

func exercise():
	var node = load("res://main.tscn").instantiate()
	root.add_child(node)
	await process_frame
	if DisplayServer.get_name() == "headless":
		print("A real renderer is required for pixel checks.")
		quit(2)
		return
	var messages := []
	for pattern in [true,false]:
		node.set_rail(pattern,7.0)
		await RenderingServer.frame_post_draw
		var image = root.get_texture().get_image()
		if image == null or image.is_empty() or image.get_size()!=Vector2i(760,420):
			push_error("Missing or resized framebuffer.")
			quit(2)
			return
		var file := "user://rail-%s.png" % ("hatch" if pattern else "solid")
		print(ProjectSettings.globalize_path(file)," ",image.save_png(file))
		for row in [0,1]:
			var y = 164 + row * 142
			var bg = image.get_pixel(30, y)
			for index in range(node.SIDES.size()):
				var side = node.SIDES[index]
				var x = 103 + index * 126
				if image.get_pixel(x,y)!=bg:
					messages.append("Centre %d" % side)
				var edge = x - int(side/2.0)
				if image.get_pixel(edge-1,y)!=bg or image.get_pixel(edge+1,y)==bg:
					messages.append("Edge %d" % side)
				var expected = minf(7.0,side*0.24)
				if image.get_pixel(edge+int(ceil(expected)),y)!=bg:
					messages.append("Width %d" % side)
	print("2 modes, 2 backgrounds, 5 sizes. Errors ",messages)
	quit(0 if messages.is_empty() else 1)
