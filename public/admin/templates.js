paths.push('M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 9h2');
function showTemplates(items){
 out.innerHTML=`<section class="stack"><h2>Publish a design</h2>
 <p>All eligible Edit ID subscribers can open a copy. Use blank team or event artwork without private details.</p>
 <form id="publishArt" class="stack"><label>Template name<input required maxlength="64" name="title"></label>
 <label>Artwork<input id="artFile" required type="file" accept="image/png,image/jpeg,image/webp"></label>
 <img hidden id="previewArt" alt="Preview" style="max-height:150px;max-width:100%;object-fit:contain">
 <button class="primary" disabled>Publish to Edit ID</button></form></section>
 <section class="stack"><h2>Published · ${items.length} / 40</h2><div id="artList" style="max-height:50vh;overflow:auto"></div></section>`;
 const form=$('publishArt'),file=$('artFile'),btn=form.querySelector('button'),pic=$('previewArt');
 let image,preview,versionId=0;
 file.onchange=async()=>{
  const v=++versionId,f=file.files[0];btn.disabled=true;pic.hidden=true;
  try{
   if(!f||f.size>20971520||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error();
   const bmp=await createImageBitmap(f);if(v!==versionId){bmp.close();return}
   function scale(edge){
    const c=document.createElement('canvas'),s=Math.min(1,edge/Math.max(bmp.width,bmp.height));
    c.width=Math.max(1,Math.round(bmp.width*s));c.height=Math.max(1,Math.round(bmp.height*s));
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c
   }
   image=scale(2600).toDataURL('image/png');
   if(image.length>3000000){
    const c=scale(2200),g=c.getContext('2d');g.globalCompositeOperation='destination-over';g.fillStyle='white';g.fillRect(0,0,c.width,c.height);image=c.toDataURL('image/jpeg',.92)
   }
   preview=scale(144).toDataURL('image/jpeg',.76);bmp.close();
   if(image.length>3000000)throw Error();
   pic.src=image;pic.hidden=false;btn.disabled=false;
   if(!form.elements.title.value)form.elements.title.value=f.name.replace(/\.[^.]+$/,'').slice(0,64);
  }catch{notify('Choose a smaller PNG, JPG or WebP under 20 MB.')}
 };
 form.onsubmit=e=>{e.preventDefault();if(!btn.disabled)mutate('artPublish',{title:form.elements.title.value,image,preview,reason:'Publish subscriber template'},btn)};
 for(const item of items){
  const row=document.createElement('div');row.className='row spread';
  row.innerHTML='<img width="68" height="58" style="object-fit:contain;border-radius:9px" alt=""><strong style="overflow-wrap:anywhere">'+esc(item.title)+'</strong><button>Remove</button>';
  row.firstChild.src=item.preview;
  row.lastChild.onclick=()=>{if(confirm('Remove this template from the gallery?'))mutate('artRemove',{id:item.id,reason:'Remove subscriber template'},row.lastChild)};
  $('artList').append(row);
 }
}
