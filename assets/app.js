(async function(){
var B=document.body.dataset,main=document.getElementById("main"),D;
function esci(){try{localStorage.removeItem("fj-chiave")}catch(e){}location.replace(B.accedi)}
document.getElementById("esci").onclick=esci;document.getElementById("pub").href=B.pubblico;
var raw;try{raw=localStorage.getItem("fj-chiave")}catch(e){}
if(!raw)return location.replace(B.accedi);
var box;try{box=await FJ.scarica(B.enc)}catch(e){main.innerHTML='<p class="wrap">Non riesco a caricare i contenuti. Ricarica la pagina.</p>';return}
try{D=await FJ.apri(raw,box)}catch(e){return esci()}

var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var luogo={d:"al chiuso",f:"all'aperto",o:"dentro o fuori"};
var store=function(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var fav=store("fj-lista")||[],recenti=store("fj-recenti")||[],giornata=null,punti=[0,0],timer=null,resta=0;
var att=function(id){return D.attivita.find(function(a){return a.id===id})};
function card(a){var c=D.categorie[a.categoria];return '<a class="card" href="#/a/'+a.id+'"><span class="art f-'+a.categoria+'" style="background:'+c[1]+';color:'+c[3]+';--forma:'+c[2]+'"><i></i><b>'+esc(a.title)+'</b></span><small>'+a.eta_min+'–'+a.eta_max+' anni · '+a.durata+' min · '+luogo[a.luogo]+'</small></a>'}
function fila(t,l){return l.length?'<section class="wrap"><h2>'+t+'</h2><div class="fila">'+l.map(card).join("")+'</div></section>':""}
function riquadri(l,p){return '<div class="griglia">'+l.map(function(x){return '<a class="riquadro" href="#/'+p+'/'+x.id+'"><h3>'+esc(x.title)+'</h3>'+esc(x.sommario)+'</a>'}).join("")+'</div>'}
function pagina(h,stretta){return '<div class="wrap'+(stretta?" stretto":"")+'">'+h+'</div>'}
function cuore(id){return '<button class="btn" data-fav="'+id+'">'+(fav.includes(id)?"Togli dalla mia lista":"Aggiungi alla mia lista")+'</button>'}
function sel(n,l,o){return '<label>'+l+' <select name="'+n+'">'+o.map(function(x){return '<option value="'+x[0]+'">'+x[1]+'</option>'}).join("")+'</select></label>'}
var ETA=[["7","6–8 anni"],["4","4–5 anni"],["10","9–11 anni"],["13","12–14 anni"]];
function adatta(a,eta,l){return (!eta||(eta>=a.eta_min&&eta<=a.eta_max))&&(!l||a.luogo===l||a.luogo==="o")}

// Monta una scaletta: apre un rompighiaccio, poi alterna le categorie fino a riempire il tempo.
function monta(eta,min,l){
  var pool=D.attivita.filter(function(a){return a.categoria!=="feste"&&adatta(a,eta,l)}).sort(function(){return Math.random()-.5});
  var scelte=[],tot=0,usate={};
  function prendi(f){var i=pool.findIndex(function(a){return !scelte.includes(a)&&tot+a.durata<=min&&f(a)});if(i<0)return false;var a=pool[i];scelte.push(a);tot+=a.durata;usate[a.categoria]=(usate[a.categoria]||0)+1;return true}
  prendi(function(a){return a.categoria==="rompi"});
  while(prendi(function(a){var u=scelte[scelte.length-1];return a.categoria!=="rompi"&&(!u||a.categoria!==u.categoria)&&!usate[a.categoria]})||prendi(function(a){return a.categoria!=="rompi"}));
  return {l:scelte,tot:tot};
}

var viste={
"":function(){
  var inverno=D.attivita.filter(function(a){return a.categoria==="feste"});
  return '<div class="hero"><div class="wrap"><h1>Ciao! Che si fa oggi?</h1><p class="azioni"><a class="btn pieno" href="#/giornata">Prepara la giornata</a><a class="btn" href="#/attivita">Cerca un gioco</a><a class="btn" href="#/strumenti">Strumenti</a></p></div></div>'+
  fila("Visti di recente",recenti.map(att).filter(Boolean))+fila("Capodanno e Befana",inverno)+
  Object.keys(D.categorie).filter(function(k){return k!=="feste"}).map(function(k){return fila(D.categorie[k][0],D.attivita.filter(function(a){return a.categoria===k}))}).join("")},
attivita:function(){return pagina('<h1>Attività</h1><form id="filtri" class="azioni"><input name="q" type="search" placeholder="Cerca gioco o materiale" aria-label="Cerca">'+sel("eta","Età",[["","tutte"]].concat(ETA))+sel("durata","Durata",[["","qualsiasi"],["15","fino a 15 min"],["30","fino a 30 min"],["60","fino a 1 ora"]])+sel("luogo","Luogo",[["","tutti"],["d","al chiuso"],["f","all'aperto"]])+'</form><p id="quante"></p><div class="griglia" id="ris"></div>')},
a:function(id){var a=att(id);if(!a)return null;recenti=[id].concat(recenti.filter(function(x){return x!==id})).slice(0,8);store("fj-recenti",recenti);var c=D.categorie[a.categoria];
  return '<div class="banda" style="background:'+c[1]+';color:'+c[3]+'"><div class="wrap stretto"><p>'+c[0]+'</p><h1>'+esc(a.title)+'</h1></div></div>'+pagina('<p class="tag"><span>'+a.eta_min+'–'+a.eta_max+' anni</span><span>'+a.durata+' minuti</span><span>'+luogo[a.luogo]+'</span><span>Gruppo: '+esc(a.gruppo)+'</span></p><p class="lead">'+esc(a.sommario)+'</p><p class="azioni">'+cuore(id)+'<button class="btn" data-stampa>Stampa</button><button class="btn pieno" data-timer="'+a.durata+'">Avvia timer</button></p><h2>Materiali</h2><p>'+esc(a.materiali)+'</p><h2>Come si fa</h2><ol class="passi">'+a.passi.map(function(p){return "<li>"+esc(p)+"</li>"}).join("")+'</ol>'+(a.variante?'<h2>Variante</h2><p>'+esc(a.variante)+'</p>':""),true)},
giornata:function(){return pagina('<h1>Prepara la giornata</h1><p class="lead">Scegli tre cose e hai la scaletta.</p><form id="piano" class="azioni">'+sel("eta","Età",ETA)+sel("min","Tempo",[["60","1 ora"],["120","2 ore"],["180","3 ore"]])+sel("luogo","Spazio",[["d","al chiuso"],["f","all'aperto"],["","entrambi"]])+'<button class="btn pieno">Crea scaletta</button></form><div id="scaletta"></div>',true)},
schede:function(id){if(!id)return pagina('<h1>Schede da stampare</h1>'+riquadri(D.schede,"schede"));var s=D.schede.find(function(x){return x.id===id});return s&&pagina('<h1>'+esc(s.title)+'</h1><p class="azioni"><button class="btn pieno" data-stampa>Stampa la scheda</button></p><pre class="foglio">'+esc(s.testo)+'</pre>',true)},
percorsi:function(id){if(!id)return pagina('<h1>Percorsi già montati</h1>'+riquadri(D.percorsi,"percorsi"));var p=D.percorsi.find(function(x){return x.id===id});return p&&pagina('<h1>'+esc(p.title)+'</h1><p class="lead">'+esc(p.sommario)+' Durata: '+esc(p.durata_totale)+'.</p><ol class="passi">'+p.tappe.map(function(t){var a=att(t.id);return '<li><b>'+esc(t.quando)+'</b> <a href="#/a/'+a.id+'">'+esc(a.title)+'</a><br>'+esc(t.nota)+' · '+esc(a.materiali)+'</li>'}).join("")+'</ol><p><button class="btn" data-stampa>Stampa</button></p>',true)},
guide:function(id){if(!id)return pagina('<h1>Guide per l\'équipe</h1>'+riquadri(D.guide,"guide"));var g=D.guide.find(function(x){return x.id===id});return g&&pagina('<h1>'+esc(g.title)+'</h1><p class="lead">'+esc(g.sommario)+'</p><div class="testo">'+esc(g.testo)+'</div>',true)},
lista:function(){var l=fav.map(att).filter(Boolean);return pagina('<h1>La mia lista</h1>'+(l.length?'<div class="griglia">'+l.map(card).join("")+'</div>':'<p>Ancora vuota: apri un\'attività e aggiungila.</p>'))},
strumenti:function(){return pagina('<h1>Strumenti</h1><h2>Timer</h2><p class="azioni">'+[1,5,10,15].map(function(m){return '<button class="btn" data-timer="'+m+'">'+m+' min</button>'}).join("")+'</p><h2>Squadre a sorte</h2><textarea id="nomi" rows="6" placeholder="Un nome per riga" aria-label="Nomi"></textarea><p class="azioni">'+sel("ns","Squadre",[["2","2"],["3","3"],["4","4"],["5","5"],["6","6"]])+'<button class="btn pieno" data-squadre>Forma le squadre</button></p><div class="griglia" id="squadre"></div><h2>Segnapunti</h2><div class="griglia">'+[0,1].map(function(i){return '<div class="riquadro"><h3>Squadra '+(i+1)+'</h3><p class="numero" id="p'+i+'">'+punti[i]+'</p><button class="btn" data-punto="'+i+',-1">−1</button> <button class="btn pieno" data-punto="'+i+',1">+1</button></div>'}).join("")+'</div>',true)}
};

function filtra(){var f=document.getElementById("filtri"),q=f.q.value.trim().toLowerCase(),eta=+f.eta.value,dur=+f.durata.value,l=f.luogo.value;
  var r=D.attivita.filter(function(a){return (!q||(a.title+" "+a.sommario+" "+a.materiali).toLowerCase().includes(q))&&adatta(a,eta,l)&&(!dur||a.durata<=dur)});
  document.getElementById("ris").innerHTML=r.map(card).join("");document.getElementById("quante").textContent=r.length?r.length+" attività":"Nessun risultato: togli un filtro."}
function scaletta(){var el=document.getElementById("scaletta");if(!el||!giornata)return;var t=0;
  el.innerHTML=giornata.l.length?'<h2>La tua scaletta ('+giornata.tot+' minuti)</h2><ol class="passi">'+giornata.l.map(function(a){var s=t;t+=a.durata;return '<li><b>Dal minuto '+s+'</b> <a href="#/a/'+a.id+'">'+esc(a.title)+'</a> · '+a.durata+' min<br>Serve: '+esc(a.materiali)+'</li>'}).join("")+'</ol><p>Lascia qualche minuto tra un gioco e l\'altro.</p><button class="btn" data-stampa>Stampa la scaletta</button>':'<p>Non ci sono attività adatte: cambia spazio o età.</p>'}

function disegna(){
  var p=location.hash.replace(/^#\/?/,"").split("/"),v=viste[p[0]]||viste[""],h=v(p[1]);
  main.innerHTML=h||pagina('<h1>Pagina non trovata</h1><a href="#/">Torna alla home</a>');
  document.getElementById("nav").innerHTML=[["","Home"],["attivita","Attività"],["giornata","Giornata"],["schede","Schede"],["percorsi","Percorsi"],["guide","Guide"],["strumenti","Strumenti"],["lista","La mia lista"]].map(function(n){return '<a href="#/'+n[0]+'"'+(p[0]===n[0]?' aria-current="page"':'')+'>'+n[1]+'</a>'}).join("");
  if(p[0]==="attivita")filtra();if(p[0]==="giornata")scaletta();
}
addEventListener("hashchange",function(){disegna();scrollTo(0,0)});
main.addEventListener("input",function(e){if(e.target.closest("#filtri"))filtra()});
main.addEventListener("submit",function(e){e.preventDefault();var f=e.target;if(f.id==="piano"){giornata=monta(+f.eta.value,+f.min.value,f.luogo.value);scaletta()}});
var orologio=document.createElement("button");orologio.id="orologio";orologio.hidden=true;document.body.appendChild(orologio);
orologio.onclick=function(){clearInterval(timer);orologio.hidden=true};
function tic(){var s=Math.max(0,Math.round((resta-Date.now())/1000));orologio.textContent=s?Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+" · tocca per fermare":"Tempo scaduto! Tocca per chiudere";if(!s)clearInterval(timer)}
main.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var d=b.dataset;
  if("stampa" in d)print();
  if(d.fav){fav=fav.includes(d.fav)?fav.filter(function(x){return x!==d.fav}):fav.concat(d.fav);store("fj-lista",fav);b.outerHTML=cuore(d.fav)}
  if(d.timer){clearInterval(timer);resta=Date.now()+d.timer*60000;orologio.hidden=false;tic();timer=setInterval(tic,500)}
  if("squadre" in d){var n=document.getElementById("nomi").value.split("\n").map(function(x){return x.trim()}).filter(Boolean),k=+main.querySelector("[name=ns]").value;
    for(var i=n.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=n[i];n[i]=n[j];n[j]=t}
    document.getElementById("squadre").innerHTML=n.length?Array.from({length:k},function(_,s){return '<div class="riquadro"><h3>Squadra '+(s+1)+'</h3>'+n.filter(function(_,i){return i%k===s}).map(esc).join("<br>")+'</div>'}).join(""):"<p>Scrivi almeno un nome.</p>"}
  if(d.punto){var q=d.punto.split(",");punti[q[0]]=Math.max(0,punti[q[0]]+ +q[1]);document.getElementById("p"+q[0]).textContent=punti[q[0]]}
});
disegna();
})();
