/* ---------- Taxes, papiers, quittances, dossier de l'année ----------
   Rien ne se coche deux fois : une taxe est réglée quand son paiement est noté ou sa preuve rangée, un papier est là quand il est rangé.
   Règles tunisiennes connues fin 2026 : bail enregistré sous 60 jours (1 % d'une année de loyer pour un local, 40 D au moins ; 5 D la page pour un
   logement), location déclarée à la mairie sous 8 jours, taxe sur les immeubles bâtis due au 1er janvier, avec pénalité à partir du 1er janvier d'après.
   Un local où s'exerce une activité relève de la taxe de l'exploitant, pas de celle du propriétaire. */
const USAGES={logement:'Logement',local:'Local'};
const vieux=j=>j<plusJours(debut()+'-01',-120); // un bail commencé bien avant l'appli : pas de faux retard
const PAR_NOM={titre:/titre (de propriete|foncier)|certificat de propriete/,bail:/^(le )?(bail|contrat de (bail|location))\b(?!.*enregistr)/,enr:/enregistrement/,ass:/assurance/,edl:/etat des lieux/,cau:/caution/},MEME={enr:/^enregistrer le bail/,com:/^declarer la location/};
const papierDe=(b,piece,pour='')=>S.papiers.find(x=>x.bien===b.id&&(x.piece?x.piece===piece&&(x.pour||'')===pour:!!PAR_NOM[piece]?.test(Vie.plat(x.nom))));
const tacheDe=(b,quoi,faite)=>S.taches.find(t=>!!t.fait===faite&&(!faite||!b.bailDebut||t.fait>=plusJours(b.bailDebut,-31))&&MEME[quoi]?.test(Vie.plat(t.titre))&&(t.bien===b.id||Vie.plat(t.titre).includes(Vie.plat(b.nom)))),dejaEnTache=(b,quoi)=>!!tacheDe(b,quoi,false);
const loueB=b=>Calc.loyer(b,moisSuivi())>0,tibMoi=b=>b.tib?b.tib==='moi':b.usage==='logement',annees=()=>{const a=+debut().slice(0,4),z=Math.max(a,+auj().slice(0,4));return Array.from({length:z-a+1},(_,i)=>a+i)};
function taxesDe(b){
 const l=[],p=b.bailDebut,paye=c=>S.mvts.find(x=>x.taxe===c&&x.bien===b.id);
 if(p&&loueB(b)){
  const cle='enr:'+p,date=plusJours(p,60),lo=Calc.loyer(b,p.slice(0,7))||paliers(b).find(x=>x.montant>0)?.montant||0,n=b.bailFin?Math.max(1,Math.min(12,Math.round(ecart(p,b.bailFin)/30.4))):12;
  l.push({cle,quoi:'enr',pour:p,nom:'Enregistrement du bail',action:`Enregistrer le bail de ${b.nom}`,date,montant:b.usage==='local'?Math.max(40,Math.round(lo*n/100)):null,note:b.usage==='local'?'1 % d’une année de loyer, plus les timbres':b.usage?'5 D la page':'1 % d’une année de loyer pour un local, 5 D la page pour un logement',fait:paye(cle)||papierDe(b,'enr',p)||tacheDe(b,'enr',true),muet:vieux(date)})}
 if(tibMoi(b))for(const y of annees()){const cle='tib:'+y,av=S.mvts.filter(x=>x.bien===b.id&&/^tib:/.test(x.taxe||'')).sort((x,z)=>x.date<z.date?1:-1)[0];
  l.push({cle,quoi:'tib',pour:String(y),nom:`Taxe municipale ${y}`,action:`Payer la taxe municipale ${y} de ${b.nom}`,date:y+'-12-31',montant:av?av.montant:null,note:'TIB, due au 1er janvier. Le montant se demande à la mairie',fait:paye(cle)||papierDe(b,'tib',String(y))})}
 return l;
}
const date1=j=>date(j);
function piecesDe(b){
 const l=[],p=b.bailDebut||'',lo=loueB(b),j=auj(),add=(piece,nom,loi,pour='',date='',aide='',action='')=>{const x=papierDe(b,piece,pour),per=!!(x?.fin&&x.fin<j),tf=!x&&tacheDe(b,piece,true);if(tf){date='';aide=`Fait le ${date1(tf.fait)}, garde la preuve`}l.push({piece,nom,loi,pour,date,aide,action,papier:x,ok:!!x&&!per,per,muet:!!date&&vieux(date),non:!x&&(b.sans||[]).includes(piece+':'+pour)})};
 if(lo){add('enr','Preuve d’enregistrement du bail',1,p);add('com','Déclaration de la location à la mairie',1,p,p&&plusJours(p,8),b.usage==='local'?'Le texte vise tout immeuble loué. Pour un local, fais confirmer':'Par toi ou par le locataire, sous 8 jours',`Déclarer la location de ${b.nom} à la mairie`)}
 for(const y of annees()){const c=taxesDe(b).find(t=>t.cle==='tib:'+y);if(c?.fait)add('tib',`Reçu de la taxe municipale ${y}`,1,String(y))}
 if(b.retenue&&lo)for(const y of annees())add('ret',`Attestation de retenue ${y}`,1,String(y),(y+1)+'-02-10',`Les ${nf2.format(b.retenue)} % que le locataire a versés pour toi. Il en faut une pour ta déclaration`,`Demander l’attestation de retenue ${y} de ${b.nom}`);
 add('titre','Titre de propriété',0);
 if(lo){add('bail','Bail signé',0,p);add('cin',b.usage==='local'?'Pièce d’identité ou patente du locataire':'Pièce d’identité du locataire',0,p);if(b.caution)add('cau','Reçu de caution',0,p);add('edl','État des lieux',0,p,'','En photos, pièce par pièce : c’est ce qui protège la caution');add('cpt','STEG et SONEDE au nom du locataire',0,p)}
 add('ass','Assurance du bien',0);
 return l;
}
const piecesDues=b=>piecesDe(b).filter(p=>p.loi&&p.date&&!p.ok&&!p.muet&&!p.non&&!dejaEnTache(b,p.piece)).map(p=>({...p,bien:b.id}));
/* Le calcul de l'impôt au dinar près, où chaque ligne est bien la différence des deux autres */
const compteRond=a=>{const r=Math.round,declare=r(a.declare),net=r(a.net),total=r(a.total),bareme=total?r(a.bareme):0;return {declare,net,forfait:declare-net,bareme,contribution:total-bareme,total}};
const partImpot=(b,an)=>{if(b.retenue)return 0;const A=Calc.annee(S,an,mc()),s=Calc.annee({biens:[b],mvts:S.mvts.filter(x=>x.bien===b.id)},an,mc()).declare;return A.declare?A.total*s/A.declare:0};

/* Les blocs de la page d'un bien */
const trombone='<svg class="trombone" viewBox="0 0 20 20" aria-label="Avec fichier"><path d="M15 9.500 9.500 15a3.500 3.500 0 0 1-5-5l6.500-6.500a2.300 2.300 0 0 1 3.300 3.300L8 13"/></svg>';
const choixUsage=b=>`<div class="puces">${Object.entries(USAGES).map(([k,n])=>`<button type="button" class="btn" data-act="usage" data-id="${esc(b.id)}" data-u="${k}" aria-label="${esc(b.nom)} : ${n}">${n}</button>`).join('')}</div>`;
function blocTaxes(b){
 const an=+S.mois.slice(0,4),j=auj(),v=partImpot(b,an),T=taxesDe(b).filter(t=>t.quoi!=='tib'||+t.pour<=Math.max(an,+j.slice(0,4)));
 const lig=t=>{const c=`data-id="${esc(b.id)}" data-c="${esc(t.cle)}"`,f=t.fait;return `<li><button type="button" class="corpsl" data-act="taxe" ${c}><b>${t.nom}</b><small>${f?`Réglé${f.montant?`, ${arg(f.montant)}`:''}${f.date||f.fait?` le ${date(f.date||f.fait)}`:''}`:`<span class="${t.date<j&&!t.muet?'rose':''}">${maj1([t.montant?arg(t.montant):'',t.muet?'':(t.date<j?'à payer depuis le ':'avant le ')+date(t.date)].filter(Boolean).join(', '))||'À vérifier'}</span><br>${t.note}`}</small></button>${f?`<i class="recu1" role="img" aria-label="Réglé">${coche}</i>`:`<button type="button" class="btn" data-act="taxe" ${c} aria-label="${t.nom} de ${esc(b.nom)} : payé">C’est payé</button>`}</li>`};
 return `<div class="bloc" data-s="taxes"><h2>Taxes</h2>${b.usage?'':`<p class="gris" style="margin:4px 0 10px">Logement ou local ? Les taxes en dépendent.</p>${choixUsage(b)}`}<ul class="liste">${T.map(lig).join('')}
 ${b.usage&&!tibMoi(b)?`<li><span class="corpsl"><b>Taxe municipale</b><small>${b.usage==='local'?'Côté locataire, avec sa taxe professionnelle':'Payée par le locataire'}</small></span><button type="button" class="btn" data-act="tib" data-id="${esc(b.id)}" data-v="moi">C’est moi</button></li>`:''}
 <li><button type="button" class="corpsl" data-act="vue" data-v="impot"><b>Impôt sur les loyers de ${an}</b><small>${b.retenue?`Réglé par les ${nf2.format(b.retenue)} % que retient le locataire`:v?`Environ ${arg(v)} pour ce bien, avant le 25 février ${an+1}`:`Rien à prévoir en ${an}`}</small></button></li></ul>${b.usage&&tibMoi(b)?`<button type="button" class="lien" data-act="tib" data-id="${esc(b.id)}" data-v="locataire">La taxe municipale est payée par le locataire</button>`:''}</div>`;
}
function blocPapiers(b){
 const P=piecesDe(b),vus=new Set(P.map(p=>p.papier?.id)),autres=papiersVus().filter(x=>x.bien===b.id&&!vus.has(x.id)),j=auj();
 const lig=p=>{const x=p.papier,ph=p.piece==='edl'?photosEdl(b,p.pour).length:0,s=p.non?'Pas concerné':ph?pl(ph,'photo','photos')+(x.prise?` du ${date(x.prise.slice(0,10),1)}`:''):p.ok?[x.fichier?'Rangé ici':'',x.ou?'original : '+esc(x.ou):'',x.fin?'jusqu’au '+date(x.fin,1):''].filter(Boolean).join(', '):p.per?`<span class="rose">Périmé depuis le ${date(x.fin,1)}</span>`:[p.date&&!p.muet?`<span class="${p.date<j?'rose':''}">${p.date<j?'Attendu depuis le ':'Avant le '}${date(p.date)}</span>`:'',p.aide].filter(Boolean).join('. ');
  return `<li><button type="button" class="pcl${p.ok?' ok':p.non?' non':''}" data-act="piece" ${clePiece({...p,bien:b.id})} aria-label="${esc(p.nom)} : ${p.ok?'rangé':p.non?'pas concerné':'il manque'}"><i>${coche}</i><span><b>${p.nom}</b>${s?`<small>${maj1(s)}</small>`:''}</span>${x?.fichier?trombone:''}</button></li>`},g=(t,l)=>l.length?`<h3>${t}</h3><ul class="liste">${l.map(lig).join('')}</ul>`:'';
 return `<div class="bloc dossier" data-s="papiers"><div class="titre2"><h2>Papiers</h2><span class="gris">${P.filter(p=>p.ok).length} sur ${P.filter(p=>!p.non).length}</span></div>${g('La loi les demande',P.filter(p=>p.loi))}${g('Ils te protègent',P.filter(p=>!p.loi))}${autres.length?`<h3>Les autres</h3><ul class="liste">${autres.map(lignePapier).join('')}</ul>`:''}<button type="button" class="lien" data-act="papbien" data-id="${esc(b.id)}">Ranger un autre papier</button></div>`;
}
function blocBilan(b){ // ce que ce bien rapporte sur l'année, tout compris
 const an=+S.mois.slice(0,4),recu=Calc.lignes(S).filter(x=>estLoyer(x)&&x.bien===b.id&&+x.mois.slice(0,4)===an).reduce((s,x)=>s+x.montant,0),att=douze(an).filter(m=>m>=mc()).reduce((s,m)=>s+Math.max(0,attendu(b,m)-Calc.recu(S,b.id,m)),0),dep=S.mvts.filter(x=>x.type==='depense'&&x.bien===b.id&&+x.date.slice(0,4)===an).reduce((s,x)=>s+x.montant,0),imp=partImpot(b,an),tot=recu+att-dep-imp;
 return recu+att||dep?`<div class="bloc"><h2>${att?`En ${an}, il devrait te rapporter`:`En ${an}, il t’a rapporté`}</h2><p class="gros moyen${tot<0?' rose':''}">${arg(tot)}</p><p class="gris">${!dep&&!imp?(b.retenue?'Pour ta part, une fois la retenue du locataire enlevée.':'Rien à enlever pour l’instant.'):`${arg(recu+att)} de loyers${b.retenue||(b.part??100)<100?' pour ta part':''}, moins ${[dep?`${arg(dep)} de dépenses et de taxes`:'',imp?`${arg(imp)} d’impôt`:''].filter(Boolean).join(' et ')}.`}</p></div>`:'';
}

/* Où aller et quoi apporter, pour ne pas se déplacer deux fois. Le même texte part par message à celui qui y va */
const DEMARCHES={
 enr:{ou:'À la recette des finances du lieu du bien',l:['Le bail en 3 exemplaires, signatures légalisées à la mairie','Le quitus des taxes municipales de l’année, donné par la mairie','La carte consulaire du propriétaire, ou son passeport avec sa carte de séjour. Depuis 2026, ça remplace sa déclaration de revenus s’il vit à l’étranger'],fin:'En retard, la pénalité est de quelques dinars par mois.'},
 com:{ou:'À la mairie du lieu du bien, contre un récépissé, ou par courrier recommandé avec accusé de réception',l:['Le formulaire de la mairie','L’adresse du bien et son usage','Le nom et la carte d’identité du propriétaire, et du locataire','La date de début du bail et sa durée'],fin:'Sans déclaration, l’amende dépend du bien : elle peut aller jusqu’à 1 000 D environ.'}};
const demarche=(b,k,cle)=>{const d=DEMARCHES[k];return d?`<details class="dem"><summary>Où aller, quoi apporter</summary><p>${d.ou}.</p><ul class="et">${d.l.map(x=>`<li>${x}</li>`).join('')}</ul><p class="gris">${d.fin}</p><button type="button" class="lien" data-act="envoiedem" data-id="${esc(b.id)}" data-k="${k}">Envoyer à celui qui y va</button></details>`:''};
function texteDemarche(b,k){const d=DEMARCHES[k],x=k==='enr'?taxesDe(b).find(t=>t.quoi==='enr'):piecesDe(b).find(p=>p.piece===k),l=[b.adresse&&'Adresse\u00a0: '+b.adresse,b.usage&&'Usage\u00a0: '+USAGES[b.usage].toLowerCase(),b.locataire&&'Locataire\u00a0: '+b.locataire,b.bailDebut&&`Bail\u00a0: ${b.bailFin?`du ${date(b.bailDebut,1)} au ${date(b.bailFin,1)}`:`depuis le ${date(b.bailDebut,1)}`}`].filter(Boolean);
 return `Bonjour,\nTu peux ${k==='enr'?`enregistrer le bail de ${b.nom}`:`déclarer la location de ${b.nom} à la mairie`}${x?.date?x.date<auj()?' dès que possible':` avant le ${date(x.date,1)}`:''}\u00a0?\n${d.ou}, avec\u00a0:\n${d.l.map(t=>'• '+t).join('\n')}\n${l.length?'\n'+l.join('\n')+'\n':''}${x?.montant?`\nCompter environ ${brut(x.montant,'D')}, plus les timbres.\n`:''}\nMerci\u00a0!`}
/* Régler une taxe, ranger un papier */
const PHOTO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l1.500-2.500h7L17 8h4v11H3z"/><circle cx="12" cy="13" r="3.500"/></svg>';
const champPhoto=(f,t)=>f.blob?`<span class="piece">${f.url?`<img src="${f.url}" alt="">`:''}<b>${esc(f.nomF)}</b><button type="button" class="fermer" data-act="otephoto" aria-label="Retirer">${croix}</button></span>`:`<label class="btn fich large" style="margin:0">${PHOTO}${t}<input type="file" id="fphoto" accept="image/*,application/pdf"></label>`;
function saisieTaxe(f){const b=bienDe(f.bien),t=taxesDe(b).find(x=>x.cle===f.cle);
 return `<form id="f" novalidate>${tetef(t.nom)}${qui(b)}<p class="gris">${t.note}.</p>${demarche(b,t.quoi)}${champM('xmontant','montant',f.v.montant,'Montant payé')}
 <label class="champ"><span>Payé le</span><input id="xdate" name="date" type="date" max="${auj()}" value="${esc(f.v.date)}"></label>${champPhoto(f,'Photo du reçu')}
 ${erreurP}<div class="actions"><button class="btn plein">C’est payé</button></div></form>`}
function saisiePiece(f){const b=bienDe(f.bien),p=piecesDe(b).find(x=>x.piece===f.piece&&x.pour===f.pour);
 return `<form id="f" novalidate>${tetef(p.nom)}${qui(b)}${p.aide?`<p class="gris">${p.aide}.</p>`:''}${p.piece==='com'&&!p.non?demarche(b,'com'):''}${champPhoto(f,'Photo ou PDF')}
 ${champT('pou','ou',f.v.ou,'Où est l’original','placeholder="Tiroir du bureau"')}${p.piece==='ass'?`<label class="champ"><span>Valable jusqu’au</span><input id="pfin" name="fin" type="date" value="${esc(f.v.fin||'')}"></label>`:''}
 <button type="button" class="lien" data-act="sans" ${clePiece({...p,bien:b.id})}>${p.non?'Finalement, il en faut un':'Ce bien n’est pas concerné'}</button>${erreurP}<div class="actions"><button class="btn plein">Je l’ai</button></div></form>`}
const NOMS_PIECE={enr:'Enregistrement du bail',com:'Déclaration à la mairie',cpt:'Compteurs au nom du locataire',cin:'Identité du locataire'};
async function garderPhoto(f){if(!f.blob)return {};const z=$('f').querySelector('.actions .plein'),t=z.textContent;z.textContent='J’enregistre la photo…';z.disabled=true;try{const r=await as.upload(f.blob);return {fichier:r.id,type:r.contentType}}catch{z.disabled=false;z.textContent=t;erreur('La photo n’a pas pu être gardée. Réessaie, ou enregistre sans elle.');return null}}
const VALIDEB={
 taxe:async f=>{const v=f.v,b=bienDe(f.bien),t=taxesDe(b).find(x=>x.cle===f.cle),vide=String(v.montant).trim()==='',n=nombre(v.montant);
  if(!vide&&!(n>=0))return erreur('Écris le montant, ou laisse vide.','xmontant');if(!/^\d{4}-\d\d-\d\d$/.test(v.date)||v.date>auj())return erreur('Choisis une date déjà passée, ou aujourd’hui.','xdate');
  if(t.montant&&n>t.montant*2.500&&alerte(f,'gros'+n,`${brut(n,'D')}, alors que je comptais ${brut(t.montant,'D')} ?`))return;const p=await garderPhoto(f);if(!p)return;fermer();
  ecrire([n>0&&['mouvements',id(),{type:'depense',cat:'Impôts',bien:b.id,montant:n,date:v.date,note:t.nom,taxe:t.cle}],(p.fichier||!(n>0))&&['papiers',id(),{nom:`${NOMS_PIECE[t.quoi]||t.nom}, ${b.nom}`,fin:'',ou:'',bien:b.id,note:'',fichier:p.fichier||'',type:p.type||'',piece:t.quoi,pour:t.pour}]],`${b.nom}, ${t.nom.toLowerCase()} : réglé.`)},
 piece:async f=>{const v=f.v,b=bienDe(f.bien),q=piecesDe(b).find(x=>x.piece===f.piece&&x.pour===f.pour),p=await garderPhoto(f);if(!p)return;
  const x={nom:`${NOMS_PIECE[q.piece]||q.nom}, ${b.nom}`,fin:v.fin||'',ou:(v.ou||'').trim(),bien:b.id,note:'',fichier:p.fichier||'',type:p.type||'',piece:q.piece,pour:q.pour},i=q.papier?.id||id();fermer();ecrire(opsPapier(i,q.papier?{...avant('papiers',i),...x,fichier:x.fichier||q.papier.fichier||'',type:x.type||q.papier.type||''}:x,60),`${b.nom} : ${q.nom.toLowerCase()}, c’est noté.`)},
 quittance:f=>preparerQuittance(f),dossier:f=>preparerDossier(f),
 message:f=>envoyerTexte(f.v.texte)
};

/* ---------- Dessiner un PDF sur place ----------
   Chaque page est une image faite ici, dans l'appareil : l'arabe s'écrit avec les lettres du téléphone, et rien ne part nulle part. */
const ECH=2.6,NOIR='#12233f',PALE='#52627b',BLEU='#1f62b8',poli=(p,t,f)=>`${p} ${t}px "${f?'Barlow Semi Condensed':'Barlow'}","Geeza Pro","Noto Naskh Arabic","DejaVu Sans",sans-serif`,arabe=s=>/[\u0600-\u06ff]/.test(s);
function feuillet(w,h){
 const c=document.createElement('canvas');c.width=Math.round(w*ECH);c.height=Math.round(h*ECH);const x=c.getContext('2d');x.scale(ECH,ECH);x.fillStyle='#fff';x.fillRect(0,0,w,h);
 const couper=(s,l)=>{const out=[];let q='';for(const m of String(s).split(' ')){const e=q?q+' '+m:m;if(q&&x.measureText(e).width>l){out.push(q);q=m}else q=e}out.push(q);return out};
 return {c,x,w,h,texte(s,X,Y,{p=400,t=11,c=NOIR,f=0,a='left',l=0,i=1.34}={}){s=String(s);x.font=poli(p,t,f);x.fillStyle=c;x.textAlign=a;x.direction=arabe(s)?'rtl':'ltr';const L=l?couper(s,l):[s];L.forEach((q,n)=>x.fillText(q,X,Y+n*t*i));return Y+L.length*t*i},
  large(s,p,t,f){x.font=poli(p,t,f);return x.measureText(s).width},juste(s,p,t,f,l){while(t>8&&this.large(s,p,t,f)>l)t-=.5;return t},bloc(X,Y,W,H,c){x.fillStyle=c;x.fillRect(X,Y,W,H)},trait(X,Y,W,c='#d5dfec',e=.8){x.fillStyle=c;x.fillRect(X,Y,W,e)}};
}
const polices=()=>Promise.all([400,500,600].flatMap(p=>[document.fonts.load(`${p} 20px "Barlow"`),document.fonts.load(`${p} 20px "Barlow Semi Condensed"`)])).catch(()=>{});
const enJpeg=(c,q=.9)=>new Promise((ok,ko)=>c.toBlob(b=>b?ok(b):ko(),'image/jpeg',q));
async function faitPdf(pages,titre){ // pages : [{w,h,b (jpeg),iw,ih,x,y,lw,lh}] en points
 const enc=new TextEncoder(),M=[],O=[];let pos=0;const put=v=>{const u=typeof v==='string'?enc.encode(v):v;M.push(u);pos+=u.length},obj=(n,f)=>{O[n]=pos;put(n+' 0 obj\n');f();put('\nendobj\n')},r=v=>Math.round(v*100)/100;
 put('%PDF-1.4\n%');put(new Uint8Array([226,227,207,211,10]));const n=pages.length;
 obj(1,()=>put('<</Type/Catalog/Pages 2 0 R>>'));obj(2,()=>put(`<</Type/Pages/Count ${n}/Kids[${pages.map((_,i)=>4+3*i+' 0 R').join(' ')}]>>`));obj(3,()=>put(`<</Title<FEFF${[...titre].map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')}>>>`));
 for(let i=0;i<n;i++){const p=pages[i],a=4+3*i,o=new Uint8Array(await p.b.arrayBuffer()),s=`q ${r(p.lw)} 0 0 ${r(p.lh)} ${r(p.x)} ${r(p.h-p.y-p.lh)} cm /I Do Q`;
  obj(a,()=>put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.w} ${p.h}]/Contents ${a+1} 0 R/Resources<</XObject<</I ${a+2} 0 R>>>>>>`));obj(a+1,()=>put(`<</Length ${s.length}>>stream\n${s}\nendstream`));
  obj(a+2,()=>{put(`<</Type/XObject/Subtype/Image/Width ${p.iw}/Height ${p.ih}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${o.length}>>stream\n`);put(o);put('\nendstream')})}
 const d=pos,t=4+3*n;put(`xref\n0 ${t}\n0000000000 65535 f \n${Array.from({length:t-1},(_,i)=>String(O[i+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer<</Size ${t}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${d}\n%%EOF`);
 return new Blob(M,{type:'application/pdf'});
}
const enPage=async g=>{const b=await enJpeg(g.c),p={w:g.w,h:g.h,b,iw:g.c.width,ih:g.c.height,x:0,y:0,lw:g.w,lh:g.h};g.c.width=g.c.height=0;return p}; // la page rendue, l'iPhone reprend sa mémoire tout de suite
const nomFichier=s=>s.replace(/[^\p{L}\p{N} ._-]+/gu,' ').replace(/\s+/g,' ').trim();
/* Donner à la feuille de partage du téléphone ; sur un ordinateur, enregistrer ou copier */
async function partager(o){try{if(tactile()&&navigator.share&&(!o.files||navigator.canShare?.({files:o.files})))await navigator.share(o);else if(o.files)for(const f of o.files)await dl.save({filename:f.name,data:f});else{await navigator.clipboard.writeText(o.text);toast('Copié. Colle-le dans ton message.')}return true}catch(e){if(e?.name!=='AbortError')toast('Ça n’est pas parti. Recommence.');return false}}
const envoyerTexte=t=>partager({text:t}).then(ok=>ok&&fermer());

/* ---------- La quittance ---------- */
const MOISAR=['جانفي','فيفري','مارس','أفريل','ماي','جوان','جويلية','أوت','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],PAYEAR={virement:'تحويل بنكي',especes:'نقدا',cheque:'صك بنكي'};
/* La période, en arabe */
const nomPAR=(b,p)=>{const z=ajoutMois(p,rythme(b)-1),n=m=>MOISAR[+m.slice(5)-1],a=p.slice(0,4),c=z.slice(0,4);return p===z?`${n(p)} ${a}`:rythme(b)===12&&p.slice(5)==='01'?`سنة ${a}`:a===c?`من ${n(p)} إلى ${n(z)} ${a}`:`من ${n(p)} ${a} إلى ${n(z)} ${c}`};
const manqueQ=(b,v)=>!v.nom?.trim()?['Écris ton nom : c’est toi qui donnes la quittance.','qnom']:!v.locataire?.trim()?['Écris le nom du locataire.','qloc']:!v.adresse?.trim()?['Écris l’adresse du bien, même courte.','qadr']:null;
function saisieQuittance(f){const b=bienDe(f.bien),v=f.v,e=etatP(b,f.mois),t=e.ok?'Quittance':'Reçu partiel',per=nomP(b,f.mois,1);
 if(f.img)return `<form id="f" novalidate>${tetef(t)}<p class="qui">${plaque(b)}<span class="gris">${maj1(per)}</span></p><img class="apercu" src="${f.img}" alt="${t} de ${esc(b.nom)}, ${per}"><div class="actions"><button type="button" class="btn" data-act="qretouche">Modifier</button><button type="button" class="btn plein" data-act="qenvoie">Envoyer</button></div></form>`;
 if(f.attend)return `<form id="f" novalidate>${tetef(t)}<p class="qui">${plaque(b)}<span class="gris">${maj1(per)}, ${brut(e.r,'D')}</span></p><p class="gris attend">Je la prépare…</p></form>`;
 return `<form id="f" novalidate>${tetef(t)}<p class="qui">${plaque(b)}<span class="gris">${maj1(per)}, ${brut(e.r,'D')}</span></p><p class="gris">À remplir une fois, je le garde pour les suivantes.</p>
 ${champT('qnom','nom',v.nom,'Ton nom','autocomplete="name"')}${champT('qloc','locataire',v.locataire,'Le locataire')}${champT('qadr','adresse',v.adresse,'L’adresse du bien')}
 <div class="champ"><span>Ta signature, avec le doigt</span>${S.reg.signature&&!f.resigne?`<span class="signe"><img src="${S.reg.signature}" alt="Ta signature"><button type="button" class="lien" data-act="resigne">Refaire</button></span>`:'<canvas id="pad" class="pad" role="img" aria-label="Zone de signature"></canvas><button type="button" class="lien" data-act="effacepad">Effacer</button>'}</div>
 ${erreurP}<div class="actions"><button class="btn plein">Voir la quittance</button></div></form>`}
/* La zone de signature : le trait suit le doigt, puis on ne garde que le dessin, sans le vide autour */
let encre=null;
function posePad(){
 const c=$('pad');if(!c){return}const k=3,w=c.clientWidth||300,h=c.clientHeight||130;c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.scale(k,k);x.lineWidth=2.400;x.lineCap=x.lineJoin='round';x.strokeStyle=NOIR;encre={c,x,k,b:[1e9,1e9,0,0]};let d=null;
 const pt=e=>{const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},mv=e=>{if(!d)return;e.preventDefault();const l=e.getCoalescedEvents?.();for(const q of l?.length?l:[e]){const p=pt(q);x.beginPath();x.moveTo(...d);x.lineTo(...p);x.stroke();d=p;const B=encre.b;B[0]=Math.min(B[0],p[0]);B[1]=Math.min(B[1],p[1]);B[2]=Math.max(B[2],p[0]);B[3]=Math.max(B[3],p[1])}};
 c.addEventListener('pointerdown',e=>{e.preventDefault();d=pt(e);try{c.setPointerCapture(e.pointerId)}catch{}});c.addEventListener('pointermove',mv);for(const n of ['pointerup','pointercancel'])c.addEventListener(n,()=>{d=null});
}
function laSignature(){if(!encre||!encre.c.isConnected)return '';const [a,b,c,d]=encre.b,k=encre.k;if(c-a<12&&d-b<12)return '';const m=5,X=Math.max(0,a-m),Y=Math.max(0,b-m),W=c-a+2*m,H=d-b+2*m,z=document.createElement('canvas');z.width=W*2;z.height=H*2;z.getContext('2d').drawImage(encre.c,X*k,Y*k,W*k,H*k,0,0,W*2,H*2);return z.toDataURL('image/png')}
async function preparerQuittance(f){
 const v=f.v,b=bienDe(f.bien),m=manqueQ(b,v);if(m)return erreur(...m);const s=laSignature(),nom=v.nom.trim(),lo=v.locataire.trim(),ad=v.adresse.trim(),z=$('f')?.querySelector('.actions .plein');if(z)z.disabled=true;
 if(nom!==(S.reg.nom||'')||s||!S.reg.quitt)await reglage({nom,quitt:1,...(s?{signature:s}:{})});if(lo!==(b.locataire||'')||ad!==(b.adresse||''))await ecrire([['biens',b.id,{...avant('biens',b.id),locataire:lo,adresse:ad}]]);
 try{const g=await dessineQuittance(bienDe(b.id)||b,f.mois,{nom,locataire:lo,adresse:ad}),p=await enPage(g);f.pdf=await faitPdf([p],`Quittance ${b.nom} ${nomP(b,f.mois,1)}`);f.img=URL.createObjectURL(p.b);f.resigne=f.attend=0;if(S.form===f||!S.form){S.form=f;dessineForm()}}catch(e){if(f.attend&&S.form===f){f.attend=0;dessineForm()}erreur('La quittance n’a pas pu être dessinée. Recommence.');if(z)z.disabled=false}
}
async function dessineQuittance(b,m,v){
 await polices();const e=etatP(b,m),der=e.v.at(-1),g=feuillet(420,595),W=420,G=34,plein=e.ok,jour=j=>date(j,1),jourAr=j=>`${+j.slice(8)} ${MOISAR[+j.slice(5,7)-1]} ${j.slice(0,4)}`;
 const tf=plein?'Quittance de loyer':'Reçu de loyer partiel',ta=plein?'وصل خلاص معين الكراء':'وصل خلاص جزئي لمعين الكراء',mil=(W-2*G)/2;
 g.bloc(0,0,W,104,BLEU);g.texte(tf,G,48,{p:600,t:g.juste(tf,600,25,1,mil+4),f:1,c:'#fff'});g.texte(maj1(nomP(b,m,1)),G,76,{p:500,t:16,f:1,c:'#e6eefa'});g.texte(ta,W-G,48,{p:600,t:g.juste(ta,600,17,0,mil-20),c:'#fff',a:'right'});g.texte(nomPAR(b,m),W-G,76,{p:500,t:15,c:'#e6eefa',a:'right'});
 g.texte(brut(e.r,'D'),G,158,{p:600,t:40,f:1});g.texte(maj1(Vie.enLettres(e.r)),G,180,{t:12,c:PALE,l:W-2*G});
 let y=214;const l=(fr,val,ar)=>{if(!val)return;g.trait(G,y-17,W-2*G);g.texte(fr,G,y,{t:10.5,c:PALE});g.texte(ar,W-G,y,{t:11.5,c:PALE,a:'right'});y=Math.max(y+19,g.texte(val,G+92,y,{p:600,t:12.5,l:W-2*G-190})+3)+8};
 const br=der?.retenue?e.r/(1-der.retenue/100):0;
 l('Reçu de',v.locataire,'من السيد(ة)');l('Pour le bien',v.adresse,'عن المحل الكائن بـ');if(br){l('Loyer',brut(Math.round(br),'D')+((b.part??100)<100?`, ma part de ${nf2.format(b.part)} %`:''),'معين الكراء');l('Retenue',`${nf2.format(der.retenue)} % à la source, soit ${brut(Math.round(br-e.r),'D')}`,'الخصم من المورد')}
 l('Reçu le',e.v.length>1?e.v.map(x=>`${date(x.date,x===der?1:0)} (${brut(x.montant,'D')})`).join(', '):der?jour(der.date):'','بتاريخ');l('Payé',b.paye?maj1(PAYE[b.paye]):'',PAYEAR[b.paye]?`طريقة الخلاص : ${PAYEAR[b.paye]}`:'');if(!plein)l('Reste dû',brut(e.reste,'D'),'الباقي');
 g.trait(G,y-17,W-2*G);y=Math.max(y+30,410);g.texte(`Fait le ${jour(auj())}`,G,y,{t:10.5,c:PALE});g.texte(`حرر في ${jourAr(auj())}`,W-G,y,{t:11.5,c:PALE,a:'right'});g.texte('Le bailleur',G,y+26,{t:10.5,c:PALE});g.texte('المسوّغ',W-G,y+26,{t:11.5,c:PALE,a:'right'});g.texte(v.nom,G,y+42,{p:600,t:13});
 if(S.reg.signature)await new Promise(ok=>{const i=new Image();i.onload=()=>{const k=Math.min(150/i.width,64/i.height);g.x.drawImage(i,G+150,y+18,i.width*k,i.height*k);ok()};i.onerror=ok;i.src=S.reg.signature});
 return g;
}

/* ---------- Le dossier de l'année ---------- */
const piecesAn=an=>S.biens.flatMap(b=>piecesDe(b).filter(p=>!p.non&&(['bail','enr'].includes(p.piece)&&(!p.pour||+p.pour.slice(0,4)<=an)||p.pour===String(an))).map(p=>({...p,b})));
function saisieDossier(f){
 const an=f.an,a=Calc.annee(S,an,mc()),P=piecesAn(an),la=P.filter(p=>p.papier?.fichier),man=P.filter(p=>p.loi&&!p.papier?.fichier),fini=an<+mc().slice(0,4);
 return `<form id="f" novalidate>${tetef('Dossier '+an)}${f.pdf?`<p class="etat ok">${coche}Ton dossier est prêt</p><p class="gris">${pl(f.n,'page','pages')}, le tableau des mouvements${f.joints?`, et ${pl(f.joints,'PDF joint','PDF joints')}`:''}.</p>`:`<p>${fini?'':'L’année n’est pas finie : les loyers à venir y sont comptés comme attendus. '}Dedans : ce qu’il faut déclarer, chaque loyer, chaque dépense, et les photos des papiers rangés.</p><dl class="lignes"><div><dt>À déclarer</dt><dd>${arg(a.declare)}</dd></div><div><dt>Impôt estimé</dt><dd>${arg(a.total)}</dd></div><div><dt>Papiers joints</dt><dd>${la.length}</dd></div></dl>
 ${man.length?`<details><summary>${pl(man.length,'papier manque','papiers manquent')}</summary><ul class="liste">${man.map(p=>`<li><button type="button" class="corpsl" data-act="piece" ${clePiece({...p,bien:p.b.id})}><b>${p.nom}</b><small>${plaque(p.b)}</small></button></li>`).join('')}</ul></details>`:''}${champT('dnom','nom',f.v.nom,'Ton nom','autocomplete="name"')}`}
 ${erreurP}<div class="actions">${f.pdf?'<button type="button" class="btn plein" data-act="denvoie">Envoyer ou enregistrer</button>':'<button class="btn plein">Préparer le dossier</button>'}</div></form>`}
async function preparerDossier(f){
 const nom=(f.v.nom||'').trim(),z=$('f').querySelector('.actions .plein');z.disabled=true;z.textContent='Je prépare…';if(nom!==(S.reg.nom||''))await reglage({nom});
 try{const {pages,joints}=await dessineDossier(f.an,nom);f.n=pages.length;f.joints=joints.length;const t=`Loyers en Tunisie ${f.an}`;f.pdf=await faitPdf(pages,t);f.files=[new File([f.pdf],nomFichier(t)+'.pdf',{type:'application/pdf'}),new File([tableauAn(f.an)],nomFichier(t)+'.csv',{type:'text/csv'}),...joints];if(S.form===f)dessineForm()}
 catch(e){z.disabled=false;z.textContent='Préparer le dossier';erreur('Le dossier n’a pas pu être fait. Recommence.')}
}
async function dessineDossier(an,nom){
 await polices();const W=595,H=842,G=44,L=W-2*G,a=Calc.annee(S,an,mc()),fini=an<+mc().slice(0,4),pages=[],joints=[],D=v=>brut(Math.round(v),'D');let g,y;
 const titreH=(t,s)=>{g=feuillet(W,H);g.bloc(0,0,W,s?112:64,BLEU);g.texte(t,G,s?54:40,{p:600,t:s?30:20,f:1,c:'#fff'});if(s){g.texte(s,G,82,{p:500,t:13,c:'#e6eefa'})}g.texte(String(an),W-G,s?66:41,{p:600,t:s?44:22,f:1,c:'#fff',a:'right'});y=s?150:100;pages.push(g)};
 const sous=t=>{g.texte(t,G,y,{p:600,t:16,f:1});y+=20},lig=(t,v,fort)=>{g.trait(G,y-13,L);g.texte(t,G,y+3,{p:fort?600:400,t:11.5,l:L-130});g.texte(v,W-G,y+3,{p:600,t:12.5,f:1,a:'right'});y+=24};
 titreH('Loyers en Tunisie',[nom,`fait le ${date(auj(),1)}`].filter(Boolean).join(', '));
 g.texte('À déclarer',G,y,{p:600,t:16,f:1});g.texte(D(a.declare),G,y+40,{p:600,t:38,f:1});y+=60;y=g.texte(`Loyers ${fini?'reçus':'reçus et attendus'} en ${an}, sans retenue du locataire. ${fini?'':'Année en cours : ces chiffres sont provisoires.'}`,G,y,{t:11,c:PALE,l:L})+18;
 const c=compteRond(a);lig('Loyers à déclarer',D(c.declare));lig('Forfait de 25 % enlevé','−'+D(c.forfait));lig('Impôt au barème sur '+D(c.net),D(c.bareme));lig(`Contribution sociale, ${an>=2027?'1 %':'0,5 %'}`,D(c.contribution));lig(`À payer, avant le 25 février ${an+1}`,D(a.total),1);y+=22;
 sous('Bien par bien');const C=[G,G+96,G+170,W-G-150,W-G-72,W-G],T=['Bien','Usage','Locataire',fini?'Reçu':'Reçu et attendu','Retenu','À déclarer'];T.forEach((t,i)=>g.texte(t,C[i],y,{t:9.5,c:PALE,a:i>2?'right':'left'}));y+=8;
 for(const b of S.biens){const s=Calc.annee({biens:[b],mvts:S.mvts.filter(x=>x.bien===b.id)},an,mc());if(!s.brut)continue;y+=15;g.trait(G,y-14,L);const v=[b.nom,USAGES[b.usage]||'',b.locataire||'',D(s.brut-s.retenu),s.retenu?D(s.retenu):'',D(s.declare)];v.forEach((t,i)=>g.texte(t,C[i],y+2,{p:i&&i<5?400:600,t:10.5,a:i>2?'right':'left',l:i===2?W-G-150-C[2]-66:0}));y+=9}
 const re=S.biens.filter(b=>b.retenue);if(re.length){y+=22;y=g.texte(`${re.map(b=>b.nom).join(', ')} : le locataire a déjà versé la retenue à la source, qui règle l’impôt de ce loyer. Garde son attestation avec ce dossier.`,G,y,{t:10.5,c:PALE,l:L})}
 g.texte('Estimation avec les règles connues fin 2026. À faire valider avant de déclarer.',G,H-34,{t:9.5,c:PALE});
 titreH('Loyers, mois par mois');const cx=G+70,cw=(L-70-52)/12;douze(an).forEach((m,i)=>g.texte(COURT[i],cx+cw*(i+1)-3,y,{t:8.5,c:PALE,a:'right'}));g.texte('Total',W-G,y,{t:8.5,c:PALE,a:'right'});y+=7;const nu=v=>esp(nf.format(Math.round(v)));
 for(const b of S.biens){const E=douze(an).map(m=>etatDe(b,m).r),s=E.reduce((q,v)=>q+v,0);if(!s&&!douze(an).some(m=>attendu(b,m)))continue;y+=15;g.trait(G,y-13,L);g.texte(b.nom,G,y+1,{p:600,t:10.5,l:66});E.forEach((v,i)=>g.texte(v?nu(v):'·',cx+cw*(i+1)-3,y+1,{t:8.8,f:1,p:500,a:'right',c:v?NOIR:'#9fb0c6'}));g.texte(nu(s),W-G,y+1,{p:600,t:10.5,f:1,a:'right'});y+=8}
 y+=34;const M=S.mvts.filter(x=>x.type==='depense'&&x.date.slice(0,4)===String(an)).sort((p,q)=>p.date<q.date?-1:1);sous('Dépenses et taxes');if(!M.length)g.texte('Aucune dépense notée.',G,y,{t:11,c:PALE});
 for(const x of M){if(y>H-60){titreH('Dépenses et taxes, suite')}g.trait(G,y-13,L);g.texte(date(x.date,0),G,y+2,{t:10.5,c:PALE});g.texte(titre(x),G+92,y+2,{t:11,p:500,l:L-260});g.texte(x.bien?nomBien(x.bien):'Général',W-G-86,y+2,{t:10.5,c:PALE,a:'right'});g.texte(D(x.montant),W-G,y+2,{p:600,t:11.5,f:1,a:'right'});y+=22}
 if(M.length){g.trait(G,y-13,L,NOIR,1.2);g.texte('Total',G,y+3,{p:600,t:11.5});g.texte(D(M.reduce((s,x)=>s+x.montant,0)),W-G,y+3,{p:600,t:12.5,f:1,a:'right'})}
 const out=[];for(const q of pages)out.push(await enPage(q));
 for(const p of piecesAn(an)){if(!p.papier?.fichier)continue;const b=await claude.fichier(p.papier.fichier).catch(()=>null);if(!b)continue;const n=`${p.b.nom}, ${p.nom.toLowerCase()}`;if(b.type==='application/pdf'){joints.push(new File([b],nomFichier(n)+'.pdf',{type:b.type}));continue}
  const i=await new Promise(ok=>{const u=URL.createObjectURL(b),m=new Image();m.onload=()=>{URL.revokeObjectURL(u);ok(m)};m.onerror=()=>{URL.revokeObjectURL(u);ok(null)};m.src=u});if(!i)continue;const h=feuillet(W,H);h.texte(maj1(n),G,48,{p:600,t:16,f:1});const k=Math.min(L/i.naturalWidth,(H-110)/i.naturalHeight),w=i.naturalWidth*k,t=i.naturalHeight*k;h.x.imageSmoothingQuality='high';h.x.drawImage(i,(W-w)/2,66,w,t);out.push(await enPage(h))}
 return {pages:out,joints};
}
function tableauAn(an){const t=s=>{s=String(s??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},n=v=>nf2.format(v);
 const l=S.mvts.filter(x=>x.date.slice(0,4)===String(an)).sort((a,b)=>a.date<b.date?-1:1).map(x=>[x.date.split('-').reverse().join('/'),x.type==='entree'?'Entrée':'Dépense',t(x.bien?nomBien(x.bien):'Général'),t(x.cat),n(x.montant),n(x.retenue?x.montant/(1-x.retenue/100)-x.montant:0),estLoyer(x)?[x.mois,x.nb>1?ajoutMois(x.mois,x.nb-1):''].filter(Boolean).map(m=>m.split('-').reverse().join('/')).join(' à '):'',t(x.note)].join(';'));
 return '\ufeff'+['Date;Sens;Bien;Quoi;Montant reçu ou payé (D);Retenue du locataire (D);Mois du loyer;Note',...l].join('\r\n')}

/* ---------- Un message prêt à partir ---------- */
const saisieMessage=f=>`<form id="f" novalidate>${tetef(esc(f.titre))}<textarea id="mtexte" name="texte" rows="12" aria-label="Le message">${esc(f.v.texte)}</textarea>${erreurP}<div class="actions"><button class="btn plein">Envoyer</button></div></form>`;
/* Le délai, dans un message : jamais une date déjà passée */
const avantLe=q=>{if(!q||q==='a')return '';const n=ecart(auj(),q);return n<0?', dès que possible':n===0?', aujourd’hui si possible':n===1?', pour demain':`, avant ${quand(q)}`};
const texteTache=t=>{const b=bienDe(t.bien),x=t.titre+(b&&!t.titre.includes(b.nom)?`, pour ${b.nom}`:'')+avantLe(t.date)+'.';return x+(t.note?' '+t.note.replace(/\.?$/,'.'):'')};
const DESSINC={taxe:saisieTaxe,piece:saisiePiece,quittance:saisieQuittance,dossier:saisieDossier,message:saisieMessage};
const ACTC={
 usage:t=>{const b=bienDe(t.dataset.id),u=t.dataset.u;ecrire([['biens',b.id,{...avant('biens',b.id),usage:u}]],`${b.nom} : ${u==='local'?'un local':'un logement'}.`)},
 tib:t=>{const b=bienDe(t.dataset.id),v=t.dataset.v;ecrire([['biens',b.id,{...avant('biens',b.id),tib:v}]],`${b.nom} : taxe municipale ${v==='moi'?'pour toi':'pour le locataire'}.`)},
 taxe:t=>{const b=bienDe(t.dataset.id),x=b&&taxesDe(b).find(q=>q.cle===t.dataset.c);if(!x)return;if(x.fait){const i={dataset:{id:x.fait.id}};return x.fait.taxe?ACT.mvt(i):x.fait.titre?ACT.tache(i):ACT.papier(i)}ouvrir({genre:'taxe',bien:b.id,cle:x.cle,v:{montant:x.montant?nf2.format(x.montant):'',date:auj()}})},
 piece:t=>{const b=bienDe(t.dataset.id),p=b&&piecesDe(b).find(x=>x.piece===t.dataset.p&&x.pour===t.dataset.y);if(!p)return;if(p.piece==='edl'&&!p.non&&(!p.ok||photosEdl(b,p.pour).length))return ACT.edl(t);if(p.ok)return ACT.papier({dataset:{id:p.papier.id}});ouvrir({genre:'piece',bien:b.id,piece:p.piece,pour:p.pour,v:{ou:p.papier?.ou||'',fin:''}})},
 sans:t=>{const b=bienDe(t.dataset.id),k=t.dataset.p+':'+t.dataset.y,l=b.sans||[],a=l.includes(k);fermer();ecrire([['biens',b.id,{...avant('biens',b.id),sans:a?l.filter(x=>x!==k):[...l,k]}]],a?`${b.nom} : il revient dans la liste.`:`${b.nom} : pas concerné, c’est noté.`)},
 otephoto:()=>{releve();const f=S.form;f.blob=null;f.url='';dessineForm()},
 quittance:t=>{const b=bienDe(t.dataset.id),f={genre:'quittance',bien:b.id,mois:periode(b,t.dataset.m),v:{nom:S.reg.nom||'',locataire:b.locataire||'',adresse:b.adresse||''}};f.attend=!manqueQ(b,f.v)&&(S.reg.signature||S.reg.quitt)?1:0;ouvrir(f);if(f.attend)preparerQuittance(f)},
 qretouche:()=>{const f=S.form;f.img='';dessineForm()},resigne:()=>{releve();S.form.resigne=1;dessineForm()},effacepad:()=>posePad(),
 qenvoie:async()=>{const f=S.form,b=bienDe(f.bien),e=etatP(b,f.mois),n=nomFichier(`${e.ok?'Quittance':'Reçu'} ${nomP(b,f.mois,1)} ${b.nom}`);if(await partager({files:[new File([f.pdf],n+'.pdf',{type:'application/pdf'})]})){fermer();ecrire(e.v.map(x=>['mouvements',x.id,{...avant('mouvements',x.id),quittance:auj()}]),'Quittance envoyée.')}},
 dossier:t=>ouvrir({genre:'dossier',an:+t.dataset.an,v:{nom:S.reg.nom||''}}),denvoie:()=>partager({files:S.form.files}),
 relance:t=>{const b=bienDe(t.dataset.id),m=periode(b,t.dataset.m),e=etatP(b,m);ouvrir({genre:'message',titre:'Relancer',v:{texte:`Bonjour,\nLe loyer ${de(nomP(b,m))}${b.adresse?` pour ${b.adresse}`:''} n’est pas encore arrivé\u00a0: il manque ${brut(e.reste,'D')}. Pouvez-vous me dire quand il sera réglé\u00a0? Merci.\n\nالسلام عليكم، لم يصلني بعد معين كراء ${rythme(b)===1?'شهر '+MOISAR[+m.slice(5)-1]:nomPAR(b,m)}، والمبلغ الباقي ${esp(nf2.format(e.reste))} دينار. متى يكون الخلاص من فضلكم؟ شكرا.`}})},
 envoiedem:t=>{const b=bienDe(t.dataset.id);ouvrir({genre:'message',titre:b.nom,v:{texte:texteDemarche(b,t.dataset.k)}})},
 envoieliste:t=>{const g=confies()[t.dataset.q]||{t:[],a:[]},l=[...g.a.map(i=>nomV(i)+avantLe(i.q)+'.'),...parPresse(g.t).map(texteTache)];ouvrir({genre:'message',titre:'Pour '+t.dataset.q,v:{texte:`Bonjour ${t.dataset.q},\n${l.length>1?'Voilà ce qu’il reste à faire\u00a0:':'Il reste ceci à faire\u00a0:'}\n${l.map(x=>'• '+x).join('\n')}\nMerci\u00a0!`}})},
 envoietache:()=>{releve();const v=S.form.v;ouvrir({genre:'message',titre:v.qui?'Pour '+v.qui.trim():'Envoyer',v:{texte:`Bonjour${v.qui?.trim()?' '+v.qui.trim():''},\nTu peux t’occuper de ça\u00a0?\n• ${texteTache({titre:v.titre||'',date:v.date||'',bien:v.bien||'',note:v.note||''})}\nMerci\u00a0!`}})},
 pastille:async()=>{if(S.reg.pastille){await reglage({pastille:false});navigator.clearAppBadge?.().catch(()=>{});toast('Pastille enlevée.')}else{let p='denied';try{p=await Notification.requestPermission()}catch{}if(p!=='granted')return toast('L’iPhone l’a refusée. Ça se change dans Réglages, Notifications, Cockpit.');await reglage({pastille:true});majPastille();toast('Pastille activée.')}if(S.form?.genre==='reg'){releve();dessineForm()}}
};
const pastillePossible=()=>'setAppBadge' in navigator&&'Notification' in window;
function majPastille(){if(!S.reg.pastille||!navigator.setAppBadge)return;const n=Vie.focus(tout(),auj()).filter(i=>i.c===2).length;(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{})}
