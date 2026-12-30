var KEY="ponte-most-v2";
var AC="\u0301";
function ac(s){return s.replace(/'/g,AC)}
function strip(s){return s.replace(/\u0301/g,"")}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function today(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5)}

/* ---------- transcrição aproximada do russo em letras latinas (para leitores de português) ---------- */
var CY={"а":"a","б":"b","в":"v","г":"g","д":"d","ж":"j","з":"z","й":"i","к":"k","л":"l","м":"m","н":"n","п":"p","р":"r","с":"s","т":"t","ф":"f","х":"kh","ц":"ts","ч":"tch","ш":"ch","щ":"chtch","ъ":"","ь":"","э":"e","ы":"y","у":"u","и":"i"};
var VW="аеёиоуыэюя";
var ACUTE={a:"á",e:"é",i:"í",o:"ó",u:"ú",y:"ý"};
var EXC={"здра\u0301вствуйте":"zdrástvuiti","пожа\u0301луйста":"pajálusta","что":"shto","что\u0301":"shtó"};
function trWord(w){
  var chars=Array.from(w.toLowerCase()),L=[],i;
  for(i=0;i<chars.length;i++){
    if(chars[i]===AC){if(L.length)L[L.length-1].st=true}
    else L.push({c:chars[i],st:false});
  }
  var vc=L.filter(function(x){return VW.indexOf(x.c)>=0}),anySt=vc.some(function(x){return x.st});
  if(vc.length===1&&!anySt)vc[0].st=true;
  var out="",prev="";
  L.forEach(function(x){
    var c=x.c,st=x.st,s;
    var cons=prev&&VW.indexOf(prev)<0&&prev!=="ь"&&prev!=="ъ"&&/[а-яё]/.test(prev);
    if(c==="о")s=st?"o":"a";
    else if(c==="е")s=!cons?"ie":(st?("жшц".indexOf(prev)>=0?"e":"ie"):"i");
    else if(c==="я")s=!cons?"ia":(st?"ia":"i");
    else if(c==="ю")s="iu";
    else if(c==="ё")s="iô";
    else s=(CY[c]!==undefined)?CY[c]:c;
    if(st&&c!=="ё"&&VW.indexOf(c)>=0){var l=s.charAt(s.length-1);if(ACUTE[l])s=s.slice(0,-1)+ACUTE[l]}
    out+=s;prev=c;
  });
  return out;
}
function trToken(tok){
  var m=tok.match(/^([^а-яёА-ЯЁ\u0301]*)([\s\S]*?)([^а-яёА-ЯЁ\u0301]*)$/);
  var core=m[2];if(!core)return tok;
  var low=core.toLowerCase(),r=EXC[low]!==undefined?EXC[low]:trWord(core);
  if(core.charAt(0)!==core.charAt(0).toLowerCase())r=r.charAt(0).toUpperCase()+r.slice(1);
  return m[1]+r+m[3];
}
function translit(s){return s.split(" ").map(function(tok){return tok.split("-").map(trToken).join("-")}).join(" ")}

var LESSONS=[];
