#requires -Version 7.2
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
$version=(Get-Content package.json -Raw|ConvertFrom-Json).version
if($version -notmatch '^\d+\.\d+\.\d+$'){throw 'Bad version'}
$apk="release/exam-express-$version.apk"
$apkDigest=& "$PSScriptRoot/github-release.ps1" -VerifyPackageOnly
if($apkDigest -notmatch '^[0-9a-f]{64}$'){throw 'Unverified package'}
node feedback/catalog.cjs
$htmlDigest=(Get-FileHash index.html).Hash.ToLowerInvariant()
$catalogDigest=(Get-FileHash .check/catalog.json).Hash.ToLowerInvariant()
$flags=@('-o','BatchMode=yes','-o','StrictHostKeyChecking=yes','-o','HostName=38.47.238.74','-o','User=root')
$stage=ssh.exe @flags pengcheng 'umask 077; mktemp -d /opt/pengcheng-feedback/release.XXXXXXXXXX'
if($stage -cnotmatch '^/opt/pengcheng-feedback/release\.[A-Za-z0-9]{10}$'){throw 'Invalid stage'}
scp.exe @flags index.html $apk .check/catalog.json "pengcheng:$stage/"
$script=Get-Content -LiteralPath "$PSScriptRoot/activate.sh" -Raw
ssh.exe @flags pengcheng ("cd $stage && set -- $version $htmlDigest $apkDigest $catalogDigest || exit 1`n"+$script.Replace("`r",''))
