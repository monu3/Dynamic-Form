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
