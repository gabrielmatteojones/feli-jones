// Megamenu, menu utente, vetrine, popup e segnaposto.
(function(){
if(location.search.indexOf("segnaposto")>-1)document.body.classList.add("mostra-nomi");
var ic=function(n){return '<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>'};
window.fjFoto=function(n){var l=(window.FOTO||[]).filter(function(p){return p.indexOf("/assets/img/"+n+".")>-1});return l.find(function(p){return !/\.svg$/.test(p)})||l[0]||""};
window.fjManca=function(n){return '<span class="manca">'+ic("camera")+'<b>Immagine mancante</b><em>'+n+'.jpg</em></span>'};
window.fjImg=function(n){var p=fjFoto(n);return p?'<img src="'+p+'" alt="" loading="lazy">':fjManca(n)};
window.fjMega=function(titolo,foto,voci,extra){return '<div class="mega-in"><aside class="mega-eroe"><figure class="foto">'+fjImg(foto)+'</figure><div><h2></h2></div></aside><div class="mega-griglia">'+voci.map(function(v){return '<a href="'+v[0]+'"><figure class="foto">'+fjImg("menu/"+v[1])+'</figure><span class="'+v[3]+'">'+ic(v[1])+'<b>'+v[2]+'</b></span></a>'}).join("")+(extra||"")+'</div></div>'};
var u=document.getElementById("utente"),nome,dentro;
try{dentro=!!localStorage.getItem("fj-chiave");nome=JSON.parse(localStorage.getItem("fj-nome"))}catch(e){}
if(u&&dentro){
  var b=u.dataset.base;nome=nome||"Utente";
  u.innerHTML='<div class="tendina"><button class="chi" aria-expanded="false"><i></i><span></span>'+ic("down")+'</button><div class="mega">'+fjMega("","accedi",[["app/","home","Bacheca","c1"],["app/#/agenda","cal","Agenda","c3"],["app/#/cartelle","folder","Cartelle","c2"],["app/#/ia","wand","Box IA","c6"],["app/#/pdf","print","Crea PDF","c1"],["app/#/profilo","user","Profilo","c4"],["prezzi/","card","Piani","c5"]].map(function(v){return [b+v[0],v[1],v[2],v[3]]}),'<button id="esci"><figure class="foto">'+fjImg("menu/out")+'</figure><span class="c7">'+ic("out")+'<b>Esci</b></span></button>')+'</div></div>';
  u.querySelector(".mega-eroe h2").textContent="Ciao "+nome;
  u.querySelector("i").textContent=nome.charAt(0).toUpperCase();u.querySelector("span").textContent=nome;
}
function chiudi(tranne){document.querySelectorAll(".tendina.aperta").forEach(function(t){if(t!==tranne){t.classList.remove("aperta");t.querySelector("button").setAttribute("aria-expanded","false")}});
  document.body.classList.toggle("bloccato",!!document.querySelector(".tendina.aperta"))}
function misura(){var h=document.querySelector(".testata");if(h)document.documentElement.style.setProperty("--alto",Math.max(0,h.getBoundingClientRect().bottom)+"px")}
document.addEventListener("click",function(e){
  var t,btn=e.target.closest(".tendina>button"),m=e.target.closest(".apri-menu");
  if(m){var n=document.getElementById("menu"),o=n.classList.toggle("aperto");m.setAttribute("aria-expanded",o);return}
  if(e.target.closest("#esci")){try{localStorage.removeItem("fj-chiave");localStorage.removeItem("fj-openai")}catch(x){}location.href=document.getElementById("utente").dataset.base+"accedi/";return}
  if((t=e.target.closest("[data-gira]"))){var p=t.closest("section").querySelector(".vetrina");if(p.children.length>1){if(t.dataset.gira>0)p.appendChild(p.firstElementChild);else p.insertBefore(p.lastElementChild,p.firstElementChild)}return}
  if((t=e.target.closest("[data-popup]"))){document.getElementById(t.dataset.popup).showModal();return}
  if(e.target.closest("[data-chiudi]")){e.target.closest("dialog").close();return}
  if(e.target.tagName==="DIALOG"){e.target.close();return}
  if(btn){var d=btn.parentNode;misura();chiudi(d);btn.setAttribute("aria-expanded",d.classList.toggle("aperta"));chiudi(d);return}
  chiudi();
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")chiudi()});
addEventListener("hashchange",function(){chiudi()});
})();
