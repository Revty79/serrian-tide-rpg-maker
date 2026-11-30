extends RefCounted

# Appearance sockets are right/left; a back-carried right prop leaves that hand free.
static func mode(selection: Dictionary) -> String:
	var slots: Dictionary = selection.get("slots",{})
	var shield := str(slots.get("left","")).contains("shield")
	var right := str(slots.get("right","")) if selection.get("carry","hand")=="hand" else ""
	if right.contains("staff"): return "staff-shield" if shield else "staff"
	if right.contains("sword"): return "sword-shield" if shield else "sword"
	if shield: return "shield"
	return "unarmed"
