"""Extra glTF extras for the truck model: every mesh gets the UI part id it belongs to ("pick"), plus flags.
lib.mk is wrapped so every helper picks these up."""
import lib

TAG = {"pick": None, "flags": {}, "td": None}
_mk = lib.mk


def _mk_tagged(*a, **k):
    ob = _mk(*a, **k)
    if TAG["pick"]:
        ob["pick"] = TAG["pick"]
    if TAG["td"]:
        ob["td"] = TAG["td"]
    for kk, v in TAG["flags"].items():
        ob[kk] = v
    return ob


lib.mk = _mk_tagged


def comp(cid, pick=None):
    """Start a bake set (one texture atlas) whose meshes default to UI part `pick`."""
    lib.STATE["comp"] = cid  # keeps the current group, unlike lib.set_comp
    TAG["pick"] = pick or cid
    TAG["flags"] = {}
    TAG["td"] = None


def pick(pid):
    TAG["pick"] = pid


class flags:
    """with flags(inside=1): internals shown in the see-inside view.  with flags(shell=1): cases that go clear."""

    def __init__(self, **kv):
        self.kv = kv

    def __enter__(self):
        self.prev = dict(TAG["flags"])
        TAG["flags"].update(self.kv)

    def __exit__(self, *a):
        TAG["flags"] = self.prev


def spin_group(name, p, key, rot=(0, 0, 0), axis="x", **props):
    """A node the app turns about its local axis at the speed of `key` (ds, in, cs, ms, ...)."""
    g = lib.group(name, p, spin=key, axis=axis, **props)
    g.rotation_euler = rot
    if TAG["pick"]:
        g["pick"] = TAG["pick"]
    return g


def td(tid):
    """Teardown unit the next meshes belong to (they come off the truck together; `sub` splits them on the bench)."""
    TAG["td"] = tid
