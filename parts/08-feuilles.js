/* ---------- Feuilles de saisie ---------- */
const opt=(l,v)=>l.map(([k,n])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(n)}</option>`).join('');
const puces=(nom,l,v)=>`<div class="puces">${l.map(([k,n],i)=>`<label><input type="radio" name="${nom}" id="${nom}-${i}" value="${esc(k)}"${k===v?' checked':''}><span>${esc(n)}</span></label>`).join('')}</div>`;
const listeMois=()=>{const [a,z]=bornes(),l=[];for(let m=ajoutMois(a,-12);m<=z;m=ajoutMois(m,1))l.push([m,maj1(nomMois(m,1))]);return l};
const tetef=t=>`<div class="titre2"><h2>${t}</h2><button type="button" class="fermer" data-act="fermer" aria-label="Fermer">${croix}</button></div>`,erreurP='<p class="err" id="err" role="alert" hidden></p>';
const conv=v=>{const n=nombre(v.montant);return !(n>0)||v.bien==='FR'||v.bien===undefined?'':v.devise==='D'?'Environ '+eur(n/S.reg.taux):'Soit '+brut(Math.round(n*S.reg.taux),'D')};
function saisie(f){ // une dépense ou une entrée ; un loyer a sa propre feuille
 const v=f.v,e=v.type==='entree',fr=v.bien==='FR',choisi=v.bien!==undefined,cats=e?ENTREES:fr?DEPENSES_FR:DEPENSES,modif=f.mode!=='nouveau',lieu=bienDe(v.bien),dep=!e&&lieu&&f.mode!=='ech'&&!f.prevoir,li=dep?S.litiges.filter(x=>x.bien===lieu.id&&(x.etat!=='fini'||x.id===v.litige)):[],fac=dep&&f.id&&S.papiers.find(p=>p.mvt===f.id&&p.fichier);if(!cats.includes(v.cat))v.cat=cats[0];
 const lie=projetDe(v.projet)?`Pour le projet « ${esc(projetDe(v.projet).nom)} »`:S.voitures.find(x=>x.id===v.voiture)?`Pour ${esc(enPhrase(S.voitures.find(x=>x.id===v.voiture).nom))}`:'';
 return `<form id="f" novalidate>${tetef(modif?'Modifier':f.prevoir?'À payer':e?'Entrée d’argent':'Dépense')}${lie?`<p class="gris" style="margin-top:-8px">${lie}</p>`:''}
 ${f.fixe&&lieu?`<p class="qui">${plaque(lieu)}<button type="button" class="lien" data-act="autrelieu">Changer</button></p>`:`<fieldset><legend>Pour</legend>${puces('bien',[['FR','France'],...S.biens.map(b=>[b.id,b.nom]),['','Tunisie, autre']],v.bien)}</fieldset>`}
 <div><label class="champ"><span>Montant${choisi?`, en ${v.devise==='D'?'dinars':'euros'}`:''}</span><span class="montant"><input id="montant" name="montant" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(v.montant)}"><b class="unite">${choisi?v.devise:''}</b></span></label><p class="sousm"><span id="conv" class="gris">${conv(v)}</span>${choisi&&!fr?`<button type="button" class="lien" data-act="fdev">${v.devise==='D'?'Payé en euros':'Payé en dinars'}</button>`:''}</p>${erreurP}</div>
 ${e?'':`<fieldset><legend>Quoi</legend>${puces('cat',cats.map(c=>[c,c]),v.cat)}</fieldset>`}
 <div class="cote"><label class="champ"><span>Date</span><input id="fdate" name="date" type="date" value="${esc(v.date)}"></label>${f.mode==='mvt'?'':`<label class="champ"><span>Revient</span><select id="ffreq" name="freq">${opt(FREQ,v.freq)}</select></label>`}</div>
 <p class="gris petit" id="futur" hidden>Rangé dans Ce qui arrive jusqu’à ce que tu l’aies payé.</p>
 ${dep?`<fieldset><legend>Qui doit payer</legend>${puces('charge',[['','Toi'],['loc','Le locataire']],v.charge||'')}</fieldset>`:''}${li.length?`<label class="champ"><span>Pour un litige</span><select id="flit" name="litige">${opt([['','Non'],...li.map(x=>[x.id,x.nom])],v.litige||'')}</select></label>`:''}
 <label class="champ"><span>Note</span><input id="fnote" name="note" autocomplete="off" maxlength="80" value="${esc(v.note)}"></label>${dep?fac?`<button type="button" class="lien" data-act="voir" data-id="${esc(fac.id)}">Voir la facture</button>`:champPhoto(f,'Photo de la facture'):''}
 ${modif||f.prevoir?'':`<button type="button" class="lien" data-act="sens" data-t="${e?'depense':'entree'}">${e?'C’est plutôt une dépense':'C’est plutôt une entrée d’argent'}</button>`}
 <div class="actions">${modif&&f.id?'<button type="button" class="btn" data-act="supprimer">Supprimer</button>':''}<button class="btn plein">Enregistrer</button></div></form>`;
}
const saisieReg=f=>`<form id="f" novalidate>${tetef('Réglages')}
 <div class="cote"><label class="champ"><span>1 € vaut, en dinars</span><input id="rtaux" name="taux" inputmode="decimal" autocomplete="off" value="${esc(f.v.taux)}"></label><label class="champ"><span>Montrer la Tunisie en</span><select id="rdev" name="devise">${opt([['D','Dinars'],['€','Euros']],f.v.devise)}</select></label></div>
 <label class="champ"><span>Suivre les loyers à partir de</span><select id="rdebut" name="debut">${opt(listeMois(),f.v.debut)}</select></label>
 ${champT('rnom','nom',f.v.nom,'Ton nom, pour les quittances','autocomplete="name"')}
 ${erreurP}<div class="actions"><button class="btn plein">Enregistrer</button></div>
 ${pastillePossible()?`<div class="bloc petitb"><ul class="menu" style="margin:0"><li><button type="button" data-act="pastille" aria-pressed="${!!S.reg.pastille}"><span><b>Pastille rouge sur l’icône</b><small>${S.reg.pastille?'Activée : elle compte tes choses critiques':'Le nombre de choses critiques, à jour chaque fois que tu ouvres l’appli'}</small></span><em>${S.reg.pastille?'Enlever':'Activer'}</em></button></li></ul></div>`:''}
 <div class="bloc petitb"><h3>Tes données</h3><p class="gris">Elles sont dans cette appli, sur cet appareil. Si tu supprimes l’appli, elles partent avec elle : garde une copie.</p><p class="gris">La sauvegarde iCloud de l’iPhone emporte aussi cette appli. Pour qu’Apple n’en ait pas la clé : Réglages de l’iPhone, ton nom, iCloud, Protection avancée des données.</p>
 <ul class="menu"><li><button type="button" data-act="sauver"><span><b>Faire une copie de secours</b></span>${fleche}</button></li><li><label class="fich"><span><b>Charger un fichier</b><small>Une mise à jour ou une copie</small></span>${fleche}<input type="file" id="frecharge" accept=".json,.txt,application/json,text/plain"></label></li><li><button type="button" data-act="histoire"><span><b>Revenir sur un changement</b><small>Les quinze derniers</small></span>${fleche}</button></li></ul></div>
 <p class="gris petit">Version {{VERSION}}</p></form>`;
const saisieRecharge=f=>`<form id="f" novalidate>${tetef('Reprendre une copie')}<p>Copie du ${date(f.data.date.slice(0,10),1)} : ${pl(Object.keys(f.data.lignes).length,'ligne','lignes')}, ${pl(Object.keys(f.data.fichiers||{}).length,'fichier','fichiers')}.</p><p class="gris">Elle remplace tout ce qui est dans ton cockpit aujourd’hui.</p>${erreurP}<div class="actions"><button type="button" class="btn" data-act="fermer">Annuler</button><button type="button" class="btn plein" data-act="recharger">Tout remplacer</button></div></form>`;

/* Un fichier préparé pour toi : il ajoute et complète, sans toucher à ce que tu as changé, validé ou supprimé.
   base : ce que contenait le fichier d'avant ; lignes : ce que contient celui-ci */
const sansTrace=o=>{if(!o)return o;const {touche,semaine,dernier,...r}=o;return r};
function fusion(d){
 if(d.bases)d={...d,base:(d.bases.find(b=>(S.reg.recus||[]).includes(b.id))||d.bases.at(-1)).lignes};
 const ops=[],n={boite:0,projets:0,idees:0,taches:0,autres:0,complete:0,retire:0};
 for(const p of new Set([...Object.keys(d.base),...Object.keys(d.lignes)])){
  const i=p.indexOf('/'),c=p.slice(0,i),k=p.slice(i+1);if(!COL[c])continue;
  const a=d.base[p],z=d.lignes[p],cur=avant(c,k);
  if(!a){if(z&&!cur){if(c==='taches'&&k.startsWith('bail-')&&S.papiers.some(p=>p.bien===z.bien&&p.fin===d.lignes['biens/'+z.bien]?.bailFin))continue;ops.push([c,k,z]);n[c==='projets'&&z.etat==='idee'?'idees':c in n?c:'autres']++}continue}
  if(!cur)continue;
  if(!z){if(pareil(sansTrace(cur),sansTrace(a))){ops.push([c,k,null]);n.retire++}continue}
  const o={...cur};let ch=0;for(const q of new Set([...Object.keys(a),...Object.keys(z)]))if(!pareil(a[q],z[q])&&pareil(cur[q],a[q])){o[q]=z[q]??null;ch=1}
  if(ch){ops.push([c,k,o]);n.complete++}
 }
 return {ops,n};
}
function saisieFusion(f){const n=f.n,l=[[n.boite,'carte à valider','cartes à valider'],[n.projets,'nouveau projet','nouveaux projets'],[n.idees,'idée','idées'],[n.taches,'chose à faire','choses à faire'],[n.autres,'autre ligne','autres lignes'],[n.complete,'fiche complétée','fiches complétées'],[n.retire,'ligne retirée'+(f.data.retrait?' : '+esc(f.data.retrait):''),'lignes retirées'+(f.data.retrait?' : '+esc(f.data.retrait):'')]].filter(x=>x[0]);
 return `<form id="f" novalidate>${tetef('Mettre à jour')}${l.length?`<p>${esc(f.data.mot||'Ce fichier apporte :')}</p><ul class="et">${l.map(x=>`<li>${pl(...x)}</li>`).join('')}</ul><p class="gris">Ce que tu as noté, changé ou supprimé toi-même ne bouge pas.</p>`:'<p>Tout ce que contient ce fichier est déjà dans ton cockpit.</p>'}${erreurP}<div class="actions"><button type="button" class="btn" data-act="fermer">${l.length?'Annuler':'Fermer'}</button>${l.length?'<button type="button" class="btn plein" data-act="fusionner">Mettre à jour</button>':''}</div></form>`}
const saisieHistoire=()=>{const l=journal();return `<form id="f" novalidate>${tetef('Revenir sur un changement')}${l.length?`<ul class="liste">${l.map((q,i)=>{const d=new Date(q.le),ok=annulable(q);return `<li><span class="corpsl"><b>${esc(q.texte)}</b><small>${maj1(quand(Vie.iso(d)).replace(/^le /,''))}, ${d.getHours()} h ${p2(d.getMinutes())}${ok?'':', a rebougé depuis'}</small></span>${ok?`<button type="button" class="btn" data-act="revenir" data-i="${i}">Annuler</button>`:''}</li>`}).join('')}</ul>`:'<p class="gris">Rien pour l’instant. Ce que tu notes apparaîtra ici, avec un bouton pour l’annuler.</p>'}</form>`};

/* Les fiches simples se décrivent ici : [nom, étiquette, genre de champ, options] ; une liste de deux se met côte à côte */
const FICHES={
 taches:{t:['Nouvelle tâche','Tâche'],c:[['titre','Quoi','texte',{oblige:'Écris ce qu’il y a à faire.',long:1}],['crit','Criticité','crit'],[['date','Pour quand','date'],['freq','Revient','choix',{l:()=>FREQT}]],[['projet','Projet','projet'],['bien','Bien','bienseul']],['qui','Qui s’en occupe','qui'],['note','Note','texte',{long:1}]]},
 projets:{t:['Nouveau projet','Projet'],c:[['nom','Nom','texte',{oblige:'Donne un nom à ce projet.',max:40}],['but','Le but, en une phrase','texte'],[['jour','La date','date'],['retour','La fin','date']],['budget','Budget (€)','nombre',{ph:'facultatif'}],['domaine','Domaine','domaine'],['icone','Dessin','icone'],[['cible','Somme à réunir (€)','nombre',{ph:'facultatif'}],['parMois','Par mois (€)','nombre',{ph:'facultatif'}]],['mis','Déjà de côté (€)','nombre',{ph:'facultatif',aide:'Si un compte est relié à ce projet, c’est lui qui compte.'}],['forme','Sur sa page','choix',{l:()=>[['','Rien de plus'],['maison','Une maison qui se construit avec la somme']]}]]},
 papiers:{t:['Nouveau papier','Papier'],c:[['nom','Nom','texte',{oblige:'Donne un nom à ce papier.'}],[['fin','Valable jusqu’au','date'],['prevenir','Me prévenir','choix',{l:()=>[[0,'Non'],[30,'1 mois avant'],[60,'2 mois avant'],[90,'3 mois avant']]}]],['ou','Où est l’original','texte',{ph:'Tiroir du bureau'}],['bien','Pour','bien'],['note','Note','texte'],['fichier','Photo ou PDF','fichier']]},
 comptes:{t:['Nouveau compte','Compte'],c:[['nom','Nom','texte',{oblige:'Donne un nom à ce compte.',ph:'Compte courant'}],[['solde','Solde','nombre',{oblige:'Écris le solde.',zero:1}],['devise','Monnaie','choix',{l:()=>[['€','Euros'],['D','Dinars']]}]],['projet','Compte pour','projet'],['dette','Type','choix',{l:()=>[['','Argent que tu as'],['1','Dette ou crédit à rembourser']]}]]},
 mensuel:{t:['Ce qui revient','Ce qui revient'],c:[['nom','Nom','texte',{oblige:'Donne un nom à cette ligne.',ph:'Loyer, salaire, abonnement'}],['sens','Sens','puces',{l:()=>[['depense','Sort'],['entree','Rentre']]}],[['montant','Montant','nombre',{oblige:'Écris un montant.'}],['devise','Monnaie','choix',{l:()=>[['€','Euros'],['D','Dinars']]}]],['freq','Revient','choix',{l:()=>[[1,'Tous les mois'],[3,'Tous les 3 mois'],[12,'Tous les ans']]}]]}
};
const DIT_CRIT=['Peut attendre. Elle remonte sur l’accueil le jour même.','Autre chose est bloqué en attendant. Elle remonte une semaine avant.','Amende ou argent perdu. Elle remonte trois semaines avant, tout en haut.'];
function champ([n,e,g,o={}],v){const i='x-'+n,x=v[n]??'';let h;
 if(g==='puces')return `<fieldset><legend>${e}</legend>${puces(n,o.l(),x)}</fieldset>`;
 if(g==='crit'){const c=v.crit===undefined||v.crit===null||v.crit===''?Vie.critTexte(v.titre):+v.crit;return `<fieldset class="crits"><legend>${e}</legend>${puces('crit',CRIT.map((q,i)=>[String(i),q]),String(c))}<p class="gris petit" id="critdit">${DIT_CRIT[c]}</p></fieldset>`}
 if(g==='qui')return `<label class="champ"><span>${e}</span><input id="${i}" name="qui" list="lqui" autocomplete="off" maxlength="40" placeholder="Toi" value="${esc(x)}"><datalist id="lqui">${gens().map(q=>`<option value="${esc(q)}">`).join('')}</datalist></label>`;
 if(g==='domaine')return `<fieldset><legend>${e}</legend><div class="puces doms">${Object.entries(DOMAINES).map(([k,n],i)=>`<label class="d-${k}"><input type="radio" name="domaine" id="dom-${i}" value="${k}"${k===(x||domDe({nom:v.nom,but:v.but}))?' checked':''}><span>${n}</span></label>`).join('')}</div></fieldset>`;
 if(g==='icone')return `<fieldset><legend>${e}</legend><div class="icos d-${domDe({domaine:v.domaine,nom:v.nom,but:v.but})}">${Object.keys(ICONES).map(k=>`<label><input type="radio" name="icone" value="${k}" aria-label="${k}"${k===(x||icoDe({nom:v.nom,but:v.but}))?' checked':''}><span>${dessinIco(k)}</span></label>`).join('')}</div></fieldset>`;
 if(g==='choix')h=`<select id="${i}" name="${n}">${opt(o.l(),x)}</select>`;
 else if(g==='projet')h=`<select id="${i}" name="${n}">${opt([['','Aucun'],...S.projets.filter(p=>p.etat==='cours'||p.id===x).map(p=>[p.id,p.nom])],x)}</select>`;
 else if(g==='bienseul')h=`<select id="${i}" name="${n}">${opt([['','Aucun'],...S.biens.map(b=>[b.id,b.nom])],x)}</select>`;
 else if(g==='bien')h=`<select id="${i}" name="${n}">${opt([['','Général'],['FR','France'],...S.biens.map(b=>[b.id,b.nom])],x)}</select>`;
 else if(g==='fichier')h=`${x?`<span class="piece"><img data-src="${esc(x)}" data-act="agrandir" alt="Aperçu du papier"><button type="button" class="btn" data-act="agrandir">Agrandir</button><button type="button" class="btn" data-act="envoyer">Partager</button></span>`:''}${as?`<input type="file" id="${i}" accept="image/*,application/pdf">`:x?'':'<em>Le dépôt de fichiers n’est pas disponible ici.</em>'}`;
 else if(o.long)h=`<textarea id="${i}" name="${n}" class="pousse" rows="1" autocomplete="off" enterkeyhint="done" maxlength="${o.max||140}">${esc(x)}</textarea>`;
 else h=`<input id="${i}" name="${n}" ${g==='date'?'type="date"':g==='nombre'?'inputmode="decimal"':''} autocomplete="off" maxlength="${o.max||140}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} value="${esc(x)}">`;
 return `<label class="champ"><span>${e}</span>${h}${o.aide?`<em>${o.aide}</em>`:''}</label>`}
function saisieFiche(f){const d=FICHES[f.genre],t=f.genre==='taches'&&f.id&&S.taches.find(x=>x.id===f.id),r=t&&remplirDe(t);return `<form id="f" novalidate>${tetef(d.t[f.id?1:0])}${r?`<button type="button" class="btn large" style="margin:0" data-act="faire" data-id="${esc(f.id)}">${r.nom}</button>`:''}${t?.fait&&t.rep?`<div class="encart"><h3>Ta réponse</h3><p>${joli(t.rep)}</p></div>`:''}${d.c.map(c=>Array.isArray(c[0])?`<div class="cote">${c.map(q=>champ(q,f.v)).join('')}</div>`:champ(c,f.v)).join('')}${t?'<div class="liensT"><button type="button" class="lien" data-act="envoietache">Envoyer par message</button><button type="button" class="lien rose" data-act="supprimer">Supprimer</button></div>':''}${erreurP}<div class="actions">${t?`<button type="button" class="btn finir" data-act="fichefait">${t.fait?'Remettre à faire':`${coche}C’est fait`}</button>`:f.id?'<button type="button" class="btn" data-act="supprimer">Supprimer</button>':''}<button class="btn plein">Enregistrer</button></div></form>`}
async function validerFiche(f){
 const v=f.v,g=f.genre,plats=FICHES[g].c.flatMap(c=>Array.isArray(c[0])?c:[c]),o=f.id?avant(g,f.id):{};
 for(const [n,,t,q={}] of plats){const x=typeof v[n]==='string'?(q.long?v[n].replace(/\s*\n\s*/g,' '):v[n]).trim():v[n];
  if(t==='nombre'){const y=x===''||x===undefined||x===null?null:nombre(x);if(y!==null&&!(y>=0)||q.oblige&&(y===null||!q.zero&&!(y>0)))return erreur(q.oblige||'Écris un nombre.','x-'+n);o[n]=y}
  else if(t!=='fichier'){if(q.oblige&&!x)return erreur(q.oblige,'x-'+n);o[n]=x??''}}
 if(g==='projets'&&o.retour&&(!o.jour||o.retour<o.jour))return erreur('La fin vient après le début.','x-retour');
 const i=f.id||id(),ops=[];let dit;
 if(g==='taches'){Object.assign(o,{freq:+o.freq||0,crit:+o.crit||0});if(!o.qui)delete o.qui;let n=f.id?o:tacheNeuve(o);const deja=!!n.fait;if(f.fini)n=deja?{...n,fait:''}:finTache(n,auj());ops.push([g,i,n],n.projet&&toucher(n.projet),f.fini&&!deja&&finSuivi('t:'+i));dit=!f.fini?'Noté.':deja?'Remis à faire.':n.freq?`Fait. Prochaine fois : ${quand(n.date)}.`:'Fait.'}
 if(g==='projets'){Object.assign(o,{etat:o.etat||f.etat||'cours',ordre:o.ordre||Date.now(),touche:auj()});ops.push([g,i,o]);dit=`${o.nom} enregistré.`}
 if(g==='comptes'){const d=!!o.dette;Object.assign(o,{dette:d,maj:auj(),ordre:o.ordre||Date.now()});ops.push([g,i,o],releveAvec({[i]:o}));dit=`${o.nom} enregistré.`}
 if(g==='mensuel'){o.freq=+o.freq||1;ops.push([g,i,o]);dit=`${o.nom} enregistré.`}
 if(g==='papiers'){const prev=+o.prevenir||0;delete o.prevenir;o.fichier=o.fichier||f.v.fichier||'';o.type=o.type||f.v.type||'';
  if(f.blob){const z=$('f').querySelector('.plein');z.textContent='Envoi du fichier…';z.disabled=true;try{const r=await as.upload(f.blob);o.fichier=r.id;o.type=r.contentType}catch(e){z.disabled=false;z.textContent='Enregistrer';return erreur(e.code==='too_large'?'Ce fichier est trop lourd (32 Mo au plus).':'Le fichier n’est pas parti. Réessaie, ou enregistre sans lui.','x-fichier')}}
  ops.push(...opsPapier(i,o,prev));if(f.id&&!(o.fin&&prev))if(S.taches.some(t=>t.id==='fin-'+i))ops.push(['taches','fin-'+i,null]);dit=`${o.nom} rangé.`}
 if(f.boite)ops.push(['boite',f.boite,null]);
 fermer();ecrire(ops,dit);
}
const releveAvec=ch=>{const l=[...S.comptes.filter(c=>!(c.id in ch)),...Object.values(ch).filter(Boolean)];return ['releves',auj(),{total:Math.round(l.reduce((s,c)=>s+enE(c.solde,c.devise)*(c.dette?-1:1),0)*100)/100}]};
const saisieSoldes=f=>`<form id="f" novalidate>${tetef('Tes soldes')}<p class="gris">Recopie ce que tu lis sur tes applis, et c’est à jour.</p>${S.comptes.map(c=>`<label class="champ"><span>${esc(c.nom)} (${esc(c.devise)})</span><input id="s-${esc(c.id)}" name="${esc(c.id)}" inputmode="decimal" autocomplete="off" value="${esc(f.v[c.id])}"></label>`).join('')}${erreurP}<div class="actions"><button class="btn plein">Enregistrer</button></div></form>`;

/* Dépose : une phrase, une photo, un PDF, ou un fichier préparé ailleurs. Claude lit, l'utilisateur valide */
function saisieDepot(f){
 const l=f.ids?S.boite.filter(b=>f.ids.includes(b.id)):[];
 if(f.ids)return `<form id="f" novalidate>${tetef(!l.length?'C’est rangé':f.tout?`${l.length} à valider`:l.length>1?`J’ai compris ${l.length} choses`:'J’ai compris ça')}${f.note?`<p class="gris">${esc(f.note)}</p>`:''}${l.map(b=>carte(b)).join('')}<div class="actions">${f.tout&&l.length?'<button type="button" class="btn" style="flex:1" data-act="fermer">Fermer</button>':l.length>1?'<button type="button" class="btn plein" data-act="toutgarder">Tout garder</button>':l.length?'':'<button type="button" class="btn" data-act="encore">Déposer autre chose</button><button type="button" class="btn plein" data-act="fermer">Fermer</button>'}</div></form>`;
 return `<form id="f" novalidate>${tetef('Écris comme un message')}
 <textarea id="depot" name="texte" rows="4" autocomplete="off" placeholder="${f.copie?'Colle ici la réponse de ton IA':'Payé 60 € de courses&#10;Préparer les vacances de février&#10;Anniversaire de Karim le 12 mars'}" aria-label="Ce que tu veux ranger"${f.lit?' disabled':''}>${esc(f.v.texte)}</textarea>
 ${f.fichiers?.length?`<div class="pieces">${f.fichiers.map((x,i)=>`<span class="piece">${x.url?`<img src="${x.url}" alt="">`:''}<b>${esc(x.nom)}</b><button type="button" class="fermer" data-act="otefichier" data-i="${i}" aria-label="Retirer ${esc(x.nom)}">${croix}</button></span>`).join('')}</div>`:''}
 ${erreurP}<div class="actions"><label class="btn fich"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l1.500-2.500h7L17 8h4v11H3z"/><circle cx="12" cy="13" r="3.500"/></svg>Photo ou fichier<input type="file" id="fdepot" multiple accept="image/*,application/pdf,.json,application/json"${f.lit?' disabled':''}></label><button class="btn plein"${f.lit?' disabled':''}>${f.lit?'Je lis…':'Ranger'}</button></div>
 ${f.lit?'<p class="gris petit" role="status">Quelques secondes. Rien n’est rangé sans ton accord.</p>':`<div class="directs"><span class="gris">Ou directement :</span>${[['dtache','Tâche'],['dloyer','Loyer'],['dmvt','Dépense'],['dpapier','Papier'],['idee','Idée']].map(([a,n])=>`<button type="button" class="lien" data-act="${a}">${n}</button>`).join('')}</div><button type="button" class="mon-ia" data-act="monia"><i class="rond">${ASTRE}</i><span><b>Demander à ton IA</b><small>${f.copie?'C’est copié. Colle-le chez elle, puis colle sa réponse ici':'Elle te connaît déjà : copie ce texte, elle remplit ton ciel'}</small></span>${f.copie?coche:chevron}</button>`}</form>`;
}
const image=(f,cote,q=.82)=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,cote/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):ko(),'image/jpeg',q)};i.onerror=()=>{URL.revokeObjectURL(u);ko()};i.src=u});
async function prendre(fs){const f=S.form;f.fichiers??=[];releve();
 for(const x of [...fs].slice(0,6)){
  if(/json/.test(x.type)||/\.json$/i.test(x.name)){let d=null;try{d=JSON.parse(await x.text())}catch{}if(d?.cockpit)return charger(d);f.fichiers.push({nom:x.name,json:await x.text()});continue}
  try{if(x.type==='application/pdf'){const o={nom:x.name,blob:x,type:x.type};f.fichiers.push(o);dessineForm();}
   else{const b=await image(x,1800);f.fichiers.push({nom:x.name||'Photo',blob:b,type:'image/jpeg',url:URL.createObjectURL(b)})}}
  catch{toast(`${x.name} : je n’arrive pas à l’ouvrir.`)}}
 if(S.form===f)dessineForm();
}
function propre(x){ // ne garde que ce que la page connaît
 if(!x||!GENRES[x.genre])return null;const dt=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&!Number.isNaN(+jourDe(s))?s:'',g=x.genre,t=String(x.titre||x.nom||'').trim().slice(0,120),n=s=>Vie.plat(String(s||'').trim());
 const bien=x.bien==='FR'||n(x.bien)==='france'?'FR':(S.biens.find(b=>b.id===x.bien||n(b.nom)===n(x.bien))?.id||''),mt=+x.montant>0?+x.montant:null,dev=/€|eur/i.test(x.devise||'')?'€':'D',fq=[-7,0,1,2,3,6,12].includes(+x.freq)?+x.freq:0,o={genre:g,titre:t};
 if(g==='loyer'){if(!bien||bien==='FR')return null;o.mois=/^\d{4}-\d\d$/.test(x.mois||'')?x.mois:(dt(x.date)||auj()).slice(0,7);Object.assign(o,{bien,montant:mt,devise:'D',date:dt(x.date)||auj(),titre:'Loyer '+nomBien(bien)})}
 else if(!t&&g!=='depense'&&g!=='entree')return null;
 else if(g==='tache')Object.assign(o,{date:dt(x.date),bien:bien==='FR'?'':bien,projet:S.projets.find(p=>p.id===x.projet||n(p.nom)===n(x.projet))?.id||'',freq:fq,note:String(x.note||'').slice(0,140),...(x.crit===undefined||x.crit===null?{}:{crit:Math.max(0,Math.min(2,Math.round(+x.crit)||0))}),...(x.qui?{qui:String(x.qui).slice(0,40)}:{})});
 else if(g==='papier')Object.assign(o,{fin:dt(x.fin),bien,ou:String(x.ou||'').slice(0,80),prevenir:x.prevenir===undefined?60:+x.prevenir||0});
 else if(g==='fete')Object.assign(o,{jour:/^\d\d-\d\d$/.test(x.jour||'')?x.jour:'',annee:+x.annee>1899&&+x.annee<=+auj().slice(0,4)?+x.annee:null});
 else if(g==='cadeau'){if(!x.pour)return null;o.pour=String(x.pour).slice(0,40)}
 else if(g==='projet')Object.assign(o,{...(dt(x.jour)?{jour:x.jour}:{}),...(dt(x.retour)?{retour:x.retour}:{}),...(+x.budget>0?{budget:+x.budget}:{}),...(x.modele?{modele:String(x.modele)}:{}),but:String(x.but||'').slice(0,140),etapes:(Array.isArray(x.etapes)?x.etapes:[]).slice(0,12).map(e=>e&&typeof e==='object'&&!Array.isArray(e)?[String(e.titre||e.t||'').slice(0,120),dt(e.date),e.fait?1:0]:String(e).slice(0,120)).filter(e=>Array.isArray(e)?e[0]:e),etat:x.etat==='pause'?'pause':'cours'});
 else if(g==='idee')o.but=String(x.but||'').slice(0,140);
 else if(g==='mensuel'){if(!mt)return null;Object.assign(o,{montant:mt,devise:dev,sens:x.sens==='entree'?'entree':'depense',freq:[1,3,12].includes(+x.freq)?+x.freq:1})}
 else{if(!mt&&g!=='avenir')return null;Object.assign(o,{montant:mt,devise:dev,date:dt(x.date)||(g==='avenir'?plusJours(auj(),30):auj()),bien,cat:[...DEPENSES,...DEPENSES_FR].includes(x.cat)?x.cat:'Autre',freq:g==='avenir'?Math.max(0,fq):0,titre:t||x.cat||''})}
 for(const k of ['pourquoi','source','domaine','icone'])if(x[k])o[k]=String(x[k]).slice(0,200);return o;
}
/* Une réponse d'IA collée telle quelle : on prend le tableau, avec ou sans ce qu'elle a écrit autour. Ce n'est que du texte : propre() trie, et rien n'entre sans un oui */
function reponseIA(t){const a=t.indexOf('['),z=t.lastIndexOf(']');if(a<0||z<a||!/"genre"/.test(t))return null;const lit=x=>{try{const o=JSON.parse(x);return Array.isArray(o)?o.filter(i=>i&&typeof i==='object'):null}catch{return null}},x=t.slice(a,z+1);return lit(x)||lit(x.replace(/[\u201c\u201d]/g,'"').replace(/,\s*([\]}])/g,'$1'))}
async function ranger(){
 releve();const f=S.form,txt=(f.v.texte||'').trim(),fs=f.fichiers||[];if(!txt&&!fs.length)return erreur('Écris quelque chose, ou ajoute une photo.','depot');
 if(!db)return erreur('Le cockpit n’est pas encore ouvert. Réessaie dans un instant.','depot');
 f.lit=1;dessineForm();let items=[],note='';
 for(const x of fs)if(x.json){try{const o=JSON.parse(x.json);items.push(...(Array.isArray(o)?o:o.items||[]).slice(0,60).map(i=>({source:'fichier',...i})))}catch{note='Un fichier n’est pas lisible.'}}
 const docs=fs.filter(x=>x.blob),colle=reponseIA(txt);if(colle)items.push(...colle.slice(0,60).reverse()); // la première ligne sera la première carte
 if(txt&&!colle||docs.length){
  const lu=txt&&!colle?Vie.lire(txt,auj(),S.biens,S.projets.filter(p=>p.etat==='cours')):[];
  if(lu.length===1&&lu[0].genre==='projet'&&!docs.length&&!items.length)return ouvreLance(lu[0],{phrase:maj1(txt)});
  if(docs.length===1&&lu.length===1&&lu[0].genre!=='tache'&&lu[0].genre!=='mensuel')lu[0].doc=docs[0];else if(!note&&docs.length)note='Donne un nom à chaque papier, et une date limite s’il en a une.';
  for(const d of docs)if(!lu.some(q=>q.doc===d))lu.push({genre:'papier',titre:d.type==='application/pdf'?d.nom.replace(/\.pdf$/i,''):'Photo du '+date(auj()),doc:d});
  items.push(...lu)}
 const envoyes=new Map(),ops=[],ids=[];let rang=(S.boite[0]?.rang??0)-1;
 for(const q of items){const o=propre(q);if(!o)continue;
  if(q.doc&&as){if(!envoyes.has(q.doc))try{const r=await as.upload(q.doc.blob);envoyes.set(q.doc,r)}catch{envoyes.set(q.doc,null);note='Le fichier n’a pas pu être gardé, mais la ligne est prête.'}
   const r=envoyes.get(q.doc);if(r)Object.assign(o,{fichier:r.id,type:r.contentType})}
  const i=id();ids.push(i);ops.push(['boite',i,{source:'depot',...o,rang:rang--}])}
 if(!ops.length){f.lit=0;if(S.form===f){dessineForm();erreur(note||(/"genre"/.test(txt)?'Je n’arrive pas à lire cette réponse. Copie-la en entier, du premier crochet au dernier.':'Je n’ai rien reconnu à ranger. Précise un peu, ou choisis directement ci-dessous.'),'depot')}return}
 if(!(await ecrire(ops))){f.lit=0;if(S.form===f)dessineForm();return}
 Object.assign(f,{lit:0,ids,note,v:{texte:''},fichiers:[]});if(S.form===f)dessineForm();else toast(`${pl(ids.length,'chose','choses')} à valider.`);
}

/* Le point de la semaine */
const enRetard=()=>{const j=auj();return Vie.focus(tout(),j).filter(i=>i.tard)};
function etapesPoint(){const l=[];if(S.boite.length)l.push('trier');if(enRetard().length)l.push('retard');if(S.projets.some(p=>p.etat==='cours'&&!suivante(p)))l.push('projets');const m=S.comptes.map(c=>c.maj||'').sort()[0];if(S.comptes.length&&(!m||ecart(m,auj())>27))l.push('soldes');l.push('semaine');return l}
function saisiePoint(f){
 let e=f.fait?'fin':etapesPoint().find(x=>!f.vu.includes(x))||'semaine';f.ou=e;const N={trier:'Trier',retard:'Rattraper',projets:'Relancer',soldes:'Compter',semaine:'Choisir',fin:'C’est en ordre'},sem=lundi(jourDe(auj()).getDay()===0?plusJours(auj(),1):auj());let h='';
 const suite=(t='Suite')=>`<div class="actions"><button type="button" class="btn plein" data-act="psuite">${t}</button></div>`;
 if(e==='trier')h=`<p class="gris">${pl(S.boite.length,'carte attend','cartes attendent')} ta réponse.</p>${carte(S.boite[0])}<button type="button" class="lien" data-act="psuite">Je trierai plus tard</button>`;
 if(e==='retard')h=`<p class="gris">Fait, reporté à cette semaine, ou abandonné : tout est permis.</p><ul class="liste ret">${enRetard().map(i=>{const x=i.x,t=i.k==='tache',pi=i.k==='piece',c=pi?clePiece(x):cleDu(x);if(!t&&!pi&&i.k!=='du')return `<li><div class="corpsl"><b>${esc(nomC(i))}</b><small class="rose">${quandL(i)}</small></div><span class="trois"><button type="button" class="btn plein" data-act="ouvre" ${attr(i.cle)}>Voir</button></span></li>`;return `<li><div class="corpsl"><b>${esc(pi?x.action:t?x.titre:titre(x))}</b><small class="rose">${maj1(quand(i.q).replace(/^le /,''))}</small></div><span class="trois"><button type="button" class="btn plein" data-act="${pi?'piece':t?'fait':x.loi?'taxe':'payer'}" ${c}>${pi?'Je l’ai':t?'Fait':'Payé'}</button>${x.pot||x.loi||pi?'':`<button type="button" class="btn" data-act="reporter" data-c="${t?'taches':'echeances'}" ${c}>Reporter</button><button type="button" class="btn" data-act="laisser" data-c="${t?'taches':'echeances'}" ${c}>Laisser</button>`}</span></li>`}).join('')}</ul>${suite()}`;
 if(e==='projets'){const p=S.projets.find(p=>p.etat==='cours'&&!suivante(p));h=`<h3>${esc(p.nom)}</h3><p class="gris">Quelle est la toute prochaine étape ? Une seule, faisable en une fois.</p><div class="ajoutl"><input id="petape" name="petape" data-id="${esc(p.id)}" autocomplete="off" maxlength="120" aria-label="Prochaine étape de ${esc(p.nom)}" value="${esc(f.v.petape||'')}"><button class="btn plein">Ajouter</button></div>${erreurP}<div class="actions"><button type="button" class="btn" data-act="etat" data-id="${esc(p.id)}" data-e="pause">Mettre en pause</button><button type="button" class="btn" data-act="psuite">Plus tard</button></div>`}
 if(e==='soldes')h=`<p class="gris">Tes soldes ont plus d’un mois. Une minute pour les recopier.</p><div class="actions"><button type="button" class="btn" data-act="psuite">Plus tard</button><button type="button" class="btn plein" data-act="soldes">Mettre à jour</button></div>`;
 if(e==='semaine'){const l=S.taches.filter(t=>!t.fait),ch=l.filter(t=>t.semaine===sem),pr=[...l].sort((a,b)=>(b.semaine===sem)-(a.semaine===sem)||(Vie.critDe(b)===2)-(Vie.critDe(a)===2)||((a.date||'9')<(b.date||'9')?-1:1)).filter(t=>t.semaine===sem||t.date&&ecart(auj(),t.date)<=14||Vie.critDe(t)===2||projetDe(t.projet)?.etat==='cours'&&suivante(projetDe(t.projet))===t||!projetDe(t.projet)).slice(0,12);
  h=l.length?`<p class="gris">Trois choses, pas plus. Elles t’attendront sur l’accueil.</p><ul class="choix">${pr.map(t=>`<li><button type="button" data-act="choisir" data-id="${esc(t.id)}" aria-pressed="${t.semaine===sem}"><span class="coche${t.semaine===sem?' oui':''}">${coche}</span><span><b>${esc(t.titre)}</b><small>${[Vie.critDe(t)===2?'<strong class="rose">Critique</strong>':'',esc([t.date?maj1(quand(t.date).replace(/^le /,'')):'',projetDe(t.projet)?.nom].filter(Boolean).join(', '))].filter(Boolean).join(', ')}</small></span></button></li>`).join('')}</ul>${suite(ch.length?`Ma semaine, c’est ça`:'Terminer')}`:`<p class="gris">Rien à choisir : ta liste est vide.</p>${suite('Terminer')}`}
 if(e==='fin'){const ch=S.taches.filter(t=>!t.fait&&t.semaine===sem),fs=S.taches.filter(t=>t.fait&&ecart(t.fait,auj())<7).length;h=`<p class="gros moyen">${ch.length?pl(ch.length,'chose cette semaine','choses cette semaine'):'Rien d’urgent'}</p><p class="gris">${fs?`${pl(fs,'chose faite','choses faites')} ces sept derniers jours. `:''}Le reste est noté, il peut attendre. À dimanche.</p>${S.reg.copie!==auj()?'<p>Dernière chose : garde une copie de secours.</p><div class="actions"><button type="button" class="btn plein" data-act="sauver">Faire une copie</button></div>':''}<div class="actions"><button type="button" class="btn${S.reg.copie!==auj()?'':' plein'}" style="flex:1" data-act="fermer">Fermer</button></div>`}
 return `<form id="f" novalidate>${tetef(N[e])}${h}</form>`;
}
/* Chercher partout */
function saisieCherche(f){return `<form id="f" novalidate>${tetef('Chercher')}<input id="q" name="q" type="text" enterkeyhint="search" autocomplete="off" placeholder="${esc(essais()[0]||'Plombier, bail, assurance…')}" aria-label="Chercher ou poser une question" value="${esc(f.v.q)}"><div id="trouve">${resultats(f.v.q)}</div></form>`}
/* D'abord la réponse, s'il y en a une, puis ce qui porte ces mots */
function resultats(q){q=(q||'').trim();if(q.length<2)return blocEssais();const r=blocReponse(q),l=trouver(q);return r+(l?(r?'<h3 class="aussi">Trouvé aussi</h3>':'')+l:r?'':'<p class="gris">Rien trouvé.</p>')}
function trouver(q){q=Vie.plat(q);const m=motsUtiles(q);
 const T=(...x)=>{const s=Vie.plat(x.join(' '));return s.includes(q)||m.length>0&&m.every(w=>s.includes(w))},l=[...S.biens.filter(b=>T(b.nom,b.locataire||'',b.note||'')).map(b=>['bien',b.id,b.nom,'Bien'+(b.locataire?', '+b.locataire:'')]),...papiersVus().filter(p=>T(p.nom,p.ou,p.note,nomBien(p.bien))).map(p=>[(p.projet||p.voiture||p.mvt||p.piece==='edl')&&p.fichier?'voir':'papier',p.id,p.nom,'Papier'+(p.ou?', original : '+p.ou:'')]),...S.taches.filter(t=>T(t.titre,t.note,t.qui||'',t.rep||'')).sort((a,b)=>!!a.fait-!!b.fait).map(t=>['tache',t.id,t.titre,t.fait?(t.rep?t.rep+'. ':'')+'Fait le '+date(t.fait):'À faire'+(t.date?', '+quand(t.date):'')]),...S.projets.filter(p=>T(p.nom,p.but)).map(p=>['projet',p.id,p.nom,{cours:'Projet',pause:'Projet en pause',idee:'Idée',fini:'Projet terminé'}[p.etat]]),
  ...S.ech.filter(e=>T(titre(e),e.cat,nomBien(e.bien))).map(e=>['ech',e.id,titre(e),'À payer '+quand(e.date)+(e.montant?', '+montantDe(e):'')]),...S.tous.filter(x=>T(titre(x),x.cat,nomBien(x.pays==='FR'?'FR':x.bien))).sort((a,b)=>a.date<b.date?1:-1).map(x=>['mvt',x.id,titre(x),`${x.type==='entree'?'+':'−'}${montantDe(x)}, ${date(x.date,1)}`]),...S.fetes.filter(f=>T(f.nom,f.idees||'')).map(f=>['fete',f.id,f.nom,'Anniversaire'+(f.jour?', '+jourFete(f.jour):'')]),...S.voitures.filter(v=>T(v.nom,v.assureur||'',v.note||'','voiture')).map(v=>['pageauto',v.id,v.nom,'Voiture']),...S.compteurs.filter(c=>T(c.nom,'compteur',nomBien(c.lieu))).map(c=>['relever',c.id,c.nom,'Compteur'+(bienDe(c.lieu)?', '+bienDe(c.lieu).nom:'')]),...S.litiges.filter(x=>T(x.nom,x.qui||'',x.but||'','litige',nomBien(x.bien))).map(x=>['litige',x.id,x.nom,(x.etat==='fini'?'Litige réglé':'Litige en cours')+(bienDe(x.bien)?', '+bienDe(x.bien).nom:'')]),...S.faits.filter(x=>!x.avec&&T(x.texte)).map(x=>['mfait',x.id,x.texte.slice(0,80),date(x.jour,1)+(litigeDe(x.litige)?', '+litigeDe(x.litige).nom:'')]),...S.comptes.filter(c=>T(c.nom)).map(c=>['compte',c.id,c.nom,brut(c.solde,c.devise)]),...S.mensuel.filter(c=>T(c.nom)).map(c=>['mensuel',c.id,c.nom,brut(c.montant,c.devise)+', '+freqDit(c.freq||1)])];
 return l.length?`<ul class="liste">${l.slice(0,30).map(([a,i,t,s])=>`<li><button type="button" class="corpsl" data-act="${a}" data-id="${esc(i)}"><b>${esc(t)}</b><small>${esc(s)}</small></button></li>`).join('')}</ul>${l.length>30?`<p class="gris petit">Et ${l.length-30} autres : précise ta recherche.</p>`:''}`:''}

/* Ouvrir, dessiner, relever, fermer */
Object.assign(VALIDE,VALIDEB,VALIDED,VALIDEE,VALIDEF);const DESSIN={mvt:saisie,...DESSINB,...DESSINC,...DESSIND,...DESSINE,...DESSINF,fusion:saisieFusion,histoire:saisieHistoire,reg:saisieReg,depot:saisieDepot,point:saisiePoint,cherche:saisieCherche,soldes:saisieSoldes,recharge:saisieRecharge};
const auDoigt=()=>matchMedia('(pointer:coarse)').matches;
function ouvrir(f){if(!feuille.open&&performance.now()-(zt.vu||0)>400)toast('');S.form=f;dessineForm();feuille.scrollTop=0;if(!feuille.open){feuille.tabIndex=-1;feuille.showModal();feuille.focus()}const c=f.genre==='mvt'&&f.mode==='nouveau'&&f.v.bien!==undefined?'montant':f.genre==='nloyer'?'nmontant':f.genre==='depot'?'depot':f.genre==='cherche'?'q':f.genre==='releve'?'rvaleur':f.genre==='fete'&&!f.id?'fnom':f.genre==='auto'&&!f.id?'vnom':f.genre==='litige'&&!f.id?'gnom':f.genre==='somme'?'scible':f.genre==='reponse'&&!f.l.length?'rtexte':FICHES[f.genre]&&!f.id?'x-'+FICHES[f.genre].c[0][0]:'';if(c&&(c==='q'||!auDoigt()))$(c)?.focus()} // au doigt, le clavier attend qu'on touche la case
const liens=new Map(),lien=async i=>{if(!liens.has(i)){const b=await claude.fichier(i).catch(()=>null);liens.set(i,{b,u:b?URL.createObjectURL(b):''})}return liens.get(i)}; // chargé dès l'ouverture de la fiche, pour que le toucher suffise à l'ouvrir
const poseLiens=()=>{const i=S.form?.v?.fichier;if(i)lien(i).then(l=>{const e=feuille.querySelector('[data-src]');if(!e)return;const sans=()=>{const z=e.closest('.piece');z.querySelector('button[data-act=agrandir]')?.remove();if(!l.u)z.replaceChildren('Fichier introuvable');else e.replaceWith(Object.assign(document.createElement('b'),{textContent:'PDF'}))};e.onerror=sans;l.u?e.src=l.u:sans()});feuille.querySelectorAll('[data-vig]').forEach(e=>lien(e.dataset.vig).then(l=>{if(l.u)e.src=l.u}))},tactile=()=>matchMedia('(pointer:coarse)').matches;
function dessineForm(){const f=S.form,a=document.activeElement,i=feuille.contains(a)&&a.id;feuille.dataset.g=f.genre;feuille.innerHTML=(DESSIN[f.genre]||saisieFiche)(f);if(f.tache)feuille.querySelector('form>.actions:last-child')?.insertAdjacentHTML('beforebegin',ditTache(f));if(feuille.open)feuille.append(zt);futur();poseLiens();posePad();hausse();if(i&&$(i)&&/INPUT|TEXTAREA/.test($(i).tagName)&&$(i).type!=='file')$(i).focus()}
/* Le commentaire s'agrandit avec ce qu'on écrit */
const hausse=()=>{for(const z of feuille.querySelectorAll('#tmot,.pousse')){z.style.height='auto';z.style.height=Math.min(200,z.scrollHeight+2)+'px'}};
function releve(){const f=S.form,form=$('f');if(f?.v&&form)for(const [k,x] of new FormData(form))if(typeof x==='string')f.v[k]=x}
function futur(){const f=S.form,z=$('futur');if(z)z.hidden=!(f.mode==='nouveau'&&f.v.date>auj())}
const erreur=(t,c)=>{const z=$('err');if(z){z.textContent=t;z.hidden=false}$(c)?.focus()};
const fermer=()=>{if(S.form?.genre==='tuile')sauveMot(S.form);S.form=null;document.body.append(zt);if(feuille.open)feuille.close()};
const vierge=p=>({type:'depense',montant:'',devise:p?.bien==='FR'?'€':'D',bien:undefined,cat:'Travaux',date:auj(),freq:0,note:'',...p});
const enSaisie=x=>vierge({...x,bien:x.pays==='FR'?'FR':x.bien||'',montant:x.montant?nf2.format(x.montant):'',devise:x.pays==='FR'?'€':'D'});
const fiche=(g,x,plus)=>({genre:g,id:x?.id,v:x?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,typeof v==='number'&&!['freq','rang','ordre'].includes(k)?nf2.format(v):v===null?'':v===true?'1':v===false?'':v])):{},...plus});

function valider(){
 releve();const f=S.form,v=f.v;
 if(f.genre==='depot')return f.ids?0:ranger();
 if(f.genre==='cherche')return void document.activeElement?.blur();
 if(f.genre==='point'){if(f.ou==='projets'){const c=$('petape'),t=(v.petape||'').trim();if(!t)return erreur('Écris la prochaine étape, ou mets le projet en pause.','petape');const p=c.dataset.id;v.petape='';c.value='';return void ecrire([['taches',id(),tacheNeuve({titre:t,projet:p})],toucher(p)])}return}
 if(VALIDE[f.genre])return avecTache(f,VALIDE[f.genre]);
 if(FICHES[f.genre])return avecTache(f,validerFiche);
 if(f.genre==='soldes'){const ch={},ops=[];for(const c of S.comptes){const n=nombre(v[c.id]);if(Number.isNaN(n))return erreur(`Écris le solde de ${c.nom}.`,'s-'+c.id);const {id:i,...o}=c;ch[i]={...o,solde:n,maj:auj()};ops.push(['comptes',i,ch[i]])}ops.push(releveAvec(ch));const r=f.retour;fermer();ecrire(ops,'Soldes à jour.');if(r)ouvrir(r);return}
 if(f.genre==='reg'){const x=nombre(v.taux);if(!(x>0))return erreur('Écris un taux, par exemple 3,33.','rtaux');S.devise=v.devise;garderL('devise',v.devise);fermer();return void reglage({taux:x,debut:v.debut,nom:(v.nom||'').trim()}).then(ok=>ok&&toast('Réglages enregistrés.'))}
 if(f.genre==='mvt')return validerMvt(f);
}
async function validerMvt(f){ // une dépense ou une entrée, avec sa facture
 const v=f.v;
 if(v.bien===undefined)return erreur('Choisis d’abord pour quoi : la France, un bien, ou la Tunisie en général.','bien-0');
 const fr=v.bien==='FR',mt=nombre(v.montant),plusTard=f.mode==='ech'||f.mode==='nouveau'&&v.date>auj();
 if(!(mt>0)&&!(plusTard&&String(v.montant).trim()===''))return erreur('Écris un montant, par exemple 120.','montant');
 if(!/^\d{4}-\d\d-\d\d$/.test(v.date))return erreur('Choisis une date.','fdate');
 const conv1=fr?(v.devise==='€'?mt:mt/S.reg.taux):v.devise==='€'?mt*S.reg.taux:mt,montant=mt>0?mil(conv1):null,note=(v.note||'').trim(),freq=+v.freq||0,fin=f.boite?[['boite',f.boite,null]]:[],b1=bienDe(v.bien);
 const base={type:v.type,cat:v.cat,bien:fr?'':v.bien||'',...(fr?{pays:'FR'}:{}),montant,date:v.date,note,...(projetDe(v.projet)?{projet:v.projet}:{}),...(v.voiture?{voiture:v.voiture}:{}),...(+v.km>0?{km:+v.km}:{}),...(!plusTard&&b1&&v.type==='depense'&&v.charge==='loc'?{charge:'loc'}:{}),...(!plusTard&&b1&&litigeDe(v.litige)?{litige:v.litige}:{})},dit=()=>base.pays==='FR'?brut(montant,'€'):brut(montant,'D'),lieu=fr?'France':bienDe(v.bien)?.nom;
 const p=await gardeP(f);if(!p)return;const i=f.mode==='mvt'?f.id:id(),fac=p.fichier&&['papiers',id(),{nom:`Facture, ${titre(base)}`,fin:'',ou:'',bien:fr?'FR':base.bien,note:'',fichier:p.fichier,type:p.type,jour:v.date,...(plusTard?{}:{mvt:i}),...(base.litige?{litige:base.litige}:{})}];
 if(plusTard){fermer();return void ecrire([['echeances',f.id||id(),{...base,freq}],fac,...fin],'Noté dans Ce qui arrive.')}
 const anc=f.mode==='mvt'&&S.tous.find(o=>o.id===f.id),x={...base,...(anc?.pot?{pot:anc.pot}:{}),...(anc?.taxe?{taxe:anc.taxe}:{}),...(anc?.rendu&&base.charge?{rendu:anc.rendu}:{})},ops=[['mouvements',i,x],fac,...fin];
 if(f.mode==='nouveau'&&freq)ops.push(['echeances',id(),{...base,freq,date:Vie.apres(v.date,freq,auj())}]);
 fermer();ecrire(ops,`${titre(x)}${lieu?`, ${lieu}`:''} : ${dit()} ${v.type==='entree'?'reçus':'notés'}.`);
}
const suiteEch=i=>{const e=avant('echeances',i);return ['echeances',i,e.freq?{...e,date:ajoutDate(e.date,e.freq)}:null]};
function modifierCarte(b){ // ouvre la fiche qui correspond, déjà remplie ; l'enregistrer retire la carte
 const g=b.genre,p={boite:b.id};
 if(g==='tache')return ouvrir(fiche('taches',null,{...p,v:{titre:b.titre,date:b.date||'',freq:b.freq||0,projet:b.projet||'',bien:b.bien||'',note:b.note||'',crit:b.crit??'',qui:b.qui||''}}));
 if(g==='fete'||g==='cadeau'){const f=feteDe(b.pour||b.titre),o=f||feteNeuve({nom:b.pour||b.titre,jour:b.jour||'',annee:b.annee||null});return ouvrir({genre:'fete',id:f?.id,...p,v:{nom:o.nom,j:(o.jour||b.jour||'').slice(3),m:(o.jour||b.jour||'').slice(0,2),annee:o.annee||'',avant:String(o.avant??Vie.AVANT_FETE),idees:g==='cadeau'?[...lignesDe(o.idees),b.titre].join('\n'):o.idees||''}})}
 if(g==='projet')return ouvreLance(b,p);
 if(g==='idee')return ouvrir(fiche('projets',null,{...p,etat:'idee',v:{nom:b.titre.slice(0,40),but:b.but||'',domaine:domDe(b),icone:icoDe(b)}}));
 if(g==='papier')return ouvrir(fiche('papiers',null,{...p,v:{nom:b.titre,fin:b.fin||'',prevenir:b.prevenir??60,ou:b.ou||'',bien:b.bien||'',note:'',fichier:b.fichier||'',type:b.type||''}}));
 if(g==='mensuel')return ouvrir(fiche('mensuel',null,{...p,v:{nom:b.titre,sens:b.sens||'depense',montant:nf2.format(b.montant),devise:b.devise||'€',freq:b.freq||1}}));
 if(g==='loyer')return ouvrir({genre:'loyer',...p,bien:b.bien,v:{mois:b.mois,montant:nf2.format(b.montant||attendu(bienDe(b.bien),b.mois)),date:b.date||auj(),surplus:'1'}});
 ouvrir({genre:'mvt',mode:'nouveau',...p,v:vierge({type:g==='entree'?'entree':'depense',cat:b.cat||'Autre',bien:b.bien||'',montant:b.montant?nf2.format(b.montant):'',devise:b.devise||'D',date:b.date||auj(),freq:b.freq||0,note:b.titre||''})});
}
