# Board focus rail for Godot 4

An independent keyboard focus overlay for a rectangular cell. Use it for a board, timeline, inventory or a list of cards with mixed backgrounds. The middle stays transparent. One edge is near black and the other warm white. A diagonal pattern distinguishes focus from a last-move tint.

## Reproduce the comparison

1. Unzip the example. Import project.godot in Godot 4.8 and press F6 with main.tscn open, or run the project with F5. The fixture uses Compatibility rendering. The shader needs no texture, plug-in or time uniform.
2. Compare the upper and lower rows. Each has squares of 112, 80, 48, 28 and 14 render pixels and one rectangle of 38 × 106. Notice how the edge gets thinner for the last squares. Shrinking it keeps the centre free.
3. Press Space to switch between hatching and solid. Look at the patterned mode in grayscale. If a board already has a diagonal texture, the two rails of solid mode tend to be easier to separate. Change thickness with + or −. The scene shares a single material, so changing one uniform updates every sample.
4. To reproduce the reference checks, open a terminal in the project directory and run the following with a Godot executable on your PATH.

    godot --path . --script res://check.gd

This command requires a graphical renderer. It writes two PNGs into the Godot user data folder for this project and prints their full paths. It does not modify the source. It checks the untouched centre, the outside edge, the visible inside border and the inner limit for both square rows and modes. The rectangular example is visual. Exit 0 means these checks passed, 1 means a failed sample, and 2 means no usable 760 × 420 framebuffer. Run in a normal desktop session at the configured size. Headless dummy rendering cannot verify pixels. To test on another display, capture a normal frame and inspect the centre and each edge at native resolution.

## Install on a keyboard-navigable cell

Use a Button with Focus Mode set to All. Give it a child ColorRect named FocusRail. Keep its colour and modulate white, set the layout preset to Full Rect with zero offsets and Mouse Filter to Ignore. Keep the default focus style available until the replacement works on your target renderer. The following GDScript goes on the Button. Copy board_focus.gdshader to the project root first.

    extends Button

    @onready var rail: ColorRect = $FocusRail

    func _ready() -> void:
        var effect := ShaderMaterial.new()
        effect.shader = preload("res://board_focus.gdshader")
        effect.set_shader_parameter("rail_px", 6.0)
        effect.set_shader_parameter("hatched", true)
        rail.material = effect
        rail.mouse_filter = Control.MOUSE_FILTER_IGNORE
        focus_entered.connect(rail.show)
        focus_exited.connect(rail.hide)
        rail.visible = has_focus()

Set the first focus with grab_focus() in the enclosing board after all cells exist. Move with keyboard arrows and check that pointer input still reaches the Button. Use a single rail on the focused cell when possible. A full grid of overlaid transparent quads is wasteful. For hundreds of cells, reuse a shared material and move a single ColorRect, or activate just the focused child. The rail indicates selection focus only. Programmatic focus, spoken labels and keyboard navigation remain the application's job.

## Tune the layout

| Setting | Default | Try this |
|---|---|---|
| rail_px | 7 | Set to 4 for compact cells, 9 for a large touch target. Width is limited to 24% of the shorter span. |
| pitch_px | 10 | Horizontal separation in render pixels. A value of 14 makes larger stripes. Minimum effective pitch is 4. |
| hatched | true | Use false to remove diagonal detail. Below 15 pixels on either axis it switches to solid automatically. |
| outline, paper | navy, ivory | Keep one dark and one light. Check against real pieces and every board background, including the last-move highlight. |
| signal_color | amber | Pick a colour distinct from alerts. The rail remains identifiable by its shape if hue is unavailable. |

The distance to the closer UV edge along each axis is divided by the length of that UV component's gradient in screen space. A 100 px square has a slope of about 0.01 UV per render pixel. An inward distance of 0.05 UV then represents 5 px. The gradient accounts for ordinary affine scaling and rotation without a camera uniform. Width is the minimum of the requested width and the small-cell limit. At 28 px a 7 px request becomes 6.72 px. At 14 px it becomes 3.36 px and uses the solid fallback.

The hatch is anchored to the viewport. It can change phase when a board pans. Choose solid during panning or when a user prefers less visual stimulation. The component has no automatic motion. Pixel calculations occur before viewport scaling, video encoding or OS magnification. A low-resolution SubViewport enlarged 2× will also enlarge the ring 2×. Do not feed an atlas, repeated UVs, a nine-patch or an arbitrary mesh. At very small scales use a larger zoom view or an adjacent text label. Unshaded mode keeps Canvas lights from tinting the rail. Test custom palettes and translucent parent effects separately.

## Check the limits before integration

The sample was rendered with Godot 4.8 stable, Compatibility renderer, macOS on Apple M5 Max. Both image modes passed the square sampling checks. The demonstration uses fixed cell sizes. It is not a mobile benchmark or an accessibility conformance audit. Compare frame timing with and without the selected-cell overlay on the target device at the same camera pose and resolution. Track the median and the slowest frames during a pan. Compare solid against hatching. Keep native focus if an alternative renderer fails.

Original implementation and examples by Poyesh Software with AI assistance. Distributed under the MIT license included here. The comparison images were rendered from the supplied project.
