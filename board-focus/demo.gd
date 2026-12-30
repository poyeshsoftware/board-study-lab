extends Node2D
# A reproducible fixture for comparing squares, rectangles and tiny indicators.
const RAIL := preload("res://board_focus.gdshader")
const SIDES := [112, 80, 48, 28, 14]
var overlays: Array[ColorRect] = []
var shader_material: ShaderMaterial
var label: Label

func caption(at: Vector2, text: String, size: int = 17) -> Label:
	var item := Label.new()
	item.position = at
	item.text = text
	item.add_theme_font_size_override("font_size", size)
	add_child(item)
	return item

func _ready() -> void:
	shader_material = ShaderMaterial.new()
	shader_material.shader = RAIL
	caption(Vector2(24,16), "A focus ring you can follow", 28)
	label = caption(Vector2(25,60), "")
	for row in range(2):
		var dark := row == 1
		var field := ColorRect.new()
		field.size = Vector2(710,132)
		field.position = Vector2(25,98 + 142 * row)
		field.color = Color("143646") if dark else Color("e4d6bc")
		add_child(field)
		for index in range(SIDES.size()):
			var side: int = SIDES[index]
			var centre := Vector2(78 + 126 * index,66)
			var rail := ColorRect.new()
			rail.size = Vector2(side,side)
			rail.position = centre - rail.size * 0.5
			rail.material = shader_material
			rail.mouse_filter = Control.MOUSE_FILTER_IGNORE
			field.add_child(rail)
			overlays.append(rail)
		var bar := ColorRect.new()
		bar.size = Vector2(38,106)
		bar.position = Vector2(640,13)
		bar.material = shader_material
		bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		field.add_child(bar)
		overlays.append(bar)
	caption(Vector2(25,381),"112, 80, 48, 28, 14 px   /   38 × 106 px      ·      Space toggles hatch     + / − changes width",15)
	set_rail(true,7.0)

func set_rail(hatched: bool, width: float) -> void:
	shader_material.set_shader_parameter("hatched",hatched)
	shader_material.set_shader_parameter("rail_px",width)
	label.text = ("%s     /     %.1f render pixels     /     10 px pitch" % [("Hatched" if hatched else "Solid"),width])

func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	var on: bool = shader_material.get_shader_parameter("hatched")
	var width: float = shader_material.get_shader_parameter("rail_px")
	match event.keycode:
		KEY_SPACE: on = not on
		KEY_PLUS, KEY_EQUAL, KEY_KP_ADD: width = minf(width+0.5,18.0)
		KEY_MINUS, KEY_KP_SUBTRACT: width = maxf(width-0.5,3.0)
	set_rail(on,width)
