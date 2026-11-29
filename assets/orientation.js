/* Page « Après la 3e : les formations du bâtiment en Essonne » (orientation.html), demandée par David le 29/11/2026.
   Trois vues : par métier (les 41 métiers du jeu des Bâtisseurs, par famille), par lycée, et le chemin après la SEGPA.
   Données :
   - métiers (nom, phrase, famille, fiche du site) : activites/jeu-metiers-donnees.js (METIERS, FAMILLES) ;
   - formations et établissements : assets/orientation-donnees.js (window.ORIENT), COPIE d'orientation91.fr,
     regénérée chaque année par ressources/generateur/orientation91_vers_site.py.
   Le lien métier → formations est écrit à la main ci-dessous (MF). Choix de David : les places, pas le taux de pression. */
(function(){
const O=window.ORIENT, E=O.etab, F=O.form;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* identifiants courts des formations d'orientation91 */
const C={macon:'cap-macon',carreleur:'cap-carreleur-mosaiste',charpente:'cap-charpentier-bois',ferron:'cap-ferronnier-d-art',
 froid:'cap-installateur-en-froid-et-conditionnement-d-air',maint:'cap-intervenant-en-maintenance-technique-des-batiments',
 alu:'cap-menuisier-aluminium-verre',menuis:'cap-menuisier-fabricant-de-menuiserie-mobilier-et-agencement',
 sanit:'cap-monteur-en-installations-sanitaires',therm:'cap-monteur-en-installations-thermiques',metal:'cap-metallier',
 peintre:'cap-peintre-applicateur-de-revetements',staff:'cap-staffeur-ornemaniste',elec:'cap-electricien'};
const B={btp:'bac-metiers-de-la-construction-durable-du-batiment-et-des-travaux-publics',etudes:'bac-metiers-des-etudes-et-de-la-modelisation-numerique-du-batiment',
 agenc:'bac-metiers-de-l-agencement-de-la-menuiserie-et-de-l-ameublement',bois:'bac-technicien-de-fabrication-bois-et-materiaux-associes',
 mtne:'bac-metiers-des-transitions-numerique-et-energetique',melec:'bac-metiers-de-l-electricite-et-de-ses-environnements-connectes',
 iccer:'bac-installateur-en-chauffage-climatisation-et-energies-renouvelables',mfer:'bac-metiers-du-froid-et-des-energies-renouvelables',
 mee:'bac-maintenance-et-efficacite-energetique',mmv:'bac-metiers-de-la-maintenance-des-materiels-et-des-vehicules',mat:'bac-maintenance-des-materiels'};

/* Métier → formations en Essonne. nt = phrase quand il n'y a pas de formation directe (sinon on reprend celle du jeu, fx). */
const MF={
 metreur:[B.etudes],etudes:[B.etudes],bim:[B.etudes],environnement:[B.etudes,B.btp],
 demolisseur:[C.macon,B.btp],grutier:[C.macon],macon:[C.macon,B.btp],charpentier:[C.charpente,B.btp],
 charpentemetal:[C.metal,B.btp],monteur:[C.metal,C.macon],tailleur:[B.btp],beton:[C.macon,B.btp],facadier:[C.macon,B.btp],
 engins:[B.mmv,B.mat],couvreur:[B.btp],echafaudeur:[C.macon],cordiste:[],menuisierext:[C.alu,B.btp],storiste:[C.alu,C.elec],etancheur:[],
 plombier:[C.sanit,C.therm,B.mtne,B.iccer],electricien:[C.elec,B.mtne,B.melec],
 metallier:[C.metal,B.btp],plaquiste:[B.btp],peintre:[C.peintre,B.btp],carreleur:[C.carreleur,B.btp],solier:[B.btp],menuisier:[C.menuis,B.agenc,B.bois],
 chefequipe:[C.macon,B.btp],chefchantier:[B.btp],conducteur:[B.btp,B.etudes],affaires:[B.etudes],patron:[C.macon,B.btp],
 macpat:[B.btp,C.macon],staffeur:[C.staff],ferronnier:[C.ferron,C.metal],verrier:[],marbrier:[],doreur:[],restaurateur:[],sculpteur:[B.btp],
 /* deux métiers absents du jeu, ajoutés parce que leur CAP est prioritaire SEGPA en Essonne */
 maintenance:[C.maint],frigoriste:[C.froid,B.mtne,B.mfer]
};
const NT={
 couvreur:"Pas de CAP couvreur en Essonne : il faut aller dans un autre département, souvent en apprentissage. Le bac pro du bâtiment peut mener à la couverture (spécialité patrimoine bâti) : demande aux portes ouvertes.",
 ferronnier:"Le CAP ferronnier d'art se prépare au BTP CFA de Brétigny, en apprentissage. On peut aussi commencer par un CAP métallier.",
 plaquiste:"Pas de CAP plâtrier-plaquiste en Essonne. Le bac pro du bâtiment mène à ce métier (spécialité aménagement et finition).",
 tailleur:"Pas de CAP tailleur de pierre en Essonne. Le bac pro du bâtiment a une spécialité patrimoine bâti : demande aux portes ouvertes.",
 sculpteur:"Pas de CAP tailleur de pierre ou de sculpteur en Essonne. Le bac pro du bâtiment a une spécialité patrimoine bâti.",
 solier:"Pas de CAP solier en Essonne. Le bac pro du bâtiment (spécialité aménagement et finition) touche à ce métier.",
 engins:"Pas de CAP conducteur d'engins en Essonne. Le lycée de Dourdan forme à réparer ces engins (maintenance des matériels)."
};
const EXTRA={
 maintenance:{n:"Agent de maintenance des bâtiments",f:"equip",d:"Je répare un peu de tout dans les bâtiments : plomberie, électricité, peinture, serrures."},
 frigoriste:{n:"Frigoriste",f:"equip",d:"J'installe et je répare les frigos, les chambres froides et la climatisation."}
};
const MET=Object.assign({},typeof METIERS!=='undefined'?METIERS:{},EXTRA);

/* ---------- petits morceaux ---------- */
const NIV=f=>f.niveau==='CAP'?'CAP':'Bac pro';
const isCap=id=>F[id]&&F[id].niveau==='CAP';
const segpa=id=>F[id]&&F[id].offres.some(o=>o.acces==='segpa');
const TYPE={LP:'Lycée pro',CFA:'CFA (apprentissage)',EREA:'EREA'};
const ext=(h,t)=>`<a class="o-btn" href="${esc(h)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`;
const portrait=k=>EXTRA[k]?`<span class="o-ph o-ph-x" aria-hidden="true">${esc(MET[k].n[0])}</span>`:`<img class="o-ph" src="img/jeu-metiers/${k}.jpg" alt="" loading="lazy">`;
function tagsOffre(o){
  return [o.voie==='apprentissage'?'<span class="o-tag appr">Apprentissage</span>':'<span class="o-tag">Au lycée</span>',
    o.acces==='segpa'?'<span class="o-tag segpa">✔ Prioritaire SEGPA</span>':'',
    o.acces==='profil2de'?'<span class="o-tag profil">Commission SEGPA</span>':'',
    o.acces==='erea'?'<span class="o-tag erea">EREA</span>':'',
    o.places?`<span class="o-tag pl">${o.places} places</span>`:''].join('');
}
function compte(k){
  const L=MF[k]||[], c=L.filter(isCap).length, b=L.length-c;
  if(!L.length) return 'Pas de formation en Essonne';
  return [c?`${c} CAP`:'',b?`${b} bac pro`:''].filter(Boolean).join(' · ');
}

/* ---------- fiche d'une formation ---------- */
function formHTML(id,court){
  const f=F[id]; if(!f) return '';
  const lyc=x=>`<button class="o-lien" data-e="${x}">${esc(E[x].nom)}</button> <small>${esc(E[x].ville)}</small>`;
  let h=`<article class="o-form ${f.niveau==='CAP'?'cap':'bac'}"><div class="o-fh"><span class="o-niv">${NIV(f)}</span><h3>${esc(f.nom)}</h3></div>`;
  if(f.description) h+=`<p>${esc(f.description)}</p>`;
  if(f.famille&&f.specialites) h+=`<p class="o-fam"><b>Bac pro en 3 ans :</b> une 2de commune, puis tu choisis ta spécialité en 1re.</p><ul class="o-spe">${f.specialites.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`;
  if(f.temps_plein){const fam=F[f.temps_plein.famille];
    h+=`<p class="o-fam"><b>Au lycée :</b> 2de ${fam?`« <button class="o-lien" data-f="${fam.id}">${esc(fam.nom)}</button> »`:'commune'}, puis cette spécialité en 1re, dans ${f.temps_plein.lycees.length} lycée${f.temps_plein.lycees.length>1?'s':''} :</p><ul class="o-off">${f.temps_plein.lycees.filter(x=>E[x]).map(x=>`<li><div>${lyc(x)}</div><div class="o-tags"><span class="o-tag">Au lycée</span></div></li>`).join('')}</ul>`;
    if(f.offres.length) h+=`<p class="o-fam"><b>En apprentissage</b>, on prépare directement la spécialité :</p>`;}
  if(f.offres.length) h+=`<ul class="o-off">${f.offres.filter(o=>E[o.etab]).map(o=>`<li><div>${lyc(o.etab)}</div><div class="o-tags">${tagsOffre(o)}</div></li>`).join('')}</ul>`;
  if(!court){
    if(f.quotidien) h+=`<details><summary>Ce que tu y fais</summary><ul>${f.quotidien.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>${f.lieux?`<p><b>Où tu travailles :</b> ${esc(f.lieux)}</p>`:''}</details>`;
    if(f.apres) h+=`<details><summary>Et après ?</summary><p>${esc(f.apres)}</p></details>`;
    if(f.onisep) h+=`<div class="o-acts">${ext(f.onisep,'Fiche ONISEP')}</div>`;
  }
  return h+'</article>';
}

/* ---------- fenêtre de détail (métier, lycée, formation), avec retour ---------- */
const dlg=$('#o-dlg'), body=$('#o-dlg-body'), back=$('#o-back');
let pile=[];
function vue(v){
  const [t,id]=v;
  if(t==='m'){const m=MET[id], L=MF[id]||[], note=NT[id]||(L.length?'':m.fx||'');
    return `<div class="o-head">${portrait(id)}<div><div class="o-kick">Métier</div><h2 id="o-dlg-t">${esc(m.n)}</h2><p>${esc(m.d)}</p></div></div>
      <div class="o-acts">${m.s?`<a class="o-btn blue" href="metier.html?m=${m.s}">La fiche métier du site</a>`:''}${EXTRA[id]?'':`<a class="o-btn" href="activites/jeu-metiers.html">Sa planche dans le jeu des métiers</a>`}</div>
      ${note?`<p class="o-note">${esc(note)}</p>`:''}
      ${L.length?`<h3 class="o-sub">Où se former en Essonne ?</h3>${L.map(x=>formHTML(x)).join('')}`:''}`;}
  if(t==='e'){const e=E[id];
    const L=Object.values(F).filter(f=>f.offres.some(o=>o.etab===id)||(f.temps_plein&&f.temps_plein.lycees.includes(id))).sort((a,b)=>(a.niveau==='CAP'?0:1)-(b.niveau==='CAP'?0:1));
    const jpo=e.jpo_texte||(e.jpo_precedente?`Portes ouvertes l'an dernier : ${e.jpo_precedente}. Vérifie la date de cette année sur le site.`:'');
    return `<div class="o-head"><span class="o-ph o-ph-x o-ph-e" aria-hidden="true">${e.type==='CFA'?'CFA':e.type==='EREA'?'EREA':'LP'}</span><div><div class="o-kick">${esc(TYPE[e.type]||e.type)}</div><h2 id="o-dlg-t">${esc(e.nom)}</h2><p>📍 ${esc(e.adresse||e.ville)}</p></div></div>
      <div class="o-acts">${e.site?ext(e.site,'Site de l’établissement'):''}${e.onisep?ext(e.onisep,'Fiche ONISEP'):''}</div>
      ${jpo?`<p class="o-note">📅 ${esc(jpo)}</p>`:''}
      ${e.type==='EREA'?'<p class="o-note">EREA : l’entrée passe par une commission spéciale. Parles-en à ton professeur principal.</p>':''}
      <h3 class="o-sub">Les formations du bâtiment ici</h3>
      <ul class="o-list">${L.map(f=>{const o=f.offres.find(o=>o.etab===id)||{voie:'scolaire'};
        return `<li><button class="o-row" data-f="${f.id}"><span class="o-niv sm ${f.niveau==='CAP'?'cap':'bac'}">${NIV(f)}</span><b>${esc(f.nom)}</b><span class="o-tags">${tagsOffre(o)}</span></button></li>`}).join('')}</ul>`;}
  if(t==='f') return `<div class="o-kick">Formation</div><h2 id="o-dlg-t" class="o-vh">${esc(F[id].nom)}</h2>${formHTML(id)}`;
}
function montre(v,neuf){
  if(neuf) pile=[]; pile.push(v);
  body.innerHTML=vue(v); back.hidden=pile.length<2; body.scrollTop=0; dlg.scrollTop=0;
  if(!dlg.open) dlg.showModal();
}
back.onclick=()=>{pile.pop(); const v=pile.pop(); montre(v)};
$('#o-close').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg) dlg.close()});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-e],[data-f],[data-m]'); if(!b) return;
  if(b.dataset.m) montre(['m',b.dataset.m],true);
  else if(b.dataset.e) montre(['e',b.dataset.e],!dlg.open);
  else if(b.dataset.f) montre(['f',b.dataset.f],!dlg.open);
});

/* ---------- vue « Par métier » ---------- */
let seulSegpa=false;
function rendMetiers(){
  const fams=typeof FAMILLES!=='undefined'?FAMILLES:[];
  $('#o-familles').innerHTML=fams.map(fa=>{
    const ks=Object.keys(MET).filter(k=>MET[k].f===fa.k&&(!seulSegpa||(MF[k]||[]).some(segpa)));
    if(!ks.length) return '';
    return `<section class="o-famille"><h2><span class="o-sw" style="background:${fa.c}"></span>${esc(fa.n)}</h2><p class="o-acc">${esc(fa.acc)}</p>
      <div class="o-grid">${ks.map(k=>`<button class="o-met${(MF[k]||[]).length?'':' vide'}" data-m="${k}">${portrait(k)}<span><b>${esc(MET[k].n)}</b><small>${compte(k)}</small>${(MF[k]||[]).some(segpa)?'<i class="o-tag segpa">✔ CAP prioritaire SEGPA</i>':''}</span></button>`).join('')}</div></section>`;
  }).join('');
}
$('#o-segpa').onclick=e=>{seulSegpa=!seulSegpa; e.currentTarget.setAttribute('aria-pressed',String(seulSegpa)); rendMetiers()};

/* ---------- vue « Par lycée » ---------- */
let filtreE='tout';
function rendLycees(){
  const forms=id=>Object.values(F).filter(f=>f.offres.some(o=>o.etab===id)||(f.temps_plein&&f.temps_plein.lycees.includes(id)));
  const L=Object.values(E).filter(e=>filtreE==='tout'||(filtreE==='segpa'?forms(e.id).some(f=>f.offres.some(o=>o.etab===e.id&&o.acces==='segpa')):e.type===filtreE))
    .sort((a,b)=>a.ville.localeCompare(b.ville,'fr'));
  $('#o-lycees').innerHTML=L.map(e=>{const fs=forms(e.id), caps=fs.filter(f=>f.niveau==='CAP'), bacs=fs.length-caps.length;
    return `<button class="o-lyc" data-e="${e.id}"><span class="o-kick">${esc(TYPE[e.type]||e.type)} · ${esc(e.ville)}</span><b>${esc(e.nom)}</b>
      <span class="o-chips">${caps.map(f=>`<i class="${f.offres.some(o=>o.etab===e.id&&o.acces==='segpa')?'s':''}">CAP ${esc(f.nom.toLowerCase())}</i>`).join('')}${bacs?`<i class="b">${bacs} bac pro</i>`:''}</span></button>`}).join('')
    ||'<p class="o-note">Aucun établissement pour ce choix.</p>';
}
document.querySelectorAll('[data-fe]').forEach(b=>b.onclick=()=>{filtreE=b.dataset.fe;
  document.querySelectorAll('[data-fe]').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); rendLycees()});

/* ---------- onglets (adresse : orientation.html#metiers, #lycees, #chemin) ---------- */
const VUES=['metiers','lycees','chemin'];
function onglet(v){
  if(!VUES.includes(v)) v='metiers';
  VUES.forEach(x=>{$('#v-'+x).hidden=x!==v; $(`[data-v="${x}"]`).setAttribute('aria-selected',String(x===v))});
}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{history.replaceState(null,'','#'+b.dataset.v); onglet(b.dataset.v)});
addEventListener('hashchange',()=>onglet(location.hash.slice(1)));

$('#o-maj').textContent=`${O.maj}, recopiées depuis ${O.source}.`;
$('#o-nb').textContent=`${Object.values(F).filter(f=>f.niveau==='CAP').length} CAP et ${Object.values(F).filter(f=>f.niveau!=='CAP').length} bacs pro dans ${Object.keys(E).length} lycées et CFA`;
rendMetiers(); rendLycees(); onglet(location.hash.slice(1));
})();
