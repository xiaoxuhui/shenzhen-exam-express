#requires -Version 7.2
param(
    [switch] $InitializeSigning,
    [switch] $TestBuild,
    [string] $Jdk = $env:JAVA_HOME,
    [string] $Sdk = $env:ANDROID_HOME
)
$ErrorActionPreference = 'Stop'
if (!$Jdk) { $Jdk = 'D:\soft\game-hub-toolchain\jdk-17.0.20.1+1' }
if (!$Sdk) { $Sdk = 'D:\soft\game-hub-toolchain\android-sdk' }
$tools = Join-Path $Sdk 'build-tools/34.0.0'
$platform = Join-Path $Sdk 'platforms/android-34/android.jar'
$java = Join-Path $Jdk 'bin/java.exe'
$signer = Join-Path $tools 'lib/apksigner.jar'
$versionCode = 5

function Invoke-BuildTool($program) {
    & $program @args
    if ($LASTEXITCODE -ne 0) { throw "$program failed ($LASTEXITCODE)" }
}

Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $version = (Get-Content -Raw package.json | ConvertFrom-Json).version
    if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid package version' }
    $output = "release/exam-express-$version.apk"
    $store = '.android-private/exam-express.p12'
    $secret = '.android-private/password.dpapi'
    $pin = 'android/certificate.sha256'
    $work = "android/build/$([guid]::NewGuid().ToString('N'))"
    New-Item -ItemType Directory -Force -Path "$work/assets","$work/classes",release | Out-Null
    Copy-Item -LiteralPath index.html -Destination "$work/assets/index.html"
    Invoke-BuildTool "$tools/aapt2.exe" compile --dir android/res -o "$work/resources.zip"
    Invoke-BuildTool "$tools/aapt2.exe" link -o "$work/app.apk" -I $platform --manifest android/AndroidManifest.xml `
        --min-sdk-version 24 --target-sdk-version 34 --version-code $versionCode --version-name $version `
        -A "$work/assets" "$work/resources.zip"
    Invoke-BuildTool "$Jdk/bin/javac.exe" '-J-Duser.language=en' -encoding UTF-8 --release 8 -classpath $platform `
        -d "$work/classes" android/src/com/xiaoxuhui/examexpress/MainActivity.java
    Invoke-BuildTool "$Jdk/bin/jar.exe" cf "$work/classes.jar" -C "$work/classes" .
    Invoke-BuildTool $java -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 24 `
        --lib $platform --output $work "$work/classes.jar"
    Invoke-BuildTool "$Jdk/bin/jar.exe" uf "$work/app.apk" -C $work classes.dex
    Invoke-BuildTool "$tools/zipalign.exe" -f 4 "$work/app.apk" "$work/aligned.apk"

    # Generate once. Neither a lost key nor a different Windows user may silently change the certificate.
    if ($InitializeSigning) {
        if ((Test-Path $store) -or (Test-Path $pin)) {
            throw 'Signing identity already established. Restore existing credentials instead.'
        }
        New-Item -ItemType Directory -Force -Path '.android-private' | Out-Null
        if (!(Test-Path $secret)) {
            $random = [Security.Cryptography.RandomNumberGenerator]::GetBytes(32)
            ConvertTo-SecureString ([Convert]::ToBase64String($random)) -AsPlainText -Force |
                ConvertFrom-SecureString | Set-Content $secret -NoNewline
        }
    } elseif (!(Test-Path $store) -or !(Test-Path $secret) -or !(Test-Path $pin)) {
        throw 'Missing local signing material or public certificate fingerprint.'
    }
    $password = Get-Content -Raw $secret | ConvertTo-SecureString
    $env:EXAM_EXPRESS_KEYPASS = [Net.NetworkCredential]::new('', $password).Password
    if ($InitializeSigning) {
        Invoke-BuildTool "$Jdk/bin/keytool.exe" '-J-Duser.language=en' -genkeypair -alias exam-express -keyalg RSA -keysize 3072 `
            -keystore $store -storetype PKCS12 '-storepass:env' EXAM_EXPRESS_KEYPASS `
            -dname 'CN=Exam Express, O=Xiaoxuhui, C=CN' -validity 10950
    }
    Invoke-BuildTool "$Jdk/bin/keytool.exe" '-J-Duser.language=en' -exportcert -alias exam-express -keystore $store `
        '-storepass:env' EXAM_EXPRESS_KEYPASS -file "$work/public.der"
    $fingerprint = (Get-FileHash "$work/public.der").Hash.ToLowerInvariant()
    if ($InitializeSigning) { Set-Content $pin $fingerprint }
    if ((Get-Content $pin) -ne $fingerprint) { throw 'Unexpected signing certificate' }
    Invoke-BuildTool $java -jar $signer sign --ks $store --ks-key-alias exam-express `
        --ks-pass env:EXAM_EXPRESS_KEYPASS --v4-signing-enabled false --out "$work/signed.apk" "$work/aligned.apk"
    $env:EXAM_EXPRESS_KEYPASS = $null
    $report = Invoke-BuildTool $java -jar $signer verify --verbose --print-certs "$work/signed.apk"
    $report
    if (!($report -match "certificate SHA-256 digest: $fingerprint")) { throw 'Signed APK certificate mismatch' }
    Invoke-BuildTool "$tools/zipalign.exe" -c 4 "$work/signed.apk"
    $metadata = Invoke-BuildTool "$tools/aapt2.exe" dump badging "$work/signed.apk"
    $metadata | Select-Object -First 8
    if (!$metadata[0].Contains("name='com.xiaoxuhui.examexpress' versionCode='$versionCode' versionName='$version'") `
            -or $metadata -notcontains "sdkVersion:'24'" `
            -or (($metadata -match '^uses-permission') -join ',') -cne "uses-permission: name='android.permission.INTERNET'") {
        throw 'APK manifest validation failed'
    }
    $archive = [IO.Compression.ZipFile]::OpenRead((Resolve-Path "$work/signed.apk").Path)
    try {
        $assets = @($archive.Entries | Where-Object { $_.FullName.StartsWith('assets/') })
        if ($assets.Count -ne 1 -or $assets[0].FullName -cne 'assets/index.html') { throw 'Unexpected assets' }
        $page = $assets[0].Open()
        try {
            if ((Get-FileHash -InputStream $page).Hash -ne (Get-FileHash index.html).Hash) {
                throw 'Bundled HTML differs from index.html'
            }
        } finally { $page.Dispose() }
    } finally { $archive.Dispose() }
    if ($TestBuild) { $output = "$work/signed.apk" }
    else { Copy-Item -LiteralPath "$work/signed.apk" -Destination $output -Force }
    Get-FileHash -LiteralPath $output
} finally {
    $env:EXAM_EXPRESS_KEYPASS = $null
    Pop-Location
}
