#!/bin/bash
# Save one finished piece: commit ONLY the named paths, then push this branch.
#   number-system/tools/save.sh "message" number-system/js/x.js number-system/css
# Safe when several people work in the same folder: takes a lock, touches nobody else's files.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 1
branch=$(git branch --show-current)
[ "$branch" = "number-system-build" ] || { echo "Refusing: on '$branch', not number-system-build"; exit 1; }
msg=$1; shift
[ $# -gt 0 ] || { echo "Name the paths to save"; exit 1; }
for p in "$@"; do case "$p" in number-system/*|docs/number-system/*) ;; *) echo "Refusing: $p is outside number-system/"; exit 1;; esac; done
lock=.git/number-system-save.lock
for _ in $(seq 60); do mkdir "$lock" 2>/dev/null && break; sleep 1; done
[ -d "$lock" ] || exit 1
trap 'rmdir "$lock"' EXIT
git add -A -- "$@" && git commit -q -m "$msg

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" -- "$@" || { echo "Nothing to save"; exit 0; }
git push -q -u origin "number-system-build:number-system-build" && git log --oneline -1
