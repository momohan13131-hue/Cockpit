/* ---------- Le faire maintenant ----------
   Une tâche qui demande une information ouvre la fiche où cette information se range. On enregistre, et la tâche se coche avec.
   f.tache : la tâche que la fiche ouverte vient régler. Tout part dans la même écriture, donc « Annuler » défait les deux. */
const phraseDe=s=>' '+Vie.plat(s||'').replace(/[^a-z0-9]+/g,' ').trim()+' ';
/* Le bien dont parle une phrase : par son nom, ou par le petit nom qu'il portait au départ */
const surnom=b=>/^[a-z]{3,8}\d?$/.test(b.id)?b.id.replace(/(\d)$/,' $1'):'',bienCite=s=>{const t=phraseDe(s);return S.biens.filter(b=>t.includes(phraseDe(b.nom))||surnom(b)&&(t.includes(` ${surnom(b)} `)||t.includes(` ${b.id} `))).sort((x,y)=>y.nom.length-x.nom.length)[0]};
function remplirDe(t){ // ce que la tâche demande, ou rien
 if(!t||t.fait)return null;const r=Vie.remplir(t.titre);if(!r)return null;const b=bienDe(t.bien)||bienCite(t.titre),simple=()=>({f:'reponse',choix:r.choix,l:r.l||[]});let q=r;
 if(r.f==='piece'){const p=b&&piecesDe(b).filter(x=>x.piece===r.p&&!x.non).sort((x,y)=>x.ok-y.ok)[0];q=p?{f:'piece',b,p}:r.p==='ass'?{f:'papier',papier:'Assurance habitation'}:simple()}
 else if(r.f==='bail')q=b?{f:'bail',b}:simple();else if(r.f==='somme')q=projetDe(t.projet)?r:simple();
 q.nom=q.f==='reponse'?(q.choix?'Noter mon choix':'Noter la réponse'):'Le faire maintenant';q.court=q.f==='reponse'?(q.choix?'Choisir':'Répondre'):'Le faire';return q;
}
/* À quelle voiture on pense : celle qui est nommée, sinon celle du pays, sinon la seule */
function autoCitee(t,pays){const s=phraseDe(t.titre),n=S.voitures.find(v=>s.includes(phraseDe(v.nom)));if(n)return n.id;const p=pays||(domDe(projetDe(t.projet)||{})==='tunisie'?'TN':''),l=S.voitures.filter(v=>!p||(v.pays==='TN'?'TN':'FR')===p);return l.length===1?l[0].id:'_'}
const CHAMP_AUTO={ct:['Le prochain, avant le','Photo du procès-verbal','pvct'],assurance:['Assurée jusqu’au','Photo de l’attestation','av'],revision:['La prochaine, vers le']};
function saisieAutoFaire(f){const v=f.v,l=S.voitures,neuve=v.qui==='_',[q,ph]=CHAMP_AUTO[f.o];
 return `<form id="f" novalidate>${tetef(f.o==='assurance'?'Assurance de la voiture':AUTOS[f.o])}
 ${l.length?`<fieldset><legend>Quelle voiture</legend>${puces('qui',[...l.map(x=>[x.id,x.nom]),['_','Une autre']],v.qui)}</fieldset>`:''}
 ${neuve?`${champT('vnom','nom',v.nom,'Son nom','maxlength="30" placeholder="La voiture de Tunisie"')}<fieldset><legend>Elle est</legend>${puces('pays',[['FR','En France'],['TN','En Tunisie']],v.pays)}</fieldset>`:''}
 ${f.o==='assurance'?'<div class="cote">':''}<label class="champ"><span>${q}</span><input id="adate" name="date" type="date" value="${esc(v.date)}"></label>${f.o==='assurance'?champT('vassu','assureur',v.assureur,'Assureur','placeholder="facultatif"')+'</div>':''}
 ${ph?champPhoto(f,ph):''}${erreurP}<div class="actions"><button class="btn plein">Enregistrer</button></div></form>`}
/* Les factures qui reviennent, d'un coup. Celles qu'on laisse vides restent dans la tâche */
const RYTHME_FACT=n=>{const t=Vie.plat(n);return /steg|electri|\bgaz\b/.test(t)?2:/sonede|\beau\b/.test(t)?3:/assurance|impot|taxe/.test(t)?12:1};
const listeEt=l=>l.length>1?l.slice(0,-1).join(', ')+' et '+l.at(-1):l[0]||'';
function saisieFactures(f){const v=f.v;
 return `<form id="f" novalidate>${tetef('Ce qui revient')}<p class="gris">Une date suffit. Le montant peut attendre la prochaine facture.</p><label class="champ"><span>Pour</span><select id="fpour" name="bien">${opt([['','La Tunisie en général'],...S.biens.map(b=>[b.id,b.nom]),['FR','La France']],v.bien)}</select></label>
 ${f.l.map((n,i)=>`<div class="encart fact"><h3>${esc(n)}</h3><div class="cote"><label class="champ"><span>La prochaine, le</span><input id="fd${i}" name="d${i}" type="date" value="${esc(v['d'+i]||'')}"></label>${champT('fm'+i,'m'+i,v['m'+i]||'',`Montant (${v.bien==='FR'?'€':'D'})`,'inputmode="decimal" placeholder="facultatif"')}</div><label class="champ"><span>Revient</span><select id="fq${i}" name="q${i}">${opt(FREQ.slice(1),v['q'+i])}</select></label></div>`).join('')}
 ${erreurP}<div class="actions"><button class="btn plein">Enregistrer</button></div></form>`}
/* La somme à réunir, et la date où on y est */
const ditSomme=f=>{const v=f.v,c=nombre(v.cible),m=String(v.mis||'').trim()?nombre(v.mis):0,p=nombre(v.parMois);if(!(c>0))return 'Écris la somme, et tu verras quand elle est réunie.';const o=Vie.objectif(c,m,p,auj());return o.reste<=0?'Elle est déjà réunie.':o.quand?`Réunie en ${nomMois(o.quand,1)}.`:`Il manque ${eur(o.reste)}. Avec une somme par mois, tu auras une date.`};
function saisieSomme(f){const v=f.v,p=projetDe(f.projet);
 return `<form id="f" novalidate>${tetef('La somme à réunir')}<p class="gris">Pour « ${esc(p?.nom)} ».</p>${champM('scible','cible',v.cible,'Combien','€')}<div class="cote">${champT('smis','mis',v.mis,'Déjà de côté (€)','inputmode="decimal" placeholder="0"')}${champT('spm','parMois',v.parMois,'Par mois (€)','inputmode="decimal" placeholder="facultatif"')}</div><p class="dit" id="dit" aria-live="polite">${ditSomme(f)}</p>${erreurP}<div class="actions"><button class="btn plein">Enregistrer</button></div></form>`}
/* Une réponse à retenir : elle reste avec la tâche, et la recherche la retrouve */
function saisieReponse(f){const t=S.taches.find(x=>x.id===f.tache);if(!t)return perdu();
 return `<form id="f" novalidate>${tetef(joli(t.titre))}${f.l.length?`<fieldset><legend>${f.choix?'Ton choix':'La réponse'}</legend>${puces('choix',f.l.map(x=>[x,x]),f.v.choix)}</fieldset>`:''}<label class="champ"><span>${f.l.length?'Ou en deux mots':f.choix?'Ton choix':'Ce que tu as trouvé'}</span><textarea id="rtexte" name="texte" rows="${f.l.length?2:3}" maxlength="300" placeholder="${f.l.length?'facultatif':'Ce qu’il faut retenir'}">${esc(f.v.texte)}</textarea></label>${champPhoto(f,'Photo ou PDF')}${erreurP}<div class="actions"><button class="btn plein">Noter et cocher</button></div></form>`}
/* La petite phrase sous chaque fiche ouverte depuis une tâche */
const ditTache=f=>{const t=f.tache&&S.taches.find(x=>x.id===f.tache);return t?`<p class="gris petit detache">${f.genre==='reponse'?'':'En enregistrant, la tâche se coche. '}Tu ne l’as pas sous la main ? <button type="button" class="lien" data-act="demander" data-id="${esc(t.id)}">Demander à quelqu’un</button></p>`:''};
/* Régler la tâche avec la fiche : la coche part dans la même écriture que le reste */
const avecTache=async(f,g)=>{if(!f.tache)return g(f);S.avec=f;try{return await g(f)}finally{if(S.avec===f)S.avec=null}};
const opsTache=(i,plus,ops=[])=>{const x=avant('taches',i);return !x||x.fait?[]:[['taches',i,{...finTache(x,auj()),...plus}],x.projet&&!ops.some(o=>o&&o[0]==='projets'&&o[1]===x.projet)&&toucher(x.projet),finSuivi('t:'+i)]};
const VALIDEF={
 autofaire:async f=>{const v=f.v,neuve=v.qui==='_'||!S.voitures.length,nom=(v.nom||'').trim();if(neuve&&!nom)return erreur('Donne-lui un nom.','vnom');if(!bonneDate(v.date))return erreur(f.o==='assurance'?'Il manque la date de fin. Elle est sur l’attestation.':'Il manque la date.','adate');
  const p=await gardeP(f);if(!p)return;const i=neuve?id():v.qui,o=neuve?{nom,pays:v.pays||'FR',km:null,kmLe:'',ct:'',assurance:'',revision:'',assureur:'',assistance:'',note:'',entretien:[],ordre:Date.now()}:avant('voitures',i);if(!o)return fermer();
  o[f.o]=v.date;if(f.o==='assurance'&&(v.assureur||'').trim())o.assureur=v.assureur.trim();S.auto=i;const k=CHAMP_AUTO[f.o][2];fermer();
  ecrire([['voitures',i,o],p.fichier&&['papiers',id(),{nom:`${PAP_AUTO[k]}, ${enPhrase(o.nom)}`,fin:'',ou:'',bien:'',note:'',fichier:p.fichier,type:p.type,piece:k,voiture:i}]],`${AUTOS[f.o]}, ${enPhrase(o.nom)} : ${f.o==='assurance'?'jusqu’au':'le'} ${date(v.date,1)}.`)},
 factures:f=>{const v=f.v,ops=[],faits=[],reste=[];
  for(const [i,n] of f.l.entries()){const d=v['d'+i],s=String(v['m'+i]||'').trim(),m=s?nombre(s):null;if(m!==null&&!(m>0))return erreur(`${n} : écris un montant, ou laisse vide.`,'fm'+i);if(!d){if(m)return erreur(`${n} : il manque la date de la prochaine.`,'fd'+i);reste.push(n);continue}if(!bonneDate(d))return erreur(`${n} : cette date n’existe pas.`,'fd'+i);
   faits.push(n);const fr=v.bien==='FR',c=Vie.catDe(Vie.plat(n)),L=fr?DEPENSES_FR:DEPENSES;ops.push(['echeances',id(),{type:'depense',cat:L.includes(c)?c:'Autre',bien:fr?'':v.bien||'',...(fr?{pays:'FR'}:{}),montant:m,date:d,note:L.includes(c)&&Vie.plat(c)===Vie.plat(n)?'':n,freq:+v['q'+i]||1}])}
  if(!faits.length)return erreur('Il manque au moins une date.','fd0');const x=reste.length&&f.tache&&avant('taches',f.tache);if(x){S.avec=null;ops.push(['taches',f.tache,{...x,titre:'Noter les factures qui reviennent'+' '+`: ${reste.join(', ')}`}])}
  fermer();ecrire(ops,`${listeEt(faits)} : noté.${x?` Il reste ${listeEt(reste)}.`:''}`)},
 somme:f=>{const v=f.v,p=avant('projets',f.projet),n=k=>String(v[k]||'').trim()?nombre(v[k]):null,c=n('cible'),m=n('mis'),q=n('parMois');if(!p)return fermer();if(!(c>0))return erreur('Écris la somme à réunir.','scible');if(m!==null&&!(m>=0))return erreur('Écris un nombre, ou laisse vide.','smis');if(q!==null&&!(q>=0))return erreur('Écris un nombre, ou laisse vide.','spm');fermer();ecrire([['projets',f.projet,{...p,cible:c,mis:m,parMois:q,touche:auj()}]],`${p.nom} : ${eur(c)} à réunir.`)},
 reponse:async f=>{const v=f.v,rep=[v.choix,(v.texte||'').trim()].filter(Boolean).join('. '),t=avant('taches',f.tache);if(!t)return fermer();if(!rep&&!f.blob)return erreur(f.l.length?'Choisis une réponse, ou écris-la.':'Écris ce que tu as trouvé.','rtexte');const p=await gardeP(f);if(!p)return;S.avec=null;fermer();
  ecrire([...opsTache(f.tache,{rep}),p.fichier&&['papiers',id(),{nom:maj1((rep||t.titre).slice(0,60)),fin:'',ou:'',bien:t.bien||'',note:t.titre,fichier:p.fichier,type:p.type,...(t.projet?{projet:t.projet}:{}),jour:auj()}]],'Noté, et la tâche est cochée.')}
};
const DESSINF={autofaire:saisieAutoFaire,factures:saisieFactures,somme:saisieSomme,reponse:saisieReponse};
const ACTF={
 faire:t=>{const x=S.taches.find(q=>q.id===t.dataset.id),r=remplirDe(x);if(!r)return ACT.ouvre({dataset:{cle:'t:'+t.dataset.id}});if(S.form?.genre==='tuile')sauveMot(S.form);
  const met=o=>{Object.assign(S.form,{tache:x.id,...o});dessineForm()};
  if(r.f==='auto'){const q=autoCitee(x,r.pays),v=S.voitures.find(o=>o.id===q);return ouvrir({genre:'autofaire',tache:x.id,o:r.o,v:{qui:q,nom:'',pays:r.pays||(domDe(projetDe(x.projet)||{})==='tunisie'?'TN':'FR'),date:v?.[r.o]||'',assureur:v?.assureur||''}})}
  if(r.f==='piece'){ACT.piece({dataset:{id:r.b.id,p:r.p.piece,y:r.p.pour}});return S.form&&met({})}
  if(r.f==='papier')return ouvrir(fiche('papiers',null,{tache:x.id,v:{nom:r.papier,prevenir:60,bien:x.bien||''}}));
  if(r.f==='bail'){ACT.bail({dataset:{id:r.b.id}});return met({})}
  if(r.f==='factures')return ouvrir({genre:'factures',tache:x.id,l:r.l,v:{bien:bienDe(x.bien)?.id||(x.projet&&domDe(projetDe(x.projet))!=='tunisie'?'FR':''),...Object.fromEntries(r.l.map((n,i)=>['q'+i,String(RYTHME_FACT(n))]))}});
  if(r.f==='somme'){const p=projetDe(x.projet),n=k=>p[k]?nf2.format(p[k]):'';return ouvrir({genre:'somme',tache:x.id,projet:p.id,v:{cible:n('cible'),mis:n('mis'),parMois:n('parMois')}})}
  if(r.f==='fete'){const n=S.fetes.find(q=>phraseDe(x.titre).includes(phraseDe(q.nom)));ACT.fete({dataset:{id:n?.id}});return met({})}
  if(r.f==='compteur'){const c=S.compteurs.find(q=>q.genre===r.g&&(!x.bien||q.lieu===x.bien));if(c)ACT.relever({dataset:{id:c.id}});else{ACT.compteur({dataset:{}});S.form.v.genre=r.g;if(bienDe(x.bien))S.form.v.lieu=x.bien}return met({})}
  ouvrir({genre:'reponse',tache:x.id,choix:r.choix,l:r.l,v:{choix:'',texte:''}})},
 demander:t=>{ouvrir({genre:'tuile',cle:'t:'+t.dataset.id,v:{mot:''}});ACT.tconfier()}
};
