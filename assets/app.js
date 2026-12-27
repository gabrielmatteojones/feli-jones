(async function(){
var base=document.body.dataset.base,main=document.getElementById("main"),sch=document.getElementById("scheda"),q=document.getElementById("q");
function leggi(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function scrivi(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esci(){try{localStorage.removeItem("fj-chiave");localStorage.removeItem("fj-nome")}catch(e){}location.replace(base)}
var D,raw;try{raw=localStorage.getItem("fj-chiave")}catch(e){}
if(!raw){location.replace(base);return}
main.innerHTML='<p class="attesa">Apro…</p>';
try{var box=await FJ.scarica(base+"assets/contenuti.enc.json")}catch(e){main.innerHTML='<p class="attesa">Non riesco a caricare. <button class="b" onclick="location.reload()">Riprova</button></p>';return}
try{D=await FJ.apri(raw,box)}catch(e){esci();return}

function ic(n,c){return '<svg class="ic '+(c||"")+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>'}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var SEGNI={rompi:"chat",fuori:"run",dentro:"rain",lab:"scissors",grandi:"trophy",feste:"gift"},LUOGO={d:"Al chiuso",f:"All'aperto",o:"Ovunque"};
var A={},S={};D.attivita.forEach(function(a){A[a.id]=a});D.schede.forEach(function(s){S[s.id]=s});
var eta=0,genere="",ultimo=null;
var ETA=[[0,"Tutte le età"],[4,"3–5"],[8,"6–10"],[12,"11–14"]];
function adatta(x){return !eta||(x.eta_min<=eta+1&&x.eta_max>=eta-1)}
function tipo(t){return D.attivita.filter(function(a){return a.tipo===t&&adatta(a)})}

// Locandina: la foto se c'è, altrimenti il riquadro che dice quale file manca.
function foto(cartella,id){var n="/assets/img/"+cartella+"/"+id+".";return (window.FOTO||[]).find(function(f){return f.indexOf(n)>-1})}
function figura(x,cartella){var f=foto(cartella,x.id);return '<span class="figura">'+(f?'<img src="'+esc(f)+'" alt="" loading="lazy">':'<span class="manca">'+ic("camera","xl")+'Immagine mancante<i>'+x.id+'.jpg</i></span>')+'</span>'}
function locandina(x,scheda){return '<span class="loc '+(scheda?"foglio":"c-"+x.categoria)+'">'+figura(x,scheda?"schede":"attivita")+'<strong>'+esc(x.title)+'</strong></span>'}
function carta(x){var s=!!S[x.id];
  return '<article class="carta"><a href="#/'+(s?"s":"g")+'/'+x.id+'" aria-label="'+esc(x.title)+'">'+locandina(x,s)+'</a><div class="sotto">'+
   (s?'<button class="tondo pieno" data-pdf="'+x.id+'" aria-label="Scarica PDF">'+ic("download")+'</button>':'')+
   '<small>'+x.eta_min+'–'+x.eta_max+' anni'+(s?"":" · "+x.durata+"′")+'</small></div></article>'}
function chips(){return '<div class="chips" role="group" aria-label="Età">'+ETA.map(function(e){return '<button data-eta="'+e[0]+'" aria-pressed="'+(eta===e[0])+'">'+e[1]+'</button>'}).join("")+'</div>'}
function dati(a){return '<span>'+ic("smile")+a.eta_min+'–'+a.eta_max+' anni</span><span>'+ic("timer")+a.durata+' min</span><span>'+ic("users")+esc(a.gruppo)+'</span><span>'+ic("pin")+LUOGO[a.luogo]+'</span>'}
function griglia(titolo,v){return '<div class="testata"><h1>'+titolo+'</h1>'+chips()+'</div>'+(v.length?'<div class="griglia">'+v.map(carta).join("")+'</div>':'<p class="attesa">Niente qui, per ora.</p>')}
function casa(){var giorno=Math.floor(Date.now()/864e5),n=D.attivita.length,prove=[0,1,2,3].map(function(i){return D.attivita[(giorno+i*13)%n]});
  return '<div class="blocchi">'+[["giochi","Giochi",tipo("gioco").length+" pronti","rosso"],["attivita","Attività",tipo("attivita").length+" pronte","verde"],["schede","Schede",D.schede.length+" da stampare","giallino"]].map(function(b){return '<a class="blocco '+b[3]+'" href="#/'+b[0]+'"><b>'+b[1]+'</b><span>'+b[2]+'</span></a>'}).join("")+'</div><section class="sezione"><h2>Da provare oggi</h2></section><div class="griglia">'+prove.map(carta).join("")+'</div>'}
function generi(t){var v=tipo(t),g=Object.keys(D.categorie).filter(function(k){return v.some(function(a){return a.categoria===k})});
  if(g.indexOf(genere)<0)genere="";
  return griglia(t==="gioco"?"Giochi":"Attività",v.filter(function(a){return !genere||a.categoria===genere})).replace('<div class="griglia','<div class="chips generi"><button data-genere="" aria-pressed="'+!genere+'">Tutto</button>'+g.map(function(k){return '<button class="c-'+k+'" data-genere="'+k+'" aria-pressed="'+(genere===k)+'">'+ic(SEGNI[k])+esc(D.categorie[k][0])+'</button>'}).join("")+'</div><div class="griglia')}

var viste={
 "":function(){eta=0;return casa()},
 giochi:function(){return generi("gioco")},
 attivita:function(){return generi("attivita")},
 schede:function(){return griglia("Schede",D.schede.filter(adatta))}
};
function disegna(vista){if(!viste[vista])vista="";document.body.classList.toggle("casa",!vista);ultimo=[vista];main.innerHTML=viste[vista]();
  document.querySelectorAll("#nav a").forEach(function(a){a.toggleAttribute("aria-current",a.dataset.v===vista)})}
function cercaTesto(){var t=q.value.trim().toLowerCase();if(!t){disegna(ultimo[0]);return}
  var v=D.attivita.concat(D.schede).filter(function(x){return (x.title+" "+x.sommario+" "+(x.materiali||"")+" "+(x.categoria?D.categorie[x.categoria][0]:"scheda")).toLowerCase().indexOf(t)>-1&&adatta(x)});
  main.innerHTML=griglia("“"+esc(q.value.trim())+"”",v)}

// Scheda di dettaglio
var pagine=[],aperta=null,ritorno=null;
function canvasScheda(s){return FJPDF.pagine({titolo:s.title,testo:s.testo.replace(/^ +/gm,function(m){return "\u00a0".repeat(m.length)}),tema:["festa","natura","mare","spazio","pirati"][D.schede.indexOf(s)%5],illustrazione:false,mono:/   /.test(s.testo)})}
function canvasGioco(a){return FJPDF.pagine({titolo:a.title,tema:{rompi:"festa",fuori:"natura",dentro:"mare",lab:"festa",grandi:"pirati",feste:"spazio"}[a.categoria],illustrazione:false,
  testo:"IN BREVE\n"+a.eta_min+"–"+a.eta_max+" anni · "+a.durata+" minuti · "+a.gruppo+"\n\nMATERIALI\n"+a.materiali+"\n\nCOME SI FA\n"+a.passi.map(function(p,i){return (i+1)+". "+p}).join("\n")+"\n\nVARIANTE\n"+a.variante})}
async function scarica(id){try{await document.fonts.load("800 72px \"Bricolage Grotesque\"");await document.fonts.load("400 31px Inter")}catch(e){}
  var x=S[id]||A[id],blob=FJPDF.pdf(S[id]?canvasScheda(x):canvasGioco(x)),l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download=x.title.replace(/[\\/:*?"<>|]/g," ")+".pdf";document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(l.href)},4000)}
function dettaglio(id){var s=S[id],x=s||A[id];if(!x){location.hash="#/";return}
  var simili=(s?D.schede:D.attivita).filter(function(y){return y.id!==id&&(s||y.categoria===x.categoria)}).slice(0,4);
  sch.innerHTML='<div class="finestra"><button class="tondo chiudi" data-chiudi aria-label="Chiudi">'+ic("close")+'</button><div class="copertina '+(s?"foglio":"c-"+x.categoria)+'">'+figura(x,s?"schede":"attivita")+'<h2>'+esc(x.title)+'</h2></div><div class="dentro"><div class="azioni">'+
    '<button class="b giallo" data-pdf="'+id+'">'+ic("download")+'Scarica PDF</button></div>'+
    '<p class="sommario">'+esc(x.sommario)+'</p>'+(s?'<div id="pagine"></div>':'<p class="dati">'+dati(x)+'</p><h3>'+ic("bulb")+'Serve</h3><p>'+esc(x.materiali)+'</p><h3>'+ic("list")+'Come si fa</h3><ol>'+x.passi.map(function(p){return '<li>'+esc(p)+'</li>'}).join("")+'</ol><h3>'+ic("star")+'Variante</h3><p>'+esc(x.variante)+'</p>')+
    '<h3>Simili</h3><div class="griglia simili">'+simili.map(carta).join("")+'</div></div></div>';
  if(s){var mostra=function(){var v=document.getElementById("pagine");if(v&&aperta===id)v.replaceChildren.apply(v,canvasScheda(s))};mostra();if(document.fonts)document.fonts.load("800 72px \"Bricolage Grotesque\"").then(mostra,function(){})}
  sch.hidden=false;sch.scrollTop=0;sch.querySelector("[data-chiudi]").focus()}

function rotta(){var p=location.hash.replace(/^#\/?/,"").split("/");
  if(p[0]==="g"||p[0]==="s"){if(!ultimo)disegna(p[0]==="s"?"schede":"giochi");aperta=p[1];document.body.classList.add("fermo");dettaglio(p[1]);return}
  var era=aperta,v=viste[p[0]]?p[0]:"";aperta=null;sch.hidden=true;sch.innerHTML="";document.body.classList.remove("fermo");
  if(era&&ultimo&&ultimo[0]===v)return;
  q.value="";genere="";disegna(v);window.scrollTo(0,0)}
function aggiorna(){var y=window.scrollY;if(q.value.trim())cercaTesto();else disegna(ultimo[0]);window.scrollTo(0,y)}
function chiudi(){location.hash="#/"+(ultimo?ultimo[0]:"")}

document.addEventListener("click",function(e){var t=e.target.closest("button");if(e.target===sch){chiudi();return}if(!t)return;var d=t.dataset;
  if("eta" in d){eta=+d.eta;aggiorna()}
  if("genere" in d){genere=d.genere;aggiorna()}
  if(d.pdf)scarica(d.pdf);
  if("chiudi" in d)chiudi();
  if(t.id==="esci")esci()});
document.addEventListener("keydown",function(e){if(!sch.hidden&&e.key==="Escape")chiudi()});
q.addEventListener("input",function(){if(aperta)chiudi();cercaTesto()});
window.addEventListener("hashchange",rotta);
window.addEventListener("scroll",function(){document.getElementById("barra").classList.toggle("giu",window.scrollY>10)},{passive:true});
rotta();
})();
