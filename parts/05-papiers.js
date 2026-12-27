/* Papiers */
function vuePapiers(){
 const v=$('v-papiers'),j=auj(),n=S.papiers.length,bientot=S.papiers.filter(p=>p.fin&&p.fin>=j&&ecart(j,p.fin)<=60).length,passes=S.papiers.filter(p=>p.fin&&p.fin<j).length;
 if(!v.firstChild)v.innerHTML='<div class="bande fin" id="paBande"></div><div class="corps"><div class="filtres"><input id="qp" type="search" placeholder="Chercher un papier" aria-label="Chercher un papier" autocomplete="off"></div><div id="paListe"></div></div>';
 $('paBande').innerHTML=`<div class="haut"><button type="button" class="retour" data-act="vue" data-v="accueil">${fleche}Accueil</button></div><h1>${n?pl(n,'papier rangé','papiers rangés'):'Aucun papier rangé'}</h1><p class="sous">${passes?`${pl(passes,'est périmé','sont périmés')}.`:bientot?`${pl(bientot,'arrive','arrivent')} à échéance dans les deux mois.`:n?'Rien n’expire dans les deux mois.':'Bail, assurance, carte grise : une photo, une date, et où est l’original.'}</p>`;
 listePapiers();
}
function listePapiers(){
 const j=auj(),q=Vie.plat(S.qp.trim()),l=S.papiers.filter(p=>!q||Vie.plat([p.nom,p.ou,p.note,nomBien(p.bien)].join(' ')).includes(q)).sort((a,b)=>(a.fin||'9')<(b.fin||'9')?-1:1);
 $('paListe').innerHTML=(l.length?`<ul class="liste">${l.map(lignePapier).join('')}</ul>`:n0(q?'Aucun papier ne correspond.':'Commence par celui que tu cherches toujours.'))+'<div class="pied"><button type="button" class="lien" data-act="papier">Ajouter un papier</button></div>';
}
const n0=t=>`<div class="vide"><p>${t}</p></div>`;
const lignePapier=p=>`<li><button type="button" class="corpsl" data-act="papier" data-id="${esc(p.id)}"><b>${esc(p.nom)}</b><span class="m">${p.fichier?'<svg class="trombone" viewBox="0 0 20 20" aria-label="Avec fichier"><path d="M15 9.500 9.500 15a3.500 3.500 0 0 1-5-5l6.500-6.500a2.300 2.300 0 0 1 3.300 3.300L8 13"/></svg>':''}</span><small class="${p.fin&&p.fin<auj()?'rose':''}">${[p.fin?(p.fin<auj()?'Périmé depuis le ':'Jusqu’au ')+date(p.fin,1):'',p.bien==='FR'?'France':'',p.ou?'original : '+esc(p.ou):''].filter(Boolean).join(', ')||(bienDe(p.bien)?'':'Sans date')} ${bienDe(p.bien)?plaque(bienDe(p.bien)):''}</small></button></li>`;
