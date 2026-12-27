// Dalla richiesta alla scheda, senza chiedere altro. Senza Worker configurato usa modelli pronti (demo).
var FJIA=(function(){
var url=(document.body.dataset.ia||"").replace(/\/$/,"");
var M={
 gioco:["La sfida","Palla morbida, coni, nastro","Dividi il gruppo in due squadre e dai a ciascuna un nome ispirato al tema.|Segna il campo e metti al centro l'oggetto da conquistare.|A turno una coppia per squadra supera il percorso e porta un indizio.|Vince chi ricostruisce per primo la storia."],
 quiz:["Il grande quiz","Fogli, pennarelli, campanella","Forma squadre da quattro o cinque.|Prepara tre domande facili, tre medie e una finale sul tema.|Ogni squadra scrive la risposta e la alza al segnale.|Chi sbaglia recupera con un mimo."],
 caccia:["La caccia al tesoro","Buste, indizi, un piccolo tesoro","Nascondi cinque buste in cinque punti.|In ogni busta metti un enigma legato al tema.|Le squadre partono da tappe diverse.|L'ultimo indizio porta tutti allo stesso tesoro."],
 storia:["Il racconto","Teli e oggetti di scena","Presenta il protagonista e il problema da risolvere.|Assegna un ruolo a ciascuno.|A ogni svolta il gruppo vota cosa succede.|Chiudete in cerchio con la scena preferita."],
 lab:["Il laboratorio","Cartoncino, colla, forbici a punta tonda, colori","Mostra un esempio legato al tema.|Ognuno disegna il proprio progetto.|Si taglia, si incolla e si colora.|Allestite insieme una piccola mostra."]};
function analizza(r){var t=r.toLowerCase();
  var tipo=/quiz|domande/.test(t)?"quiz":/caccia|tesoro/.test(t)?"caccia":/storia|racconto|teatro/.test(t)?"storia":/laboratorio|lavoretto|costru|disegn/.test(t)?"lab":"gioco";
  var tema=/pirat|tesoro|corsar/.test(t)?"pirati":/spazi|pianet|stell|astron|luna/.test(t)?"spazio":/mare|ocean|pesc|acqua/.test(t)?"mare":/natur|bosco|animal|piant|ambient|primavera|pace/.test(t)?"natura":"festa";
  var eta=(t.match(/(\d{1,2})\s*(?:[-–]|a)?\s*(\d{1,2})?\s*anni/)||[]);
  var eta2=eta[1]?eta[1]+(eta[2]?"–"+eta[2]:""):/infanzia|materna/.test(t)?"3–5":/primaria|elementar/.test(t)?"6–10":/medie|secondaria/.test(t)?"11–13":"6–11";
  var min=(t.match(/(\d{1,3})\s*min/)||[])[1]||(/un'ora|1 ora/.test(t)?"60":"30");
  var soggetto=r.replace(/\d{1,2}\s*(?:[-–]|a)?\s*\d{0,2}\s*anni|\d{1,3}\s*min(uti)?|un'ora/gi,"").replace(/^\s*(un|una|uno)?\s*(gioco|quiz|caccia al tesoro|caccia|storia|laboratorio|attività|scheda)?\s*(sui|sulle|sugli|sul|sulla|su|di|dei|delle|per)?\s*/i,"").replace(/[\s,.]*(per)?[\s,.]*$/i,"").trim()||r.trim();
  return {tipo:tipo,tema:tema,eta:eta2,min:min,soggetto:soggetto}}
function demo(r){var a=analizza(r),m=M[a.tipo];
  return {tema:a.tema,titolo:m[0]+": "+a.soggetto,testo:"IN BREVE\nEtà "+a.eta+" · "+a.min+" minuti\n\nMATERIALI\n"+m[1]+"\n\nSVOLGIMENTO\n"+m[2].split("|").map(function(p,i){return (i+1)+". "+p}).join("\n")+"\n\nPER TUTTI\nOffri ruoli diversi a chi non vuole correre o parlare davanti al gruppo.\n\nATTENZIONI\nControlla lo spazio e le allergie prima di iniziare."}}
async function chiama(percorso,richiesta){
  var r=await fetch(url+percorso,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+localStorage.getItem("fj-chiave")},body:JSON.stringify({richiesta:richiesta})});
  var j=await r.json().catch(function(){return{}});if(!r.ok)throw new Error(j.errore||"Generazione non riuscita");return j}
return {
  attiva:!!url,analizza:analizza,
  scheda:async function(r){if(!url)return demo(r);var j=await chiama("",r);return {titolo:String(j.titolo||r),testo:String(j.testo||""),tema:FJPDF.temi.hasOwnProperty(j.tema)?j.tema:analizza(r).tema}},
  immagine:async function(r){if(!url)return null;var j=await chiama("/immagine",r);return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src="data:image/jpeg;base64,"+j.b64})}
};
})();
