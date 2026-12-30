/*
 * Board focus rail · MIT · Poyesh Software
 * Put on a separate white ColorRect with mouse_filter = IGNORE.
 * UV must span [0,1] in both directions. No sprite atlas or nine-patch UVs.
 * All dimensions are render-target pixels, before viewport upscaling.
 */
shader_type canvas_item;
render_mode unshaded;

uniform vec4 outline : source_color = vec4(0.035, 0.086, 0.129, 1.0);
uniform vec4 paper : source_color = vec4(1.0, 0.991, 0.945, 1.0);
uniform vec4 signal_color : source_color = vec4(1.0, 0.760, 0.145, 1.0);
uniform float rail_px : hint_range(3.0, 18.0, 0.5) = 7.0;
uniform float pitch_px : hint_range(4.0, 24.0, 0.5) = 10.0;
uniform bool hatched = true;

void fragment() {
    // Length of the local UV gradient per screen pixel, including rotations.
    vec2 from_edge = min(UV, vec2(1.0) - UV);
    vec2 gradient = max(sqrt(dFdx(UV) * dFdx(UV) + dFdy(UV) * dFdy(UV)), vec2(0.000001));
    vec2 distances = from_edge / gradient;
    float d = min(distances.x, distances.y);
    // Keep a clear centre. Below 15 px, drop the pattern and use two rails.
    float span = 1.0 / max(gradient.x, gradient.y);
    float width = min(max(rail_px, 3.0), span * 0.24);
    float fringe = min(1.5, width * 0.25);
    float stripe = abs(fract((FRAGCOORD.x + FRAGCOORD.y) / max(pitch_px, 4.0)) - 0.5);
    float ink = smoothstep(0.20 - 0.65 / max(pitch_px,4.0), 0.20 + 0.65 / max(pitch_px,4.0), stripe);
    vec4 band = paper;
    if (hatched && span >= 15.0) {
        band = mix(outline, signal_color, ink);
    }
    vec4 paint = mix(outline, band, smoothstep(fringe - 0.4, fringe + 0.4, d));
    paint = mix(paint, paper, smoothstep(width - fringe - 0.4, width - fringe + 0.4, d));
    paint.a *= 1.0 - smoothstep(width - 0.5, width + 0.5, d);
    COLOR = paint;
}
