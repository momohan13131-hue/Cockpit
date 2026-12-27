/* ---------- Accueil ----------
   Des tuiles. Allumée, une chose t'attend ; éteinte, elle peut attendre. Une tuile réglée reste éteinte jusqu'au lendemain, puis disparaît. */
const PLUS_BLOC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7.500h13v13H7zM4 16.500v-13h13M10.500 14l2.200 2.200 4-4.400"/></svg>',BULLE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11.500h-8.500L7 20.500v-4H4zM8 9h8M8 12.500h5"/></svg>',DISQUE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500v11M7.500 10.500l4.500 4.500 4.500-4.500M4.500 16v4.500h15V16"/></svg>';
const motsDe=c=>S.mots.filter(x=>x.cle===c),bienDi=i=>i.k==='loyer'||i.k==='bail'?i.x:bienDe(i.x?.bien);
/* Le nom court d'une chose, pour une tuile ; le nom entier est dans la fiche */
const nomC=i=>{const b=bienDi(i)?.nom||'';return i.k==='piece'&&i.x.piece==='com'?`Déclarer ${b} à la mairie`:i.k==='piece'&&i.x.piece==='ret'?`Attestation de retenue, ${b}`:i.k==='du'&&/^tib:/.test(i.x.loi||'')?`Taxe municipale, ${b}`:i.k==='loyers'?`Loyers ${de(nomMois(i.p))}`:nomV(i)};
const icoDi=i=>i.k==='piece'?(i.x.piece==='com'?'mairie':'papiers'):i.k==='loyer'||i.k==='loyers'?'monnaie':i.k==='papier'||i.k==='bail'?'papiers':i.k==='tache'?icoTache(i.x):i.x.loi?(/^enr:/.test(i.x.loi)?'papiers':'mairie'):i.x.pot||i.x.cat==='Impôts'?'mairie':{Assurance:'papiers',Voiture:'voiture',Travaux:'outils',Banque:'monnaie'}[i.x.cat]||'facture';
const domDi=i=>i.k==='tache'&&projetDe(i.x.projet)?domDe(projetDe(i.x.projet)):bienDi(i)||i.k==='loyers'?'tunisie':i.x?.pays==='FR'?'perso':i.k==='du'?'tunisie':i.k==='papier'?(i.x.bien&&i.x.bien!=='FR'?'tunisie':'perso'):'perso';
const jourC=j=>maj1(quand(j).replace(/^le /,'')); // « Jeudi », « 25 février »
const combien=i=>i.k==='du'&&i.x.montant?montantDe(i.x):i.k==='loyer'?arg(i.r):'';
const sousDi=i=>[i.qui||i.x?.qui?`Chez ${esc(i.qui||i.x.qui)}`:'',i.tard?'En retard':i.k==='loyers'?`${i.n} à noter`:i.q&&i.q!=='a'?(i.k==='loyer'?'À recevoir':jourC(i.q)):i.q==='a'?'Cette semaine':'',combien(i)].filter(Boolean).slice(0,2).join(', ');
const marqueMot=c=>{const n=motsDe(c).length;return n?`<i class="bulle">${BULLE}<span class="sr">, ${pl(n,'commentaire','commentaires')}</span></i>`:''};
const tui=(o)=>`<button type="button" class="tui${o.cls?' '+o.cls:''} d-${o.dom||'perso'}" data-act="${o.act||'ouvre'}" ${o.cle?`data-cle="${esc(o.cle)}"`:o.att||''}><i class="rond">${o.svg||dessinIco(o.ico)}</i><span><b>${esc(o.nom)}</b>${o.sous?`<small${o.rose?' class="rose"':''}>${o.sous}</small>`:''}</span>${o.cle?marqueMot(o.cle):''}</button>`;
const tuiDe=(i,o={})=>tui({cle:i.cle,act:i.k==='loyers'?'vue':'ouvre',...(i.k==='loyers'?{cle:'',att:'data-v="biens"'}:{}),ico:icoDi(i),dom:domDi(i),nom:nomC(i),sous:sousDi(i),rose:i.tard,cls:i.c===2?'crit':'',...o});
/* Ce qui a été allumé aujourd'hui, pour montrer éteint ce qui vient d'être réglé. Gardé sur l'appareil, jamais dans tes données */
const lireAllume=()=>{try{const a=JSON.parse(lireL('allume','{}'));return a.j===auj()?a:{j:auj(),l:{}}}catch{return {j:auj(),l:{}}}};
function reglees(on){
 const a=lireAllume(),la=new Set(on.map(i=>i.cle)),n=Object.keys(a.l).length;let neuf=0;
 for(const i of on)if(i.k!=='loyers'&&!a.l[i.cle]){a.l[i.cle]={n:nomC(i),i:icoDi(i),d:domDi(i)};neuf=1}
 if(neuf)garderL('allume',JSON.stringify(a));
 return Object.entries(a.l).filter(([c])=>!la.has(c)).map(([cle,x])=>({cle,...x,mot:motRegle(cle)})).filter(x=>x.mot);
}
const oublierAllume=c=>{const a=lireAllume();delete a.l[c];garderL('allume',JSON.stringify(a))};
/* Pourquoi cette tuile s'est éteinte ; rien si elle a été supprimée */
function motRegle(c){
 const s=S.suivis.find(s=>s.cle===c&&s.jusque>auj()),k=c[0],v=c.slice(2).split('|'),t=k==='t'&&S.taches.find(t=>t.id===v[0]);
 if(k==='t'){if(!t)return '';if(t.fait||t.dernier===auj())return 'Fait'}
 if(s)return s.qui||t?.qui?'Confié':jourC(s.jusque);if(k==='t')return 'Plus tard';
 if(k==='e'){const e=S.ech.find(e=>e.id===v[0]);return !e||e.freq?'Payé':'Plus tard'}if(k==='i')return S.mvts.some(x=>x.pot===+v[0])?'Payé':'';
 const b=bienDe(v[0]);if(k==='l')return b?(etatP(b,v[1]).ok?'Reçu':''):'';if(k==='p'){const p=b&&piecesDe(b).find(x=>x.piece===v[1]&&x.pour===v[2]);return p?.ok?'Fait':p?.non?'Pas concerné':''}
 if(k==='x'){const x=b&&taxesDe(b).find(x=>x.cle===v[1]);return x?.fait?'Payé':''}return '';
}
/* Ce qui peut attendre : remis à plus tard, dates des deux mois, prochaine étape de chaque projet, puis l'important sans date */
function attente(F,ven){
 const l=[],vus=new Set(F.filter(i=>!i.dort).map(i=>i.cle)),met=(i,o)=>{if(!vus.has(i.cle)){vus.add(i.cle);l.push({i,o})}},j=auj(),lim=plusJours(j,60),T=t=>({k:'tache',x:t,cle:'t:'+t.id});
 for(const i of F)if(i.dort)met(i,{sous:[i.qui||i.x?.qui?'Chez '+esc(i.qui||i.x.qui):'',jourC(i.dort)].filter(Boolean).join(', '),rose:0});
 for(const v of ven)if(v.date<=lim&&!['papier','bail'].includes(v.k))met(v,{sous:[jourC(v.date),combien(v)].filter(Boolean).join(', ')});
 const libres=S.taches.filter(t=>!t.fait&&!t.date),et=S.projets.filter(p=>p.etat==='cours').map(suivante).filter(t=>t&&!t.date);
 for(const t of [...et,...libres.filter(t=>Vie.critDe(t)>0)].sort((a,b)=>Vie.critDe(b)-Vie.critDe(a)))met(T(t),{sous:t.qui?'Chez '+esc(t.qui):esc(projetDe(t.projet)?.nom||bienDe(t.bien)?.nom||'Quand tu veux')});
 return l;
}
function vueAccueil(){
 const j=auj(),d=tout(),F=Vie.focus(d,j),on=F.filter(i=>!i.dort),ven=Vie.avenir(d,j),bo=S.boite.length,vide=rienDedans(),cop=S.reg.copie?ecart(S.reg.copie,j):-1,an=+j.slice(0,4);
 // la copie de secours et les règles d'impôt : ce qui s'use tout seul se rappelle tout seul
 const copie=!vide&&(cop>14||cop<0&&S.biens.length+S.taches.length>0),regles=S.biens.length>0&&an>=2027&&j>=an+'-01-10'&&(S.reg.regles||0)<an,n=on.length+(bo?1:0)+(copie?1:0)+(regles?1:0);
 $('bandeAccueil').innerHTML=`<div class="haut"><span class="jour">${maj1(nomJour(j))} ${date(j,0)}</span><span class="outils"><button type="button" data-act="chercher" aria-label="Chercher"><svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="9.500" cy="9.500" r="6.500"/><path d="m14.500 14.500 5 5"/></svg></button><button type="button" data-act="reglages" aria-label="Réglages"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M2 6h10M17 6h3M2 16h3M10 16h10"/><circle cx="14.500" cy="6" r="2.500"/><circle cx="7.500" cy="16" r="2.500"/></svg></button></span></div>
 <h1>${vide?'Prêt à servir':!n?'Rien ne t’attend':n===1?'Une chose t’attend':`${n} choses t’attendent`}</h1>${vide?'<p class="sous">Charge ton fichier de départ, ou commence de zéro.</p>':''}`;
 if(vide){$('suiteAccueil').innerHTML=`<div class="corps"><div class="bloc"><h2>Ton fichier de départ</h2><p class="gris" style="margin:6px 0 14px">Tes biens, tes projets et tes dates, déjà rangés. Il sert aussi à reprendre une copie de secours.</p><label class="btn plein fich">Choisir le fichier<input type="file" id="fdebut" accept=".json,.txt,application/json,text/plain"></label><p class="err" id="errd" role="alert" style="margin-top:10px" hidden></p></div><div class="bloc"><h2>De zéro</h2><p class="gris" style="margin:6px 0 14px">Une phrase suffit pour commencer.</p><button type="button" class="btn" data-act="deposer">Déposer quelque chose</button></div></div>`;return}
 // toutes les critiques, puis jusqu'à six tuiles ; le reste est derrière la dernière
 const N0=Math.max(6,on.filter(i=>i.c===2).length),N=S.toutfoc||on.length<=N0+1?99:N0,fin=reglees(on),att=attente(F,ven),pt=S.reg.point,semaine=!(pt&&ecart(pt,j)<7&&!(jourDe(j).getDay()===0&&pt!==j)),pro=ven[0],pa=S.papiers.filter(p=>p.fin&&p.fin<=plusJours(j,60)).length;
 $('suiteAccueil').innerHTML=`<div class="corps acc"><div class="pastilles"><button type="button" data-act="vue" data-v="dates">${dessinIco('calendrier')}<span><b>Ce qui arrive</b><small>${pro?jourC(pro.date):'Rien de prévu'}</small></span></button><button type="button" data-act="vue" data-v="papiers">${dessinIco('papiers')}<span><b>Papiers</b><small>${pa?pl(pa,'à renouveler','à renouveler'):S.papiers.length?pl(S.papiers.length,'rangé','rangés'):'Ranger le premier'}</small></span></button>${semaine?`<button type="button" class="point" data-act="point">${PLUS_BLOC}<span><b>Le point de la semaine</b><small>Cinq minutes</small></span></button>`:''}</div>
 ${n||fin.length?`<h2 class="sr">Ce qui t’attend</h2><div class="grille">${on.slice(0,N).map(i=>tuiDe(i)).join('')}${on.length>N?tui({act:'toutfoc',svg:`<em>+${on.length-N}</em>`,nom:'Voir la suite',sous:pl(on.length-N,'autre chose','autres choses'),dom:'tunisie'}):''}${bo?tui({act:'toutvoir',svg:PLUS_BLOC,nom:bo>1?`Valider les ${bo} cartes`:'Valider une carte',sous:bo>1?'Cinq minutes':'Une minute',dom:'perso'}):''}${copie?tui({act:'sauver',svg:DISQUE,nom:'Faire une copie de secours',sous:cop<0?'Jamais faite':`Il y a ${cop} jours`,dom:'famille',cls:'copie'}):''}${regles?tui({act:'regles',ico:'mairie',nom:`Revoir les règles d’impôt ${an}`,sous:'Une fois par an',dom:'tunisie'}):''}${fin.map(x=>tui({cle:x.cle,svg:coche,nom:x.n,sous:x.mot,dom:x.d,cls:'fini'})).join('')}</div>`:''}
 ${att.length?`<div class="sousciel"><h2>Peut attendre</h2><button type="button" class="lien" data-act="vue" data-v="dates">Tout voir</button></div><div class="grille serre">${att.slice(0,6).map(({i,o})=>tuiDe(i,{...o,cls:'off'})).join('')}</div>`:''}</div><div id="etat2" class="etat2"></div>`;
}

/* ---------- Ce qui arrive : l'année devant toi, puis tout ce qui n'a pas de date ---------- */
function vueDates(){
 const j=auj(),ven=Vie.avenir(tout(),j),mm=S.frise&&ven.some(v=>v.date.slice(0,7)===S.frise)?S.frise:'',l=mm?ven.filter(v=>v.date.slice(0,7)===mm):ven.slice(0,S.toutven?99:12),sans=parPresse(S.taches.filter(t=>!t.fait&&!t.date));
 $('v-dates').innerHTML=`<div class="bande fin"><div class="haut"><button type="button" class="retour" data-act="vue" data-v="accueil">${fleche}Accueil</button><button type="button" class="retour" data-act="prevoir">Ajouter</button></div><h1>Ce qui arrive</h1><p class="sous">${ven[0]?`D’abord : ${esc(minus(nomV(ven[0])))}, ${quand(ven[0].date)}`:'Aucune date à venir.'}</p></div><div class="corps"><div class="deuxcol"><div class="bloc">${frise(ven,mm)}
 ${l.length?`<ul class="liste">${l.map(ligneDate).join('')}</ul>${!mm&&ven.length>12?`<button type="button" class="lien" data-act="toutven">${S.toutven?'Garder les premières':`Et ${pl(ven.length-12,'autre','autres')}`}</button>`:''}`:'<p class="gris">Rien de prévu. Les dates notées apparaîtront ici, mois par mois.</p>'}${mm?'<button type="button" class="lien" data-act="friseoff">Voir les prochaines dates</button>':''}</div>
 <div class="bloc"><div class="titre2"><h2>Sans date</h2><button type="button" class="lien" data-act="tache">Ajouter</button></div>${sans.length?`<ul class="fos">${sans.map(t=>ligneTache(t,1)).join('')}</ul>`:'<p class="gris">Tout ce que tu as noté a une date.</p>'}</div></div></div>`;
}
/* Ce qui désigne une ligne à payer ou un papier attendu, pour ses boutons */
const cleDu=x=>x.pot?`data-pot="${x.pot}"`:x.loi?`data-id="${esc(x.bien)}" data-c="${esc(x.loi)}"`:`data-id="${esc(x.id)}"`,clePiece=x=>`data-id="${esc(x.bien)}" data-p="${x.piece}" data-y="${esc(x.pour)}"`;
const minus=s=>/^[A-ZÉÈÀ][a-zéèêàç’]+( |$)/.test(s)&&!S.biens.some(b=>s.startsWith(b.nom))?s[0].toLowerCase()+s.slice(1):s;
const SYMB={tache:'<i class="sy tache"></i>',du:'<i class="sy du"></i>',papier:'<i class="sy papier"></i>',bail:'<i class="sy papier"></i>',piece:'<i class="sy papier"></i>'};
function ligneDate(v){const x=v.x,c=v.k==='tache'?Vie.critDe(x):v.k==='du'?Vie.critDu(x):v.k==='piece'?2:0,a=v.k==='papier'?'papier':v.k==='bail'?'bien':'ouvre';
 return `<li><button type="button" class="corpsl" data-act="${a}" ${a==='ouvre'?`data-cle="${esc(v.cle)}"`:`data-id="${esc(x.id||'')}"`}><b>${SYMB[v.k]}${esc(v.k==='papier'?x.nom:nomV(v))}</b><span class="m">${v.k==='du'&&x.montant?montantDe(x):''}</span><small>${c===2?etiqCrit(2):''}<span>${maj1(quand(v.date).replace(/^le /,''))}${v.k==='papier'?', date limite':''}${x.freq?', '+freqDit(x.freq):''}</span>${v.k==='tache'?quiEt(x):''}${v.k==='bail'?'':appart(x)}</small></button></li>`}
const freqDit=f=>(FREQT.find(q=>q[0]===f)?.[1].toLowerCase()||`tous les ${esc(f)} mois`);
const frise=(ven,mm)=>`<div class="frise">${Array.from({length:12},(_,i)=>ajoutMois(mc(),i)).map(m=>{const l=ven.filter(v=>v.date.slice(0,7)===m);return `<button type="button" data-act="frise" data-m="${m}" aria-pressed="${m===mm}" aria-label="${maj1(nomMois(m,1))} : ${l.length?pl(l.length,'date','dates'):'rien'}"${l.length?'':' disabled'}><span>${l.slice(0,6).map(v=>SYMB[v.k]).join('')}</span><small>${nomMois(m)[0].toUpperCase()}</small></button>`}).join('')}</div><p class="cles">${SYMB.tache}à faire ${SYMB.du}à payer ${SYMB.papier}date limite</p>`;

/* À valider : une carte à la fois, à la couleur de son domaine */
const deCarte=b=>b.projet&&projetDe(b.projet)?projetDe(b.projet):b.bien&&b.bien!=='FR'?{domaine:'tunisie',icone:'cle',...b}:b;
const ouCarte=b=>b.projet&&projetDe(b.projet)?projetDe(b.projet).nom:DOMAINES[domDe(deCarte(b))];
function detail(b){
 if(b.genre==='projet')return `${b.but?`<p>${esc(b.but)}</p>`:''}${b.etapes?.length?`<ul class="et">${b.etapes.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}`;
 const l=[b.montant?brut(b.montant,b.devise):'',b.genre==='mensuel'?freqDit(b.freq||1):'',b.bien!==undefined&&b.bien!==''?nomBien(b.bien):'',b.genre==='loyer'?nomMois(b.mois,1):'',b.date?quand(b.date):'',b.fin?'jusqu’au '+date(b.fin,1):'',b.projet&&projetDe(b.projet)?projetDe(b.projet).nom:''].filter(Boolean);
 return l.length?`<p class="fort">${esc(maj1(l.join(', ')))}</p>`:'';
}
const carte=b=>`<div class="carte d-${domDe(deCarte(b))}" data-carte="${esc(b.id)}"><p class="etiq">${pastille(deCarte(b),'ptite')}${esc(ouCarte(b))}${b.genre==='tache'&&critT(b)||`<span>${GENRES[b.genre]||'Note'}</span>`}</p><h3>${esc(b.titre||b.nom)}</h3>${detail(b)}${b.fichier?'<p class="gris petit">Avec la photo.</p>':''}${b.pourquoi?`<p class="gris petit">${esc(b.pourquoi)}</p>`:''}<div class="actions"><button type="button" class="btn" data-act="bnon" data-id="${esc(b.id)}">Non</button><button type="button" class="btn" data-act="bmod" data-id="${esc(b.id)}">Modifier</button><button type="button" class="btn plein" data-act="boui" data-id="${esc(b.id)}">Oui</button></div></div>`;
const tacheNeuve=o=>({titre:'',date:'',projet:'',bien:'',freq:0,note:'',rang:Date.now()+Math.random(),fait:'',semaine:'',...o});
function opsDe(b){ // une carte acceptée devient des lignes de la base
 const D=v=>b.devise==='€'?Math.round(v*S.reg.taux*1000)/1000:v,fr=b.bien==='FR',lieu=fr?{bien:'',pays:'FR'}:{bien:b.bien||''},mt=b.montant?(fr?(b.devise==='€'?b.montant:Math.round(b.montant/S.reg.taux*100)/100):D(b.montant)):null,g=b.genre,looks={domaine:b.domaine||'',icone:b.icone||''};
 if(g==='tache')return [['taches',id(),tacheNeuve({titre:b.titre,date:b.date||'',projet:b.projet||'',bien:fr?'':b.bien||'',freq:b.freq||0,note:b.note||'',...(b.crit===undefined?{}:{crit:b.crit}),...(b.qui?{qui:b.qui}:{})})],b.projet&&toucher(b.projet)];
 if(g==='idee')return [['projets',id(),{nom:b.titre,but:b.but||'',etat:'idee',ordre:Date.now(),touche:auj(),...looks}]];
 if(g==='projet'){const p=id();return [['projets',p,{nom:b.titre,but:b.but||'',etat:b.etat||'cours',ordre:Date.now(),touche:auj(),cible:b.cible||null,mis:b.mis||null,parMois:b.parMois||null,forme:b.forme||'',...looks}],...(b.etapes||[]).map((t,i)=>['taches',id(),tacheNeuve({titre:t,projet:p,rang:i+1})])]}
 if(g==='papier')return opsPapier(id(),{nom:b.titre,fin:b.fin||'',ou:b.ou||'',bien:b.bien||'',note:b.note||'',fichier:b.fichier||'',type:b.type||''},b.prevenir??60);
 if(g==='mensuel')return [['mensuel',id(),{nom:b.titre,sens:b.sens||'depense',montant:b.montant,devise:b.devise||'€',freq:b.freq||1,jour:b.jour||null}]];
 if(g==='loyer'){const x=bienDe(b.bien);return [versement(x,b.mois,mt||attendu(x,b.mois),b.date||auj()),b.fichier&&['papiers',id(),{nom:b.titre,fin:'',ou:'',bien:b.bien,note:'',fichier:b.fichier,type:b.type||''}]]}
 const base={type:g==='entree'?'entree':'depense',cat:b.cat||'Autre',...lieu,montant:mt,date:b.date||auj(),note:b.titre||''},piece=b.fichier&&['papiers',id(),{nom:b.titre||'Facture',fin:'',ou:'',bien:b.bien||'',note:'',fichier:b.fichier,type:b.type||''}];
 return g==='avenir'||base.date>auj()?[['echeances',id(),{...base,freq:b.freq||0}],piece]:[['mouvements',id(),base],piece];
}
const opsPapier=(i,p,prev)=>[['papiers',i,p],p.fin&&prev>0&&plusJours(p.fin,-prev)>auj()&&!(p.fin===bienDe(p.bien)?.bailFin&&S.taches.some(t=>t.id==='bail-'+p.bien))&&['taches','fin-'+i,tacheNeuve({titre:'Renouveler ou arrêter : '+p.nom,bien:p.bien==='FR'?'':p.bien||'',date:plusJours(p.fin,-prev),note:'Date limite : '+date(p.fin,1)})]];
const toucher=i=>{const p=avant('projets',i);return p&&['projets',i,{...p,touche:auj()}]};
