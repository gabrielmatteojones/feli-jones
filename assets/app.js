(async function(){
var B=document.body.dataset,main=document.getElementById("main"),D;
function esci(){try{localStorage.removeItem("fj-chiave")}catch(e){}location.replace(B.accedi)}
var raw;try{raw=localStorage.getItem("fj-chiave")}catch(e){}
if(!raw)return location.replace(B.accedi);
var box;try{box=await FJ.scarica(B.enc)}catch(e){main.innerHTML='<p class="wrap">Non riesco a caricare i contenuti. Ricarica la pagina.</p>';return}
try{D=await FJ.apri(raw,box)}catch(e){return esci()}

var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var luogo={d:"al chiuso",f:"all'aperto",o:"dentro o fuori"};
var store=function(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var fav=store("fj-lista")||[],recenti=store("fj-recenti")||[],giornata=null,punti=[0,0],timer=null,resta=0;
var att=function(id){return D.attivita.find(function(a){return a.id===id})};
function foto(id){return (window.IMMAGINI||[]).find(function(p){return p.split("/").pop().replace(/\.[^.]+$/,"")===id})}
var oggi=function(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
var ita=function(g){return new Date(g+"T12:00").toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short"})};
var agenda=store("fj-agenda")||[],gruppi=store("fj-gruppi")||[],mese=oggi().slice(0,7),giorno=oggi(),vista="tabella",ordine=["title",1],cercato="",gsel=0,dapp=oggi();
function voce(v,i,conGiorno){var a=att(v.id);if(!a)return"";return '<tr><td>'+(conGiorno?ita(v.data):esc(v.gruppo||"—"))+'</td><td><a href="#/a/'+a.id+'">'+esc(a.title)+'</a></td><td><label><input type="checkbox" data-fatta="'+i+'"'+(v.fatta?" checked":"")+'> fatta</label></td><td><input data-nota="'+i+'" value="'+esc(v.nota||"")+'" placeholder="Com\'è andata" aria-label="Nota"></td><td><button class="btn mini" data-togli="'+i+'">Togli</button></td></tr>'}
function tabella(righe,vuoto){return righe.length?'<div class="scorri"><table>'+righe.join("")+'</table></div>':'<p class="vuoto">'+vuoto+'</p>'}
function card(a){var c=D.categorie[a.categoria];return '<a class="card" href="#/a/'+a.id+'"><span class="art f-'+a.categoria+'" style="background:'+c[1]+';color:'+c[3]+';--forma:'+c[2]+'">'+(foto(a.id)?'<img src="'+foto(a.id)+'" alt="" loading="lazy">':'<i></i><em>attivita/'+a.id+'.jpg</em>')+'<b>'+esc(a.title)+'</b></span><small>'+a.eta_min+'–'+a.eta_max+' anni · '+a.durata+' min · '+luogo[a.luogo]+'</small></a>'}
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
  var t=oggi(),nome=store("fj-nome")||"";
  var prossime=agenda.map(function(v,i){return[v,i]}).filter(function(x){return x[0].data>=t}).sort(function(x,y){return x[0].data.localeCompare(y[0].data)}).slice(0,5);
  var fatte=agenda.filter(function(v){return v.fatta}).length;
  return pagina('<h1>Ciao '+esc(nome)+'</h1><p>'+new Date().toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"})+'</p><div class="riquadri">'+
  [["agenda",agenda.filter(function(v){return v.data===t}).length,"in programma oggi","c1"],["registro",fatte,"attività fatte","c2"],["gruppi",gruppi.length,"gruppi","c3"],["lista",fav.length,"nei preferiti","c4"]].map(function(q){return '<a class="blocco '+q[3]+'" href="#/'+q[0]+'"><span class="numero">'+q[1]+'</span>'+q[2]+'</a>'}).join("")+
  '</div><p class="azioni"><a class="btn pieno" href="#/giornata">Prepara la giornata</a><a class="btn" href="#/attivita">Cerca un\'attività</a></p><h2>Prossime in agenda</h2>'+tabella(prossime.map(function(x){return voce(x[0],x[1],true)}),'Niente in programma. Apri un\'attività e usa "Metti in agenda".'))+
  fila("Visti di recente",recenti.map(att).filter(Boolean))+fila("Capodanno e Befana",D.attivita.filter(function(a){return a.categoria==="feste"}))},
agenda:function(){
  var y=+mese.slice(0,4),m=+mese.slice(5),vuoti=(new Date(y,m-1,1).getDay()+6)%7,n=new Date(y,m,0).getDate(),g="";
  for(var i=0;i<vuoti;i++)g+="<span></span>";
  for(var d=1;d<=n;d++){var k=mese+"-"+String(d).padStart(2,"0"),q=agenda.filter(function(v){return v.data===k}).length;g+='<button data-giorno="'+k+'" aria-pressed="'+(k===giorno)+'"'+(k===oggi()?' class="oggi"':'')+'>'+d+(q?'<b>'+q+'</b>':'')+'</button>'}
  return pagina('<h1>Agenda</h1><p class="azioni"><button class="btn" data-mese="-1" aria-label="Mese precedente">←</button><strong>'+new Date(y,m-1,1).toLocaleDateString("it-IT",{month:"long",year:"numeric"})+'</strong><button class="btn" data-mese="1" aria-label="Mese successivo">→</button></p><div class="calendario">'+["L","M","M","G","V","S","D"].map(function(x){return "<small>"+x+"</small>"}).join("")+g+'</div><h2>'+ita(giorno)+'</h2>'+tabella(agenda.map(function(v,i){return v.data===giorno?voce(v,i):""}).filter(Boolean),"Giornata libera.")+'<form id="aggiungi" class="azioni">'+sel("id","Attività",D.attivita.map(function(a){return[a.id,esc(a.title)]}))+sel("gruppo","Gruppo",[["","nessuno"]].concat(gruppi.map(function(x){return[esc(x.nome),esc(x.nome)]})))+'<button class="btn pieno">Aggiungi a questo giorno</button></form>')},
registro:function(){var r=agenda.map(function(v,i){return[v,i]}).filter(function(x){return x[0].data<=oggi()}).sort(function(x,y){return y[0].data.localeCompare(x[0].data)});
  return pagina('<h1>Registro</h1><p>Le attività fino a oggi: spunta quelle fatte e scrivi due righe.</p>'+tabella(r.map(function(x){return voce(x[0],x[1],true)}),"Il registro si riempie con quello che metti in agenda.")+'<p><button class="btn" data-stampa>Stampa il registro</button></p>')},
gruppi:function(){var g=gruppi[gsel];
  return pagina('<h1>Gruppi e appello</h1><p>Scrivi solo i nomi di battesimo. I dati restano su questo dispositivo.</p><form id="nuovogruppo" class="modulo"><label>Nome del gruppo<input name="nome" required maxlength="40"></label><label>Componenti, uno per riga<textarea name="nomi" rows="4" required></textarea></label><button class="btn pieno">Crea gruppo</button></form>'+
  (g?'<h2>Appello</h2><p class="azioni">'+gruppi.map(function(x,i){return '<button class="btn'+(i===gsel?" pieno":"")+'" data-gruppo-sel="'+i+'">'+esc(x.nome)+'</button>'}).join("")+'</p><label>Data <input type="date" id="dapp" value="'+dapp+'"></label>'+tabella(g.nomi.map(function(n,i){return '<tr><td>'+esc(n)+'</td><td><label><input type="checkbox" data-presente="'+i+'"'+(((g.presenze||{})[dapp]||[]).includes(i)?" checked":"")+'> presente</label></td></tr>'}),"")+'<p class="azioni"><button class="btn" data-stampa>Stampa</button><button class="btn" data-elimina>Elimina il gruppo</button></p>':""))},
profilo:function(){return pagina('<h1>Profilo</h1><form id="profilo" class="modulo"><label>Il tuo nome<input name="nome" value="'+esc(store("fj-nome")||"")+'" maxlength="30" required></label><button class="btn pieno">Salva</button></form><h2>I tuoi dati</h2><p>Agenda, registro, gruppi e preferiti stanno solo in questo browser.</p><p class="azioni"><button class="btn" data-backup>Scarica backup</button><label class="btn">Carica backup<input type="file" id="carica" accept=".json" hidden></label><button class="btn" data-cancella>Cancella i miei dati</button></p><p id="esito" role="status"></p><h2>Piano</h2><p><a href="'+B.base+'prezzi/">Guarda i piani</a></p>',true)},
attivita:function(){return pagina('<h1>Cerca attività</h1><form id="filtri" class="azioni"><input name="q" type="search" placeholder="Gioco o materiale" aria-label="Cerca" value="'+esc(cercato)+'">'+sel("tipo","Tipo",[["","tutti"]].concat(Object.keys(D.categorie).map(function(k){return[k,D.categorie[k][0]]})))+sel("eta","Età",[["","tutte"]].concat(ETA))+sel("durata","Durata",[["","qualsiasi"],["15","fino a 15 min"],["30","fino a 30 min"],["60","fino a 1 ora"]])+sel("luogo","Luogo",[["","tutti"],["d","al chiuso"],["f","all\'aperto"]])+'</form><p class="azioni"><span id="quante"></span><button class="btn mini" data-vista></button></p><div id="ris"></div>')},
a:function(id){var a=att(id);if(!a)return null;recenti=[id].concat(recenti.filter(function(x){return x!==id})).slice(0,8);store("fj-recenti",recenti);var c=D.categorie[a.categoria];
  return '<div class="banda" style="background:'+c[1]+';color:'+c[3]+'"><div class="wrap stretto"><p>'+c[0]+'</p><h1>'+esc(a.title)+'</h1></div></div>'+pagina('<p class="tag"><span>'+a.eta_min+'–'+a.eta_max+' anni</span><span>'+a.durata+' minuti</span><span>'+luogo[a.luogo]+'</span><span>Gruppo: '+esc(a.gruppo)+'</span></p><p class="lead">'+esc(a.sommario)+'</p><p class="azioni">'+cuore(id)+'<button class="btn" data-stampa>Stampa</button><button class="btn pieno" data-timer="'+a.durata+'">Avvia timer</button></p><form id="metti" data-id="'+id+'" class="azioni"><label>Giorno <input type="date" name="data" value="'+oggi()+'" required></label>'+sel("gruppo","Gruppo",[["","nessuno"]].concat(gruppi.map(function(x){return[esc(x.nome),esc(x.nome)]})))+'<button class="btn">Metti in agenda</button><span role="status" id="esito"></span></form><h2>Materiali</h2><p>'+esc(a.materiali)+'</p><h2>Come si fa</h2><ol class="passi">'+a.passi.map(function(p){return "<li>"+esc(p)+"</li>"}).join("")+'</ol>'+(a.variante?'<h2>Variante</h2><p>'+esc(a.variante)+'</p>':""),true)},
giornata:function(){return pagina('<h1>Prepara la giornata</h1><p class="lead">Scegli tre cose e hai la scaletta.</p><form id="piano" class="azioni">'+sel("eta","Età",ETA)+sel("min","Tempo",[["60","1 ora"],["120","2 ore"],["180","3 ore"]])+sel("luogo","Spazio",[["d","al chiuso"],["f","all'aperto"],["","entrambi"]])+'<button class="btn pieno">Crea scaletta</button></form><div id="scaletta"></div>',true)},
schede:function(id){if(!id)return pagina('<h1>Schede da stampare</h1>'+riquadri(D.schede,"schede"));var s=D.schede.find(function(x){return x.id===id});return s&&pagina('<h1>'+esc(s.title)+'</h1><p class="azioni"><button class="btn pieno" data-stampa>Stampa la scheda</button></p><pre class="foglio">'+esc(s.testo)+'</pre>',true)},
percorsi:function(id){if(!id)return pagina('<h1>Percorsi già montati</h1>'+riquadri(D.percorsi,"percorsi"));var p=D.percorsi.find(function(x){return x.id===id});return p&&pagina('<h1>'+esc(p.title)+'</h1><p class="lead">'+esc(p.sommario)+' Durata: '+esc(p.durata_totale)+'.</p><ol class="passi">'+p.tappe.map(function(t){var a=att(t.id);return '<li><b>'+esc(t.quando)+'</b> <a href="#/a/'+a.id+'">'+esc(a.title)+'</a><br>'+esc(t.nota)+' · '+esc(a.materiali)+'</li>'}).join("")+'</ol><p><button class="btn" data-stampa>Stampa</button></p>',true)},
guide:function(id){if(!id)return pagina('<h1>Guide per l\'équipe</h1>'+riquadri(D.guide,"guide"));var g=D.guide.find(function(x){return x.id===id});return g&&pagina('<h1>'+esc(g.title)+'</h1><p class="lead">'+esc(g.sommario)+'</p><div class="testo">'+esc(g.testo)+'</div>',true)},
lista:function(){var l=fav.map(att).filter(Boolean);return pagina('<h1>La mia lista</h1>'+(l.length?'<div class="griglia">'+l.map(card).join("")+'</div>':'<p>Ancora vuota: apri un\'attività e aggiungila.</p>'))},
strumenti:function(){return pagina('<h1>Strumenti</h1><h2>Timer</h2><p class="azioni">'+[1,5,10,15].map(function(m){return '<button class="btn" data-timer="'+m+'">'+m+' min</button>'}).join("")+'</p><h2>Squadre a sorte</h2><textarea id="nomi" rows="6" placeholder="Un nome per riga" aria-label="Nomi"></textarea><p class="azioni">'+sel("ns","Squadre",[["2","2"],["3","3"],["4","4"],["5","5"],["6","6"]])+'<button class="btn pieno" data-squadre>Forma le squadre</button></p><div class="griglia" id="squadre"></div><h2>Segnapunti</h2><div class="griglia">'+[0,1].map(function(i){return '<div class="riquadro"><h3>Squadra '+(i+1)+'</h3><p class="numero" id="p'+i+'">'+punti[i]+'</p><button class="btn" data-punto="'+i+',-1">−1</button> <button class="btn pieno" data-punto="'+i+',1">+1</button></div>'}).join("")+'</div>',true)}
};

function filtra(){var f=document.getElementById("filtri"),q=f.q.value.trim().toLowerCase(),eta=+f.eta.value,dur=+f.durata.value,l=f.luogo.value,tipo=f.tipo.value;cercato=f.q.value;
  var k=ordine[0],r=D.attivita.filter(function(a){return (!q||(a.title+" "+a.sommario+" "+a.materiali).toLowerCase().includes(q))&&(!tipo||a.categoria===tipo)&&adatta(a,eta,l)&&(!dur||a.durata<=dur)});
  r.sort(function(a,b){return (typeof a[k]==="number"?a[k]-b[k]:String(a[k]).localeCompare(String(b[k])))*ordine[1]});
  var th=[["title","Attività"],["categoria","Tipo"],["eta_min","Età"],["durata","Minuti"],["luogo","Luogo"]].map(function(c){return '<th><button data-ordina="'+c[0]+'">'+c[1]+(k===c[0]?(ordine[1]>0?" ↑":" ↓"):"")+'</button></th>'}).join("");
  document.getElementById("ris").innerHTML=vista==="schede"?'<div class="griglia">'+r.map(card).join("")+'</div>':'<div class="scorri"><table><tr>'+th+'</tr>'+r.map(function(a){return '<tr><td><a href="#/a/'+a.id+'">'+esc(a.title)+'</a></td><td>'+D.categorie[a.categoria][0]+'</td><td>'+a.eta_min+'–'+a.eta_max+'</td><td>'+a.durata+'</td><td>'+luogo[a.luogo]+'</td></tr>'}).join("")+'</table></div>';
  document.querySelector("[data-vista]").textContent=vista==="schede"?"Vedi come tabella":"Vedi come schede";
  document.getElementById("quante").textContent=r.length?r.length+" attività":"Nessun risultato: togli un filtro."}
function scaletta(){var el=document.getElementById("scaletta");if(!el||!giornata)return;var t=0;
  el.innerHTML=giornata.l.length?'<h2>La tua scaletta ('+giornata.tot+' minuti)</h2><ol class="passi">'+giornata.l.map(function(a){var s=t;t+=a.durata;return '<li><b>Dal minuto '+s+'</b> <a href="#/a/'+a.id+'">'+esc(a.title)+'</a> · '+a.durata+' min<br>Serve: '+esc(a.materiali)+'</li>'}).join("")+'</ol><p>Lascia qualche minuto tra un gioco e l\'altro.</p><button class="btn" data-stampa>Stampa la scaletta</button>':'<p>Non ci sono attività adatte: cambia spazio o età.</p>'}

function disegna(){
  var p=location.hash.replace(/^#\/?/,"").split("/"),v=viste[p[0]]||viste[""],h=v(p[1]);
  main.innerHTML=h||pagina('<h1>Pagina non trovata</h1><a href="#/">Torna alla home</a>');
  var M=[["Il mio lavoro",[["","Bacheca"],["agenda","Agenda"],["registro","Registro"],["gruppi","Gruppi e appello"]]],["Trova",[["attivita","Cerca attività"],["giornata","Prepara giornata"],["percorsi","Percorsi"],["lista","La mia lista"]]],["Materiali",[["schede","Schede"],["guide","Guide"],["strumenti","Strumenti"]]]];
  var nm=document.getElementById("menu");nm.classList.remove("aperto");
  nm.innerHTML=M.map(function(g){return '<details open><summary>'+g[0]+'</summary>'+g[1].map(function(n){return '<a href="#/'+n[0]+'"'+(p[0]===n[0]?' aria-current="page"':'')+'>'+n[1]+'</a>'}).join("")+'</details>'}).join("");
  if(p[0]==="attivita")filtra();if(p[0]==="giornata")scaletta();
}
addEventListener("hashchange",function(){disegna();scrollTo(0,0)});
function salvaA(){store("fj-agenda",agenda)}
function ridisegna(){var y=scrollY;disegna();scrollTo(0,y)}
main.addEventListener("input",function(e){var t=e.target,d=t.dataset;if(t.closest("#filtri"))filtra();if(d.nota){agenda[d.nota].nota=t.value;salvaA()}});
main.addEventListener("change",function(e){var t=e.target,d=t.dataset;
  if(d.fatta){agenda[d.fatta].fatta=t.checked;salvaA()}
  if(t.id==="dapp"){dapp=t.value||oggi();ridisegna()}
  if(d.presente){var g=gruppi[gsel];g.presenze=g.presenze||{};var l=(g.presenze[dapp]||[]).filter(function(i){return i!==+d.presente});if(t.checked)l.push(+d.presente);g.presenze[dapp]=l;store("fj-gruppi",gruppi)}
  if(t.id==="carica"&&t.files[0])t.files[0].text().then(function(x){var o=JSON.parse(x);if(!Array.isArray(o["fj-agenda"]))throw 0;["fj-agenda","fj-gruppi","fj-lista"].forEach(function(k){if(Array.isArray(o[k]))store(k,o[k])});location.reload()}).catch(function(){document.getElementById("esito").textContent="Il file non è un backup valido."});
});
main.addEventListener("submit",function(e){e.preventDefault();var f=e.target;
  if(f.id==="piano"){giornata=monta(+f.eta.value,+f.min.value,f.luogo.value);scaletta()}
  if(f.id==="metti"){agenda.push({id:f.dataset.id,data:f.data.value,gruppo:f.gruppo.value});salvaA();giorno=f.data.value;mese=giorno.slice(0,7);document.getElementById("esito").textContent="Messa in agenda."}
  if(f.id==="aggiungi"){agenda.push({id:f.elements.id.value,data:giorno,gruppo:f.gruppo.value});salvaA();ridisegna()}
  if(f.id==="nuovogruppo"){var n=f.nomi.value.split("\n").map(function(x){return x.trim()}).filter(Boolean);if(n.length){gruppi.push({nome:f.elements.nome.value.trim(),nomi:n,presenze:{}});gsel=gruppi.length-1;store("fj-gruppi",gruppi);ridisegna()}}
  if(f.id==="profilo"){store("fj-nome",f.elements.nome.value.trim());location.reload()}
});
document.getElementById("cercaglobale").onsubmit=function(e){e.preventDefault();cercato=this.querySelector("input").value;if(location.hash==="#/attivita")disegna();else location.hash="#/attivita"};
var orologio=document.createElement("button");orologio.id="orologio";orologio.hidden=true;document.body.appendChild(orologio);
orologio.onclick=function(){clearInterval(timer);orologio.hidden=true};
function tic(){var s=Math.max(0,Math.round((resta-Date.now())/1000));orologio.textContent=s?Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+" · tocca per fermare":"Tempo scaduto! Tocca per chiudere";if(!s)clearInterval(timer)}
main.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var d=b.dataset;
  if("stampa" in d)print();
  if(d.giorno){giorno=d.giorno;ridisegna()}
  if(d.mese){var x=new Date(+mese.slice(0,4),+mese.slice(5)-1+ +d.mese,1);mese=x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0");giorno=mese+"-01";ridisegna()}
  if(d.togli){agenda.splice(+d.togli,1);salvaA();ridisegna()}
  if(d.ordina){ordine=[d.ordina,ordine[0]===d.ordina?-ordine[1]:1];filtra()}
  if("vista" in d){vista=vista==="schede"?"tabella":"schede";filtra()}
  if(d.gruppoSel){gsel=+d.gruppoSel;ridisegna()}
  if("elimina" in d&&confirm("Eliminare il gruppo e le sue presenze?")){gruppi.splice(gsel,1);gsel=0;store("fj-gruppi",gruppi);ridisegna()}
  if("backup" in d){var o={};["fj-agenda","fj-gruppi","fj-lista"].forEach(function(k){o[k]=store(k)||[]});var l=document.createElement("a");l.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:"application/json"}));l.download="feli-jones-backup-"+oggi()+".json";l.click()}
  if("cancella" in d&&confirm("Cancellare agenda, gruppi, preferiti e recenti?")){["fj-agenda","fj-gruppi","fj-lista","fj-recenti"].forEach(function(k){localStorage.removeItem(k)});location.reload()}
  if(d.fav){fav=fav.includes(d.fav)?fav.filter(function(x){return x!==d.fav}):fav.concat(d.fav);store("fj-lista",fav);b.outerHTML=cuore(d.fav)}
  if(d.timer){clearInterval(timer);resta=Date.now()+d.timer*60000;orologio.hidden=false;tic();timer=setInterval(tic,500)}
  if("squadre" in d){var n=document.getElementById("nomi").value.split("\n").map(function(x){return x.trim()}).filter(Boolean),k=+main.querySelector("[name=ns]").value;
    for(var i=n.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=n[i];n[i]=n[j];n[j]=t}
    document.getElementById("squadre").innerHTML=n.length?Array.from({length:k},function(_,s){return '<div class="riquadro"><h3>Squadra '+(s+1)+'</h3>'+n.filter(function(_,i){return i%k===s}).map(esc).join("<br>")+'</div>'}).join(""):"<p>Scrivi almeno un nome.</p>"}
  if(d.punto){var q=d.punto.split(",");punti[q[0]]=Math.max(0,punti[q[0]]+ +q[1]);document.getElementById("p"+q[0]).textContent=punti[q[0]]}
});
disegna();
})();
