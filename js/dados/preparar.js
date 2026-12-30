LESSONS.forEach(function(L){
  L.vocab.forEach(function(o){o.ru=ac(o.ru)});
  L.phrases.forEach(function(o){o.ru=ac(o.ru)});
  L.dlg.lines.forEach(function(o){o.ru=ac(o.ru)});
  L.gram.ru.title=ac(L.gram.ru.title);
  L.gram.ru.text=L.gram.ru.text.map(ac);
  L.gram.ru.ex=L.gram.ru.ex.map(function(x){return [ac(x[0]),x[1]]});
});
