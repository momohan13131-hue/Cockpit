"""Assemble Cockpit : `python3 construire.py` lit les morceaux de ce dossier et écrit l'appli prête à publier dans appli/.
L'appli sort vide. Aucune donnée personnelle ne doit entrer dans ce dépôt : il est public."""
import base64,glob,hashlib,json,os,re,shutil,sys
ICI=os.path.dirname(os.path.abspath(__file__))+'/'
L=lambda f:open(ICI+f,encoding='utf-8').read()
O=ICI+'appli/'; os.makedirs(O,exist_ok=True)
VERSION='8.1, du 31 décembre 2026'
fig="@font-face{font-family:Figtree;font-weight:300 900;font-display:swap;src:url(data:font/woff2;base64,"+base64.b64encode(open(ICI+'polices/figtree-latin-wght-normal.woff2','rb').read()).decode()+") format('woff2')}\n"
pol=fig  # Figtree pour l'écran ; Barlow reste pour les quittances et les dossiers en PDF
for fam,d,ws in (('Barlow','barlow',(400,500,600)),('Barlow Semi Condensed','barlow-semi-condensed',(500,600))):
    for w in ws:
        b=base64.b64encode(open(f'{ICI}polices/{d}-latin-{w}-normal.woff2','rb').read()).decode()
        pol+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
CSP='''<!-- L'appli ne peut rien envoyer : connect-src 'none' le lui interdit. Les données restent sur l'appareil. -->
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; font-src data:; manifest-src 'self'; worker-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
'''
TETE='''<meta name="description" content="Un cockpit personnel : ce qu'il y a à faire, l'argent, les projets, les papiers. Tout reste sur l'appareil.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#16336a" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#050a1a" media="(prefers-color-scheme: dark)">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Cockpit">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icone-180.png"><link rel="icon" href="icone-512.png">
'''
# parts/ se lit dans l'ordre des noms ; la fin du dernier morceau referme l'accolade
INSEC=lambda s:re.sub(r"(?<=[^\s(\[{,=?:&|]) (?=[?!:;](?:[\s<'`]|$))",'\u00a0',s,flags=re.M)  # une ligne ne commence jamais par « ? » ou « : »
app='{\n'+INSEC(''.join(L('parts/'+os.path.basename(x)) for x in sorted(glob.glob(ICI+'parts/*.js')))).replace('{{VERSION}}',VERSION)
js='\n'.join(f'<script>\n{x}</script>' for x in (L('facades.js'),L('calculs.js'),L('local.js'),app))+"\n<script>if('serviceWorker' in navigator&&/^http/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})</script>"
agenda=L('agenda.modele.html')
def page(tete,js):return L('index.modele.html').replace('{{CSP}}',CSP).replace('content="width=device-width, initial-scale=1"','content="width=device-width, initial-scale=1, viewport-fit=cover"').replace('{{TETE}}',tete+f'<style>\n{pol}{L("style.css")}</style>').replace('{{SCRIPTS}}',js)
def pose(d,cle,html,nom,court):
    """Une appli prête dans son dossier : la page, sa fiche d'installation, ses icônes, et ce qui la garde sans internet."""
    os.makedirs(d,exist_ok=True);open(d+'index.html','w').write(html);v=hashlib.sha256((html+agenda).encode()).hexdigest()[:10]
    open(d+'agenda.html','w').write(agenda.replace('{{CSP}}',CSP).replace('{{POLICE}}',fig).replace('{{CALCULS}}',L('calculs.js')))
    json.dump({'name':nom,'short_name':court,'lang':'fr','start_url':'./','scope':'./','display':'standalone','background_color':'#0a1230','theme_color':'#0a1230','icons':[{'src':'icone-180.png','sizes':'180x180','type':'image/png'},{'src':'icone-512.png','sizes':'512x512','type':'image/png'}]},open(d+'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
    open(d+'sw.js','w').write(f'''// Garde l'appli sur l'appareil pour qu'elle s'ouvre sans internet. Aucune donnée personnelle ne passe ici.
const V='{cle}-{v}',F=['./','index.html','agenda.html','manifest.webmanifest','icone-180.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{{cache:'reload'}})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('{cle}-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{{ignoreSearch:true}})).then(r=>r||fetch(e.request)))}});
''')
    for i in ('icone-180.png','icone-512.png'): shutil.copy(ICI+'icone/'+i,d+i)
h=page(TETE,js);pose(O,'cockpit',h,'Mon cockpit','Cockpit')
# La démo : la même appli, une famille inventée, tout en mémoire. Elle vit dans son dossier et s'installe à part, sous son nom
hd=page(TETE.replace('content="Cockpit"','content="SophAI"').replace('Un cockpit personnel : ce','SophAI, la démo : ce'),'<script>\n'+L('demo.js')+'</script>\n'+js).replace('<title>Mon cockpit</title>','<title>SophAI</title>').replace('<p class="marque">Mon cockpit</p>','<p class="marque">SophAI</p>').replace('>Mon cockpit</h1>','>SophAI</h1>')
pose(O+'demo/','demo',hd,'SophAI, la démo','SophAI')
# noms.txt : la liste, gardée chez soi et jamais publiée, des mots qui ne doivent pas apparaître dans l'appli
noms=[x for x in (L('noms.txt').split('\n') if os.path.exists(ICI+'noms.txt') else []) if x.strip() and re.search(r'(?<![A-Za-z])'+re.escape(x.strip())+r'(?![A-Za-z])',hd+h+agenda)]
if noms: sys.exit('Traces personnelles dans l’appli, à enlever avant de publier : '+', '.join(noms))
print(len(h)//1024,'Ko dans appli/')
