"""Stamp index.html with a new build version so open/revisited pages pick up the update."""
import re, datetime, sys
p = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(p).read()
v = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d%H%M%S")
s, k = re.subn(r'<meta name="app-version" content="[^"]*">', f'<meta name="app-version" content="{v}">', s)
assert k == 1, "app-version meta missing"
s = re.sub(r'(\.(?:css|js)\?v=)\d+', lambda m: m.group(1)+v, s)  # folder build: css/js cache-busting
open(p, "w").write(s)
import os
sw=os.path.join(os.path.dirname(os.path.abspath(p)),"sw.js")
if os.path.exists(sw):
    t=open(sw).read();t=re.sub(r'const VERSION="[^"]*";',f'const VERSION="{v}";',t);open(sw,"w").write(t)
print("version", v)
