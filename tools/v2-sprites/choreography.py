"""Eight exposure keys per performance. Shared timing accents are defined in bake.py.

A key is a canonical source frame or an individually painted pose. The timing
accents add foot planting, follow-through and local articulation to each exposure.
"""

FLAREPAW = {
    "idle": ["idle:002", "idle:004", "idle:006", "idle:008", "idle:010", "idle:014", "idle:016", "idle:018"],
    "strike": ["guard:056", "gather", "attack:032", "attack:036", "attack:037", "attack:044", "guard:060", "guard:054"],
    "heavy": ["guard:054", "gather", "gather", "land:038", "uppercut", "uppercut", "land:040", "guard:054"],
    "cast": ["guard:054", "gather", "flame_guard:068", "flame_guard:073", "attack:037", "attack:044", "guard:059", "guard:054"],
    "hurt": ["guard:054", "hurt:049", "hurt:050", "hurt:051", "hurt:052", "land:038", "hurt:053", "guard:054"],
    "guard": ["guard:054", "guard:056", "flame_guard:063", "flame_guard:064", "flame_guard:066", "flame_guard:065", "guard:058", "guard:054"],
    "signature": ["gather", "flame_guard:071", "attack:036", "uppercut", "attack:037", "uppercut", "land:038", "guard:054"],
}
DROPLET = {
    "idle": ["idle:002", "idle:004", "idle:006", "idle:007", "idle:008", "idle:010", "idle:012", "idle:014"],
    "strike": ["guard:046", "guard:048", "run:018", "jab", "jab", "attack:031", "guard:050", "guard:046"],
    "heavy": ["guard:046", "cast", "run:017", "wheel", "wheel", "wheel", "run:018", "guard:046"],
    "cast": ["guard:046", "cast", "cast", "cast", "attack:031", "attack:031", "guard:050", "guard:046"],
    "hurt": ["guard:046", "hurt:040", "hurt:042", "hurt:040", "hurt:042", "run:018", "guard:050", "guard:046"],
    "guard": ["idle:004", "guard:046", "guard:048", "guard:050", "guard:048", "guard:046", "guard:050", "guard:046"],
    "signature": ["cast", "run:017", "wheel", "wheel", "wheel", "attack:031", "run:018", "guard:046"],
}
SPROUTODON = {
    "idle": ["ready"] * 8,
    "strike": ["ready", "coil", "coil", "contact", "contact", "root", "guard", "ready"],
    "heavy": ["ready", "coil", "stomp", "stomp", "root", "root", "guard", "ready"],
    "cast": ["ready", "guard", "coil", "coil", "root", "root", "guard", "ready"],
    "hurt": ["guard", "stomp", "stomp", "stomp", "coil", "guard", "guard", "ready"],
    "guard": ["ready", "guard", "guard", "guard", "guard", "guard", "guard", "ready"],
    "signature": ["coil", "coil", "stomp", "stomp", "root", "root", "contact", "ready"],
}
TAKES = {"flarepaw": FLAREPAW, "droplet": DROPLET, "sproutodon": SPROUTODON}

# The keyed silhouette fits these per-pose bounds. Translating a figure alone
# into a square would shrink a spread kick or stretch a crouch to standing size.
SILHOUETTE_BOUNDS = {
    "flarepaw": {"gather": (137, 109), "uppercut": (136, 134)},
    "droplet": {"cast": (140, 111), "jab": (147, 113), "wheel": (155, 112)},
    "sproutodon": {
        "ready": (128, 137), "coil": (139, 91), "contact": (150, 103),
        "stomp": (139, 139), "root": (148, 107), "guard": (126, 122),

    },
}
