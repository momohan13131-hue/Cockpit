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
 /* ----- L'analyse. o.bien : un seul bien ; o.tout : le bien entier au lieu de sa part -----
    Deux regards : les loyers d'une année, quel que soit le jour où ils sont payés ; et l'argent, le mois où il tombe */
 const entier=(b,o)=>o.tout&&b?100/(b.part??100):1,horsBiens=x=>!!x.voiture||!!x.projet||x.cat==='Voiture'&&!x.bien;
 /* L'impôt sur les loyers se paie l'année d'après : dans les mois, il compte ; dans le résultat d'une année, seul compte celui de cette année-là */
 const impotRevenu=x=>!!x.pot||x.cat==='Impôts'&&!x.bien&&!x.taxe&&!x.loi;
 function tresor(d,an,jour,o={}){
  const mc=jour.slice(0,7),M=douze(an).map(m=>({m,e:0,s:0,ep:0,sp:0,l:[]})),deb=d.debut||mc;
  const met=(m,x)=>{const z=M.find(q=>q.m===m);if(!z||!(x.v>0))return;z[x.sens]+=x.v;if(x.prevu)z[x.sens+'p']+=x.v;z.l.push(x)};
  for(const x of d.mvts){if(o.bien&&x.bien!==o.bien||horsBiens(x))continue;const b=d.biens.find(q=>q.id===x.bien);met(x.date.slice(0,7),{sens:x.type==='entree'?'e':'s',v:x.montant*(estLoyer(x)?entier(b,o):1),d:x.date,x,b,cat:x.cat})}
  for(const b of d.biens){if(o.bien&&b.id!==o.bien)continue;
   for(let p=periode(b,deb),n=0;n++<400&&p<=ajoutMois(an+'-12',rythme(b)>1?rythme(b)+1:0);p=ajoutMois(p,rythme(b))){const r=arr(attenduP(b,p)-recuP(d,b,p)),du=duP(b,p),q=du?du.slice(0,7):p;if(r>=1&&q>=mc)met(q,{sens:'e',v:r*entier(b,o),d:du,b,p,cat:'Loyer',prevu:1})}}
  for(const e of d.ech||[]){if(o.bien&&e.bien!==o.bien||e.pays==='FR'||!(e.montant>0)||horsBiens(e))continue;const b=d.biens.find(q=>q.id===e.bien);
   for(let q=e.date,n=0;q&&n++<200&&q.slice(0,4)<=String(an);q=e.freq>0?ajoutDate(q,e.freq):'')met(q.slice(0,7)<mc?mc:q.slice(0,7),{sens:e.type==='entree'?'e':'s',v:e.montant,d:q,e,b,cat:e.cat,prevu:1})}
  if(!o.bien&&an-1>=+mc.slice(0,4)){const t=Math.round(annee(d,an-1,mc).total);if(t>0)met(an+'-02',{sens:'s',v:t,d:an+'-02-25',cat:'Impôts',prevu:1,pot:an-1})}
  for(const z of M)z.l.sort((a,b)=>(a.d||z.m)<(b.d||z.m)?-1:1);
  return M;
 }
 function analyse(d,an,jour,o={}){
  const mc=jour.slice(0,7),mr=(d.debut||'')>mc?d.debut:mc,A=annee(d,an,mr),y=String(an),dans=x=>x.date.slice(0,4)===y,som=(l,f)=>l.reduce((s,x)=>s+f(x),0);
  const sort=(a,avec)=>[...d.mvts.filter(x=>x.type==='depense'&&x.date.slice(0,4)===a),...(avec?(d.ech||[]).filter(e=>e.type!=='entree'&&e.pays!=='FR'&&e.montant>0).flatMap(e=>{const l=[];for(let q=e.date,n=0;q&&n++<200&&q.slice(0,4)<=a;q=e.freq>0?ajoutDate(q,e.freq):'')if(q.slice(0,4)===a||q.slice(0,4)<a&&!e.freq&&a===mc.slice(0,4))l.push({...e,date:q,prevu:1});return l}):[])].filter(x=>!horsBiens(x)&&!impotRevenu(x)&&(!o.bien||x.bien===o.bien));
  const D=sort(y,1),DA=sort(String(an-1)),E=d.mvts.filter(x=>x.type==='entree'&&!estLoyer(x)&&dans(x)&&!horsBiens(x));
  const biens=d.biens.filter(b=>!o.bien||b.id===o.bien).map(b=>{const a=annee({biens:[b],mvts:d.mvts.filter(x=>x.bien===b.id)},an,mr),k=entier(b,o),loyers=a.brut*k,retenu=a.retenu*k,impot=(b.retenue||!A.declare?0:A.total*a.declare/A.declare)*k,dep=som(D.filter(x=>x.bien===b.id),x=>x.montant),autres=som(E.filter(x=>x.bien===b.id),x=>x.montant);return {b,loyers,retenu,impot,dep,autres,net:loyers-retenu-impot-dep+autres}}).filter(x=>x.loyers||x.dep||x.autres);
  const gen=o.bien?0:som(D.filter(x=>!d.biens.some(b=>b.id===x.bien)),x=>x.montant),genE=o.bien?0:som(E.filter(x=>!d.biens.some(b=>b.id===x.bien)),x=>x.montant),t=k=>som(biens,x=>x[k]);
  const cats=[...new Set(D.map(x=>x.cat))].map(c=>{const l=D.filter(x=>x.cat===c);return {cat:c,v:som(l,x=>x.montant),n:l.length,avant:som(DA.filter(x=>x.cat===c),x=>x.montant)}}).sort((a,b)=>b.v-a.v);
  const r={biens:biens.sort((a,b)=>b.net-a.net),loyers:t('loyers'),retenu:t('retenu'),impot:t('impot'),dep:t('dep')+gen,autres:t('autres')+genE,cats,prevu:som(D.filter(x=>x.prevu),x=>x.montant),attendu:0};
  r.net=r.loyers-r.retenu-r.impot-r.dep+r.autres;
  for(const m of douze(an))if(m>=mr)for(const b of d.biens)if(!o.bien||b.id===o.bien)r.attendu+=Math.max(0,attendu(b,m)-recu(d,b.id,m))*entier(b,o);
  return r;
 }
 return {impot,loyer,brut,attendu,recu,annee,mois,enRetard,retards,echus,estLoyer,moisDe,ajoutMois,ajoutDate,ecartMois,douze,p2,rythme,periode,moisP,attenduP,recuP,duP,lignes,tresor,analyse,impotRevenu};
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
 const cleDe=(k,x,p)=>k==='tache'?'t:'+x.id:k==='piece'?`p:${x.bien}|${x.piece}|${x.pour}`:k==='loyer'?`l:${x.id}|${p}`:k==='loyers'?'l:tous|'+p:k==='fete'?`f:${x.id}|${p}`:k==='auto'?`v:${x.id}|${p}|${x[p]}`:k==='compteur'?`c:${x.id}|${p}`:k==='revision'?`n:${x.id}|${p}`:k==='litige'?`g:${x.id}|${p}`:x.pot?'i:'+x.pot:x.loi?`x:${x.bien}|${x.loi}`:'e:'+x.id;

 /* L'âge d'une chose. cree : le jour où elle a été notée ; avant la version 6, c'est rang qui portait l'heure de création */
 const neLe=(t,sinon='')=>t.cree||(t.rang>1e12?iso(new Date(t.rang)):sinon);
 const duree=n=>n<14?n+(n>1?' jours':' jour'):n<61?Math.floor(n/7)+' semaines':n<365?Math.floor(n/30.4)+' mois':n<730?'un an':Math.floor(n/365)+' ans';

 /* La prochaine fois qu'un jour « MM-JJ » tombe, ce jour-là compris. Un 29 février se fête le 28 les autres années */
 const prochaine=(mj,jour)=>{const [m,d]=mj.split('-').map(Number),le=y=>y+'-'+p2(m)+'-'+p2(Math.min(d,new Date(y,m,0).getDate())),y=+jour.slice(0,4);return le(y)>=jour?le(y):le(y+1)};
 /* Un anniversaire se rappelle trois semaines avant, le temps de trouver quoi offrir, puis le jour même, et encore trois jours si on l'a raté */
 const AVANT_FETE=21,fete=(f,jour)=>{if(!/^\d\d-\d\d$/.test(f.jour||''))return null;const q=prochaine(f.jour,jour);return {q,ans:f.annee?+q.slice(0,4)-f.annee:null}};
 /* Les dates d'une voiture : combien de jours avant elles remontent, et leur criticité */
 const AUTO={ct:[60,2],assurance:[30,1],revision:[30,1]};
 /* Un compteur : ce qu'on consomme, d'après les relevés. Un index qui recule, c'est un compteur changé : ce morceau-là ne compte pas.
    Avec une année de relevés, on regarde les 365 derniers jours ; avant, ce n'est qu'un rythme, qui dépend de la saison */
 const releves=c=>[...(c.releves||[])].filter(r=>r.d&&r.v>=0).sort((a,b)=>a.d<b.d?-1:1);
 const releverLe=(c,jour)=>{if(!(c.tous>0))return '';const l=releves(c);return l.length?ajoutDate(l.at(-1).d,c.tous):jour};
 function conso(c){
  const l=releves(c),T=[[0,0]];let q=0,n=0;
  for(let i=1;i<l.length;i++){const j=ecart(l[i-1].d,l[i].d),v=l[i].v-l[i-1].v;if(j<=0||v<0)continue;q+=v;n+=j;T.push([n,q])}
  if(!n)return {n:0,l,dernier:l.at(-1)||null};
  const a=Math.max(0,n-365);let i=1;while(T[i][0]<a)i++;const [n0,q0]=T[i-1],[n1,q1]=T[i],qa=q0+(q1-q0)*(a-n0)/(n1-n0),an=(q-qa)/(n-a)*365;
  return {n,l,dernier:l.at(-1),parJour:q/n,an,plein:n>=350,cout:c.prix>0?an*c.prix+(c.abo||0)*12:null};
 }
 /* L'anniversaire d'un bail, de 45 jours avant à 30 jours après : le moment de revoir le loyer, si le bail le prévoit.
    Rien si le loyer vient de changer, si le bail finit au même moment, ou si on a déjà répondu */
 function revision(b,jour){
  if(!b.bailDebut||!(Calc.loyer(b,jour.slice(0,7))>0))return null;
  const q=prochaine(b.bailDebut.slice(5),plusJours(jour,-30)),ans=+q.slice(0,4)-+b.bailDebut.slice(0,4),m=q.slice(0,7);
  if(ans<1||ecart(jour,q)>45||b.revu===q||b.bailFin&&Math.abs(ecart(b.bailFin,q))<=45)return null;
  if((b.loyers||[]).some(p=>p.montant>0&&p.depuis>b.bailDebut.slice(0,7)&&p.depuis>=Calc.ajoutMois(m,-2)&&p.depuis<=Calc.ajoutMois(m,2)))return null;
  return {q,ans};
 }

 const SILENCE=15,dernierFait=(x,faits)=>[x.depuis,x.cree,...faits.filter(f=>f.litige===x.id).map(f=>f.jour)].filter(Boolean).sort().at(-1);
 /* Les loyers d'un bien arrivés trop tard, ou pas du tout : le jour dit, ce qui est venu, et combien de jours après. Cinq jours de tolérance, comme partout ;
    sans jour noté, un loyer est attendu dans son mois */
 function loyersTard(d,b,debut,jour){
  const l=[],L=Calc.lignes(d).filter(x=>Calc.estLoyer(x)&&x.bien===b.id).sort((x,y)=>x.date<y.date?-1:1);
  for(let p=Calc.periode(b,debut),n=0;n++<400;p=Calc.ajoutMois(p,Calc.rythme(b))){
   const dit=Calc.duP(b,p),[y,m]=p.split('-').map(Number),du=dit||p+'-'+p2(new Date(y,m,0).getDate());if(du>jour)break;
   const a=Calc.attenduP(b,p);if(!(a>0))continue;const ms=Calc.moisP(b,p);let r=0,le='';
   for(const x of L)if(ms.includes(x.mois)&&x.date<=jour){r+=x.montant;if(!le&&r>=a-1)le=x.date}
   const jours=ecart(du,le||jour);if(jours>(dit?5:0))l.push({p,du,dit:!!dit,a,r:Math.round(r*1000)/1000,reste:le?0:Math.round((a-r)*1000)/1000,le,jours})}
  return l;
 }
 /* Dans quel ordre les prendre : le critique qui presse, l'argent en retard, ce qui tombe aujourd'hui, l'important en retard, ce qu'on a choisi
    pour la semaine, les autres retards, puis ce qui approche. Un relevé de compteur ne presse jamais */
 const presse=(i,jour)=>{if(i.k==='compteur')return 9;if(i.k==='litige')return 3;if(i.q==='a')return i.c===2?0:4;const n=ecart(jour,i.q);
  return i.c===2&&n<=3?0:n<=0&&['loyer','loyers','du'].includes(i.k)?1:n===0?2:n<0?(i.c?3:5):n<=2?6:i.c===2?7:8};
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
  for(const f of d.fetes||[]){const r=fete(f,plusJours(jour,-3)),n=r&&ecart(jour,r.q);if(r&&(n>0?n<=(f.avant??AVANT_FETE)&&f.pret!==r.q:f.vu!==r.q))l.push({k:'fete',x:f,p:r.q,q:r.q,ans:r.ans,tard:n<0,c:n>0?0:1})}
  for(const v of d.voitures||[])for(const [o,[a,c]] of Object.entries(AUTO))if(v[o]&&plusJours(v[o],-a)<=jour)l.push({k:'auto',x:v,p:o,q:v[o],tard:v[o]<jour,c});
  for(const c of d.compteurs||[]){const q=releverLe(c,jour);if(q&&q<=jour)l.push({k:'compteur',x:c,p:releves(c).at(-1)?.d||'neuf',q,tard:ecart(q,jour)>14,c:0})}
  for(const b of d.biens){const r=revision(b,jour);if(r)l.push({k:'revision',x:b,p:r.q,q:r.q,ans:r.ans,tard:r.q<jour,c:1})}
  /* Un litige ouvert se rappelle : quinze jours sans rien de neuf, et on demande où ça en est */
  for(const x of d.litiges||[])if(x.etat!=='fini'){const p=dernierFait(x,d.faits||[]),q=plusJours(p,SILENCE);if(q<=jour)l.push({k:'litige',x,p,q,tard:false,c:1})}
  for(const i of l){i.cle=cleDe(i.k,i.x,i.p);const s=(d.suivis||[]).find(s=>s.cle===i.cle);if(s){if(s.qui)i.qui=s.qui;if(s.fois)i.fois=s.fois;if(s.jusque>jour)i.dort=s.jusque}}
  return l.sort((a,b)=>presse(a,jour)-presse(b,jour)||b.c-a.c||(a.q<b.q?-1:a.q>b.q?1:0));
 }
 /* Les dates qui viennent, après aujourd'hui */
 function avenir(d,jour){
  const l=[];
  for(const t of d.taches)if(!t.fait&&t.date>jour)l.push({k:'tache',x:t,date:t.date});
  for(const e of d.ech)if(e.date>jour)l.push({k:'du',x:e,date:e.date});
  for(const p of d.papiers)if(p.fin&&p.fin>jour)l.push({k:'papier',x:p,date:p.fin});
  for(const p of d.pieces||[])if(p.date>jour)l.push({k:'piece',x:p,date:p.date});
  for(const b of d.biens||[])if(b.bailFin&&b.bailFin>jour&&!d.papiers.some(p=>p.bien===b.id&&p.fin===b.bailFin))l.push({k:'bail',x:b,date:b.bailFin});
  for(const f of d.fetes||[]){const r=fete(f,plusJours(jour,1));if(r)l.push({k:'fete',x:f,p:r.q,date:r.q,ans:r.ans,c:0})}
  for(const v of d.voitures||[])for(const [o,[,c]] of Object.entries(AUTO))if(v[o]>jour)l.push({k:'auto',x:v,p:o,date:v[o],c});
  for(const c of d.compteurs||[]){const q=releverLe(c,jour);if(q>jour)l.push({k:'compteur',x:c,p:releves(c).at(-1).d,date:q,c:0})}
  for(const b of d.biens||[]){const r=revision(b,jour);if(r&&r.q>jour)l.push({k:'revision',x:b,p:r.q,date:r.q,ans:r.ans,c:1})}
  for(const i of l)i.cle=i.k==='papier'?'a:'+i.x.id:i.k==='bail'?'b:'+i.x.id:cleDe(i.k,i.x,i.p);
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

 /* Une tâche qui demande une information : la fiche où cette information se range, ou une simple réponse à noter.
    « Noter l'assurance de la voiture » ouvre l'assurance de la voiture ; « Vérifier s'il y a un robinet » attend un oui ou un non */
 const PIECES=[['cpt',/(steg|sonede|compteurs?)\b.*\b(au nom|nom d)/],['titre',/titre (de propriete|foncier)|certificat de propriete/],['cin',/piece d'identite|\bcin\b|patente/],['cau',/recu de (la )?caution/],['enr',/(preuve|recu) d'enregistrement/],['ret',/attestation de retenue/],['bail',/bail signe|(copie|photo) du bail/],['ass',/assurance/]];
 function remplir(titre){
  const t0=plat(titre||'').trim(),pays=/^(tn|tunisie)\b/.test(t0)?'TN':/^(fr|france)\b/.test(t0)?'FR':'',t=t0.replace(/^(tn|fr|tunisie|france)\s*[-–:,]\s*/,''),v=/(?:^|: *)(noter|renseigner|retrouver|trouver|remplir|relever|saisir|completer|fixer|definir|recuperer|verifier|demander|choisir|decider|savoir)\b/.exec(t);
  if(!v||/\b(moins cher|devis|rendez-vous|rdv)\b/.test(t))return null;
  const note=/^(noter|renseigner|retrouver|trouver|remplir|relever|saisir|completer|fixer|definir|recuperer)$/.test(v[1]),auto=/\b(voitures?|auto|vehicule|garage)\b/.test(t);
  if(note){
   if(/controle technique/.test(t))return {f:'auto',o:'ct',pays};
   if(/assurance/.test(t)&&auto)return {f:'auto',o:'assurance',pays};
   if(/\b(revision|vidange)\b/.test(t)&&auto)return {f:'auto',o:'revision',pays};
   if(/\bbail\b/.test(t)&&/\b(fin|debut|dates?|duree|locataire|caution)\b/.test(t)||/\b(nom|telephone|numero|coordonnees)\b.*\blocataire\b/.test(t))return {f:'bail'};
   if(/\b(factures?|abonnements?|charges)\b/.test(t)&&!/\b(photo|copie)\b/.test(t)){const q=titre.split(/:/).slice(1).join(':').split(/,| et /).map(x=>x.trim().replace(/[.\s]+$/,'')).filter(x=>x&&x.length<30).map(maj);return {f:'factures',l:q.length?q:['STEG','SONEDE','Internet']}}
   if(/\bcompteur|\breleve\b/.test(t)&&!/au nom/.test(t))return {f:'compteur',g:/gaz/.test(t)?'gaz':/\beau\b|sonede/.test(t)?'eau':'elec'};
   if(/\banniversaires?\b/.test(t))return {f:'fete'};
   if(/\b(somme|objectif|montant)\b.*\b(reunir|epargner|mettre de cote)\b|\bobjectif d'epargne\b/.test(t))return {f:'somme'};
  }
  const p=PIECES.find(x=>x[1].test(t));if(p&&(note||p[0]==='cpt'||/^demander/.test(v[1])&&p[0]==='ret'))return {f:'piece',p:p[0]};
  /* Une réponse : oui ou non, l'un des choix écrits dans le titre, ou ce qu'on veut */
  const apres=t.slice(v.index).replace(/^: */,''),choix=/^(choisir|decider|fixer)/.test(v[1]);let l=[];
  if(/^(verifier|savoir) (s'|si |qu'|que )/.test(apres))l=['Oui','Non'];
  else if(choix&&/:/.test(titre)){l=titre.split(/:/).slice(1).join(':').split(/,\s*(?:ou\s+)?|\s+ou\s+/).map(x=>x.trim().replace(/[.?\s]+$/,'')).filter(x=>x&&x.length<40).map(maj);if(l.length<2)l=[]}
  return {f:'reponse',choix,l};
 }

 /* Les projets qui reviennent dans toutes les vies : leurs étapes, avec le nombre de jours avant la date où chacune se fait.
    Rien n'est imposé : on enlève ce qui ne sert pas */
 const MODELES=[
  {id:'voyage',mots:/\b(vacances|voyages?|sejours?|week-?ends?)\b/,icone:'valise',domaine:'famille',date:'Départ',retour:1,etapes:[['Choisir les dates',null],['Poser les congés',60],['Réserver le trajet',50],['Réserver le logement',45],['Vérifier les papiers d’identité',40],['Faire les valises',1]],valises:['Papiers d’identité','Billets','Carnet de santé','Doudou','Couches','Lit pliant','Médicaments','Chargeurs']},
  {id:'demenagement',mots:/\bdemenage/,icone:'maison',domaine:'maison',date:'Le jour du déménagement',etapes:[['Donner le préavis',95],['Comparer trois déménageurs',60],['Prévenir la banque et les impôts',30],['Transférer l’électricité et internet',20],['Faire les cartons',14]]},
  {id:'fete',mots:/\b(anniversaire|fete|bapteme|mariage|fiancailles)\b/,icone:'gateau',domaine:'famille',date:'Le jour',etapes:[['Choisir la date',null],['Faire la liste des invités',40],['Réserver le lieu',35],['Envoyer les invitations',25],['Commander le gâteau',7]]},
  {id:'travaux',mots:/\b(travaux|renover|renovation|refaire|cuisine|salles? de bains?)\b/,icone:'outils',domaine:'maison',date:'Début des travaux',etapes:[['Prendre les mesures',75],['Demander trois devis',70],['Choisir l’artisan',45],['Commander les matériaux',30],['Bloquer les dates',20]]}
 ];
 const modeleDe=s=>MODELES.find(m=>m.mots.test(plat(s||'')))||null;
 /* Les dates des étapes, comptées à rebours. S'il est déjà trop tard pour l'une d'elles, elle tombe tout de suite, une par jour */
 const datees=(etapes,le,jour)=>{let k=0;return etapes.map(([t,n])=>{if(!le||n===null||n===undefined)return [t,''];const d=plusJours(le,-n);if(d>jour)return [t,d];const e=plusJours(jour,k++);return [t,e<le?e:jour<le?plusJours(le,-1):jour]})};
 /* « du 13 au 20 février » : le départ et le retour */
 function dates2(s,jour){
  const m=plat(s).match(new RegExp('\\bdu (\\d{1,2})(?:er)?(?: ('+MOIS.join('|')+'))? au (\\d{1,2})(?:er)? ('+MOIS.join('|')+')(?: (\\d{4}))?\\b'));if(!m)return null;
  const fin=dateDe(`${m[3]} ${m[4]}${m[5]?' '+m[5]:''}`,jour).date;if(!fin)return null;let mo=m[2]?MOIS.indexOf(m[2])+1:+fin.slice(5,7),y=+fin.slice(0,4);if(!m[2]&&+m[1]>+m[3]){mo--;if(!mo){mo=12;y--}}else if(mo>+fin.slice(5,7))y--;
  const d=y+'-'+p2(mo)+'-'+p2(+m[1]);return d<=fin?{jour:d,retour:fin,trouve:m[0]}:null;
 }
 function lire(texte,jour,biens,projets=[]){
  const out=[];
  for(const brut of texte.split(/\n+|\s*;\s*/)){
   const s0=brut.replace(/^[\s\-•*]+/,'').trim();if(!s0)continue;
   const dit=plat(s0).match(/\b(urgente?|critique|importante?)\b/)?.[1],cr=dit?{crit:dit[0]==='i'?1:2}:{},s=dit?s0.replace(/[\s,:!]*\b(tr[eè]s )?(urgente?|critique|importante?)\b[\s,:!]*/i,' ').trim()||s0:s0;
   const t=plat(s),{date,trouve}=dateDe(s,jour);
   /* « Anniversaire de Karim le 12 mars 1990 », puis « Cadeau pour Karim : un carnet » */
   const an=t.match(/^(?:noter |ajouter )?(?:l')?anniv(?:ersaire)?s?\b\s*(?:de la |de l'|des |du |de |d'|:)?\s*/);
   if(an&&!/\b(organiser|preparer|fete)\b/.test(t)){let q=s.slice(an[0].length);if(trouve){const i=plat(q).indexOf(trouve);if(i>=0)q=q.slice(0,i)+' '+q.slice(i+trouve.length)}
    q=q.replace(/[\s,:]*\b(le|c['’]est|est|:)\s*$/i,' ').replace(/\b(née?|naissance)\b/gi,' ').replace(/\s+(le|c['’]est|est)(?=\s|$)/gi,' ').replace(/[(),:]/g,' ').replace(/\s+/g,' ').trim();
    if(q){out.push({genre:'fete',titre:maj(q),jour:date?date.slice(5):'',annee:date&&date<jour?+date.slice(0,4):null});continue}}
   const ca=s.match(/^(?:id[ée]es?\s+)?(?:de\s+)?cadeaux?\s+(?:pour\s+|de\s+|d['’])?(.+?)\s*:\s*(.+)$/i);
   if(ca){out.push({genre:'cadeau',titre:maj(ca[2].trim()),pour:maj(ca[1].trim())});continue}
   /* « Préparer les vacances de février » : un projet, avec ses étapes. « Préparer le dîner » reste une chose à faire */
   const mo=modeleDe(s),pj=/^projet\b/.test(t),lance=/^(preparer|organiser|planifier|lancer) /.test(t)||/^((les|nos|mes) )?(vacances|voyage|week-?end|demenagement|travaux)\b/.test(t)&&!/[:,;]/.test(s.replace(/,?\s*budget.*$/i,''))&&!/\b(appeler|reserver|acheter|payer|demander|voir|prendre|envoyer|relancer|chercher|trouver|verifier|choisir|recu|paye|regle)\b/.test(t);
   if(pj||lance&&mo){const b=t.match(/\bbudget (?:de )?(\d[\d \u00a0\u202f]*(?:[.,]\d+)?)\s*(?:€|euros?)?/),d2=dates2(s,jour);let q=s;for(const x of [d2?d2.trouve:trouve,b&&b[0]])if(x){const i=plat(q).indexOf(x);if(i>=0)q=q.slice(0,i)+' '+q.slice(i+x.length)}
    q=q.replace(/^projet\s*:?\s*/i,'').replace(/^(préparer|preparer|organiser|planifier|lancer)\s+/i,'').replace(/^(les |nos |mes |le |la |l['’]|un |une |mon |ma |notre )/i,'').replace(/[\s,]*\b(le|du|au|avec un|avec|pour le|avant le|dès le)\s*$/i,'').replace(/\s+/g,' ').replace(/[\s,.:]+$/,'').trim();
    out.push({genre:'projet',titre:maj(q)||maj(s),jour:d2?d2.jour:date&&date>jour?date:'',retour:d2?d2.retour:'',budget:b?nombre(b[1]):null,modele:mo?mo.id:''});continue}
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
 /* Des rendez-vous au format des calendriers : { t: titre, d: jour }, à 9 h, avec une sonnerie. an : toute la journée et chaque année, avec un second rappel « avant » jours plus tôt.
    L'identifiant dépend du titre et du jour : ajouter deux fois la même chose ne la double pas dans les calendriers qui savent faire */
 function ics(l,jour){
  const tx=s=>String(s).replace(/[\\;,]/g,c=>'\\'+c).replace(/\n/g,'\\n'),n=j=>j.replace(/-/g,''),poids=c=>{const x=c.codePointAt(0);return x<128?1:x<2048?2:x<65536?3:4},cle=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
  const pli=s=>{let o='',k=0;for(const c of s){const w=poids(c);if(k+w>74){o+='\r\n ';k=1}o+=c;k+=w}return o},L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mon cockpit//FR','CALSCALE:GREGORIAN'];
  for(const e of l){const sonne=q=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+tx(e.t),'TRIGGER:'+q,'END:VALARM'];
   L.push('BEGIN:VEVENT',`UID:${n(e.d)}-${cle(e.t+(e.an?'|an':''))}@mon-cockpit`,`DTSTAMP:${n(jour)}T000000Z`,...(e.an?['DTSTART;VALUE=DATE:'+n(e.d),'DTEND;VALUE=DATE:'+n(plusJours(e.d,1)),'RRULE:FREQ=YEARLY','TRANSP:TRANSPARENT']:[`DTSTART:${n(e.d)}T090000`,`DTEND:${n(e.d)}T091500`]),
    'SUMMARY:'+tx(e.t),...(e.an?[...sonne('PT9H'),...(e.avant>0?sonne(`-P${e.avant-1}DT15H`):[])]:sonne('PT0S')),'END:VEVENT')}
  return [...L,'END:VCALENDAR'].map(pli).join('\r\n')+'\r\n';
 }
 /* Un montant écrit en lettres, pour une quittance */
 const U=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'],D=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
 function lettres(n,avantMille){
  if(n<20)return U[n];
  if(n<100){const d=Math.floor(n/10),u=n%10;if(d===7||d===9)return D[d]+(d===7&&u===1?' et ':'-')+U[10+u];if(!u)return D[d]+(d===8&&!avantMille?'s':'');return D[d]+(u===1&&d!==8?' et ':'-')+U[u]}
  if(n<1000){const c=Math.floor(n/100),r=n%100;return (c>1?U[c]+' ':'')+'cent'+(c>1&&!r&&!avantMille?'s':'')+(r?' '+lettres(r,avantMille):'')}
  const m=Math.floor(n/1000),r=n%1000;return (m>1?lettres(m,1)+' ':'')+'mille'+(r?' '+lettres(r):'');
 }
 const enLettres=v=>{const e=Math.floor(v+1e-9),m=Math.round((v-e)*1000);return lettres(e)+(e>1?' dinars':' dinar')+(m?' et '+lettres(m)+(m>1?' millimes':' millime'):'')};
 return {iso,plusJours,ecart,lundi,avance,apres,focus,avenir,cleDe,objectif,lire,dateDe,plat,maj,catDe,AVANT,critTexte,critDe,critDu,lettres,enLettres,neLe,duree,prochaine,fete,AVANT_FETE,AUTO,releves,releverLe,conso,revision,presse,MODELES,modeleDe,datees,ics,remplir,dernierFait,SILENCE,loyersTard};
})();
if(typeof module!=='undefined')module.exports={Calc,Vie};
