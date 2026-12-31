/* La démo : une famille inventée, pour montrer l'appli sans montrer la sienne. Aucun de ces noms, aucune de ces sommes n'existe.
   Les dates se calculent le jour même. Rien n'est lu ni enregistré sur l'appareil : fermer l'appli remet tout à zéro. */
window.COCKPIT_DEMO=()=>{
 const J=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')},an=+J(0).slice(0,4),L={};let r=0;
 const met=(c,i,o)=>{L[c+'/'+i]=o},tache=(i,titre,o={})=>met('taches',i,{titre,date:'',projet:'',bien:'',freq:0,note:'',rang:++r,cree:J(-12),fait:'',semaine:'',crit:0,...o});
 const projet=(i,nom,o,etapes)=>{met('projets',i,{nom,but:'',etat:'cours',ordre:++r,touche:J(-2),cible:null,mis:null,parMois:null,forme:'',...o});etapes.forEach(([t,x],k)=>tache(i+k,t,{projet:i,...x}))};
 const ok=n=>({fait:J(-n)});
 met('_','ouvert',{le:J(-60)});met('reglages','app',{taux:3.33,debut:M(-5),copie:J(0),point:J(-1),regles:an,nom:'Famille de démo'});
 if(location.hash==='#vide')return L;
 projet('vac','Les vacances',{domaine:'famille',icone:'valise',but:'Une semaine à la mer',jour:J(44),retour:J(52),budget:1800,modele:'voyage',valises:['Papiers d’identité','Billets','Doudou','Chargeurs','Médicaments','Maillots'].map((t,i)=>({t,ok:i<2?1:0}))},[['Choisir les dates',ok(20)],['Poser les congés',ok(15)],['Réserver le trajet',ok(6)],['Réserver le logement',{date:J(0),note:'Annulation gratuite jusqu’à ce soir'}],['Vérifier les papiers d’identité',{date:J(12)}],['Faire les valises',{date:J(43)}]]);
 projet('chb','Chambre de Lila',{domaine:'maison',icone:'maison',but:'Prête avant le printemps'},[['Prendre les mesures',ok(18)],['Choisir la peinture',ok(11)],['Demander trois devis',ok(4)],['Commander le parquet',{date:J(9)}],['Peindre les murs',{}],['Monter le lit',{}]]);
 projet('ann','3 ans de Lila',{domaine:'famille',icone:'gateau',but:'Un goûter avec les cousins',jour:J(20)},[['Choisir la date',ok(14)],['Faire la liste des invités',ok(7)],['Réserver la salle',ok(3)],['Envoyer les invitations',{date:J(4)}],['Commander le gâteau',{date:J(13)}],['Trouver un cadeau',{}]]);
 projet('pot','Le potager',{domaine:'maison',icone:'plante',but:'Des tomates cet été'},[['Choisir les bacs',ok(9)],['Acheter la terre',ok(2)],['Semer les tomates',{date:J(70)}],['Installer l’arrosage',{}]]);
 projet('spo','Le sport',{domaine:'perso',icone:'etoile',but:'Courir 5 km sans m’arrêter'},[['Sortir les baskets',ok(16)],['Courir 10 minutes',ok(10)],['Courir 20 minutes',ok(3)],['Courir 3 km',{date:J(5)}]]);
 met('projets','id1',{nom:'Un week-end à Rome',but:'',etat:'idee',ordre:90,touche:J(-3),domaine:'famille',icone:'valise'});met('projets','id2',{nom:'Apprendre la photo',but:'',etat:'idee',ordre:91,touche:J(-8),domaine:'perso',icone:'ampoule'});
 tache('pas','Renouveler le passeport de Lila',{date:J(1),crit:2,note:'Rendez-vous à la mairie, avec une photo'});
 tache('den','Prendre rendez-vous chez le dentiste',{fait:J(-1)});tache('vel','Réparer le vélo',{cree:J(-34)});tache('pho','Trier les photos de vacances',{cree:J(-21)});tache('ele','Demander un devis à l’électricien',{qui:'Karim',date:J(8)});
 [['vj','Villa Jasmin','villa','logement',1200,3],['ro','Résidence Olivier','immeuble','logement',850,1],['ca','Le Café du port','local','local',1500,2],['ga','Le petit garage','petit','local',300,4]].forEach(([i,nom,forme,usage,m,jour],k)=>{
  met('biens',i,{nom,forme,usage,loyers:[{depuis:M(-14),montant:m}],part:100,retenue:0,jour,tib:'loc',bailDebut:M(-14)+'-01',bailFin:M(k===0?22:10+k)+'-28',locataire:['Famille Morel','Mme Diallo','Café du port','M. Lopez'][k],caution:m*2,ordre:k});
  for(let n=-5;n<=0;n++)if(n<0||i!=='ro')met('mouvements',`loyer-${i}-${M(n)}`,{type:'entree',cat:'Loyer',bien:i,montant:m,date:n?M(n)+'-0'+jour:J(0),note:'',mois:M(n),retenue:0})});
 [['Travaux','vj',420,-48,'Fuite de la cuisine'],['Syndic','ro',180,-33,'Charges de l’immeuble'],['Assurance','ca',260,-70,'Assurance du local']].forEach(([cat,bien,montant,n,note],i)=>met('mouvements','d'+i,{type:'depense',cat,bien,montant,date:J(n),note}));
 [['Billets de train',312,-6,'vac'],['Acompte du logement',330,-1,'vac']].forEach(([note,montant,n,projet],i)=>met('mouvements','v'+i,{type:'depense',cat:'Loisirs',bien:'',pays:'FR',montant,date:J(n),note,projet}));
 met('echeances','as',{type:'depense',cat:'Assurance',bien:'vj',montant:380,date:J(26),freq:12,note:'Assurance de la villa'});
 [['Passeport de Lila','',1],['Carte d’identité','',940],['Bail de la Villa Jasmin','vj',0],['Attestation d’assurance','ro',120]].forEach(([nom,bien,n],i)=>met('papiers','p'+i,{nom,bien,fin:n?J(n+30):'',ou:'Le classeur bleu',note:'',fichier:'',type:''}));
 const mj=n=>J(n).slice(5);[['Lila',mj(20),an-3,'Un vélo sans pédales\nUne boîte à musique'],['Mamie Nour',mj(33),an-68,'Un cadre avec les photos de l’été'],['Karim',mj(96),null,'']].forEach(([nom,jour,annee,idees],i)=>met('fetes','f'+i,{nom,jour,annee,avant:i?7:14,idees,offerts:i===1?[{an:an-1,quoi:'Un châle'}]:[]}));
 met('voitures','au',{nom:'La voiture',pays:'FR',km:84200,kmLe:J(-9),ct:J(160),assurance:J(95),revision:J(48),assureur:'',assistance:'',note:'',entretien:[{date:J(-210),quoi:'Pneus avant',km:78100}]});
 met('compteurs','el',{nom:'La maison',genre:'elec',lieu:'FR',prix:.2,abo:15,tous:1,releves:[-7,-6,-5,-4,-3,-2,-1].map((n,i)=>({d:M(n)+'-20',v:[12040,12215,12380,12560,12790,13075,13410][i]}))});
 [['cc','Compte courant',2140,'€',0],['la','Livret A',6400,'€',0],['ev','Épargne vacances',900,'€',0],['tn','Compte à Tunis',5200,'D',0]].forEach(([i,nom,solde,devise,dette])=>met('comptes',i,{nom,solde,devise,dette,projet:'',maj:J(-3)}));
 [8650,8900,9120,9060,9480,9790,10240].forEach((total,i)=>met('releves',J(-180+i*29),{total}));
 [['Les salaires','entree',4300],['Le loyer','depense',1150],['La crèche','depense',420],['Électricité','depense',95],['Internet et téléphones','depense',62],['Abonnements','depense',28]].forEach(([nom,sens,montant],i)=>met('mensuel','m'+i,{nom,sens,montant,devise:'€',freq:1,jour:5}));
 return L;
};
