const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const activity=read('android/src/com/xiaoxuhui/examexpress/MainActivity.java')
const manifest=read('android/AndroidManifest.xml')
const build=read('android/build.ps1')

test('安卓外壳仅允许联网，支持按屏幕尺寸调整布局',()=>{
  assert.match(manifest,/package="com\.xiaoxuhui\.examexpress"/)
  assert.match(manifest,/android:label="鹏城闯关号"/)
  assert.doesNotMatch(manifest,/screenOrientation|debuggable="true"/)
  assert.match(manifest,/android:usesCleartextTraffic="false"/)
  assert.deepEqual(manifest.match(/<uses-permission[^>]*>/g),[
    '<uses-permission android:name="android.permission.INTERNET" />'
  ])
  for(const script of [build,read('maintenance/github-release.ps1')]){
    assert.ok(script.includes(`-match '^uses-permission') -join ',') -cne "uses-permission: name='android.permission.INTERNET'"`))
  }
  for(const flag of ['orientation','screenSize','smallestScreenSize','screenLayout']){
    assert.ok(manifest.match(/configChanges="([^"]+)"/)[1].split('|').includes(flag))
  }
  for(const file of ['mipmap-anydpi','mipmap-anydpi-v26']){
    assert.match(read('android/res/'+file+'/ic_launcher.xml'),/@drawable\/train/)
  }
})

test('内置网页独立运行，存档地址和返回接口保持稳定',()=>{
  const html=read('index.html')
  assert.equal(html.match(/data:audio\/wav;base64,/g).length,15)
  assert.doesNotMatch(html,/<(?:script|link|img)[^>]+(?:src|href)=/i)
  assert.match(html,/window\.gameBack\s*=/)
  assert.match(activity,/window\.gameBack\(\)/)
  assert.ok(activity.includes('https://appassets.androidplatform.net/assets/index.html'))
  assert.ok(activity.includes('getAssets().open("index.html")'))
  for(const setting of ['JavaScriptEnabled(true)','DomStorageEnabled(true)','AllowFileAccess(false)',
    'AllowContentAccess(false)','BlockNetworkLoads(false)']) assert.ok(activity.includes('set'+setting))
  assert.doesNotMatch(activity,/addJavascriptInterface/)
})

test('内置页面仅允许自有反馈接口，只有教育局的政策链接交给外部浏览器',()=>{
  assert.ok(activity.includes('REPORT = "https://38.47.238.74/pengcheng/api/report"'))
  assert.ok(activity.includes('Collections.singletonMap("Content-Security-Policy", POLICY)'))
  assert.ok(activity.includes("default-src 'none'"))
  assert.ok(activity.includes('connect-src " + REPORT'))
  assert.match(activity,/!request\.isForMainFrame\(\) && REPORT\.equals\(url\)\s*&& \("OPTIONS"\.equals\(request\.getMethod\(\)\) \|\| "POST"\.equals\(request\.getMethod\(\)\)\)\) \{\s*return null;/)
  assert.equal(activity.match(/return null;/g).length,1)
  assert.ok(activity.includes('403, "Forbidden"'))
  assert.ok(activity.includes('request.isForMainFrame() && "https".equals(uri.getScheme())'))
  assert.doesNotMatch(activity,/github\.com|chatgpt\.site|issues\/new/)
  assert.equal(activity.match(/uri\.getEncodedAuthority\(\)/g).length,1)
  assert.ok(activity.includes('"szeb.sz.gov.cn".equals(uri.getEncodedAuthority())'))
  assert.ok(activity.includes('new Intent(Intent.ACTION_VIEW, uri)'))
})

test('构建读取网页版本，独立证书仅记录公开指纹',()=>{
  assert.match(build,/Get-Content -Raw package\.json \| ConvertFrom-Json\)\.version/)
  assert.match(build,/--min-sdk-version 24 --target-sdk-version 34 --version-code \$versionCode --version-name \$version/)
  assert.match(read('android/certificate.sha256').trim(),/^[a-f0-9]{64}$/)
  assert.match(build,/Get-Content \$pin\) -ne \$fingerprint/)
  assert.match(build,/--ks-pass env:EXAM_EXPRESS_KEYPASS/)
  const ignore=read('.gitignore').split(/\r?\n/)
  for(const pattern of ['/.android-private/','/release/','/android/build/','*.p12','*.dpapi','*.keystore'])
    assert.ok(ignore.includes(pattern))
})
