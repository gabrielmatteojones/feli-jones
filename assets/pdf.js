// Crea PDF A4 con decorazioni nel browser: disegna le pagine su canvas e le impacchetta in un PDF.
var FJPDF=(function(){
var W=1240,H=1754,D="'Bricolage Grotesque',system-ui,sans-serif",B="Inter,system-ui,sans-serif";
var TEMI={
 festa:{nome:"Festa",icona:"gift",a:"#d9432b",b:"#f4e04d",c:"#f2a7c3",sfondo:"#fff8e6"},
 natura:{nome:"Natura",icona:"sun",a:"#14763c",b:"#f4e04d",c:"#9bcf6a",sfondo:"#f6fbe9"},
 mare:{nome:"Mare",icona:"globe",a:"#0b58a2",b:"#9fd0f5",c:"#e9783a",sfondo:"#eef8ff"},
 spazio:{nome:"Spazio",icona:"star",a:"#2f2170",b:"#f4e04d",c:"#9fd0f5",sfondo:"#f4f1ff"},
 pirati:{nome:"Pirati",icona:"flag",a:"#5a2d17",b:"#e9b44c",c:"#d9432b",sfondo:"#fdf3df"}};
function caso(seme){return function(){seme=(seme*16807)%2147483647;return seme/2147483647}}
function cerchio(x,cx,cy,r,col){x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}
function stella(x,cx,cy,r,col){x.fillStyle=col;x.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.fill()}
function icona(x,n,px,py,dim,col,sp){var p=document.querySelector("#i-"+n+" path");if(!p)return;x.save();x.translate(px,py);x.scale(dim/24,dim/24);x.strokeStyle=col;x.lineWidth=sp||2;x.lineCap=x.lineJoin="round";x.stroke(new Path2D(p.getAttribute("d")));x.restore()}
function sparsi(x,tema,r,px,py){
  var t=TEMI[tema],col=[t.a,t.b,t.c][Math.floor(r()*3)],s=8+r()*14;
  if(tema==="spazio")return stella(x,px,py,s,col);
  if(tema==="mare"){x.strokeStyle=col;x.lineWidth=4;x.beginPath();x.arc(px,py,s,0,7);x.stroke();return}
  if(tema==="natura"){x.fillStyle=col;x.save();x.translate(px,py);x.rotate(r()*6);x.beginPath();x.ellipse(0,0,s*1.4,s*.6,0,0,7);x.fill();x.restore();return}
  if(tema==="pirati"){x.strokeStyle=col;x.lineWidth=7;x.beginPath();x.moveTo(px-s,py-s);x.lineTo(px+s,py+s);x.moveTo(px+s,py-s);x.lineTo(px-s,py+s);x.stroke();return}
  x.fillStyle=col;x.save();x.translate(px,py);x.rotate(r()*6);x.fillRect(-s,-s/3,s*2,s/1.5);x.restore()}
function cornice(x,tema){var t=TEMI[tema],r=caso(77);
  x.fillStyle=t.sfondo;x.fillRect(0,0,W,H);
  for(var i=0;i<150;i++){var lato=i%4,px=lato<2?r()*W:(lato===2?r()*55+8:W-8-r()*55),py=lato>1?r()*H:(lato===0?r()*55+8:H-8-r()*55);sparsi(x,tema,r,px,py)}
  x.strokeStyle=t.a;x.lineWidth=6;x.beginPath();x.roundRect(72,72,W-144,H-144,36);x.stroke()}
function scena(x,tema,X,Y,w,h){var t=TEMI[tema],r=caso(31);
  x.save();x.beginPath();x.roundRect(X,Y,w,h,28);x.clip();
  var cielo={festa:t.c,natura:"#bfe3ff",mare:t.b,spazio:t.a,pirati:t.b}[tema];x.fillStyle=cielo;x.fillRect(X,Y,w,h);
  function colle(base,col,alt){x.fillStyle=col;x.beginPath();x.moveTo(X,Y+h);x.lineTo(X,Y+base);x.bezierCurveTo(X+w*.25,Y+base-alt,X+w*.55,Y+base+alt,X+w,Y+base-alt/2);x.lineTo(X+w,Y+h);x.fill()}
  if(tema==="spazio"){for(var i=0;i<45;i++)stella(x,X+r()*w,Y+r()*h,3+r()*9,"#fff6e0");cerchio(x,X+w*.75,Y+h*.4,h*.24,t.c);x.strokeStyle=t.b;x.lineWidth=12;x.beginPath();x.ellipse(X+w*.75,Y+h*.4,h*.4,h*.09,-.3,0,7);x.stroke();colle(h*.84,"#8a7bd0",30);
    x.fillStyle="#fff6e0";x.beginPath();x.ellipse(X+w*.28,Y+h*.48,h*.1,h*.24,.6,0,7);x.fill();cerchio(x,X+w*.3,Y+h*.43,h*.045,t.a);stella(x,X+w*.21,Y+h*.72,h*.09,t.b)}
  else{cerchio(x,X+w*.82,Y+h*.25,h*.14,tema==="festa"?"#fff6e0":"#f4b731");
    if(tema==="natura"){colle(h*.66,t.c,60);colle(h*.82,t.a,40);[.12,.24,.66].forEach(function(p){x.fillStyle="#6b4226";x.fillRect(X+w*p-9,Y+h*.55,18,h*.28);cerchio(x,X+w*p,Y+h*.48,h*.15,t.a)});for(var j=0;j<14;j++)cerchio(x,X+r()*w,Y+h*(.86+r()*.12),8,t.b)}
    if(tema==="mare"||tema==="pirati"){var cx=X+w*.42,cy=Y+h*.66;x.fillStyle="#6b4226";x.fillRect(cx-6,cy-h*.45,12,h*.45);x.fillStyle=tema==="pirati"?"#222":"#fff6e0";x.beginPath();x.moveTo(cx+10,cy-h*.43);x.lineTo(cx+w*.17,cy-h*.1);x.lineTo(cx+10,cy-h*.1);x.fill();x.fillStyle=t.c;x.beginPath();x.moveTo(cx-10,cy-h*.38);x.lineTo(cx-w*.13,cy-h*.1);x.lineTo(cx-10,cy-h*.1);x.fill();
      x.fillStyle="#8a4b24";x.beginPath();x.moveTo(cx-w*.17,cy-h*.04);x.lineTo(cx+w*.2,cy-h*.04);x.lineTo(cx+w*.13,cy+h*.12);x.lineTo(cx-w*.11,cy+h*.12);x.fill();
      colle(h*.76,tema==="pirati"?"#1d6f8a":"#0b58a2",26);colle(h*.88,tema==="pirati"?"#e9b44c":"#084278",20)}
    if(tema==="festa"){colle(h*.86,t.a,24);for(var k=0;k<11;k++){x.fillStyle=[t.a,t.b,"#0b58a2"][k%3];var bx=X+k*w/11;x.beginPath();x.moveTo(bx,Y+18);x.lineTo(bx+w/11,Y+18);x.lineTo(bx+w/22,Y+78);x.fill()}
      [[.18,t.a],[.32,"#0b58a2"],[.66,t.b]].forEach(function(p){x.strokeStyle="#17261c";x.lineWidth=3;x.beginPath();x.moveTo(X+w*p[0],Y+h*.5);x.lineTo(X+w*p[0],Y+h*.88);x.stroke();x.fillStyle=p[1];x.beginPath();x.ellipse(X+w*p[0],Y+h*.4,h*.1,h*.13,0,0,7);x.fill()});for(var n=0;n<40;n++)sparsi(x,"festa",r,X+r()*w,Y+r()*h*.85)}}
  x.restore()}
function righe(x,testo,max){var out=[];testo.split("\n").forEach(function(par){var riga="";par.split(" ").forEach(function(p){var prova=riga?riga+" "+p:p;if(x.measureText(prova).width<=max){riga=prova;return}
    if(riga)out.push(riga);riga="";for(var i=0;i<p.length;i++){if(x.measureText(riga+p[i]).width>max){out.push(riga);riga=""}riga+=p[i]}});out.push(riga)});return out}
// o: {titolo, testo, tema, foto (Image o null), illustrazione (bool)}
function pagine(o){
  var t=TEMI[o.tema]||TEMI.festa,out=[],c,x,y;
  function nuova(){c=document.createElement("canvas");c.width=W;c.height=H;x=c.getContext("2d");cornice(x,o.tema);out.push(c);y=130}
  nuova();
  x.font="800 72px "+D;var tit=righe(x,o.titolo||"La mia scheda",W-440).slice(0,3),alto=Math.max(150,tit.length*78+60);
  x.fillStyle=t.a;x.beginPath();x.roundRect(120,y,W-240,alto,30);x.fill();
  x.fillStyle="#fff8e6";x.textBaseline="middle";tit.forEach(function(l,i){x.fillText(l,160,y+alto/2+(i-(tit.length-1)/2)*78)});
  cerchio(x,W-200,y+alto/2,54,t.b);icona(x,t.icona,W-236,y+alto/2-36,72,"#17261c");y+=alto+30;
  if(o.foto){var w=W-240,h=520,k=Math.max(w/o.foto.width,h/o.foto.height),sw=w/k,sh=h/k;x.save();x.beginPath();x.roundRect(120,y,w,h,28);x.clip();x.drawImage(o.foto,(o.foto.width-sw)/2,(o.foto.height-sh)/2,sw,sh,120,y,w,h);x.restore();y+=h+34}
  else if(o.illustrazione){scena(x,o.tema,120,y,W-240,440);y+=474}
  x.textBaseline="top";x.font=o.mono?"600 26px ui-monospace,Menlo,Consolas,monospace":"400 31px "+B;
  righe(x,o.testo||"",W-270).forEach(function(l){
    var titolo=!(o.mono&&/  /.test(l))&&l.length>2&&l===l.toUpperCase()&&/[A-ZÀ-Ü]/.test(l)&&!/_|\[/.test(l);
    if(y>H-200){nuova();x.textBaseline="top"}
    x.font=titolo?"800 36px "+D:(o.mono?"600 26px ui-monospace,Menlo,Consolas,monospace":"400 31px "+B);if(titolo)cerchio(x,128,y+19,9,t.c);x.fillStyle=titolo?t.a:"#17261c";
    x.fillText(l,titolo?148:135,y);y+=titolo?52:45});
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
return {temi:TEMI,pagine:pagine,pdf:pdf};
})();
