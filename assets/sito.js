// Megamenu, menu utente, vetrine, popup e segnaposto.
(function(){
if(location.search.indexOf("segnaposto")>-1)document.body.classList.add("mostra-nomi");
var ic=function(n){return '<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>'};
var u=document.getElementById("utente"),nome,dentro;
try{dentro=!!localStorage.getItem("fj-chiave");nome=JSON.parse(localStorage.getItem("fj-nome"))}catch(e){}
if(u&&dentro){
  var b=u.dataset.base;nome=nome||"Utente";
  u.innerHTML='<div class="tendina"><button class="chi" aria-expanded="false"><i></i><span></span>'+ic("down")+'</button><div class="mega"><div class="mega-griglia">'+
   [["app/","home","Bacheca","c1"],["app/#/agenda","cal","Agenda","c3"],["app/#/cartelle","folder","Cartelle","c2"],["app/#/ia","wand","Schede IA","c6"],["app/#/profilo","user","Profilo","c4"],["prezzi/","card","Piani","c5"]].map(function(v){return '<a class="'+v[3]+'" href="'+b+v[0]+'">'+ic(v[1])+'<b>'+v[2]+'</b></a>'}).join("")+
   '<button id="esci" class="c7">'+ic("out")+'<b>Esci</b></button></div></div></div>';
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
