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
var A={},S={},V={};(D.verifiche||[]).forEach(function(v){V[v.id]=v});var nb=leggi("fj-notebook",[]),classe="",conSol=true;D.attivita.forEach(function(a){A[a.id]=a});D.schede.forEach(function(s){S[s.id]=s});
var eta=0,genere="",ultimo=null;nb=nb.filter(function(i){return V[i]||S[i]||A[i]});
var ETA=[[0,"Tutte le età"],[4,"3–5"],[8,"6–10"],[12,"11–14"]];
function adatta(x){return !eta||(x.eta_min<=eta+1&&x.eta_max>=eta-1)}
function tipo(t){return D.attivita.filter(function(a){return a.tipo===t&&adatta(a)})}

// Riquadro a colore pieno con l'icona: niente foto.
var MATERIE={"Italiano":["#d93a26","book"],"Matematica":["#2457a6","grid"],"Storia":["#5b3a8e","flag"],"Geografia":["#1f5c43","globe"],"Scienze":["#0f6e73","bulb"],"Inglese":["#a5213c","chat"],"Educazione civica":["#33415c","users"]},CLASSI=["3ª primaria","5ª primaria","1ª media","3ª media"];
function cosa(id){return V[id]?"v":S[id]?"s":"g"}
function tutto(id){return V[id]||S[id]||A[id]}
function stile(x){var k=cosa(x.id);return k==="v"?' style="--c:'+MATERIE[x.materia][0]+'"':""}
function classi(x){var k=cosa(x.id);return k==="v"?"verif":k==="s"?"foglio":"c-"+x.categoria}
function segno(x){var k=cosa(x.id);return k==="v"?MATERIE[x.materia][1]:k==="s"?"file":SEGNI[x.categoria]}
function locandina(x){return '<span class="loc '+classi(x)+'"'+stile(x)+'>'+ic(segno(x),"segno")+'<strong>'+esc(x.title)+'</strong></span>'}
function piu(id){var si=nb.indexOf(id)>-1;return '<button class="tondo'+(si?" pieno":"")+'" data-nb="'+id+'" aria-pressed="'+si+'" aria-label="'+(si?"Togli dal Notebook":"Aggiungi al Notebook")+'">'+ic(si?"check":"plus")+'</button>'}
function carta(x){var k=cosa(x.id);
  return '<article class="carta"><a href="#/'+k+'/'+x.id+'" aria-label="'+esc(x.title)+'">'+locandina(x)+'</a><div class="sotto">'+
   '<small>'+(k==="v"?x.classe:x.eta_min+'–'+x.eta_max+' anni'+(k==="g"?" · "+x.durata+"′":""))+'</small>'+piu(x.id)+'</div></article>'}
function chips(){return '<div class="chips" role="group" aria-label="Età">'+ETA.map(function(e){return '<button data-eta="'+e[0]+'" aria-pressed="'+(eta===e[0])+'">'+e[1]+'</button>'}).join("")+'</div>'}
function dati(a){return '<span>'+ic("smile")+a.eta_min+'–'+a.eta_max+' anni</span><span>'+ic("timer")+a.durata+' min</span><span>'+ic("users")+esc(a.gruppo)+'</span><span>'+ic("pin")+LUOGO[a.luogo]+'</span>'}
function griglia(titolo,v){return '<div class="testata"><h1>'+titolo+'</h1>'+chips()+'</div>'+(v.length?'<div class="griglia">'+v.map(carta).join("")+'</div>':'<p class="attesa">Niente qui, per ora.</p>')}
function verifiche(){var v=D.verifiche.filter(function(x){return !classe||x.classe===classe});
  return '<div class="testata"><h1>Verifiche</h1><div class="chips" role="group" aria-label="Classe">'+[""].concat(CLASSI).map(function(c){return '<button data-classe="'+c+'" aria-pressed="'+(classe===c)+'">'+(c||"Tutte le classi")+'</button>'}).join("")+'</div></div>'+
   (classe?'<p class="tutte"><button class="b giallo" data-tutte="'+classe+'">'+ic("plus")+'Metti tutte nel Notebook</button></p>':'')+'<div class="griglia">'+v.map(carta).join("")+'</div>'}
function notebook(){var v=nb.map(tutto),n=v.filter(function(x){return V[x.id]}).length;
  return '<div class="testata"><h1>Notebook</h1></div>'+
   '<div class="pronti"><h2>Pronti in un clic</h2><div class="chips">'+CLASSI.map(function(c){return '<button data-tutte="'+c+'">'+ic("book")+'Verifiche '+c+'</button>'}).join("")+'<button data-mix>'+ic("dice")+'6 giochi a caso</button></div></div>'+
   (v.length?'<ol class="indice">'+v.map(function(x,i){return '<li class="'+classi(x)+'"'+stile(x)+'><b>'+(i+1)+'</b><a href="#/'+cosa(x.id)+'/'+x.id+'">'+esc(x.title)+'<small>'+(V[x.id]?x.classe:S[x.id]?"Scheda":D.categorie[x.categoria][0])+'</small></a><button class="tondo" data-su="'+i+'" aria-label="Sposta su"'+(i?"":" disabled")+'>'+ic("up")+'</button><button class="tondo" data-nb="'+x.id+'" aria-label="Togli">'+ic("trash")+'</button></li>'}).join("")+'</ol>'+
   '<div class="azioni scaricanb">'+(n?'<label><input type="checkbox" id="consol"'+(conSol?" checked":"")+'> Soluzioni in fondo</label>':'')+'<button class="b giallo enorme" data-notebook>'+ic("download")+'Scarica PDF · '+v.length+'</button><button class="b" data-svuota>Svuota</button></div>'
   :'<p class="attesa">Il Notebook è vuoto. Aggiungi con il + oppure scegli qui sopra.</p>')}
function casa(){var giorno=Math.floor(Date.now()/864e5),n=D.attivita.length,prove=[0,1,2,3].map(function(i){return D.attivita[(giorno+i*13)%n]});
  return '<div class="blocchi">'+[["giochi","Giochi",tipo("gioco").length+" pronti","rosso"],["attivita","Attività",tipo("attivita").length+" pronte","verde"],["schede","Schede",D.schede.length+" da stampare","giallino"],["verifiche","Verifiche",D.verifiche.length+" con soluzioni","blu"]].map(function(b){return '<a class="blocco '+b[3]+'" href="#/'+b[0]+'"><b>'+b[1]+'</b><span>'+b[2]+'</span></a>'}).join("")+'</div><section class="sezione"><h2>Da provare oggi</h2></section><div class="griglia">'+prove.map(carta).join("")+'</div>'}
function generi(t){var v=tipo(t),g=Object.keys(D.categorie).filter(function(k){return v.some(function(a){return a.categoria===k})});
  if(g.indexOf(genere)<0)genere="";
  return griglia(t==="gioco"?"Giochi":"Attività",v.filter(function(a){return !genere||a.categoria===genere})).replace('<div class="griglia','<div class="chips generi"><button data-genere="" aria-pressed="'+!genere+'">Tutto</button>'+g.map(function(k){return '<button class="c-'+k+'" data-genere="'+k+'" aria-pressed="'+(genere===k)+'">'+ic(SEGNI[k])+esc(D.categorie[k][0])+'</button>'}).join("")+'</div><div class="griglia')}

var viste={
 verifiche:function(){return verifiche()},
 notebook:function(){return notebook()},
 "":function(){eta=0;return casa()},
 giochi:function(){return generi("gioco")},
 attivita:function(){return generi("attivita")},
 schede:function(){return griglia("Schede",D.schede.filter(adatta))}
};
function disegna(vista){if(!viste[vista])vista="";document.body.classList.toggle("casa",!vista);ultimo=[vista];main.innerHTML=viste[vista]();
  document.querySelectorAll("#nav a").forEach(function(a){a.toggleAttribute("aria-current",a.dataset.v===vista)});conta()}
function conta(){var c=document.getElementById("conta");c.textContent=nb.length;c.hidden=!nb.length}
function salvaNb(){scrivi("fj-notebook",nb);conta()}
function aggiungi(ids){ids.forEach(function(i){if(nb.indexOf(i)<0)nb.push(i)});salvaNb()}
function cercaTesto(){var t=q.value.trim().toLowerCase();if(!t){disegna(ultimo[0]);return}
  var v=D.attivita.concat(D.schede,D.verifiche).filter(function(x){return (x.title+" "+x.sommario+" "+(x.materiali||"")+" "+(x.categoria?D.categorie[x.categoria][0]:x.materia?"verifica "+x.materia+" "+x.classe:"scheda")).toLowerCase().indexOf(t)>-1&&(x.materia||adatta(x))});
  main.innerHTML=griglia("“"+esc(q.value.trim())+"”",v)}

// Scheda di dettaglio
var pagine=[],aperta=null,ritorno=null;
function canvasScheda(s){return FJPDF.pagine({titolo:s.title,sezione:"Scheda",colore:"#f2c230",chiaro:true,testo:s.testo.replace(/^ +/gm,function(m){return "\u00a0".repeat(m.length)}),mono:/   /.test(s.testo)})}
var COLORI={rompi:"#d93a26",fuori:"#1f5c43",dentro:"#2457a6",lab:"#e8782a",grandi:"#5b3a8e",feste:"#a5213c"};
function canvasGioco(a){return FJPDF.pagine({titolo:a.title,sezione:D.categorie[a.categoria][0],colore:COLORI[a.categoria],chiaro:a.categoria==="lab",
  dati:[["Età",a.eta_min+"–"+a.eta_max+" anni"],["Durata",a.durata+" minuti"],["Gruppo",a.gruppo],["Dove",LUOGO[a.luogo]]],
  testo:"MATERIALI\n"+a.materiali+"\n\nCOME SI FA\n"+a.passi.map(function(p,i){return (i+1)+". "+p}).join("\n")+"\n\nVARIANTE\n"+a.variante})}
function canvasVerifica(v,sol){return FJPDF.pagine({titolo:sol?"Soluzioni · "+v.title:v.title,sezione:v.materia+" · "+v.classe,colore:MATERIE[v.materia][0],testo:sol?v.soluzioni:v.testo})}
function canvasDi(id){return V[id]?canvasVerifica(V[id]):S[id]?canvasScheda(S[id]):canvasGioco(A[id])}
async function caratteri(){try{await Promise.all(['800 62px "Bricolage Grotesque"',"400 30px Inter","600 30px Inter","700 22px Inter"].map(function(f){return document.fonts.load(f)}))}catch(e){}}
function salvaPdf(pagine,nome){var l=document.createElement("a");l.href=URL.createObjectURL(FJPDF.pdf(pagine));l.download=nome.replace(/[\\/:*?"<>|]/g," ")+".pdf";document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(l.href)},4000)}
async function soluzioni(id){await caratteri();salvaPdf(canvasVerifica(V[id],true),"Soluzioni "+V[id].title)}
async function scaricaNotebook(){await caratteri();var p=[],s=[];nb.forEach(function(id){p=p.concat(canvasDi(id));if(conSol&&V[id])s=s.concat(canvasVerifica(V[id],true))});salvaPdf(p.concat(s),"Notebook")}
async function scarica(id){await caratteri();salvaPdf(canvasDi(id),tutto(id).title)}
function dettaglio(id){var x=tutto(id);if(!x){location.hash="#/";return}
  var k=cosa(id),simili=(k==="v"?D.verifiche.filter(function(y){return y.classe===x.classe}):k==="s"?D.schede:D.attivita.filter(function(y){return y.categoria===x.categoria})).filter(function(y){return y.id!==id}).slice(0,4);
  sch.innerHTML='<div class="finestra"><button class="tondo chiudi" data-chiudi aria-label="Chiudi">'+ic("close")+'</button><div class="copertina '+classi(x)+'"'+stile(x)+'>'+ic(segno(x),"xl")+'<h2>'+esc(x.title)+'</h2></div><div class="dentro"><div class="azioni">'+
    '<button class="b giallo" data-pdf="'+id+'">'+ic("download")+'Scarica PDF</button>'+(k==="v"?'<button class="b" data-sol="'+id+'">'+ic("key")+'Soluzioni</button>':'')+'<button class="b" data-nb="'+id+'">'+ic(nb.indexOf(id)>-1?"check":"plus")+(nb.indexOf(id)>-1?"Nel Notebook":"Notebook")+'</button></div>'+
    '<p class="sommario">'+esc(x.sommario)+'</p>'+(k!=="g"?'<div id="pagine"></div>':'<p class="dati">'+dati(x)+'</p><h3>'+ic("bulb")+'Serve</h3><p>'+esc(x.materiali)+'</p><h3>'+ic("list")+'Come si fa</h3><ol>'+x.passi.map(function(p){return '<li>'+esc(p)+'</li>'}).join("")+'</ol><h3>'+ic("star")+'Variante</h3><p>'+esc(x.variante)+'</p>')+
    '<h3>Simili</h3><div class="griglia simili">'+simili.map(carta).join("")+'</div></div></div>';
  if(k!=="g"){var mostra=function(){var v=document.getElementById("pagine");if(v&&aperta===id)v.replaceChildren.apply(v,canvasDi(id))};mostra();caratteri().then(mostra)}
  sch.hidden=false;sch.scrollTop=0;sch.querySelector("[data-chiudi]").focus()}

function rotta(){var p=location.hash.replace(/^#\/?/,"").split("/");
  if(p[0]==="g"||p[0]==="s"||p[0]==="v"){if(!ultimo)disegna({g:"giochi",s:"schede",v:"verifiche"}[p[0]]);aperta=p[1];document.body.classList.add("fermo");dettaglio(p[1]);return}
  var era=aperta,v=viste[p[0]]?p[0]:"";aperta=null;sch.hidden=true;sch.innerHTML="";document.body.classList.remove("fermo");
  if(era&&ultimo&&ultimo[0]===v){aggiorna();return}
  q.value="";genere="";disegna(v);window.scrollTo(0,0)}
function aggiorna(){var y=window.scrollY;if(q.value.trim())cercaTesto();else disegna(ultimo[0]);window.scrollTo(0,y)}
function ridisegna(){var y=sch.scrollTop;aggiorna();if(aperta){dettaglio(aperta);sch.scrollTop=y}}
function chiudi(){location.hash="#/"+(ultimo?ultimo[0]:"")}

document.addEventListener("click",function(e){var t=e.target.closest("button");if(e.target===sch){chiudi();return}if(!t)return;var d=t.dataset;
  if(d.nb){var i=nb.indexOf(d.nb);if(i<0)nb.push(d.nb);else nb.splice(i,1);salvaNb();ridisegna()}
  if(d.tutte){aggiungi(D.verifiche.filter(function(x){return x.classe===d.tutte}).map(function(x){return x.id}));ridisegna()}
  if("mix" in d){aggiungi(D.attivita.filter(function(a){return a.tipo==="gioco"&&nb.indexOf(a.id)<0}).sort(function(){return Math.random()-.5}).slice(0,6).map(function(a){return a.id}));ridisegna()}
  if("su" in d){var n=+d.su;nb.splice(n-1,0,nb.splice(n,1)[0]);salvaNb();ridisegna()}
  if("svuota" in d){nb=[];salvaNb();ridisegna()}
  if("classe" in d){classe=d.classe;aggiorna()}
  if(d.sol)soluzioni(d.sol);
  if("notebook" in d)scaricaNotebook();
  if("eta" in d){eta=+d.eta;aggiorna()}
  if("genere" in d){genere=d.genere;aggiorna()}
  if(d.pdf)scarica(d.pdf);
  if("chiudi" in d)chiudi();
  if(t.id==="esci")esci()});
main.addEventListener("change",function(e){if(e.target.id==="consol")conSol=e.target.checked});
document.addEventListener("keydown",function(e){if(!sch.hidden&&e.key==="Escape")chiudi()});
q.addEventListener("input",function(){if(aperta)chiudi();cercaTesto()});
window.addEventListener("hashchange",rotta);
window.addEventListener("scroll",function(){document.getElementById("barra").classList.toggle("giu",window.scrollY>10)},{passive:true});
rotta();
})();
