globalThis.localStorage={getItem(){return null},setItem(){}};
require('../panchang.js');require('../core.js');
const K=globalThis.KC,fs=require('fs');
const txt=fs.readFileSync('./backup.txt','utf8');
const {entries}=K.decodeBackup(txt);K.Store.replaceAll(entries);
console.log('roundtrip identical:', K.encodeBackup()===txt, entries.length,'entries');
const num=v=>v===null?'null':(Number.isInteger(v)?v.toFixed(1):String(v));
const arr=a=>'['+a.join(', ')+']';
let out='';const today='2026-12-19';
for(const code of ['2026-W51','2026-12','2026-Q4','2026']){const s=K.buildSummary(K.Period.parse(code),today);
out+=`${code} active=${s.activeDays} todos=${s.todos.length}/${s.todosDone} errands=${s.errands.length} matrix=${arr(s.matrix.map(q=>q.length))} shop=${s.shopping.length} still=${s.stillToBuy().length} dec=${s.decisions.length} j=${s.journals.length} books=${arr(s.books.map(b=>b.name+':'+b.ticked+'/'+b.listed))} ex=${s.exerciseSessions} habits=${arr(s.habits.map(h=>h.ticked))}/${s.habitDays} water=${num(K.avgValue(s.water))} sleep=${num(K.avgValue(s.sleep))} steps=${num(K.avgValue(s.steps))} mood=${num(K.avgValue(s.mood))} energy=${num(K.avgValue(s.energy))} exp=${num(s.expenseTotal)} grat=${s.gratitude.length} ch=${s.challenges.length}\n`;}
const b=K.WeekPlanner.budget({year:2026,week:51});
out+=`budget cap=${num(b.cap)} spent=${num(b.totalSpent)} other=${num(b.unplannedSpent)} lines=${arr(b.lines.map(l=>l.category+':'+num(l.spent)))}\n`;
out+='search='+K.search('walk').map(h=>h.label).join('|')+'\n';
fs.writeFileSync('./summary_js.txt',out);
