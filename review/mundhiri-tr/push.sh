#!/bin/sh
# usage: pushbatch.sh "<message>": put the batches into the app, build, commit, push to PR #57's branch (never main)
set -e
cd "$(dirname "$0")/../.."
[ "$(git branch --show-current)" = hadith-adab-mufrad ]
python3 scripts/make_hadith_own_tr.py mundhiri review/mundhiri-tr/[0-9]*.txt --part
sh scripts/build.sh | tail -1
git add -A; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git push -q origin hadith-adab-mufrad; git fetch -q origin; git status -sb | head -1; git log --oneline -1
