const {catalog}=require('../expansion/catalog.cjs')
const fs=require('node:fs')
const maxVariant={}
for(const course of catalog())course.levels.forEach((l,i)=>l.qs.forEach((q,j)=>{
 maxVariant[[course.id,i,j].join('-')]=q[6]?.length||0
}))
const current=require('../package.json').version
const tags=require('node:child_process').execFileSync('git',['tag','--list','v*'],{encoding:'utf8'}).split(/\s+/)
const versions=[...new Set(['1.3.0','1.3.1',...tags.filter(t=>/^v\d+\.\d+\.\d+$/.test(t)&&!/^v1\.[012]\./.test(t)).map(t=>t.slice(1))])]
if(!versions.includes(current))versions.push(current)
fs.mkdirSync('.check',{recursive:true})
fs.writeFileSync('.check/catalog.json',JSON.stringify({versions,maxVariant}))
console.log('Catalog',current,Object.keys(maxVariant).length)
