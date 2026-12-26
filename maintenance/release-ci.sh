#!/usr/bin/env bash
set -euo pipefail
test "$GITHUB_REPOSITORY" = 'xiaoxuhui/shenzhen-exam-express'
v=$(node -p "require('./package.json').version")
[[ $v =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
apk="release/exam-express-$v.apk"
digest=$(sha256sum "$apk" | cut -d' ' -f1)
git config user.name xiaoxuhui
git config user.email '17758060+xiaoxuhui@users.noreply.github.com'
if [[ $GITHUB_EVENT_NAME == push ]]; then
  parent=$(git rev-parse HEAD^)
  git restore --source="$parent" --staged pc-request.json
else
  parent=$(git rev-parse HEAD)
fi
git add -u -- maintenance/corrections.json package.json android/build.ps1 README.md index.html docs/知识点索引.md docs/对标/
git diff --exit-code --stat
tree=$(git write-tree)
test -z "$(git ls-tree "$tree" pc-request.json)"
source_commit=$(git commit-tree "$tree" -p "$parent" -m "鹏城闯关号 v$v · 题库复核与更正")
test "$(git rev-parse "$source_commit:index.html")" = "$(git hash-object index.html)"
git diff --stat "$parent" "$source_commit"
if [[ "$MODE" == verify ]]; then
  git diff --exit-code --stat "$parent" "$source_commit"
  echo "Dry run complete. No tag or release created."
  exit 0
fi
test "$MODE" = release
test "$GITHUB_EVENT_NAME" = push
[[ $GITHUB_REF == refs/heads/pc-queue/* ]]
git diff --name-only "$parent" "$source_commit" > "$RUNNER_TEMP/changed"
for file in package.json maintenance/corrections.json index.html android/build.ps1; do grep -Fxq "$file" "$RUNNER_TEMP/changed"; done
gh auth setup-git
test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$parent"
test -z "$(git ls-remote origin "refs/tags/v$v")"
git push --atomic origin "$source_commit:refs/heads/main" "$source_commit:refs/tags/v$v"
gh release create "v$v" "$apk" --verify-tag --draft --title "鹏城闯关号 v$v" --notes "根据独立复核结果修订题库。适用于安卓手机和平板。APK SHA-256 $digest"
rid=$(gh api "repos/$GITHUB_REPOSITORY/releases" --jq ".[] | select(.tag_name == \"v$v\") | .id")
[[ $rid =~ ^[0-9]+$ ]]
test "$(gh api "repos/$GITHUB_REPOSITORY/releases/$rid" --jq '.assets[0].digest')" = "sha256:$digest"
gh release edit "v$v" --draft=false --latest
