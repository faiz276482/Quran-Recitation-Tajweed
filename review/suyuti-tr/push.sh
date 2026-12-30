#!/bin/sh
# usage: push.sh "<message>": check the batches, put them into the app, build, commit, push to PR #57's branch (never main)
set -e
cd "$(dirname "$0")/../.."
[ "$(git branch --show-current)" = hadith-adab-mufrad ]
if ls review/suyuti-tr/[0-9]*.txt >/dev/null 2>&1; then
  python3 review/suyuti-tr/tool.py check | grep -v "look:" | tail -3
  python3 review/suyuti-tr/tool.py check >/dev/null
  python3 scripts/make_hadith_own_tr.py suyuti review/suyuti-tr/[0-9]*.txt --part
fi
sh scripts/build.sh | tail -1
git add -A; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git push -q origin hadith-adab-mufrad; git fetch -q origin; git status -sb | head -1; git log --oneline -1
