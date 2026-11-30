extends RefCounted

var player: AnimationPlayer
var clips: Dictionary = {}
var state := "idle"
var enabled := true

func bind(target: AnimationPlayer, definitions: Array, phase: float = 0.0, wanted: String = "idle") -> void:
	player = target
	player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	clips.clear()
	for definition: Dictionary in definitions:
		clips[definition["state"]] = definition["clip"]
		player.get_animation(definition["clip"]).loop_mode = Animation.LOOP_LINEAR
	state = wanted
	player.play(clips[state])
	player.seek(clampf(phase, 0, 1) * player.current_animation_length, true)
	player.advance(0.0)

func step(delta: float, wanted: String, speed: float) -> void:
	if player == null:
		return
	if wanted != state:
		state = wanted
		player.play(clips[state], .18)
	player.speed_scale = 1.0 if state == "idle" else clampf(speed / (3.6 if state == "run" else 1.8), .12, 1.5)
	if enabled:
		player.advance(delta)

func phase() -> float:
	return fmod(player.current_animation_position / maxf(.001, player.current_animation_length), 1.0) if player != null else 0.0
