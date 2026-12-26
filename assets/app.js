(async function(){
var B=document.body.dataset,main=document.getElementById("main"),D;
function esci(){try{localStorage.removeItem("fj-chiave")}catch(e){}location.replace(B.accedi)}
var raw;try{raw=localStorage.getItem("fj-chiave")}catch(e){}
if(!raw)return location.replace(B.accedi);
var box;try{box=await FJ.scarica(B.enc)}catch(e){main.innerHTML='<p class="wrap">Non riesco a caricare i contenuti. Ricarica la pagina.</p>';return}
try{D=await FJ.apri(raw,box)}catch(e){return esci()}

var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var ic=function(n,c){return '<svg class="ic '+(c||"")+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>'};
var store=function(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var $=function(i){return document.getElementById(i)};
var luogo={d:"al chiuso",f:"all'aperto",o:"ovunque"};
var TIPO={rompi:["chat","c1"],fuori:["run","c5"],dentro:["rain","c3"],lab:["scissors","c4"],grandi:["trophy","c6"],feste:["gift","c2"]};
var fav=store("fj-lista")||[],recenti=store("fj-recenti")||[],agenda=store("fj-agenda")||[],gruppi=store("fj-gruppi")||[],cartelle=store("fj-cartelle")||[],mie=store("fj-mieschede")||[];
var giornata=null,punti=[0,0],timer=null,resta=0,crono=null,vista="tabella",ordine=["title",1],cercato="",filtroTipo="",gsel=0,bozza={testo:"",titolo:""},modelli=[];
var oggi=function(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
var mese=oggi().slice(0,7),giorno=oggi(),dapp=oggi();
var ita=function(g){return new Date(g+"T12:00").toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short"})};
var att=function(id){return D.attivita.find(function(a){return a.id===id})};
var caso=function(l){return l[Math.floor(Math.random()*l.length)]};
function foto(id){return (window.IMMAGINI||[]).find(function(p){return p.split("/").pop().replace(/\.[^.]+$/,"")===id})}

function poster(a){var t=TIPO[a.categoria];return '<a class="poster '+t[1]+'" href="#/a/'+a.id+'">'+(foto(a.id)?'<img src="'+foto(a.id)+'" alt="" loading="lazy">':'<em>attivita/'+a.id+'.jpg</em>')+ic(t[0],"filigrana")+'<b>'+esc(a.title)+'</b><small>'+ic("smile")+a.eta_min+'–'+a.eta_max+' '+ic("timer")+a.durata+'′ '+ic(a.luogo==="d"?"home":a.luogo==="f"?"sun":"pin")+'</small></a>'}
function frecce(){return '<span class="frecce"><button data-gira="-1" aria-label="Indietro">'+ic("left")+'</button><button data-gira="1" aria-label="Avanti">'+ic("right")+'</button></span>'}
function vetrina(icona,titolo,l){return l.length?'<section><div class="rh"><h2>'+ic(icona)+titolo+'</h2>'+frecce()+'</div><div class="vetrina">'+l.map(poster).join("")+'</div></section>':""}
function griglia(l){return '<div class="griglia">'+l.map(poster).join("")+'</div>'}
function testa(icona,titolo,colore){return '<div class="banda '+(colore||"c7")+'"><h1>'+titolo+'</h1>'+ic(icona,"enorme")+'</div>'}
function tile(href,icona,col,titolo,sotto){return '<a class="tile '+col+'" href="'+href+'">'+ic(icona,"gigante")+'<b>'+esc(titolo)+'</b>'+(sotto?'<small>'+esc(sotto)+'</small>':'')+'</a>'}
function tabella(righe,vuoto){return righe.length?'<div class="scorri"><table>'+righe.join("")+'</table></div>':'<div class="vuoto">'+ic("cal","gigante")+'<p>'+vuoto+'</p><a class="btn pieno" href="#/attivita">'+ic("search")+'Trova un gioco</a></div>'}
function sel(n,l,o,v){return '<label>'+l+'<select name="'+n+'">'+o.map(function(x){return '<option value="'+esc(x[0])+'"'+(String(x[0])===v?" selected":"")+'>'+esc(x[1])+'</option>'}).join("")+'</select></label>'}
var ETA=[["7","6–8"],["4","4–5"],["10","9–11"],["13","12–14"]];
var nomiGruppi=function(){return [["","—"]].concat(gruppi.map(function(x){return[x.nome,x.nome]}))};
function adatta(a,eta,l){return (!eta||(eta>=a.eta_min&&eta<=a.eta_max))&&(!l||a.luogo===l||a.luogo==="o")}
function voce(v,i,conGiorno){var a=att(v.id);if(!a)return"";return '<tr><td>'+(conGiorno?ita(v.data):esc(v.gruppo||"—"))+'</td><td><a href="#/a/'+a.id+'">'+esc(a.title)+'</a></td><td><label class="spunta"><input type="checkbox" data-fatta="'+i+'"'+(v.fatta?" checked":"")+'>'+ic("check")+'</label></td><td><input data-nota="'+i+'" value="'+esc(v.nota||"")+'" placeholder="Nota" aria-label="Nota"></td><td><button class="tondo" data-togli="'+i+'" aria-label="Togli">'+ic("trash")+'</button></td></tr>'}
function monta(eta,min,l){var pool=D.attivita.filter(function(a){return a.categoria!=="feste"&&adatta(a,eta,l)}).sort(function(){return Math.random()-.5}),s=[],tot=0,usate={};
  function prendi(f){var a=pool.find(function(a){return !s.includes(a)&&tot+a.durata<=min&&f(a)});if(!a)return false;s.push(a);tot+=a.durata;usate[a.categoria]=1;return true}
  prendi(function(a){return a.categoria==="rompi"});
  while(prendi(function(a){return a.categoria!=="rompi"&&!usate[a.categoria]})||prendi(function(a){return a.categoria!=="rompi"}));
  return {l:s,tot:tot}}
function tutteCartelle(){return D.cartelle.map(function(c){return{id:c.id,nome:c.nome,icona:c.icona,ids:c.ids}}).concat(cartelle.map(function(c,i){return{id:"mia-"+i,nome:c.nome,icona:"folder",ids:c.ids,mia:i}}))}
function folder(c,i){return '<a class="cartella c'+(i%6+1)+'" href="#/cartelle/'+c.id+'">'+ic(c.icona,"gigante")+'<b>'+esc(c.nome)+'</b><small>'+c.ids.length+' giochi</small></a>'}

var SEZ=[["Il mio lavoro",[["","home","Bacheca","c1"],["agenda","cal","Agenda","c3"],["registro","book","Registro","c5"],["gruppi","users","Gruppi","c4"]]],
 ["Giochi",[["attivita","search","Cerca","c6"],["cartelle","folder","Cartelle","c2"],["giornata","route","Giornata","c1"],["percorsi","flag","Percorsi","c3"],["lista","heart","Preferiti","c4"]]],
 ["Crea",[["ia","wand","Schede IA","c6"],["schede","file","Schede","c2"],["strumenti","dice","Strumenti","c5"],["guide","bulb","Guide","c1"]]]];

var viste={
"":function(){var t=oggi(),nome=store("fj-nome")||"",fatte=agenda.filter(function(v){return v.fatta});
  var prossime=agenda.map(function(v,i){return[v,i]}).filter(function(x){return x[0].data>=t}).sort(function(x,y){return x[0].data.localeCompare(y[0].data)}).slice(0,5);
  var del=D.attivita[Math.floor(Date.now()/864e5)%D.attivita.length];
  var barre=Object.keys(D.categorie).map(function(k){var n=fatte.filter(function(v){var a=att(v.id);return a&&a.categoria===k}).length;return '<li>'+ic(TIPO[k][0])+'<span>'+D.categorie[k][0]+'</span><i class="'+TIPO[k][1]+'" style="width:'+Math.min(100,4+n*12)+'%"></i><b>'+n+'</b></li>'}).join("");
  return testa("smile","Ciao "+esc(nome),"c7")+'<div class="riquadri">'+
  [["agenda",agenda.filter(function(v){return v.data===t}).length,"oggi","c1","cal"],["registro",fatte.length,"fatte","c2","check"],["gruppi",gruppi.length,"gruppi","c3","users"],["lista",fav.length,"preferiti","c4","heart"]].map(function(q){return '<a class="tile '+q[3]+'" href="#/'+q[0]+'">'+ic(q[4],"gigante")+'<b class="numero">'+q[1]+'</b><small>'+q[2]+'</small></a>'}).join("")+'</div>'+
  '<div class="due-pari"><div class="pannello '+TIPO[del.categoria][1]+'">'+ic(TIPO[del.categoria][0],"gigante")+'<small>Gioco del giorno</small><h2>'+esc(del.title)+'</h2><a class="btn" href="#/a/'+del.id+'">'+ic("play")+'Apri</a></div><div class="pannello bianco"><h2>Il tuo mix</h2><ul class="barre">'+barre+'</ul></div></div>'+
  '<section><h2>'+ic("cal")+'In programma</h2>'+tabella(prossime.map(function(x){return voce(x[0],x[1],true)}),"Agenda libera")+'</section>'+
  vetrina("timer","Visti di recente",recenti.map(att).filter(Boolean))+
  Object.keys(D.categorie).sort(function(a){return a==="feste"?-1:1}).map(function(k){return vetrina(TIPO[k][0],D.categorie[k][0],D.attivita.filter(function(a){return a.categoria===k}))}).join("")},
agenda:function(){var y=+mese.slice(0,4),m=+mese.slice(5),vuoti=(new Date(y,m-1,1).getDay()+6)%7,n=new Date(y,m,0).getDate(),celle=[];
  for(var i=-vuoti;i<Math.ceil((vuoti+n)/7)*7-vuoti;i++){var d=new Date(y,m-1,i+1),k=oggi(d),q=agenda.filter(function(v){return v.data===k});
    celle.push('<button data-giorno="'+k+'" aria-pressed="'+(k===giorno)+'" class="'+(k===oggi()?"oggi ":"")+(d.getMonth()!==m-1?"fuori":"")+'">'+d.getDate()+q.slice(0,3).map(function(v){var a=att(v.id);return a?'<i class="'+TIPO[a.categoria][1]+'"></i>':""}).join("")+'</button>')}
  return testa("cal","Agenda","c3")+'<div class="due-pari"><div><p class="azioni"><button class="tondo" data-mese="-1" aria-label="Mese precedente">'+ic("left")+'</button><strong>'+new Date(y,m-1,1).toLocaleDateString("it-IT",{month:"long",year:"numeric"})+'</strong><button class="tondo" data-mese="1" aria-label="Mese successivo">'+ic("right")+'</button></p><div class="calendario">'+["Lu","Ma","Me","Gi","Ve","Sa","Do"].map(function(x){return "<small>"+x+"</small>"}).join("")+celle.join("")+'</div></div><div class="pannello bianco"><h2>'+ita(giorno)+'</h2><form id="aggiungi" class="modulo">'+sel("id","Attività",D.attivita.map(function(a){return[a.id,a.title]}))+sel("gruppo","Gruppo",nomiGruppi())+'<button class="btn pieno">'+ic("plus")+'Aggiungi</button></form></div></div>'+tabella(agenda.map(function(v,i){return v.data===giorno?voce(v,i):""}).filter(Boolean),"Giornata libera")},
registro:function(){var r=agenda.map(function(v,i){return[v,i]}).filter(function(x){return x[0].data<=oggi()}).sort(function(x,y){return y[0].data.localeCompare(x[0].data)});
  return testa("book","Registro","c5")+tabella(r.map(function(x){return voce(x[0],x[1],true)}),"Ancora nessuna attività")+'<p class="azioni"><button class="btn" data-stampa>'+ic("print")+'Stampa</button></p>'},
gruppi:function(){var g=gruppi[gsel];
  return testa("users","Gruppi","c4")+'<div class="due-pari"><form id="nuovogruppo" class="modulo pannello bianco"><h2>'+ic("plus")+'Nuovo</h2><label>Nome<input name="nome" required maxlength="40"></label><label>Solo nomi di battesimo, uno per riga<textarea name="nomi" rows="5" required></textarea></label><button class="btn pieno">'+ic("check")+'Crea</button></form><div class="pannello bianco"><h2>'+ic("check")+'Appello</h2>'+
  (g?'<p class="azioni">'+gruppi.map(function(x,i){return '<button class="btn'+(i===gsel?" pieno":"")+'" data-gruppo-sel="'+i+'">'+esc(x.nome)+'</button>'}).join("")+'</p><label>Data <input type="date" id="dapp" value="'+dapp+'"></label><div class="appello">'+g.nomi.map(function(n,i){return '<label><input type="checkbox" data-presente="'+i+'"'+(((g.presenze||{})[dapp]||[]).includes(i)?" checked":"")+'><span>'+ic("user")+esc(n)+'</span></label>'}).join("")+'</div><p class="azioni"><button class="btn" data-stampa>'+ic("print")+'Stampa</button><button class="btn" data-elimina>'+ic("trash")+'Elimina</button></p>':'<div class="vuoto">'+ic("users","gigante")+'<p>Crea il primo gruppo</p></div>')+'</div></div>'},
attivita:function(){return testa("search","Cerca","c6")+'<p class="chips">'+[""].concat(Object.keys(D.categorie)).map(function(k){return '<button data-tipo="'+k+'" aria-pressed="'+(filtroTipo===k)+'" class="'+(k?TIPO[k][1]:"c7")+'">'+ic(k?TIPO[k][0]:"grid","gigante")+(k?D.categorie[k][0]:"Tutti")+'</button>'}).join("")+'</p><form id="filtri" class="filtri"><input name="q" type="search" placeholder="Gioco o materiale" aria-label="Cerca" value="'+esc(cercato)+'">'+sel("eta","Età",[["","tutte"]].concat(ETA))+sel("durata","Tempo",[["","tutto"],["15","15′"],["30","30′"],["60","1 ora"]])+sel("luogo","Spazio",[["","tutti"],["d","al chiuso"],["f","all'aperto"]])+'</form><p class="azioni"><strong id="quante"></strong><button class="btn" data-vista></button><button class="btn pieno" data-acaso>'+ic("dice")+'A caso</button></p><div id="ris"></div>'},
a:function(id){var a=att(id);if(!a)return null;recenti=[id].concat(recenti.filter(function(x){return x!==id})).slice(0,8);store("fj-recenti",recenti);var t=TIPO[a.categoria];
  var simili=D.attivita.filter(function(x){return x.categoria===a.categoria&&x.id!==id});
  return testa(t[0],esc(a.title),t[1])+'<div class="riquadri">'+[["smile",a.eta_min+"–"+a.eta_max,"anni"],["timer",a.durata+"′","durata"],["pin",luogo[a.luogo],"dove"],["users",a.gruppo,"gruppo"]].map(function(q){return '<div class="dato">'+ic(q[0],"gigante")+'<b>'+esc(q[1])+'</b><small>'+q[2]+'</small></div>'}).join("")+'</div>'+
  '<p class="azioni"><button class="btn" data-fav="'+id+'" aria-pressed="'+fav.includes(id)+'">'+ic("heart")+(fav.includes(id)?"Salvato":"Salva")+'</button><button class="btn" data-stampa>'+ic("print")+'Stampa</button><button class="btn pieno" data-timer="'+a.durata+'">'+ic("play")+'Timer</button></p>'+
  '<div class="due-pari"><div class="pannello bianco"><h2>'+ic("list")+'Come si fa</h2><ol class="passi">'+a.passi.map(function(p){return "<li>"+esc(p)+"</li>"}).join("")+'</ol></div><div><div class="pannello bianco"><h2>'+ic("scissors")+'Materiali</h2><p>'+esc(a.materiali)+'</p>'+(a.variante?'<h2>'+ic("bulb")+'Variante</h2><p>'+esc(a.variante)+'</p>':"")+'</div>'+
  '<form id="metti" data-id="'+id+'" class="modulo pannello bianco"><h2>'+ic("cal")+'In agenda</h2><label>Giorno<input type="date" name="data" value="'+oggi()+'" required></label>'+sel("gruppo","Gruppo",nomiGruppi())+'<button class="btn pieno">'+ic("plus")+'Aggiungi</button><span role="status" class="esito"></span></form>'+
  '<form id="incartella" data-id="'+id+'" class="modulo pannello bianco"><h2>'+ic("folder")+'In cartella</h2>'+sel("c","Cartella",cartelle.map(function(c,i){return[i,c.nome]}).concat([["","Nuova…"]]))+'<label>Nome, se nuova<input name="nuova" maxlength="30"></label><button class="btn pieno">'+ic("plus")+'Metti</button><span role="status" class="esito"></span></form></div></div>'+vetrina(t[0],"Simili",simili)},
cartelle:function(id){var l=tutteCartelle();if(id){var c=l.find(function(x){return x.id===id});if(!c)return null;var g=c.ids.map(att).filter(Boolean);
    return testa(c.icona,esc(c.nome),"c2")+'<p class="azioni"><a class="btn" href="#/cartelle">'+ic("left")+'Cartelle</a>'+(c.mia!==undefined?'<button class="btn" data-via-cartella="'+c.mia+'">'+ic("trash")+'Elimina</button>':'')+'</p>'+(g.length?griglia(g):'<div class="vuoto">'+ic("folder","gigante")+'<p>Cartella vuota</p></div>')}
  return testa("folder","Cartelle","c2")+'<div class="cartelle">'+l.map(folder).join("")+'</div><form id="nuovacartella" class="filtri"><input name="nome" placeholder="Nome nuova cartella" aria-label="Nome nuova cartella" maxlength="30" required><button class="btn pieno">'+ic("plus")+'Crea</button></form>'},
giornata:function(){return testa("route","Giornata","c1")+'<form id="piano" class="filtri pannello bianco">'+sel("eta","Età",ETA)+sel("min","Tempo",[["60","1 ora"],["120","2 ore"],["180","3 ore"]])+sel("luogo","Spazio",[["d","al chiuso"],["f","all'aperto"],["","entrambi"]])+'<button class="btn pieno">'+ic("wand")+'Crea</button></form><div id="scaletta"></div>'},
percorsi:function(id){if(!id)return testa("flag","Percorsi","c3")+'<div class="griglia">'+D.percorsi.map(function(p,i){return tile("#/percorsi/"+p.id,"route","c"+(i%6+1),p.title,p.durata_totale)}).join("")+'</div>';
  var p=D.percorsi.find(function(x){return x.id===id});return p&&testa("flag",esc(p.title),"c3")+'<ol class="linea">'+p.tappe.map(function(t){var a=att(t.id);return '<li><span class="'+TIPO[a.categoria][1]+'">'+ic(TIPO[a.categoria][0])+'</span><div><small>'+esc(t.quando)+' · '+esc(t.nota)+'</small><a href="#/a/'+a.id+'">'+esc(a.title)+'</a></div></li>'}).join("")+'</ol><p><button class="btn" data-stampa>'+ic("print")+'Stampa</button></p>'},
schede:function(id){var tutte=D.schede.concat(mie);if(!id)return testa("file","Schede","c2")+'<div class="griglia">'+tutte.map(function(s,i){return tile("#/schede/"+s.id,s.mia?"wand":"file","c"+(i%6+1),s.title,s.mia?"creata da te":"pronta")}).join("")+tile("#/ia","plus","c7","Nuova con IA")+'</div>';
  var s=tutte.find(function(x){return x.id===id});return s&&testa("file",esc(s.title),"c2")+'<p class="azioni"><button class="btn pieno" data-stampa>'+ic("print")+'Stampa</button>'+(s.mia?'<button class="btn" data-via-scheda="'+s.id+'">'+ic("trash")+'Elimina</button>':'')+'</p><pre class="foglio">'+esc(s.testo)+'</pre>'},
ia:function(){var k=store("fj-openai")||{};return testa("wand","Schede IA","c6")+'<div class="due-pari"><form id="genera" class="modulo pannello bianco">'+sel("tipo","Cosa",[["scheda di gioco","Scheda gioco"],["scheda da stampare per bambini","Scheda da stampare"],["quiz a squadre con soluzioni","Quiz"],["caccia al tesoro con indizi","Caccia al tesoro"],["storia animata con ruoli","Storia"],["laboratorio creativo","Laboratorio"]])+'<label>Tema<input name="tema" required maxlength="120" placeholder="es. i pirati"></label>'+sel("eta","Età",[["6–8","6–8"],["4–5","4–5"],["9–11","9–11"],["12–14","12–14"]])+sel("min","Tempo",[["30","30′"],["15","15′"],["60","1 ora"]])+sel("luogo","Spazio",[["al chiuso","al chiuso"],["all'aperto","all'aperto"]])+'<p class="azioni"><button class="btn pieno" name="modo" value="api">'+ic("wand")+'Genera</button><button class="btn" name="modo" value="copia">'+ic("copy")+'Copia per ChatGPT</button></p><a href="https://chatgpt.com/" target="_blank" rel="noopener">Apri ChatGPT</a><p id="statoia" role="status"></p></form>'+
  '<div class="pannello bianco"><h2>'+ic("file")+'Risultato</h2><input id="titolo" aria-label="Titolo" placeholder="Titolo" value="'+esc(bozza.titolo)+'"><textarea id="bozza" rows="18" aria-label="Testo della scheda" placeholder="Qui compare la scheda. Puoi anche incollarla da ChatGPT.">'+esc(bozza.testo)+'</textarea><p class="azioni"><button class="btn pieno" data-salva-scheda>'+ic("check")+'Salva</button></p></div></div>'+
  '<details class="pannello bianco"'+(k.chiave?"":" open")+'><summary>'+ic("key")+'Chiave OpenAI</summary><p>Serve una tua chiave API, a pagamento presso OpenAI. Resta in questo browser e viene cancellata quando esci. Non usarla su computer condivisi. Non scrivere nomi o dati dei ragazzi.</p><form id="chiaveia" class="filtri"><input name="chiave" type="password" autocomplete="off" placeholder="sk-…" aria-label="Chiave API" value="'+esc(k.chiave||"")+'"><button class="btn">'+ic("search")+'Carica modelli</button>'+sel("modello","Modello",(modelli.length?modelli:k.modello?[k.modello]:[]).map(function(m){return[m,m]}),k.modello)+'<button type="button" class="btn" data-via-chiave>'+ic("trash")+'Rimuovi</button></form></details>'},
strumenti:function(){return testa("dice","Strumenti","c5")+'<div class="strumenti">'+
  '<div class="pannello c1">'+ic("timer","gigante")+'<h2>Timer</h2><p class="azioni">'+[1,3,5,10,15].map(function(m){return '<button class="btn" data-timer="'+m+'">'+m+'′</button>'}).join("")+'</p></div>'+
  '<div class="pannello c3">'+ic("play","gigante")+'<h2>Cronometro</h2><p class="numero" id="crono">0.0</p><p class="azioni"><button class="btn" data-crono>Via / stop</button></p></div>'+
  '<div class="pannello c2">'+ic("dice","gigante")+'<h2>Dado</h2><p class="numero" id="dado">–</p><p class="azioni">'+[6,12,20].map(function(n){return '<button class="btn" data-dado="'+n+'">d'+n+'</button>'}).join("")+'</p></div>'+
  '<div class="pannello c4">'+ic("star","gigante")+'<h2>Lettera a caso</h2><p class="numero" id="lettera">–</p><p class="azioni"><button class="btn" data-lettera>Estrai</button></p></div>'+
  '<div class="pannello c6">'+ic("trophy","gigante")+'<h2>Punti</h2><div class="punti">'+[0,1].map(function(i){return '<div><p class="numero" id="p'+i+'">'+punti[i]+'</p><button class="btn" data-punto="'+i+',-1">−</button> <button class="btn" data-punto="'+i+',1">+</button></div>'}).join("")+'</div></div>'+
  '<div class="pannello bianco doppio">'+ic("users","gigante")+'<h2>Squadre e sorteggio</h2><textarea id="nomi" rows="5" placeholder="Un nome per riga" aria-label="Nomi"></textarea><p class="azioni">'+sel("ns","Squadre",[["2","2"],["3","3"],["4","4"],["5","5"],["6","6"]])+'<button class="btn pieno" data-squadre>'+ic("users")+'Forma</button><button class="btn" data-sorteggio>'+ic("dice")+'Estrai uno</button></p><div class="riquadri" id="squadre"></div></div></div>'},
guide:function(id){if(!id)return testa("bulb","Guide","c1")+'<div class="griglia">'+D.guide.map(function(g,i){return tile("#/guide/"+g.id,["chat","shield","users","check"][i%4],"c"+(i%6+1),g.title,g.sommario)}).join("")+'</div>';
  var g=D.guide.find(function(x){return x.id===id});return g&&testa("bulb",esc(g.title),"c1")+'<div class="pannello bianco testo">'+esc(g.testo)+'</div>'},
lista:function(){var l=fav.map(att).filter(Boolean);return testa("heart","Preferiti","c4")+(l.length?griglia(l):'<div class="vuoto">'+ic("heart","gigante")+'<p>Salva un gioco</p><a class="btn pieno" href="#/attivita">'+ic("search")+'Cerca</a></div>')},
profilo:function(){return testa("user","Profilo","c4")+'<div class="due-pari"><form id="profilo" class="modulo pannello bianco"><h2>'+ic("smile")+'Nome</h2><label>Il tuo nome<input name="nome" value="'+esc(store("fj-nome")||"")+'" maxlength="30" required></label><button class="btn pieno">'+ic("check")+'Salva</button></form><div class="pannello bianco"><h2>'+ic("shield")+'I tuoi dati</h2><p>Restano solo in questo browser.</p><p class="azioni"><button class="btn" data-backup>'+ic("download")+'Backup</button><label class="btn">'+ic("upload")+'Ripristina<input type="file" id="carica" accept=".json" hidden></label><button class="btn" data-cancella>'+ic("trash")+'Cancella</button></p><p id="esito" role="status"></p></div></div>'+tile(B.base+"prezzi/","card","c2","Piani")}
};
var DATI=["fj-agenda","fj-gruppi","fj-lista","fj-cartelle","fj-mieschede"];

function filtra(){var f=$("filtri"),q=f.q.value.trim().toLowerCase(),eta=+f.eta.value,dur=+f.durata.value,l=f.luogo.value,k=ordine[0];cercato=f.q.value;
  var r=D.attivita.filter(function(a){return (!q||(a.title+" "+a.sommario+" "+a.materiali).toLowerCase().includes(q))&&(!filtroTipo||a.categoria===filtroTipo)&&adatta(a,eta,l)&&(!dur||a.durata<=dur)});
  r.sort(function(a,b){return (typeof a[k]==="number"?a[k]-b[k]:String(a[k]).localeCompare(String(b[k])))*ordine[1]});
  var th=[["title","Attività"],["categoria","Tipo"],["eta_min","Età"],["durata","Minuti"],["luogo","Dove"]].map(function(c){return '<th><button data-ordina="'+c[0]+'">'+c[1]+(k===c[0]?(ordine[1]>0?" ↑":" ↓"):"")+'</button></th>'}).join("");
  $("ris").innerHTML=!r.length?'<div class="vuoto">'+ic("search","gigante")+'<p>Nessun risultato</p></div>':vista==="schede"?griglia(r):'<div class="scorri"><table><tr>'+th+'</tr>'+r.map(function(a){return '<tr><td><a href="#/a/'+a.id+'">'+esc(a.title)+'</a></td><td><span class="eti '+TIPO[a.categoria][1]+'">'+ic(TIPO[a.categoria][0])+D.categorie[a.categoria][0]+'</span></td><td>'+a.eta_min+'–'+a.eta_max+'</td><td>'+a.durata+'</td><td>'+ic(a.luogo==="d"?"home":a.luogo==="f"?"sun":"pin")+' '+luogo[a.luogo]+'</td></tr>'}).join("")+'</table></div>';
  main.querySelector("[data-vista]").innerHTML=vista==="schede"?ic("list")+"Tabella":ic("grid")+"Schede";$("quante").textContent=r.length+" giochi"}
function scaletta(){var el=$("scaletta");if(!el||!giornata)return;var t=0;
  el.innerHTML=giornata.l.length?'<h2>'+giornata.tot+' minuti</h2><ol class="linea">'+giornata.l.map(function(a){var s=t;t+=a.durata;return '<li><span class="'+TIPO[a.categoria][1]+'">'+ic(TIPO[a.categoria][0])+'</span><div><small>da '+s+'′ · '+a.durata+'′ · '+esc(a.materiali)+'</small><a href="#/a/'+a.id+'">'+esc(a.title)+'</a></div></li>'}).join("")+'</ol><button class="btn" data-stampa>'+ic("print")+'Stampa</button>':'<div class="vuoto">'+ic("route","gigante")+'<p>Cambia spazio o età</p></div>'}
function disegna(){
  var p=location.hash.replace(/^#\/?/,"").split("/"),v=viste.hasOwnProperty(p[0])?viste[p[0]]:viste[""],h=v(p[1]);
  clearInterval(crono);crono=null;
  main.innerHTML=h||'<h1>Pagina non trovata</h1><a class="btn" href="#/">Bacheca</a>';
  $("menu").classList.remove("aperto");
  $("menu").innerHTML=SEZ.map(function(g){return '<small>'+g[0]+'</small>'+g[1].map(function(n){return '<a href="#/'+n[0]+'"'+(p[0]===n[0]?' aria-current="page"':'')+'>'+ic(n[1])+n[2]+'</a>'}).join("")}).join("");
  if(p[0]==="attivita")filtra();if(p[0]==="giornata")scaletta();
}
$("tutto").innerHTML=SEZ.reduce(function(l,g){return l.concat(g[1])},[]).map(function(n){return '<a class="'+n[3]+'" href="#/'+n[0]+'">'+ic(n[1],"gigante")+'<b>'+n[2]+'</b></a>'}).join("");
function ridisegna(){var y=scrollY;disegna();scrollTo(0,y)}
function esito(f,t){f.querySelector(".esito").textContent=t}

async function openai(path,chiave,corpo){
  var r=await fetch("https://api.openai.com/v1/"+path,{method:corpo?"POST":"GET",headers:{"Authorization":"Bearer "+chiave,"Content-Type":"application/json"},body:corpo&&JSON.stringify(corpo)});
  var j=await r.json().catch(function(){return{}});if(!r.ok)throw new Error(r.status===401?"Chiave non valida":(j.error&&j.error.message)||"Errore "+r.status);return j}
function richiesta(f){return "Sei un educatore esperto. Scrivi in italiano una "+f.tipo.value+" sul tema \""+f.tema.value+"\", per età "+f.eta.value+", durata "+f.min.value+" minuti, "+f.luogo.value+". Testo semplice senza markdown né emoji, con: titolo, materiali, svolgimento a passi numerati, variante inclusiva, attenzioni di sicurezza."}
async function genera(f,modo){
  var st=$("statoia"),k=store("fj-openai")||{};bozza.titolo=f.tema.value;$("titolo").value=bozza.titolo;
  if(modo==="copia"){var t=richiesta(f);try{await navigator.clipboard.writeText(t);st.textContent="Copiata: incollala in ChatGPT, poi riporta qui il risultato."}catch(e){$("bozza").value=t;st.textContent="Copia il testo a destra."}return}
  if(!k.chiave||!k.modello){st.textContent="Inserisci la chiave e scegli il modello qui sotto, oppure usa Copia per ChatGPT.";return}
  st.textContent="Sto scrivendo…";
  try{var j=await openai("responses",k.chiave,{model:k.modello,input:richiesta(f),store:false});
    var testo=(j.output||[]).flatMap(function(o){return o.content||[]}).filter(function(c){return c.type==="output_text"}).map(function(c){return c.text}).join("\n");
    if(!testo)throw new Error("Risposta vuota: prova un altro modello");
    bozza.testo=testo;if($("bozza"))$("bozza").value=testo;st.textContent="Fatto. Rileggila prima di usarla."}
  catch(e){st.textContent=e.message}}

main.addEventListener("input",function(e){var t=e.target,d=t.dataset;if(t.closest("#filtri"))filtra();if(d.nota){agenda[d.nota].nota=t.value;store("fj-agenda",agenda)}if(t.id==="bozza")bozza.testo=t.value;if(t.id==="titolo")bozza.titolo=t.value});
main.addEventListener("change",function(e){var t=e.target,d=t.dataset;
  if(d.fatta){agenda[d.fatta].fatta=t.checked;store("fj-agenda",agenda)}
  if(t.id==="dapp"){dapp=t.value||oggi();ridisegna()}
  if(d.presente){var g=gruppi[gsel];g.presenze=g.presenze||{};var l=(g.presenze[dapp]||[]).filter(function(i){return i!==+d.presente});if(t.checked)l.push(+d.presente);g.presenze[dapp]=l;store("fj-gruppi",gruppi)}
  if(t.name==="modello"){var k=store("fj-openai")||{};k.modello=t.value;store("fj-openai",k)}
  if(t.id==="carica"&&t.files[0])t.files[0].text().then(function(x){var o=JSON.parse(x);if(!Array.isArray(o["fj-agenda"]))throw 0;DATI.forEach(function(k){if(Array.isArray(o[k]))store(k,o[k])});location.reload()}).catch(function(){$("esito").textContent="Il file non è un backup valido."});
});
main.addEventListener("submit",function(e){e.preventDefault();var f=e.target,el=f.elements;
  if(f.id==="piano"){giornata=monta(+el.eta.value,+el.min.value,el.luogo.value);scaletta()}
  if(f.id==="metti"){agenda.push({id:f.dataset.id,data:el.data.value,gruppo:el.gruppo.value});store("fj-agenda",agenda);giorno=el.data.value;mese=giorno.slice(0,7);esito(f,"Messa in agenda")}
  if(f.id==="aggiungi"){agenda.push({id:el.id.value,data:giorno,gruppo:el.gruppo.value});store("fj-agenda",agenda);ridisegna()}
  if(f.id==="incartella"){var i=el.c.value;if(i===""){var n=el.nuova.value.trim();if(!n)return esito(f,"Scrivi un nome");i=cartelle.push({nome:n,ids:[]})-1}var c=cartelle[i];if(!c.ids.includes(f.dataset.id))c.ids.push(f.dataset.id);store("fj-cartelle",cartelle);var msg="In "+c.nome;ridisegna();esito($("incartella"),msg)}
  if(f.id==="nuovacartella"){if(el.nome.value.trim()){cartelle.push({nome:el.nome.value.trim(),ids:[]});store("fj-cartelle",cartelle);ridisegna()}}
  if(f.id==="nuovogruppo"){var l=el.nomi.value.split("\n").map(function(x){return x.trim()}).filter(Boolean);if(l.length){gsel=gruppi.push({nome:el.nome.value.trim(),nomi:l,presenze:{}})-1;store("fj-gruppi",gruppi);ridisegna()}}
  if(f.id==="profilo"){store("fj-nome",el.nome.value.trim());location.reload()}
  if(f.id==="genera")genera(el,e.submitter&&e.submitter.value);
  if(f.id==="chiaveia"){var chiave=el.chiave.value.trim();if(!chiave)return;openai("models",chiave).then(function(j){
      modelli=j.data.map(function(m){return m.id}).filter(function(m){return /^gpt-/.test(m)&&!/audio|realtime|image|tts|transcribe|search|instruct|embed|codex/.test(m)}).sort().reverse();
      var vecchio=(store("fj-openai")||{}).modello;store("fj-openai",{chiave:chiave,modello:modelli.includes(vecchio)?vecchio:modelli.find(function(m){return /mini/.test(m)})||modelli[0]});ridisegna()})
    .catch(function(x){$("statoia").textContent=x.message})}
});
var orologio=document.createElement("button");orologio.id="orologio";orologio.hidden=true;document.body.appendChild(orologio);
orologio.onclick=function(){clearInterval(timer);orologio.hidden=true};
function tic(){var s=Math.max(0,Math.round((resta-Date.now())/1000));orologio.textContent=s?Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+" · ferma":"Tempo! Chiudi";if(!s)clearInterval(timer)}
main.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var d=b.dataset;
  if("stampa" in d)print();
  if(d.giorno){giorno=d.giorno;mese=giorno.slice(0,7);ridisegna()}
  if(d.mese){var x=new Date(+mese.slice(0,4),+mese.slice(5)-1+ +d.mese,1);giorno=oggi(x);mese=giorno.slice(0,7);ridisegna()}
  if(d.togli){agenda.splice(+d.togli,1);store("fj-agenda",agenda);ridisegna()}
  if(d.tipo!==undefined){filtroTipo=d.tipo;main.querySelectorAll("[data-tipo]").forEach(function(c){c.setAttribute("aria-pressed",c===b)});filtra()}
  if(d.ordina){ordine=[d.ordina,ordine[0]===d.ordina?-ordine[1]:1];filtra()}
  if("vista" in d){vista=vista==="schede"?"tabella":"schede";filtra()}
  if("acaso" in d)location.hash="#/a/"+caso(D.attivita.filter(function(a){return !filtroTipo||a.categoria===filtroTipo})).id;
  if(d.fav){fav=fav.includes(d.fav)?fav.filter(function(x){return x!==d.fav}):fav.concat(d.fav);store("fj-lista",fav);ridisegna()}
  if(d.gruppoSel){gsel=+d.gruppoSel;ridisegna()}
  if("elimina" in d&&confirm("Eliminare il gruppo?")){gruppi.splice(gsel,1);gsel=0;store("fj-gruppi",gruppi);ridisegna()}
  if(d.viaCartella&&confirm("Eliminare la cartella?")){cartelle.splice(+d.viaCartella,1);store("fj-cartelle",cartelle);location.hash="#/cartelle"}
  if(d.viaScheda&&confirm("Eliminare la scheda?")){mie=mie.filter(function(s){return s.id!==d.viaScheda});store("fj-mieschede",mie);location.hash="#/schede"}
  if("salvaScheda" in d){var testo=$("bozza").value.trim();if(!testo)return;var s={id:"mia"+Date.now(),title:$("titolo").value.trim()||"Scheda",testo:testo,mia:true};mie.push(s);store("fj-mieschede",mie);location.hash="#/schede/"+s.id}
  if("viaChiave" in d){localStorage.removeItem("fj-openai");modelli=[];ridisegna()}
  if(d.timer){clearInterval(timer);resta=Date.now()+d.timer*60000;orologio.hidden=false;tic();timer=setInterval(tic,500)}
  if("crono" in d){if(crono){clearInterval(crono);crono=null}else{var t0=Date.now();crono=setInterval(function(){$("crono").textContent=((Date.now()-t0)/1000).toFixed(1)},100)}}
  if(d.dado)$("dado").textContent=1+Math.floor(Math.random()*d.dado);
  if("lettera" in d)$("lettera").textContent=caso("ABCDEFGILMNOPRSTUVZ".split(""));
  if("squadre" in d||"sorteggio" in d){var n=$("nomi").value.split("\n").map(function(x){return x.trim()}).filter(Boolean),k=+main.querySelector("[name=ns]").value;
    if(!n.length){$("squadre").innerHTML="<p>Scrivi almeno un nome.</p>";return}
    if("sorteggio" in d){$("squadre").innerHTML='<div class="dato">'+ic("star","gigante")+'<b>'+esc(caso(n))+'</b></div>';return}
    for(var i=n.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),z=n[i];n[i]=n[j];n[j]=z}
    $("squadre").innerHTML=Array.from({length:k},function(_,s){return '<div class="dato"><small>Squadra '+(s+1)+'</small>'+n.filter(function(_,i){return i%k===s}).map(esc).join("<br>")+'</div>'}).join("")}
  if(d.punto){var q=d.punto.split(",");punti[q[0]]=Math.max(0,punti[q[0]]+ +q[1]);$("p"+q[0]).textContent=punti[q[0]]}
});
$("cercaglobale").onsubmit=function(e){e.preventDefault();cercato=this.querySelector("input").value;filtroTipo="";if(location.hash==="#/attivita")disegna();else location.hash="#/attivita"};
addEventListener("hashchange",function(){disegna();scrollTo(0,0)});
disegna();
})();
