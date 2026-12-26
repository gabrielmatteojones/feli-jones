var FJ={
  b:function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})},
  scarica:async function(u){var r=await fetch(u,{cache:"no-cache"});if(!r.ok)throw 0;return r.json()},
  deriva:async function(pw,box){
    var k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveBits"]);
    var bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:FJ.b(box.salt),iterations:box.iter},k,256);
    return btoa(String.fromCharCode.apply(null,new Uint8Array(bits)))},
  apri:async function(raw,box){
    var k=await crypto.subtle.importKey("raw",FJ.b(raw),"AES-GCM",false,["decrypt"]);
    var p=await crypto.subtle.decrypt({name:"AES-GCM",iv:FJ.b(box.iv)},k,FJ.b(box.data));
    return JSON.parse(new TextDecoder().decode(p))}
};
