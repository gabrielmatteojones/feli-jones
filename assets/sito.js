// Menu a tendina, menu utente e segnaposto immagini.
(function(){
if(location.search.indexOf("segnaposto")>-1)document.body.classList.add("mostra-nomi");
var u=document.getElementById("utente"),nome,dentro;
try{dentro=!!localStorage.getItem("fj-chiave");nome=JSON.parse(localStorage.getItem("fj-nome"))}catch(e){}
if(u&&dentro){
  var b=u.dataset.base;nome=nome||"Utente";
  u.innerHTML='<div class="tendina destra"><button class="chi" aria-expanded="false"><i></i><span></span> ▾</button><ul>'+
   [["app/","Il mio portale"],["app/#/agenda","Agenda"],["app/#/lista","La mia lista"],["app/#/profilo","Profilo"],["prezzi/","Piani"]].map(function(v){return '<li><a href="'+b+v[0]+'">'+v[1]+'</a></li>'}).join("")+
   '<li><button id="esci">Esci</button></li></ul></div>';
  u.querySelector("i").textContent=nome.charAt(0).toUpperCase();u.querySelector("span").textContent=nome;
}
function chiudi(tranne){document.querySelectorAll(".tendina.aperta").forEach(function(t){if(t!==tranne){t.classList.remove("aperta");t.querySelector("button").setAttribute("aria-expanded","false")}})}
document.addEventListener("click",function(e){
  var btn=e.target.closest(".tendina>button"),m=e.target.closest(".apri-menu");
  if(m){var n=document.getElementById("menu"),o=n.classList.toggle("aperto");m.setAttribute("aria-expanded",o);return}
  if(e.target.closest("#esci")){try{localStorage.removeItem("fj-chiave")}catch(x){}location.href=(document.getElementById("utente").dataset.base)+"accedi/";return}
  if(btn){var t=btn.parentNode;chiudi(t);btn.setAttribute("aria-expanded",t.classList.toggle("aperta"));return}
  chiudi();
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")chiudi()});
})();
