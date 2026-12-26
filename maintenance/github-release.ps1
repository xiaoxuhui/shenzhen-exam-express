#requires -Version 7.2
# Package verification only. Use deploy-game.ps1 to publish to the server.
param(
    [switch] $Publish,
    [switch] $VerifyPackageOnly,
    [string] $Jdk = $env:JAVA_HOME,
    [string] $Sdk = $env:ANDROID_HOME
)
$ErrorActionPreference = 'Stop'
if ($Publish) { throw 'GitHub uploads retired. Use maintenance/deploy-game.ps1 for the website and APK.' }
$PSNativeCommandUseErrorActionPreference = $true
if (!$Jdk) { $Jdk = 'D:\soft\game-hub-toolchain\jdk-17.0.20.1+1' }
if (!$Sdk) { $Sdk = 'D:\soft\game-hub-toolchain\android-sdk' }

Push-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
try {
    $version = (Get-Content -Raw package.json | ConvertFrom-Json).version
    if ($version -cnotmatch '^\d+\.\d+\.\d+$') { throw 'Invalid version' }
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
    return $digest
} finally {
    Pop-Location
}
