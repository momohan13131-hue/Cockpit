/* Tous les calculs, sans rien lire de la page. d = {biens, mvts}, mc = mois en cours 'AAAA-MM'.
   Un bien avec retenue (15 % versés par le locataire) est réglé par cette retenue : il n'entre pas dans l'impôt à payer.
   Les autres loyers : forfait de 25 % enlevé, barème, puis contribution sociale (0,5 % jusqu'en 2026, 1 % ensuite). */
const Calc=(()=>{
 const TRANCHES=[[5000,0],[10000,.15],[20000,.25],[30000,.30],[40000,.33],[50000,.36],[70000,.38],[Infinity,.40]], FORFAIT=.25;
 const contribution=an=>an>=2027?.01:.005;
 const p2=n=>String(n).padStart(2,'0');
 const ajoutMois=(m,n)=>{const [a,b]=m.split('-').map(Number),t=a*12+b-1+n;return Math.floor(t/12)+'-'+p2(t%12+1)};
 const ajoutDate=(j,n)=>{const m=ajoutMois(j.slice(0,7),n),[a,b]=m.split('-').map(Number);return m+'-'+p2(Math.min(+j.slice(8),new Date(a,b,0).getDate()))};
 const douze=an=>Array.from({length:12},(_,i)=>an+'-'+p2(i+1));
 function impot(loyers,an){ // impôt d'une personne sur des loyers qu'elle déclare
  const net=loyers*(1-FORFAIT);let t=0,b=0;
  for(const [h,x] of TRANCHES){t+=Math.max(0,Math.min(net,h)-b)*x;b=h}
  const c=net>5000?net*contribution(an):0;
  return {net,bareme:t,contribution:c,total:net>5000?t+c:0};
 }
 const loyer=(b,m)=>{let v=0;for(const p of [...(b.loyers||[])].sort((x,y)=>x.depuis<y.depuis?-1:1))if(p.depuis<=m)v=+p.montant||0;return v};
 const brut=(b,m)=>loyer(b,m)*(b.part??100)/100;
 const attendu=(b,m)=>Math.round(brut(b,m)*(1-(b.retenue||0)/100)); // ce qui doit arriver, au dinar
 const estLoyer=x=>x.type==='entree'&&x.cat==='Loyer';
 const moisDe=x=>estLoyer(x)&&x.mois?x.mois:x.date.slice(0,7);
 /* Le rythme du loyer. b.rythme : 1 (absent), 3 ou 12 mois ; b.terme {debut:'2027-01', du:'2026-12-15'} : le premier mois d'une période et le jour où
    elle est due. Toutes les autres périodes s'en déduisent. Un paiement qui couvre plusieurs mois reste une seule ligne : mois = le premier, nb = combien */
 const ecartMois=(a,b)=>{const [x,y]=a.split('-').map(Number),[z,t]=b.split('-').map(Number);return (z-x)*12+t-y},arr=v=>Math.round(v*1000)/1000;
 const rythme=b=>(b.rythme===3||b.rythme===12)&&b.terme?.debut?b.rythme:1;
 const periode=(b,m)=>{const r=rythme(b);return r===1?m:ajoutMois(b.terme.debut,Math.floor(ecartMois(b.terme.debut,m)/r)*r)};
 const moisP=(b,p)=>Array.from({length:rythme(b)},(_,i)=>ajoutMois(p,i)),attenduP=(b,p)=>moisP(b,p).reduce((s,m)=>s+attendu(b,m),0);
 const duP=(b,p)=>{const r=rythme(b);if(r>1)return ajoutDate(b.terme.du||b.terme.debut+'-01',ecartMois(b.terme.debut,p));if(!b.jour)return '';const [x,y]=p.split('-').map(Number);return p+'-'+p2(Math.min(b.jour,new Date(x,y,0).getDate()))};
 const plus5=j=>{const [x,y,z]=j.split('-').map(Number),d=new Date(x,y-1,z+5,12);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
 const deja=new WeakMap();
 function lignes(d){ // chaque paiement de plusieurs mois est réparti sur ses mois, selon ce que chacun attend
  const c=deja.get(d.mvts);if(c&&c.biens===d.biens)return c.l;
  const l=d.mvts.flatMap(x=>{if(!estLoyer(x)||!(x.nb>1))return [x];
   const b=d.biens.find(o=>o.id===x.bien),ms=Array.from({length:x.nb},(_,i)=>ajoutMois(x.mois,i)),w=ms.map(m=>b?attendu(b,m):1),t=w.reduce((s,v)=>s+v,0);let r=x.montant;
   return ms.map((m,i)=>{const v=i===ms.length-1?r:arr(x.montant*(t?w[i]/t:1/x.nb));r=arr(r-v);return {...x,mois:m,montant:v,nb:1}})});
  deja.set(d.mvts,{biens:d.biens,l});return l;
 }
 const recu=(d,id,m)=>{let s=0;for(const x of lignes(d))if(estLoyer(x)&&x.bien===id&&x.mois===m)s+=x.montant;return s};
 const recuP=(d,b,p)=>arr(moisP(b,p).reduce((s,m)=>s+recu(d,b.id,m),0));
 function annee(d,an,mc){ // loyers de l'année : reçus, plus ceux attendus à partir du mois en cours
  let declare=0,verse=0,retenu=0,declareRecu=0;const ajoute=(net,t,r)=>{const b=net/(1-t/100);if(t){retenu+=b-net;verse+=net}else{declare+=b;if(r)declareRecu+=b}};
  for(const x of lignes(d))if(estLoyer(x)&&+x.mois.slice(0,4)===an)ajoute(x.montant,x.retenue||0,true);
  for(const m of douze(an))if(m>=mc)for(const b of d.biens){const r=attendu(b,m)-recu(d,b.id,m);if(r>0)ajoute(r,b.retenue||0,false)}
  const i=impot(declare,an);
  return {...i,declare,retenu,brut:declare+verse+retenu,taux:declare?i.total/declare:0,garde:declare?i.total/declare*declareRecu:0};
 }
 function mois(d,m,mc){
  const a=annee(d,+m.slice(0,4),mc);let loyers=0,decl=0,autres=0,dep=0,pot=0,att=0,manque=0,manqueD=0;
  for(const x of lignes(d)){if(moisDe(x)!==m)continue;
   if(x.type==='entree'){if(estLoyer(x)){loyers+=x.montant;if(!x.retenue)decl+=x.montant}else autres+=x.montant}
   else if(x.pot)pot+=x.montant;else dep+=x.montant}
  for(const b of d.biens){const e=attendu(b,m),r=Math.max(0,e-recu(d,b.id,m));att+=e;manque+=r;if(!b.retenue)manqueD+=r}
  return {loyers,autres,entrees:loyers+autres,dep,pot,garde:decl*a.taux,attendu:att,manque,gardePrevu:(decl+manqueD)*a.taux};
 }
 /* En retard : cinq jours après le jour dit, ou le mois fini quand aucun jour n'est noté */
 const enRetard=(d,b,m,jour)=>{const p=periode(b,m),r=arr(attenduP(b,p)-recuP(d,b,p));if(r<1)return 0;if(rythme(b)>1)return jour>plus5(duP(b,p))?r:0;const mc=jour.slice(0,7);return p<mc||p===mc&&!!b.jour&&+jour.slice(8)>b.jour+5?r:0};
 /* Les loyers dus et pas encore notés, du plus vieux au plus récent */
 function echus(d,debut,jour){
  const l=[],mc=jour.slice(0,7);
  for(const b of d.biens)for(let p=periode(b,debut),n=0;n<400&&(rythme(b)>1?duP(b,p)<=jour:p<=mc);p=ajoutMois(p,rythme(b)),n++){
   const r=arr(attenduP(b,p)-recuP(d,b,p));if(r<1)continue;const du=duP(b,p),tard=enRetard(d,b,p,jour)>0;
   if(tard||(du?du<=jour:p<mc||+jour.slice(8)>=5))l.push({b,m:p,r,du,tard})}
  return l.sort((x,y)=>x.m<y.m?-1:x.m>y.m?1:0);
 }
 const retards=(d,debut,jour)=>echus(d,debut,jour).filter(x=>x.tard);
 return {impot,loyer,brut,attendu,recu,annee,mois,enRetard,retards,echus,estLoyer,moisDe,ajoutMois,ajoutDate,ecartMois,douze,p2,rythme,periode,moisP,attenduP,recuP,duP,lignes};
})();

/* Le reste de la vie : dates, choses à faire, projets, et la lecture d'une phrase quand Claude n'est pas joignable. Aucune lecture de la page. */
const Vie=(()=>{
 const {p2,ajoutDate,echus}=Calc;
 const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
 const lit=j=>{const [a,b,c]=j.split('-').map(Number);return new Date(a,b-1,c,12)};
 const plusJours=(j,n)=>{const d=lit(j);d.setDate(d.getDate()+n);return iso(d)};
 const ecart=(a,b)=>Math.round((lit(b)-lit(a))/864e5);
 const lundi=j=>plusJours(j,-((lit(j).getDay()+6)%7));
 const avance=(j,f)=>f<0?plusJours(j,-f):ajoutDate(j,f);          // f négatif : en jours, positif : en mois
 const apres=(j,f,jour)=>{let d=avance(j,f),n=0;while(d<=jour&&n++<600)d=avance(d,f);return d}; // prochaine fois, jamais dans le passé

 /* La criticité : 2 critique (amende, argent perdu), 1 important (autre chose attend), 0 normal.
    Un bail à enregistrer ou une taxe municipale n'est qu'« important » (la pénalité est petite), mais remonte trois semaines avant : de loin, une démarche prend du temps.
    Elle dit combien de jours avant sa date une chose remonte. Sans choix de l'utilisateur, les mots du titre la proposent */
 const AVANT=[0,7,21];
 const critTexte=s=>{const t=plat(s||'');return /\b(urgente?s?|critiques?|imperati\w*|amendes?|penalites?|huissier|impots?|fisc\w*|declarer|declaration|attestation|passeport|titre de sejour|controle technique)\b/.test(t)?2:/\b(importante?s?|taxes?|enregistrer|assurances?|bail|banque|rib|resilier|renouveler|contrat|notaire|medecin|rdv|rendez-vous|payer|factures?|relancer)\b/.test(t)?1:0};
 const critDe=t=>t.crit===undefined||t.crit===null||t.crit===''?critTexte(t.titre):+t.crit,critDu=e=>e.crit??(e.loi?1:e.pot||e.cat==='Impôts'?2:1);
 /* La clé d'une chose : elle ne change pas tant que la chose n'est pas réglée. C'est à elle que s'accrochent les commentaires et les « plus tard » */
 const cleDe=(k,x,p)=>k==='tache'?'t:'+x.id:k==='piece'?`p:${x.bien}|${x.piece}|${x.pour}`:k==='loyer'?`l:${x.id}|${p}`:k==='loyers'?'l:tous|'+p:x.pot?'i:'+x.pot:x.loi?`x:${x.bien}|${x.loi}`:'e:'+x.id;
 /* Les choses du jour : les critiques d'abord, puis ce qui est en retard, ce qui tombe, et ce qu'on a choisi pour la semaine */
 function focus(d,jour){
  const l=[],sem=lundi(jour),tot=(j,c)=>plusJours(j,-AVANT[c])<=jour;
  for(const t of d.taches){if(t.fait)continue;const c=critDe(t);
   if(t.date&&tot(t.date,c))l.push({k:'tache',x:t,q:t.date,tard:t.date<jour,c});
   else if(t.semaine===sem||!t.date&&t.crit===2)l.push({k:'tache',x:t,q:'a',c})}
  for(const e of d.ech){const c=critDu(e);if(tot(e.date,e.loi?2:c))l.push({k:'du',x:e,q:e.date,tard:e.date<jour,c})}
  for(const p of d.pieces||[])if(tot(p.date,2))l.push({k:'piece',x:p,q:p.date,tard:p.date<jour,c:2});
  /* Un loyer en retard a sa ligne à lui ; ceux du mois qu'il reste à noter vont ensemble */
  const L=echus(d,d.debut,jour),seul=x=>l.push({k:'loyer',x:x.b,p:x.m,r:x.r,q:x.du||x.m+'-05',tard:x.tard,c:1}),A=L.filter(x=>!x.tard);
  L.filter(x=>x.tard).forEach(seul);if(A.length===1)seul(A[0]);else if(A.length)l.push({k:'loyers',l:A,p:jour.slice(0,7),n:A.length,noms:A.map(x=>x.b.nom),q:A.map(x=>x.du||x.m+'-05').sort()[0],c:1});
  for(const i of l){i.cle=cleDe(i.k,i.x,i.p);const s=(d.suivis||[]).find(s=>s.cle===i.cle);if(s){if(s.qui)i.qui=s.qui;if(s.jusque>jour)i.dort=s.jusque}}
  return l.sort((a,b)=>(b.c===2)-(a.c===2)||(a.q<b.q?-1:a.q>b.q?1:0));
 }
 /* Les dates qui viennent, après aujourd'hui */
 function avenir(d,jour){
  const l=[];
  for(const t of d.taches)if(!t.fait&&t.date>jour)l.push({k:'tache',x:t,date:t.date});
  for(const e of d.ech)if(e.date>jour)l.push({k:'du',x:e,date:e.date});
  for(const p of d.papiers)if(p.fin&&p.fin>jour)l.push({k:'papier',x:p,date:p.fin});
  for(const p of d.pieces||[])if(p.date>jour)l.push({k:'piece',x:p,date:p.date});
  for(const b of d.biens||[])if(b.bailFin&&b.bailFin>jour&&!d.papiers.some(p=>p.bien===b.id&&p.fin===b.bailFin))l.push({k:'bail',x:b,date:b.bailFin});
  for(const i of l)i.cle=i.k==='papier'?'a:'+i.x.id:i.k==='bail'?'b:'+i.x.id:cleDe(i.k,i.x);
  return l.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
 }
 /* Une somme à réunir : où on en est, et quand on y sera */
 function objectif(cible,mis,parMois,jour){
  if(!(cible>0))return null;
  const p=Math.max(0,Math.min(1,(mis||0)/cible)),reste=Math.max(0,cible-(mis||0)),n=reste<=0?0:parMois>0?Math.ceil(reste/parMois):null;
  return {p,reste,mois:n,quand:n===null?null:Calc.ajoutMois(jour.slice(0,7),n)};
 }

 /* Lire une phrase sans Claude */
 const MOIS=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'],JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 const plat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`]/g,"'");
 function dateDe(s,jour){ // {date, trouve}
  const t=plat(s),an=+jour.slice(0,4);let m;
  const futur=(j,mo,a)=>{let y=a?(a<100?2000+a:a):an;if(mo<1||mo>12||j<1||j>new Date(y,mo,0).getDate())return '';let d=y+'-'+p2(mo)+'-'+p2(j);if(!a&&d<jour)d=(y+1)+d.slice(4);return d};
  if(m=t.match(/\b(\d{4})-(\d\d)-(\d\d)\b/))return {date:m[0],trouve:m[0]};
  if(m=t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/)){const d=futur(+m[1],+m[2],m[3]?+m[3]:0);if(d)return {date:d,trouve:m[0]}}
  if(m=t.match(new RegExp('\\b(\\d{1,2})(?:er)? ('+MOIS.join('|')+')(?: (\\d{4}))?\\b'))){const d=futur(+m[1],MOIS.indexOf(m[2])+1,m[3]?+m[3]:0);if(d)return {date:d,trouve:m[0]}}
  if(m=t.match(/\bapres-demain\b/))return {date:plusJours(jour,2),trouve:m[0]};
  if(m=t.match(/\bdemain\b/))return {date:plusJours(jour,1),trouve:m[0]};
  if(m=t.match(/\bhier\b/))return {date:plusJours(jour,-1),trouve:m[0]};
  if(m=t.match(/\baujourd'?hui\b|\bce soir\b|\bce matin\b/))return {date:jour,trouve:m[0]};
  if(m=t.match(/\bdans (\d+|une?|deux|trois|quatre|cinq|six) (jours?|semaines?|mois|ans?)\b/)){const n=+m[1]||{un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6}[m[1]],u=m[2];return {date:u[0]==='j'?plusJours(jour,n):u[0]==='s'?plusJours(jour,7*n):ajoutDate(jour,u[0]==='m'?n:12*n),trouve:m[0]}}
  if(m=t.match(new RegExp('\\bfin (?:de )?('+MOIS.join('|')+')\\b'))){const mo=MOIS.indexOf(m[1])+1,y=mo<+jour.slice(5,7)?an+1:an;return {date:y+'-'+p2(mo)+'-'+p2(new Date(y,mo,0).getDate()),trouve:m[0]}}
  if(m=t.match(/\bfin du mois\b/)){return {date:jour.slice(0,8)+p2(new Date(an,+jour.slice(5,7),0).getDate()),trouve:m[0]}}
  if(m=t.match(/\b(la )?semaine prochaine\b/))return {date:plusJours(lundi(jour),7),trouve:m[0]};
  if(m=t.match(new RegExp('\\b('+JOURS.join('|')+')\\b(?: prochain)?'))){let n=(JOURS.indexOf(m[1])-lit(jour).getDay()+7)%7||7;return {date:plusJours(jour,n),trouve:m[0]}}
  return {date:'',trouve:''};
 }
 const nombre=s=>parseFloat(String(s).replace(/[\s\u00a0\u202f]/g,'').replace(',','.'));
 function lire(texte,jour,biens,projets=[]){
  const out=[];
  for(const brut of texte.split(/\n+|\s*;\s*/)){
   const s0=brut.replace(/^[\s\-•*]+/,'').trim();if(!s0)continue;
   const dit=plat(s0).match(/\b(urgente?|critique|importante?)\b/)?.[1],cr=dit?{crit:dit[0]==='i'?1:2}:{},s=dit?s0.replace(/[\s,:!]*\b(tr[eè]s )?(urgente?|critique|importante?)\b[\s,:!]*/i,' ').trim()||s0:s0;
   const t=plat(s),{date,trouve}=dateDe(s,jour);
   const bien=biens.filter(b=>new RegExp('(^|[^a-z0-9])'+plat(b.nom).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z0-9])').test(t)).sort((a,b)=>b.nom.length-a.nom.length)[0];
   const mt=(bien?t.replace(plat(bien.nom),' ; '):t).match(/(\d[\d \u00a0\u202f]*(?:[.,]\d+)?)\s*(€|euros?|eur\b|dt\b|dinars?|d\b)/)||null,nu=mt?null:(bien?t.replace(plat(bien.nom),' ; '):t).match(/\b(?:paye|regle|achete|depense|recu|encaisse|touche)e?s?\b\D{0,14}?(\d[\d \u00a0\u202f]*(?:[.,]\d+)?)(?!\s*(?:mois|jours?|ans?|h\b|\/|%))/),montant=mt?nombre(mt[1]):nu?nombre(nu[1]):NaN,devise=nu?(bien?'D':'€'):mt?(/^(€|e)/.test(mt[2])?'€':'D'):'';
   const rythme=/\b(par mois|chaque mois|tous les mois|mensuel|mensuelle|le mois)\b|\/ ?mois\b/.test(t)?1:/\b(par an|chaque annee|tous les ans|annuel|annuelle)\b|\/ ?an\b/.test(t)?12:0,sem=t.match(new RegExp('\\b(?:chaque|tous les) ('+JOURS.join('|')+')s?\\b'));
   const passe=/\b(paye|payee|payes|regle|reglee|achete|achetee|depense|debourse|donne)\b/.test(t),recu=/\b(recu|recue|encaisse|touche|vire|virement recu)\b/.test(t),duu=/\b(payer|regler|facture|echeance|a payer|renouveler)\b/.test(t);
   if(montant>0&&rythme&&!passe&&!recu){const ti=titreDe(s.replace(/\b(par mois|chaque mois|tous les mois|par an|chaque année|tous les ans)\b|\/ ?(mois|an)\b/gi,' '),[mt[0],trouve,devise==='D'&&bien&&bien.nom]);
    out.push(devise==='D'?{genre:'avenir',titre:ti,montant,devise,date:date>jour?date:ajoutDate(jour.slice(0,8)+'01',1),bien:bien?bien.id:'',cat:catDe(t),freq:rythme}:{genre:'mensuel',titre:ti,montant,devise,sens:/\b(salaire|paie|prime|revenu|pension|allocation|caf)\b/.test(t)?'entree':'depense',freq:rythme});continue}
   if(date&&/\b(expire|valable|valide|jusqu'au|jusqu'a|se termine|validite)\b/.test(t)&&!(montant>0)){out.push({genre:'papier',titre:titreDe(s.replace(/\b(qui )?(expire|valable|valide|se termine|fin de validité)\b|\bjusqu['’]au?\b/gi,' '),[trouve]),fin:date,bien:bien?bien.id:''});continue}
   if(montant>0&&(passe||recu)&&!(duu&&!passe&&!recu)){
    if(recu&&/\bloyers?\b/.test(t)&&bien){out.push({genre:'loyer',bien:bien.id,montant:devise==='€'?null:montant,date:date&&date<=jour?date:jour,mois:(date||jour).slice(0,7),titre:'Loyer '+bien.nom});continue}
    out.push({genre:recu&&!passe?'entree':'depense',titre:titreDe(s,[mt?mt[0]:nu[1],trouve,bien&&bien.nom]),montant,devise,date:date||jour,bien:bien?bien.id:devise==='€'?'FR':'',cat:catDe(t)});continue}
   if(montant>0&&(duu||date>jour)){out.push({genre:'avenir',titre:titreDe(s,[mt?mt[0]:'',trouve]),montant,devise,date:date||plusJours(jour,30),bien:bien?bien.id:devise==='€'?'FR':'',cat:catDe(t)});continue}
   if(/^(idee|id)\b\s*:?/.test(t)){out.push({genre:'idee',titre:maj(s.replace(/^\S+\s*:?\s*/,''))});continue}
   const pr=projets.find(p=>plat(p.nom).length>3&&t.includes(plat(p.nom)));
   const fq=sem||/\b(chaque semaine|toutes les semaines)\b/.test(t)?-7:rythme;let q=date;if(sem){const n=(JOURS.indexOf(sem[1])-lit(jour).getDay()+7)%7||7;q=plusJours(jour,n)}
   out.push({genre:'tache',titre:titreDe(fq?s.replace(/\b(chaque|tous les|toutes les) [a-zéû]+\b/i,' '):s,[sem?'':trouve]),date:q||(fq?jour:''),projet:pr?pr.id:'',...(fq?{freq:fq}:{}),...cr});
  }
  return out;
 }
 const maj=s=>s?s[0].toUpperCase()+s.slice(1):s;
 function titreDe(s,enleve){ // retire le montant et la date de la phrase
  let r=s;for(const e of enleve)if(e){const i=plat(r).indexOf(plat(e));if(i>=0)r=r.slice(0,i)+' '+r.slice(i+e.length)}
  r=r.replace(/\s+/g,' ').replace(/^(j'ai|j’ai|on a)\s+/i,'').replace(/^(payé|payée|réglé|réglée|reçu|acheté|dépensé)\s+/i,'').replace(/^(penser à|pense à|il faut|faut|je dois|rappelle-moi de|rappelle moi de|ne pas oublier de|ne pas oublier d')\s+/i,'')
   .replace(/\s+(avant|pour|le|la|du|de|d'|d’|au|à|en|sur|dès|chez)(\s+(le|la|l'|l’|les))?\s*$/i,'').replace(/^(de|d'|d’|du|pour|le|la)\s+/i,'').replace(/[\s,.:]+$/,'').trim();
  return maj(r)||maj(s);
 }
 const CATS=[['Travaux',/plomb|peint|elec|travaux|macon|serrur|toit|repar|artisan|carrel/],['Syndic',/syndic/],['STEG',/\bsteg\b|electricite|\bgaz\b/],['SONEDE',/sonede|\beau\b/],['Internet',/internet|fibre|\bbox\b|forfait|telephone|mobile/],['Assurance',/assur/],['Impôts',/impot|taxe|fisc|amende/],['Banque',/banque|frais de compte|agios/],['Voiture',/voiture|garage|essence|gasoil|vidange|pneu|peage|parking/]];
 const catDe=t=>(CATS.find(c=>c[1].test(t))||['Autre'])[0];
 /* Un montant écrit en lettres, pour une quittance */
 const U=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'],D=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
 function lettres(n,avantMille){
  if(n<20)return U[n];
  if(n<100){const d=Math.floor(n/10),u=n%10;if(d===7||d===9)return D[d]+(d===7&&u===1?' et ':'-')+U[10+u];if(!u)return D[d]+(d===8&&!avantMille?'s':'');return D[d]+(u===1&&d!==8?' et ':'-')+U[u]}
  if(n<1000){const c=Math.floor(n/100),r=n%100;return (c>1?U[c]+' ':'')+'cent'+(c>1&&!r&&!avantMille?'s':'')+(r?' '+lettres(r,avantMille):'')}
  const m=Math.floor(n/1000),r=n%1000;return (m>1?lettres(m,1)+' ':'')+'mille'+(r?' '+lettres(r):'');
 }
 const enLettres=v=>{const e=Math.floor(v+1e-9),m=Math.round((v-e)*1000);return lettres(e)+(e>1?' dinars':' dinar')+(m?' et '+lettres(m)+(m>1?' millimes':' millime'):'')};
 return {iso,plusJours,ecart,lundi,avance,apres,focus,avenir,cleDe,objectif,lire,dateDe,plat,maj,catDe,AVANT,critTexte,critDe,critDu,lettres,enLettres};
})();
if(typeof module!=='undefined')module.exports={Calc,Vie};
