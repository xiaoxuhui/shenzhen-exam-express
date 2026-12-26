#requires -Version 7.2
# Default: verify package, account and remote state without writing.
# After the atomic push of main, gh-pages and the tag, run with -Publish.
param(
    [switch] $Publish,
    [switch] $VerifyPackageOnly,
    [string] $Jdk = $env:JAVA_HOME,
    [string] $Sdk = $env:ANDROID_HOME
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$previousPrompt = $env:GIT_TERMINAL_PROMPT
$env:GIT_TERMINAL_PROMPT = '0'
$owner = 'xiaoxuhui'
$repo = "$owner/shenzhen-exam-express"
$api = "https://api.github.com/repos/$repo"
if (!$Jdk) { $Jdk = 'D:\soft\game-hub-toolchain\jdk-17.0.20.1+1' }
if (!$Sdk) { $Sdk = 'D:\soft\game-hub-toolchain\android-sdk' }

function Invoke-ExamReleaseApi([string]$Uri, [string]$Method = 'GET', $Payload) {
    if (!$Publish -and $Method -ne 'GET') { throw 'Read-only mode' }
    $request = @{
        Uri = $Uri
        Headers = $auth
        Method = $Method
        MaximumRedirection = 0
        TimeoutSec = 150
        UserAgent = 'Shenzhen-Exam-Express-Release'
    }
    if ($Payload -is [byte[]]) {
        $request.Body = $Payload
        $request.ContentType = 'application/vnd.android.package-archive'
    } elseif ($null -ne $Payload) {
        $request.Body = [Text.Encoding]::UTF8.GetBytes(($Payload | ConvertTo-Json -Compress))
        $request.ContentType = 'application/json; charset=UTF-8'
    }
    try { Invoke-RestMethod @request }
    catch {
        $code = [int]$_.Exception.Response.StatusCode
        throw "GitHub $Method failed (HTTP $code). Inspect release state before retrying."
    }
}

function Assert-ExamReleaseAsset($Asset) {
    if ($Asset.name -cne $filename -or $Asset.state -ne 'uploaded' -or
        $Asset.digest -ne "sha256:$digest" -or $Asset.size -ne $binary.Length) {
        throw 'Remote package metadata or SHA-256 mismatch. No asset has been removed.'
    }
}

function Test-ExamReleaseRefs {
    $head = git rev-parse refs/heads/publish
    $refs = git ls-remote origin refs/heads/main "refs/tags/$tag"
    if ($LASTEXITCODE) { throw 'Cannot verify remote refs' }
    return (
        (git branch --show-current) -ceq 'main' -and
        !(git status --porcelain) -and
        (git rev-parse 'HEAD^{tree}') -eq (git rev-parse 'refs/heads/publish^{tree}') -and
        (git tag --list $tag) -ceq $tag -and
        (git rev-parse "refs/tags/$tag") -eq $head -and
        ($refs -match "^$head\s+refs/heads/main$") -and
        ($refs -match "^$head\s+refs/tags/$([regex]::Escape($tag))$")
    )
}

Push-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
try {
    if ((git remote get-url origin) -cne "https://github.com/$repo.git") { throw 'Unexpected origin' }
    $version = (Get-Content -Raw package.json | ConvertFrom-Json).version
    if ($version -cnotmatch '^\d+\.\d+\.\d+$') { throw 'Invalid version' }
    $tag = "v$version"
    $filename = "exam-express-$version.apk"
    $apk = (Get-Item -LiteralPath "release/$filename").FullName
    $binary = [IO.File]::ReadAllBytes($apk)
    $digest = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($binary)).ToLowerInvariant()
    $tools = "$Sdk\build-tools\34.0.0"
    $pin = (Get-Content android/certificate.sha256 -Raw).Trim()
    $cert = & "$Jdk\bin\java.exe" -jar "$tools\lib\apksigner.jar" verify --print-certs $apk
    if ($LASTEXITCODE -or $pin -notmatch '^[a-f0-9]{64}$' -or
        !($cert -match "^Signer #1 certificate SHA-256 digest: $pin$")) { throw 'APK signature mismatch' }
    $manifest = & "$tools\aapt2.exe" dump badging $apk
    if ($LASTEXITCODE -or !$manifest[0].StartsWith("package: name='com.xiaoxuhui.examexpress' ") -or
        !$manifest[0].Contains(" versionName='$version' ") -or
        (($manifest -match '^uses-permission') -join ',') -cne "uses-permission: name='android.permission.INTERNET'") {
        throw 'Unexpected APK version, package or permissions'
    }
    $zip = [IO.Compression.ZipFile]::OpenRead($apk)
    try {
        $stream = $zip.GetEntry('assets/index.html').Open()
        try {
            if ((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash index.html).Hash) {
                throw 'APK contains a different game'
            }
        } finally { $stream.Dispose() }
    } finally { $zip.Dispose() }
    if ((Get-FileHash $apk).Hash -ne $digest) { throw 'Package changed during verification' }
    if ($VerifyPackageOnly) {
        if ($Publish) { throw 'Verification and publication are separate modes' }
        return $digest
    }
    $ready = Test-ExamReleaseRefs
    if ($Publish -and !$ready) { throw 'Verify clean main, publish tree and pushed version tag first' }
    $credential = @("protocol=https","host=github.com","") | git -c credential.helper= -c credential.helper=wincred credential fill
    $password = @($credential -cmatch '^password=.+$')
    if ($LASTEXITCODE -or $password.Count -ne 1) { throw 'GitHub credential unavailable' }
    $auth = @{ Authorization = 'Bearer ' + $password[0].Substring(9); Accept = 'application/vnd.github+json' }
    $password = $credential = $null
    if ((Invoke-ExamReleaseApi 'https://api.github.com/user').login -cne $owner) { throw 'Unexpected GitHub user' }
    $repository = Invoke-ExamReleaseApi $api
    if ($repository.full_name -cne $repo -or !$repository.permissions.push) { throw 'Unexpected repository or permissions' }
    $found = @()
    for ($page=1; ; $page++) {
        $batch = @(Invoke-ExamReleaseApi "$api/releases?per_page=100&page=$page" | ForEach-Object { $_ })
        $found += @($batch | Where-Object tag_name -CEQ $tag)
        if ($batch.Count -lt 100) { break }
    }
    if ($found.Count -gt 1) { throw 'Ambiguous releases for this tag' }
    $release = $found[0]
    $title = "鹏城闯关号 $tag"
    $summary = if ($version -eq '1.3.1') { '反馈表单移到游戏内，联网提交到游戏服务器，失败可保留草稿重试。新增联网权限，答题和听力仍可离线使用。' } else { '根据核实后的反馈修订复习内容。' }
    $notes = "$summary 适用于安卓手机和平板。`n`n$filename`n`nSHA-256 $digest"
    if (!$Publish) {
        [pscustomobject]@{Tag=$tag; SHA256=$digest; VerifiedAccount=$owner; RefsReady=$ready; ExistingReleases=$found.Count; Mode='ReadOnly'}
        return
    }
    if (!$release) {
        $release = Invoke-ExamReleaseApi "$api/releases" POST @{
            tag_name=$tag; name=$title; body=$notes; draft=$true; prerelease=$false
        }
    }
    $id = [long]$release.id
    if ($id -lt 1 -or $release.tag_name -cne $tag -or $release.prerelease) { throw 'Unexpected release' }
    if ($release.draft -and ($release.author.login -cne $owner -or $release.name -cne $title -or
        $release.body.Replace("`r`n","`n") -cne $notes)) { throw 'Existing draft is not managed by this script' }
    if ($release.draft -and !$release.assets.Count) {
        $upload = "https://uploads.github.com/repos/$repo/releases/$id/assets?name=$filename"
        $asset = Invoke-ExamReleaseApi $upload POST $binary
        Assert-ExamReleaseAsset $asset
    }
    $current = Invoke-ExamReleaseApi "$api/releases/$id"
    if ($current.assets.Count -ne 1 -or $current.tag_name -cne $tag) { throw 'Missing or extra release assets' }
    Assert-ExamReleaseAsset $current.assets[0]
    if ($current.draft) {
        if (!$release.draft -or $current.name -cne $title -or $current.body.Replace("`r`n","`n") -cne $notes) {
            throw 'Draft changed during verification'
        }
        if (!(Test-ExamReleaseRefs)) { throw 'Remote refs or worktree changed during verification' }
        $current = Invoke-ExamReleaseApi "$api/releases/$id" PATCH @{ draft=$false; make_latest='true' }
    }
    if ($current.draft -or $current.prerelease -or $current.tag_name -cne $tag) { throw 'Publication incomplete' }
    Assert-ExamReleaseAsset $current.assets[0]
    [pscustomobject]@{Tag=$tag; SHA256=$digest; Release=$current.html_url; APK=$current.assets[0].browser_download_url}
} finally {
    $auth = $password = $credential = $null
    $env:GIT_TERMINAL_PROMPT = $previousPrompt
    Pop-Location
}
