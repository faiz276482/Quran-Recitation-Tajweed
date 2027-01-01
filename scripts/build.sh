#!/bin/sh
# Full build: src/ (joined by scripts/source.py) + static/  ->  site/  (the folder Netlify publishes).
# Needs python3 and node. Run from anywhere:  sh scripts/build.sh
set -e
cd "$(dirname "$0")/.."
python3 scripts/split.py >/dev/null            # site/index.html + css/ + js/ + data/surahs/N.json + static files
python3 scripts/make_dua_quran.py           # site/data/dua-quran.json: the āyāt of the duʿāʾ, for their search
python3 scripts/minify_json.py              # readable JSON in src/ + static/ -> compact JSON in site/
python3 scripts/bump_version.py site/index.html # new version stamp (cache-busting, service worker)
python3 - <<'P'
import json
# splash Bismillah text: copied from the Quran data, never typed
b=json.load(open('site/data/surahs/1.json'))['texts'][0]['ar']
p='site/index.html';s=open(p).read();assert '%%BISMILLAH%%' in s;open(p,'w').write(s.replace('%%BISMILLAH%%',b))
P
python3 scripts/prerender.py 2>&1 | grep -v -i deprecat   # one real page per section + sitemap.xml
