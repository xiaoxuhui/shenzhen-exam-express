import fs from 'node:fs'
import {createHash} from 'node:crypto'
const meta=JSON.parse(fs.readFileSync('catalog.json'))
const form=fs.readFileSync('form.html','utf8')
const bytes=fs.readFileSync(meta.apkName)
if(createHash('sha256').update(bytes).digest('hex')!==meta.apkDigest)throw Error('Unexpected download')
for(const folder of ['dist/client','dist/server','dist/.openai'])fs.mkdirSync(folder,{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.copyFileSync(meta.apkName,'dist/client/'+meta.apkName)
const constants=Object.entries({...meta,form}).map(([name,value])=>'const '+name+'='+JSON.stringify(value)+';').join('\n')
fs.writeFileSync('dist/server/index.js',constants+'\n'+fs.readFileSync('worker.mjs','utf8'))

