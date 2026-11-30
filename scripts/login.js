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
