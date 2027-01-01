const {receive}=require('../lib/funding');
module.exports={
 async fetch(request){
  let status=405;
  try{
   if(request.method==='POST'){
    const raw=Buffer.from(await request.arrayBuffer());
    status=raw.length>131072?413:await receive(raw,Object.fromEntries(request.headers));
   }
  }catch{status=503}
  return Response.json({success:status===200},{status,headers:{'Cache-Control':'no-store'}});
 }
};
