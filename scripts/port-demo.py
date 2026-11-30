"""Builds src/legacy/{formwright.css,app.js} and prisma/seed.js from the original demo HTML.
The UI code is carried over verbatim; only the data layer / auth / public-form bits are patched."""
import re, sys
src = sys.argv[1]
html = open(src, encoding='utf-8').read()

css = html[html.index('<style>') + 7: html.index('</style>')].strip() + '\n'
js = html[html.index('<script>') + 8: html.rindex('</script>')]

def rep(old, new, count=1):
    global js
    assert js.count(old) == count, f'expected {count} match(es), got {js.count(old)} for: {old[:90]!r}'
    js = js.replace(old, new)

# ---------- 1. replace localStorage persistence with the REST data layer ----------
a = js.index('/* ================= SEED / PERSISTENCE ================= */')
b = js.index('/* ================= STATE / QUERIES ================= */')
seed_fn = js[js.index('function seed(){'): js.index('function load(){')]
js = js[:a] + open('scripts/data-layer.js', encoding='utf-8').read() + '\n' + js[b:]

# ---------- 2. navigation ----------
rep("function go(v){S.view=v;closeDrawer();render();window.scrollTo(0,0)}",
    "function go(v){if(v==='login'){PUB=null;if(location.pathname!=='/')history.replaceState(null,'','/')}S.view=v;closeDrawer();render();window.scrollTo(0,0)}")

# ---------- 3. login / logout ----------
a = js.index('function doLogin(){')
b = js.index('/* ================= SHELL ================= */')
js = js[:a] + open('scripts/login.js', encoding='utf-8').read() + '\n' + js[b:]
rep("$('#logout').addEventListener('click',()=>{S.user=null;S.view='login';S.bForm=null;S.sel=null;render()})",
    "$('#logout').addEventListener('click',doLogout)")
rep("function bindSusp(){$('#sOut').onclick=()=>{S.user=null;S.view='login';render()}}",
    "function bindSusp(){$('#sOut').onclick=doLogout}")
rep("DEMO BUILD — DATA PERSISTS IN YOUR BROWSER VIA A SIMULATED API LAYER.",
    "SECURE SESSION — DATA IS STORED IN POSTGRES VIA THE EXPRESS API.")

# ---------- 4. ids: longer random ids so two users can never collide ----------
rep("nf.id='fw'+id().slice(0,4)", "nf.id='fw'+id().slice(0,6)")
rep("const f={id:'fw'+id().slice(0,4),ownerId", "const f={id:'fw'+id().slice(0,6),ownerId")

# ---------- 5. share modal: real link, ?src=qr on the QR, superuser plan crash fix ----------
rep("function openShare(fid){const f=DB.forms.find(x=>x.id===fid),u=S.user,p=PLANS[u.plan];\nconst link='https://formwright.io/f/'+f.id;",
    "function openShare(fid){const f=DB.forms.find(x=>x.id===fid),u=S.user,own=DB.users.find(x=>x.id===f.ownerId)||u,p=PLANS[own.plan||'starter'];\nconst link=location.origin+'/f/'+f.id;")
rep("data='+encodeURIComponent(link)+'\"", "data='+encodeURIComponent(link+'?src=qr')+'\"")

# ---------- 5b. demo bug: palette markup has class="pal" but handlers query "#pal" (no such id) ----------
rep("$$('#pal .pitem')", "$$('.pal .pitem')")

# ---------- 5c. respondents are not signed in: let the fill view render without a user ----------
rep("if(!S.user||S.view==='login'){app.innerHTML=loginHTML();bindLogin();return}",
    "if((!S.user&&S.view!=='fill')||S.view==='login'){app.innerHTML=loginHTML();bindLogin();return}")

# ---------- 5d. demo bug: the builder always drew the SUPERUSER sidebar, even for admins ----------
rep("if(S.view==='builder'){app.innerHTML=shellHTML(true);", "if(S.view==='builder'){app.innerHTML=shellHTML(sup);")

# ---------- 6. public form: plan-cap uses the server-provided month count ----------
rep("const overCap=f.published&&monthCount(f.ownerId)>=p.resp;",
    "const overCap=f.published&&curMonthCount(f.ownerId)>=p.resp;")

# ---------- 7. submit goes to the API ----------
a = js.index("const owner=DB.users.find(u=>u.id===f.ownerId);const p=PLANS[owner.plan];\nif(monthCount(owner.id)>=p.resp)")
b = js.index("function successFill(f)")
js = js[:a] + open('scripts/submit.js', encoding='utf-8').read() + '\n' + js[b:]
rep("function submitFill(){const f=curFill();", "async function submitFill(){const f=curFill();")

# ---------- 8. init ----------
a = js.index('/* ================= INIT ================= */')
js = js[:a] + open('scripts/init.js', encoding='utf-8').read()

# helpers the original referenced but never defined (successFill calls confetti())
js = js.replace('/* ================= STATE / QUERIES ================= */',
                open('scripts/confetti.js', encoding='utf-8').read() + '\n/* ================= STATE / QUERIES ================= */', 1)

# inline onerror="pseudoQR(...)" needs a global in module scope
js += "\nwindow.pseudoQR=pseudoQR;\n"

header = "/* Formwright UI — carried over from the demo (formwright.html).\n   Only the data layer, auth and public-form submit were rewired to the Express API. */\n"
open('src/legacy/app.js', 'w', encoding='utf-8').write(header + js)
open('src/legacy/formwright.css', 'w', encoding='utf-8').write(css)

# ---------- seed.js: the demo dataset, verbatim ----------
seed_js = open('scripts/seed-template.js', encoding='utf-8').read().replace('/*__DEMO_SEED__*/', seed_fn.strip())
open('prisma/seed.js', 'w', encoding='utf-8').write(seed_js)
print('ported OK:', len(js), 'bytes JS,', len(css), 'bytes CSS')
