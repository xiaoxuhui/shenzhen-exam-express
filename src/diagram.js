// Original geometry station. The picture is schematic. All lengths/angles come from the active problem.
function sketch(ref,q){
 if(!ref.startsWith('math-'))return ''
 const nums=q[1].match(/\d+(?:\.\d+)?/g)||[]
 const label=(x,y,t)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="#173d51" stroke="none" font-size="15" font-weight="600">${t}</text>`
 const edge=(path,fill='none',dash=false)=>`<path d="${path}" fill="${fill}" stroke="${dash?'#dc722f':'#138175'}" stroke-width="2" stroke-linejoin="round" ${dash?'stroke-dasharray="5 3"':''}/>`
 const points=(...pts)=>pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#264c60"/>`).join('')
 let fig
 switch(ref){
  case 'math-3-0':
   fig=edge('M36 139L279 40V139Z','#d5f4ec')+edge('M267 139v-12h12M75 139a39 39 0 0 0-3-15')+label(92,133,'α')+label(154,158,nums[0]+' m')+label(314,97,nums[1]+' m')
   break
  case 'math-3-1':
   fig=edge('M170 18L44 144H296Z')+edge('M170 18L86 102H254Z','#d5f4ec')+label(170,14,'A')+label(34,151,'B')+label(307,151,'C')+label(74,101,'D')+label(266,101,'E')+label(111,58,nums[0])+label(48,122,nums[1])+label(170,163,nums[2])+label(170,95,'?')
   break
  case 'math-3-2':
   fig=edge('M170 17L258 83L170 149L82 83Z','#d5f4ec')+edge('M170 17V149M82 83H258','none',true)+label(170,14,'A')+label(272,89,'B')+label(170,165,'C')+label(68,89,'D')
   break
  case 'math-3-3':{
   const angle=Number(nums[0])/2*Math.PI/180
   const x=68*Math.sin(angle),y=83+68*Math.cos(angle)
   const a=170-x,b=170+x
   fig='<circle cx="170" cy="83" r="68" stroke="#138175" fill="none" stroke-width="2"/>'+edge(`M170 15L${a} ${y}L${b} ${y}Z`)+edge(`M${a} ${y}L170 83L${b} ${y}`,'none',true)+points([170,83],[170,15],[a,y],[b,y])+label(183,14,'C')+label(170,76,'O')+label(a-11,y+10,'A')+label(b+11,y+10,'B')
   break
  }
  case 'math-3-4':
   fig='<circle cx="99" cy="91" r="55" stroke="#138175" fill="#d5f4ec" stroke-width="2"/>'+edge('M99 91V36H286Z')+edge('M99 47h11V36')+points([99,91],[99,36],[286,36])+label(98,111,'O')+label(99,28,'T')+label(299,40,'P')+label(193,27,nums[1])+label(195,85,nums[0])
   break
  case 'math-5-3':
   fig=edge('M48 135H251V18Z','#d5f4ec')+edge('M183.45 135L251 18')+edge('M239 135v-12h12')+label(48,154,'A')+label(183,154,'B')+label(115,154,nums[1]+' m')+label(107,127,'30°')+label(215,127,'60°')+label(281,32,'塔顶')
   break
  default:return ''
 }
 return `<figure class="drawing"><svg viewBox="0 0 340 170" role="img" aria-label="题目几何关系示意图">${fig}</svg><figcaption>示意图 · 未按比例绘制</figcaption></figure>`
}
