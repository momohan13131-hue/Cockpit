/* ---------- Le ciel ----------
   Un projet en cours est une constellation, une étape est une étoile : elle s'allume quand c'est fait.
   À l'horizon, tes biens : une fenêtre s'allume quand le loyer est rentré. Le ciel est à l'heure, il suit le vrai soleil. */
const FORMES={
 maison:{p:[[76,8],[12,62],[12,130],[52,130],[76,88],[100,130],[140,130],[140,62]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]},
 cle:{p:[[40,6],[8,42],[40,78],[72,42],[114,42],[158,42],[158,90],[114,84]],t:[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6],[4,7]]},
 page:{p:[[26,8],[92,8],[126,42],[126,140],[26,140],[52,74],[98,74],[52,106],[98,106]],t:[[0,1],[1,2],[2,3],[3,4],[4,0],[5,6],[7,8]]},
 plante:{p:[[76,142],[76,94],[34,82],[12,40],[58,48],[96,34],[138,20],[122,66]],t:[[0,1],[1,2],[2,3],[3,4],[4,1],[1,5],[5,6],[6,7],[7,1]]},
 voilier:{p:[[8,106],[36,140],[116,140],[144,106],[72,106],[72,8],[128,86],[24,86]],t:[[0,1],[1,2],[2,3],[3,4],[4,0],[4,5],[5,6],[6,4],[5,7],[7,4]]},
 voiture:{p:[[8,104],[14,70],[44,62],[62,30],[106,30],[128,62],[148,72],[148,104],[114,104],[42,104]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0]]},
 coeur:{p:[[76,136],[14,72],[36,22],[76,50],[116,22],[138,72]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]},
 gateau:{p:[[14,140],[14,92],[40,92],[40,56],[76,56],[76,12],[112,56],[112,92],[138,92],[138,140]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[4,6],[6,7],[7,8],[8,9],[9,0],[2,7]]},
 cadeau:{p:[[18,58],[18,142],[76,142],[134,142],[134,58],[76,58],[42,18],[110,18]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[5,2],[5,6],[5,7]]},
 livre:{p:[[76,46],[10,22],[10,112],[76,136],[142,112],[142,22]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,3]]},
 fusee:{p:[[76,4],[44,50],[44,104],[8,140],[76,132],[144,140],[108,104],[108,50],[76,74]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[2,6]]},
 escalier:{p:[[6,140],[50,140],[50,98],[94,98],[94,56],[138,56],[138,14]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]},
 etoile:{p:[[76,8],[116,134],[10,56],[142,56],[36,134]],t:[[0,1],[1,2],[2,3],[3,4],[4,0]]},
 ourse:{p:[[4,30],[44,18],[78,38],[106,62],[100,106],[150,116],[160,66]],t:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]}};
const FORMEI={maison:'maison',immeuble:'maison',outils:'maison',cle:'cle',facture:'page',papiers:'page',mairie:'page',calendrier:'page',plante:'plante',valise:'voilier',train:'voilier',soleil:'voilier',voiture:'voiture',famille:'coeur',gateau:'gateau',cadeau:'cadeau',ecole:'livre',mallette:'fusee',ampoule:'fusee',appareil:'fusee',monnaie:'escalier'};
const formeDe=p=>FORMES[FORMEI[icoDe(p)]||'etoile'],ASTRE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5C12.900 8 16 11.100 23.500 12 16 12.900 12.900 16 12 23.500 11.100 16 8 12.900.5 12 8 11.100 11.100 8 12 .5z"/></svg>';
/* Autant de places que d'étapes : s'il y a plus d'étapes que de pointes, des étoiles se posent au milieu des plus longs traits */
function places(f,n){const p=f.p.map(x=>[...x]),t=f.t.map(x=>[...x]);while(p.length<n){let i=0,d=-1;t.forEach(([a,b],k)=>{const q=Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);if(q>d+.5){d=q;i=k}});const [a,b]=t[i];p.push([(p[a][0]+p[b][0])/2,(p[a][1]+p[b][1])/2]);t.splice(i,1,[a,p.length-1],[p.length-1,b])}return {p,t}}
const etoileDe=(t,jour)=>({cle:'t:'+t.id,id:t.id,nom:t.titre,e:t.fait||t.dernier===auj()?'fait':jour.has('t:'+t.id)?'jour':'todo'}),parRang=l=>[...l].sort((a,b)=>(a.rang||0)-(b.rang||0)||(a.id<b.id?-1:1));
/* Les constellations du jour : les projets en cours, puis ce qui n'a pas de projet (ce qui y a été fait reste allumé une semaine) */
function groupesCiel(jour){
 const j=auj(),G=parDate(S.projets.filter(p=>p.etat==='cours')).map(p=>({id:p.id,nom:p.nom,f:formeDe(p),l:parRang(S.taches.filter(t=>t.projet===p.id)).map(t=>etoileDe(t,jour))})),r=S.taches.filter(t=>!projetDe(t.projet)&&(!t.fait||ecart(t.fait,j)<7));
 if(r.length)G.push({id:'',nom:'Le reste',f:FORMES.ourse,l:parRang(r).map(t=>etoileDe(t,jour))});return G;
}
/* Une constellation dans sa case : ses traits, ses étoiles, son nom */
function trace(g,x,y,s,o={}){
 const {p,t}=places(g.f,g.l.length),P=p.map(([a,b])=>[Math.round((x+a*s)*10)/10,Math.round((y+b*s)*10)/10]),L=g.l;let l='',e='';
 for(const [a,b] of t){const on=L[a]&&L[b],or=on&&L[a].e==='fait'&&L[b].e==='fait';l+=`<path class="tr${or?' or':on?'':' v'}"${on?' pathLength="1"':''} d="M${P[a]}L${P[b]}"/>`}
 P.forEach(([a,b],i)=>{const q=L[i];e+=q?`<button type="button" class="et e-${q.e}" style="left:${a}px;top:${b}px" data-et="${esc(q.id)}" data-act="etoile" aria-label="${esc(q.nom)}${q.e==='fait'?', fait':''}">${ASTRE}</button>`:`<i class="creux" style="left:${a}px;top:${b}px"></i>`});
 return {l,e,P:L.map((q,i)=>[q.id,...P[i]])};
}
const taille=f=>{const X=f.p.map(p=>p[0]),Y=f.p.map(p=>p[1]);return [Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)]};
/* Chaque constellation a sa place, sur une ou deux rangées, un peu décalée pour que ça ressemble à un ciel */
const DEC=[[-5,3],[7,-6],[-2,6],[5,4],[-7,-4],[3,7],[-3,-6],[6,2]];
function dessineCiel(G,W,H){
 const n=G.length,r=n>2&&H>=196?2:1,h1=Math.ceil(n/r),R=r===2?[G.slice(0,h1),G.slice(h1)]:[G],h0=9,hc=(H-h0)/r,LA=Math.max(W,h1*124);let l='',e='',nm='',P=[],k=0;
 R.forEach((R1,i)=>{const w=LA/R1.length;R1.forEach((g,j)=>{const [x0,x1,y0,y1]=taille(g.f),[dx,dy]=DEC[k++%8],s=Math.min((w-48)/(x1-x0),(hc-44)/(y1-y0),n<3?1.12:.92),dl=(x1-x0)*s/2+22,cx=Math.max(dl,Math.min(LA-dl,w*(j+.5)+(R1.length>1||r>1?dx*1.6:0))),y=h0+hc*i+(hc-26-(y1-y0)*s)/2+(r>1?dy*.7:0),d=trace(g,cx-(x0+x1)/2*s,y-y0*s,s);
  l+=d.l;e+=d.e;P.push(...d.P);nm+=`<button type="button" class="nomc" style="left:${Math.round(cx)}px;top:${Math.round(y+(y1-y0)*s+5)}px;max-width:${Math.round(w-4)}px" ${g.id?`data-act="projet" data-id="${esc(g.id)}"`:'data-act="vue" data-v="dates"'}>${esc(g.nom)}</button>`})});
 return {html:`<svg width="${LA}" height="${H}" aria-hidden="true">${l}</svg>${e}${nm}`,LA,P};
}
/* L'horizon : tes biens posés sur la terre, quelqu'un sur un toit. Sans bien, un village */
const LUI=(x,y,k=1)=>`<g class="lui" transform="translate(${x} ${y}) scale(${k})" stroke-width="5.200"><path d="M0-16.500c-4 5-5 10-3.500 16.500"/><path d="M-3 0l15-8.500 5.500 10" stroke-width="4.600"/><path d="M0-14l12 4.500" stroke-width="3.400"/><circle cx="3" cy="-22.500" r="5"/></g>`;
const fenV=(x,y,on)=>`<path class="fen${on?' on':''}" transform="translate(${x} ${y})" d="M-8 27V8a8 8 0 0 1 16 0V27z"/>${on?`<circle class="lueur" cx="${x}" cy="${y+14}" r="34"/>`:''}`;
const village=n=>`<rect class="fm" x="262" y="34" width="68" height="117"/><rect class="fm2" x="258" y="30" width="76" height="6" rx="1"/><circle class="fm2" cx="122" cy="20" r="2.600"/><path class="fm2" d="M83 62a39 39 0 0 1 78 0z"/><rect class="fm" x="74" y="61" width="96" height="90"/><rect class="fm2" x="70" y="58" width="104" height="5" rx="1"/><rect class="fo" x="-30" y="80" width="104" height="71"/><rect class="fm" x="-30" y="76" width="107" height="6" rx="1"/><rect class="fo" x="170" y="100" width="92" height="51"/><rect class="fm" x="167" y="96" width="98" height="6" rx="1"/><path class="fm" d="M340 90a27 27 0 0 1 54 0z"/><rect class="fo" x="330" y="89" width="90" height="62"/><rect class="fm" x="327" y="87" width="93" height="5" rx="1"/>${[[103,84],[141,84],[296,60],[30,100],[367,106]].map(([x,y],i)=>fenV(x,y,i<n)).join('')}${LUI(206,94)}`;
const rentre=b=>{const e=etatP(b,periode(b,moisSuivi()));return e.ok||!!e.r};
function horizon(faits){
 const B=S.biens.slice(0,6),n=B.length;if(!n)return village(Math.min(5,faits));
 const k=Math.min(.82,350/(n*108)),w=100*k,g=(390-n*w)/(n+1),bas=151,H=b=>(DESSINS[b.forme]||DESSINS.immeuble)[0]*k,plats=B.map((b,i)=>({i,h:H(b),f:b.forme})).filter(x=>['petit','local'].includes(x.f)).sort((a,b)=>a.h-b.h)[0];
 let s=`<rect class="fo" x="-600" y="${bas-24}" width="1600" height="25"/><rect class="fm" x="-600" y="${bas-28}" width="1600" height="5"/>`;
 B.forEach((b,i)=>{const h=H(b),x=g+i*(w+g),on=rentre(b);s+=`${on?`<circle class="lueur" cx="${x+w/2}" cy="${bas-h*.5}" r="${w*.8}"/>`:''}<g data-act="bien" data-id="${esc(b.id)}" data-toit="${esc(b.id)}" role="button" tabindex="0" aria-label="${esc(b.nom)}${on?', loyer rentré':''}"><rect x="${x-2}" y="${bas-h}" width="${w+4}" height="${h}" fill="transparent"/><svg x="${x}" y="${bas-h}" width="${w}" height="${h+.5}" viewBox="0 0 100 ${(DESSINS[b.forme]||DESSINS.immeuble)[0]}" class="hz${on?' on':''}">${(DESSINS[b.forme]||DESSINS.immeuble)[1]()}</svg></g>`});
 const L=plats?[g+plats.i*(w+g)+w*.36,bas-plats.h+(plats.f==='petit'?5:5)*k]:[g*.5+(w+g)*Math.min(1,n-1)-2,bas-27];return s+LUI(L[0],L[1]);
}

/* Le vrai soleil : son lever et son coucher, calculés pour la ville du fuseau de l'appareil. Rien à demander à internet */
const VILLES={'Europe/Paris':[48.85,2.35],'Africa/Tunis':[36.8,10.18]};
function soleil(d){
 const [la,lo]=VILLES[Intl.DateTimeFormat().resolvedOptions().timeZone]||[46,-d.getTimezoneOffset()/4],N=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)-new Date(d.getFullYear(),0,1,12))/864e5)+1,r=Math.PI/180,D=-23.44*r*Math.cos(2*Math.PI/365*(N+10)),b=2*Math.PI*(N-81)/364,eq=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b),c=(Math.sin(-.833*r)-Math.sin(la*r)*Math.sin(D))/(Math.cos(la*r)*Math.cos(D)),m=12-lo/15-d.getTimezoneOffset()/60-eq/60,a=Math.acos(Math.max(-1,Math.min(1,c)))/r/15;
 return [m-a,m+a];
}
const TEINTES={nuit:['050a1a','0a1230','141a44','241e4b','33306a','2b3a72','36478a','1d2856','050918','18224c','080d20'],aube0:['060c20','0d1639','1e2255','4a3563','7d5176','303f79','3f5093','202b5c','080d20','1b2450','0a1026'],rose:['0f1c42','24386f','52497f','91607f','f0a78c','6d6b9c','8583b2','4c4d80','111a3c','3a3a68','161d42'],jour:['16336a','23508f','2f5f9d','4672aa','a9cbec','e2eaf6','f6f9fe','b9c9e2','20345f','3f64a2','1f3a72'],soir:['111d45','333a74','664675','965a76','f09a78','75638f','9079a4','4f4677','121a3a','3b3463','151a3d'],brune:['080f28','121b45','25285c','44325f','6d4672','303f79','3f5093','202b5c','080d20','1e2653','0a1028']};
function heure(){
 const d=new Date(),h=d.getHours()+d.getMinutes()/60,[lv,co]=soleil(d),K=[[co-23.9,'soir'],[co-23.1,'brune'],[co-21.8,'nuit'],[lv-2,'nuit'],[lv-.9,'aube0'],[lv+.1,'rose'],[lv+1.5,'jour'],[co-1.5,'jour'],[co+.1,'soir'],[co+.9,'brune'],[co+2.2,'nuit'],[lv+24,'nuit']].filter((x,i,a)=>!i||x[0]>a[i-1][0]),i=Math.max(1,K.findIndex(x=>x[0]>h)),A=TEINTES[K[i-1][1]],B=TEINTES[K[i][1]],t=Math.max(0,Math.min(1,(h-K[i-1][0])/(K[i][0]-K[i-1][0]))),m=(x,y)=>'#'+[0,2,4].map(k=>Math.round(parseInt(x.substr(k,2),16)*(1-t)+parseInt(y.substr(k,2),16)*t).toString(16).padStart(2,'0')).join(''),z=document.documentElement;
 ['n1','n2','n3','n4','lh','m','m2','o','omb','t1','t2'].forEach((n,k)=>z.style.setProperty('--'+n,m(A[k],B[k])));z.dataset.ciel=parseInt(m(A[2],B[2]).slice(3,5),16)>56?'jour':'nuit';
}
/* La poussière d'étoiles : dessinée une fois, elle ne bouge pas, elle ne coûte rien */
function poudre(){
 const c=$('poudre'),w=innerWidth,h=Math.max(innerHeight,document.body.clientHeight),r=Math.min(2,devicePixelRatio||1);if(!w||!h||c.dataset.t===w+'x'+h)return;c.dataset.t=w+'x'+h;c.width=w*r;c.height=h*r;const x=c.getContext('2d');x.scale(r,r);let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647,cx=t=>w*(.98-t*.92),cy=t=>h*(.05+t*.55);
 for(let i=0;i<7;i++){const t=i/6,q=x.createRadialGradient(cx(t),cy(t),0,cx(t),cy(t),w*.3);q.addColorStop(0,'rgba(176,186,255,.07)');q.addColorStop(1,'rgba(176,186,255,0)');x.fillStyle=q;x.fillRect(0,0,w,h)}
 for(let i=0;i<360;i++){const t=al(),e=(al()+al()+al()-1.5)*w*.24;x.globalAlpha=.1+al()*.32;x.fillStyle='#e6ecff';x.beginPath();x.arc(cx(t)+e*.62,cy(t)+e*.78,.25+al()*.55,0,7);x.fill()}
 for(let i=0;i<210;i++){const y=al()**1.5*h*.92;x.globalAlpha=.12+al()*.5*(1-y/h);x.fillStyle=al()>.8?'#ffe3b0':'#dfe8ff';x.beginPath();x.arc(al()*w,y,.35+al()*.85,0,7);x.fill()}
}

/* La scène de l'accueil. Elle prend la place qui reste, pour que la chose à faire tombe juste sous le pouce */
const CI={P:new Map(),vus:null,toits:null,une:1,html:''};
function scene(L,faits,vide){
 const z=$('scene'),v=$('voute'),cc=$('cc'),W=$main.clientWidth,etroit=matchMedia('(max-width:899.980px),(max-height:519.980px)').matches,une=document.querySelector('#suiteAccueil .une,#suiteAccueil .bloc'),haut=$('bandeAccueil').offsetHeight,hz=etroit?Math.min(112,Math.max(78,innerHeight*.13)):132;
 const libre=etroit&&une?$main.clientHeight-parseFloat(getComputedStyle($main).paddingBottom)-parseFloat(getComputedStyle($main).paddingTop)-haut-Math.min(une.offsetHeight,250)-18:360,court=vide||libre<hz+96,H0=Math.round(Math.max(court?hz+16:hz+118,Math.min(libre,vide?hz+120:court?hz+96:hz+(etroit?300:236)))),ou=W+'x'+innerHeight+court,H=CI.ou===ou?Math.min(CI.H,H0):H0,hc=H-Math.round(hz*.8);CI.ou=ou;CI.H=H; // d'une carte à l'autre, le ciel ne remonte pas : il ne ferait que sauter
 z.style.height=H+'px';z.style.setProperty('--hz',hz+'px');v.style.height=hc+'px';
 const jour=new Set(L.map(i=>i.cle)),G=court?[]:groupesCiel(jour),d=dessineCiel(G,W,hc);
 if(d.html!==CI.html){CI.html=d.html;cc.style.width=d.LA+'px';cc.style.height=hc+'px';cc.innerHTML=d.html}
 $('horizon').innerHTML=`<svg viewBox="0 0 390 151" preserveAspectRatio="xMidYMax meet"><defs><radialGradient id="lueur"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>${horizon(faits)}</svg>`;
 CI.P=new Map(d.P.map(([i,x,y])=>[i,[x,y]]));
 const E=new Map(G.flatMap(g=>g.l.map(q=>[q.id,q.e]))),T=new Map(S.biens.map(b=>[b.id,rentre(b)])),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(CI.une&&!calme&&!vide){CI.une=0;z.classList.add('entree');cc.querySelectorAll('.et').forEach((e,i)=>e.style.setProperty('--i',i));setTimeout(()=>z.classList.remove('entree'),2600)}
 else if(!calme){let n=0;if(CI.vus)for(const [i,e] of E)if(e==='fait'&&CI.vus.has(i)&&CI.vus.get(i)!=='fait')allume(()=>cc.querySelector(`.et[data-et="${CSS.escape(i)}"]`),n++,i);if(CI.toits)for(const [i,e] of T)if(e&&CI.toits.get(i)===false)allume(()=>z.querySelector(`[data-toit="${CSS.escape(i)}"]`),n++)}
 CI.vus=E;CI.toits=T;
 z.classList.toggle('fini',!vide&&!L.length&&faits>0); // la journée est finie : une étoile filante passe de temps en temps
}
/* Ce qui vient d'être fait part de la carte et va s'allumer là-haut */
function allume(ou,n,i){
 const c=ou();if(!c)return;if(i){const x=CI.P.get(i)?.[0]||0,v=$('voute');if(x<v.scrollLeft+20||x>v.scrollLeft+v.clientWidth-20)v.scrollTo({left:x-v.clientWidth/2,behavior:'smooth'})}c.style.opacity=i?0:'';
 setTimeout(()=>{const f=ou();if(!f)return;const a=document.querySelector('#suiteAccueil .une')?.getBoundingClientRect(),b=f.getBoundingClientRect();f.style.opacity=i?0:'';if(!a||!b.width){f.style.opacity='';return}
  const x0=a.left+40,y0=Math.min(innerHeight-120,a.top+40),x1=b.left+b.width/2,y1=b.top+b.height/2,v=document.createElement('span'),k=[];v.className='vole';v.innerHTML=ASTRE;document.body.append(v);
  for(let q=0;q<=20;q++){const t=q/20,u=1-(1-t)**2.1;k.push({left:x0+(x1-x0)*u-Math.sin(t*Math.PI)*44+'px',top:y0+(y1-y0)*t+'px',transform:`scale(${.5+Math.sin(t*Math.PI)*.8+t*.5}) rotate(${t*200}deg)`})}
  v.animate(k,{duration:950,easing:'cubic-bezier(.45,.05,.4,1)'}).onfinish=()=>{v.remove();const g=ou();if(!g)return;g.style.opacity='';if(i){g.classList.add('nait');g.animate([{transform:'scale(2.6)'},{transform:'scale(1)'}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1.2)'});setTimeout(()=>g.classList.remove('nait'),900)}else g.animate([{filter:'brightness(2.2)'},{filter:'none'}],{duration:700})}},260+n*380);
}
/* Le doigt est plus gros qu'une étoile : la plus proche répond */
const procheE=e=>{const r=$('cc').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,d=30;for(const [i,[a,c]] of CI.P){const q=Math.hypot(a-x,c-y);if(q<d){d=q;b=i}}return b};
/* Le texte à coller dans l'IA qu'on a déjà. Elle rend un tableau, l'appli en fait des cartes, et c'est toi qui gardes ou non */
const POUR_IA=()=>`Tu me connais déjà. Sers-toi de ce que tu sais de moi, de ta mémoire et de nos conversations, pour remplir mon appli, SophAI, qui range ma vie : mes projets, ce que j'ai à faire, les anniversaires, les papiers, ce qui revient chaque mois.

Réponds uniquement avec un tableau JSON dans un bloc de code. Rien avant, rien après. Nous sommes le ${auj()}.

Les objets possibles :
{"genre":"projet","titre":"Vacances d'été","but":"Une semaine à la mer","domaine":"famille","icone":"valise","jour":"${plusJours(auj(),180)}","etapes":[{"titre":"Choisir les dates","fait":true},{"titre":"Réserver le train","date":"${plusJours(auj(),30)}"}]}
{"genre":"tache","titre":"Appeler le dentiste","date":"${plusJours(auj(),3)}","crit":1}
{"genre":"fete","titre":"Maman","jour":"03-12","annee":1960}
{"genre":"papier","titre":"Passeport","fin":"${plusJours(auj(),400)}"}
{"genre":"mensuel","titre":"Loyer","montant":900,"devise":"€","sens":"depense"}
{"genre":"idee","titre":"Apprendre la photo","domaine":"perso"}

domaine : maison, famille ou perso. icone : maison, cle, plante, valise, voiture, famille, gateau, cadeau, ecole, mallette, papiers, outils, monnaie ou etoile. crit : 0 normal, 1 important, 2 critique. Les dates s'écrivent AAAA-MM-JJ.

Mes règles :
- N'invente rien. Si tu n'es pas sûr, laisse de côté.
- 6 projets au plus, 3 à 8 étapes chacun, "fait" à true pour ce qui est déjà derrière moi.
- Des titres courts, qui commencent par un verbe.
- Jamais de mot de passe, de numéro de carte ou de compte, ni rien sur la santé.
- Si tu ne sais presque rien de moi, pose-moi cinq questions d'abord, puis fais le tableau.`;
const copieTexte=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const z=document.createElement('textarea');z.value=t;z.style.cssText='position:fixed;opacity:0';(feuille.open?feuille:document.body).append(z);z.select();let ok=false;try{ok=document.execCommand('copy')}catch{}z.remove();return ok}};
const ACTG={redemo:()=>{location.hash='';location.reload()},demovide:()=>{location.hash='vide';location.reload()},
 monia:async()=>{const ok=await copieTexte(POUR_IA());if(S.form?.genre!=='depot')ouvrir({genre:'depot',v:{texte:''},fichiers:[]});if(!ok)return erreur('Le téléphone n’a pas voulu copier. Touche encore une fois.','depot');releve();S.form.copie=1;dessineForm()},etoile:t=>{const x=S.taches.find(q=>q.id===t.dataset.et);if(x)x.fait?ACT.tache({dataset:{id:x.id}}):ACT.ouvre({dataset:{cle:'t:'+x.id}})}};
/* Les étapes d'un projet, en une petite ligne d'étoiles */
const ZIG=[17,8,20,11,6,18,9,21,10,15];
function filEtoiles(l){const n=l.length,p=n>1?Math.min(40,296/(n-1)):0,X=i=>Math.round((12+i*p)*10)/10,Y=i=>ZIG[i%10],r=n>12?6:9;return `<svg class="fil" viewBox="0 0 320 28" aria-hidden="true">${l.slice(1).map((t,i)=>`<path class="${t.fait&&l[i].fait?'or':''}" d="M${X(i)} ${Y(i)}L${X(i+1)} ${Y(i+1)}"/>`).join('')}${l.map((t,i)=>t.fait?`<path class="as" transform="translate(${X(i)-r} ${Y(i)-r}) scale(${r/12})" d="M12 .5C12.900 8 16 11.100 23.500 12 16 12.900 12.900 16 12 23.500 11.100 16 8 12.900.5 12 8 11.100 11.100 8 12 .5z"/>`:`<circle cx="${X(i)}" cy="${Y(i)}" r="${n>12?2.8:3.6}"/>`).join('')}</svg>`}
/* La constellation d'un projet, dans l'en-tête de sa page */
function cielProjet(p){const l=parRang(S.taches.filter(t=>t.projet===p.id));if(!l.length)return '';const f=formeDe(p),[x0,x1,y0,y1]=taille(f),s=Math.min(116/(x1-x0),112/(y1-y0)),w=Math.round((x1-x0)*s)+28,h=Math.round((y1-y0)*s)+28,d=trace({f,l:l.map(t=>etoileDe(t,new Set()))},14-x0*s,14-y0*s,s);return `<div class="cons1" style="width:${w}px;height:${h}px"><svg width="${w}" height="${h}" aria-hidden="true">${d.l}</svg>${d.e}</div>`}
