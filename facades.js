/* Les façades : m mur, o côté à l'ombre, v vitre, p porte. */
const arche=(c,x,y,w,h)=>`<path fill="var(--${c})" d="M${x} ${y+h}V${y+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${y+h}z"/>`;
const pave=(c,x,y,w,h)=>`<rect fill="var(--${c})" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const rang=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const grille=(x,y,w,h)=>rang(3,i=>pave('m',x+w*(i+1)/4-.5,y,1,h))+rang(2,i=>pave('m',x,y+h*(i+1)/3-.5,w,1));
const DESSINS={
 villa:[160,()=>pave('m',12,8,34,24)+pave('o',40,8,6,24)+pave('m',9,4,40,5)+arche('v',21,14,10,14)
  +pave('m',3,34,94,126)+pave('o',88,34,9,126)+pave('m',0,29,100,6)+pave('o',3,35,94,2)
  +rang(3,i=>arche('v',12+27*i,46,14,30))+rang(3,i=>pave('m',18.5+27*i,46,1,30))
  +pave('o',8,79,76,2)+rang(20,i=>pave('o',8+3.95*i,81,1,9))+pave('o',8,90,76,2)
  +pave('o',33,102,26,58)+arche('p',36,106,20,54)+rang(12,i=>`<circle fill="var(--m)" r=".9" cx="${40.5+(i%3)*5.5}" cy="${121+Math.floor(i/3)*8}"/>`)+pave('m',45.6,117,.8,43)
  +pave('v',11,112,14,22)+grille(11,112,14,22)+pave('o',9,135,18,2)+pave('v',67,112,14,22)+grille(67,112,14,22)+pave('o',65,135,18,2)],
 local:[104,()=>pave('m',4,10,92,94)+pave('o',87,10,9,94)+pave('m',1,5,98,6)+pave('o',4,11,92,2)
  +pave('v',12,20,68,9)+rang(6,i=>pave('m',19+9.5*i,23.5,6,2))
  +rang(7,i=>{const x=9+10.6*i;return `<path fill="var(--${i%2?'o':'v'})" d="M${x} 36h10.6v10a5.3 5.3 0 0 1-10.6 0z"/>`})
  +pave('v',12,58,40,32)+pave('m',12,68,40,1.4)+pave('m',12,79,40,1.4)+pave('m',31.5,58,1.2,32)+pave('o',10,91,44,3)
  +pave('p',60,57,19,47)+pave('m',63.5,62,12,17)+pave('p',65,63.5,9,14)],
 immeuble:[132,()=>pave('m',60,7,13,13)+pave('o',69,7,4,13)+`<path d="M24 16a7 7 0 0 1 11-8" fill="none" stroke="var(--m)" stroke-width="2"/>`+pave('m',27.6,11,1.4,9)
  +pave('m',12,22,76,110)+pave('o',79,22,9,110)+pave('m',9,18,82,5)+pave('o',12,23,76,2)
  +rang(9,i=>pave('v',19+21*(i%3),32+25*Math.floor(i/3),13,14))+rang(9,i=>pave('m',25+21*(i%3),32+25*Math.floor(i/3),1,14))
  +rang(3,i=>pave('o',17,48+25*i,59,2))+rang(3,j=>rang(16,i=>pave('o',17+3.87*i,45+25*j,1,4)))
  +pave('p',40,107,13,25)+pave('m',46,107,1,25)+pave('v',19,108,14,11)+pave('v',61,108,13,11)],
 petit:[76,()=>pave('m',12,10,76,66)+pave('o',79,10,9,66)+pave('m',9,5,82,6)+pave('o',12,11,76,2)
  +pave('v',19,19,37,6)+pave('p',19,30,37,46)+rang(9,i=>pave('m',19,34+4.8*i,37,.9))+pave('m',34,69,7,1.6)
  +arche('v',63,31,10,17)+pave('m',67.6,31,.9,17)+pave('o',61,49,14,2)]
,
 maison:[150,()=>pave('m',66,16,10,26)+pave('o',72,16,4,26)+'<path fill="var(--m)" d="M50 14 98 60H2z"/><path fill="var(--o)" d="M50 14 98 60H50z"/>'
  +pave('m',10,58,80,92)+pave('o',81,60,9,90)+pave('o',10,60,80,2)+'<circle fill="var(--v)" cx="50" cy="42" r="6"/>'+pave('m',49.4,36,1.2,12)
  +rang(2,i=>pave('v',20+36*i,72,16,20)+pave('m',27.4+36*i,72,1.2,20)+pave('m',20+36*i,81,16,1.2)+pave('o',15+36*i,72,4,20)+pave('o',37+36*i,72,4,20))
  +pave('o',10,101,71,2)+pave('v',54,112,20,18)+pave('m',63.4,112,1.2,18)+pave('m',54,120,20,1.2)+pave('o',52,131,24,2)
  +'<path fill="var(--o)" d="M17 113 28 106l11 7z"/>'+pave('p',21,114,14,36)+pave('m',24,118,8,9)+'<circle fill="var(--m)" cx="32" cy="134" r="1"/>'],
 chantier:[150,()=>'<path d="M10 150V60M90 150V60M2 60 50 14 98 60M66 29V16h10v23M21 150v-36h14v36M20 72h16v20H20zM56 72h16v20H56zM54 112h20v18H54zM56 42a6 6 0 1 1-12 0 6 6 0 0 1 12 0z" fill="none" stroke="var(--t,#fff)" stroke-width="1.5" stroke-dasharray="3 2.4" opacity=".85"/>']
};
const facade=(f,c='')=>{const [h,d]=DESSINS[f]||DESSINS.immeuble;return `<svg class="${c}" viewBox="0 0 100 ${h}" aria-hidden="true">${d()}</svg>`};
