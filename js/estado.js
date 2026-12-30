/* ---------- estado ---------- */
function def(){return {track:"ru",xp:0,done:{},cards:{ru:{},pt:{}},days:[]}}
function load(){try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r),d=def();for(var k in o)d[k]=o[k];if(!d.cards.ru)d.cards.ru={};if(!d.cards.pt)d.cards.pt={};return d}}catch(e){}return def()}
var S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function ui(){return S.track==="ru"?"pt":"ru"}
function t(k){return T[ui()][k]}
function tgt(o){return S.track==="ru"?o.ru:o.pt}
function nat(o){return S.track==="ru"?o.pt:strip(o.ru)}
function rom(o){return S.track==="ru"?translit(o.ru):""}
function LS(){return LESSONS[V.li]}
function lkey(L){return S.track+":"+L.id}
function touch(){var d=today();if(S.days.indexOf(d)<0){S.days.push(d);S.days=S.days.slice(-60)}}
function streak(){var c=0,d=S.days.indexOf(today())>=0?today():today()-1;while(S.days.indexOf(d)>=0){c++;d--}return c}
var V={view:"home",li:0,step:0,q:null,rv:null,sel:0,confirm:false,tr:{},hide:false,rev:{}};
