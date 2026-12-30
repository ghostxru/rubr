/* ---------- áudio (voz do aparelho) ---------- */
var voices=[],seqTok=0;
function loadVoices(){try{voices=speechSynthesis.getVoices()||[]}catch(e){voices=[]}}
loadVoices();try{speechSynthesis.addEventListener("voiceschanged",loadVoices)}catch(e){}
function pickVoice(lang){var l=lang.toLowerCase();var n=function(v){return v.lang.replace("_","-").toLowerCase()};
  return voices.find(function(v){return n(v)===l})||voices.find(function(v){return n(v).slice(0,2)===l.slice(0,2)})}
function sayDevice(text,rate,done){
  try{
    if(!("speechSynthesis" in window)){toast(t("noVoice"));return}
    var lang=S.track==="ru"?"ru-RU":"pt-BR";
    var u=new SpeechSynthesisUtterance(strip(text));u.lang=lang;u.rate=rate||0.9;
    var v=pickVoice(lang);if(v)u.voice=v;else if(voices.length)toast(t("noVoice"));
    if(done){u.onend=done;u.onerror=done}
    speechSynthesis.cancel();speechSynthesis.speak(u);
  }catch(e){toast(t("noVoice"))}
}
/* áudios gravados (audio/manifest.json); sem arquivo, usa a voz do aparelho */
var AUD={},player=new Audio(),playTok=0;
fetch("audio/manifest.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():{}}).then(function(j){AUD=j}).catch(function(){});
function say(text,rate,done){
  var tk=++playTok,lang=S.track==="ru"?"ru-RU":"pt-BR",f=AUD[lang]&&AUD[lang][strip(text)],falhou=false;
  player.pause();try{speechSynthesis.cancel()}catch(e){}
  if(!f){sayDevice(text,rate,done);return}
  function reserva(){if(tk!==playTok||falhou)return;falhou=true;sayDevice(text,rate,done)}
  player.onended=function(){if(tk===playTok&&done)done()};
  player.onerror=reserva;
  player.src="audio/"+f;
  player.playbackRate=(rate&&rate<0.8)?0.7:1;
  var p=player.play();if(p)p.catch(reserva);
}
function sayNow(text,rate){seqTok++;say(text,rate)}
function saySeq(list){var tk=++seqTok,i=0;(function next(){if(tk!==seqTok||i>=list.length)return;say(list[i++],0.85,function(){setTimeout(next,250)})})()}
function toast(m){var e=document.getElementById("toast");e.textContent=m;e.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(function(){e.classList.remove("on")},3000)}
