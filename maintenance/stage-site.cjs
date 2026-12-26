// Export only the public release and feedback service. Never copy the workspace itself.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto')
const version=require('../package.json').version,apkName='exam-express-'+version+'.apk'
const dest=path.resolve(process.argv[2])
const out=f=>path.join(dest,f)
const config=JSON.parse(fs.readFileSync(out('.openai/hosting.json'),'utf8'))
if(config.project_id!=='appgprj_6b2f44f33a4c819198185205bd1f061f'||config.static)throw Error('Unexpected Site')
const write=(f,text)=>fs.writeFileSync(out(f),text)
const json=(f,data)=>write(f,JSON.stringify(data,null,2)+'\n')
const maxVariant={}
for(const c of require('../expansion/catalog.cjs').catalog()){
 c.levels.forEach((l,i)=>l.qs.forEach((q,j)=>maxVariant[[c.id,i,j].join('-')]=q[6]?.length||0))
}
const bytes=fs.readFileSync('release/'+apkName)
const apkDigest=createHash('sha256').update(bytes).digest('hex')
const versions=fs.existsSync(out('catalog.json'))?JSON.parse(fs.readFileSync(out('catalog.json'))).versions:[]
const prior=versions.at(-1)
if(prior&&prior!==version){
 if(!/^\d+\.\d+\.\d+$/.test(prior))throw Error('Unexpected version')
 const previous='exam-express-'+prior+'.apk'
 for(const relative of [previous,'dist/client/'+previous]){
  if(fs.existsSync(out(relative)))fs.unlinkSync(out(relative))
 }
}
if(!versions.includes(version))versions.push(version)
if(versions.at(-1)!==version)throw Error('Refusing a version rollback')
write(apkName,bytes)
json('catalog.json',{maxVariant,versions,apkName,apkDigest})
json('.openai/hosting.json',{...config,d1:'DB'})
if(!fs.existsSync(out('.gitignore')))write('.gitignore','/dist/\n')
for(const file of ['drizzle','build.mjs','worker.mjs','form.html'])fs.cpSync('feedback/'+file,out(file),{recursive:true})
console.log(apkName,apkDigest,Object.keys(maxVariant).length,'questions')
