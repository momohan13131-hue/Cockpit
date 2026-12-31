/* ---------- Accueil ----------
   Trois choses par jour, pas plus. La première en grand : vers la droite, c'est fait ; vers la gauche, c'est pour demain.
   Rien ne disparaît : le reste attend derrière « Tout voir ». Ce qui tombe aujourd'hui, et le critique qui presse, passent toujours. */
const PLUS_BLOC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7.500h13v13H7zM4 16.500v-13h13M10.500 14l2.200 2.200 4-4.400"/></svg>',BULLE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11.500h-8.500L7 20.500v-4H4zM8 9h8M8 12.500h5"/></svg>',DISQUE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500v11M7.500 10.500l4.500 4.500 4.500-4.500M4.500 16v4.500h15V16"/></svg>';
const motsDe=c=>S.mots.filter(x=>x.cle===c),bienDi=i=>['loyer','bail','revision'].includes(i.k)?i.x:i.k==='compteur'?bienDe(i.x.lieu):bienDe(i.x?.bien);
/* Le nom court d'une chose, pour une tuile ; le nom entier est dans la fiche */
const nomC=i=>{const b=bienDi(i)?.nom||'';return i.k==='piece'&&i.x.piece==='com'?`Déclarer ${b} à la mairie`:i.k==='piece'&&i.x.piece==='ret'?`Attestation de retenue, ${b}`:i.k==='du'&&/^tib:/.test(i.x.loi||'')?`Taxe municipale, ${b}`:i.k==='loyers'?`Loyers ${de(nomMois(i.p))}`:nomV(i)};
const icoDi=i=>i.k==='litige'?'balance':i.k==='fete'?(i.c?'gateau':'cadeau'):i.k==='auto'?'voiture':i.k==='compteur'?UNITES[i.x.genre]?.[2]||'jauge':i.k==='revision'?'cle':i.k==='piece'?(i.x.piece==='com'?'mairie':'papiers'):i.k==='loyer'||i.k==='loyers'?'monnaie':i.k==='papier'||i.k==='bail'?'papiers':i.k==='tache'?icoTache(i.x):i.x.loi?(/^enr:/.test(i.x.loi)?'papiers':'mairie'):i.x.pot||i.x.cat==='Impôts'?'mairie':{Assurance:'papiers',Voiture:'voiture',Travaux:'outils',Banque:'monnaie'}[i.x.cat]||'facture';
const domDi=i=>i.k==='fete'?'famille':i.k==='auto'?(i.x.pays==='TN'?'tunisie':'perso'):i.k==='compteur'?(bienDi(i)?'tunisie':'maison'):i.k==='tache'&&projetDe(i.x.projet)?domDe(projetDe(i.x.projet)):bienDi(i)||i.k==='loyers'?'tunisie':i.x?.pays==='FR'?'perso':i.k==='du'?'tunisie':i.k==='papier'?(i.x.bien&&i.x.bien!=='FR'?'tunisie':'perso'):'perso';
const jourC=j=>maj1(quand(j).replace(/^le /,'')); // « Jeudi », « 25 février »
const dansN=n=>n===0?'aujourd’hui':n===1?'demain':n===-1?'hier':n>0?'dans '+Vie.duree(n):'il y a '+Vie.duree(-n);
const combien=i=>i.k==='du'&&i.x.montant?montantDe(i.x):i.k==='loyer'?arg(i.r):'';
const sousDi=i=>[i.qui||i.x?.qui?`Chez ${esc(i.qui||i.x.qui)}`:'',i.k==='fete'?maj1(dansN(ecart(auj(),i.p))):i.k==='compteur'?'C’est le moment':i.k==='litige'?`Rien de noté depuis ${Vie.duree(ecart(i.p,auj()))}`:i.tard?'En retard':i.k==='loyers'?`${i.n} à noter`:i.q&&i.q!=='a'?(i.k==='loyer'?'À recevoir':jourC(i.q)):i.q==='a'?'Cette semaine':'',combien(i)].filter(Boolean).slice(0,2).join(', ');
const marqueMot=c=>{const n=motsDe(c).length;return n?`<i class="bulle">${BULLE}<span class="sr">, ${pl(n,'commentaire','commentaires')}</span></i>`:''};
const tui=(o)=>`<button type="button" class="tui${o.cls?' '+o.cls:''} d-${o.dom||'perso'}" data-act="${o.act||'ouvre'}" ${o.cle?`data-cle="${esc(o.cle)}"`:o.att||''}><i class="rond">${o.svg||dessinIco(o.ico)}</i><span><b>${joli(o.nom)}</b>${o.sous?`<small${o.rose?' class="rose"':''}>${o.sous}</small>`:''}</span>${o.cle?marqueMot(o.cle):''}</button>`;
const tuiDe=(i,o={})=>tui({cle:i.cle,act:i.k==='loyers'?'vue':'ouvre',...(i.k==='loyers'?{cle:'',att:'data-v="biens"'}:{}),ico:icoDi(i),dom:domDi(i),nom:nomC(i),sous:sousDi(i),rose:i.tard,cls:i.c===2?'crit':'',...o});

/* Les choses d'aujourd'hui, les mêmes toute la journée. Gardées sur l'appareil, jamais dans tes données : une chose réglée ou remise à demain laisse sa place vide, sinon la liste n'aurait pas de fin */
const PAR_JOUR=3,lireJour=()=>{try{const a=JSON.parse(lireL('jour','{}'));return a.j===auj()?a:{j:auj(),l:{},plus:0}}catch{return {j:auj(),l:{},plus:0}}},garderJour=a=>garderL('jour',JSON.stringify(a));
const oublierJour=c=>{const a=lireJour();delete a.l[c];garderJour(a)};
function duJour(on){
 const a=lireJour(),j=auj(),met=i=>{if(!a.l[i.cle]){a.l[i.cle]=1;neuf=1}};let neuf=0;
 for(const i of on)if(i.k!=='compteur'&&(i.q===j||i.c===2&&i.q!=='a'&&ecart(j,i.q)<=2))met(i);
 for(const i of on)if(Object.keys(a.l).length<PAR_JOUR+a.plus)met(i);
 if(neuf)garderJour(a);const l=on.filter(i=>a.l[i.cle]),la=new Set(on.map(i=>i.cle)),partis=Object.keys(a.l).filter(c=>!la.has(c)),remis=partis.filter(c=>S.suivis.some(s=>s.cle===c&&s.jusque>j)).length;
 return {l,faits:partis.length-remis,remis};
}
/* L'âge d'une tâche : depuis quand elle attend, et combien de fois on l'a remise */
const neLe=t=>Vie.neLe(t,(o=>o?.ordre>1e12?Vie.iso(new Date(o.ordre)):S.ouvert)(projetDe(t.projet))),age=t=>{const d=neLe(t);return d?Math.max(0,ecart(d,auj())):0};
const ageDit=t=>{const n=age(t);return n<2?(n?'depuis hier':'depuis aujourd’hui'):'depuis '+Vie.duree(n)};
/* Ce qui presse, en trois mots ; vrai si ça presse vraiment */
function presseDit(i){
 if(i.q==='a'||!i.q)return ['Choisie pour cette semaine',false];const n=ecart(auj(),i.q);
 if(i.k==='fete')return [n===0?'C’est aujourd’hui':n<0?`C’était ${quand(i.q)}`:maj1(dansN(n)),n<=0];
 if(i.k==='loyers')return [`${i.n} à noter`,false];if(i.k==='compteur')return ['C’est le moment',false];if(i.k==='litige')return [`Rien de noté depuis ${Vie.duree(ecart(i.p,auj()))}`,false];
 return n<0?[`En retard de ${Vie.duree(-n)}`,true]:n===0?['C’est aujourd’hui',i.c>0]:n===1?['C’est demain',i.c>0]:[`Avant ${quand(i.q)}`,i.c===2&&n<8];
}
const enBas=s=>/^[A-ZÀ-Ý][a-zà-ÿ’]/.test(s)?s[0].toLowerCase()+s.slice(1):s,point1=s=>s&&(/[.!?…]$/.test(s)?s:s+'.'),motsAnn=v=>({ct:'Prends rendez-vous, puis note la date du suivant.',assurance:'Le bon moment pour comparer les prix.',revision:'Un coup de fil au garage, puis note la prochaine.'}[v]);
/* Ce qu'il faut savoir avant de s'y mettre, en une ou deux phrases */
function motDe(i){
 const b=bienDi(i),t=i.k==='tache'&&i.x,p=t&&projetDe(t.projet),L=[];
 if(t){if(t.note)L.push(point1(t.note));else if(p)L.push(`Pour « ${p.nom} »${domDe(p)==='tunisie'&&!/tunisi/i.test(p.nom)?', en Tunisie':''}.`);else if(b)L.push(`Pour ${b.nom}.`);else if(i.c===2)L.push('Une amende ou de l’argent perdu si ça traîne.');if(!t.date&&!i.fois&&age(t)>6)L.push(`Ça attend ${ageDit(t)}.`)}
 else if(i.k==='loyer')L.push(`${brut(i.r,'D')} pour ${nomP(b,i.p)}.`,b.locataire?`Locataire : ${b.locataire}.`:'',derniereRelance(b)?`Relancé ${quand(derniereRelance(b))}.`:'');
 else if(i.k==='loyers')L.push(point1(i.noms.join(', ')));
 else if(i.k==='du'){if(i.x.montant)L.push(`${i.x.pays==='FR'?brut(i.x.montant,'€'):brut(i.x.montant,'D')} ${i.x.type==='entree'?'à recevoir':'à payer'}.`);if(i.x.loi){const x=b&&taxesDe(b).find(x=>x.cle===i.x.loi);if(x)L.push(point1(x.note))}}
 else if(i.k==='piece')L.push(point1(i.x.aide));
 else if(i.k==='fete'){if(i.ans>0)L.push(`${i.ans} an${i.ans>1?'s':''} ${quand(i.p)}.`);if(!i.c){const l=lignesDe(i.x.idees);L.push(l.length?`${l.length>1?'Tes idées':'Ton idée'} : ${l.slice(0,3).map(enBas).join(', ')}.`:'Aucune idée de cadeau pour l’instant.')}else L.push('Un message, un appel ?')}
 else if(i.k==='auto')L.push(motsAnn(i.p));
 else if(i.k==='compteur'){const r=Vie.releves(i.x).at(-1);L.push(r?`Dernier relevé ${quand(r.d)} : ${esp(nf.format(r.v))} ${UNITES[i.x.genre]?.[0]||''}.`:'Le premier relevé, pour commencer.')}
 else if(i.k==='litige')L.push(b?`${b.nom}.`:'','Un message, un appel, une promesse : note-le tant que c’est frais.');
 else if(i.k==='revision')L.push(`Le bail a ${i.ans>1?i.ans+' ans':'un an'} ${quand(i.q)}.`,'S’il prévoit une hausse, c’est maintenant.');
 if(i.qui||t?.qui)L.unshift(`Confié à ${i.qui||t.qui} : demande où ça en est.`);if(i.fois>1)L.push(`Déjà remis ${i.fois} fois.`);
 return joli(L.filter(Boolean).join(' '));
}
/* La réponse qui convient à chaque chose, et la troisième, quand il y en a une */
const ouiDe=i=>i.k==='loyers'?'Les noter':i.k==='loyer'||i.k==='du'&&i.x.type==='entree'?'C’est reçu':i.k==='du'?'C’est payé':i.k==='fete'?(i.c?'C’est souhaité':'Cadeau trouvé'):i.k==='compteur'?'Relever':i.k==='litige'?'Noter':i.k==='revision'?'Changer':'C’est fait';
const tiersDe=i=>i.k==='loyer'?(i.q&&i.q<=auj()?['relance',`data-id="${esc(i.x.id)}" data-m="${i.p}"`,'Relancer']:null):i.k==='revision'?['memeloyer',`data-cle="${esc(i.cle)}"`,'Garder']:i.k==='fete'?['fete',`data-id="${esc(i.x.id)}"`,'Idées']:i.k==='litige'?['litige',`data-id="${esc(i.x.id)}"`,'Le dossier']:['loyers','compteur'].includes(i.k)?null:['jconfie',`data-cle="${esc(i.cle)}"`,'Confier'];
const attr=c=>`data-cle="${esc(c)}"`;
function grande(i){
 const [q,fort]=presseDit(i),m=motDe(i),t=tiersDe(i),r=i.k==='tache'&&remplirDe(i.x),neuve=S.une&&S.une!==i.cle;S.une=i.cle;
 return `<div class="glisse2"><span class="g" aria-hidden="true">${ouiDe(i)}</span><span class="d" aria-hidden="true">Demain</span><article class="une d-${domDi(i)}${i.c===2?' urg':''}${neuve?' entre':''}" data-act="${i.k==='loyers'?'vue':'ouvre'}" ${i.k==='loyers'?'data-v="biens"':''} ${attr(i.cle)}>
 <p class="ligne1"><i class="rond">${dessinIco(icoDi(i))}</i><span${fort?' class="fort"':''}>${q}</span>${motsDe(i.cle).length?`<i class="bulle">${BULLE}</i>`:''}</p><h2${nomC(i).length>36?' class="long"':''}><button type="button" data-act="${i.k==='loyers'?'vue':'ouvre'}" ${i.k==='loyers'?'data-v="biens"':''} ${attr(i.cle)}>${joli(nomC(i))}</button></h2>${m?`<p class="mot1">${m}</p>`:''}
 <div class="gestes">${r?`<button type="button" class="oui" data-act="faire" data-id="${esc(i.x.id)}">${r.court}</button>`:''}<button type="button"${r?'':' class="oui"'} data-act="jfait" ${attr(i.cle)}>${ouiDe(i)}</button><button type="button" data-act="jdemain" ${attr(i.cle)}>Demain</button>${t&&!r?`<button type="button" data-act="${t[0]}" ${t[1]}>${t[2]}</button>`:''}</div></article></div>`;
}
/* Une question par jour, pour que rien ne reste sans date : d'abord celles qu'on n'a jamais posées, la plus vieille en premier */
const lireQ=()=>{try{const q=JSON.parse(lireL('question','{}'));return {vues:{},...q}}catch{return {vues:{}}}};
const sansDate=()=>{const sem=lundi(auj());return S.taches.filter(t=>{if(t.fait||t.date||t.qui||t.semaine===sem||t.crit===2)return false;const p=projetDe(t.projet);return !p||p.etat==='cours'&&suivante(p)===t})};
function questionJour(){
 const q=lireQ(),j=auj(),l=sansDate(),la=l.find(t=>t.id===q.id);if(q.j===j&&la)return {t:la};
 if(q.j===j&&q.dit)return {dit:q.dit,reste:l.length};
 const t=l.sort((a,b)=>(q.vues[a.id]||'')<(q.vues[b.id]||'')?-1:(q.vues[a.id]||'')>(q.vues[b.id]||'')?1:age(b)-age(a))[0];if(!t)return null;
 garderL('question',JSON.stringify({j,id:t.id,vues:{...Object.fromEntries(Object.entries(q.vues).filter(([i])=>S.taches.some(t=>t.id===i&&!t.fait))),[t.id]:j}}));return {t};
}
/* « Ce week-end », et un samedi du mois qui vient, à dix jours au moins */
function joursQ(){const j=auj(),w=jourDe(j).getDay(),sam=plusJours(j,(6-w+7)%7||7),m=ajoutMois(j.slice(0,7),1);let d=m+'-01';d=plusJours(d,(6-jourDe(d).getDay()+7)%7);while(ecart(j,d)<10)d=plusJours(d,7);
 return [w===6?['Demain',plusJours(j,1)]:w===0?['Samedi',sam]:['Ce week-end',sam],['En '+nomMois(m),d]]}
function blocQuestion(){
 const q=questionJour();if(!q)return '';
 if(q.dit)return `<div class="quand"><div class="q"><i class="rond">${coche}</i><p>${esc(q.dit)}</p>${q.reste?'<button type="button" class="lien" data-act="qencore">Une autre</button>':''}</div></div>`;
 const t=q.t,a=age(t);return `<div class="quand"><button type="button" class="q" data-act="ouvre" data-cle="t:${esc(t.id)}"><i class="rond">${dessinIco(icoTache(t))}</i><span><b>${joli(t.titre)}, quand ?</b>${a>2?`<small>Ça attend ${ageDit(t)}</small>`:projetDe(t.projet)?`<small>${esc(projetDe(t.projet).nom)}</small>`:''}</span></button><div class="puces1">${joursQ().map(([n,d])=>`<button type="button" data-act="qdate" data-id="${esc(t.id)}" data-j="${d}">${n}</button>`).join('')}<button type="button" data-act="qjamais" data-id="${esc(t.id)}">Jamais</button></div></div>`;
}
const NOVICE=(n=>(garderL('ciel1',n+1),n<12))(+lireL('ciel1',0)||0); // les douze premières fois, l'accueil dit ce qu'est une étoile
const ENTIERS=['','Une chose faite','Deux choses faites','Trois choses faites','Quatre choses faites','Cinq choses faites','Six choses faites'];
function vueAccueil(){
 const novice=DEMO||NOVICE,j=auj(),d=tout(),F=Vie.focus(d,j),on=F.filter(i=>!i.dort),vide=rienDedans(),cop=S.reg.copie?ecart(S.reg.copie,j):-1,an=+j.slice(0,4),{l,faits,remis}=vide?{l:[],faits:0,remis:0}:duJour(on),n=l.length,suite=on.length-n;
 $('bandeAccueil').innerHTML=`<div class="haut"><span class="jour">${maj1(nomJour(j))} ${date(j,0)}${DEMO?'<em class="demo1">Démo</em>':''}</span><span class="outils"><button type="button" data-act="chercher" aria-label="Chercher"><svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="9.500" cy="9.500" r="6.500"/><path d="m14.500 14.500 5 5"/></svg></button><button type="button" data-act="reglages" aria-label="Réglages"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M2 6h10M17 6h3M2 16h3M10 16h10"/><circle cx="14.500" cy="6" r="2.500"/><circle cx="7.500" cy="16" r="2.500"/></svg></button></span></div>
 <h1>${vide?'Prêt à servir':n>1?`${n} choses t’attendent`:n?'Une chose t’attend':suite||faits||remis?'C’est tout pour aujourd’hui':'Rien ne t’attend'}</h1>${vide?`<p class="sous">${DEMO?'Ton ciel est vide. On le remplit ?':'Charge ton fichier de départ, ou commence de zéro.'}</p>`:n&&novice?'<p class="sous">Étoile creuse, à faire. Dorée, c’est fait.</p>':n&&suite?`<p class="sous">${suite>1?`Les ${suite} autres viendront après.`:'Une autre viendra après.'}</p>`:''}`;
 if(vide){$('suiteAccueil').innerHTML=`<div class="corps">${DEMO?'':`<div class="bloc"><h2>Ton fichier de départ</h2><p class="gris" style="margin:6px 0 14px">Tes biens, tes projets et tes dates, déjà rangés. Il sert aussi à reprendre une copie de secours.</p><label class="btn plein fich">Choisir le fichier<input type="file" id="fdebut" accept=".json,.txt,application/json,text/plain"></label><p class="err" id="errd" role="alert" style="margin-top:10px" hidden></p></div>`}<div class="bloc"><h2>Tu as déjà une IA ?</h2><p class="gris" style="margin:6px 0 14px">Elle te connaît. Donne-lui ce texte, colle sa réponse ici, et ton ciel s’allume.</p><button type="button" class="btn plein" data-act="monia">Copier le texte pour ton IA</button></div><div class="bloc"><h2>De zéro</h2><p class="gris" style="margin:6px 0 14px">Une phrase suffit pour commencer.</p><button type="button" class="btn" data-act="deposer">Déposer quelque chose</button></div></div>`;return scene([],0,true)}
 if(!n)S.une='';
 // la copie de secours et les règles d'impôt : ce qui s'use tout seul se rappelle tout seul
 const copie=cop>14||cop<0,regles=S.biens.length>0&&an>=2027&&j>=an+'-01-10'&&(S.reg.regles||0)<an,pt=S.reg.point,semaine=!(pt&&ecart(pt,j)<7&&!(jourDe(j).getDay()===0&&pt!==j)),bo=S.boite.length,pro=Vie.avenir(d,j)[0];
 const petits=[bo?['toutvoir',PLUS_BLOC,bo>1?`${bo} cartes à valider`:'Une carte à valider',bo>1?'Cinq minutes':'Une minute']:0,semaine?['point',dessinIco('calendrier'),'Le point de la semaine','Cinq minutes']:0,copie?['sauver',DISQUE,'Faire une copie de secours',cop<0?'Jamais faite':`La dernière a ${cop} jours`]:0,regles?['regles',dessinIco('mairie'),`Revoir les règles d’impôt ${an}`,'Une fois par an']:0].filter(Boolean);
 const pa=S.papiers.filter(p=>p.fin&&p.fin<=plusJours(j,60)).length,fe=S.fetes.map(f=>({f,r:Vie.fete(f,j)})).filter(x=>x.r).sort((a,b)=>a.r.q<b.r.q?-1:1)[0],au=S.voitures.length;
 $('suiteAccueil').innerHTML=`<div class="corps jour1">${n?grande(l[0]):`<article class="une fin1"><p class="ligne1"><i class="rond">${dessinIco('lune')}</i></p><h2>${faits?ENTIERS[faits]||`${faits} choses faites`:remis?'Remis à plus tard':'Tout est en ordre'}</h2><p class="mot1">${suite?`${suite>1?`Les ${suite} autres peuvent`:'Une autre peut'} attendre demain.`:remis?'Ce que tu as remis revient demain.':pro?`La prochaine : ${esc(minus(nomV(pro)))}, ${quand(pro.date)}.`:'Profite.'}</p>${suite?'<div class="gestes"><button type="button" data-act="encoreune">J’ai encore dix minutes</button></div>':''}</article>`}
 <div class="sousciel"><h2>${n>1?'Ensuite':''}</h2><button type="button" class="lien" data-act="vue" data-v="dates">Tout voir</button></div>${n>1?`<div class="grille serre">${l.slice(1).map(i=>tuiDe(i,i.k==='tache'&&!i.tard&&projetDe(i.x.projet)?{sous:esc(projetDe(i.x.projet).nom)}:{})).join('')}</div>`:''}
 ${blocQuestion()}
 ${petits.length?`<div class="petits">${petits.map(([a,s,b,c])=>`<button type="button" data-act="${a}"><i class="rond">${s}</i><span><b>${b}</b><small>${c}</small></span>${chevron}</button>`).join('')}</div>`:''}
 <div class="sousciel"><h2>Sous la main</h2></div><div class="grille serre">${tui({act:'vue',att:'data-v="papiers"',ico:'papiers',nom:'Papiers',sous:pa?pl(pa,'à renouveler','à renouveler'):S.papiers.length?pl(S.papiers.length,'rangé','rangés'):'Ranger le premier',cls:'off'})}${tui({act:'vue',att:'data-v="fetes"',ico:'gateau',nom:'Anniversaires',sous:fe?`${esc(fe.f.nom)}, ${dansN(ecart(j,fe.r.q))}`:'Noter le premier',cls:'off'})}${tui({act:'vue',att:'data-v="voiture"',ico:'voiture',nom:au>1?'Les voitures':'La voiture',sous:sousAutos(),cls:'off'})}${tui({act:'vue',att:'data-v="compteurs"',svg:dessinIco('jauge'),nom:'Compteurs',sous:sousCompteurs(),cls:'off'})}</div></div><div id="etat2" class="etat2"></div>`;
 scene(l,faits);
}

/* ---------- Tout voir : rien ne se perd ----------
   D'abord ce qui attend, puis ce qui dort, ce qui n'a pas de date avec son âge, et l'année devant toi. */
const SYMB={tache:'<i class="sy tache"></i>',du:'<i class="sy du"></i>',papier:'<i class="sy papier"></i>',bail:'<i class="sy papier"></i>',piece:'<i class="sy papier"></i>',fete:'<i class="sy fete"></i>',auto:'<i class="sy papier"></i>',compteur:'<i class="sy tache"></i>',revision:'<i class="sy papier"></i>'};
const quandL=i=>i.k==='litige'?`Rien de noté depuis ${Vie.duree(ecart(i.p,auj()))}`:i.k==='fete'?maj1(dansN(ecart(auj(),i.p))):i.q==='a'?'Cette semaine':i.tard?`En retard de ${Vie.duree(-ecart(auj(),i.q))}`:i.q?jourC(i.q):'';
/* Une ligne, quelle que soit la chose : son dessin, son nom, quand, et à quoi elle se rattache */
function rangDe(i,dit){const t=i.k==='tache'&&i.x,b=bienDi(i),l=i.k==='loyers',a=i.k==='papier'?'papier':i.k==='bail'?'bien':l?'vue':'ouvre';
 return `<li><button type="button" class="rangt d-${domDi(i)}${i.c===2?' urg':''}" data-act="${a}" ${a==='ouvre'?attr(i.cle):l?'data-v="biens"':`data-id="${esc(i.x.id||'')}"`}><i class="rond">${dessinIco(icoDi(i))}</i><span><b>${joli(i.k==='papier'?i.x.nom:nomC(i))}</b><small><span>${[dit,combien(i),t&&t.freq?freqDit(t.freq):''].filter(Boolean).join(', ')}</span>${t||i.k==='du'||i.k==='piece'||i.k==='papier'?appart(i.x):i.k==='compteur'&&b?plaque(b):''}</small></span>${motsDe(i.cle).length?`<i class="bulle">${BULLE}</i>`:''}</button></li>`}
const T1=t=>({k:'tache',x:t,cle:'t:'+t.id,q:t.date||'',c:Vie.critDe(t)});
function vueDates(){
 const j=auj(),d=tout(),F=Vie.focus(d,j),on=F.filter(i=>!i.dort),dort=F.filter(i=>i.dort),ven=Vie.avenir(d,j),mm=S.frise&&ven.some(v=>v.date.slice(0,7)===S.frise)?S.frise:'',vus=new Set(F.map(i=>i.cle)),lim=plusJours(j,30);
 const sans=S.taches.filter(t=>!t.fait&&!t.date&&!vus.has('t:'+t.id)).sort((a,b)=>age(b)-age(a)),reste=ven.filter(v=>!vus.has(v.cle)),pres=reste.filter(v=>v.date<=lim),loin=reste.filter(v=>v.date>lim),total=F.length+sans.length+reste.length;
 const v1=v=>({...v,q:v.date,c:v.c??(v.k==='tache'?Vie.critDe(v.x):v.k==='du'?Vie.critDu(v.x):0)}),dv=v=>rangDe(v1(v),`<span>${jourC(v.date)}${v.k==='papier'?', date limite':''}</span>`),g=(t,l,plus='')=>l.length?`<div class="bloc groupet"><div class="titre2"><h2>${t}</h2>${plus||`<span class="gris">${l.length}</span>`}</div><ul class="liste">${l.join('')}</ul></div>`:'';
 $('v-dates').innerHTML=`<div class="bande fin"><div class="haut"><button type="button" class="retour" data-act="vue" data-v="accueil">${fleche}Accueil</button><button type="button" class="retour" data-act="prevoir">Ajouter</button></div><h1>Rien ne se perd</h1><p class="sous">${total?`${pl(total,'chose notée','choses notées')}${sans.length?`, ${sans.length} sans date`:''}.`:'Rien de noté pour l’instant.'}</p></div><div class="corps">
 <div class="bloc">${frise(ven,mm)}${mm?`<ul class="liste">${ven.filter(v=>v.date.slice(0,7)===mm).map(dv).join('')}</ul><button type="button" class="lien" data-act="friseoff">Tout revoir</button>`:''}</div>
 ${mm?'':g('Maintenant',on.map(i=>rangDe(i,`<span class="${i.tard?'rose':''}">${quandL(i)}</span>`)))+g('Remis à plus tard',dort.map(i=>rangDe(i,`<span>${i.qui||i.x?.qui?`Chez ${esc(i.qui||i.x.qui)}, à en reparler ${quand(i.dort)}`:`Revient ${quand(i.dort)}`}</span>`)))+g('Sans date',sans.map(t=>rangDe(T1(t),`<span class="${age(t)>60?'rose':''}">${t.qui?`Chez ${esc(t.qui)}, `:''}${maj1(ageDit(t))}</span>`)),'<button type="button" class="lien" data-act="tache">Ajouter</button>')+g('D’ici un mois',pres.map(dv))+g('Plus loin',loin.slice(0,S.toutven?999:8).map(dv))+(loin.length>8?`<div class="pied"><button type="button" class="lien" data-act="toutven">${S.toutven?'Garder les premières':`Et ${pl(loin.length-8,'autre','autres')}`}</button></div>`:'')}</div>`;
}
/* Ce qui désigne une ligne à payer ou un papier attendu, pour ses boutons */
const cleDu=x=>x.pot?`data-pot="${x.pot}"`:x.loi?`data-id="${esc(x.bien)}" data-c="${esc(x.loi)}"`:`data-id="${esc(x.id)}"`,clePiece=x=>`data-id="${esc(x.bien)}" data-p="${x.piece}" data-y="${esc(x.pour)}"`;
const minus=s=>/^[A-ZÉÈÀ][a-zéèêàç’]+( |$)/.test(s)&&!S.biens.some(b=>s.startsWith(b.nom))?s[0].toLowerCase()+s.slice(1):s;
const freqDit=f=>(FREQT.find(q=>q[0]===f)?.[1].toLowerCase()||`tous les ${esc(f)} mois`);
const frise=(ven,mm)=>`<div class="frise">${Array.from({length:12},(_,i)=>ajoutMois(mc(),i)).map(m=>{const l=ven.filter(v=>v.date.slice(0,7)===m);return `<button type="button" data-act="frise" data-m="${m}" aria-pressed="${m===mm}" aria-label="${maj1(nomMois(m,1))} : ${l.length?pl(l.length,'date','dates'):'rien'}"${l.length?'':' disabled'}><span>${l.slice(0,6).map(v=>SYMB[v.k]).join('')}</span><small>${nomMois(m)[0].toUpperCase()}</small></button>`}).join('')}</div><p class="cles">${SYMB.tache}à faire ${SYMB.du}à payer ${SYMB.papier}date limite${ven.some(v=>v.k==='fete')?` ${SYMB.fete}anniversaire`:''}</p>`;

/* À valider : une carte à la fois, à la couleur de son domaine */
const deCarte=b=>b.projet&&projetDe(b.projet)?projetDe(b.projet):b.genre==='mensuel'?{...b,domaine:b.domaine||(b.devise==='D'?'tunisie':'perso'),icone:'monnaie'}:b.bien&&b.bien!=='FR'?{domaine:'tunisie',icone:'cle',...b}:b.genre==='fete'||b.genre==='cadeau'?{domaine:'famille',icone:b.genre==='fete'?'gateau':'cadeau'}:b.genre==='tache'&&!b.icone?{...b,icone:icoTache(b)}:b;
const ouCarte=b=>b.projet&&projetDe(b.projet)?projetDe(b.projet).nom:DOMAINES[domDe(deCarte(b))];
function detail(b){
 if(b.genre==='projet')return `${b.but?`<p>${esc(b.but)}</p>`:''}${b.etapes?.length?`<ul class="et">${b.etapes.map(e=>`<li>${esc(Array.isArray(e)?e[0]:e)}</li>`).join('')}</ul>`:''}`;
 if(b.genre==='fete')return `<p class="fort">${b.jour?maj1(jourFete(b.jour))+(b.annee?` ${b.annee}`:''):'Date à noter'}</p>`;
 if(b.genre==='cadeau')return `<p class="fort">Pour ${esc(b.pour)}</p>`;
 const l=[b.montant?brut(b.montant,b.devise):'',b.genre==='mensuel'?freqDit(b.freq||1):'',b.bien!==undefined&&b.bien!==''?nomBien(b.bien):'',b.genre==='loyer'?nomMois(b.mois,1):'',b.date?quand(b.date):'',b.fin?'jusqu’au '+date(b.fin,1):'',b.projet&&projetDe(b.projet)?projetDe(b.projet).nom:''].filter(Boolean);
 return l.length?`<p class="fort">${esc(maj1(l.join(', ')))}</p>`:'';
}
const carte=b=>`<div class="carte d-${domDe(deCarte(b))}" data-carte="${esc(b.id)}"><p class="etiq">${pastille(deCarte(b),'ptite')}${esc(ouCarte(b))}${b.genre==='tache'&&critT(b)||`<span>${GENRES[b.genre]||'Note'}</span>`}</p><h3>${esc(b.titre||b.nom)}</h3>${detail(b)}${b.fichier?'<p class="gris petit">Avec la photo.</p>':''}${b.pourquoi?`<p class="gris petit">${esc(b.pourquoi)}</p>`:''}<div class="actions"><button type="button" class="btn" data-act="bnon" data-id="${esc(b.id)}">Non</button><button type="button" class="btn" data-act="bmod" data-id="${esc(b.id)}">Modifier</button><button type="button" class="btn plein" data-act="boui" data-id="${esc(b.id)}">Oui</button></div></div>`;
const tacheNeuve=o=>({titre:'',date:'',projet:'',bien:'',freq:0,note:'',rang:Date.now()+Math.random(),cree:auj(),fait:'',semaine:'',...o});
/* Un projet et ses étapes, d'un coup. Une étape est une phrase, ou une phrase et sa date */
const opsProjet=(p,b)=>[['projets',p,{nom:b.titre,but:b.but||'',etat:b.etat||'cours',ordre:Date.now(),touche:auj(),cible:b.cible||null,mis:b.mis||null,parMois:b.parMois||null,forme:b.forme||'',domaine:b.domaine||'',icone:b.icone||'',...(b.jour?{jour:b.jour}:{}),...(b.retour?{retour:b.retour}:{}),...(b.budget?{budget:b.budget}:{}),...(b.modele?{modele:b.modele}:{}),...(b.valises?.length?{valises:b.valises.map(t=>({t,ok:0}))}:{})}],...(b.etapes||[]).map((e,i)=>{const [t,d,ok]=Array.isArray(e)?e:[e,''];return ['taches',id(),tacheNeuve({titre:t,date:d||'',projet:p,rang:i+1,...(ok?{fait:auj()}:{})})]})];
/* La personne d'un anniversaire, retrouvée par son nom */
const feteDe=n=>{const q=Vie.plat(n||'').replace(/^(mon|ma|mes) /,'').trim();return q&&S.fetes.find(f=>Vie.plat(f.nom).replace(/^(mon|ma|mes) /,'')===q)};
const feteNeuve=o=>({nom:'',jour:'',annee:null,avant:Vie.AVANT_FETE,idees:'',offerts:[],...o}),avecIdee=(f,t)=>({...f,idees:[...lignesDe(f.idees),t].join('\n')}),lignesDe=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean),jourFete=mj=>date('2000-'+mj,0);
function opsDe(b){ // une carte acceptée devient des lignes de la base
 const D=v=>b.devise==='€'?Math.round(v*S.reg.taux*1000)/1000:v,fr=b.bien==='FR',lieu=fr?{bien:'',pays:'FR'}:{bien:b.bien||''},mt=b.montant?(fr?(b.devise==='€'?b.montant:Math.round(b.montant/S.reg.taux*100)/100):D(b.montant)):null,g=b.genre,looks={domaine:b.domaine||'',icone:b.icone||''};
 if(g==='tache')return [['taches',id(),tacheNeuve({titre:b.titre,date:b.date||'',projet:b.projet||'',bien:fr?'':b.bien||'',freq:b.freq||0,note:b.note||'',...(b.crit===undefined?{}:{crit:b.crit}),...(b.qui?{qui:b.qui}:{})})],b.projet&&toucher(b.projet)];
 if(g==='idee')return [['projets',id(),{nom:b.titre,but:b.but||'',etat:'idee',ordre:Date.now(),touche:auj(),...looks}]];
 if(g==='projet')return opsProjet(id(),b);
 if(g==='fete'){const f=feteDe(b.titre),o=f?avant('fetes',f.id):feteNeuve({nom:b.titre});return [['fetes',f?.id||id(),{...o,...(b.jour?{jour:b.jour}:{}),...(b.annee?{annee:b.annee}:{})}]]}
 if(g==='cadeau'){const f=feteDe(b.pour);return [['fetes',f?.id||id(),avecIdee(f?avant('fetes',f.id):feteNeuve({nom:b.pour}),b.titre)]]}
 if(g==='papier')return opsPapier(id(),{nom:b.titre,fin:b.fin||'',ou:b.ou||'',bien:b.bien||'',note:b.note||'',fichier:b.fichier||'',type:b.type||''},b.prevenir??60);
 if(g==='mensuel')return [['mensuel',id(),{nom:b.titre,sens:b.sens||'depense',montant:b.montant,devise:b.devise||'€',freq:b.freq||1,jour:b.jour||null}]];
 if(g==='loyer'){const x=bienDe(b.bien);return [versement(x,b.mois,mt||attendu(x,b.mois),b.date||auj()),b.fichier&&['papiers',id(),{nom:b.titre,fin:'',ou:'',bien:b.bien,note:'',fichier:b.fichier,type:b.type||''}]]}
 const base={type:g==='entree'?'entree':'depense',cat:b.cat||'Autre',...lieu,montant:mt,date:b.date||auj(),note:b.titre||''},piece=b.fichier&&['papiers',id(),{nom:b.titre||'Facture',fin:'',ou:'',bien:b.bien||'',note:'',fichier:b.fichier,type:b.type||''}];
 return g==='avenir'||base.date>auj()?[['echeances',id(),{...base,freq:b.freq||0}],piece]:[['mouvements',id(),base],piece];
}
const opsPapier=(i,p,prev)=>[['papiers',i,p],p.fin&&prev>0&&plusJours(p.fin,-prev)>auj()&&!(p.fin===bienDe(p.bien)?.bailFin&&S.taches.some(t=>t.id==='bail-'+p.bien))&&['taches','fin-'+i,tacheNeuve({titre:'Renouveler ou arrêter : '+p.nom,bien:p.bien==='FR'?'':p.bien||'',date:plusJours(p.fin,-prev),note:'Date limite : '+date(p.fin,1)})]];
const toucher=i=>{const p=avant('projets',i);return p&&['projets',i,{...p,touche:auj()}]};
