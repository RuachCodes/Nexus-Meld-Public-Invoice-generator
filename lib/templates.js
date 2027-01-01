'use strict';
// Only the authenticated operator may publish. The customer endpoint checks membership first.
async function init(q){
 await q('CREATE TABLE IF NOT EXISTS nm_artwork (id uuid PRIMARY KEY,title text NOT NULL,preview text NOT NULL,image text NOT NULL,created timestamptz NOT NULL DEFAULT now())');
}
exports.list=async q=>{
 await init(q);
 return {items:await q('select id,title,preview from nm_artwork order by created desc limit 40')};
};
exports.get=async(q,id)=>{
 if(!id)return exports.list(q);
 if(!require('./funding').ops.uuid(id))return null;
 await init(q);
 const [row]=await q('select image from nm_artwork where id=$1',id);
 return row;
};
exports.update=async(q,b,log,check)=>{
 await init(q);
 if(b.op==='artRemove'){
  check(require('./funding').ops.uuid(b.id));
  const [row]=await q('delete from nm_artwork where id=$1 returning title',b.id);
  check(row,'This template is no longer available.');
  await log({id:b.id,title:row.title},null);
 }else{
  const title=typeof b.title==='string'&&b.title.trim();
  check(title&&title.length<=64,'Enter a short template name.');
  for(const [image,max] of [[b.image,3000000],[b.preview,48000]]){
   check(typeof image==='string'&&image.length<=max&&/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(image),'Please upload a smaller picture.');
   const bytes=Buffer.from(image.split(',')[1],'base64');
   check(bytes.length>30&&(image.startsWith('data:image/png;')?bytes.readUInt32BE()===0x89504e47:bytes.readUInt16BE()===0xffd8));
  }
  await q('LOCK TABLE nm_artwork IN SHARE ROW EXCLUSIVE MODE');
  check(Number((await q('select count(*) n from nm_artwork'))[0].n)<40,'Remove a template before adding another.');
  await q('insert into nm_artwork(id,title,image,preview) values($1,$2,$3,$4)',b.request,title,b.image,b.preview);
  await log({id:b.request,title},null);
 }
 return {ok:true};
};
