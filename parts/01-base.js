/* Ce que garde la base de la page. Les montants des mouvements et des échéances sont en dinars, sauf pays 'FR' (en euros).
   taches/{id}      titre, date 'AAAA-MM-JJ' ou '', projet, bien, freq (mois ; -7 : chaque semaine ; 0 : une fois), note, rang, fait '' ou date, semaine : le lundi où elle a été choisie,
                    crit 0 normal, 1 important, 2 critique (absent : proposé d'après le titre), qui : la personne qui s'en occupe, '' pour soi,
                    cree : le jour où elle a été notée (avant la version 6, seul rang le disait, voir Vie.neLe),
                    rep : la réponse notée en la réglant (« Choisir les bacs » : en bois)
   projets/{id}     nom, but, etat 'cours' 'pause' 'idee' 'fini', ordre, touche (dernière activité), cible, mis, parMois en euros, forme 'maison' : se construit sur sa page, domaine et icone (voir DOMAINES et ICONES) ;
                    jour et retour : la date qui compte (départ, jour J) et la fin ; budget en euros ; valises [{t,ok}] : la liste à emporter ; modele : voir Vie.MODELES
   papiers/{id}     nom, fin (date limite), ou (où est l'original), bien, note, fichier (id du fichier déposé), type ; piece et pour : sa place dans la liste des papiers du bien (voir piecesDe) ;
                    projet : un billet, une réservation ; voiture : un papier de la voiture ; salle et prise : une photo de l'état des lieux ; mvt : la facture de cette dépense ; litige : à quel dossier il sert
   comptes/{id}     nom, solde, devise '€' ou 'D', dette, projet (compte pour cette somme à réunir), maj
   releves/{date}   total en euros, un par jour où les soldes ont changé
   mensuel/{id}     nom, sens, montant, devise, freq en mois (1, 3, 12), jour : ce qui revient en France
   boite/{id}       « À valider » : genre (voir GENRES) et ses champs, titre, pourquoi, source, rang. C'est la porte d'entrée : le dépôt, Claude, et plus tard le Mac y écrivent
   biens/{id}       nom, forme, loyers [{depuis,montant}] par mois, part et retenue en %, jour ; rythme 3 ou 12 et terme {debut,du} si le loyer se règle au trimestre ou à l'année (voir Calc.periode) ; valeur, usage 'logement' ou 'local', tib : qui paie la taxe municipale, adresse ; le bail : locataire, tel, bailDebut, bailFin, caution, paye, note ; anciens : les baux d'avant
   mots/{id}        les commentaires posés sur une tuile : cle (la chose, voir Vie.cleDe), nom de la tuile ce jour-là, texte, le (date et heure), rang, lu : vide tant qu'aucune IA ne l'a traité.
                    L'IA du Mac lira ceux-là et proposera dans boite ; rien d'autre ne lui est ouvert en écriture
   suivis/{id}      ce qui est remis à plus tard ou confié : cle, jusque (la tuile reste éteinte jusqu'à ce jour), qui (la personne, pour ce qui n'est pas une tâche), fois : combien de fois on l'a remis
   fetes/{id}       un anniversaire : nom, jour 'MM-JJ' ou '', annee de naissance ou null, avant (jours), idees (une par ligne, rien que pour soi), offerts [{an,quoi}], pret et vu : la date pour laquelle c'est réglé
   voitures/{id}    nom, pays 'FR' ou 'TN', km et kmLe, ct, assurance et revision : les prochaines dates, assureur, assistance (téléphone), note, entretien [{date,quoi,km}] quand rien n'a été payé
   compteurs/{id}   nom, genre 'elec' 'gaz' 'eau', lieu 'FR' ou un bien, prix de l'unité et abo par mois, en euros en France et en dinars ailleurs, tous : un relevé tous les n mois (0 : sans rappel), releves [{d,v}]
   litiges/{id}     un dossier : nom, bien, avec 'loc' ou 'autre' et qui, depuis, but, etat 'cours' 'fini', fin, issue, ordre, cree
   faits/{id}       ce qui s'y range : litige ('' : une relance envoyée sans dossier ouvert), bien, jour, genre (voir GENRE_FAIT), texte, rang ; une photo est une ligne à part, avec : son fait, fichier, type
   mouvements, echeances : voir la partie Biens ; projet, voiture et km : à quoi se rattache une dépense ; un loyer porte mois (le premier) et nb (combien de mois il couvre, absent : un seul) ; taxe : la taxe que règle ce mouvement ('enr:date du bail', 'tib:année'), quittance : le jour où elle a été faite ;
                    charge 'loc' : payée à la place du locataire, rendu : le jour où il l'a remboursée, litige : le dossier
   biens/{id}       revu : l'anniversaire du bail pour lequel on a gardé le même loyer
   reglages/app garde aussi regles (la dernière année où les règles d'impôt ont été revues), point (dernier point de la semaine), copie (dernière copie), recus (fichiers déjà chargés), nom et signature pour les quittances, pastille */
const $=i=>document.getElementById(i),$main=$('main'),feuille=$('feuille'),zt=$('toast');
const {ajoutMois,ajoutDate,douze,p2,attendu,estLoyer,moisDe,rythme,periode,moisP,attenduP,duP}=Calc,{plusJours,ecart,lundi,avance}=Vie;
const DEPENSES=['Travaux','Syndic','STEG','SONEDE','Internet','Assurance','Impôts','Banque','Voiture','Autre'],DEPENSES_FR=['Courses','Maison','Voiture','Abonnement','Assurance','Impôts','Loisirs','Banque','Autre'],ENTREES=['Autre'];
const FREQ=[[0,'Une seule fois'],[1,'Tous les mois'],[2,'Tous les 2 mois'],[3,'Tous les 3 mois'],[6,'Tous les 6 mois'],[12,'Tous les ans']],FREQT=[FREQ[0],[-7,'Toutes les semaines'],...FREQ.slice(1)];
const GENRES={tache:'Tâche',projet:'Projet',papier:'Papier',loyer:'Loyer reçu',depense:'Dépense',entree:'Entrée',avenir:'À payer',mensuel:'Chaque mois',idee:'Idée',fete:'Anniversaire',cadeau:'Idée cadeau'};
const COL={biens:'biens',mouvements:'tous',echeances:'ech',taches:'taches',projets:'projets',papiers:'papiers',comptes:'comptes',releves:'releves',mensuel:'mensuel',boite:'boite',mots:'mots',suivis:'suivis',fetes:'fetes',voitures:'voitures',compteurs:'compteurs',litiges:'litiges',faits:'faits'};
const DEMO=!!window.COCKPIT_DEMO,sac=new Map(),lireL=(k,d)=>{if(DEMO)return sac.get(k)??d;try{return localStorage.getItem(k)??d}catch{return d}},garderL=(k,v)=>{if(DEMO)return void sac.set(k,v);try{localStorage.setItem(k,v)}catch{}};
const S={vue:'accueil',mois:'',devise:lireL('devise','D'),reg:{taux:3.33,debut:''},pret:0,f:{type:'',bien:'',q:''},form:null,projet:'',bien:'',mvts:[],fr:[],frise:'',etape:'',qp:'',auto:'',ouvert:'',litige:'',anaB:'',anaM:'',anaT:''};
for(const k of Object.values(COL))S[k]=[];
let db=null,dl=null,as=null;

/* Textes, nombres, dates */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Pour l'affichage seulement : une ligne ne commence jamais par « : », et un nombre garde son unité. Jamais dans un champ, le texte tapé ne change pas */
const joli=s=>esc(s).replace(/ (?=[:;?!»](?:\s|$|&))/g,'\u00a0').replace(/« /g,'«\u00a0').replace(/(\d) (?=(?:€|%|D|h|km|kWh|m²|\d{3})(?![\p{L}\d]))/gu,'$1\u00a0');
const nf=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}),nf2=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:3,useGrouping:false}),nfc=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});
const esp=s=>s.replace(/\u202f/g,'\u00a0'),aff=v=>Math.round(S.devise==='€'?v/S.reg.taux:v)||0;   // un montant en dinars, arrondi dans la monnaie affichée
const sig=n=>esp(nf.format(Math.abs(n)))+'\u00a0'+S.devise,arg=v=>(aff(v)<0?'−':'')+sig(aff(v));
const eur=v=>(Math.round(v)<0?'−':'')+esp(nf.format(Math.abs(Math.round(v)||0)))+'\u00a0€',brut=(v,d)=>(v<0?'−':'')+esp((Number.isInteger(Math.round(v*100)/100)?nf:nfc).format(Math.abs(v)))+'\u00a0'+(d||'D');
const enE=(v,d)=>d==='€'?v:v/S.reg.taux,pc=x=>Math.round(x*100)+'\u00a0%';
const jourDe=j=>{const [a,b,c]=j.split('-').map(Number);return new Date(a,b-1,c)};
const auj=()=>Vie.iso(new Date()),mc=()=>auj().slice(0,7);
const nomMois=(m,an)=>new Intl.DateTimeFormat('fr-FR',an?{month:'long',year:'numeric'}:{month:'long'}).format(jourDe(m+'-01'));
/* Le nom d'une période de loyer : « janvier », « janvier à mars », « l'année 2027 » */
const PAR={1:'par mois',3:'par trimestre',12:'par an'};
const nomP=(b,p,an)=>{const r=rythme(b),z=ajoutMois(p,r-1);return r===1?nomMois(p,an):r===12&&p.slice(5)==='01'?'l’année '+p.slice(0,4):p.slice(0,4)===z.slice(0,4)?`${nomMois(p)} à ${nomMois(z,an)}`:`${nomMois(p,1)} à ${nomMois(z,1)}`};
const nomJour=j=>new Intl.DateTimeFormat('fr-FR',{weekday:'long'}).format(jourDe(j));
const maj1=Vie.maj,de=s=>(/^[aeiouhéy]/i.test(s)?'d’':'de ')+s;
const date=(j,an)=>{const d=jourDe(j),n=d.getDate();return (n===1?'1er':n)+' '+new Intl.DateTimeFormat('fr-FR',an||j.slice(0,4)!==auj().slice(0,4)&&an!==0?{month:'long',year:'numeric'}:{month:'long'}).format(d)};
const quand=j=>{const n=ecart(auj(),j);return n===0?'aujourd’hui':n===1?'demain':n===-1?'hier':n>1&&n<7?nomJour(j):'le '+date(j)};
const pl=(n,un,des)=>n+' '+(n>1?des:un);
const nombre=s=>{const v=parseFloat(String(s).replace(/[\s\u00a0\u202f€D]/g,'').replace(',','.'));return Number.isFinite(v)?v:NaN};
const debut=()=>S.reg.debut||mc();
const bienDe=id=>S.biens.find(b=>b.id===id),projetDe=id=>S.projets.find(p=>p.id===id),nomBien=id=>id==='FR'?'France':id?(bienDe(id)?.nom||'Ancien bien'):'Général';
const bornes=()=>{const ms=[debut(),mc(),...S.mvts.map(moisDe)].sort();return [ms[0],ajoutMois(debut()>mc()?debut():mc(),12)]};
const croix='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3 3 17"/></svg>',fleche='<svg viewBox="0 0 10 18" aria-hidden="true"><path d="M9 1 1 9l8 8"/></svg>',coche='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.500 4 4 8-9"/></svg>';

/* Enregistrer : l'affichage suit la base, qui rend tout de suite ce qu'on vient d'écrire */
const id=()=>db?db.collection('taches').doc().id:'x';
const copie=o=>JSON.parse(JSON.stringify(o)),avant=(c,i)=>{const x=S[COL[c]].find(o=>o.id===i);if(!x)return null;const {id:_,...r}=x;return copie(r)};
const NON='Pas enregistré. Recommence ; si ça continue, vérifie la place libre sur l’appareil.';
async function ecrire(ops,texte,plus){
 if(!db)return toast('Le cockpit n’est pas encore ouvert. Rien n’a été enregistré.');
 ops=ops.filter(Boolean);const q=S.avec;if(q&&texte&&texte!==ANNULE){S.avec=null;const l=opsTache(q.tache,null,ops).filter(Boolean);if(l.length){ops=[...ops,...l];texte+=' La tâche est cochée.'}}
 const inverse=ops.map(([c,i])=>[c,i,avant(c,i)]);
 try{await Promise.all(ops.map(([c,i,d])=>d?db.collection(c).doc(i).set(d):db.collection(c).doc(i).delete()));
  if(texte){toast(texte,[...(plus?[plus]:[]),['Annuler',()=>ecrire(inverse,ANNULE)]]);if(texte!==ANNULE)noter(texte,ops,inverse)}return true}
 catch(e){toast(NON);return false}
}
/* Les quinze derniers changements, pour revenir en arrière même le lendemain. On n'annule que si rien n'a rebougé depuis */
const ANNULE='Annulé.',journal=()=>{try{return JSON.parse(lireL('journal','[]'))}catch{return []}};
const noter=(texte,apres,inverse)=>garderL('journal',JSON.stringify([{le:Date.now(),texte,apres,inverse},...journal()].slice(0,15)));
const pareil=(a,b)=>JSON.stringify(trie(a))===JSON.stringify(trie(b)),trie=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.keys(o).sort().map(k=>[k,trie(o[k])])):Array.isArray(o)?o.map(trie):o??null;
const annulable=q=>q.apres.every(([c,i,d])=>c==='releves'||pareil(avant(c,i),d));
const reglage=o=>db?db.doc('reglages/app').set(S.reg={...S.reg,...o}).then(()=>true,()=>{toast(NON);return false}):Promise.resolve(false);
let minuteur;
function toast(t,actions=[]){const z=zt;z.replaceChildren();clearTimeout(minuteur);z.vu=performance.now();if(!t)return;
 const s=document.createElement('span');s.textContent=t;z.append(s);
 for(const [n,f] of actions){const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{toast('');f()};z.append(b)}
 (feuille.open?feuille:document.body).append(z);minuteur=setTimeout(()=>toast(''),actions.length?8000:4500)}

/* Ce qui arrive : les lignes notées, plus l'impôt de chaque année finie que la page a calculé */
function aVenir(){
 const l=S.ech.map(e=>({...e})),an=+mc().slice(0,4);
 for(let y=+debut().slice(0,4);y<an;y++){const t=Math.round(Calc.annee(S,y,mc()).total);if(t>0&&!S.mvts.some(x=>x.pot===y))l.push({pot:y,type:'depense',cat:'Impôts',bien:'',montant:t,date:(y+1)+'-02-25',freq:0,note:`Impôt sur les loyers de ${y}`})}
 for(const b of S.biens)for(const t of taxesDe(b))if(!t.fait&&!t.muet&&!dejaEnTache(b,t.quoi))l.push({loi:t.cle,type:'depense',cat:'Impôts',bien:b.id,montant:t.montant,date:t.date,freq:0,note:t.action});
 return l.sort((a,b)=>a.date<b.date?-1:1);
}
const titre=x=>x.note||(estLoyer(x)?'Loyer '+nomBien(x.bien):x.cat==='Autre'?(x.type==='entree'?'Autre entrée':'Autre dépense'):x.cat);
const montantDe=x=>x.pays==='FR'?brut(x.montant,'€'):arg(x.montant);
const tout=()=>({biens:S.biens,mvts:S.mvts,ech:aVenir(),taches:S.taches,papiers:S.papiers,pieces:S.biens.flatMap(piecesDues),suivis:S.suivis,fetes:S.fetes,voitures:S.voitures,compteurs:S.compteurs,litiges:S.litiges,faits:S.faits,debut:debut()});
/* Le nom d'une chose, en entier */
const enPhrase=s=>/^((Mon|Ma|Mes|Notre|Nos|Le|La|Les) |L[’'](?=\S)|(Maman|Papa|Mamie|Mamy|Papi|Papy|Tata|Tonton)(?=\s|$))/.test(s)?s[0].toLowerCase()+s.slice(1):s,deQui=s=>de(enPhrase(s)).replace(/^de le /,'du ').replace(/^de les /,'des ');
const AUTOS={ct:'Contrôle technique',assurance:'Assurance',revision:'Révision'},UNITES={elec:['kWh','d’électricité','eclair'],gaz:['m³','de gaz','flamme'],eau:['m³','d’eau','goutte']};
const nomV=v=>v.k==='litige'?`Où en est « ${v.x.nom} » ?`:v.k==='fete'?`Anniversaire ${deQui(v.x.nom)}`:v.k==='auto'?`${AUTOS[v.p]}, ${enPhrase(v.x.nom)}`:v.k==='compteur'?`Relever le compteur ${UNITES[v.x.genre]?.[1]||''}${bienDe(v.x.lieu)?`, ${bienDe(v.x.lieu).nom}`:''}`:v.k==='revision'?`${v.ans>1?v.ans+' ans':'Un an'} de bail, ${v.x.nom}`:v.k==='tache'?v.x.titre:v.k==='loyer'?`Loyer de ${v.x.nom}`:v.k==='loyers'?`Loyers ${de(nomMois(v.p))}`:v.k==='du'?titre(v.x):v.k==='bail'?'Fin du bail de '+v.x.nom:v.k==='piece'?v.x.action:v.x.nom+', date limite';
const moisSuivi=()=>mc()<debut()?debut():mc();
const netMois=()=>{const m=moisSuivi(),b=Calc.mois(S,m,mc());return {m,b,net:b.loyers+b.manque+b.autres-b.dep-b.gardePrevu}};

function objectifDe(p){const l=S.comptes.filter(c=>c.projet===p.id),mis=l.length?l.reduce((s,c)=>s+enE(c.solde,c.devise),0):p.mis||0;const o=Vie.objectif(p.cible,mis,p.parMois,auj());return o&&{...o,mis,lies:l.length}}

/* Chaque projet a sa couleur, celle de son domaine, et son dessin : on le reconnaît partout où il passe */
const DOMAINES={tunisie:'Tunisie',maison:'Maison',famille:'Famille',perso:'Perso'};
const ICONES={calendrier:'M4 6.500h16V20.500H4zM4 10.500h16M8.500 3.500v4.500M15.500 3.500v4.500',mairie:'M3 9.500 12 4l9 5.500M3 9.500h18M5.500 9.500V18M10 9.500V18M14 9.500V18M18.500 9.500V18M3 20.500h18',telephone:'M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z',maison:'M4 21V10.500L12 4l8 6.500V21M9.500 21v-6h5v6M2.500 21h19',cle:'M12.500 8.500a4.500 4.500 0 1 1-9 0 4.500 4.500 0 0 1 9 0zM11.300 11.500l9.200 9M17 17.200l2.500-2.500M14 14.200l2-2',immeuble:'M5 21V3.500h10V21M15 9h4v12M3 21h18M8.500 7.500h3M8.500 11.500h3M8.500 15.500h3',facture:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9.500 8h5M9.500 12h5',papiers:'M6 3h8l5 5v13H6zM14 3v5h5M9.500 13h6M9.500 17h6',monnaie:'M2.500 6.500h19v11h-19zM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM5.500 12h.8M17.700 12h.8',outils:'M4 20.500l9-9M10.500 5.500l8 8M8.500 7.500 13 3l8 8-4.500 4.500z',plante:'M12 21v-8M12 13c0-4.200-3-6.500-8.500-6.500C3.500 10.700 6.500 13 12 13zM12 15.500c0-3.700 2.600-5.700 8.500-5.700 0 4.200-3 5.700-8.500 5.700z',mallette:'M3 8h18v12H3zM9 8V4.500h6V8M3 13.500h18M12 12.500V15',ampoule:'M9.500 17.500h5M10 20.500h4M8.700 14.700a6 6 0 1 1 6.600 0c-.6.5-.8 1.300-.8 2.800h-5c0-1.500-.2-2.300-.8-2.800z',loupe:'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.300 15.300l5.200 5.200',famille:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.500 20c0-3.500 2.300-5.500 5.500-5.500s5.500 2 5.500 5.500M16.500 12a2.400 2.400 0 1 0 0-4.800M17 14.800c2.200.4 3.700 2.100 3.700 5.200',ecole:'M2.500 9.500 12 5l9.500 4.500L12 14zM6.500 11.700v4.800c1.600 1.500 3.400 2 5.500 2s3.900-.5 5.500-2v-4.800M21.500 9.500v5',soleil:'M12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',appareil:'M8 2.500h8A1.500 1.500 0 0 1 17.500 4v16a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 20V4A1.500 1.500 0 0 1 8 2.500zM11 18.500h2',voiture:'M3 16.500v-4.300L5.500 6.500h13l2.500 5.700v4.300zM3 12.200h18M6 16.500V19M18 16.500V19M6.500 14.300h1M16.500 14.300h1',valise:'M4 8h16v12H4zM9 8V4.500h6V8M8.500 8v12M15.500 8v12',train:'M7 3.500h10a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5.500a2 2 0 0 1 2-2zM5 10.500h14M8.500 14h.6M14.900 14h.6M8 17l-2 3.500M16 17l2 3.500',gateau:'M3.500 20.500h17M5 20.500V13h14v7.500M5 16.300c1.200 0 1.200 1.100 2.300 1.100s1.200-1.100 2.400-1.100 1.200 1.100 2.300 1.100 1.200-1.100 2.300-1.100 1.200 1.100 2.400 1.100S17.800 16.300 19 16.300M8.500 13v-3M12 13v-3M15.500 13v-3M8.500 6.800v.4M12 6.800v.4M15.500 6.800v.4',cadeau:'M4.500 11.500h15v9h-15zM3.500 7.500h17v4h-17zM12 7.500v13M12 7.500c-1.200-4-6-4.800-6-2 0 2 3 2 6 2zM12 7.500c1.200-4 6-4.800 6-2 0 2-3 2-6 2z',etoile:'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z'};
/* Les dessins qui ne servent qu'à l'appli, pas proposés pour un projet */
const TRACES={eclair:'M13 3 5.500 13.500H11L10 21l8.500-11.500h-6z',flamme:'M12 21c-3.800 0-6.200-2.500-6.200-5.900C5.800 11 9.500 9.400 9.300 4.500c3 1.300 4.900 3.900 4.900 6.700.8-.5 1.200-1.400 1.200-2.500 1.800 1.700 2.800 4 2.800 6.400 0 3.400-2.400 5.900-6.200 5.900z',goutte:'M12 3.500c3.700 4.300 6.200 7.600 6.200 10.900a6.200 6.200 0 0 1-12.400 0c0-3.300 2.500-6.600 6.200-10.900z',jauge:'M4.600 18.500a9 9 0 1 1 14.800 0M12 14.500l4.300-5M12 14.500v.1',lune:'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z',drapeau:'M5 21V4M5 5h13l-3 4 3 4H5',barres:'M3.500 20.500h17M6.500 17v-5M12 17V7.500M17.500 17V4.500',balance:'M12 4v16.500M7.500 20.500h9M4.500 7.500h15M5 7.500l-2.500 6a2.700 2.700 0 0 0 5 0zM19 7.500l-2.500 6a2.700 2.700 0 0 0 5 0z',bulle:'M4 5h16v11.500h-8.500L7 20.500v-4H4zM8 9h8M8 12.500h5'};
const devine=p=>{const t=Vie.plat((p.nom||p.titre||'')+' '+(p.but||''));return [[/vacances|voyage|sejour|week-?end/,'famille','valise'],[/anniversaire|\bfete|mariage|bapteme/,'famille','gateau'],[/potager|jardin|plante|legume/,'maison','plante'],[/tunisi|loyer|locataire|\bbail\b|syndic|dinar/,'tunisie','cle'],[/maison|appartement|travaux|peinture|cuisine|ampoule/,'maison','maison'],[/ecole|bebe|creche|nounou|famille|enfant/,'famille','famille'],[/business|client|boite|activite|idee|vendre|appli|artisan/,'perso','mallette'],[/impot|banque|compte|argent|bon d'achat/,'perso','monnaie']].find(x=>x[0].test(t))||[0,'perso','etoile']};
const domDe=p=>DOMAINES[p?.domaine]?p.domaine:devine(p||{})[1],icoDe=p=>ICONES[p?.icone]?p.icone:devine(p||{})[2];
const dessinIco=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[k]||TRACES[k]||ICONES.etoile}"/></svg>`,pastille=(p,c='')=>`<i class="past ${c} d-${domDe(p)}">${dessinIco(icoDe(p))}</i>`;
/* Une tâche prend l'icône de ce dont elle parle, sinon celle de son projet */
const PARLE=[[/valise|bagage|sejour|vacances|voyage/,'valise'],[/\btrain|billet|trajet/,'train'],[/cadeau/,'cadeau'],[/anniversaire|gateau/,'gateau'],[/mairie|municipal|\btib\b|\bfisc|impot|recette/,'mairie'],[/voiture|garage|permis|controle technique|carte grise/,'voiture'],[/fuite|plomb|travaux|repar|peint|serrur|chaudi/,'outils'],[/appeler|rappeler|relancer|telephon/,'telephone'],[/\brib\b|banque|compte|virement|loyer|epargne|somme|prime/,'monnaie'],[/assurance|bail|contrat|papier|dossier|attestation|enregistr|passeport|titre|notaire/,'papiers'],[/facture|steg|sonede|internet|abonnement/,'facture'],[/ecole|creche|inscri/,'ecole'],[/louer|cle/,'cle'],[/visite|maison|appartement/,'maison']];
const icoTache=t=>{const s=Vie.plat(t.titre||''),h=PARLE.find(x=>x[0].test(s));return h?h[1]:projetDe(t.projet)?icoDe(projetDe(t.projet)):bienDe(t.bien)?'cle':'etoile'};
const plaque=b=>`<span class="plq">${esc(b.nom)}</span>`;
/* La criticité est une étiquette, pas une couleur de plus : les couleurs disent déjà le domaine */
const CRIT=['Normal','Important','Critique'],etiqCrit=c=>c===2?'<span class="crit">Critique</span>':c===1?'<span class="crit imp">Important</span>':'',critT=t=>etiqCrit(Vie.critDe(t));
const quiEt=t=>t.qui?`<span class="quit"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5" r="3"/><path d="M2.500 14.500c.4-3.300 2.600-5 5.500-5s5.100 1.700 5.500 5"/></svg>${esc(t.qui)}</span>`:'';
const chevron='<svg class="chev" viewBox="0 0 10 18" aria-hidden="true"><path d="m1 1 8 8-8 8"/></svg>';
const appart=t=>{const p=projetDe(t.projet),b=bienDe(t.bien);return p||b?`<span class="a">${p?pastille(p,'ptite')+esc(p.nom):''}${b?plaque(b):''}</span>`:''}; // à quoi appartient une tâche
