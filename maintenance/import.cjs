// Read ONLY the six public aggregate columns from the Sites feedback table.
const fs=require('node:fs')
function normalize(rows){
 if(!Array.isArray(rows))throw Error('Expected an array of aggregate rows')
 return rows.flatMap(({qid,variant,release,kind,count,updated_at})=>{
  // One QA submission to confirm the production retry path, prior to opening to players.
  if(release==='1.3.0'&&qid==='math-0-0'&&variant===1&&kind==='other'&&Number.isSafeInteger(count)&&count>=1&&updated_at>=1798260531){
   if(--count===0)return []
  }
  return [{qid,variant,release,kind,count,updated_at}]
 })
}
module.exports=normalize
if(require.main===module){
 const output=normalize(JSON.parse(fs.readFileSync(process.argv[2]||0,'utf8').replace(/^\uFEFF/,'')))
 fs.mkdirSync('.check',{recursive:true})
 fs.writeFileSync('.check/feedback.json',JSON.stringify(output))
 console.log('Aggregated rows:',output.length)
}
