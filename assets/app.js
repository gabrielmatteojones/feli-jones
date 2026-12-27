(async function(){
var base=document.body.dataset.base,main=document.getElementById("main"),sch=document.getElementById("scheda"),gio=document.getElementById("gioco"),q=document.getElementById("q");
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
var A={},S={},C={};D.attivita.forEach(function(a){A[a.id]=a});D.schede.forEach(function(s){S[s.id]=s});D.cartelle.forEach(function(c){C[c.id]=c});
var lista=leggi("fj-lista",[]),eta=0,genere="",ultimo=null,eroe=0,giro=null;
var ETA=[[0,"Tutte le età"],[4,"3–5"],[8,"6–10"],[12,"11–14"]];
var TOP=["caccia-al-tesoro-a-indizi","lupus-in-fabula","bandiera-genovese","mimo-a-squadre","cluedo-dal-vivo","scalpo","lanterne-di-carta","olimpiadi-strampalate","serata-talent","slime-di-amido"];
var EVID=["caccia-al-tesoro-a-indizi","lupus-in-fabula","lanterne-di-carta","olimpiadi-strampalate","il-murale-collettivo"].filter(function(i){return A[i]});
function adatta(x){return !eta||(x.eta_min<=eta+1&&x.eta_max>=eta-1)}
function tipo(t){return D.attivita.filter(function(a){return a.tipo===t&&adatta(a)})}

// Locandina: la foto se c'è, altrimenti il riquadro che dice quale file manca.
function foto(cartella,id){var n="/assets/img/"+cartella+"/"+id+".";return (window.FOTO||[]).find(function(f){return f.indexOf(n)>-1})}
function locandina(x,scheda){var f=foto(scheda?"schede":"attivita",x.id);
  return '<span class="loc '+(scheda?"foglio":"c-"+x.categoria)+(f?" con":"")+'">'+(f?'<img src="'+esc(f)+'" alt="" loading="lazy">':'<span class="manca">'+ic("camera")+'Immagine mancante<i>'+x.id+'.jpg</i></span>')+
   '<span class="bollo">'+ic(scheda?"file":SEGNI[x.categoria])+'</span><strong>'+esc(x.title)+'</strong></span>'}
function cuore(id){var s=lista.indexOf(id)>-1;return '<button class="tondo'+(s?" si":"")+'" data-lista="'+id+'" aria-pressed="'+s+'" aria-label="'+(s?"Togli dalla mia lista":"Aggiungi alla mia lista")+'">'+ic(s?"check":"plus")+'</button>'}
function carta(x){var s=!!S[x.id];
  return '<article class="carta"><a href="#/'+(s?"s":"g")+'/'+x.id+'" aria-label="'+esc(x.title)+'">'+locandina(x,s)+'</a><div class="sotto">'+
   (s?'<button class="tondo pieno" data-pdf="'+x.id+'" aria-label="Scarica PDF">'+ic("download")+'</button>':'<button class="tondo pieno" data-gioca="'+x.id+'" aria-label="Gioca">'+ic("play")+'</button>')+cuore(x.id)+
   '<small>'+x.eta_min+'–'+x.eta_max+' anni'+(s?"":" · "+x.durata+"′")+'</small></div></article>'}
function fila(titolo,v,extra){if(!v.length)return "";
  return '<section class="fila '+(extra||"")+'"><h2>'+titolo+'</h2><div class="giostra"><button class="freccia sx" data-gira="-1" aria-label="Indietro">'+ic("left")+'</button><div class="binario">'+
   (extra==="top"?v.map(function(x,i){return '<div class="numero"><b>'+(i+1)+'</b>'+carta(x)+'</div>'}).join(""):v.map(carta).join(""))+
   '</div><button class="freccia dx" data-gira="1" aria-label="Avanti">'+ic("right")+'</button></div></section>'}
function chips(){return '<div class="chips" role="group" aria-label="Età">'+ETA.map(function(e){return '<button data-eta="'+e[0]+'" aria-pressed="'+(eta===e[0])+'">'+e[1]+'</button>'}).join("")+'</div>'}
function collezioni(){return '<section class="fila"><h2>Cartelle</h2><div class="giostra"><button class="freccia sx" data-gira="-1" aria-label="Indietro">'+ic("left")+'</button><div class="binario">'+
  D.cartelle.map(function(c,i){return '<a class="cartella t'+i%5+'" href="#/c/'+c.id+'">'+ic(c.icona,"xl")+'<b>'+esc(c.nome)+'</b><small>'+c.ids.length+'</small></a>'}).join("")+
  '</div><button class="freccia dx" data-gira="1" aria-label="Avanti">'+ic("right")+'</button></div></section>'}
function cartellone(){var a=A[EVID[eroe%EVID.length]],f=foto("attivita",a.id);
  return '<div class="cartellone c-'+a.categoria+'"><div class="testo"><span class="etichetta">'+ic(SEGNI[a.categoria])+esc(D.categorie[a.categoria][0])+'</span><h1>'+esc(a.title)+'</h1><p>'+esc(a.sommario)+'</p><p class="dati">'+dati(a)+'</p><div class="azioni"><button class="b giallo" data-gioca="'+a.id+'">'+ic("play")+'Gioca</button><a class="b" href="#/g/'+a.id+'">'+ic("list")+'Scopri</a><button class="b" data-caso>'+ic("dice")+'Sorprendimi</button></div></div>'+
   '<a class="vetrina" href="#/g/'+a.id+'">'+(f?'<img src="'+esc(f)+'" alt="">':'<span class="manca">'+ic("camera","xl")+'Immagine mancante<i>'+a.id+'.jpg</i></span>')+'</a>'+
   '<div class="punti">'+EVID.map(function(x,i){return '<button data-eroe="'+i+'" aria-label="In evidenza '+(i+1)+'" aria-pressed="'+(i===eroe%EVID.length)+'"></button>'}).join("")+'</div></div>'}
function dati(a){return '<span>'+ic("smile")+a.eta_min+'–'+a.eta_max+' anni</span><span>'+ic("timer")+a.durata+' min</span><span>'+ic("users")+esc(a.gruppo)+'</span><span>'+ic("pin")+LUOGO[a.luogo]+'</span>'}
function griglia(titolo,v){return '<div class="testata"><h1>'+titolo+'</h1>'+chips()+'</div>'+(v.length?'<div class="griglia">'+v.map(carta).join("")+'</div>':'<p class="attesa">Niente qui, per ora.</p>')}
function generi(t){var v=tipo(t),g=Object.keys(D.categorie).filter(function(k){return v.some(function(a){return a.categoria===k})});
  if(g.indexOf(genere)<0)genere="";
  return griglia(t==="gioco"?"Giochi":"Attività",v.filter(function(a){return !genere||a.categoria===genere})).replace('<div class="griglia','<div class="chips generi"><button data-genere="" aria-pressed="'+!genere+'">Tutto</button>'+g.map(function(k){return '<button class="c-'+k+'" data-genere="'+k+'" aria-pressed="'+(genere===k)+'">'+ic(SEGNI[k])+esc(D.categorie[k][0])+'</button>'}).join("")+'</div><div class="griglia')}

var viste={
 "":function(){var v=D.attivita.filter(adatta),cat=function(k){return v.filter(function(a){return a.categoria===k})};
   return cartellone()+chips()+fila("La mia lista",lista.map(function(i){return A[i]||S[i]}).filter(Boolean))+fila("I 10 più amati",TOP.map(function(i){return A[i]}).filter(function(a){return a&&adatta(a)}),"top")+
   fila("Si corre",cat("fuori"))+collezioni()+fila("Quando piove",cat("dentro"))+fila("Schede da stampare",D.schede.filter(adatta))+fila("Laboratori",cat("lab"))+fila("Rompighiaccio",cat("rompi"))+fila("Grandi giochi e serate",cat("grandi"))+fila("Feste",cat("feste"))},
 giochi:function(){return generi("gioco")},
 attivita:function(){return generi("attivita")},
 schede:function(){return griglia("Schede",D.schede.filter(adatta))},
 lista:function(){return griglia("La mia lista",lista.map(function(i){return A[i]||S[i]}).filter(function(x){return x&&adatta(x)}))},
 c:function(id){var c=C[id];return c?griglia(esc(c.nome),c.ids.map(function(i){return A[i]}).filter(function(a){return a&&adatta(a)})):viste[""]()}
};
function disegna(vista,id){ultimo=[vista,id];main.innerHTML=(viste[vista]||viste[""])(id);
  document.querySelectorAll("#nav a").forEach(function(a){a.toggleAttribute("aria-current",a.dataset.v===(viste[vista]?vista:""))});frecce()}
function cercaTesto(){var t=q.value.trim().toLowerCase();if(!t){disegna.apply(null,ultimo);return}
  var v=D.attivita.concat(D.schede).filter(function(x){return (x.title+" "+x.sommario+" "+(x.materiali||"")+" "+(x.categoria?D.categorie[x.categoria][0]:"scheda")).toLowerCase().indexOf(t)>-1&&adatta(x)});
  main.innerHTML=griglia("“"+esc(q.value.trim())+"”",v)}

// Scheda di dettaglio
var pagine=[],aperta=null,ritorno=null;
function canvasScheda(s){return FJPDF.pagine({titolo:s.title,testo:s.testo.replace(/^ +/gm,function(m){return "\u00a0".repeat(m.length)}),tema:["festa","natura","mare","spazio","pirati"][D.schede.indexOf(s)%5],illustrazione:false,mono:/   /.test(s.testo)})}
function canvasGioco(a){return FJPDF.pagine({titolo:a.title,tema:{rompi:"festa",fuori:"natura",dentro:"mare",lab:"festa",grandi:"pirati",feste:"spazio"}[a.categoria],illustrazione:false,
  testo:"IN BREVE\n"+a.eta_min+"–"+a.eta_max+" anni · "+a.durata+" minuti · "+a.gruppo+"\n\nMATERIALI\n"+a.materiali+"\n\nCOME SI FA\n"+a.passi.map(function(p,i){return (i+1)+". "+p}).join("\n")+"\n\nVARIANTE\n"+a.variante})}
async function scarica(id){try{await document.fonts.load("700 72px Fredoka");await document.fonts.load("500 31px Nunito")}catch(e){}
  var x=S[id]||A[id],blob=FJPDF.pdf(S[id]?canvasScheda(x):canvasGioco(x)),l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download=x.title.replace(/[\\/:*?"<>|]/g," ")+".pdf";document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(l.href)},4000)}
function dettaglio(id){var s=S[id],x=s||A[id];if(!x){location.hash="#/";return}
  var f=foto(s?"schede":"attivita",id),simili=(s?D.schede:D.attivita).filter(function(y){return y.id!==id&&(s||y.categoria===x.categoria)}).slice(0,4);
  sch.innerHTML='<div class="finestra"><button class="tondo chiudi" data-chiudi aria-label="Chiudi">'+ic("close")+'</button><div class="copertina '+(s?"foglio":"c-"+x.categoria)+'">'+(f?'<img src="'+esc(f)+'" alt="">':'<span class="manca">'+ic("camera","xl")+'Immagine mancante<i>'+id+'.jpg</i></span>')+'<h2>'+esc(x.title)+'</h2></div><div class="dentro"><div class="azioni">'+
    (s?'':'<button class="b giallo" data-gioca="'+id+'">'+ic("play")+'Gioca</button>')+'<button class="b'+(s?" giallo":"")+'" data-pdf="'+id+'">'+ic("download")+'Scarica PDF</button>'+cuore(id)+'</div>'+
    '<p class="sommario">'+esc(x.sommario)+'</p>'+(s?'<div id="pagine"></div>':'<p class="dati">'+dati(x)+'</p><h3>'+ic("bulb")+'Serve</h3><p>'+esc(x.materiali)+'</p><h3>'+ic("list")+'Come si fa</h3><ol>'+x.passi.map(function(p){return '<li>'+esc(p)+'</li>'}).join("")+'</ol><h3>'+ic("star")+'Variante</h3><p>'+esc(x.variante)+'</p>')+
    '<h3>Simili</h3><div class="griglia simili">'+simili.map(carta).join("")+'</div></div></div>';
  if(s){var mostra=function(){var v=document.getElementById("pagine");if(v&&aperta===id)v.replaceChildren.apply(v,canvasScheda(s))};mostra();if(document.fonts)document.fonts.load("700 72px Fredoka").then(mostra,function(){})}
  sch.hidden=false;sch.scrollTop=0;sch.querySelector("[data-chiudi]").focus()}

// Modalità gioco: un passo alla volta, con il timer
var partita=null,tic=null;
function gioca(id){var a=A[id];partita={a:a,i:-1,resto:a.durata*60,fine:0};clearInterval(tic);tic=null;gio.hidden=false;document.body.classList.add("fermo");passo()}
function orologio(s){return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function passo(){var p=partita,a=p.a,n=a.passi.length,i=p.i;
  var corpo=i<0?'<h3>Prepara</h3><p>'+esc(a.materiali)+'</p>':i<n?'<h3>Passo '+(i+1)+'</h3><p>'+esc(a.passi[i])+'</p>':'<h3>Fatto!</h3><p>'+esc(a.variante)+'</p>';
  gio.className="c-"+a.categoria+(i>=n?" festa":"");
  gio.innerHTML=(i>=n?'<div class="coriandoli" aria-hidden="true">'+Array.from({length:60},function(_,k){return '<i style="--x:'+(k*37%100)+'%;--d:'+(k%12)/4+'s;--h:'+(k*47%360)+'"></i>'}).join("")+'</div>':'')+
   '<header><b>'+esc(a.title)+'</b><button class="timer" data-timer>'+ic("timer")+'<span>'+orologio(p.resto)+'</span>'+(tic?'<i class="pausa" aria-label="Pausa"></i>':ic("play"))+'</button><button class="tondo" data-stop aria-label="Esci dal gioco">'+ic("close")+'</button></header>'+
   '<div class="palco">'+corpo+'</div><footer><button class="b" data-passo="-1"'+(i<0?" disabled":"")+'>'+ic("left")+'Indietro</button><div class="barretta">'+Array.from({length:n+2},function(_,k){return '<i class="'+(k<=i+1?"si":"")+'"></i>'}).join("")+'</div>'+
   (i<n?'<button class="b giallo" data-passo="1">Avanti'+ic("right")+'</button>':'<button class="b giallo" data-stop>Chiudi'+ic("check")+'</button>')+'</footer>';
  var avanti=gio.querySelector("footer .giallo");if(avanti)avanti.focus()}
function timer(){if(tic){clearInterval(tic);tic=null}else{if(partita.resto<=0)partita.resto=partita.a.durata*60;partita.fine=Date.now()+partita.resto*1000;tic=setInterval(function(){partita.resto=Math.max(0,Math.round((partita.fine-Date.now())/1000));var s=gio.querySelector(".timer span");if(s)s.textContent=orologio(partita.resto);if(!partita.resto){clearInterval(tic);tic=null;gio.querySelector(".timer").classList.add("scaduto")}},500)}passo()}
function smetti(){clearInterval(tic);tic=null;partita=null;gio.hidden=true;if(sch.hidden)document.body.classList.remove("fermo")}

function rotta(){var p=location.hash.replace(/^#\/?/,"").split("/");smetti();
  if(p[0]==="g"||p[0]==="s"){if(!ultimo)disegna("");aperta=p[1];document.body.classList.add("fermo");dettaglio(p[1]);return}
  var era=aperta;aperta=null;sch.hidden=true;sch.innerHTML="";document.body.classList.remove("fermo");
  if(era&&ultimo&&ultimo[0]===p[0]&&ultimo[1]===p[1]){aggiorna();return}
  q.value="";genere="";disegna(p[0]||"",p[1]);window.scrollTo(0,0)}
function aggiorna(){var y=window.scrollY,pos=[].map.call(main.querySelectorAll(".binario"),function(b){return b.scrollLeft});
  if(q.value.trim())cercaTesto();else disegna.apply(null,ultimo);
  main.querySelectorAll(".binario").forEach(function(b,i){b.style.scrollBehavior="auto";b.scrollLeft=pos[i]||0;b.style.scrollBehavior=""});window.scrollTo(0,y);frecce()}
function frecce(){main.querySelectorAll(".binario").forEach(function(b){var g=b.parentNode,f=function(){g.querySelector(".sx").hidden=b.scrollLeft<8;g.querySelector(".dx").hidden=b.scrollLeft>b.scrollWidth-b.clientWidth-8};b.onscroll=f;f()})}
function chiudi(){var h=ultimo&&ultimo[0]?"#/"+ultimo[0]+(ultimo[1]?"/"+ultimo[1]:""):"#/";location.hash=h}

document.addEventListener("click",function(e){var t=e.target.closest("button");if(e.target===sch){chiudi();return}if(!t)return;var d=t.dataset;
  if(d.gira){var b=t.parentNode.querySelector(".binario");b.scrollBy({left:d.gira*b.clientWidth*.85,behavior:"smooth"})}
  if("eta" in d){eta=+d.eta;aggiorna()}
  if("genere" in d){genere=d.genere;aggiorna()}
  if("eroe" in d){eroe=+d.eroe;main.querySelector(".cartellone").outerHTML=cartellone()}
  if(d.lista){var i=lista.indexOf(d.lista);if(i<0)lista.unshift(d.lista);else lista.splice(i,1);scrivi("fj-lista",lista);aggiorna();if(aperta){var y=sch.scrollTop;dettaglio(aperta);sch.scrollTop=y}}
  if(d.gioca)gioca(d.gioca);
  if(d.pdf)scarica(d.pdf);
  if("caso" in d){var v=D.attivita.filter(adatta);location.hash="#/g/"+v[Math.floor(Math.random()*v.length)].id}
  if("chiudi" in d)chiudi();
  if(d.passo){partita.i+=+d.passo;passo()}
  if("timer" in d)timer();
  if("stop" in d)smetti();
  if(t.id==="esci")esci()});
document.addEventListener("keydown",function(e){if(!gio.hidden){if(e.key==="Escape")smetti();if(e.key==="ArrowRight"&&partita.i<partita.a.passi.length){partita.i++;passo()}if(e.key==="ArrowLeft"&&partita.i>-1){partita.i--;passo()}}else if(!sch.hidden&&e.key==="Escape")chiudi()});
q.addEventListener("input",function(){if(aperta)chiudi();cercaTesto()});
window.addEventListener("hashchange",rotta);window.addEventListener("resize",frecce);
window.addEventListener("scroll",function(){document.getElementById("barra").classList.toggle("giu",window.scrollY>10)},{passive:true});
if(!matchMedia("(prefers-reduced-motion: reduce)").matches)giro=setInterval(function(){var c=main.querySelector(".cartellone");if(c&&!aperta&&gio.hidden&&!c.matches(":hover,:focus-within")&&window.scrollY<200){eroe=(eroe+1)%EVID.length;c.outerHTML=cartellone()}},7000);
rotta();
})();
