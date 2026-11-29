/* Accueil « classeurs » : étagère → table → classeur ouvert → intercalaires → feuille.
   Le contenu vient de assets/site.js (R = ressources, M = métiers) : rien à recopier ici quand on ajoute une ressource.
   Les textes des classeurs Mon suivi, Lycée pro et À propos reprennent ceux de l'ancien accueil (accueil-classique.html).
   Adresse directe d'un classeur : index.html#metiers, #metiers/carreleur, #ressources, #suivi, #jeu, #parcours, #lycee, #apropos. */
(()=>{
const COL={blue:['var(--blue)','#FFFFFF'],yellow:['var(--yellow)','var(--ink)'],red:['var(--red)','#FFFFFF'],ink:['var(--ink)','#FFFFFF'],paper:['var(--paper)','var(--ink)']};
const TABCYCLE=['yellow','blue','red','paper'];
const $=s=>document.querySelector(s);

/* ---------- briques de contenu ---------- */
const ICO='<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>';
const ext=u=>/^https?:/.test(u);
function goBtn(href,txt,kind){
  return `<a class="doc go" href="${href}"${ext(href)?' target="_blank" rel="noopener"':''}><span class="k">${esc(kind||'OUVRIR')}</span>${ICO}${esc(txt)}</a>`;
}
/* Un Word a toujours son PDF au même nom. 4e valeur "prof" : document réservé (connexion), géré par compte.js */
function dlBtn(h,f,prof){
  return prof?`<a class="doc prof" href="compte.html" data-prof="${h}" title="Réservé aux profs connectés"><span class="k">PROF</span>${esc(f)}</a>`
             :`<a class="doc" href="${h}" download><span class="k">${esc(f.toUpperCase())}</span>Télécharger</a>`;
}
function docsHTML(r){
  if(!r.docs) return '';
  return `<ul class="dl">${r.docs.map(([n,f,h,prof])=>`<li><span>${esc(n)}</span>${f==='Word'?dlBtn(h.replace(/\.docx$/,'.pdf'),'PDF',prof)+dlBtn(h,'Word',prof):dlBtn(h,f,prof)}</li>`).join('')}</ul>`;
}
function kindOf(r){
  const t=(r.type||'').toLowerCase();
  if(/vid/.test(t)||/youtu/.test(r.url||'')) return 'VIDÉO';
  if(/tni|diaporama|activit/.test(t)) return 'TNI';
  if(/projet/.test(t)) return 'PROJET';
  return 'OUVRIR';
}
function seanceR(r,n){
  return `<article class="seance"><header><span class="num">${n}</span><h4>${esc(r.t)}</h4></header>
    <div class="tags"><span class="chip lv">${esc(r.lv)}</span>${r.type?`<span class="chip">${esc(r.type)}</span>`:''}</div>
    <p class="d">${esc(r.d)}</p>
    ${r.url?`<div class="docs">${goBtn(r.url,r.go||'Ouvrir',kindOf(r))}</div>`:''}
    ${r.incl?`<p class="d"><small>${esc(r.incl)}</small></p>`:''}
    ${docsHTML(r)}</article>`;
}
function prepHTML(L){
  if(!L.length) return '';
  return `<div class="prep"><h4>En préparation</h4><ul>${L.map(r=>`<li><b>${esc(r.t)}</b> <small>· ${esc(r.lv)}${r.prevu?' · prévu : '+esc(r.prevu.toLowerCase()):''}</small></li>`).join('')}</ul></div>`;
}
function liste(L){
  const ok=L.filter(dispo), av=L.filter(r=>!dispo(r));
  return (ok.length?ok.map((r,i)=>seanceR(r,i+1)).join(''):'<p class="lead">Rien de disponible ici pour le moment.</p>')+prepHTML(av);
}
const txt=(h,body)=>`<div class="txt">${h?`<h4>${h}</h4>`:''}${body}</div>`;
const more=(href,t)=>`<a class="btn more" href="${href}">${esc(t)} →</a>`;

/* ---------- les classeurs ---------- */
const METIERS=M.filter(([k])=>PHOTO_M[k]);
const parcours=R.filter(r=>r.m==='parcours'), tour=parcours.filter(r=>/^Tour du monde/.test(r.t));
const CLASSEURS=[
  {id:'ressources',name:'Ressources',col:'blue',intro:'Toutes les séances de l’atelier, rangées par thème et par niveau.',
   tabs:[
    ['Sécurité',()=>liste(R.filter(r=>r.th==='Sécurité'))],
    ['Métiers · 5e',()=>liste(R.filter(r=>r.th==='Métiers'&&r.lv==='5e'))],
    ['Métiers · 4e',()=>liste(R.filter(r=>r.th==='Métiers'&&r.lv==='4e'))],
    ['Métiers · 3e',()=>liste(R.filter(r=>r.th==='Métiers'&&r.lv==='3e'))],
    ['Projets',()=>liste(R.filter(r=>r.th==='Projets'))]
   ]},
  {id:'metiers',name:'Métiers',col:'yellow',intro:'Un intercalaire par métier. Derrière chaque intercalaire, ses séances dans l’ordre.',
   tabs:METIERS.map(([k,n,d])=>[n,()=>`<p class="lead">${esc(d)}</p>${liste(ressourcesMetier(k))}${more('metier.html?m='+k,'Toute la page du métier')}`,k])},
  {id:'suivi',name:'Mon suivi',col:'red',intro:'Les compétences de chaque élève, et la progression de l’année.',
   tabs:[
    ['Mes élèves',()=>txt('Les compétences de chaque élève, en un coup d’œil','<p>Je note chaque compétence : métier (CAP), sécurité, socle commun. La fiche élève montre les progrès au fil de l’année.</p><p><b>Les données restent sur votre ordinateur.</b> Prénoms uniquement, aucun envoi sur internet, export vers un tableur.</p>')+more('suivi.html','Ouvrir mon suivi')],
    ['Ma progression',()=>txt('La progression de l’année','<p>Les périodes de l’année, les séances prévues, les dates importantes. On ajoute les séances depuis la bibliothèque du site.</p>')+more('progression.html','Ma progression de l’année')],
    ['Compétences',()=>txt('Trois familles de compétences','<ul><li><b>Métier (CAP)</b> : compétences du référentiel, par exemple « Choisir les matériels et les outillages ».</li><li><b>Sécurité</b> : EPI, règlement, outils et machines, risques, rangement, gestes et postures.</li><li><b>Socle commun</b> : domaines 1 à 5, avec l’échelle officielle de maîtrise.</li></ul><div class="scale" aria-label="Échelle de maîtrise"><i style="background:#fde2df;color:#b3261e">Insuffisante</i><i style="background:#fdf0d5;color:#8a5a00">Fragile</i><i style="background:#dcf3e5;color:#1e6b3f">Satisfaisante</i><i style="background:#dceafb;color:#1a4f8a">Très bonne</i></div>')+more('suivi.html','Ouvrir mon suivi')]
   ]},
  {id:'jeu',name:'Le jeu des métiers',col:'ink',intro:'Les Bâtisseurs : le jeu des métiers du bâtiment, dès la 5e.',
   tabs:[['Jouer',()=>liste(R.filter(r=>r.m==='jeu'))+more('activites/jeu-metiers.html','Lancer le jeu')]]},
  {id:'parcours',name:'Parcours Avenir',col:'paper',intro:'Pour la 5e : découvrir les métiers de l’habitat et commencer à penser à son orientation.',
   tabs:[
    ['Le tour du monde',()=>`<p class="lead">Un jour, un métier : dix étapes, dix villes, dix métiers. À chaque étape, une lettre mystère.</p>${liste(tour.map(r=>({...r,t:r.t.replace(/^Tour du monde des bâtisseurs · /,'')})))}`],
    ['Autres séances',()=>liste(parcours.filter(r=>!tour.includes(r)))+more('metier.html?m=parcours','Toute la page Parcours Avenir')]
   ]},
  {id:'lycee',name:'Lycée pro',col:'blue',intro:'Vers le lycée pro, bâtiment : des outils pour le Bac Pro ORGO.',
   tabs:[
    ['LISAC',()=>txt('LISAC : un exemple de livret de suivi','<p>Aucun modèle national n’est publié pour l’instant. Voici le mien : un classeur pour 24 élèves avec les niveaux de maîtrise par semestre, les bilans, les semaines de PFMP et le dossier de synthèse.</p><p>Il existe aussi en appli : on remplit le livret de chaque élève à l’écran, et on l’imprime pour le dossier de la commission. Les données restent dans votre navigateur.</p><p><small>À jour au 27 novembre 2026</small></p>')
      +`<div class="docs">${goBtn('lisac.html','Ouvrir l’appli LISAC','APPLI')}</div><ul class="dl"><li><span>Classeur LISAC (24 élèves)</span>${dlBtn('fiches/lycee-pro/LISAC_Bac_Pro_ORGO.xlsx','Excel')}</li></ul>`],
    ['Bac Pro ORGO',()=>txt('Le référentiel et le CCF','<p>Les épreuves professionnelles, leurs compétences et coefficients. Fiche à télécharger en préparation.</p><div class="epr"><b>E2</b><span>C1 à C4</span><i>coef 4</i><b>E31</b><span>C5 à C11</span><i>coef 6</i><b>E32</b><span>C12 à C14</span><i>coef 3</i></div>')
      +txt('Textes suivis','<ul><li>Arrêté du 23 janvier 2026 créant le Bac Pro ORGO, publié au Journal officiel le 6 février 2026.</li><li>Ancien diplôme : dernière session en 2028. Nouveau diplôme : première session en 2029.</li><li>Les outils seront mis à jour à chaque nouveau texte.</li></ul>')
      +txt('','<p><b>Des outils de collègue, pas des documents officiels.</b> À adapter à votre établissement et à vérifier avec votre inspection.</p>')],
    /* Orientation (29/11) : page orientation.html, données recopiées d'orientation91.fr (CAP et bacs pro du bâtiment en Essonne) */
    ['Orientation',()=>txt('Après la 3e : le bâtiment en Essonne','<p>Les 41 métiers du bâtiment, avec pour chacun le CAP ou le bac pro qui y mène et les lycées et CFA de l’Essonne qui le préparent. Les CAP <b>prioritaires SEGPA</b> sont repérés.</p>')
      +`<div class="docs">${goBtn('orientation.html#metiers','Les formations par métier','PAGE')}${goBtn('orientation.html#lycees','Les formations par lycée','PAGE')}${goBtn('orientation.html#chemin','Le chemin après la SEGPA','PAGE')}</div>`
      +txt('','<p>Données d’<a href="https://orientation91.fr" target="_blank" rel="noopener">orientation91.fr</a>, mises à jour chaque année. Places et dates à vérifier avant de conseiller un élève.</p>')]
   ]},
  {id:'apropos',name:'À propos',col:'yellow',intro:'Un site fait par un prof d’atelier, pour les profs d’atelier.',
   tabs:[
    ['L’auteur',()=>txt('M. Dos Santos','<p>Professeur de lycée professionnel (PLP) en génie civil, construction et réalisation des ouvrages, affecté en SEGPA. Les ressources sont testées en classe avec les élèves de 5e, 4e et 3e du collège avant d’être publiées ici.</p><p>Ressources libres de réutilisation pour un usage pédagogique non commercial.</p>')],
    ['Contact',()=>txt('Écrire à l’auteur','<p>Une idée, une correction, une ressource à partager ?</p><p><span class="contact" data-u="serge.dos-santos" data-d="ac-versailles.fr">serge.dos-santos [arobase] ac-versailles.fr</span></p>')]
   ]}
];

/* ---------- état, animation ---------- */
const lib=$('#library'),desk=$('#desk'),binder=$('#binder'),cover=$('#cover'),page=$('#page'),tabsEl=$('#tabs'),flyer=$('#flyer');
const narrowMQ=matchMedia('(max-width:720px)');
const S={open:null,tab:-1,leaf:null,busy:false};
let motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const v=localStorage.getItem('classeurs-anim');if(v!==null)motion=v==='1'}catch(e){}
function syncAnimBtn(){$('#animBtn').setAttribute('aria-pressed',String(motion));$('#animTxt').textContent='Animations : '+(motion?'oui':'non')}
syncAnimBtn();
async function play(el,kf,dur,easing){
  const a=el.animate(kf,{duration:motion?dur:0,easing:easing||'cubic-bezier(.25,.8,.25,1)',fill:'forwards'});
  try{await a.finished}catch(e){}
  const last=kf[kf.length-1];
  for(const p in last){if(p!=='offset'&&p!=='easing')el.style[p]=last[p]}
  a.cancel();
}
/* adresses absolues : une url() passée par une variable CSS se lit depuis la feuille de style, pas depuis la page */
const U=f=>`url('${new URL('img/classeurs/'+f,document.baseURI).href}')`;
const IMG=k=>({dos:U(`dos-${k}.webp`),ferme:U(`ferme-${k}.webp`),
  left:`${U(`ouvert-${k}.webp`)} 0 0/200% 100% no-repeat`,right:`${U(`ouvert-${k}.webp`)} 100% 0/200% 100% no-repeat`});

/* ---------- étagère ---------- */
const spineHTML=c=>`<span class="sp-label"><span class="sp-title">${esc(c.name)}</span></span>`;
const labelHTML=c=>`<div class="label"><b>${esc(c.name)}</b><small>L’habitat en SEGPA</small></div>`;
$('#shelf').innerHTML=CLASSEURS.map(c=>`<button class="spine" data-act="open" data-id="${c.id}" style="--img:${IMG(c.col).dos}" aria-label="Ouvrir le classeur ${esc(c.name)}">${spineHTML(c)}</button>`).join('');

/* ---------- pages ---------- */
const tabColor=i=>COL[TABCYCLE[i%TABCYCLE.length]];
function sommaireHTML(c){
  return `<div class="pg"><span class="chip">Sommaire</span><h3>Classeur ${esc(c.name)}</h3><p class="lead">${esc(c.intro)}</p>
  <div class="hint"><svg width="34" height="20" viewBox="0 0 34 20" aria-hidden="true"><path d="M2 10h26M20 3l8 7-8 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>Touchez un intercalaire</div></div>`;
}
function sheetHTML(c,i){
  const t=c.tabs[i];
  return `<div class="pg"><div class="sheet-head"><button class="btn mini" data-act="back">← Intercalaires</button><span class="chip">${esc(c.name)}</span></div><h3>${esc(t[0])}</h3>${t[1]()}</div>`;
}
const dividerHTML=(c,i)=>`<span class="kicker">Intercalaire · ${esc(c.name)}</span><b>${esc(c.tabs[i][0])}</b><div><button class="btn" data-act="back">← Intercalaires</button></div>`;
function setCrumb(c){$('#crumb').innerHTML=`Classeur ${esc(c.name)}${S.tab>=0?` <span>›</span> ${esc(c.tabs[S.tab][0])}`:''}`}
/* l'adresse mail est écrite en morceaux, recomposée à l'affichage (comme sur les autres pages) */
function contacts(root){root.querySelectorAll('.contact[data-u]').forEach(el=>{const m=el.dataset.u+'@'+el.dataset.d,a=document.createElement('a');a.className='mailto';a.href='mailto:'+m;a.textContent=m;el.replaceWith(a)})}
function buildBinder(c){
  const im=IMG(c.col);binder.style.setProperty('--left',im.left);binder.style.setProperty('--right',im.right);binder.style.setProperty('--ferme',im.ferme);
  $('#coverFront').innerHTML=labelHTML(c);
  $('#coverBack').innerHTML=`<div class="inside"><h2>Classeur ${esc(c.name)}</h2><p>${esc(c.intro)}</p></div><button class="btn yellow" data-act="close">← Ranger le classeur</button>`;
  page.className='page sheet-bg';page.innerHTML=sommaireHTML(c);page.scrollTop=0;
  tabsEl.innerHTML=c.tabs.map((t,i)=>{const[tc,to]=tabColor(i);return `<button class="tab" role="listitem" data-act="tab" data-i="${i}" style="--tc:${tc};--to:${to}">${esc(t[0])}</button>`}).join('');
  S.tab=-1;setCrumb(c);
}
function markTab(){tabsEl.querySelectorAll('.tab').forEach((b,i)=>b.setAttribute('aria-current',String(i===S.tab)))}
function setHash(){
  const h=S.open?'#'+S.open.id+(S.tab>=0&&S.open.tabs[S.tab][2]?'/'+S.open.tabs[S.tab][2]:''):'';
  try{history.replaceState(null,'',location.pathname+location.search+h)}catch(e){}
}

/* ---------- ouvrir / ranger ---------- */
const closedShift=()=>narrowMQ.matches?'translateX(0)':'translateX(-25%)';
const rectStyle=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
const fit=(base,r,extra)=>`translate(${r.left-base.left}px,${r.top-base.top}px) scale(${r.width/base.width},${r.height/base.height})`+(extra||'');

async function openBinder(id){
  if(S.busy||S.open)return;
  const c=CLASSEURS.find(x=>x.id===id);if(!c)return;
  S.busy=true;S.open=c;
  const spine=document.querySelector(`.spine[data-id="${id}"]`);
  window.scrollTo(0,0);
  await play(spine,[{transform:'translateY(0)'},{transform:'translateY(-34px)'}],240);
  const from=spine.getBoundingClientRect();
  buildBinder(c);
  desk.hidden=false;desk.style.opacity='0';sizes();
  binder.style.transform=closedShift();cover.style.visibility='';cover.style.transform='translateZ(6px) rotateY(0deg)';
  binder.style.visibility='hidden';
  const to=cover.getBoundingClientRect();
  const im=IMG(c.col);flyer.style.setProperty('--dos',im.dos);flyer.style.setProperty('--ferme',im.ferme);flyer.style.setProperty('--bw',binder.style.getPropertyValue('--bw'));
  $('#flyS').innerHTML=spineHTML(c);$('#flyS').style.setProperty('--fs',shelfFs());
  $('#flyC').innerHTML=labelHTML(c);
  Object.assign(flyer.style,rectStyle(to));flyer.style.transform=fit(to,from);flyer.hidden=false;
  spine.style.visibility='hidden';
  const mid={left:(from.left+to.left)/2,top:Math.min(from.top,to.top)-30,width:from.width*.35+to.width*.65,height:from.height*.5+to.height*.5};
  await Promise.all([
    play(flyer,[{transform:fit(to,from,' rotate(0deg)')},{transform:fit(to,mid,' rotate(-5deg)'),offset:.5},{transform:'translate(0px,0px) scale(1,1) rotate(0deg)'}],760,'cubic-bezier(.45,.05,.25,1)'),
    play($('#flyS'),[{opacity:1},{opacity:0,offset:.45},{opacity:0}],760),
    play($('#flyC'),[{opacity:0},{opacity:0,offset:.4},{opacity:1}],760),
    play(lib,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-60px)'}],520),
    play(desk,[{opacity:0},{opacity:1}],520)
  ]);
  lib.hidden=true;binder.style.visibility='visible';flyer.hidden=true;
  await Promise.all([
    play(cover,[{transform:'translateZ(6px) rotateY(0deg)'},{transform:'translateZ(1px) rotateY(-180deg)'}],900,'cubic-bezier(.4,.1,.2,1)'),
    play(binder,[{transform:closedShift()},{transform:'translateX(0)'}],900,'cubic-bezier(.4,.1,.2,1)')
  ]);
  binder.classList.add('is-open');
  if(narrowMQ.matches)cover.style.visibility='hidden';
  S.busy=false;setHash();
  const first=tabsEl.querySelector('.tab');if(first)first.focus({preventScroll:true});
}
async function closeBinder(){
  if(S.busy||!S.open)return;S.busy=true;
  const c=S.open;
  if(S.leaf){await play(S.leaf,[{opacity:1},{opacity:0}],200);S.leaf.remove();S.leaf=null}
  binder.classList.remove('has-leaf');
  page.className='page sheet-bg';page.innerHTML=sommaireHTML(c);S.tab=-1;markTab();setCrumb(c);
  binder.classList.remove('is-open');cover.style.visibility='';
  await Promise.all([
    play(cover,[{transform:'translateZ(1px) rotateY(-180deg)'},{transform:'translateZ(6px) rotateY(0deg)'}],750,'cubic-bezier(.4,.1,.2,1)'),
    play(binder,[{transform:'translateX(0)'},{transform:closedShift()}],750,'cubic-bezier(.4,.1,.2,1)')
  ]);
  const from=cover.getBoundingClientRect();
  const spine=document.querySelector(`.spine[data-id="${c.id}"]`);
  lib.hidden=false;lib.style.opacity='0';lib.style.transform='translateY(0)';
  spine.style.transform='translateY(0)';
  const to=spine.getBoundingClientRect();
  Object.assign(flyer.style,rectStyle(from));flyer.style.transform='none';flyer.hidden=false;binder.style.visibility='hidden';
  await Promise.all([
    play(flyer,[{transform:'translate(0px,0px) scale(1,1)'},{transform:fit(from,to)}],640,'cubic-bezier(.45,.05,.25,1)'),
    play($('#flyS'),[{opacity:0},{opacity:0,offset:.5},{opacity:1}],640),
    play($('#flyC'),[{opacity:1},{opacity:0,offset:.55},{opacity:0}],640),
    play(desk,[{opacity:1},{opacity:0}],480),
    play(lib,[{opacity:0},{opacity:1}],480)
  ]);
  spine.style.visibility='visible';flyer.hidden=true;desk.hidden=true;binder.style.visibility='visible';
  S.open=null;S.busy=false;setHash();spine.focus({preventScroll:true});
}

/* ---------- tourner les pages ---------- */
async function turnTo(i){
  if(S.busy||!S.open||i===S.tab)return;S.busy=true;
  const c=S.open, leaf=document.createElement('div');
  leaf.className='leaf';
  const[tc,to]=tabColor(i);leaf.style.setProperty('--tc',tc);leaf.style.setProperty('--to',to);
  leaf.innerHTML=`<div class="face front sheet-bg ${page.classList.contains('seyes')?'seyes':''}">${page.innerHTML}</div><div class="face back">${dividerHTML(c,i)}</div>`;
  leaf.querySelectorAll('a,button').forEach(el=>el.tabIndex=-1);
  const fr=leaf.querySelector('.front');
  binder.insertBefore(leaf,tabsEl);binder.classList.add('has-leaf');
  fr.scrollTop=0;fr.firstElementChild&&(fr.firstElementChild.style.marginTop=(-page.scrollTop)+'px');
  page.className='page sheet-bg seyes';page.innerHTML=sheetHTML(c,i);contacts(page);page.scrollTop=0;
  S.tab=i;markTab();setCrumb(c);setHash();
  await play(leaf,[{transform:'translateZ(10px) rotateY(0deg)'},{transform:'translateZ(10px) rotateY(-180deg)'}],800,'cubic-bezier(.45,.1,.25,1)');
  if(S.leaf)S.leaf.remove();
  S.leaf=leaf;
  if(narrowMQ.matches)leaf.style.visibility='hidden';
  S.busy=false;
}
async function backToSommaire(){
  if(S.busy||!S.open||!S.leaf)return;S.busy=true;
  const c=S.open,leaf=S.leaf;binder.classList.remove('has-leaf');
  leaf.style.visibility='visible';
  const fr=leaf.querySelector('.front');fr.className='face front sheet-bg';fr.innerHTML=sommaireHTML(c);
  await play(leaf,[{transform:'translateZ(10px) rotateY(-180deg)'},{transform:'translateZ(10px) rotateY(0deg)'}],750,'cubic-bezier(.45,.1,.25,1)');
  page.className='page sheet-bg';page.innerHTML=sommaireHTML(c);page.scrollTop=0;
  leaf.remove();S.leaf=null;S.tab=-1;markTab();setCrumb(c);setHash();
  S.busy=false;
}

/* ---------- tailles ---------- */
const shelfEl=$('#shelf');
function shelfFs(){return Math.round(shelfEl.offsetHeight*.066)+'px'}
function sizes(){shelfEl.style.setProperty('--fs',shelfFs());const bw=binder.offsetWidth||1200;binder.style.setProperty('--bw',bw+'px')}
new ResizeObserver(sizes).observe(document.body);sizes();
['blue','yellow','red','ink','paper'].forEach(k=>{const m=IMG(k);[m.dos,m.ferme,m.left].forEach(u=>{const i=new Image();i.src=u.match(/url\('(.*?)'\)/)[1]})});

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act;
  if(a==='open')openBinder(b.dataset.id);
  else if(a==='close')closeBinder();
  else if(a==='tab')turnTo(+b.dataset.i);
  else if(a==='back')backToSommaire();
  else if(a==='anim'){motion=!motion;syncAnimBtn();try{localStorage.setItem('classeurs-anim',motion?'1':'0')}catch(err){}}
});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(S.leaf)backToSommaire();else if(S.open)closeBinder()});

/* adresse directe (liens des autres pages : index.html#metiers, #lycee…) : on ouvre sans animation */
const ALIAS={accueil:null,avenir:'parcours'};
async function fromHash(){
  const [id,sub]=decodeURIComponent(location.hash.slice(1)).split('/');
  const key=id in ALIAS?ALIAS[id]:id, c=CLASSEURS.find(x=>x.id===key);
  if(!c||S.open)return;
  const m=motion;motion=false;
  await openBinder(c.id);
  if(sub){const i=c.tabs.findIndex(t=>t[2]===sub);if(i>=0)await turnTo(i)}
  motion=m;
}
fromHash();
window.addEventListener('hashchange',fromHash);
})();
