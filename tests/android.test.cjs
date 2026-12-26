const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const activity=read('android/src/com/xiaoxuhui/examexpress/MainActivity.java')
const manifest=read('android/AndroidManifest.xml')
const build=read('android/build.ps1')

test('安卓外壳无权限，支持按屏幕尺寸调整布局',()=>{
  assert.match(manifest,/package="com\.xiaoxuhui\.examexpress"/)
  assert.match(manifest,/android:label="鹏城闯关号"/)
  assert.doesNotMatch(manifest,/uses-permission|screenOrientation|debuggable="true"/)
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
    'AllowContentAccess(false)','BlockNetworkLoads(true)']) assert.ok(activity.includes('set'+setting))
  assert.doesNotMatch(activity,/addJavascriptInterface/)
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
