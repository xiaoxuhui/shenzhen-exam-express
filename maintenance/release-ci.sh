#!/usr/bin/env bash
set -euo pipefail
test "$GITHUB_REPOSITORY" = 'xiaoxuhui/shenzhen-exam-express'
v=$(node -p "require('./package.json').version")
[[ $v =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
apk="release/exam-express-$v.apk"
digest=$(sha256sum "$apk" | cut -d' ' -f1)
test "$MODE" = verify
test "$GITHUB_EVENT_NAME" = workflow_dispatch
git diff --exit-code --stat HEAD
test -z "$(git ls-files pc-request.json)"
echo "Verified $apk SHA-256 $digest"
