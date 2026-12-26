const fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
const ids='chinese math english physics chemistry history civics pe geo tech art'.split(' ')
const names='语文 数学 英语 物理 化学 历史 道德与法治 体育与健康 地理 信息科技 艺术'.split(' ')
const themes=['#de6044','#3378df','#9861ce','#138882','#4189b7','#b5712b','#bd527d','#398650','#208998','#5e67bc','#d06922']
const courses=ids.map((id,i)=>{
 const file='subjects/'+id+'.json'
 const obj=process.argv.includes('--dev')&&!fs.existsSync(file)?{levels:[],game:'待接入'}:JSON.parse(read(file))
 if(id==='english')obj.levels[0].qs.forEach((q,j)=>q[5]='data:audio/wav;base64,'+fs.readFileSync('src/en'+(j+1)+'.wav').toString('base64'))
 return {id,i,name:names[i],color:themes[i],...obj}
})
const js=['core','art','app'].map(f=>read('src/'+f+'.js')).join('\n')
const html=read('src/base.html').replace('/*CSS*/',()=>read('src/game.css')).replace('/*JS*/',()=> 'const courses='+JSON.stringify(courses).replaceAll('<','\\u003c')+';\n'+js)
fs.writeFileSync('index.html',html)
console.log('index.html',courses.length,'科',courses.flatMap(c=>c.levels).length,'关',courses.flatMap(c=>c.levels.flatMap(l=>l.qs)).length,'题')
