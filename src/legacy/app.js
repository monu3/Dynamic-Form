/* Formwright UI — carried over from the demo (formwright.html).
   Only the data layer, auth and public-form submit were rewired to the Express API. */

/* ================= HELPERS ================= */
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>[...el.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>Math.random().toString(36).slice(2,9);
const ini=n=>n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
const ago=ts=>{const s=(Date.now()-ts)/1e3;if(s<60)return'just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';if(s<864e5)return Math.floor(s/864e5)+'d ago';return new Date(ts).toLocaleDateString()};
const fmtD=ts=>new Date(ts).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
const dl=(name,content,type='text/plain')=>{const b=new Blob([content],{type});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};

/* ================= ICONS ================= */
const P={
grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
doc:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 13h6M9 17h6"/>',
pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
shield:'<path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/>',
pulse:'<path d="M22 12h-4l-3 8L9 4l-3 8H2"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>',
grip:'<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',
check:'<path d="M20 6 9 17l-5-5"/>',
copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14h1M14 20h1M20 19v2h-2"/>',
eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
dl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
back:'<path d="M19 12H5M12 19l-7-7 7-7"/>',
out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
star:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
num:'<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
cur:'<path d="M12 1v22M17 5.5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/>',
lines:'<path d="M4 6h16M4 12h16M4 18h10"/>',
down:'<path d="M12 5v14M5 12l7 7 7-7"/>',
radio:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none"/>',
swi:'<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3" fill="currentColor" stroke="none"/>',
slid:'<path d="M4 8h9M19 8h1M4 16h1M9 16h11"/><circle cx="15" cy="8" r="2.5"/><circle cx="7" cy="16" r="2.5"/>',
upl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
drop:'<path d="M12 2s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
head:'<path d="M4 5v14M12 5v14M4 12h8M15 8l5 11M15 19l5-11"/>',
rule:'<path d="M3 12h18"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 8.3-8.3M15 7l3 3M18 4l2 2"/>',
crown:'<path d="M3 17 5 7l5 5 2-8 2 8 5-5 2 10zM5 21h14"/>',
bolt:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
chev:'<path d="m9 18 6-6-6-6"/>',
up:'<path d="M12 19V5M5 12l7-7 7 7"/>',
pause:'<path d="M9 5v14M15 5v14"/>',
play:'<path d="M7 4l13 8-13 8z"/>'};
const I=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0">${P[n]||''}</svg>`;
const STAR='<svg width="31" height="31" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>';
function logo(){return `<svg class="mk" viewBox="0 0 36 36" fill="none"><rect x="1.5" y="1.5" width="33" height="33" rx="8" fill="#191A1E"/><path d="M9 11h18M9 18h12" stroke="#F4F2EC" stroke-width="2.4" stroke-linecap="round"/><path d="M9 25h7" stroke="#F4F2EC" stroke-width="2.4" stroke-linecap="round"/><path d="M20 25l3.4 3.4L30 21" stroke="var(--acc)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`}

/* ================= PLANS / FIELD TYPES ================= */
const PLANS={
starter:{name:'Starter',price:0,forms:3,resp:50,qr:false,themes:false,api:false,blurb:'Kick the tires'},
pro:{name:'Pro',price:24,forms:25,resp:2000,qr:true,themes:true,api:false,blurb:'For growing teams'},
scale:{name:'Scale',price:79,forms:999999,resp:25000,qr:true,themes:true,api:true,blurb:'Unleashed'}};
const THEMES=['#FF4E1F','#2B50FF','#0E8A5F','#C77800'];
const FT={
text:{n:'Short text',ic:'lines',cat:'basics',ph:'e.g. Full name'},
longtext:{n:'Long text',ic:'lines',cat:'basics'},
email:{n:'Email',ic:'mail',cat:'basics',ph:'name@example.com'},
phone:{n:'Phone',ic:'phone',cat:'basics',ph:'+1 555 010 2304'},
number:{n:'Number',ic:'num',cat:'basics',min:true},
currency:{n:'Currency',ic:'cur',cat:'basics',min:true,prefix:'$'},
password:{n:'Password',ic:'lock',cat:'basics'},
url:{n:'Website / URL',ic:'link',cat:'basics',ph:'https://…'},
search:{n:'Search',ic:'search',cat:'basics',ph:'Search…'},
date:{n:'Date',ic:'cal',cat:'time',min:true},
time:{n:'Time',ic:'clock',cat:'time'},
select:{n:'Dropdown',ic:'down',cat:'choice',opts:['Option 1','Option 2']},
multiselect:{n:'Multi-select',ic:'copy',cat:'choice',opts:['Option 1','Option 2']},
radio:{n:'Radio buttons',ic:'radio',cat:'choice',opts:['Option 1','Option 2']},
checkbox:{n:'Checkboxes',ic:'check',cat:'choice',opts:['Option 1','Option 2']},
toggle:{n:'Switch',ic:'swi',cat:'choice'},
rating:{n:'Star rating',ic:'star',cat:'advanced',max:5},
slider:{n:'Scale 0–10',ic:'slid',cat:'advanced'},
signature:{n:'Signature',ic:'pen',cat:'advanced'},
file:{n:'File upload',ic:'upl',cat:'advanced'},
address:{n:'Address',ic:'pin',cat:'advanced'},
color:{n:'Color picker',ic:'drop',cat:'advanced'},
section:{n:'Section heading',ic:'head',cat:'layout'},
divider:{n:'Divider',ic:'rule',cat:'layout'}};
const CATS=['basics','choice','time','advanced','layout'];
const CATN={basics:'Basics',choice:'Choice fields',time:'Date & time',advanced:'Advanced',layout:'Layout'};
function newField(type){const b=FT[type];const f={id:id(),type,label:type==='section'?'Section title':type==='divider'?'Divider':b.n};
if(b.ph)f.ph=b.ph;if(b.opts)f.options=[...b.opts];if(b.max)f.max=b.max;if(b.prefix)f.prefix=b.prefix;f.required=false;return f}

/* ================= DATA LAYER (REST API) ================= */
const API={
async raw(method,url,body){const r=await fetch(url,{method,credentials:'include',headers:body!=null?{'Content-Type':'application/json'}:{},body:body!=null?body:undefined});
let j=null;try{j=await r.json()}catch(e){}
if(!r.ok){const e=new Error((j&&j.error)||('Request failed ('+r.status+')'));e.status=r.status;throw e}
return j},
req(method,url,obj){return API.raw(method,url,obj!==undefined?JSON.stringify(obj):null)}};
const EMPTY_DB=()=>({users:[],forms:[],responses:[],log:[]});
let DB=EMPTY_DB();
let SNAP=null,PUB=null,PENDING_LOGS=[],saveTimer=null,flying=0,chain=Promise.resolve();
const curMonthCount=oid=>PUB?PUB.monthCount:monthCount(oid);

const formView=f=>({name:f.name,desc:f.desc||'',accent:f.accent,published:!!f.published,collecting:!!f.collecting,submitNote:f.submitNote||'',fields:JSON.stringify(f.fields||[])});
function takeSnapshot(){SNAP={users:{},forms:{},responses:{}};
DB.users.forEach(u=>{if(u.role==='admin')SNAP.users[u.id]={plan:u.plan,status:u.status}});
DB.forms.forEach(f=>SNAP.forms[f.id]=formView(f));
DB.responses.forEach(r=>SNAP.responses[r.id]=r.formId)}
function relinkUser(){const uid=S.user&&S.user.id;S.user=DB.users.find(u=>u.id===uid)||S.user}

/* Works out what changed since the last sync and returns it (or null). Also advances the snapshot. */
function diffOps(){const ops={},sup=S.user&&S.user.role==='super';
const fUp=[],fDel=[],live=new Set();
DB.forms.forEach(f=>{live.add(f.id);const cur=formView(f),old=SNAP.forms[f.id];
if(!old){fUp.push({id:f.id,name:cur.name,desc:cur.desc,accent:cur.accent,published:cur.published,collecting:cur.collecting,submitNote:cur.submitNote,fields:f.fields});SNAP.forms[f.id]=cur;return}
const patch={};Object.keys(cur).forEach(k=>{if(cur[k]!==old[k])patch[k]=k==='fields'?f.fields:cur[k]});
if(Object.keys(patch).length){patch.id=f.id;fUp.push(patch);SNAP.forms[f.id]=cur}});
Object.keys(SNAP.forms).forEach(fid=>{if(!live.has(fid)){fDel.push(fid);delete SNAP.forms[fid]}});
if(fUp.length||fDel.length)ops.forms={upsert:fUp,delete:fDel};
const rLive=new Set(DB.responses.map(r=>r.id)),rDel=[];
Object.keys(SNAP.responses).forEach(rid=>{if(!rLive.has(rid)){if(!fDel.includes(SNAP.responses[rid]))rDel.push(rid);delete SNAP.responses[rid]}});
if(rDel.length&&!sup)ops.responses={delete:rDel};
if(sup){const uCr=[],uUp=[],uDel=[],liveU=new Set();
DB.users.forEach(u=>{if(u.role!=='admin')return;liveU.add(u.id);const old=SNAP.users[u.id];
if(!old){uCr.push({id:u.id,name:u.name,email:u.email,plan:u.plan,hue:u.hue});SNAP.users[u.id]={plan:u.plan,status:u.status};delete u.pass;return}
const p={};if(u.plan!==old.plan)p.plan=u.plan;if(u.status!==old.status)p.status=u.status;if(u.pass){p.resetPassword=true;delete u.pass}
if(Object.keys(p).length){p.id=u.id;uUp.push(p);SNAP.users[u.id]={plan:u.plan,status:u.status}}});
Object.keys(SNAP.users).forEach(uid=>{if(!liveU.has(uid)){uDel.push(uid);delete SNAP.users[uid]}});
if(uCr.length||uUp.length||uDel.length)ops.users={create:uCr,update:uUp,delete:uDel}}
if(PENDING_LOGS.length)ops.logs=PENDING_LOGS.splice(0);
return Object.keys(ops).length?ops:null}

function sessionLost(){S.user=null;S.view='login';S.bForm=null;S.sel=null;DB=EMPTY_DB();SNAP=null;PENDING_LOGS=[];render();toast('Session expired — please sign in again','warn')}
async function loadData(){DB=await API.req('GET','/api/bootstrap');takeSnapshot()}
async function reloadAll(){await loadData();relinkUser();render()}

/* save() is called after every mutation (exactly like the demo); changes are pushed to the server shortly after */
function save(){if(PUB||!S.user)return;clearTimeout(saveTimer);saveTimer=setTimeout(flush,450)}
function flush(){clearTimeout(saveTimer);saveTimer=null;
if(PUB||!S.user||!SNAP)return chain;
const ops=diffOps();if(!ops)return chain;
const body=JSON.stringify(ops);flying++;
chain=chain.then(()=>API.raw('POST','/api/sync',body)).catch(async e=>{
if(e.status===401){sessionLost();return}
toast(e.message||'Could not save your changes','err');
try{await reloadAll()}catch(_){}}).finally(()=>{flying--});
return chain}
function logAct(text,actor){DB.log.unshift({ts:Date.now(),text,actor:actor||(S.user&&S.user.id)||'sys'});DB.log=DB.log.slice(0,80);PENDING_LOGS.push({text})}

/* picks up responses / plan changes made elsewhere while you sit on a read-only screen */
async function refreshRemote(){
if(PUB||!S.user||!SNAP||saveTimer||flying||document.hidden)return;
const sup=S.user.role==='super';
if(!(sup?['superhome','log']:['home','responses']).includes(S.view))return;
if($('.mov')||!$('#drawer').hidden)return;
try{const d=await API.req('GET','/api/bootstrap');
if(saveTimer||flying||!S.user)return;
const slim=x=>JSON.stringify([x.users,x.forms,x.responses,sup?x.log:0]);
if(slim(d)===slim(DB))return;
DB=d;relinkUser();takeSnapshot();render()}catch(e){if(e.status===401)sessionLost()}}

/* the demo calls confetti() on submit but never defined it — small burst so the success screen works */
function confetti(){const cols=['#FF4E1F','#2B50FF','#0E8A5F','#FFC53D','#191A1E'];
for(let i=0;i<46;i++){const p=document.createElement('i');const s=6+Math.random()*7;
p.style.cssText='position:fixed;left:50%;top:42%;width:'+s+'px;height:'+(s*.55)+'px;background:'+cols[i%cols.length]+';z-index:140;pointer-events:none;border-radius:2px';
document.body.appendChild(p);const a=Math.random()*Math.PI*2,v=140+Math.random()*260;
if(p.animate){p.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+Math.cos(a)*v+'px,'+(Math.sin(a)*v+260)+'px) rotate('+(Math.random()*720-360)+'deg)',opacity:0}],{duration:1100+Math.random()*700,easing:'cubic-bezier(.15,.7,.3,1)'}).onfinish=()=>p.remove()}
else setTimeout(()=>p.remove(),1500)}}

/* ================= STATE / QUERIES ================= */
const S={user:null,view:'login',tabRole:'admin',bForm:null,sel:null,fillForm:null,fillSrc:'link',fillBack:'home',fillPreview:false,respForm:'all'};
const curForm=()=>DB.forms.find(f=>f.id===S.bForm);
const curFill=()=>DB.forms.find(f=>f.id===S.fillForm);
const selF=()=>{const f=curForm();return f?f.fields.find(x=>x.id===S.sel)||null:null};
const monthKey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+d.getMonth()};
function formIds(ownerId){return DB.forms.filter(f=>f.ownerId===ownerId).map(f=>f.id)}
function respTotal(ownerId){const ids=formIds(ownerId);return DB.responses.filter(r=>ids.includes(r.formId)).length}
function monthCount(ownerId){const ids=formIds(ownerId);const mk=monthKey(Date.now());return DB.responses.filter(r=>ids.includes(r.formId)&&monthKey(r.ts)===mk).length}

/* ================= UI PRIMITIVES ================= */
function toast(msg,type='ok'){const c=$('#toasts');const t=document.createElement('div');t.className='tst';
t.style.setProperty('--tc',type==='err'?'var(--danger)':type==='warn'?'var(--amber)':'var(--acc)');
t.innerHTML=(type==='err'?I('x',15):type==='warn'?I('bolt',15):I('check',15))+'<span>'+esc(msg)+'</span>';
c.appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),320)},3200)}
function openModal(html){closeModalAll();const ov=document.createElement('div');ov.className='mov';
ov.innerHTML='<div class="modal">'+html+'</div>';document.body.appendChild(ov);
requestAnimationFrame(()=>ov.classList.add('on'));
ov.addEventListener('click',e=>{if(e.target===ov)closeModalAll()});
ov.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeModalAll());
return ov.querySelector('.modal')}
function closeModalAll(){$$('.mov').forEach(m=>{m.classList.remove('on');setTimeout(()=>m.remove(),200)})}
function confirmBox(title,msg,label,cb){const m=openModal('<div class="m-h"><h3 class="disp" style="font-size:19px">'+esc(title)+'</h3><button class="ibtn" data-close>'+I('x')+'</button></div><div class="m-b"><p style="font-size:14.5px;color:var(--mut);line-height:1.6">'+msg+'</p></div><div class="m-f"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-danger" id="cfOk">'+esc(label)+'</button></div>');
$('#cfOk',m).onclick=()=>{closeModalAll();cb()}}
function planBdg(k){const map={starter:'var(--mut)',pro:'var(--acc)',scale:'var(--ink)',root:'var(--green)'};const c=map[k]||'var(--mut)';
return '<span class="bdg" style="color:'+c+';border-color:'+c+'">'+(k==='root'?'ROOT':PLANS[k].name.toUpperCase())+'</span>'}
function pseudoQR(img,seedStr){const n=25,s=10;const cv=document.createElement('canvas');cv.width=cv.height=n*s;cv.style.width='100%';cv.style.maxWidth='148px';cv.style.borderRadius='10px';
const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
let h=2166136261;for(const ch of seedStr)h=Math.imul(h^ch.charCodeAt(0),16777619);
const rnd=()=>{h^=h<<13;h^=h>>>7;h^=h<<15;return(h>>>0)/4294967296};
ctx.fillStyle='#191A1E';const set=(x,y)=>ctx.fillRect(x*s,y*s,s,s);
for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(rnd()>.52)set(x,y);
const finder=(fx,fy)=>{ctx.fillStyle='#fff';ctx.fillRect(fx*s,fy*s,7*s,7*s);ctx.fillStyle='#191A1E';ctx.fillRect(fx*s,fy*s,7*s,7*s);ctx.fillStyle='#fff';ctx.fillRect((fx+1)*s,(fy+1)*s,5*s,5*s);ctx.fillStyle='#191A1E';ctx.fillRect((fx+2)*s,(fy+2)*s,3*s,3*s)};
finder(0,0);finder(n-7,0);finder(0,n-7);img.replaceWith(cv)}

/* ================= ROUTER ================= */
const TITLES={home:'Overview',forms:'Form library',builder:'Form builder',responses:'Responses',plan:'Subscription',superhome:'Overview',admins:'Admin accounts',audit:'Form audit',log:'Activity'};
const NAVS={admin:[['home','grid','Overview'],['forms','doc','Forms'],['builder','pen','Builder'],['responses','inbox','Responses'],['plan','card','My plan']],
super:[['superhome','grid','Overview'],['admins','users','Admins'],['audit','shield','Form audit'],['log','pulse','Activity']]};
function go(v){if(v==='login'){PUB=null;if(location.pathname!=='/')history.replaceState(null,'','/')}S.view=v;closeDrawer();render();window.scrollTo(0,0)}
function render(){
document.body.dataset.role=S.user?S.user.role:'admin';
const app=$('#app');
if((!S.user&&S.view!=='fill')||S.view==='login'){app.innerHTML=loginHTML();bindLogin();return}
if(S.view==='fill'){app.innerHTML=fillHTML();bindFill();return}
if(S.view==='suspended'){app.innerHTML=suspHTML();bindSusp();return}
if(S.view==='builder'&&!curForm()){S.view=S.user.role==='super'?'audit':'forms'}
const sup=S.user.role==='super';
if(S.view==='builder'){app.innerHTML=shellHTML(sup);bindShell();$('#view').innerHTML=builderHTML();bindBuilder();return}
app.innerHTML=shellHTML(sup);bindShell();
const V=sup?{superhome:[supHome,bindSupHome],admins:[supAdmins,bindAdmins],audit:[supAudit,bindAudit],log:[supLog,()=>{}]}
           :{home:[admHome,bindHome],forms:[admForms,bindForms],responses:[admResponses,bindResponses],plan:[admPlan,bindPlan]};
const pair=V[S.view]||V[(sup?'superhome':'home')];
$('#view').innerHTML=pair[0]();pair[1]()}

/* ================= LOGIN ================= */
function loginHTML(){
return '<div class="login"><div class="lg-chips" aria-hidden="true">'+
[['date field','92px','6%',-4,0],['upload','88px','58%',3,1.2],['signature','90px','14%',-3,.6],['rating ★','90px','74%',2,1.8],['qr code','90px','88%',-5,.3],['switch','90px','38%',4,2.2],['address','92px','3%',2,2.8]]
.map(c=>'<span class="fchip" style="top:'+c[1]+';left:'+c[2]+';--r:'+c[3]+'deg;animation-delay:'+c[4]+'s">'+I('plus',11)+' '+c[0]+'</span>').join('')+'</div><div class="lg-grid"><div>'
+'<div class="row" style="gap:10px;align-items:center">'+logo()+'<span style="font:800 18px \'Bricolage Grotesque\'">Formwright</span><span class="chip mono" style="margin-left:6px">FORM STUDIO v1.0</span></div>'
+'<h1 class="lg-h1">Drag it.<br>Drop it.<br><em>Share it.</em></h1>'
+'<p class="lg-sub">The form studio for teams that hate form tools — <b>24 field types</b>, one-click publish, delivery by <b>link or QR</b>, and a superuser control room on top.</p>'
+'<div class="demo"><div class="demo-card"><div class="demo-h"><span class="mono" style="font-size:10.5px;letter-spacing:.14em;color:var(--mut)">LIVE · FEEDBACK PULSE</span><span class="bdg bdg-live" style="font-size:9px">Collecting</span></div><div class="demo-b">'
+'<div><span class="lbl">Email</span><div class="demo-inp"><span class="typing">hey@studio.co</span></div></div>'
+'<div><span class="lbl">How was the support ticket?</span><div class="demo-row"><span class="demo-opt"><span class="dot"><i style="animation-delay:5.9s"></i></span>Mixed</span><span class="demo-opt sel"><span class="dot"><i style="animation-delay:.35s"></i></span>Great</span><span class="demo-opt"><span class="dot"><i></i></span>Poor</span></div></div>'
+'<div><span class="lbl">Rate the experience</span><div class="demo-row" style="gap:2px">'+[0,1,2,3,4].map(i=>'<span class="dstar"><svg style="animation-delay:'+(0.5+i*0.13)+'s" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg></span>').join('')+'</div></div>'
+'<div class="demo-row"><span class="demo-opt" style="padding:8px 14px"><span class="dot" style="border-radius:4px"><i style="animation-delay:1.6s"></i></span><span style="font-weight:600">Notify me of the fix</span></span></div>'
+'</div></div></div></div><div><div class="lg-auth">'
+'<div class="tabs"><button class="tab '+(S.tabRole==='admin'?'on':'')+'" data-role="admin">'+I('users',15)+' Admin</button><button class="tab '+(S.tabRole==='super'?'on':'')+'" data-role="super">'+I('crown',15)+' Superuser</button></div>'
+'<div class="fld"><label class="lbl">Email</label><input class="inp" id="lgEmail" type="email" placeholder="you@company.com" autocomplete="off"></div>'
+'<div class="fld"><label class="lbl">Password</label><input class="inp" id="lgPass" type="password" placeholder="••••••••"></div>'
+'<button class="btn btn-dark" id="lgBtn" style="width:100%;justify-content:center;padding:13px;margin-top:18px;font-size:15px">Sign in '+I('chev',15)+'</button>'
+'<div class="lg-demo-chips"><span class="dchip" data-em="super@formwright.io" data-pw="super123">⚡ super@formwright.io / super123</span><span class="dchip" data-em="avery@studio.co" data-pw="demo123">🎨 avery@studio.co / demo123</span><span class="dchip" data-em="noah@coastal.io" data-pw="demo123">📋 noah@coastal.io / demo123</span><span class="dchip" data-em="leo@bright.co" data-pw="demo123">🚫 leo@bright.co (suspended)</span></div>'
+'<div class="lg-foot">'+I('lock',12)+' SECURE SESSION — DATA IS STORED IN POSTGRES VIA THE EXPRESS API.</div></div></div></div></div>'}
function bindLogin(){$$('.tab').forEach(t=>t.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('on'));t.classList.add('on');S.tabRole=t.dataset.role});
$('#lgBtn').onclick=doLogin;
$('#lgPass').addEventListener('keydown',e=>{if(e.key==='Enter')doLogin()});
$('#lgEmail').addEventListener('keydown',e=>{if(e.key==='Enter')$('#lgPass').focus()});
$$('.dchip').forEach(c=>c.onclick=()=>{$('#lgEmail').value=c.dataset.em;$('#lgPass').value=c.dataset.pw})}
function doLogin(){const em=$('#lgEmail').value.trim(),pw=$('#lgPass').value,btn=$('#lgBtn');
if(!em||!pw){toast('Enter email and password','err');return}
btn.disabled=true;btn.innerHTML='<span class="spin"></span> Verifying…';
const fail=msg=>{toast(msg,'err');btn.disabled=false;btn.innerHTML='Sign in '+I('chev',15)};
API.req('POST','/api/auth/login',{email:em,password:pw}).then(async({user:u})=>{
if(u.status==='suspended'){S.user=u;S.view='suspended';render();toast('Account is suspended','err');return}
PUB=null;await loadData();S.user=DB.users.find(x=>x.id===u.id)||u;
S.view=u.role==='super'?'superhome':'home';S.tabRole=u.role;
render();toast('Welcome back, '+u.name.split(' ')[0])}).catch(e=>fail(e.status===401?'Wrong email or password':(e.message||'Login failed')))}
function doLogout(){flush().finally(()=>{API.req('POST','/api/auth/logout').catch(()=>{}).finally(()=>{
S.user=null;S.view='login';S.bForm=null;S.sel=null;DB=EMPTY_DB();SNAP=null;PENDING_LOGS=[];render()})})}

/* ================= SHELL ================= */
function shellHTML(sup){const u=S.user;
const nav=sup?NAVS.super:NAVS.admin;
let right='';
if(!sup){const p=PLANS[u.plan];const nf=DB.forms.filter(f=>f.ownerId===u.id).length;
right='<span class="chip" style="color:var(--acc);border-color:var(--acc)">'+p.name.toUpperCase()+' PLAN</span><span class="chip mono">'+nf+'/'+(p.forms===999999?'∞':p.forms)+' FORMS</span>'}
else{const mrr=DB.users.filter(a=>a.role==='admin'&&a.status==='active').reduce((s,a)=>s+PLANS[a.plan].price,0);
right='<span class="chip mono" style="color:var(--green);border-color:var(--green)">MRR $'+mrr+'/MO</span>'}
return '<div class="shell"><aside class="side">'
+'<div class="brand">'+logo()+'<span>Formwright'+(sup?'<small style="font:700 9px \'JetBrains Mono\';color:var(--green);letter-spacing:.14em;display:block">SUPER</small>':'')+'</span></div>'
+'<nav class="nav">'+nav.map(n=>'<button class="nv '+(S.view===n[0]?'on':'')+'" data-nav="'+n[0]+'">'+I(n[1])+'<span>'+n[2]+'</span></button>').join('')+'</nav>'
+'<div class="side-foot"><div class="ucard"><span class="ava" style="width:34px;height:34px;font-size:12px;background:hsl('+u.hue+' 60% 38%)">'+ini(u.name)+'</span>'
+'<div class="un" style="flex:1;min-width:0"><div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(u.name)+'</div><div class="mono" style="font-size:9.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(sup?'ROOT ACCESS':esc(u.email))+'</div></div>'
+(sup?planBdg('root'):planBdg(u.plan))+'<button class="ibtn sm" id="logout" title="Sign out">'+I('out',14)+'</button></div></div></aside>'
+'<main class="main"><div class="topbar"><div><div class="eyebrow">'+(sup?'Superuser · Control room':'Workspace · Admin')+'</div><div class="top-title">'+(TITLES[S.view]||'')+'</div></div><div class="row" style="gap:8px;flex-wrap:wrap">'+right+'</div></div><div class="content" id="view"></div></main></div>'}
function bindShell(){$$('.nv').forEach(n=>n.addEventListener('click',()=>{const v=n.dataset.nav;if(v==='builder')ensureBuilder();else go(v)}));
$('#logout').addEventListener('click',doLogout)}
function ensureBuilder(){
if(S.user.role==='super'){if(!S.bForm&&DB.forms.length)S.bForm=DB.forms[0].id;if(!S.bForm){toast('No forms to inspect yet','warn');return}}
else{if(!S.bForm){const f=DB.forms.find(f=>f.ownerId===S.user.id);if(f)S.bForm=f.id;else{newForm();return}}}
go('builder')}

/* ================= ADMIN: HOME ================= */
function sparkFor(ownerId,all){const ids=all?null:formIds(ownerId);
const days=Array.from({length:12},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(11-i));
return DB.responses.filter(r=>(ids?ids.includes(r.formId):true)&&r.ts>=d&&r.ts<d+864e5).length});
const mx=Math.max(1,...days);
return '<div class="spark">'+days.map((n,i)=>'<i style="height:'+Math.max(8,n/mx*34)+'px;animation-delay:'+(i*40)+'ms"></i>').join('')+'</div>'}
function admHome(){const u=S.user,p=PLANS[u.plan];
const forms=DB.forms.filter(f=>f.ownerId===u.id);
const rs=DB.responses.filter(r=>forms.some(f=>f.id===r.formId));
const nm=monthCount(u.id),live=forms.filter(f=>f.published).length;
const h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
const recent=[...rs].slice(-5).reverse();
return '<div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:14px">'
+'<div><div class="eyebrow">'+esc(new Date().toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'}))+'</div><h1 class="disph">'+g+', '+esc(u.name.split(' ')[0])+'.</h1></div>'
+'<div class="row" style="gap:10px"><button class="btn btn-ghost" id="hRes">'+I('inbox')+' Responses</button><button class="btn btn-dark" id="hNew">'+I('plus')+' New form</button></div></div>'
+'<div class="strip"><div class="st lead"><div class="l">Responses this month</div><div class="v">'+nm+'</div>'+sparkFor(u.id,false)+'<div class="d">PLAN CAP '+p.resp.toLocaleString()+' · '+Math.max(0,p.resp-nm).toLocaleString()+' LEFT</div></div>'
+'<div class="st"><div class="l">Live forms</div><div class="v">'+live+'<small style="font-size:15px;color:var(--mut)"> / '+forms.length+'</small></div><div class="d">IN YOUR LIBRARY</div></div>'
+'<div class="st"><div class="l">All-time responses</div><div class="v">'+rs.length+'</div><div class="d">ACROSS '+forms.length+' FORMS</div></div>'
+'<div class="st"><div class="l">Plan usage</div><div class="v">'+Math.min(100,Math.round(nm/p.resp*100))+'%</div><div class="ubar '+(nm/p.resp>0.8?'warn':'')+'" style="margin-top:10px"><i style="width:'+Math.min(100,nm/p.resp*100)+'%"></i></div></div></div>'
+'<div class="grid2"><div class="card" style="padding:20px"><div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="lbl" style="margin:0">Your forms</span><button class="btn btn-ghost sm" id="hAll">Library '+I('chev',14)+'</button></div>'
+(forms.length?forms.slice(0,4).map(f=>'<div class="fd"><span style="width:10px;height:10px;border-radius:3px;background:'+f.accent+';border:1px solid var(--ink);margin-top:6px"></span><div style="flex:1"><div style="font-weight:600">'+esc(f.name)+'</div><div class="mono" style="font-size:10.5px;color:var(--mut)">'+f.fields.length+' fields · '+DB.responses.filter(r=>r.formId===f.id).length+' responses</div></div>'+(f.published?'<span class="bdg bdg-live">Live</span>':'<span class="bdg bdg-draft">Draft</span>')+'</div>').join('')
:'<div class="empty" style="padding:30px"><div class="em">No forms yet</div><button class="btn btn-dark" id="hNew2">Create your first form</button></div>')+'</div>'
+'<div class="card" style="padding:20px"><div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="lbl" style="margin:0">Latest responses</span><span class="chip mono">REAL-TIME</span></div><div class="feed">'
+(recent.length?recent.map(r=>{const f=forms.find(x=>x.id===r.formId);
return '<div class="fd"><span class="dot"></span><div style="flex:1"><div style="font-weight:600;font-size:13.5px">'+esc(f?f.name:'')+'</div><div class="mono" style="font-size:10.5px;color:var(--mut)">'+(r.source==='qr'?'QR scan':'Link click')+' · '+ago(r.ts)+' · '+Object.keys(r.data).length+' answers</div></div><button class="btn btn-ghost sm" data-rv="'+r.id+'">View</button></div>'}).join('')
:'<p class="hint" style="padding:20px 0">Responses land here the moment they arrive — via link or QR.</p>')+'</div></div></div>'}
function bindHome(){$('#hNew').onclick=()=>newForm();($('#hNew2'))&&($('#hNew2').onclick=()=>newForm());
$('#hRes').onclick=()=>go('responses');$('#hAll').onclick=()=>go('forms');
$$('#view [data-rv]').forEach(b=>b.onclick=()=>openDrawer(b.dataset.rv))}

/* ================= ADMIN: FORMS ================= */
function formCard(f,p){const rc=DB.responses.filter(r=>r.formId===f.id).length;
const over=f.published&&monthCount(f.ownerId)>=p.resp;
return '<div class="fcard2"><div class="fc-top" style="background:'+f.accent+'"></div><div class="fc-b">'
+'<div class="row" style="justify-content:space-between;align-items:flex-start"><div class="fc-name">'+esc(f.name)+'</div>'+(over?'<span class="bdg bdg-warn">Cap hit</span>':f.published?'<span class="bdg bdg-live">Live</span>':'<span class="bdg bdg-draft">Draft</span>')+'</div>'
+(f.desc?'<p class="hint" style="margin-top:-6px">'+esc(f.desc)+'</p>':'')
+'<div class="fc-m"><span class="chip mono">'+f.fields.length+' fields</span><span class="chip mono">'+rc+' resp</span><span class="chip mono">'+ago(f.createdAt)+'</span></div>'
+'<div class="fc-f"><button class="btn sm" data-act="build" data-f="'+f.id+'">'+I('pen',14)+' Build</button><button class="btn btn-ghost sm" data-act="share" data-f="'+f.id+'">'+I('qr',14)+' Share</button><button class="btn btn-ghost sm" data-act="res" data-f="'+f.id+'">'+I('inbox',14)+' Inbox</button></div>'
+'<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:10px;margin-top:auto"><div class="row" style="gap:8px;align-items:center"><span class="mono" style="font-size:10px;color:var(--mut);letter-spacing:.1em">LIVE</span><div class="sw '+(f.published?'on':'')+'" style="transform:scale(.85)" data-act="pub" data-f="'+f.id+'"></div></div>'
+'<div class="row" style="gap:6px"><button class="ibtn sm" data-act="dup" data-f="'+f.id+'" title="Duplicate">'+I('copy',14)+'</button><button class="ibtn sm danger" data-act="del" data-f="'+f.id+'" title="Delete">'+I('trash',14)+'</button></div></div></div></div>'}
function admForms(){const u=S.user,p=PLANS[u.plan];
const forms=DB.forms.filter(f=>f.ownerId===u.id);const full=forms.length>=p.forms;
return '<div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap">'
+'<div><div class="eyebrow">Library · '+forms.length+' form'+(forms.length===1?'':'s')+'</div><h1 class="disph">Your forms</h1></div>'
+(full?'<button class="btn" id="fFull">'+I('lock')+' Plan limit — upgrade</button>':'<button class="btn btn-dark" id="fNew">'+I('plus')+' New form</button>')+'</div>'
+(forms.length?'<div class="fgrid" style="margin-top:18px">'+forms.map(f=>formCard(f,p)).join('')+'</div>'
:'<div class="empty" style="margin-top:18px"><div style="font-size:44px">'+I('doc',44)+'</div><div class="em">Nothing here yet</div><p>Every great survey starts as an empty canvas.</p><button class="btn btn-dark" id="fNew2">'+I('plus')+' Build your first form</button></div>')}
function bindForms(){const v=$('#view');
($('#fNew'))&&($('#fNew').onclick=()=>newForm());($('#fNew2'))&&($('#fNew2').onclick=()=>newForm());
($('#fFull'))&&($('#fFull').onclick=openUpgradeGate);
v.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;
const fid=t.dataset.f,act=t.dataset.act,f=DB.forms.find(x=>x.id===fid);if(!f)return;
if(act==='build'){S.bForm=fid;go('builder')}
if(act==='share')openShare(fid);
if(act==='res'){S.respForm=fid;go('responses')}
if(act==='dup')duplicateForm(fid);
if(act==='del')confirmBox('Delete form','“'+esc(f.name)+'” and its '+DB.responses.filter(r=>r.formId===fid).length+' responses will be permanently deleted.','Delete form',()=>{DB.forms=DB.forms.filter(x=>x.id!==fid);DB.responses=DB.responses.filter(r=>r.formId!==fid);logAct('deleted form “'+f.name+'”');save();toast('Form deleted');render()});
if(act==='pub'){if(!f.published&&f.fields.length===0){toast('Add at least one field before publishing','err');return}
f.published=!f.published;f.collecting=f.published;logAct((f.published?'published “':'unpublished “')+f.name+'”');save();
toast(f.published?'“'+f.name+'” is live':'“'+f.name+'” taken offline');render()}})}
function duplicateForm(fid){const f=DB.forms.find(x=>x.id===fid);
const nf=JSON.parse(JSON.stringify(f));nf.id='fw'+id().slice(0,6);nf.name=f.name+' (copy)';nf.published=false;nf.collecting=false;nf.createdAt=Date.now();
nf.fields.forEach(x=>x.id=id());
DB.forms.unshift(nf);logAct('duplicated “'+f.name+'”');save();toast('Form duplicated');render()}
function newForm(){const u=S.user,p=PLANS[u.plan];
const n=DB.forms.filter(f=>f.ownerId===u.id).length;
if(n>=p.forms){openUpgradeGate();return}
const f={id:'fw'+id().slice(0,6),ownerId:u.id,name:'Untitled form',desc:'',accent:THEMES[n%THEMES.length],published:false,collecting:false,createdAt:Date.now(),submitNote:'',fields:[]};
DB.forms.unshift(f);logAct('created form “Untitled form”');save();S.bForm=f.id;go('builder')}
function openUpgradeGate(){const u=S.user,p=PLANS[u.plan];
openModal('<div class="m-h"><h3 class="disp" style="font-size:20px">Plan limit reached</h3><button class="ibtn" data-close>'+I('x')+'</button></div>'
+'<div class="m-b" style="text-align:center"><div style="font-size:38px;color:var(--acc)">'+I('lock',38)+'</div>'
+'<p style="font:800 18px \'Bricolage Grotesque\';margin:12px 0 6px">Your '+p.name+' plan allows '+p.forms+' form'+(p.forms>1?'s':'')+'.</p>'
+'<p class="hint">Upgrade to <b>Pro</b> for 25 forms, QR delivery and custom accents — or request a change and your superuser approves it.</p>'
+'<div class="row" style="justify-content:center;margin-top:22px;gap:10px"><button class="btn btn-ghost" data-close>Maybe later</button><button class="btn" id="guPlan">Compare plans</button><button class="btn btn-dark" id="guReq">Request upgrade</button></div></div>');
$('#guPlan').onclick=()=>{closeModalAll();go('plan')};
$('#guReq').onclick=()=>{closeModalAll();openPlanRequest('pro')}}

/* ================= BUILDER ================= */
function builderHTML(){const f=curForm();const sf=selF();
return '<div class="btop"><button class="ibtn" data-bback title="Back">'+I('back')+'</button>'
+'<input class="fname" data-bname value="'+esc(f.name)+'" maxlength="60">'
+'<span class="mono" style="font-size:10.5px;color:var(--mut)">'+f.fields.length+' FIELDS · '+f.id.toUpperCase()+'</span>'
+'<div class="sp"></div><span class="savestamp"><i></i>SAVED</span>'
+(S.user.role==='super'?'<span class="bdg" style="color:var(--acc);border-color:var(--acc)">READ-ONLY</span>':'')
+'<button class="btn btn-ghost" data-bpreview>'+I('eye')+' '+(f.published?'Live':'Preview')+'</button>'
+'<button class="btn" data-bshare>'+I('qr')+' Share</button>'
+'<div class="row" style="gap:8px;align-items:center"><span class="pill" id="pubState" style="'+(f.published?'color:var(--green);border-color:var(--green)':'')+'">'+(f.published?'LIVE':'DRAFT')+'</span><div class="sw '+(f.published?'on':'')+'" data-pub></div></div></div>'
+'<div class="bwrap"><div class="pal"><div class="pal-h">Fields <span style="color:var(--mut)">24 TYPES</span></div><div class="pal-b">'+paletteHTML()+'</div></div>'
+'<div class="canvas" id="canvas" style="border-top:6px solid '+f.accent+'">'+canvasHTML(f)+'<div class="drop-line" id="dropLine"></div></div>'
+'<div class="props"><div class="props-h" id="propsH">'+(sf?'Field settings':'Form settings')+' <span style="color:var(--mut)">'+(sf?FT[sf.type].n:'')+'</span></div><div class="props-b" id="propsB">'+propsHTML()+'</div></div></div>'}
function paletteHTML(){return CATS.map(c=>'<div class="pgrp">'+CATN[c]+'</div>'+Object.entries(FT).filter(([,v])=>v.cat===c).map(([k,v])=>'<div class="pitem" data-type="'+k+'" draggable="true"><span class="ic">'+I(v.ic,15)+'</span><span>'+v.n+'</span><span class="pl">'+I('plus',14)+'</span></div>').join('')).join('')}
function previewHTML(fd){const t=fd.type,o=fd.options||[];
const line=txt=>'<div class="mini-line" style="max-width:'+Math.max(120,txt.length*7+40)+'px">'+txt+'</div>';
switch(t){
case 'longtext':return '<div class="mini-block"></div>';
case 'number':return line((fd.min!=null?fd.min+' – ':'')+'0');
case 'currency':return line((fd.prefix||'$')+'0.00');
case 'date':return line('mm/dd/yyyy');case 'time':return line('hh:mm AM');
case 'email':return line(fd.ph||'name@company.com');case 'url':return line('https://');
case 'search':return line(fd.ph||'Search…');case 'phone':return line('+1 …');
case 'password':return line('••••••••');case 'text':return line(fd.ph||'…');
case 'select':return '<div class="mini-line">'+esc(o[0]||'Choose…')+' '+I('down',13)+'</div>';
case 'multiselect':case 'checkbox':return '<div style="display:flex;flex-direction:column;gap:5px;max-width:260px">'+o.map(x=>'<div class="mini-row"><i class="mc"></i>'+esc(x)+'</div>').join('')+'</div>';
case 'radio':return '<div style="display:flex;flex-direction:column;gap:5px;max-width:260px">'+o.map(x=>'<div class="mini-row"><i class="mc mr"></i>'+esc(x)+'</div>').join('')+'</div>';
case 'toggle':return '<div class="mini-switch"><i></i></div>';
case 'rating':return '<div class="mini-star">'+'★'.repeat(fd.max||5)+'</div>';
case 'slider':return '<div class="mini-slider"><i></i></div>';
case 'signature':return '<div class="mini-dash">'+I('pen',13)+' draw here</div>';
case 'file':return '<div class="mini-dash">'+I('upl',13)+' drop or browse</div>';
case 'address':return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;max-width:300px"><div class="mini-line" style="max-width:none">Street</div><div class="mini-line" style="max-width:none">City</div><div class="mini-line" style="max-width:none">ZIP</div><div class="mini-line" style="max-width:none">Country</div></div>';
case 'color':return '<div class="mini-color"></div>';
case 'section':return '<div class="mini-sec">'+esc(fd.label)+'</div>';
case 'divider':return '<div class="mini-rule"></div>';
default:return ''}}
function canvasHTML(f){if(!f.fields.length)return '<div class="empty" style="margin-top:40px"><div style="font-size:40px">'+I('plus',40)+'</div><div class="em">Blank canvas</div><p>Drag a field in from the left — or click one to drop it here.</p></div>';
return f.fields.map(fd=>'<div class="ccard '+(S.sel===fd.id?'sel':'')+'" data-id="'+fd.id+'" draggable="true">'
+'<span class="grip" title="Drag to reorder">'+I('grip',16)+'</span>'
+'<div class="ft"><div class="row" style="justify-content:space-between;gap:8px"><span class="fl">'+esc(fd.label)+(fd.required?' <span class="req">*</span>':'')+'</span>'
+'<span class="row" style="gap:5px"><span class="pill">'+FT[fd.type].n+'</span><button class="ibtn sm" data-cup title="Move up">'+I('up',13)+'</button><button class="ibtn sm" data-cdn title="Move down">'+I('down',13)+'</button><button class="ibtn sm danger" data-cdel title="Delete field">'+I('trash',13)+'</button></span></div>'
+previewHTML(fd)+'</div></div>').join('')}
function propsHTML(){const f=curForm(),sel=selF();
if(!sel)return '<div class="pf"><span class="lbl">Description</span><textarea class="inp" data-prop="desc" rows="2" placeholder="Shown under the title…">'+esc(f.desc)+'</textarea></div>'
+'<div class="pf"><span class="lbl">Submit message</span><input class="inp" data-prop="submitNote" value="'+esc(f.submitNote)+'"></div>'
+'<div class="pf"><span class="lbl">Accent color</span><div class="row" style="gap:8px">'+THEMES.map(t=>'<span class="swatch '+(f.accent===t?'on':'')+'" data-ac="'+t+'" style="background:'+t+'"></span>').join('')+'</div></div>'
+'<div class="pf"><span class="lbl">Collecting responses</span><div class="row"><div class="sw '+(f.published?'on':'')+'" data-pub2></div><span class="hint">Off = the link shows a paused state.</span></div></div>'
+'<div class="pf"><span class="hint">Select a field on the canvas to edit its label, options and validation.</span></div>';
const isLayout=['section','divider'].includes(sel.type);
const ck=l=>I('check',14).replace('<svg','<svg style="color:var(--green)"');
const ex=sel.options?'<div class="pf"><span class="lbl">Options</span><div class="optlist">'+sel.options.map((o,i)=>'<div class="optrow"><input class="inp" data-oi="'+i+'" value="'+esc(o)+'"><button class="ibtn sm" data-rmo="'+i+'" title="Remove option">'+I('x',14)+'</button></div>').join('')+'</div><button class="btn btn-ghost sm" data-addo style="align-self:flex-start">'+I('plus',15)+' Add option</button></div>':'';
const mm=sel.min?'<div class="pf"><span class="lbl">Minimum value</span><input class="inp" type="number" data-prop="min" value="'+(sel.min??'')+'"></div>':'';
const mx=sel.type==='rating'?'<div class="pf"><span class="lbl">Star count</span><select class="inp" data-prop="max">'+[3,4,5,6,7,10].map(m=>'<option '+(sel.max===m?'selected':'')+'>'+m+'</option>').join('')+'</select></div>':'';
const pr=sel.type==='currency'?'<div class="pf"><span class="lbl">Currency symbol</span><input class="inp" data-prop="prefix" maxlength="3" value="'+esc(sel.prefix||'$')+'"></div>':'';
return '<div class="pf"><span class="lbl">Label</span><input class="inp" data-prop="label" value="'+esc(sel.label)+'"></div>'
+(isLayout?'':'<div class="pf"><span class="lbl">Hint (optional)</span><input class="inp" data-prop="hint" value="'+esc(sel.hint||'')+'"></div>'
+'<div class="pf"><span class="lbl">Required</span><div class="row" style="gap:10px"><div class="sw '+(sel.required?'on':'')+'" data-prop="required"></div><span class="hint">'+(sel.required?'Respondents must answer.':'Optional field.')+'</span></div></div>')
+mm+mx+pr+ex+'<button class="btn btn-danger sm" data-del="1" style="align-self:flex-start">'+I('trash',15)+' Remove field</button>'}
function syncLabel(f){const c=$('.ccard[data-id="'+f.id+'"] .fl');if(c)c.innerHTML=esc(f.label)+(f.required?' <span class="req">*</span>':'')}
function renderB(){$('#view').innerHTML=builderHTML();bindBuilder()}
function renderPropsOnly(){const b=$('#propsB'),h=$('#propsH'),sf=selF();
if(b){b.innerHTML=propsHTML();h.innerHTML=(sf?'Field settings':'Form settings')+' <span style="color:var(--mut)">'+(sf?FT[sf.type].n:'')+'</span>';bindProps()}}
function renderCanvasOnly(){const c=$('#canvas');if(c&&curForm()){c.innerHTML=canvasHTML(curForm())+'<div class="drop-line" id="dropLine"></div>';bindCanvasDnD()}}
function bindBuilder(){const f=curForm();const ro=S.user.role==='super';
$('[data-bback]').addEventListener('click',()=>go(ro?'audit':'forms'));
$('[data-bname]').addEventListener('input',e=>{f.name=e.target.value;save()});
$('[data-bpreview]').addEventListener('click',()=>{S.fillForm=f.id;S.fillSrc='link';S.fillBack=ro?'audit':'forms';S.fillPreview=true;go('fill')});
$('[data-bshare]').addEventListener('click',()=>openShare(f.id));
$('[data-pub]').addEventListener('click',()=>{if(!f.published&&f.fields.length===0){toast('Add at least one field before publishing','err');return}
f.published=!f.published;f.collecting=f.published;logAct((f.published?'published “':'unpublished “')+f.name+'”');save();
toast(f.published?'Form is live — link & QR ready':'Form taken off the air');render()});
if(!ro)$$('.pal .pitem').forEach(it=>{
it.addEventListener('click',()=>{const nf=newField(it.dataset.type);f.fields.push(nf);S.sel=nf.id;save();renderB()});
it.addEventListener('dragstart',e=>e.dataTransfer.setData('fw',JSON.stringify({from:'pal',type:it.dataset.type})))});
bindCanvasDnD();bindProps();
const cv=$('#canvas');
cv.addEventListener('click',e=>{if(e.target===cv||e.target.id==='dropLine'){S.sel=null;$$('#canvas .ccard').forEach(x=>x.classList.remove('sel'));renderPropsOnly()}});
$$('#canvas .ccard').forEach(c=>{
c.addEventListener('click',e=>{if(e.target.closest('[data-cup],[data-cdn],[data-cdel]'))return;
S.sel=c.dataset.id;$$('#canvas .ccard').forEach(x=>x.classList.toggle('sel',x.dataset.id===S.sel));renderPropsOnly()});
const up=$('[data-cup]',c),dn=$('[data-cdn]',c),del=$('[data-cdel]',c);
if(!ro){c.addEventListener('dragstart',e=>{e.dataTransfer.setData('fw',JSON.stringify({from:'cv',fid:c.dataset.id}));c.style.opacity=.4});
c.addEventListener('dragend',()=>c.style.opacity=1);
up.addEventListener('click',()=>moveF(-1,c.dataset.id));dn.addEventListener('click',()=>moveF(1,c.dataset.id))}
del.addEventListener('click',()=>{f.fields=f.fields.filter(x=>x.id!==c.dataset.id);if(S.sel===c.dataset.id)S.sel=null;save();toast('Field removed');renderB()})});
function moveF(dir,fid){const i=f.fields.findIndex(x=>x.id===fid);const j=i+dir;if(j<0||j>=f.fields.length)return;
const tmp=f.fields[i];f.fields[i]=f.fields[j];f.fields[j]=tmp;save();renderB()}}
function bindCanvasDnD(){if(S.user.role==='super')return;const cv=$('#canvas');if(!cv)return;const line=$('#dropLine');
cv.addEventListener('dragover',e=>{e.preventDefault();cv.classList.add('dz');
let before=null;$$('#canvas .ccard').forEach(c=>{const r=c.getBoundingClientRect();if(e.clientY<r.top+r.height/2&&!before)before=c});
before?cv.insertBefore(line,before):cv.appendChild(line)});
cv.addEventListener('dragleave',e=>{if(!cv.contains(e.relatedTarget)){cv.classList.remove('dz');line.remove()}});
cv.addEventListener('drop',e=>{e.preventDefault();cv.classList.remove('dz');
const d=JSON.parse(e.dataTransfer.getData('fw')||'null');if(!d)return;const f=curForm();
let idx=f.fields.length;$$('#canvas .ccard').forEach((c,i)=>{const r=c.getBoundingClientRect();if(e.clientY<r.top+r.height/2)idx=Math.min(idx,i)});
if(d.from==='pal'){const nf=newField(d.type);f.fields.splice(idx,0,nf);S.sel=nf.id}
else{const oi=f.fields.findIndex(x=>x.id===d.fid);if(oi<0)return;const m=f.fields.splice(oi,1)[0];if(oi<idx)idx--;f.fields.splice(idx,0,m);S.sel=m.id}
save();renderB()})}
function bindProps(){const p=$('#propsB');if(!p)return;const f=curForm();
p.querySelectorAll('[data-prop]').forEach(el=>{
if(el.dataset.prop==='required'){el.addEventListener('click',()=>{const s=selF();if(!s)return;s.required=!s.required;save();renderPropsOnly();syncLabel(s)});return}
el.addEventListener('input',()=>{const s=selF();if(!s)return;const k=el.dataset.prop;
if(k==='min')s.min=el.value===''?null:Number(el.value);
else if(k==='max')s.max=Number(el.value);
else if(k==='label'){s.label=el.value;syncLabel(s)}
else s[k]=el.value;save()})});
p.querySelectorAll('[data-oi]').forEach(el=>el.addEventListener('input',()=>{const s=selF();if(!s||!s.options)return;
s.options[+el.dataset.oi]=el.value;save();renderCanvasOnly()}));
p.querySelectorAll('[data-rmo]').forEach(b=>b.onclick=()=>{const s=selF();if(!s)return;s.options.splice(+b.dataset.rmo,1);save();renderPropsOnly();renderCanvasOnly()});
const ao=$('[data-addo]',p);if(ao)ao.onclick=()=>{const s=selF();if(!s||!s.options)return;s.options.push('Option '+(s.options.length+1));save();renderPropsOnly();renderCanvasOnly()};
p.querySelectorAll('[data-ac]').forEach(sw=>sw.onclick=()=>{f.accent=sw.dataset.ac;save();render()});
const pub2=$('[data-pub2]',p);if(pub2)pub2.onclick=()=>{f.published=!f.published;f.collecting=f.published;save();toast(f.published?'Collecting responses':'Collection paused','warn');render()};
const d=$('[data-del]',p);if(d)d.onclick=()=>{const s=selF();f.fields=f.fields.filter(x=>x.id!==s.id);S.sel=null;save();toast('Field removed');renderB()}}

/* ================= SHARE ================= */
function openShare(fid){const f=DB.forms.find(x=>x.id===fid),u=S.user,own=DB.users.find(x=>x.id===f.ownerId)||u,p=PLANS[own.plan||'starter'];
const link=location.origin+'/f/'+f.id;
const m=openModal('<div class="m-h"><div><div class="eyebrow">Delivery</div><h3 class="disp" style="font-size:19px;margin-top:2px">Share “'+esc(f.name)+'”</h3></div><button class="ibtn" data-close>'+I('x')+'</button></div>'
+'<div class="m-b"><div class="pf" style="margin-bottom:18px"><span class="lbl">Form link</span><div class="row" style="gap:8px"><input class="inp mono" id="shLink" value="'+link+'" readonly style="flex:1;font-size:12.5px"><button class="btn" id="shCopy" style="white-space:nowrap">'+I('copy')+' Copy</button></div></div>'
+'<div class="row" style="gap:18px;align-items:flex-start">'
+'<div style="text-align:center;flex-shrink:0">'+(p.qr?'<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data='+encodeURIComponent(link+'?src=qr')+'" onerror="pseudoQR(this,\''+f.id+'\')" alt="QR code" id="shQR" style="width:148px;height:148px;border:1.5px solid var(--ink);border-radius:10px"><div class="mono" style="font-size:10px;color:var(--mut);margin-top:7px;letter-spacing:.12em">SCAN TO OPEN</div>'
:'<div class="qrlock">'+I('lock')+'<span>QR delivery is a <b>Pro</b> feature</span></div><div class="mono" style="font-size:10px;color:var(--mut);margin-top:7px;letter-spacing:.12em">UPGRADE TO UNLOCK</div>')+'</div>'
+'<div style="flex:1;display:flex;flex-direction:column;gap:9px">'
+'<button class="btn" data-sh="link">'+I('eye')+' Open live form</button>'
+'<button class="btn btn-ghost" data-sh="qr">'+I('qr')+' Simulate a QR scan</button>'
+'<div style="margin-top:6px"><span class="lbl">Collecting responses</span><div class="row" style="gap:10px"><div class="sw '+(f.collecting?'on':'')+'" id="shSw"></div><span class="hint">Off = link shows a paused state.</span></div></div></div></div></div>'
+'<div class="m-f"><button class="btn btn-ghost" data-close>Close</button>'+(p.qr?'':'<button class="btn" id="shUpg">Request upgrade</button>')+'<button class="btn btn-dark" data-sh="link" style="margin-left:auto">Go live</button></div>');
$('#shLink').addEventListener('focus',e=>e.target.select());
$('#shCopy').onclick=async()=>{try{await navigator.clipboard.writeText(link)}catch(e){}
const b=$('#shCopy');b.innerHTML=I('check')+' Copied';setTimeout(()=>{if(b.isConnected)b.innerHTML=I('copy')+' Copy'},1800)};
$('#shSw').onclick=()=>{f.collecting=!f.collecting;if(f.collecting)f.published=true;save();
$('#shSw').classList.toggle('on',f.collecting);toast(f.collecting?'Collecting responses':'Collection paused','warn')};
m.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{S.fillForm=f.id;S.fillSrc=b.dataset.sh;
S.fillBack=S.user.role==='super'?'audit':'forms';S.fillPreview=!f.published;closeModalAll();go('fill')});
($('#shUpg'))&&($('#shUpg').onclick=()=>{closeModalAll();openUpgradeGate()})}

/* ================= ADMIN: RESPONSES ================= */
function snippet(r,f){const vals=f?f.fields.filter(x=>!['section','divider'].includes(x.type)).map(x=>{const v=r.data[x.id];
if(v===''||v==null)return'';if(Array.isArray(v))return v.join(', ');if(typeof v==='object')return x.type==='file'?v.name:'…';return String(v)}).filter(Boolean):[];
return esc(vals.slice(0,2).join(' · '))||'<span style="color:var(--line)">no answers</span>'}
function admResponses(){const u=S.user,forms=DB.forms.filter(f=>f.ownerId===u.id);
const rsAll=DB.responses.filter(r=>forms.some(f=>f.id===r.formId)).sort((a,b)=>b.ts-a.ts);
const rs=S.respForm==='all'?rsAll:rsAll.filter(r=>r.formId===S.respForm);
return '<div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px">'
+'<div><div class="eyebrow">Inbox · '+rs.length+' response'+(rs.length===1?'':'s')+'</div><h1 class="disph">Responses</h1></div>'
+'<div class="row" style="gap:8px;flex-wrap:wrap">'+(forms.length?'<select class="inp inp-sm" id="respSel"><option value="all">All forms</option>'+forms.map(f=>'<option value="'+f.id+'" '+(S.respForm===f.id?'selected':'')+'>'+esc(f.name)+'</option>').join('')+'</select>':'')
+'<button class="btn btn-ghost" id="exCSV">'+I('dl')+' CSV</button><button class="btn btn-ghost" id="exJSON">'+I('dl')+' JSON</button>'
+(rs.length?'<button class="ibtn danger" id="clearR" title="Clear shown responses">'+I('trash',15)+'</button>':'')+'</div></div>'
+(rs.length?'<div class="card" style="margin-top:16px;overflow:hidden"><div style="overflow-x:auto"><table class="tbl" style="min-width:700px"><thead><tr><th>Submitted</th>'+(forms.length>1?'<th>Form</th>':'')+'<th>Source</th><th>Answers</th><th style="text-align:right">Detail</th></tr></thead><tbody>'
+rs.map(r=>{const f=DB.forms.find(x=>x.id===r.formId);
return '<tr data-rid="'+r.id+'" style="cursor:pointer"><td class="mono" style="font-size:12px">'+fmtD(r.ts)+'</td>'+(forms.length>1?'<td style="font-weight:600;font-size:13px">'+esc(f?f.name:'')+'</td>':'')
+'<td>'+(r.source==='qr'?'<span class="chip mono" style="color:var(--acc);border-color:var(--acc)">QR</span>':'<span class="chip mono">LINK</span>')+'</td>'
+'<td style="font-size:13px;color:var(--mut);max-width:320px">'+snippet(r,f)+'</td>'
+'<td style="text-align:right"><span class="btn btn-ghost sm" data-rv="'+r.id+'">View '+I('chev',13)+'</span></td></tr>'}).join('')+'</tbody></table></div></div>'
:'<div class="empty" style="margin-top:18px"><div style="font-size:44px">'+I('inbox',44)+'</div><div class="em">Inbox zero</div><p>Share a form link or QR — responses land here in real time.</p></div>')}
function bindResponses(){const v=$('#view');
($('#respSel'))&&($('#respSel').addEventListener('change',e=>{S.respForm=e.target.value;render()}));
($('#exCSV'))&&($('#exCSV').onclick=()=>exportData('csv'));
($('#exJSON'))&&($('#exJSON').onclick=()=>exportData('json'));
($('#clearR'))&&($('#clearR').onclick=()=>{confirmBox('Clear responses','All responses currently shown will be permanently deleted.','Clear',()=>{
const u=S.user;const forms=DB.forms.filter(f=>f.ownerId===u.id);
DB.responses=DB.responses.filter(r=>!forms.some(f=>f.id===r.formId)||S.respForm!=='all'&&r.formId!==S.respForm);
logAct('cleared a batch of responses');save();toast('Responses cleared');render()})});
$$('tr[data-rid]',v).forEach(tr=>tr.onclick=()=>openDrawer(tr.dataset.rid))}
function exportData(kind){const u=S.user,forms=DB.forms.filter(f=>f.ownerId===u.id);
const rs=DB.responses.filter(r=>forms.some(f=>f.id===r.formId)&&(S.respForm==='all'||r.formId===S.respForm)).sort((a,b)=>b.ts-a.ts);
if(!rs.length){toast('Nothing to export yet','warn');return}
if(kind==='json'){dl('formwright-responses.json',JSON.stringify(rs.map(r=>({form:(DB.forms.find(f=>f.id===r.formId)||{}).name,submittedAt:new Date(r.ts).toISOString(),source:r.source,answers:r.data})),null,2),'application/json');toast('JSON downloaded')}
else{const rows=[['Form','Submitted at','Source','Field','Answer']];
rs.forEach(r=>{const f=DB.forms.find(x=>x.id===r.formId);
f.fields.filter(x=>!['section','divider'].includes(x.type)).forEach(x=>rows.push([f.name,new Date(r.ts).toISOString(),r.source,x.label,flatVal(x,r.data[x.id])]))});
dl('formwright-responses.csv',rows.map(row=>row.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(',')).join('\n'),'text/csv');toast('CSV downloaded')}}
function flatVal(f,v){if(v===''||v==null)return'';if(Array.isArray(v))return v.join('; ');
if(typeof v==='object')return f.type==='file'?v.name:[v.street,v.city,v.zip,v.country].filter(Boolean).join(', ');return v}
function valHTML(fd,v){if(v===''||v==null||(Array.isArray(v)&&!v.length))return '<span style="color:var(--line)">—</span>';
if(Array.isArray(v))return v.map(esc).join(', ');
if(fd.type==='toggle')return v==='true'?'Yes':'No';
if(fd.type==='signature')return '<img src="'+v+'" style="border:1px solid var(--line);border-radius:6px;padding:6px;max-height:90px;background:#fff" alt="signature">';
if(fd.type==='file'&&typeof v==='object')return '<span class="chip">'+I('upl',12)+' '+esc(v.name)+' · '+kb(v.size)+'</span>';
if(fd.type==='address')return [v.street,v.city,v.zip,v.country].filter(Boolean).map(esc).join(', ');
if(fd.type==='slider')return '<b>'+v+'</b> / 10';
if(fd.type==='rating')return '★'.repeat(Number(v)||0);
if(fd.type==='color')return '<span class="row" style="gap:8px;align-items:center"><i style="width:16px;height:16px;border-radius:4px;background:'+v+';border:1px solid var(--ink)"></i><span class="mono" style="font-size:12px">'+esc(v)+'</span></span>';
return esc(v)}
function drawerHTML(r,f){const rows=f.fields.filter(x=>!['section','divider'].includes(x.type)).map(fd=>'<div class="dv"><span class="dl">'+esc(fd.label)+'</span><span class="dd">'+valHTML(fd,r.data[fd.id])+'</span></div>').join('');
return '<div class="dr-h"><div><div class="eyebrow">Response</div><h3 class="disp" style="font-size:17px;margin-top:2px">'+esc(f.name)+'</h3></div><button class="ibtn" data-drx>'+I('x')+'</button></div>'
+'<div class="dr-b"><div class="row" style="justify-content:space-between"><span class="chip">'+fmtD(r.ts)+'</span><span class="chip">'+(r.source==='qr'?'via QR code':'via link')+'</span></div>'
+(rows||'<p class="hint">No captured fields.</p>')
+'<div><span class="lbl">Raw JSON</span><pre class="jsonb">'+esc(JSON.stringify({timestamp:new Date(r.ts).toISOString(),source:r.source,...r.data},null,2))+'</pre></div></div>'
+'<div class="m-f" style="border-top:1.5px solid var(--line)"><button class="btn btn-ghost" data-djson>'+I('copy')+' JSON</button><button class="btn btn-danger" data-ddel>'+I('trash')+' Delete</button></div>'}
function openDrawer(rid){const r=DB.responses.find(x=>x.id===rid);if(!r)return;
const f=DB.forms.find(x=>x.id===r.formId),d=$('#drawer');
d.innerHTML=drawerHTML(r,f);d.hidden=false;requestAnimationFrame(()=>d.classList.add('on'));
$('[data-drx]',d).onclick=closeDrawer;
$('[data-djson]',d).onclick=()=>{try{navigator.clipboard.writeText(JSON.stringify(r.data,null,2))}catch(e){}toast('JSON copied')};
$('[data-ddel]',d).onclick=()=>confirmBox('Delete response','This response will be permanently removed.','Delete',()=>{
DB.responses=DB.responses.filter(x=>x.id!==rid);save();toast('Response deleted');closeDrawer();render()})}
function closeDrawer(){const d=$('#drawer');d.classList.remove('on');setTimeout(()=>{d.hidden=true},300)}

/* ================= ADMIN: PLAN ================= */
function admPlan(){const u=S.user,p=PLANS[u.plan];
const nf=DB.forms.filter(f=>f.ownerId===u.id).length,nt=respTotal(u.id),nm=monthCount(u.id);
const pct=(a,b)=>Math.min(100,Math.round(a/b*100));
return '<div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px">'
+'<div><div class="eyebrow">Subscription</div><h1 class="disph">Your plan</h1></div>'
+'<button class="btn btn-dark" id="planReq">'+I('bolt')+' Request plan change</button></div>'
+'<div class="card" style="padding:22px;margin-top:18px;display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:24px">'
+'<div><span class="bdg" style="color:var(--acc);border-color:var(--acc);transform:rotate(-2deg)">CURRENT PLAN</span>'
+'<div style="font:800 34px \'Bricolage Grotesque\';margin:10px 0 2px">'+p.name+'</div>'
+'<div class="mono" style="font-size:12px;color:var(--mut)">'+(p.price?'$'+p.price+' / MONTH':'FREE FOREVER')+' · '+p.blurb.toUpperCase()+'</div>'
+'<div style="margin-top:16px;display:flex;flex-direction:column;gap:9px;font-size:13.5px">'
+[['qr','QR code delivery'],['themes','Custom accents'],['api','API & webhooks']].map(([k,l])=>'<div class="row" style="gap:8px">'+(p[k]?I('check',15).replace('<svg','<svg style="color:var(--green)"'):I('x',15).replace('<svg','<svg style="color:var(--line)"'))+'<span style="'+(p[k]?'':'color:var(--mut)')+'">'+l+'</span></div>').join('')+'</div></div>'
+'<div><span class="lbl">Forms</span><div class="vbig">'+nf+' <small>/ '+(p.forms===999999?'∞':p.forms)+'</small></div>'
+'<div class="ubar '+(pct(nf,p.forms)>80?'warn':'')+'" style="margin-top:8px"><i style="width:'+pct(nf,p.forms)+'%"></i></div>'
+'<p class="hint" style="margin-top:10px">'+(p.forms===999999?'Unlimited forms.':'You have '+(p.forms-nf)+' slot'+(p.forms-nf===1?'':'s')+' left.')+'</p></div>'
+'<div><span class="lbl">Responses this month</span><div class="vbig">'+nm+' <small>/ '+p.resp.toLocaleString()+'</small></div>'
+'<div class="ubar '+(pct(nm,p.resp)>80?'warn':'')+'" style="margin-top:8px"><i style="width:'+pct(nm,p.resp)+'%"></i></div>'
+'<p class="hint" style="margin-top:10px">All-time: '+nt+' responses collected.</p></div></div>'
+'<div class="plans">'+['starter','pro','scale'].map(k=>{const q=PLANS[k];
return '<div class="plan '+(k===u.plan?'cur':'')+(k==='pro'?' hot':'')+'"><div class="pn">'+q.name+'</div>'
+'<div class="pp">'+(q.price?'$'+q.price:'Free')+'<small>'+(q.price?' /MO':' FOREVER')+'</small></div>'
+'<ul>'+[['Forms',q.forms===999999?'Unlimited':q.forms+' forms'],['Responses / mo',q.resp.toLocaleString()],['QR delivery',q.qr?'Included':'—'],['Custom accents',q.themes?'Included':'—'],['API & webhooks',q.api?'Included':'—']]
.map(([l,v])=>'<li class="'+(v&&v!=='—'?'':'no')+'">'+(v&&v!=='—'?I('check',14).replace('<svg','<svg style="color:var(--acc)"'):I('x',14).replace('<svg','<svg style="color:var(--line)"'))+'<span>'+l+(typeof v==='string'&&v!=='Included'&&v!=='—'?' — '+v:'')+'</span></li>').join('')+'</ul>'
+(k===u.plan?'<span class="bdg" style="color:var(--ink);border-color:var(--ink);align-self:flex-start">You are here</span>':'<button class="btn btn-ghost sm" data-pick="'+k+'" style="align-self:flex-start">Switch to '+q.name+'</button>')+'</div>'}).join('')+'</div>'}
function bindPlan(){$('#planReq').onclick=()=>openPlanRequest('pro');
$$('#view [data-pick]').forEach(b=>b.onclick=()=>openPlanRequest(b.dataset.pick))}
function openPlanRequest(pref){const m=openModal('<div class="m-h"><h3 class="disp" style="font-size:19px">Request plan change</h3><button class="ibtn" data-close>'+I('x')+'</button></div>'
+'<div class="m-b"><p class="hint" style="margin-bottom:12px">Requests land in the superuser’s control room for approval.</p>'
+'<div class="pf"><span class="lbl">Desired plan</span><select class="inp" id="prSel">'+['starter','pro','scale'].map(k=>'<option value="'+k+'" '+(k===pref?'selected':'')+'>'+PLANS[k].name+' — '+(PLANS[k].price?'$'+PLANS[k].price+'/mo':'Free')+'</option>').join('')+'</select></div>'
+'<div class="pf"><span class="lbl">Note (optional)</span><textarea class="inp" rows="2" id="prNote" placeholder="Context for the superuser…"></textarea></div></div>'
+'<div class="m-f"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-dark" id="prSend">Send request</button></div>');
$('#prSend',m).onclick=()=>{const k=$('#prSel').value,nt=$('#prNote').value.trim();
logAct('requested a move to '+PLANS[k].name+(nt?' — “'+nt+'”':''),S.user.id);save();closeModalAll();toast('Request sent to superuser')}}

/* ================= SUPER: HOME ================= */
function adminRow(a){return '<div class="fd" style="cursor:pointer" data-ad="1">'
+'<span class="ava" style="width:30px;height:30px;font-size:11px;background:hsl('+a.hue+' 60% 38%)">'+ini(a.name)+'</span>'
+'<div style="flex:1"><div style="font-weight:600;font-size:13.5px">'+esc(a.name)+(a.status==='suspended'?' <span class="bdg bdg-warn" style="font-size:9px">Suspended</span>':'')+'</div>'
+'<div class="mono" style="font-size:10.5px;color:var(--mut)">'+esc(a.email)+'</div></div>'
+planBdg(a.plan)+'<span class="mono" style="font-size:11px;color:var(--mut)">'+respTotal(a.id)+' resp</span></div>'}
const feedRow=l=>'<div class="fd"><span class="dot"></span><div style="flex:1"><div style="font-size:14px">'+esc(l.text)+'</div></div><span class="dt">'+ago(l.ts)+'</span></div>';
function supHome(){const admins=DB.users.filter(u=>u.role==='admin');
const act=admins.filter(a=>a.status==='active');
const mrr=act.reduce((s,a)=>s+PLANS[a.plan].price,0);
const rM=DB.responses.filter(r=>monthKey(r.ts)===monthKey(Date.now())).length;
const cnt={starter:0,pro:0,scale:0};act.forEach(a=>cnt[a.plan]++);
const tot=Math.max(1,act.length),colors={starter:'#B9B6A9',pro:'#FF4E1F',scale:'#191A1E'};
return '<div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px">'
+'<div><div class="eyebrow">Control room · '+admins.length+' accounts</div><h1 class="disph">Workspace pulse</h1></div>'
+'<button class="btn btn-dark" id="supAdd">'+I('plus')+' Add admin</button></div>'
+'<div class="strip"><div class="st lead"><div class="l">Monthly recurring revenue</div><div class="v">$'+mrr+'</div><div class="d">'+act.length+' ACTIVE SEATS (INCL. FREE)</div></div>'
+'<div class="st"><div class="l">Admin accounts</div><div class="v">'+admins.length+'</div><div class="d">'+(admins.length-act.length)+' SUSPENDED</div></div>'
+'<div class="st"><div class="l">Forms live</div><div class="v">'+DB.forms.filter(f=>f.published).length+'<small style="font-size:15px;color:var(--mut)"> / '+DB.forms.length+'</small></div><div class="d">ACROSS WORKSPACE</div></div>'
+'<div class="st"><div class="l">Responses this month</div><div class="v">'+rM+'</div>'+sparkFor(null,true)+'</div></div>'
+'<div class="grid2"><div class="card" style="padding:20px">'
+'<div class="row" style="justify-content:space-between"><span class="lbl" style="margin:0">Active seat mix</span><span class="mono" style="font-size:10px;color:var(--mut)">BY PLAN</span></div>'
+'<div class="mix" style="margin-top:12px"><i style="width:'+(cnt.starter/tot*100)+'%;background:'+colors.starter+'"></i><i style="width:'+(cnt.pro/tot*100)+'%;background:'+colors.pro+'"></i><i style="width:'+(cnt.scale/tot*100)+'%;background:'+colors.scale+'"></i></div>'
+'<div class="row" style="gap:14px;margin-top:12px;flex-wrap:wrap;font-size:12.5px">'+Object.entries(cnt).map(([k,c])=>'<span class="row" style="gap:6px;align-items:center"><i style="width:10px;height:10px;border-radius:3px;background:'+colors[k]+';border:1px solid var(--ink)"></i>'+PLANS[k].name+' · <b>'+c+'</b></span>').join('')+'</div>'
+'<div class="row" style="margin-top:22px;border-top:1.5px solid var(--line);padding-top:16px;justify-content:space-between"><span class="lbl" style="margin:0">Seats at a glance</span><button class="btn btn-ghost sm" id="supAll">All admins '+I('chev',14)+'</button></div>'
+'<div class="feed" style="margin-top:6px">'+admins.map(adminRow).join('')+'</div></div>'
+'<div class="card" style="padding:20px"><div class="row" style="justify-content:space-between"><span class="lbl" style="margin:0">Recent activity</span><button class="btn btn-ghost sm" id="supLog">Full log '+I('chev',14)+'</button></div>'
+'<div class="feed" style="margin-top:10px">'+DB.log.slice(0,7).map(feedRow).join('')+'</div></div></div>'}
function bindSupHome(){$('#supAdd').onclick=openAddAdmin;$('#supAll').onclick=()=>go('admins');$('#supLog').onclick=()=>go('log');
$$('#view [data-ad]').forEach(r=>r.onclick=()=>go('admins'))}

/* ================= SUPER: ADMINS ================= */
function supAdmins(){const admins=DB.users.filter(u=>u.role==='admin');
return '<div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px">'
+'<div><div class="eyebrow">Directory · '+admins.length+' accounts</div><h1 class="disph">Admin accounts</h1></div>'
+'<button class="btn btn-dark" id="adAdd">'+I('plus')+' Add admin</button></div>'
+'<div class="card" style="margin-top:16px;overflow:hidden"><div style="overflow-x:auto"><table class="tbl" style="min-width:780px"><thead><tr><th>Admin</th><th>Plan</th><th>Status</th><th>MRR</th><th>Responses</th><th style="text-align:right">Actions</th></tr></thead><tbody>'
+admins.map(a=>{const p=PLANS[a.plan];
return '<tr><td><div class="row" style="gap:10px"><span class="ava" style="width:34px;height:34px;font-size:12px;background:hsl('+a.hue+' 60% 38%)">'+ini(a.name)+'</span><div><div style="font-weight:600">'+esc(a.name)+'</div><div class="mono" style="font-size:10.5px;color:var(--mut)">'+esc(a.email)+'</div></div></div></td>'
+'<td><select class="inp inp-sm" data-plan="'+a.id+'">'+Object.entries(PLANS).map(([k,q])=>'<option value="'+k+'" '+(a.plan===k?'selected':'')+'>'+q.name+'</option>').join('')+'</select></td>'
+'<td>'+(a.status==='active'?'<span class="bdg bdg-live">Active</span>':'<span class="bdg bdg-warn">Suspended</span>')+'</td>'
+'<td class="mono" style="font-size:12.5px">'+(p.price?'$'+p.price:'—')+'</td>'
+'<td class="mono" style="font-size:12.5px">'+respTotal(a.id)+'</td>'
+'<td style="text-align:right"><div class="row" style="justify-content:flex-end;gap:6px">'
+'<button class="ibtn" data-st="'+a.id+'" title="'+(a.status==='active'?'Suspend':'Reactivate')+'">'+(a.status==='active'?I('pause',15):I('play',15))+'</button>'
+'<button class="ibtn" data-rp="'+a.id+'" title="Reset password">'+I('key',15)+'</button>'
+'<button class="ibtn danger" data-rm="'+a.id+'" title="Delete account">'+I('trash',15)+'</button></div></td></tr>'}).join('')+'</tbody></table></div></div>'
+'<p class="hint" style="margin-top:12px">Plan changes apply instantly — suspended admins lose access and their forms stop collecting.</p>'}
function bindAdmins(){$('#adAdd').onclick=openAddAdmin;
$$('#view [data-plan]').forEach(s=>s.onchange=()=>{const a=DB.users.find(u=>u.id===s.dataset.plan);const old=a.plan;a.plan=s.value;
logAct('moved '+a.name+' from '+PLANS[old].name+' to '+PLANS[s.value].name);save();toast(a.name+' → '+PLANS[s.value].name+' plan');render()});
$$('#view [data-st]').forEach(b=>b.onclick=()=>{const a=DB.users.find(u=>u.id===b.dataset.st);
a.status=a.status==='active'?'suspended':'active';
logAct(a.status==='active'?'reactivated '+a.name:'suspended '+a.name);save();
toast(a.name+' '+(a.status==='active'?'reactivated':'suspended'),a.status==='active'?'ok':'warn');render()});
$$('#view [data-rp]').forEach(b=>b.onclick=()=>{const a=DB.users.find(u=>u.id===b.dataset.rp);a.pass='demo123';save();toast('Password for '+a.name+' reset to demo123')});
$$('#view [data-rm]').forEach(b=>b.onclick=()=>{const a=DB.users.find(u=>u.id===b.dataset.rm);
confirmBox('Delete account',esc(a.name)+' ('+esc(a.email)+') and all of their forms + '+respTotal(a.id)+' responses will be permanently deleted.','Delete account',()=>{
DB.users=DB.users.filter(u=>u.id!==a.id);const fi=DB.forms.filter(f=>f.ownerId===a.id).map(f=>f.id);
DB.forms=DB.forms.filter(f=>f.ownerId!==a.id);DB.responses=DB.responses.filter(r=>!fi.includes(r.formId));
logAct('deleted account '+a.name);save();toast('Account deleted');render()})})}
function openAddAdmin(){const m=openModal('<div class="m-h"><h3 class="disp" style="font-size:19px">Add admin account</h3><button class="ibtn" data-close>'+I('x')+'</button></div>'
+'<div class="m-b"><div class="pf"><span class="lbl">Full name</span><input class="inp" id="naN" placeholder="e.g. Ravi Shah"></div>'
+'<div class="pf"><span class="lbl">Email</span><input class="inp" id="naE" placeholder="ravi@company.com"></div>'
+'<div class="pf"><span class="lbl">Starting plan</span><select class="inp" id="naP">'+Object.entries(PLANS).map(([k,q])=>'<option value="'+k+'">'+q.name+' — '+(q.price?'$'+q.price+'/mo':'Free')+'</option>').join('')+'</select></div>'
+'<p class="hint" style="margin-top:10px">Temporary password <b>demo123</b> — they’ll be prompted to change it.</p></div>'
+'<div class="m-f"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-dark" id="naOk">'+I('plus')+' Create account</button></div>');
$('#naOk',m).onclick=()=>{const n=$('#naN').value.trim(),e=$('#naE').value.trim(),p=$('#naP').value;
if(!n||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){toast('Name and a valid email are required','err');return}
if(DB.users.some(u=>u.email.toLowerCase()===e.toLowerCase())){toast('That email already exists','err');return}
DB.users.push({id:id(),role:'admin',name:n,email:e,pass:'demo123',plan:p,status:'active',hue:Math.floor(Math.random()*360),createdAt:Date.now()});
logAct('created admin '+n+' on '+PLANS[p].name);save();closeModalAll();toast('Admin account created');render()}}

/* ================= SUPER: AUDIT + LOG ================= */
function supAudit(){return '<div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px">'
+'<div><div class="eyebrow">Oversight · '+DB.forms.length+' forms in workspace</div><h1 class="disph">Form audit</h1></div>'
+'<span class="hint">Kill any form’s collection with one toggle.</span></div>'
+'<div class="card" style="margin-top:16px;overflow:hidden"><div style="overflow-x:auto"><table class="tbl" style="min-width:840px"><thead><tr><th>Form</th><th>Owner</th><th>Plan</th><th>Responses</th><th>Live</th><th style="text-align:right">Actions</th></tr></thead><tbody>'
+DB.forms.map(f=>{const o=DB.users.find(u=>u.id===f.ownerId)||{name:'—',email:'',plan:null};
return '<tr><td><div class="row" style="gap:10px"><i style="width:11px;height:11px;border-radius:3px;background:'+f.accent+';border:1px solid var(--ink)"></i><div><div style="font-weight:600">'+esc(f.name)+'</div><div class="mono" style="font-size:10px;color:var(--mut)">'+f.fields.length+' fields · '+ago(f.createdAt)+'</div></div></div></td>'
+'<td><div style="font-weight:600;font-size:13px">'+esc(o.name)+'</div><div class="mono" style="font-size:10.5px;color:var(--mut)">'+esc(o.email||'')+'</div></td>'
+'<td>'+(o.plan?planBdg(o.plan):'—')+'</td>'
+'<td class="mono" style="font-size:12.5px">'+DB.responses.filter(r=>r.formId===f.id).length+'</td>'
+'<td><div class="sw '+(f.published?'on':'')+'" style="transform:scale(.88)" data-sw="'+f.id+'"></div></td>'
+'<td style="text-align:right"><div class="row" style="justify-content:flex-end;gap:6px">'
+'<button class="ibtn" data-insp="'+f.id+'" title="Inspect in builder">'+I('eye',15)+'</button>'
+'<button class="ibtn" data-sh2="'+f.id+'" title="Share">'+I('qr',15)+'</button>'
+'<button class="ibtn danger" data-rmf="'+f.id+'" title="Delete form">'+I('trash',15)+'</button></div></td></tr>'}).join('')+'</tbody></table></div></div>'}
function bindAudit(){
$$('#view [data-sw]').forEach(sw=>sw.onclick=()=>{const f=DB.forms.find(x=>x.id===sw.dataset.sw);
f.published=!f.published;f.collecting=f.published;logAct((f.published?'force-published “':'force-killed “')+f.name+'”');save();
toast('“'+f.name+'” '+(f.published?'force-published':'force-killed'),f.published?'ok':'warn');render()});
$$('#view [data-insp]').forEach(b=>b.onclick=()=>{S.bForm=b.dataset.insp;go('builder')});
$$('#view [data-sh2]').forEach(b=>b.onclick=()=>openShare(b.dataset.sh2));
$$('#view [data-rmf]').forEach(b=>b.onclick=()=>{const f=DB.forms.find(x=>x.id===b.dataset.rmf);
confirmBox('Delete form','“'+esc(f.name)+'” and its responses will be permanently deleted from the workspace.','Delete form',()=>{
DB.forms=DB.forms.filter(x=>x.id!==f.id);DB.responses=DB.responses.filter(r=>r.formId!==f.id);
logAct('deleted form “'+f.name+'”');save();toast('Form deleted');render()})})}
function supLog(){return '<div><div class="eyebrow">System · audit trail</div><h1 class="disph">Activity feed</h1></div>'
+'<div class="card" style="margin-top:16px;padding:20px"><div class="feed">'+DB.log.map(feedRow).join('')+'</div></div>'}

/* ================= FILL (RESPONDENT) ================= */
function phFor(t){return {email:'name@example.com',phone:'+1 555 010 2304',url:'https://',search:'Search…',number:'0'}[t]||''}
function fillField(fd){const req=fd.required&&!['section','divider'].includes(fd.type);
const label=t=>'<label class="lbl">'+esc(t)+(req?' <span class="req">*</span>':'')+'</label>';
const hint=fd.hint?'<div class="hint">'+esc(fd.hint)+'</div>':'';
if(fd.type==='section')return '<div class="ff" data-fid="'+fd.id+'"><div class="ff-sec">'+esc(fd.label)+'</div></div>';
if(fd.type==='divider')return '<hr class="ff-div">';
let ctrl='';
switch(fd.type){
case 'longtext':ctrl='<textarea class="inp" name="'+fd.id+'" rows="3" placeholder="'+esc(fd.ph||'Type here…')+'"></textarea>';break;
case 'select':ctrl='<select class="inp" name="'+fd.id+'"><option value="">Choose…</option>'+fd.options.map(o=>'<option>'+esc(o)+'</option>').join('')+'</select>';break;
case 'multiselect':case 'checkbox':ctrl=fd.options.map(o=>'<label class="opt"><input type="checkbox" name="'+fd.id+'" value="'+esc(o)+'">'+esc(o)+'</label>').join('');break;
case 'radio':ctrl=fd.options.map(o=>'<label class="opt"><input type="radio" name="'+fd.id+'" value="'+esc(o)+'">'+esc(o)+'</label>').join('');break;
case 'toggle':ctrl='<div class="row" style="gap:12px;align-items:center"><div class="sw" data-tgl></div><span class="mono" style="font-size:11px;color:var(--mut)">Off</span></div><input type="hidden" name="'+fd.id+'" value="false">';break;
case 'rating':ctrl='<div class="stars">'+Array.from({length:fd.max||5},(_,i)=>'<button type="button" class="starbtn" data-i="'+(i+1)+'">'+STAR+'</button>').join('')+'</div><input type="hidden" name="'+fd.id+'" value="">';break;
case 'slider':ctrl='<div class="row" style="justify-content:space-between;font:500 11px \'JetBrains Mono\';color:var(--mut)"><span>0</span><span>10</span></div><input type="range" class="rng" min="0" max="10" value="5" name="'+fd.id+'"><span class="mono" style="font-size:12px;color:var(--mut)">value → <b style="color:var(--acc)">5</b></span>';break;
case 'signature':ctrl='<div class="sig-wrap"><canvas height="150" style="width:100%"></canvas></div><div class="row" style="margin-top:8px;justify-content:space-between"><span class="hint">Sign with mouse or finger.</span><button type="button" class="btn btn-ghost sm" data-sigclear="'+fd.id+'">Clear</button></div><input type="hidden" name="'+fd.id+'" value="">';break;
case 'file':ctrl='<label class="filelab" id="fl-'+fd.id+'">'+I('upl')+' Choose a file…</label><input type="file" name="'+fd.id+'" hidden>';break;
case 'address':ctrl='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><input class="inp" data-a="street" placeholder="Street address" style="grid-column:1/3"><input class="inp" data-a="city" placeholder="City"><input class="inp" data-a="zip" placeholder="ZIP"><input class="inp" data-a="country" placeholder="Country" style="grid-column:1/3"></div>';break;
case 'color':ctrl='<div class="row" style="gap:12px;align-items:center"><input type="color" class="inpcolor" name="'+fd.id+'" value="#FF4E1F"><span class="mono" style="font-size:12px">#FF4E1F</span></div>';break;
default:{let c='<input class="inp" name="'+fd.id+'" type="'+(fd.type==='number'||fd.type==='currency'?'number':fd.type)+'" '+(fd.min!=null?'min="'+fd.min+'"':'')+' placeholder="'+esc(fd.ph||phFor(fd.type))+'" '+(fd.type==='number'||fd.type==='currency'?'step="any"':'')+'>';
if(fd.type==='currency')c='<div class="curbox"><span class="curp">'+esc(fd.prefix||'$')+'</span>'+c+'</div>';ctrl=c;break}}
return '<div class="ff" data-fid="'+fd.id+'">'+label(fd.label)+hint+ctrl+'<div class="ferr"></div></div>'}
function fillHTML(){const f=DB.forms.find(x=>x.id===S.fillForm);
if(!f){S.view='login';return loginHTML()}
const owner=DB.users.find(u=>u.id===f.ownerId)||{};
const notLive=!f.published&&!S.fillPreview;
const p=PLANS[owner.plan||'starter'];
const overCap=f.published&&curMonthCount(f.ownerId)>=p.resp;
const paused=f.published&&!f.collecting;
return '<div class="fill"><div class="fill-top">'
+'<button class="btn btn-ghost sm" id="fback">'+I('back',15)+' '+(S.user?esc(S.user.name.split(' ')[0])+'’s dashboard':'Formwright')+'</button>'
+'<span class="chip mono">'+I('lock',12)+' SECURE FORM</span></div>'
+'<div class="pbar"><i id="pb"></i></div>'
+(notLive?'<div class="fcard" style="text-align:center;padding:56px 30px"><div class="stamp">NOT LIVE YET</div><p class="hint" style="margin-top:18px">This form hasn’t been published by its owner.</p></div>'
:'<div class="fcard" id="fcard">'
+'<div class="fhead"><div><div class="eyebrow">'+esc(owner.name||'External form')+' · FORMWRIGHT.IO</div><h2 class="ftitle">'+esc(f.name)+'</h2></div>'
+(f.published?'<span class="bdg bdg-live">Collecting</span>':'<span class="bdg bdg-draft">Preview</span>')+'</div>'
+(f.desc?'<p class="fdesc">'+esc(f.desc)+'</p>':'<div style="margin-bottom:14px"></div>')
+'<form id="fform" novalidate>'+f.fields.map(fillField).join('')+'</form>'
+((paused||overCap)?'':'<button class="btn btn-dark" id="fsubmit" style="width:100%;justify-content:center;padding:14px;font-size:15px">'+I('check')+' Submit response</button>')
+(overCap?'<p class="hint" style="margin-top:12px;color:var(--danger);font-weight:600">This form has reached its plan response limit.</p>':'')
+(paused?'<div class="row" style="margin-top:12px;gap:10px"><span class="bdg bdg-warn">PAUSED</span><span class="hint">The owner turned off collection — try again later.</span></div>':'')
+'</div><p class="mono" style="margin-top:16px;font-size:10px;color:var(--mut);letter-spacing:.16em">POWERED BY FORMWRIGHT</p>')}
function bindFill(){const f=curFill();if(!f)return;
$('#fback').addEventListener('click',()=>{S.fillPreview=false;S.user?go(S.fillBack||'home'):go('login')});
const onScroll=()=>{const d=document.documentElement;const p=d.scrollTop/((d.scrollHeight-d.clientHeight)||1);const b=$('#pb');if(b)b.style.width=Math.max(4,p*100)+'%'};
addEventListener('scroll',onScroll,{passive:true});onScroll();
$$('.sw[data-tgl]').forEach(sw=>sw.addEventListener('click',()=>{sw.classList.toggle('on');
const w=sw.closest('.ff');const hid=w.querySelector('input[type=hidden]');const on=sw.classList.contains('on');
hid.value=on?'true':'false';const tx=sw.parentElement.querySelector('span');if(tx)tx.textContent=on?'On':'Off'}));
$$('input[type=color]').forEach(ci=>ci.addEventListener('input',()=>{const s=ci.parentElement.querySelector('.mono');if(s)s.textContent=ci.value}));
$$('input[type=file]').forEach(fi=>fi.addEventListener('change',()=>{const l=$('#fl-'+fi.name);
if(l&&fi.files[0])l.innerHTML=I('upl')+' '+esc(fi.files[0].name)+' <span class="mono" style="font-size:11px;color:var(--mut)">('+kb(fi.files[0].size)+')</span>'}));
$$('input[type=range]').forEach(r=>r.addEventListener('input',()=>{const s=r.parentElement.querySelectorAll('b');s[s.length-1].textContent=r.value}));
$$('.stars').forEach(box=>{const hid=box.closest('.ff').querySelector('input[type=hidden]');
box.querySelectorAll('.starbtn').forEach(b=>b.addEventListener('click',()=>{const v=+b.dataset.i;hid.value=v;
box.querySelectorAll('.starbtn').forEach(x=>x.classList.toggle('lit',+x.dataset.i<=v))}))});
$$('.sig-wrap canvas').forEach(cv=>{const hid=cv.closest('.ff').querySelector('input[type=hidden]');
cv.width=cv.offsetWidth;cv.height=150;
const ctx=cv.getContext('2d');ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#191A1E';
let on=false,lx=0,ly=0;
const pos=e=>{const r=cv.getBoundingClientRect();const p=e.touches?e.touches[0]:e;return[p.clientX-r.left,p.clientY-r.top]};
cv.addEventListener('mousedown',e=>{on=true;[lx,ly]=pos(e)});
cv.addEventListener('mousemove',e=>{if(!on)return;const[x,y]=pos(e);ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(x,y);ctx.stroke();lx=x;ly=y});
addEventListener('mouseup',()=>{if(on){on=false;hid.value=cv.toDataURL()}});
cv.addEventListener('touchstart',e=>{on=true;[lx,ly]=pos(e);e.preventDefault()},{passive:false});
cv.addEventListener('touchmove',e=>{if(!on)return;const[x,y]=pos(e);ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(x,y);ctx.stroke();lx=x;ly=y;e.preventDefault()},{passive:false});
cv.addEventListener('touchend',()=>{if(on){on=false;hid.value=cv.toDataURL()}})});
$$('[data-sigclear]').forEach(b=>b.addEventListener('click',()=>{const w=b.closest('.ff');
const cv=w.querySelector('canvas');cv.getContext('2d').clearRect(0,0,cv.width,cv.height);
w.querySelector('input[type=hidden]').value=''}));
const sb=$('#fsubmit');if(sb)sb.addEventListener('click',submitFill)}
function readVal(fd,w){switch(fd.type){
case 'checkbox':case 'multiselect':return $$('input:checked',w).map(i=>i.value);
case 'toggle':return $('input[type=hidden]',w).value;
case 'rating':return $('input[type=hidden]',w).value;
case 'slider':return $('input[type=range]',w).value;
case 'signature':return $('input[type=hidden]',w).value;
case 'file':{const fi=$('input[type=file]',w);return fi.files[0]?{name:fi.files[0].name,size:fi.files[0].size}:''}
case 'address':{const o={};$$('[data-a]',w).forEach(i=>o[i.dataset.a]=i.value.trim());return(o.street||o.city||o.zip||o.country)?o:''}
default:return $('input,select,textarea',w)?$('input,select,textarea',w).value.trim():''}}
function typeCheck(fd,v){
if(fd.type==='email')return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':'Enter a valid email address.';
if(fd.type==='phone')return((v.match(/\d/g)||[]).length>=7)?'':'Enter a valid phone number.';
if(fd.type==='number'||fd.type==='currency'){const n=Number(v);if(isNaN(n))return'Numbers only.';if(fd.min!=null&&n<Number(fd.min))return'Minimum is '+fd.min+'.';return''}
if(fd.type==='url')return/^(https?:\/\/)?\S+\.\S+/.test(v)?'':'Enter a valid URL.';
return''}
async function submitFill(){const f=curFill();let first=null;const data={};
$$('.ff[data-fid]').forEach(w=>{const fd=f.fields.find(x=>x.id===w.dataset.fid);
w.classList.remove('bad');const errEl=$('.ferr',w);errEl.textContent='';
if(!fd||['section','divider'].includes(fd.type))return;
const v=readVal(fd,w);
let empty=fd.type==='file'?false:fd.type==='toggle'?v!=='true':Array.isArray(v)?!v.length:(v===''||v==null);
let err='';
if(fd.required&&empty)err='This field is required.';
else if(!empty)err=typeCheck(fd,v);
if(v!==''&&v!=null)data[fd.id]=v;
if(err){w.classList.add('bad');errEl.textContent=err;first=first||w}});
if(first){first.scrollIntoView({behavior:'smooth',block:'center'});first.classList.add('shake');setTimeout(()=>first.classList.remove('shake'),500);return}
const sb0=$('#fsubmit');if(sb0)sb0.disabled=true;
try{const r=await API.req('POST','/api/public/forms/'+encodeURIComponent(f.id)+'/responses',{data,source:S.fillSrc});
if(!PUB&&r.response){DB.responses.push(r.response);if(SNAP)SNAP.responses[r.response.id]=f.id}
successFill(f)}catch(e){if(sb0)sb0.disabled=false;toast(e.message||'Could not submit your response','err')}}

function successFill(f){const card=$('#fcard');
card.innerHTML='<div style="text-align:center;padding:30px 10px 10px"><div class="stamp stampd">RECEIVED ✓</div>'
+'<h2 class="ftitle" style="margin-top:24px">Response sent.</h2>'
+'<p class="fdesc" style="margin:10px auto 0;max-width:38ch">'+esc(f.submitNote||'Thanks — your response has been recorded and delivered to the owner’s dashboard.')+'</p>'
+'<div class="row" style="justify-content:center;gap:10px;margin-top:26px;flex-wrap:wrap">'
+'<button class="btn" id="sfAgain">'+I('plus')+' Submit another</button>'
+'<button class="btn btn-dark" id="sfBack">'+(S.user?'Back to dashboard':'Done')+'</button></div></div>';
confetti();
$('#sfAgain').onclick=()=>{S.fillForm=f.id;S.fillSrc=S.fillSrc;render()};
$('#sfBack').onclick=()=>{S.fillPreview=false;S.user?go(S.fillBack||'home'):go('login')}}

/* ================= SUSPENDED ================= */
function suspHTML(){return '<div class="fill" style="justify-content:center"><div class="fcard" style="max-width:520px;text-align:center;padding:52px 30px">'
+'<div class="stamp" style="color:var(--danger)">SUSPENDED</div><h2 class="ftitle" style="margin-top:22px">Account paused</h2>'
+'<p class="fdesc" style="margin:10px auto 0">The workspace superuser suspended your account. Your forms are paused and links are not collecting responses. Reach out to support to get reactivated.</p>'
+'<button class="btn btn-dark" id="sOut" style="margin-top:24px">'+I('out')+' Sign out</button></div></div>'}
function bindSusp(){$('#sOut').onclick=doLogout}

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

window.pseudoQR=pseudoQR;
