/* ---------- Affichage ---------- */
const VUES={accueil:vueAccueil,dates:vueDates,argent:vueArgent,projets:vueProjets,projet:vueProjet,papiers:vuePapiers,biens:vueBiens,bien:vueBien,annee:vueAnnee,mvts:vueMvts,impot:vueImpot,analyse:vueAnalyse,litige:vueLitige,fetes:vueFetes,voiture:vueVoiture,compteurs:vueCompteurs},ONGLET={dates:'accueil',papiers:'accueil',fetes:'accueil',voiture:'accueil',compteurs:'accueil',bien:'biens',annee:'biens',mvts:'biens',impot:'biens',analyse:'biens',litige:'biens',projet:'projets'};
function rendu(){
 if(!S.pret)return;
 const [a,z]=bornes();if(!S.mois)S.mois=mc()<debut()?debut():mc();if(S.mois<a)S.mois=a;if(S.mois>z)S.mois=z;
 const f=document.activeElement,fi=$main.contains(f)&&f.id,fv=f?.value,fs=fi&&f.type!=='range'?f.selectionStart:0;
 VUES[S.vue]();
 const pr=S.vue==='projet'&&projetDe(S.projet);document.body.dataset.d=pr?domDe(pr):'';document.body.dataset.v=S.vue;
 for(const v of Object.keys(VUES))$('v-'+v).hidden=v!==S.vue;
 const o=ONGLET[S.vue]||S.vue;document.querySelectorAll('nav [data-v]').forEach(b=>b.dataset.v===o?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 const g=fi&&$(fi);if(g&&g!==f&&'value' in g){g.value=fv;g.focus({preventScroll:true});try{g.setSelectionRange(fs,fs)}catch{}}
 etatLocal();if(S.form?.genre==='depot'&&S.form.ids)dessineForm();if(S.form?.genre==='point')dessineForm();if(S.form?.genre==='tuile'){releve();dessineForm()}majPastille();
}
const etatLocal=()=>{if(DEMO){for(const z of [$('etat'),$('etat2')])if(z){z.innerHTML='<b>'+(location.hash==='#vide'?'Un essai':'Une famille inventée')+'</b><span>Rien n’est enregistré.</span><span class="deuxb"><button type="button" data-act="demovide">Avec ma vie à moi</button><button type="button" data-act="redemo">Recommencer</button></span>';z.className=z.id==='etat2'?'etat2':''}return}const c=S.reg.copie,n=c?ecart(c,auj()):-1;const h=`<b>Tout est sur cet appareil</b><span>${n<0?'Pas encore de copie de secours':'Copie de secours : '+(n===0?'aujourd’hui':n===1?'hier':`il y a ${n} jours`)}</span><button type="button" data-act="sauver">Faire une copie</button>`;for(const z of [$('etat'),$('etat2')])if(z){z.innerHTML=h;z.className=(z.id==='etat2'?'etat2 ':'')+(n<0||n>14?'vieux':'')}};
const aller=v=>{S.vue=v;S.frise='';rendu();$main.scrollTop=0};
const patience=t=>{if(!S.pret){$('bandeAccueil').innerHTML=`<h1 style="padding-top:12px">Mon cockpit</h1><p class="sous" style="padding-bottom:22px">${t}</p>`}};
