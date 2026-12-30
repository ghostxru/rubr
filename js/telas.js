/* ---------- ícones ---------- */
var I={
 play:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
 route:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 cards:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="14" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 4h12a2 2 0 0 1 2 2v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 chart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
};
function playBtn(text,rate,label){return '<button class="ibtn" data-act="say" data-t="'+esc(text)+'" data-r="'+(rate||0.9)+'" aria-label="'+esc(label||t("listen"))+'">'+I.play+(rate&&rate<0.8?'<span>'+t("slow")+'</span>':'')+'</button>'}

/* ---------- cabeçalho e navegação ---------- */
function header(){
  return '<header class="top"><div class="brand"><span class="logo">Ponte <b>Мост</b></span><div class="chips">'+
   '<span class="chip"><i class="dot gold"></i>'+streak()+' '+t("days")+'</span>'+
   '<span class="chip"><i class="dot"></i>'+S.xp+' '+t("xp")+'</span></div></div>'+
   '<div class="seg" role="group" aria-label="Trilha / Курс">'+
   '<button data-act="track" data-v="ru" class="'+(S.track==="ru"?"on":"")+'">Aprender russo</button>'+
   '<button data-act="track" data-v="pt" class="'+(S.track==="pt"?"on":"")+'">Учить португальский</button></div></header>';
}
function nav(){
  var n=T[ui()].nav,v=V.view,items=[["home",I.route],["review",I.cards],["sounds",'<span class="g">'+(S.track==="ru"?"Аа":"ão")+'</span>'],["progress",I.chart]];
  return '<nav class="nav" aria-label="Menu"><div class="nav-in">'+items.map(function(x,i){
    var on=(v===x[0]||(v==="lesson"&&x[0]==="home"));
    return '<a href="#'+x[0]+'" class="'+(on?"on":"")+'">'+x[1]+'<span>'+n[i]+'</span></a>'}).join("")+'</div></nav>';
}

/* ---------- trilha ---------- */
function isDone(L){return !!S.done[lkey(L)]}
function dueIds(){var c=S.cards[S.track],td=today();return Object.keys(c).filter(function(k){return c[k].due<=td})}
function homeView(){
  var n=LESSONS.length,doneN=LESSONS.filter(isDone).length,due=dueIds().length;
  var next=0;for(var i=0;i<n;i++){if(!isDone(LESSONS[i])){next=i;break}}
  var h='<section class="card"><div class="row sb"><span class="lbl">'+t("unit")+'</span><span class="chip lv">'+t("level")+'</span></div>'+
   '<h1>'+t("unitTitle")+'</h1><div class="bar" aria-hidden="true"><i style="width:'+Math.round(doneN/n*100)+'%"></i></div>'+
   '<div class="lessons">'+LESSONS.map(function(L,i){
     return '<button class="les open" data-act="lsn" data-i="'+i+'"><span class="n">'+(i+1)+'</span><span class="t"><b>'+L.title[ui()]+'</b></span>'+(isDone(L)?'<span class="tag ok">'+t("completed")+'</span>':'')+'</button>'}).join("")+
   T[ui()].planned.map(function(p,i){return '<div class="les"><span class="n">'+(n+i+1)+'</span><span class="t muted">'+p+'</span><span class="tag">'+t("soon")+'</span></div>'}).join("")+
   '</div><button class="btn" data-act="lsn" data-i="'+next+'">'+(doneN===0&&V.step===0?t("start"):t("resume"))+' · '+(next+1)+'</button></section>';
  h+='<section class="card"><span class="lbl">'+t("goal")+'</span><div class="row sb"><span><b>'+due+'</b> '+t("reviewDue")+'</span>'+
   '<a class="btn ghost sm" href="#review">'+t("toReview")+'</a></div></section>';
  return h;
}

/* ---------- lição ---------- */
function stepWords(L){
  return '<p class="muted small">'+t("tapWord")+'</p><div class="vgrid">'+L.vocab.map(function(w){
    var r=rom(w);
    return '<button class="vcard" data-act="say" data-t="'+esc(tgt(w))+'"><span class="pic" aria-hidden="true">'+w.em+'</span><span class="tw">'+tgt(w)+'</span>'+
     (r?'<span class="rom">'+r+'</span>':'')+'<span class="nat">'+nat(w)+'</span></button>'}).join("")+'</div>';
}
function stepPhrases(L){
  return '<div class="card">'+L.phrases.map(function(p){
    var r=rom(p);
    return '<div class="phr"><div class="tx"><span class="t1">'+tgt(p)+'</span>'+(r?'<span class="rom">'+r+'</span>':'')+'<span class="muted small">'+nat(p)+'</span></div><div class="btns">'+playBtn(tgt(p),0.9)+playBtn(tgt(p),0.6)+'</div></div>'}).join("")+
    (S.track==="ru"?'<p class="muted small">'+t("romNote")+'</p>':'')+'</div>';
}
function stepDialogue(L){
  var D=L.dlg;
  var h='<div class="card"><div class="row sb"><h2>'+D.title[ui()]+'</h2><button class="ibtn" data-act="seq">'+I.play+'<span>'+t("listenAll")+'</span></button></div>'+
   '<div class="row"><button class="ibtn'+(V.hide?' on':'')+'" data-act="hide">'+(V.hide?t("showBtn"):t("hideBtn"))+'</button></div>'+
   '<p class="muted small">'+t("dlgHint")+'</p><div class="dlg">';
  D.lines.forEach(function(l,i){
    var hid=V.hide&&l.w==="you"&&!V.rev[i],r=rom(l);
    h+='<div class="msg '+l.w+'"><span class="who">'+t(l.w)+'</span>';
    if(hid)h+='<button class="bub hid" data-act="bub" data-i="'+i+'"><span class="t2"><span class="muted small">'+t("yourTurn")+'</span><br>'+nat(l)+'</span></button>';
    else h+='<button class="bub" data-act="bub" data-i="'+i+'"><span class="t1">'+tgt(l)+'</span>'+(r?'<span class="rom">'+r+'</span>':'')+(V.tr[i]?'<span class="t2">'+nat(l)+'</span>':'')+'</button>';
    h+='</div>';
  });
  return h+'</div></div>';
}
function stepGram(L){
  var g=L.gram[S.track];
  return '<div class="card"><span class="lbl">'+t("gramLbl")+'</span><h2>'+g.title+'</h2>'+g.text.map(function(x){return '<p>'+x+'</p>'}).join("")+
   '<div class="exs">'+g.ex.map(function(e){return '<div class="ex"><b>'+e[0]+'</b><span class="muted">'+e[1]+'</span></div>'}).join("")+'</div></div>';
}
function tokens(p){return tgt(p).split(" ").length}
function makeQuiz(L){
  var qs=[];
  function opts(w){return shuffle([w].concat(shuffle(L.vocab.filter(function(x){return x!==w})).slice(0,3)))}
  var vis=shuffle(L.vocab.filter(function(w){return w.vis})).slice(0,2);
  vis.forEach(function(w){qs.push({k:"img",w:w,o:opts(w)})});
  var rest=shuffle(L.vocab.filter(function(w){return vis.indexOf(w)<0}));
  rest.slice(0,2).forEach(function(w){qs.push({k:"aud",w:w,o:opts(w)})});
  rest.slice(2,2+(4-vis.length)).forEach(function(w){qs.push({k:"nat",w:w,o:opts(w)})});
  var ps=shuffle(L.phrases);
  ps.slice(0,2).forEach(function(p){qs.push({k:"pch",w:p,o:shuffle([p].concat(shuffle(L.phrases.filter(function(x){return x!==p})).slice(0,3)))})});
  var rp=ps.slice(2).sort(function(a,b){return tokens(b)-tokens(a)});
  rp.slice(0,2).forEach(function(p){qs.push({k:"build",p:p,pool:shuffle(tgt(p).split(" ").map(function(s,i){return {s:s,i:i}}))})});
  qs.push({k:"shd",p:rp[2]||ps[0]});
  return {qs:qs,i:0,score:0,pick:null,built:[],checked:false,ok:false};
}
function quizTotal(Q){return Q.qs.filter(function(q){return q.k!=="shd"}).length}
function stepPractice(L){
  if(!V.q)V.q=makeQuiz(L);
  var Q=V.q;
  if(Q.i>=Q.qs.length){
    return '<div class="card" style="align-items:center;text-align:center"><h2>'+t("qDone")+'</h2><div class="bigw">'+t("score")(Q.score,quizTotal(Q))+'</div>'+
     '<button class="btn" data-act="again">'+t("again")+'</button><button class="btn ghost" data-act="step" data-v="5">'+t("next")+'</button></div>';
  }
  var q=Q.qs[Q.i],pct=Math.round(Q.i/Q.qs.length*100),h='<div class="prog"><div class="bar"><i style="width:'+pct+'%"></i></div><span class="small muted">'+(Q.i+1)+'/'+Q.qs.length+'</span></div><div class="card qbox">';
  var optHtml=function(fn,cls){return '<div class="opts'+(cls||"")+'">'+q.o.map(function(o,i){
    var c="opt";if(Q.pick!==null){if(o===q.w)c+=" right";else if(i===Q.pick)c+=" wrong"}
    return '<button class="'+c+'" data-act="pick" data-i="'+i+'"'+(Q.pick!==null?' disabled':'')+'>'+fn(o)+'</button>'}).join("")+'</div>'};
  var fb="";
  if(Q.pick!==null){fb=q.o[Q.pick]===q.w?'<div class="fb ok">'+t("right")+'</div>':'<div class="fb no">'+t("wrong")+' '+(q.k==="nat"?nat(q.w):tgt(q.w))+'</div>'}
  if(q.k==="img"){h+='<span class="lbl">'+t("qImg")+'</span><div class="bigpic" aria-hidden="true">'+q.w.em+'</div>'+optHtml(tgt)+fb}
  else if(q.k==="aud"){h+='<span class="lbl">'+t("qAud")+'</span><div class="row c">'+playBtn(tgt(q.w),0.85)+playBtn(tgt(q.w),0.6)+'</div>'+optHtml(tgt)+fb}
  else if(q.k==="nat"){h+='<span class="lbl">'+t("qNat")+'</span><div class="bigw">'+tgt(q.w)+'</div><div class="row c">'+playBtn(tgt(q.w),0.85)+'</div>'+optHtml(nat)+fb}
  else if(q.k==="pch"){h+='<span class="lbl">'+t("qSay")+'</span><div class="qs">'+nat(q.w)+'</div>'+optHtml(tgt," one")+fb}
  else if(q.k==="build"){
    h+='<span class="lbl">'+t("qBuild")+'</span><div class="qs">'+nat(q.p)+'</div><div class="row c">'+playBtn(tgt(q.p),0.85)+'</div>'+
     '<div class="area" aria-label="'+esc(t("qBuild"))+'">'+Q.built.map(function(b,bi){return '<button class="tok" data-act="unbuild" data-i="'+bi+'"'+(Q.checked?' disabled':'')+'>'+q.pool[b].s+'</button>'}).join("")+'</div>'+
     '<div class="row c">'+q.pool.map(function(p,pi){return '<button class="tok'+(Q.built.indexOf(pi)>=0?' used':'')+'" data-act="build" data-i="'+pi+'"'+(Q.built.indexOf(pi)>=0||Q.checked?' disabled':'')+'>'+p.s+'</button>'}).join("")+'</div>';
    if(Q.checked)h+=Q.ok?'<div class="fb ok">'+t("right")+'</div>':'<div class="fb no">'+t("wrong")+' '+tgt(q.p)+'</div>';
    else h+='<div class="row c"><button class="btn ghost sm" data-act="clear">'+t("clear")+'</button><button class="btn sm" data-act="check"'+(Q.built.length!==q.pool.length?' disabled':'')+'>'+t("check")+'</button></div>';
  }
  else if(q.k==="shd"){
    var r=rom(q.p);
    h+='<span class="lbl">'+t("qShd")+'</span><div class="qs">'+tgt(q.p)+'</div>'+(r?'<p class="rom" style="text-align:center">'+r+'</p>':'')+'<p class="muted small" style="text-align:center">'+nat(q.p)+'</p><div class="row c">'+playBtn(tgt(q.p),0.9)+playBtn(tgt(q.p),0.6)+'</div><p class="muted small" style="text-align:center">'+t("shdNote")+'</p>';
  }
  var needNext=(q.k==="shd")||(Q.pick!==null)||(q.k==="build"&&Q.checked);
  if(needNext)h+='<button class="btn" data-act="nextq">'+(q.k==="shd"?t("shdBtn"):t("cont"))+'</button>';
  return h+'</div>';
}
function stepFinish(L){
  var cards=L.phrases.map(function(w){return '<span class="chip">'+tgt(w)+'</span>'}).join("");
  return '<div class="card"><p>'+t("fin1")+'</p><div class="chips">'+cards+'</div>'+
   (isDone(L)?'<div class="fb ok">'+t("finDone")+'</div><a class="btn" href="#review">'+t("goReview")+'</a>':'<button class="btn" data-act="finish">'+t("finBtn")+'</button>')+'</div>';
}
function lessonView(){
  var L=LS(),st=T[ui()].steps,body=[stepWords,stepPhrases,stepDialogue,stepGram,stepPractice,stepFinish][V.step](L);
  return '<div><span class="lbl">'+(ui()==="pt"?"Lição ":"Урок ")+(V.li+1)+' · '+L.title[ui()]+'</span></div><div class="steps" role="tablist">'+st.map(function(s,i){
    return '<button class="'+(i===V.step?"on":"")+'" data-act="step" data-v="'+i+'" role="tab" aria-selected="'+(i===V.step)+'">'+(i+1)+'. '+s+'</button>'}).join("")+'</div>'+body+
   '<div class="row sb"><button class="btn ghost sm" data-act="step" data-v="'+Math.max(0,V.step-1)+'"'+(V.step===0?' disabled':'')+'>'+t("back")+'</button>'+
   '<button class="btn sm" data-act="step" data-v="'+Math.min(5,V.step+1)+'"'+(V.step===5?' disabled':'')+'>'+t("next")+'</button></div>';
}

/* ---------- revisão espaçada (caixas de Leitner) ---------- */
var INTV={1:0,2:1,3:3,4:7,5:14};
function cardOf(id){
  var p=id.split(":"),L=LESSONS.filter(function(x){return x.id===p[1]})[0];if(!L)return null;
  var list=p[0]==="v"?L.vocab:L.phrases;
  return {o:list.filter(function(x){return x.id===p[2]})[0],isV:p[0]==="v"};
}
function startReview(all){var c=S.cards[S.track];V.rv={q:shuffle((all?Object.keys(c):dueIds()).filter(function(k){return cardOf(k)&&cardOf(k).o})),i:0,show:false,all:!!all,track:S.track}}
function reviewView(){
  var c=S.cards[S.track],total=Object.keys(c).length;
  if(!V.rv||V.rv.track!==S.track)startReview(false);
  var R=V.rv;
  if(R.i>=R.q.length){
    if(R.q.length>0)return '<h1>'+t("rvTitle")+'</h1><div class="card" style="align-items:center;text-align:center"><h2>'+t("rvEnd")+'</h2><p class="muted">'+t("rvEndTxt")+'</p><a class="btn ghost" href="#home">'+t("backHome")+'</a></div>';
    if(total===0)return '<h1>'+t("rvTitle")+'</h1><div class="card" style="align-items:center;text-align:center"><h2>'+t("rvEmpty")+'</h2><p class="muted">'+t("rvNone")+'</p><a class="btn" href="#home">'+t("goLesson")+'</a></div>';
    var nx=Math.min.apply(null,Object.keys(c).map(function(k){return c[k].due}))-today();
    return '<h1>'+t("rvTitle")+'</h1><div class="card" style="align-items:center;text-align:center"><h2>'+t("rvEmpty")+'</h2><p class="muted">'+t("rvNext")(Math.max(1,nx))+'</p><button class="btn ghost" data-act="rvall">'+t("rvAll")+'</button></div>';
  }
  var id=R.q[R.i],cd=cardOf(id),o=cd.o,r=rom(o);
  var front=(cd.isV?'<div class="bigpic" aria-hidden="true">'+o.em+'</div>':'')+'<div class="q">'+nat(o)+'</div>';
  var back=R.show?'<div class="a">'+tgt(o)+'</div>'+(r?'<div class="rom">'+r+'</div>':'')+'<div class="row">'+playBtn(tgt(o),0.9)+playBtn(tgt(o),0.6)+'</div>':'';
  var box=c[id]?c[id].box:1;
  return '<h1>'+t("rvTitle")+'</h1><div class="prog"><div class="bar"><i style="width:'+Math.round(R.i/R.q.length*100)+'%"></i></div><span class="small muted">'+(R.q.length-R.i)+' '+t("rvLeft")+'</span></div>'+
   '<div class="card flash"><span class="lbl">'+t("box")+' '+box+'</span>'+front+back+'</div>'+
   (R.show?'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn ghost" data-act="rvbad">'+t("rvBad")+'</button><button class="btn" data-act="rvgood">'+t("rvGood")+'</button></div>':'<button class="btn" data-act="rvshow">'+t("rvShow")+'</button>');
}

/* ---------- alfabeto e sons ---------- */
function soundsView(){
  var ru=S.track==="ru",list=ru?ALPHA:PTS,names=t("groups"),sel=list[Math.min(V.sel,list.length-1)];
  var r=ru?translit(sel.ex):"";
  var d='<div class="card detail"><div class="row sb"><span class="big">'+sel.k+'</span><div class="row">'+playBtn(sel.ex,0.9)+playBtn(sel.ex,0.6)+(sel.ex2?playBtn(sel.ex2,0.9,sel.ex2):'')+'</div></div>'+
   '<div><span class="lbl">'+t("ex")+'</span><div style="font-size:1.4rem;font-weight:700">'+sel.ex+(sel.ex2?' · '+sel.ex2:'')+'</div>'+
   '<div class="muted">'+(r?r+' · ':'')+sel.tr+(sel.tr2?' · '+sel.tr2:'')+'</div></div><p class="small">'+sel.h+'</p></div>';
  var groups=names.map(function(n,gi){
    var items=list.map(function(x,i){return {x:x,i:i}}).filter(function(z){return z.x.g===gi});
    if(!items.length)return "";
    return '<section><h3 style="margin-bottom:10px">'+n+'</h3><div class="tiles">'+items.map(function(z){
      return '<button class="tile'+(z.i===V.sel?" on":"")+'" data-act="sel" data-i="'+z.i+'" aria-label="'+esc(z.x.k)+'">'+z.x.k+'</button>'}).join("")+'</div></section>'}).join("");
  return '<h1>'+t("alTitle")+'</h1><p class="muted">'+t("alSub")+'</p>'+d+groups;
}

/* ---------- progresso ---------- */
function progressView(){
  var c=S.cards[S.track],ks=Object.keys(c),counts=[0,0,0,0,0];
  ks.forEach(function(k){counts[c[k].box-1]++});
  var firm=ks.filter(function(k){return c[k].box>=3}).length,mx=Math.max(1,Math.max.apply(null,counts));
  var td=today(),loc=ui()==="pt"?"pt-BR":"ru-RU",wk="";
  for(var i=6;i>=0;i--){
    var d=new Date(Date.now()-i*864e5),on=S.days.indexOf(td-i)>=0;
    wk+='<div><i class="'+(on?"on":"")+'"></i><span>'+d.toLocaleDateString(loc,{weekday:"short"}).replace(".","")+'</span></div>';
  }
  var done=LESSONS.filter(isDone).length;
  return '<h1>'+t("prTitle")+'</h1><div class="stats"><div class="stat"><span class="muted small">'+t("stStreak")+'</span><b>'+streak()+'</b></div>'+
   '<div class="stat"><span class="muted small">'+t("stLessons")+'</span><b>'+done+'/'+LESSONS.length+'</b></div>'+
   '<div class="stat"><span class="muted small">'+t("stFirm")+'</span><b>'+firm+'</b></div></div>'+
   '<section class="card"><span class="lbl">'+t("week")+'</span><div class="week">'+wk+'</div></section>'+
   '<section class="card"><span class="lbl">'+t("boxes")+'</span><div class="boxes">'+counts.map(function(n,i){
     return '<div><span>'+n+'</span><i style="height:'+Math.round(n/mx*80)+'%"></i><span>'+(i+1)+'</span></div>'}).join("")+'</div></section>'+
   '<section class="card"><span class="lbl">'+t("notesT")+'</span><p class="small muted">'+t("notes")+'</p></section>'+
   (V.confirm?'<div class="card"><p>'+t("resetQ")+'</p><div class="row"><button class="btn sm" data-act="resetyes" style="background:var(--err);color:#fff">'+t("yes")+'</button><button class="btn ghost sm" data-act="resetno">'+t("no")+'</button></div></div>':
     '<button class="btn ghost sm" data-act="reset" style="align-self:flex-start">'+t("reset")+'</button>');
}
