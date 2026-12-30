/* ---------- render e eventos ---------- */
var VIEWS={home:homeView,lesson:lessonView,review:reviewView,sounds:soundsView,progress:progressView};
function render(){
  document.body.setAttribute("data-track",S.track);
  document.documentElement.lang=ui()==="pt"?"pt-BR":"ru";
  document.getElementById("app").innerHTML=header()+'<main>'+VIEWS[V.view]()+'</main>'+nav();
}
function route(){
  var h=(location.hash||"").slice(1);V.view=VIEWS[h]?h:"home";
  if(V.view==="review")V.rv=null;
  V.confirm=false;render();window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);

function finishLesson(){
  var L=LS();if(isDone(L))return;
  S.done[lkey(L)]=true;S.xp+=20;touch();
  var td=today(),c=S.cards[S.track];
  L.vocab.forEach(function(w){var k="v:"+L.id+":"+w.id;if(!c[k])c[k]={box:1,due:td}});
  L.phrases.forEach(function(p){var k="p:"+L.id+":"+p.id;if(!c[k])c[k]={box:1,due:td}});
  save();
}
function gradeCard(good){
  var R=V.rv,id=R.q[R.i],c=S.cards[S.track];
  if(!R.all&&c[id]){
    if(good){c[id].box=Math.min(5,c[id].box+1);c[id].due=today()+INTV[c[id].box];S.xp+=5}
    else{c[id].box=1;c[id].due=today();R.q.push(id)}
    touch();save();
  }
  R.i++;R.show=false;
}
function resetLessonState(){V.step=0;V.q=null;V.tr={};V.rev={};V.hide=false}
document.addEventListener("click",function(e){
  var b=e.target.closest("[data-act]");if(!b||b.disabled)return;
  var a=b.dataset.act,Q=V.q,L=LS();
  switch(a){
    case "track":S.track=b.dataset.v;V.rv=null;V.sel=0;resetLessonState();save();render();return;
    case "say":sayNow(b.dataset.t,parseFloat(b.dataset.r)||0.9);return;
    case "lsn":V.li=parseInt(b.dataset.i,10);resetLessonState();V.view="lesson";location.hash="lesson";break;
    case "step":V.step=parseInt(b.dataset.v,10);break;
    case "seq":saySeq(L.dlg.lines.map(tgt));return;
    case "hide":V.hide=!V.hide;V.rev={};V.tr={};break;
    case "bub":
      var i=parseInt(b.dataset.i,10),ln=L.dlg.lines[i];
      if(V.hide&&ln.w==="you"&&!V.rev[i]){V.rev[i]=true}else{V.tr[i]=!V.tr[i]}
      sayNow(tgt(ln),0.85);break;
    case "pick":
      var q=Q.qs[Q.i],idx=parseInt(b.dataset.i,10);Q.pick=idx;
      if(q.o[idx]===q.w){Q.score++;S.xp+=5;touch();save()}
      break;
    case "build":Q.built.push(parseInt(b.dataset.i,10));break;
    case "unbuild":Q.built.splice(parseInt(b.dataset.i,10),1);break;
    case "clear":Q.built=[];break;
    case "check":
      var qb=Q.qs[Q.i];Q.checked=true;
      Q.ok=Q.built.map(function(p){return qb.pool[p].s}).join(" ")===tgt(qb.p);
      if(Q.ok){Q.score++;S.xp+=5;touch();save()}
      break;
    case "nextq":Q.i++;Q.pick=null;Q.built=[];Q.checked=false;Q.ok=false;break;
    case "again":V.q=makeQuiz(L);break;
    case "finish":finishLesson();break;
    case "rvshow":V.rv.show=true;break;
    case "rvgood":gradeCard(true);break;
    case "rvbad":gradeCard(false);break;
    case "rvall":startReview(true);break;
    case "sel":V.sel=parseInt(b.dataset.i,10);var list=S.track==="ru"?ALPHA:PTS;sayNow(list[V.sel].ex,0.9);break;
    case "reset":V.confirm=true;break;
    case "resetno":V.confirm=false;break;
    case "resetyes":S=def();V.rv=null;resetLessonState();V.confirm=false;save();break;
    default:return;
  }
  var y=window.scrollY;render();if(a==="step"||a==="lsn")window.scrollTo(0,0);else window.scrollTo(0,y);
});

route();
