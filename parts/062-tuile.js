/* ---------- La tuile ouverte ----------
   Une chose, ce qu'il faut savoir, trois réponses : c'est fait, confier, plus tard. Et une bulle pour écrire ce qu'on veut. */
const suiviDe=c=>S.suivis.find(s=>s.cle===c),finSuivi=c=>{const s=suiviDe(c);return s?['suivis',s.id,null]:null};
function chose(c){ // retrouver une chose par sa clé, même réglée ; rien si elle n'existe plus
 const d=tout(),j=auj(),i=Vie.focus(d,j).find(i=>i.cle===c);if(i)return i;
 const v=Vie.avenir(d,j).find(v=>v.cle===c),k=c[0],p=c.slice(2).split('|'),b=bienDe(p[0]);
 if(k==='t'){const t=S.taches.find(t=>t.id===p[0]);return t?{k:'tache',x:t,cle:c,q:t.date||'',c:Vie.critDe(t),ok:!!t.fait}:null}
 if(k==='l'){if(!b)return null;const e=etatP(b,p[1]);return {k:'loyer',x:b,p:p[1],r:e.reste,q:e.du,cle:c,c:0,ok:e.ok}}
 if(k==='p'){const x=b&&piecesDe(b).find(x=>x.piece===p[1]&&x.pour===p[2]);return x?{k:'piece',x:{...x,bien:b.id},cle:c,q:x.date,c:2,ok:x.ok||x.non}:null}
 if(k==='x'){const x=b&&taxesDe(b).find(x=>x.cle===p[1]);return x?{k:'du',x:{loi:x.cle,type:'depense',cat:'Impôts',bien:b.id,montant:x.montant,date:x.date,note:x.action},cle:c,q:x.date,c:1,ok:!!x.fait}:null}
 return v?{...v,q:v.date,c:Vie.critDu(v.x)}:null;
}
const aQuand=j=>{const q=quand(j);return q.startsWith('le ')?'au '+q.slice(3):'à '+q},heureDe=l=>{const d=new Date(l);return `${d.getHours()} h ${p2(d.getMinutes())}`},ditLe=l=>{const j=Vie.iso(new Date(l));return `${maj1(quand(j).replace(/^le /,''))}, ${heureDe(l)}`};
/* La date d'une chose, en toutes lettres */
const quandDit=i=>i.ok?'':i.tard?`En retard depuis ${quand(i.q)}`:!i.q||i.q==='a'?(i.q==='a'?'Choisie pour cette semaine':''):i.q===auj()?'Aujourd’hui':i.k==='loyer'?`Attendu ${quand(i.q)}`:i.k==='piece'||i.k==='du'&&(i.x.loi||i.x.pot||i.x.cat==='Impôts')?`Avant ${quand(i.q)}`:maj1(quand(i.q));
/* La démarche qui va avec, s'il y en a une : la mairie, ou la recette des finances */
const demarcheDi=i=>{const k=i.k==='piece'?i.x.piece:i.k==='du'&&/^enr:/.test(i.x.loi||'')?'enr':i.k==='tache'?Object.keys(MEME).find(q=>MEME[q].test(Vie.plat(i.x.titre))):'';return DEMARCHES[k]&&bienDi(i)?k:''};
const ENVOI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.500V5M5.500 11.500 12 5l6.500 6.500"/></svg>';
function blocMots(f){const l=motsDe(f.cle);
 return `<div class="mots">${l.map(m=>`<div class="mot"><p>${esc(m.texte)}</p><small>${ditLe(m.le)}<button type="button" class="lien" data-act="motmoins" data-id="${esc(m.id)}" aria-label="Effacer ce commentaire">Effacer</button></small></div>`).join('')}<div class="dire"><textarea id="tmot" name="mot" rows="1" maxlength="600" placeholder="${l.length?'Ajouter un commentaire':'Un commentaire, si tu veux'}" aria-label="Ajouter un commentaire">${esc(f.v.mot||'')}</textarea><button type="button" class="envoi" data-act="motplus" aria-label="Garder ce commentaire">${ENVOI}</button></div></div>`}
/* Les jours proposés pour « plus tard », sans doublon */
function joursTard(){const j=auj(),w=jourDe(j).getDay(),l=[['Demain',plusJours(j,1)],[w===6?'Samedi prochain':'Samedi',plusJours(j,(6-w+7)%7||7)],['Lundi',plusJours(j,(1-w+7)%7||7)],['Dans deux semaines',plusJours(j,14)],['Dans un mois',ajoutDate(j,1)]],vus=new Set();return l.filter(x=>!vus.has(x[1])&&vus.add(x[1])).sort((a,b)=>a[1]<b[1]?-1:1)}
const teteTuile=(i,nom)=>`<div class="tetet"><i class="rond gros d-${domDi(i)}${i.c===2&&!i.ok?' crit':''}${i.ok?' eteint':''}">${i.ok?coche:dessinIco(icoDi(i))}</i><button type="button" class="fermer" data-act="fermer" aria-label="Fermer">${croix}</button></div><h2>${esc(nom)}</h2>`;
function saisieTuile(f){
 const i=chose(f.cle);if(!i)return `<form id="f" novalidate class="tuilef">${tetef('C’est réglé')}<p class="gris">Cette chose n’est plus dans ton cockpit.</p><div class="actions"><button type="button" class="btn plein" data-act="fermer">Fermer</button></div></form>`;
 const t=i.k==='tache'?i.x:null,b=bienDi(i),s=suiviDe(f.cle),dort=s&&s.jusque>auj(),qui1=s?.qui||t?.qui||'',lim=i.k!=='loyer'&&i.q&&i.q!=='a'?i.q:'',nom=i.k==='loyer'?`Loyer de ${b.nom}`:nomV(i);
 if(f.etape==='tard')return `<form id="f" novalidate class="tuilef">${teteTuile(i,'Plus tard')}<p class="gris">${esc(nom)}. ${lim&&lim>auj()?`Date limite : ${quand(lim)}. `:''}La tuile s’éteint, et se rallume ce jour-là.</p>
 <ul class="tards">${joursTard().map(([n,j])=>`<li><button type="button" data-act="tardle" data-j="${j}"><b>${n}</b><span>${maj1(date(j))}${lim&&lim>auj()&&j>lim?'<em class="rose">après la date limite</em>':''}</span></button></li>`).join('')}</ul>
 <label class="champ"><span>Un autre jour</span><input id="tjour" name="jour" type="date" min="${plusJours(auj(),1)}" value="${esc(f.v.jour||'')}"></label>${erreurP}<div class="actions"><button type="button" class="btn" data-act="tretour">Retour</button><button class="btn plein">Ce jour-là</button></div></form>`;
 if(f.etape==='confier')return `<form id="f" novalidate class="tuilef">${teteTuile(i,'Confier')}<p class="gris">${esc(nom)}. La tuile s’éteint, et se rallume le jour où tu veux en prendre des nouvelles.</p>
 <label class="champ"><span>À qui</span><input id="tqui" name="qui" list="lqui2" autocomplete="off" maxlength="40" placeholder="Son prénom" value="${esc(f.v.qui||'')}"><datalist id="lqui2">${gens().map(q=>`<option value="${esc(q)}">`).join('')}</datalist></label>
 <label class="champ"><span>En reparler le</span><input id="trap" name="rap" type="date" min="${plusJours(auj(),1)}" value="${esc(f.v.rap||'')}"></label>${erreurP}<div class="actions"><button type="button" class="btn" data-act="tretour">Retour</button><button class="btn plein">Confier</button></div></form>`;
 const k=demarcheDi(i),D=k&&!i.ok?DEMARCHES[k]:null,m=i.k==='loyer'?i.r||etatP(b,i.p).a:i.k==='du'?i.x.montant:null,etat=i.ok?(t?`Fait le ${date(t.fait)}`:i.k==='loyer'?'Reçu':i.k==='du'?'Payé':'Fait'):dort?(qui1?`Chez ${esc(qui1)}, à en reparler ${quand(s.jusque)}`:`Remis ${aQuand(s.jusque)}`):'',
 lieu=t?appart(t):i.k!=='loyer'&&b?plaque(b):'',primaire=i.k==='loyer'||i.x.type==='entree'?'C’est reçu':i.k==='du'?'C’est payé':'C’est fait';
 return `<form id="f" novalidate class="tuilef">${teteTuile(i,nom)}
 ${i.k==='loyer'?`<p class="gris" style="margin-top:-8px">${maj1(nomP(b,i.p,1))}</p>`:''}${quandDit(i)?`<p class="quandt${i.tard?' rose':''}">${quandDit(i)}</p>`:''}${etat?`<p class="quandt">${etat}</p>`:''}${m?`<p class="gros moyen">${i.k==='loyer'?arg(m):montantDe(i.x)}</p>`:''}
 ${lieu||t&&(t.freq||Vie.critDe(t))||qui1&&!dort?`<p class="lieut">${t&&!i.ok?critT(t):''}${qui1&&!dort?quiEt({qui:qui1}):''}${lieu}${t?.freq?`<span class="gris">${freqDit(t.freq)}</span>`:''}</p>`:''}
 ${t?.note?`<p>${esc(t.note)}</p>`:i.k==='piece'&&!D&&i.x.aide?`<p class="gris">${i.x.aide}.</p>`:''}
 ${D?`<div class="encart"><h3>Où aller</h3><p>${D.ou}.</p></div><div class="encart"><h3>À apporter</h3><ul class="et">${D.l.map(x=>`<li>${x}</li>`).join('')}</ul><p class="gris petit">${D.fin}</p></div>`:''}
 ${i.k==='loyer'&&!i.ok?`<label class="champ"><span>Reçu le</span><input id="tdate" name="date" type="date" max="${auj()}" value="${esc(f.v.date||auj())}"></label>`:''}
 ${blocMots(f)}${erreurP}
 <div class="liensT">${t?`<button type="button" class="lien" data-act="tache" data-id="${esc(t.id)}">Modifier</button>`:i.k==='loyer'?(i.ok?'':`<button type="button" class="lien" data-act="recu" data-id="${esc(b.id)}" data-m="${i.p}">Autre montant</button>`)+`<button type="button" class="lien" data-act="bien" data-id="${esc(b.id)}">Page de ${esc(b.nom)}</button>`:i.k==='du'&&i.x.id?`<button type="button" class="lien" data-act="ech" data-id="${esc(i.x.id)}">Modifier</button>`:b?`<button type="button" class="lien" data-act="bien" data-id="${esc(b.id)}">Page de ${esc(b.nom)}</button>`:''}${D?`<button type="button" class="lien" data-act="envoiedem" data-id="${esc(b.id)}" data-k="${k}">Envoyer la liste</button>`:''}</div>
 <div class="actions tr">${i.ok?(t?'<button type="button" class="btn plein" data-act="trefaire">Remettre à faire</button>':'<button type="button" class="btn plein" data-act="fermer">Fermer</button>'):`<button type="button" class="btn plein" data-act="tfait">${primaire}</button>${dort?'<button type="button" class="btn" data-act="trallume">Rallumer maintenant</button>':`${i.k==='loyer'?(i.q&&i.q<=auj()?`<button type="button" class="btn" data-act="relance" data-id="${esc(b.id)}" data-m="${i.p}">Relancer</button>`:''):'<button type="button" class="btn" data-act="tconfier">Confier</button>'}<button type="button" class="btn" data-act="ttard">Plus tard</button>`}`}</div></form>`;
}
/* Toutes les personnes à qui tu as déjà confié quelque chose */
const gens=()=>[...new Set([...S.taches.map(t=>t.qui),...S.suivis.map(s=>s.qui)].filter(Boolean))].sort();
/* Le commentaire en cours : gardé même si on répond ou si on ferme sans appuyer sur la flèche */
function opMot(f){releve();const t=(f.v.mot||'').trim();if(!t)return null;f.v.mot='';const z=$('tmot');if(z)z.value='';const i=chose(f.cle),d=new Date();return ['mots',id(),{cle:f.cle,nom:i?(i.k==='loyer'?`Loyer de ${i.x.nom}, ${nomP(i.x,i.p,1)}`:nomV(i)):'',texte:t,le:Vie.iso(d)+'T'+p2(d.getHours())+':'+p2(d.getMinutes()),rang:Date.now(),lu:''}]}
const sauveMot=f=>{const o=opMot(f);if(o)ecrire([o],'Commentaire gardé.')};
const suivre=(c,o)=>{const s=suiviDe(c);return ['suivis',s?.id||id(),{cle:c,...o}]};
const VALIDED={
 tuile:f=>{const v=f.v,i=chose(f.cle);
  if(f.etape==='tard')return /^\d{4}-\d\d-\d\d$/.test(v.jour||'')&&v.jour>auj()?ACT.tardle({dataset:{j:v.jour}}):erreur('Choisis un jour à venir.','tjour');
  if(f.etape!=='confier'||!i)return;
  const q=(v.qui||'').trim(),b=bienDi(i),k=demarcheDi(i);if(!q)return erreur('Écris à qui tu confies ça.','tqui');if(!/^\d{4}-\d\d-\d\d$/.test(v.rap||'')||v.rap<=auj())return erreur('Choisis un jour à venir.','trap');
  const t=i.k==='tache'&&avant('taches',i.x.id),texte=k?texteDemarche(b,k):`Bonjour ${q},\nTu peux t’occuper de ça\u00a0?\n• ${t?texteTache(t):nomV(i)+(i.q&&i.q!=='a'?`, avant ${quand(i.q)}`:'')+'.'}\nMerci\u00a0!`;
  ecrire([suivre(f.cle,{jusque:v.rap,...(t?{}:{qui:q})}),t&&['taches',i.x.id,{...t,qui:q}]],`Confié à ${q}.`);ouvrir({genre:'message',titre:`Prévenir ${q}`,v:{texte:texte.replace(/^Bonjour,/,`Bonjour ${q},`)}})}
};
const DESSIND={tuile:saisieTuile};
const ACTD={
 ouvre:t=>ouvrir({genre:'tuile',cle:t.dataset.cle,v:{mot:''}}),
 motplus:()=>{const f=S.form,o=opMot(f);if(!o)return $('tmot')?.focus();ecrire([o],'Commentaire gardé.')},
 motmoins:t=>{releve();ecrire([['mots',t.dataset.id,null]],'Commentaire effacé.')},
 tretour:()=>{releve();S.form.etape='';dessineForm();feuille.scrollTop=0},
 ttard:()=>{sauveMot(S.form);S.form.etape='tard';dessineForm();feuille.scrollTop=0},
 tconfier:()=>{const f=S.form,i=chose(f.cle);sauveMot(f);f.etape='confier';f.v.qui=i.x?.qui||'';f.v.rap=[plusJours(auj(),7),i.q&&i.q!=='a'&&plusJours(i.q,-1)>auj()?plusJours(i.q,-1):'9'].sort()[0];dessineForm();feuille.scrollTop=0},
 tardle:t=>{const f=S.form,c=f.cle,j=t.dataset.j,s=suiviDe(c);fermer();ecrire([suivre(c,{jusque:j,...(s?.qui?{qui:s.qui}:{})})],`Plus tard : ${quand(j)}.`)},
 trallume:()=>{const c=S.form.cle,s=suiviDe(c);fermer();if(s)ecrire([['suivis',s.id,s.qui?{cle:c,qui:s.qui,jusque:auj()}:null]],'La tuile est rallumée.')},
 trefaire:()=>{const i=chose(S.form.cle);fermer();if(i)ACT.defait({dataset:{id:i.x.id}})},
 tfait:()=>{ // la bonne réponse selon la chose : cocher, noter le loyer, ou demander le montant et la preuve
  const f=S.form,i=chose(f.cle);if(!i)return fermer();
  if(i.k==='tache'){fermer();return ACT.fait({dataset:{id:i.x.id},closest:()=>null})}
  if(i.k==='loyer'){releve();const b=i.x,r=etatP(b,i.p).reste,d=f.v.date||auj();if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>auj())return erreur('Cette date n’est pas encore arrivée.','tdate');if(tropVite())return;
   fermer();return ecrire([versement(b,i.p,r,d),finSuivi(f.cle)],`${b.nom}, ${nomP(b,i.p)} : ${brut(r,'D')} reçus.`,['Quittance',()=>ACT.quittance({dataset:{id:b.id,m:i.p}})])}
  sauveMot(f);if(i.k==='piece')return ACT.piece({dataset:{id:i.x.bien,p:i.x.piece,y:i.x.pour}});if(i.x.loi)return ACT.taxe({dataset:{id:i.x.bien,c:i.x.loi}});return ACT.payer({dataset:i.x.pot?{pot:i.x.pot}:{id:i.x.id}})},
 toutven:()=>{S.toutven=!S.toutven;rendu()},
 regles:()=>ouvrir({genre:'regles',v:{}}),reglesok:()=>{fermer();reglage({regles:+auj().slice(0,4)}).then(ok=>ok&&toast('Noté. On en reparle dans un an.'))}
};
/* Les règles d'impôt changent avec chaque loi de finances : une fois par an, on les fait revoir */
DESSIND.regles=()=>`<form id="f" novalidate>${tetef(`Les règles d’impôt ${auj().slice(0,4)}`)}<p>Celles de l’appli datent de décembre 2026. Chaque loi de finances peut les changer.</p><p>À faire revoir par un fiscaliste, ou par celui qui entretient l’appli :</p><ul class="et"><li>Le forfait de 25 % sur les loyers</li><li>Le barème, de 0 à 40 %</li><li>La contribution sociale, 1 % depuis 2027</li><li>L’enregistrement du bail et la déclaration à la mairie</li></ul><div class="actions"><button type="button" class="btn" data-act="fermer">Plus tard</button><button type="button" class="btn plein" data-act="reglesok">C’est vérifié</button></div></form>`;
