// Older APKs opened the Sites feedback URL in a browser. Forward GET requests only.
const fs=require('node:fs'),path=require('node:path')
const dest=path.resolve(process.argv[2])
if(JSON.parse(fs.readFileSync(path.join(dest,'.openai/hosting.json'))).project_id!=='appgprj_6b2f44f33a4c819198185205bd1f061f')throw Error('Unexpected site')
for(const f of ['worker.mjs','build.mjs'])fs.copyFileSync('feedback/'+f,path.join(dest,f))
