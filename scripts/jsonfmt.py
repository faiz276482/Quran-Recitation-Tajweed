"""Readable and compact JSON for this repo.

The source tree keeps its JSON data formatted (one key per line, short lists on one line) so that diffs and
reviews are readable; scripts/minify_json.py squeezes the same data back to compact JSON in site/ so pages and
files stay small.  Both forms hold exactly the same data (the scripts assert it)."""
import json

def _scalar(v):
    return not isinstance(v, (dict, list))

def pretty(v, ind=0, width=100):
    pad = "  " * ind
    if isinstance(v, dict):
        if not v:
            return "{}"
        items = [f'{pad}  {json.dumps(k, ensure_ascii=False)}: {pretty(x, ind + 1, width)}' for k, x in v.items()]
        return "{\n" + ",\n".join(items) + "\n" + pad + "}"
    if isinstance(v, list):
        if not v:
            return "[]"
        if all(_scalar(x) for x in v):
            parts = [json.dumps(x, ensure_ascii=False) for x in v]
            one = "[" + ", ".join(parts) + "]"
            if len(one) + len(pad) <= width:
                return one
            lines, cur = [], ""
            for p in parts:
                if cur and len(cur) + len(p) + 2 + len(pad) + 2 > width:
                    lines.append(cur.rstrip()); cur = ""
                cur += p + ", "
            lines.append(cur.rstrip().rstrip(","))
            return "[\n" + "\n".join(f"{pad}  {l}" for l in lines) + "\n" + pad + "]"
        return "[\n" + ",\n".join(f"{pad}  {pretty(x, ind + 1, width)}" for x in v) + "\n" + pad + "]"
    return json.dumps(v, ensure_ascii=False)

def compact(v):
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))
