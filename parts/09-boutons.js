/* ---------- Boutons ---------- */
/* Un second toucher trop rapide ne compte pas : la liste vient de bouger sous le doigt */
let dernier=-1e4;const tropVite=()=>{const t=performance.now(),v=t-dernier<600;if(!v)dernier=t;return v};
const boiteDe=t=>S.boite.find(b=>b.id===t.dataset.id),dejaLa=b=>b.genre==='loyer'&&bienDe(b.bien)&&etatP(bienDe(b.bien),periode(bienDe(b.bien),b.mois)).ok; // un loyer déjà noté ne se note pas deux fois sans le dire
const finTache=(t,j)=>t.freq?{...t,date:Vie.apres(t.date||j,t.freq,j),semaine:'',dernier:j,cree:j}:{...t,fait:j};
/* La copie de secours : feuille de partage sur téléphone (Fichiers, AirDrop), téléchargement sur ordinateur.
   Si la copie a été longue à préparer, le téléphone refuse le partage sans un nouveau toucher : on le redemande. */
const donner=async x=>{const nom=`Mon cockpit ${auj()}`,f=tactile()&&[['json','application/json'],['txt','text/plain']].map(([e,m])=>new File([x],nom+'.'+e,{type:m})).find(f=>navigator.canShare?.({files:[f]}));
 if(f)await navigator.share({files:[f]});else await dl.save({filename:nom+'.json',data:x});toast('Copie faite.');reglage({copie:auj()})},rate=e=>{if(e?.name!=='AbortError')toast('La copie n’a pas été enregistrée. Recommence.')};
const ACT={...ACTB,...ACTC,...ACTD,...ACTE,...ACTF,...ACTG,
 vue:t=>{const v=t.dataset.v;if(v==='biens')S.mois=moisSuivi();aller(v)},
 pas:t=>{const [a,z]=bornes();let m=ajoutMois(S.mois,+t.dataset.n);S.mois=m<a?a:m>z?z:m;rendu()},
 allermois:t=>{S.mois=t.dataset.m;rendu()},
 toutfoc:()=>{S.toutfoc=!S.toutfoc;rendu()},toutpay:()=>{S.toutpay=!S.toutpay;rendu()},frise:t=>{S.frise=S.frise===t.dataset.m?'':t.dataset.m;rendu()},friseoff:()=>{S.frise='';rendu()},
 deposer:()=>ouvrir({genre:'depot',v:{texte:''},fichiers:[]}),encore:()=>ACT.deposer(),otefichier:t=>{releve();S.form.fichiers.splice(+t.dataset.i,1);dessineForm()},
 dtache:()=>ouvrir(fiche('taches',null,{v:{freq:0}})),dmvt:()=>ouvrir({genre:'mvt',mode:'nouveau',v:vierge()}),dpapier:()=>ouvrir(fiche('papiers',null,{v:{prevenir:60}})),dloyer:()=>{fermer();S.mois=moisSuivi();aller('biens')},toutvoir:()=>ouvrir({genre:'depot',tout:1,ids:S.boite.map(b=>b.id),v:{texte:''},fichiers:[]}),idee:()=>ouvrir(fiche('projets',null,{etat:'idee',v:{}})),nprojet:()=>ouvreLance({}),
 prevoir:()=>ouvrir(fiche('taches',null,{v:{freq:0,date:plusJours(auj(),7)}})),
 mvt:t=>{const x=S.tous.find(o=>o.id===t.dataset.id);if(estLoyer(x)&&bienDe(x.bien))return ouvreLoyer(bienDe(x.bien),x.mois,x);ouvrir({genre:'mvt',mode:'mvt',id:x.id,v:enSaisie(x)})},
 ech:t=>{const x=S.ech.find(o=>o.id===t.dataset.id);ouvrir({genre:'mvt',mode:'ech',id:x.id,v:enSaisie(x)})},
 fait:t=>{if(tropVite())return;const x=avant('taches',t.dataset.id),n=finTache(x,auj());t.closest('li')?.querySelector('.coche')?.classList.add('oui');setTimeout(()=>ecrire([['taches',t.dataset.id,n],x.projet&&toucher(x.projet),finSuivi('t:'+t.dataset.id)],x.freq?`Fait. Prochaine fois : ${quand(n.date)}.`:'Fait.'),180)},
 defait:t=>{const x=avant('taches',t.dataset.id);ecrire([['taches',t.dataset.id,{...x,fait:''}]],'Remis à faire.')},
 tache:t=>ouvrir(fiche('taches',S.taches.find(x=>x.id===t.dataset.id),t.dataset.id?{}:{v:{freq:0}})),
 projet:t=>{S.projet=t.dataset.id;S.etape='';S.plusp=null;S.valmod=S.toutbud=0;fermer();aller('projet')},fprojet:()=>{const p=projetDe(S.projet);ouvrir(fiche('projets',{...p,domaine:domDe(p),icone:icoDe(p)}))},
 etat:t=>{if(tropVite())return;const p=avant('projets',t.dataset.id),e=t.dataset.e;if(S.form?.genre!=='point'&&e!=='cours')S.vue='projets';ecrire([['projets',t.dataset.id,{...p,etat:e,touche:auj()}]],`${p.nom} : ${{cours:'c’est reparti',pause:'en pause',fini:'terminé, bravo'}[e]}.`)},
 papier:t=>{const x=S.papiers.find(p=>p.id===t.dataset.id),r=x&&S.taches.find(q=>q.id==='fin-'+x.id&&!q.fait),n=r&&x.fin?ecart(r.date,x.fin):0;ouvrir(fiche('papiers',x,x?{}:{v:{prevenir:60}}));if(x){S.form.v.prevenir=[30,60,90].reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,0);dessineForm()}},
 agrandir:()=>feuille.querySelector('.piece')?.classList.toggle('grand'),
 envoyer:()=>{const v=S.form.v,b=liens.get(v.fichier)?.b;if(!b)return toast('Le fichier ne s’ouvre pas.');const f=new File([b],(v.nom||'papier').replace(/[/\\:]/g,' ')+(b.type==='application/pdf'?'.pdf':'.jpg'),{type:b.type});
  if(tactile()&&navigator.canShare?.({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else dl.save({filename:f.name,data:b})},
 compte:t=>ouvrir(fiche('comptes',S.comptes.find(x=>x.id===t.dataset.id),t.dataset.id?{}:{v:{devise:'€'}})),
 mensuel:t=>ouvrir(fiche('mensuel',S.mensuel.find(x=>x.id===t.dataset.id),t.dataset.id?{}:{v:{sens:'depense',devise:'€',freq:1}})),
 soldes:()=>{const r=S.form?.genre==='point'?S.form:null;ouvrir({genre:'soldes',retour:r,v:Object.fromEntries(S.comptes.map(c=>[c.id,nf2.format(c.solde)]))})},
 boui:t=>{if(tropVite())return;const b=boiteDe(t);if(b&&dejaLa(b))return modifierCarte(b);if(b)ecrire([...opsDe(b),['boite',b.id,null]],'Rangé.')},
 bnon:t=>{if(tropVite())return;const b=boiteDe(t);if(b)ecrire([['boite',b.id,null]],'Écarté.')},bmod:t=>{const b=boiteDe(t);if(b)modifierCarte(b)},
 toutgarder:()=>{const l=S.boite.filter(b=>S.form.ids.includes(b.id)&&!dejaLa(b));fermer();const ops=[];for(const b of l){const k=(b.genre==='cadeau'||b.genre==='fete')&&ops.find(o=>o?.[0]==='fetes'&&Vie.plat(o[2].nom)===Vie.plat(b.pour||b.titre));if(!k)ops.push(...opsDe(b));else k[2]=b.genre==='cadeau'?avecIdee(k[2],b.titre):{...k[2],jour:b.jour||k[2].jour,annee:b.annee||k[2].annee};ops.push(['boite',b.id,null])}if(l.some(b=>b.genre==='projet')){CI.une=1;S.vue='accueil';$main.scrollTop=0}ecrire(ops,`${pl(l.length,'chose rangée','choses rangées')}.`)},
 point:()=>ouvrir({genre:'point',vu:[],v:{}}),psuite:()=>{const f=S.form;if(f.ou==='semaine'){f.fait=1;reglage({point:auj()})}else f.vu.push(f.ou);dessineForm()},
 choisir:t=>{const sem=lundi(jourDe(auj()).getDay()===0?plusJours(auj(),1):auj()),x=avant('taches',t.dataset.id),n=S.taches.filter(q=>!q.fait&&q.semaine===sem).length;if(x.semaine!==sem&&n>=3)return toast('Trois, pas plus. Retire-en une d’abord.');ecrire([['taches',t.dataset.id,{...x,semaine:x.semaine===sem?'':sem}]])},
 reporter:t=>{const c=t.dataset.c,x=avant(c,t.dataset.id),v=plusJours(lundi(auj()),jourDe(auj()).getDay()===0||jourDe(auj()).getDay()>4?11:4);ecrire([[c,t.dataset.id,{...x,date:v}]],`Reporté à ${nomJour(v)}.`)},laisser:t=>ecrire([[t.dataset.c,t.dataset.id,null]],'Abandonné.'),
 chercher:()=>ouvrir({genre:'cherche',v:{q:''}}),
 reglages:()=>ouvrir({genre:'reg',v:{taux:nf2.format(S.reg.taux),devise:S.devise,debut:debut(),nom:S.reg.nom||''}}),histoire:()=>ouvrir({genre:'histoire',v:{}}),revenir:t=>{const q=journal()[+t.dataset.i];fermer();if(q&&annulable(q))ecrire(q.inverse,ANNULE).then(ok=>ok&&garderL('journal',JSON.stringify(journal().filter(x=>x.le!==q.le))))},
 fusionner:async()=>{const f=S.form;fermer();if(await ecrire(f.ops,'Ton cockpit est à jour.'))reglage({recus:[...(S.reg.recus||[]),f.data.id]})},
 ftype:t=>{S.f.type=t.dataset.t;vueMvts()},ftout:()=>{S.f={type:'',bien:'',q:''};$('fbien').value='';$('fq').value='';vueMvts()},
 fermer,sens:t=>{releve();const v=S.form.v;v.type=t.dataset.t;v.cat=v.type==='entree'?'Autre':'Travaux';dessineForm()},
 fdev:()=>{releve();const v=S.form.v;v.devise=v.devise==='D'?'€':'D';S.form.dev=1;dessineForm()},
 fichefait:async()=>{const f=S.form;if(tropVite())return;releve();f.fini=1;await validerFiche(f);if(S.form===f)f.fini=0}, // coche depuis la fiche, et garde ce qui vient d'être modifié
 supprimer:()=>{const f=S.form,g=f.genre,c={bien:'biens',fete:'fetes',auto:'voitures',compteur:'compteurs',litige:'litiges',fait:'faits'}[g]||(FICHES[g]?g:f.mode==='ech'?'echeances':'mouvements'),ops=[[c,f.id,null]];
  if(['biens','projets','comptes','voitures','compteurs','litiges'].includes(c)&&!f.oui){releve();f.oui=1;dessineForm();return erreur(c==='biens'?'Le bien disparaît, ses loyers et ses dépenses restent dans l’année. Touche encore une fois pour confirmer.':c==='projets'?'Le projet disparaît, ses étapes restent à faire. Touche encore une fois pour confirmer.':c==='voitures'?'La voiture disparaît, ses dépenses et ses papiers restent. Touche encore une fois pour confirmer.':c==='compteurs'?'Ses relevés partent avec lui. Touche encore une fois pour confirmer.':c==='litiges'?'Le dossier disparaît avec ses notes et ses photos. Ses dépenses restent. Touche encore une fois pour confirmer.':'Touche encore une fois pour supprimer ce compte.')}
  if(c==='taches'||c==='echeances'){const k=(c==='taches'?'t:':'e:')+f.id;oublierJour(k);ops.push(finSuivi(k),...motsDe(k).map(m=>['mots',m.id,null]))}if(c==='comptes')ops.push(releveAvec({[f.id]:null}));if(c==='papiers'&&S.taches.some(t=>t.id==='fin-'+f.id))ops.push(['taches','fin-'+f.id,null]);if(c==='projets'){for(const t of S.taches.filter(t=>t.projet===f.id)){const {id:i,...o}=t;ops.push(['taches',i,t.fait?null:{...o,projet:''}])}S.vue='projets'}if(c==='biens')S.vue='biens';if(c==='litiges'){for(const x of S.faits.filter(x=>x.litige===f.id))ops.push(['faits',x.id,null]);S.bien=litigeDe(f.id)?.bien||'';S.vue=bienDe(S.bien)?'bien':'biens'}if(c==='faits')for(const x of photosF({id:f.id}))ops.push(['faits',x.id,null]);
  fermer();ecrire(ops,c==='biens'?'Bien supprimé, ses mouvements restent.':c==='projets'?'Projet supprimé, ses étapes sont dans À faire.':g==='loyer'?'Loyer effacé.':'Supprimé.')},
 exporter:()=>{const an=S.mois.slice(0,4);dl.save({filename:`Mes biens en Tunisie ${an}.csv`,data:tableauAn(an)}).then(()=>toast('Fichier prêt.'),()=>toast('Le fichier n’a pas été enregistré.'))},
 sauver:async()=>{let x;try{x=await claude.copie();await donner(x)}catch(e){if(e?.name==='NotAllowedError'&&x)toast('Ta copie est prête.',[['Enregistrer',()=>donner(x).catch(rate)]]);else rate(e)}},
 recharger:async()=>{try{await claude.recharge(S.form.data);fermer();toast('Copie rechargée.')}catch{erreur('Ce fichier n’est pas une copie de ton cockpit.')}}
};
/* La grande tuile se pousse du doigt : à droite c'est fait, à gauche c'est pour demain. Un geste n'est pas un toucher */
let pousse=null,muet=-1e4;
$main.addEventListener('pointerdown',e=>{const el=e.target.closest('.une:not(.fin1)');if(el&&!e.button)pousse={el,x:e.clientX,y:e.clientY,id:e.pointerId,dx:0,vif:0}});
$main.addEventListener('pointermove',e=>{const g=pousse;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.vif){if(Math.abs(dx)<9||Math.abs(dy)>Math.abs(dx)){if(Math.abs(dy)>14)pousse=null;return}g.vif=1;try{g.el.setPointerCapture(e.pointerId)}catch{}}
 g.dx=dx;const p=g.el.parentElement.style;g.el.style.transition='none';g.el.style.transform=`translateX(${dx}px) rotate(${dx/45}deg)`;p.setProperty('--oui',Math.max(0,Math.min(1,dx/90)));p.setProperty('--non',Math.max(0,Math.min(1,-dx/90)))});
const lacher=e=>{const g=pousse;if(!g||g.id!==e.pointerId)return;pousse=null;if(!g.vif)return;muet=performance.now();g.el.style.transition='';const p=g.el.parentElement.style;p.removeProperty('--oui');p.removeProperty('--non');if(e.type==='pointerup'&&Math.abs(g.dx)>90)ACT[g.dx>0?'jfait':'jdemain']({dataset:{cle:g.el.dataset.cle}});else g.el.style.transform=''};
$main.addEventListener('pointerup',lacher);$main.addEventListener('pointercancel',lacher);
document.addEventListener('click',e=>{if(performance.now()-muet<350)return;const t=e.target.closest('[data-act]');if((!t||t.dataset.act==='etoile'&&e.detail)&&e.target.closest('#cc')){const i=procheE(e);if(i)ACTG.etoile({dataset:{et:i}});return}if(t)ACT[t.dataset.act](t);else if(e.target===feuille)fermer()});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-act]')){e.preventDefault();ACT[e.target.dataset.act](e.target)}});
feuille.addEventListener('mousedown',e=>{if(e.target.closest('.envoi'))e.preventDefault()}); // la flèche ne ferme pas le clavier, et ne bouge pas sous le doigt
feuille.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('pousse')){e.preventDefault();return $('f').requestSubmit()}if(e.key==='Enter'&&e.target.id==='letapeT'){e.preventDefault();ACT.letapeplus()}}); // la touche Entrée ajoute l'étape, elle ne crée pas le projet
feuille.addEventListener('submit',e=>{e.preventDefault();valider()});
feuille.addEventListener('close',()=>{document.body.append(zt);if(S.form?.genre==='tuile')sauveMot(S.form);S.form=null;S.avec=null}); // fermée à la main pendant qu'une photo s'enregistre : la tâche ne se coche pas toute seule
feuille.addEventListener('input',e=>{const f=S.form;if(!f)return;releve();if(e.target.id==='q')$('trouve').innerHTML=resultats(f.v.q);if(f.genre==='somme')$('dit').textContent=ditSomme(f);if(e.target.id==='tmot')return hausse();if(e.target.classList.contains('pousse'))hausse();futur();
 if(f.sur&&e.target.name){f.sur='';const z=$('err'),b=$('f').querySelector('.actions .plein');if(z)z.hidden=true;if(b&&f.surT)b.textContent=f.surT}
 if(f.genre==='releve')$('dit').textContent=ditReleve(f);if(f.genre==='lance'&&e.target.id==='lnom')reconnaitre(f);if(f.genre==='lance'&&e.target.id==='ljour'){const d=etapesLance(f);feuille.querySelectorAll('.etapes1 small').forEach((z,i)=>{z.textContent=d[i]?jourC(d[i]):''})}
 if(f.genre==='loyer'&&e.target.id!=='lmois'){f.v.surplus=$('lsurplus')?.checked?'1':'0';$('dit').innerHTML=ditLoyer(f);$('surp').hidden=!!f.id||!(compteLoyer(f).trop>1)}
 if(f.genre==='taches'&&e.target.id==='x-titre'&&!f.id&&!f.critVu){const c=Vie.critTexte(f.v.titre),r=$('crit-'+c);if(r&&!r.checked){r.checked=true;f.v.crit=String(c);$('critdit').textContent=DIT_CRIT[c]}}
 if(f.genre==='nloyer'&&$('dit'))$('dit').textContent=ditNLoyer(f);if(e.target.id==='montant'&&$('conv'))$('conv').textContent=conv(f.v)});
feuille.addEventListener('change',e=>{const f=S.form,n=e.target.name;if(!f)return;
 if(e.target.id==='fdepot'){prendre(e.target.files);return}
 if(e.target.id==='fedl'){if(e.target.files.length)prendreEdl(e.target.files);return}
 if(e.target.id==='ffait'){if(e.target.files.length)prendreFait(e.target.files);return}
 if(f.genre==='autofaire'&&n==='qui'){releve();const x=S.voitures.find(o=>o.id===f.v.qui);f.v.date=x?.[f.o]||'';f.v.assureur=x?.assureur||'';dessineForm();feuille.querySelector('[name=qui]:checked')?.focus();return}
 if(f.genre==='litige'&&n==='avec'||f.genre==='factures'&&n==='bien'){releve();dessineForm();feuille.querySelector(`input[name=${n}]:checked,select[name=${n}]`)?.focus();return}
 if(e.target.id==='lliste'){f.v.liste=e.target.checked?'1':'0';return}
 if(f.genre==='compteur'&&(n==='genre'||n==='lieu')){releve();dessineForm();return}
 if(e.target.id==='fphoto'){const x=e.target.files[0];if(!x)return;releve();const suite=(b,u)=>{f.blob=b;f.nomF=x.name||'Photo';f.url=u;if(S.form===f)dessineForm()};if(x.type==='application/pdf')suite(x,'');else image(x,1800).then(b=>suite(b,URL.createObjectURL(b)),()=>erreur('Je n’arrive pas à ouvrir cette image.'));return}
 if(f.genre==='taches'&&n==='crit'){f.critVu=1;$('critdit').textContent=DIT_CRIT[+e.target.value];return}
 if(e.target.id==='frecharge'){lireCopie(e.target.files[0],t=>erreur(t)).then(d=>d&&charger(d));return}
 if(e.target.id==='x-fichier'){const x=e.target.files[0];if(!x)return;releve();if(x.type==='application/pdf')f.blob=x;else image(x,1800).then(b=>{f.blob=b},()=>erreur('Je n’arrive pas à ouvrir cette image.','x-fichier'));return}
 if(f.genre==='rythme'){releve();if(n==='r'){f.v.debut=f.v.du&&+f.v.r>1?debutProbable(f.v.du,+f.v.r):'';dessineForm();feuille.querySelector('[name=r]:checked')?.focus();return}if(n==='du'){f.v.debut=f.v.du?debutProbable(f.v.du,+f.v.r):'';$('rdebutp').innerHTML=choixDebut(f);$('rper').hidden=!f.v.du}$('dit').textContent=ditRythme(f);return}
 if(f.genre==='loyer'&&n==='mois'){releve();const c=compteLoyer(f),e=c.e;if(!f.id)f.v.montant=e.reste?nf2.format(e.reste):'';f.sur='';dessineForm();return}
 if(f.genre==='nloyer'&&n==='depuis'){releve();$('dit').textContent=ditNLoyer(f);return}
 if(f.genre==='bien'&&(n==='toutpart'||n==='moi')||f.genre==='projets'&&n==='domaine'){releve();dessineForm();feuille.querySelector(`[name=${n}]:checked`)?.focus();return}
 if(f.genre!=='mvt'||n!=='bien')return;releve();const v=f.v;if(v.bien==='FR'){v.devise='€';f.dev=0}else if(!f.dev)v.devise='D';
 dessineForm();feuille.querySelector(`[name=${n}]:checked`)?.focus()});
$main.addEventListener('input',e=>{const i=e.target.id,v=e.target.value;if(i==='fq'){S.f.q=v;listeMvts()}if(i==='fbien'){S.f.bien=v;listeMvts()}if(i==='qp'){S.qp=v;listePapiers()}if(i==='etape')S.etape=v;
 if(i==='curseur'){$('cv').textContent=eur(+v);$('cq').textContent=quandPret(projetDe(S.projet),+v)}});
const estCopie=d=>[1,2,3].includes(d?.cockpit)&&!!d.lignes,lireCopie=async(f,dire)=>{try{const d=JSON.parse(await f.text());if(!estCopie(d))throw 0;return d}catch{dire('Ce fichier n’est pas une copie de ton cockpit.')}};
const rienDedans=()=>!S.projets.length&&!S.biens.length&&!S.taches.length&&!S.boite.length&&!S.comptes.length&&!S.papiers.length&&!S.fetes.length&&!S.voitures.length&&!S.compteurs.length;
async function charger(d){
 if(!estCopie(d))return erreur('Ce fichier n’est pas pour ton cockpit.');
 if(rienDedans()){fermer();try{await claude.recharge(d);S.mois='';toast('C’est chargé.')}catch{toast('Le fichier n’a pas pu être chargé.')}return}
 if(!d.base&&!d.bases&&d.date==='2026-12-27T12:00:00.000Z')return erreur('C’est le premier fichier de départ, tu l’as déjà chargé. Prends celui qui s’appelle « mise à jour ».');
 if(!d.base&&!d.bases)return ouvrir({genre:'recharge',data:d});
 const b=(S.reg.recus||[]).includes(d.id)?{ops:[],n:{}}:fusion(d);ouvrir({genre:'fusion',data:d,...b});
}
$main.addEventListener('change',async e=>{if(e.target.id==='fdebut'){const d=await lireCopie(e.target.files[0],t=>{$('errd').textContent=t;$('errd').hidden=false});if(d)charger(d);return}if(e.target.id==='curseur'){const p=avant('projets',S.projet);ecrire([['projets',S.projet,{...p,parMois:+e.target.value||null}]])}});
$main.addEventListener('submit',e=>{e.preventDefault();
 if(e.target.dataset.f==='valise'){const z=$('valise'),x=z.value.trim(),p=avant('projets',S.projet);if(!x)return z.focus();z.value='';p.valises=[...(p.valises||[]),{t:maj1(x),ok:0}];return void ecrire([['projets',S.projet,p]])}
 const t=S.etape.trim();if(!t)return $('etape').focus();S.etape='';$('etape').value='';ecrire([['taches',id(),tacheNeuve({titre:t,projet:S.projet})],toucher(S.projet)])});

let vuMaj=Date.now();document.addEventListener('visibilitychange',()=>{if(document.hidden)return;heure();if(S.pret&&!feuille.open)rendu();if(Date.now()-vuMaj>36e5){vuMaj=Date.now();navigator.serviceWorker?.getRegistration().then(r=>r?.update()).catch(()=>{})}});
if(navigator.serviceWorker?.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>toast('L’appli a été améliorée.',[['Voir',()=>location.reload()]]));

/* Quand le clavier du téléphone monte, la feuille se pose juste au-dessus : le bouton reste visible */
const vv=window.visualViewport;if(vv){const suit=()=>{const k=innerHeight-vv.height-vv.offsetTop;document.documentElement.style.setProperty('--clavier',(k>90&&vv.scale<1.1?Math.round(k):0)+'px')};vv.addEventListener('resize',()=>{suit();requestAnimationFrame(()=>{const a=document.activeElement;if(a?.closest('dialog')&&/^(INPUT|TEXTAREA)$/.test(a.tagName))a.scrollIntoView({block:'nearest'})})});vv.addEventListener('scroll',suit)}

/* Sur un ordinateur : glisser un fichier, coller une capture, et quelques touches */
const recevoir=(fs,txt)=>{if(!S.pret||S.form&&S.form.genre!=='depot'||S.form?.ids)return;if(!S.form)ACT.deposer();if(txt)S.form.v.texte=[S.form.v.texte,txt].filter(Boolean).join('\n');fs.length?prendre(fs):dessineForm()};
for(const n of ['dragover','drop'])document.addEventListener(n,e=>{if(![...e.dataTransfer?.types||[]].some(t=>t==='Files'||t==='text/plain'))return;e.preventDefault();document.body.classList.toggle('glisse',n==='dragover');if(n==='drop')recevoir([...e.dataTransfer.files],e.dataTransfer.files.length?'':e.dataTransfer.getData('text/plain'))});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('glisse')});
document.addEventListener('paste',e=>{const f=[...e.clipboardData?.files||[]];if(f.length){e.preventDefault();recevoir(f)}});
document.addEventListener('keydown',e=>{if(!S.pret||feuille.open)return;if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();return ACT.chercher()}
 if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const v={1:'accueil',2:'biens',3:'projets',4:'argent',5:'papiers'}[e.key];if(v)aller(v);else if(e.key==='n'){e.preventDefault();ACT.deposer()}else if(e.key==='/'){e.preventDefault();ACT.chercher()}});

/* ---------- Démarrage ---------- */
heure();poudre();setInterval(heure,3e5);
$main.addEventListener('scroll',()=>{const b=$main.scrollTop>5;if(b!==('bas' in document.body.dataset))b?document.body.dataset.bas='':delete document.body.dataset.bas},{passive:true});
let large=innerWidth;addEventListener('resize',()=>{if(innerWidth===large&&document.activeElement?.closest?.('dialog'))return;large=innerWidth;poudre();if(S.pret&&S.vue==='accueil'&&!feuille.open)rendu()}); // le clavier qui monte ne redessine rien
async function demarrer(){
 if(navigator.standalone===false&&!DEMO&&!/^file/.test(location.protocol)){$('bandeAccueil').innerHTML='<h1 style="padding-top:14px">Mon cockpit</h1><p class="sous" style="padding-bottom:26px">Trois gestes pour l’installer.</p>';$('suiteAccueil').innerHTML='<div class="corps"><ol class="pose"><li>Dans Safari, touche Partager : le carré avec une flèche vers le haut. S’il n’est pas là, il est derrière les trois points.</li><li>Choisis « Sur l’écran d’accueil ». Laisse « Ouvrir comme app web » activé, puis touche Ajouter.</li><li>Ferme Safari et ouvre Cockpit depuis sa nouvelle icône.</li></ol><p class="gris">Tes données vivront dans cette appli, sur ton téléphone. Elle marche ensuite sans internet.</p></div>';document.body.classList.add('pose');return}
 const lent=setTimeout(()=>patience('Ton cockpit met du temps à s’ouvrir. Ferme l’appli et rouvre-la.'),10000);
 db=await (window.claude?.use?.('db')??null);
 if(!db){clearTimeout(lent);return patience('Ce navigateur refuse d’enregistrer. Ouvre l’appli depuis son icône, hors navigation privée.')}
 const vus=new Set(),noms=Object.keys(COL),panne=()=>{clearTimeout(lent);if(!S.pret)patience('Ton cockpit ne répond plus. Ferme l’appli et rouvre-la.');else toast('Quelque chose s’est arrêté. Ferme l’appli et rouvre-la.')};
 let prevu=0;const planifie=()=>{if(!prevu){prevu=1;requestAnimationFrame(()=>{prevu=0;rendu()})}};
 const arrive=(k,sur)=>{if(sur)vus.add(k);if(vus.size===noms.length+2){clearTimeout(lent);if(!S.pret){S.pret=1;rendu();return}}if(S.pret)planifie()};
 const bon={biens:'nom',mouvements:'date',echeances:'date',taches:'titre',projets:'nom',papiers:'nom',comptes:'nom',releves:'total',mensuel:'nom',boite:'genre',mots:'texte',suivis:'cle',fetes:'nom',voitures:'nom',compteurs:'nom',litiges:'nom',faits:'texte'},tri=x=>x.ordre??x.rang??x.date??x.nom??x.id;
 for(const c of noms)db.collection(c).onSnapshot(s=>{S[COL[c]]=s.docs.map(x=>({...x.data(),id:x.id})).filter(x=>x[bon[c]]!==undefined&&x[bon[c]]!=='').sort((a,b)=>tri(a)<tri(b)?-1:tri(a)>tri(b)?1:0);
  if(c==='mouvements'){S.tous=S.tous.filter(x=>x.montant>0);S.mvts=S.tous.filter(x=>x.pays!=='FR');S.fr=S.tous.filter(x=>x.pays==='FR')}arrive(c,!s.metadata.fromCache||s.docs.length>0)},panne);
 db.doc('reglages/app').onSnapshot(s=>{if(s.exists)S.reg={taux:3.33,debut:'',...s.data()};arrive('reg',!s.metadata.fromCache||s.exists)},panne);
 db.doc('_/ouvert').onSnapshot(s=>{S.ouvert=s.data()?.le||'';arrive('ouvert',true)},panne);
 [dl,as]=await Promise.all(['downloads','assets'].map(n=>Promise.resolve(window.claude.use(n)).catch(()=>null)));if(S.pret&&!feuille.open)planifie();
}
demarrer();
}

