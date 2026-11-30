const sb0=$('#fsubmit');if(sb0)sb0.disabled=true;
try{const r=await API.req('POST','/api/public/forms/'+encodeURIComponent(f.id)+'/responses',{data,source:S.fillSrc});
if(!PUB&&r.response){DB.responses.push(r.response);if(SNAP)SNAP.responses[r.response.id]=f.id}
successFill(f)}catch(e){if(sb0)sb0.disabled=false;toast(e.message||'Could not submit your response','err')}}
