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
$oldPage=git rev-parse gh-pages
$remote=git ls-remote --heads origin main gh-pages
if(!($remote -match "^$oldSource\s+refs/heads/main$") -or !($remote -match "^$oldPage\s+refs/heads/gh-pages$")){throw 'Remote changed'}
$tracked=git -c core.quotepath=false ls-files
if($tracked -match '(^\.check|\.android-private|\.p12$|\.key$|\.dpapi$|\.apk$|\.jks$|\.keystore$|\.pem$|\.log$)'){throw 'Unsafe tracked files'}

$apk="release/exam-express-$number.apk"
$verified=& "$PSScriptRoot/github-release.ps1" -VerifyPackageOnly
if($verified -notmatch '^[0-9a-f]{64}$'){throw 'No verified package'}
$apkBlob=git hash-object -w --no-filters $apk
if((Get-FileHash $apk).Hash -ne $verified){throw 'Package changed while staging'}
$env:GIT_AUTHOR_NAME='xiaoxuhui'
$env:GIT_COMMITTER_NAME='xiaoxuhui'
$env:GIT_AUTHOR_EMAIL='17758060+xiaoxuhui@users.noreply.github.com'
$env:GIT_COMMITTER_EMAIL=$env:GIT_AUTHOR_EMAIL
$tree=git rev-parse 'main^{tree}'
$source=git commit-tree $tree -p $oldSource -m "鹏城闯关号 $version · 题库与反馈维护"
$blob=git rev-parse 'main:index.html'
if($env:GIT_INDEX_FILE){throw 'unexpected index'}
try{
 $env:GIT_INDEX_FILE=Join-Path $PWD '.check/pages-index'
 git read-tree --empty
 git update-index --add --cacheinfo "100644,$blob,index.html"
 git update-index --add --cacheinfo "100644,$apkBlob,exam-express.apk"
 $pageTree=git write-tree
}finally{Remove-Item Env:GIT_INDEX_FILE -ErrorAction SilentlyContinue}
$page=git commit-tree $pageTree -p $oldPage -m "更新网页 $version"
if((@(git ls-tree -r --name-only $page) -join ',') -cne 'exam-express.apk,index.html'){throw 'Check Pages content'}
git diff --exit-code main $source
git log -1 --format='%H %ae %ce' $source
git ls-tree -r $page
git -c credential.helper= -c credential.helper=wincred push --atomic origin "${source}:refs/heads/main" "${page}:refs/heads/gh-pages" "${source}:refs/tags/$version"
git update-ref refs/heads/publish $source $oldSource
git update-ref refs/heads/gh-pages $page $oldPage
git tag $version publish

git ls-remote origin refs/heads/main refs/heads/gh-pages "refs/tags/$version"
