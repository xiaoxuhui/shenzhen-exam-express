// Support links in previously installed 1.3.0 builds. Do not store or relay form data.
const base='https://38.47.238.74/pengcheng/'
const destinations=new Map([['feedback','feedback'],['exam-express.apk','exam-express.apk'],['exam-express-1.3.0.apk','exam-express.apk'],['','']])
export default {
 async fetch(request){
  const key=new URL(request.url).pathname.slice(1)
  if(key==='api/report')return Response.json({ok:false},{status:410})
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  if(!destinations.has(key))return new Response(null,{status:404})
  // No fragment in Location so the browser carries the previous #q=... through.
  return new Response(null,{status:302,headers:{Location:base+destinations.get(key),'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}})
 }
}
