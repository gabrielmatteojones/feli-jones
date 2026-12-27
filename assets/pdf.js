// Crea PDF A4 nel browser: disegna le pagine su canvas e le impacchetta in un PDF.
var FJPDF=(function(){
var W=1240,H=1754,M=104,D="'Bricolage Grotesque',system-ui,sans-serif",B="Inter,system-ui,sans-serif";
var NERO="#171717",ROSSO="#d93a26",VERDE="#1f5c43",GIALLO="#f2c230",GRIGIO="#6b675e";
function righe(x,testo,max){var out=[];testo.split("\n").forEach(function(par){var riga="";par.split(" ").forEach(function(p){var prova=riga?riga+" "+p:p;if(x.measureText(prova).width<=max){riga=prova;return}
    if(riga)out.push(riga);riga="";for(var i=0;i<p.length;i++){if(x.measureText(riga+p[i]).width>max){out.push(riga);riga=""}riga+=p[i]}});out.push(riga)});return out}
// Carta intestata Feli Jones. o: {titolo, testo, sezione, colore, chiaro (bool), dati [[etichetta, valore]], mono}
function pagine(o){
  var col=o.colore||ROSSO,inchiostro=o.chiaro?NERO:"#fff",out=[],c,x,y,larg=W-M*2;
  function riga(t,px,py,font,colore,lato){x.font=font;x.fillStyle=colore;x.textAlign=lato||"left";x.fillText(t,px,py);x.textAlign="left"}
  function nuova(){
    c=document.createElement("canvas");c.width=W;c.height=H;x=c.getContext("2d");out.push(c);
    x.fillStyle="#fff";x.fillRect(0,0,W,H);x.textBaseline="alphabetic";
    [ROSSO,VERDE,GIALLO].forEach(function(k,i){x.fillStyle=k;x.fillRect(i*W/3,0,Math.ceil(W/3),18)});
    riga("Feli Jones",M,112,"800 52px "+D,NERO);
    riga((o.sezione||"").toUpperCase(),W-M,108,"700 22px "+B,GRIGIO,"right");
    x.fillStyle=NERO;x.fillRect(M,142,larg,3);y=184}
  nuova();
  x.font="800 66px "+D;var tit=righe(x,o.titolo,larg-72),alto=tit.length*74+62;
  x.fillStyle=col;x.fillRect(M,y,larg,alto);
  tit.forEach(function(l,i){riga(l,M+36,y+90+i*74,"800 66px "+D,inchiostro)});y+=alto;
  if(o.dati){var w=larg/o.dati.length;x.fillStyle="#f4efe4";x.fillRect(M,y,larg,108);
    o.dati.forEach(function(d,i){riga(d[0].toUpperCase(),M+36+i*w,y+44,"700 19px "+B,GRIGIO);riga(d[1],M+36+i*w,y+82,"600 29px "+B,NERO)});y+=108}
  y+=44;x.textBaseline="top";
  var mono="600 26px ui-monospace,Menlo,Consolas,monospace",corpo=o.mono?mono:"400 30px "+B;
  x.font=corpo;
  righe(x,o.testo||"",larg).forEach(function(l){
    var titolo=!(o.mono&&/  /.test(l))&&l.length>2&&l===l.toUpperCase()&&/[A-ZÀ-Ü]/.test(l)&&!/_|\[/.test(l);
    if(y>H-(titolo?260:200)){nuova();x.textBaseline="top"}
    if(titolo){y+=8;x.fillStyle=col;x.fillRect(M,y+3,12,32);riga(l,M+28,y,"800 34px "+D,NERO);y+=56}
    else{riga(l,M,y,corpo,NERO);y+=44}});
  out.forEach(function(p,i){x=p.getContext("2d");x.textBaseline="alphabetic";x.fillStyle="#d8d2c4";x.fillRect(M,H-128,larg,2);
    riga("Scuole · Associazioni · Parrocchie · Centri estivi",M,H-84,"400 21px "+B,GRIGIO);
    riga((i+1)+" / "+out.length,W-M,H-84,"700 21px "+B,NERO,"right")});
  return out}
function pdf(canvas){
  var parti=[],pos=0,off=[],enc=new TextEncoder();
  function add(s){var b=typeof s==="string"?enc.encode(s):s;parti.push(b);pos+=b.length}
  function ogg(n,corpo,flusso){off[n]=pos;add(n+" 0 obj\n"+corpo);if(flusso){add("\nstream\n");add(flusso);add("\nendstream")}add("\nendobj\n")}
  add("%PDF-1.4\n");
  ogg(1,"<< /Type /Catalog /Pages 2 0 R >>");
  ogg(2,"<< /Type /Pages /Count "+canvas.length+" /Kids ["+canvas.map(function(_,i){return (3+i*3)+" 0 R"}).join(" ")+"] >>");
  canvas.forEach(function(c,i){var n=3+i*3,bin=atob(c.toDataURL("image/jpeg",.92).split(",")[1]),img=Uint8Array.from(bin,function(z){return z.charCodeAt(0)}),cmd="q 595 0 0 842 0 0 cm /I Do Q";
    ogg(n,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I "+(n+2)+" 0 R >> >> /Contents "+(n+1)+" 0 R >>");
    ogg(n+1,"<< /Length "+cmd.length+" >>",cmd);
    ogg(n+2,"<< /Type /XObject /Subtype /Image /Width "+c.width+" /Height "+c.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+img.length+" >>",img)});
  var x=pos,tot=3+canvas.length*3;
  add("xref\n0 "+tot+"\n0000000000 65535 f \n");for(var i=1;i<tot;i++)add(String(off[i]).padStart(10,"0")+" 00000 n \n");
  add("trailer\n<< /Size "+tot+" /Root 1 0 R >>\nstartxref\n"+x+"\n%%EOF");
  return new Blob(parti,{type:"application/pdf"})}
return {pagine:pagine,pdf:pdf};
})();
