// Original geometry station. The picture is schematic. All lengths/angles come from the active problem.
function sketch(ref,q){
 if(!/^(math|physics)-/.test(ref))return ''
 const nums=q[1].match(/\d+(?:\.\d+)?/g)||[]
 const label=(x,y,t)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="#173d51" stroke="none" font-size="15" font-weight="600">${t}</text>`
 const edge=(path,fill='none',dash=false)=>`<path d="${path}" fill="${fill}" stroke="${dash?'#dc722f':'#138175'}" stroke-width="2" stroke-linejoin="round" ${dash?'stroke-dasharray="5 3"':''}/>`
 const points=(...pts)=>pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#264c60"/>`).join('')
 let fig
 switch(ref){
  case 'math-41-3':{
   const a=Number(nums[nums.length-1]),y=149-21*a
   fig=edge('M24 149H316M170 155V8')+label(324,153,'x')+label(157,15,'y')+label(158,164,'0')
   for(let x=-2;x<=2;x++)if(x){
    fig+=edge('M'+(170+x*55)+' 149v-5')+label(170+x*55,165,x)
   }
   fig+=edge('M32.5 17.75Q170 280.25 307.5 17.75')+edge('M22 '+y+'H318','none',true)+label(53,y-6,'y＝'+a)
   for(const sign of [-1,1]){
    const x=170+sign*55*Math.sqrt(a)
    fig+=edge('M'+x+' '+y+'V149','none',true)+points([x,y])
   }
   break
  }
  case 'math-46-0':{
   const y=24+112*(+nums[0])/(Number(nums[0])+2),x=110-(y-24)*.25,z=230+(y-24)*.25
   fig=edge('M48 24H292M48 '+y+'H292M48 136H292M110 24L82 136M230 24L258 136')
    +label(110,17,'A')+label(x-16,y-5,'B')+label(82,155,'C')+label(230,17,'D')+label(z+16,y-5,'E')+label(258,155,'F')
    +label(119,(y+24)/2+5,nums[0])+label(104,(y+136)/2+4,nums[1])+label(220,(24+y)/2,'?')+label(233,(y+136)/2+4,nums[2])
   break
  }
  case 'math-48-0':{
   const x=44+18*Number(nums[2]),end=x+9*Number(nums[2])
   fig=edge('M22 139H325M44 31V139M'+x+' 103V139')+edge('M44 31L'+end+' 139','none',true)
    +points([44,31],[x,103])+label(67,30,'灯')+label(22,84,'6 m')+label(x-25,122,'2 m')
    +label((x+44)/2,160,nums[2]+' m')+label((x+end)/2,160,'?')
    +'<path d="M'+x+' 139H'+end+'" stroke="#173d51" stroke-width="5"/>'
   break
  }
  case 'math-49-2':
   fig=edge('M46 34H286V67H46Z M136 90H226V123H136Z','#ccf1e8')+edge('M166 34V67M166 90V123')+
    label(22,55,'甲')+label(22,110,'乙')+edge('M40 140H320')
   for(const x of [6,9,10,12,14])fig+=edge('M'+(46+30*(x-6))+' 140v5')+label(46+30*(x-6),162,x)
   break
  case 'math-49-3':{
   const counts=nums.slice(8,12).map(Number)
   fig=edge('M42 10V139H320')+label(20,18,'人数')
   counts.forEach((v,i)=>{
    const x=42+64*i,y=139-17*v
    fig+=edge('M'+x+' 139V'+y+'h64V139Z','#c9efe6')+label(x+32,y-5,v)
   })
   for(let i=0;i<5;i++)fig+=label(42+i*64,158,5*i)
   break
  }
  case 'physics-39-0':
   fig=edge('M52 12V135H310')+label(23,16,'℃')+label(309,155,'记录')+edge('M72 120L123 78L174 36H276')+
    points([72,120],[123,78],[174,36],[225,36],[276,36])+label(33,124,92)+label(33,82,95)+label(33,40,98)
   for(let i=0;i<5;i++)fig+=label(72+51*i,154,i+1)
   break
  case 'physics-43-3':
   fig=edge('M52 14V134H319')+label(24,18,'帕')+label(313,155,'厘米')
   ;[200,400,380,800].forEach((v,i)=>{
    const x=100+i*59,y=134-v*.125
    fig+=points([x,y])+label(x,154,2*i+2)+label(x,y-10,v)
   })
   break
  case 'physics-47-2':{
   const n=Number(nums[3])
   const xy=(i,r)=>[170+r*Math.sin((i-15)*Math.PI/48),161-r*Math.cos((i-15)*Math.PI/48)]
   fig='<path d="M'+xy(0,126)+' A126 126 0 0 1 '+xy(30,126)+'" stroke="#138175" stroke-width="2" fill="none"/>'
   for(let i=0;i<=30;i++){
    fig+=edge('M'+xy(i,126)+'L'+xy(i,i%5===0?112:119))
    if(i%10===0)fig+=label(...xy(i,138),i/10)+label(...xy(i,92),i/2)
   }
   fig+=label(41,60,'V')+edge('M170 161L'+xy(n,122),'none',true)+points([170,161])
   break
  }
  case 'math-46-4':
   fig=edge('M108 22H232V146H108Z')+edge('M108 22L232 146M108 146L232 22','none',true)+edge('M170 22L108 84')+
    points([170,22],[108,84],[170,84])+label(95,22,'A')+label(245,22,'B')+label(245,152,'C')+label(95,152,'D')+
    label(170,16,'E')+label(96,90,'F')+label(170,104,'O')+label(282,87,'AC＝'+nums[0])
   break
  case 'math-fold':
   fig=edge('M108 22H232V146H108Z')+edge('M170 22H232L170 84H108Z','#a4ead8')+
    edge('M108 22L232 146M108 146L232 22','none',true)+edge('M170 22L108 84')+
    points([108,22],[232,22],[232,146],[108,146],[170,84],[139,53],[170,22],[108,84])+
    label(95,22,'A')+label(245,22,'B')+label(245,152,'C')+label(95,152,'D')+
    label(170,16,'E')+label(96,90,'F')+label(170,104,'O')+label(139,44,'H')
   break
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
 return `<figure class="drawing"><svg viewBox="0 0 340 170" role="img" aria-label="题目配图">${fig}</svg><figcaption>${ref==='math-49-2'?'仅展示箱体与中位线':ref==='physics-47-2'?'双量程电压表':ref==='physics-43-3'?'深度与探头读数':ref==='physics-39-0'?'每分钟记录一次':ref==='math-49-3'?'频数直方图':ref==='math-41-3'?'函数图象':'示意图 · 未按比例绘制'}</figcaption></figure>`
}
