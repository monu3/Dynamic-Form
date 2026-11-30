/* ================= INIT ================= */
let started=false;
async function openPublic(fid){
try{const j=await API.req('GET','/api/public/forms/'+encodeURIComponent(fid));
PUB={monthCount:j.monthCount};DB={users:[j.owner],forms:[j.form],responses:[],log:[]};SNAP=null;
S.user=null;S.fillForm=j.form.id;S.fillSrc=new URLSearchParams(location.search).get('src')==='qr'?'qr':'link';S.fillPreview=false;S.view='fill';render()}
catch(e){history.replaceState(null,'','/');S.view='login';render();toast(e.status===404?'That form does not exist':(e.message||'Could not load the form'),'err')}}
async function start(){
if(started)return;started=true;
addEventListener('keydown',e=>{if(e.key==='Escape'){closeModalAll();closeDrawer()}});
addEventListener('pagehide',()=>{if(PUB||!S.user||!SNAP)return;const ops=diffOps();if(!ops)return;
try{fetch('/api/sync',{method:'POST',credentials:'include',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(ops)})}catch(e){}});
setInterval(refreshRemote,20000);
const m=location.pathname.match(/^\/f\/([A-Za-z0-9_-]+)\/?$/);
if(m){await openPublic(m[1]);return}
try{const{user}=await API.req('GET','/api/auth/me');
if(user.status==='suspended'){S.user=user;S.view='suspended';render();return}
await loadData();S.user=DB.users.find(x=>x.id===user.id)||user;
S.view=user.role==='super'?'superhome':'home';S.tabRole=user.role;render()}
catch(e){S.user=null;S.view='login';render()}}
export{start};
