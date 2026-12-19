globalThis.localStorage={getItem(){return null},setItem(){}};
require('../panchang.js');require('../core.js');
const K=globalThis.KC,A=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b)){console.log('FAIL',m,a,b);process.exitCode=1}};
A(K.weekMonday({year:2026,week:1}),'2025-12-29','w1');A(K.weekMonday({year:2026,week:53}),'2026-12-28','w53');
A(K.monthGrid(2026,1)[0].days,[null,null,null,'2026-01-01','2026-01-02','2026-01-03','2026-01-04'],'grid');A(K.monthGrid(2026,1)[4].days[5],'2026-01-31','grid2');
A(K.dayTitle('2026-01-01'),'Thursday, 1','dt');A(K.weekBoxTitle('2025-12-29'),'29, Monday','wbt');
const w=K.Period.of('W','2026-01-01');A(K.Period.code(w),'2026-W01','pc');A(K.Period.start(w),'2025-12-29');A(K.Period.end(w),'2026-01-04');
A(K.Period.days(K.Period.parse('2026-02')).length,28);const q=K.Period.parse('2026-Q4');A(K.Period.start(q),'2026-10-01');A(K.Period.end(q),'2026-12-31');A(K.Period.days(q).length,92);
A(K.weeksInWeekYear(2026),53);A(K.weekOf('2027-01-01'),{year:2026,week:53});A(K.Period.code(K.Period.step(K.Period.parse('2026-01'),-1)),'2025-12');
// checklists & todos
const S=K.Store,d='2026-03-14';const i=K.Repo.newTodo(d,'Buy milk',1,9);A(i,0);A(K.Repo.todos(d).length,8);A(K.Repo.todos(d)[0].quadrant,1);A(S.get('d|2026-03-14|prio|0|h'),'09');
K.L.setDone(K.Keys.todo(d),0,true);A(K.Repo.todoProgress(d),[1,1]);
// backup roundtrip incl escapes
S.put('d|2026-03-14|notes','line1\nline2\ttab\\slash');const enc=K.encodeBackup();const dec=K.decodeBackup(enc).entries;A(dec.find(e=>e.key==='d|2026-03-14|notes').value,'line1\nline2\ttab\\slash','bk');
A(K.parseAmount('₹ 1,250.50'),1250.5);A(K.parseAmount('abc'),0);
A(K.weightedTotals(['5','2'],[['10','3'],['4','x']]),[56,20]);A(K.winner([56,20],[true,true]),0);
A(K.WeekPlanner.dayIn({year:2026,week:51},'Tue'),'2026-12-15');A(K.WeekPlanner.matchCategory('Groceries at DMart',['Food & groceries','Travel']),0);
A(K.search('milk')[0].label,'Saturday, 14 March 2026 · To-do');
console.log('core tests done', process.exitCode?'with failures':'all passed');
