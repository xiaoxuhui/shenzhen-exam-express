// No network traffic until a player submits a report.
window.sendExamFeedback=async({qid,variant,release,kind,note,nonce})=>{
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),9000)
 try{
  const result=await fetch(REPORT_ORIGIN+'/api/report',{
   method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',
   referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({qid,variant,release,kind,note,nonce}),signal:controller.signal
  })
  if(!result.ok)return {ok:false,status:result.status}
  if((await result.json())?.ok!==true)return {ok:false,status:0}
  return {ok:true,status:result.status}
 }catch{return {ok:false,status:0}}
 finally{clearTimeout(timer)}
}
