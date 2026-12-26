# Optional source and version tag only. Use deploy-game.ps1 to publish the website and APK.
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
$env:GIT_TERMINAL_PROMPT='0'
$number=(Get-Content package.json -Raw|ConvertFrom-Json).version
if($number -notmatch '^\d+\.\d+\.\d+$'){throw 'Bad version'}
$version="v$number"
if((git remote get-url origin) -ne 'https://github.com/xiaoxuhui/shenzhen-exam-express.git'){throw 'Check origin'}
if((git branch --show-current) -ne 'main' -or (git status --porcelain)){throw 'Uncommitted changes'}
if(git tag --list $version){throw 'Tag already exists'}
$oldSource=git rev-parse publish
$remote=git ls-remote --heads origin main
if(!($remote -match "^$oldSource\s+refs/heads/main$")){throw 'Remote changed'}
$tracked=git -c core.quotepath=false ls-files
if($tracked -match '(^\.check|\.android-private|\.p12$|\.key$|\.dpapi$|\.apk$|\.jks$|\.keystore$|\.pem$|\.log$)'){throw 'Unsafe tracked files'}

$apk="release/exam-express-$number.apk"
$verified=& "$PSScriptRoot/github-release.ps1" -VerifyPackageOnly
if($verified -notmatch '^[0-9a-f]{64}$'){throw 'No verified package'}
if((Get-FileHash $apk).Hash -ne $verified){throw 'Package changed while staging'}
$env:GIT_AUTHOR_NAME='xiaoxuhui'
$env:GIT_COMMITTER_NAME='xiaoxuhui'
$env:GIT_AUTHOR_EMAIL='17758060+xiaoxuhui@users.noreply.github.com'
$env:GIT_COMMITTER_EMAIL=$env:GIT_AUTHOR_EMAIL
$tree=git rev-parse 'main^{tree}'
$source=git commit-tree $tree -p $oldSource -m "鹏城闯关号 $version · 题库与反馈维护"
git diff --exit-code main $source
git log -1 --format='%H %ae %ce' $source
git -c credential.helper= -c credential.helper=wincred push --atomic origin "${source}:refs/heads/main" "${source}:refs/tags/$version"
git update-ref refs/heads/publish $source $oldSource
git tag $version publish

git ls-remote origin refs/heads/main "refs/tags/$version"
