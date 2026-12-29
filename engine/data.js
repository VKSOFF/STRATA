(()=>{
'use strict'
const $=q=>document.querySelector(q),range=n=>Array.from({length:n},(_,i)=>i),pick=a=>a[Math.random()*a.length|0],clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x),ids=o=>Object.keys(o).map(Number),amt=o=>Object.values(o).reduce((a,b)=>a+b,0),money=n=>Math.floor(n).toLocaleString('ru-RU'),clock=n=>String(Math.floor(n/60)).padStart(2,0)+':'+String(Math.floor(n%60)).padStart(2,0),day=()=>Math.floor(Date.now()/86400000)
const D=[],levels=['Обычный','Необычный','Редкий','Эпический','Легендарный'],colors=['#e3e6fb','#58edbb','#69bbff','#d896ff','#ffc044'],mods='Прицел Магазин Глушитель Приклад Рукоять Ствол Фонарь Лазер'.split(' ')
function add(k,list,kg,base){
 list=typeof list==='string'?list.split('|'):list
 list.forEach((name,i)=>{
 let id=D.length,q=Math.floor(i*4/list.length),slot=id<45?'gun':k==='armor'?k:k==='bag'?(i%2?'safe':'bag'):k==='mod'?'m'+i%8:k==='ammo'?'round':k==='grenade'?'bomb':''
 if(id<45&&[20,21,29,37,44].includes(id)||id>=236)q=4
 if(k==='armor')q=i/3|0
 if(k==='bag')q=i>>1
 D.push({id,i,k,name,slot,q,kg,price:Math.round(base*[1,1.9,4,13,65][q]*(1+i%3*.09)),art:itemArt(k,i),trade:q<4})
 })
}
add('gun','Пистолет Крот|ПП Иней|Карабин Вектор|Помпа Кряж|Винтовка Дозор|Револьвер Яр|ПП Метель|Автомат Тайга|Двустволка Карст|Винтовка Тундра|Пистолет Искра|ПП Сойка|Автомат Полюс|Дробовик Заслон|Винтовка Штиль|Револьвер Буря|ПП Север|Автомат Разлом|Помпа Раскат|Винтовка Вершина|Пистолет Заря|ПП Орион',2.4,4100)
add('energy','Лазер Луч|Разрядник М2|Пульсар|Ионный резак|Плазмомёт|Шторм|Дуга|Фотон',2.6,5400)
add('tool','Гвоздомёт|Клепальщик|Шлакобой|Гарпун|Болтомёт|Рельсотрон|Пробойник|Копьё недр',3,3700)
add('melee','Монтажка|Тесак|Ледоруб|Кирка|Дубинка|Плазменный нож|Молот шахтёра',1,2200)
add('ammo',range(20).map(i=>['9 мм','5,6 мм','12 калибр','Импульс','Картридж'][i%5]+' · '+['штатный','бронебойный','огонь','взрыв'][i/5|0]),.4,480)
add('mod',range(30).map(i=>mods[i%8]+' М'+(1+(i>>3))),.3,1450)
add('armor',range(15).map(i=>['Шлем','Жилет','Костюм'][i%3]+' '+['Штольня','Дозор','Мерзлота','Титан','Цитадель'][i/3|0]),3,3200)
add('bag',range(10).map(i=>(i%2?'Сейф ':'Рюкзак ')+['Тропа','Склон','Дельта','Пик','Атлант'][i>>1]),1,2100)
add('med','Малая аптечка|Бинт|Кофеин|Реаниматор|Полевая аптечка|Гемостатик|Адреналин|Реаниматор М2|Нанокомплект|Биогель|Сверхстим|Реаниматор М3',.4,600)
add('grenade','Осколочная|Светошумовая|ЭМИ|Криогенная|Напалм|Дымовая|Фугас|Импульсная|Огненный рой|Сингулярность',.7,1400)
add('electronic','Провод|Диод|Микросхема|Аккумулятор|Конденсатор|Транзистор|Сервопривод|Датчик|Кварц|Модем|Процессор|Видеочип|Спектрометр|Нейроматрица|Квантовый блок',.4,1700)
add('part','Металлолом|Пружина|Шестерня|Подшипник|Поршень|Гидравлика|Шпиндель|Муфта|Фильтр|Редуктор|Коронка|Турбина|Гироскоп|Теплообменник|Сопло',.8,1300)
add('ore','Железо|Уголь|Медь|Никель|Серебро|Вольфрам|Титан|Платина|Рутений|Ванадий|Иридий|Холодный кварц',1,1800)
add('chemical','Смазка|Растворитель|Полимер|Смола|Сорбент|Топливо|Изотоп|Гелий-3',.5,1600)
add('bio','Мох|Грибница|Панцирь|Пыльца|Фермент|Сердце улья',.4,1800)
add('junk','Кружка|Мультитул|Компас|Карманные часы|Медаль|Термос|Серебряная цепь|Чёрный ящик|Плёнка|Бинокль|Радиостанция|Объектив|Старая монета|Резной идол|Кольцо|Золотая печать|Звёздный глобус|Призма|Старинная брошь|Камень зари',.6,3100)
add('blueprint',range(12).map(i=>'Схема №'+(i+1)),.1,4900)
add('key','Служебная карта|Ключ от шахты|Инженерный пропуск|Ключ диспетчера|Чип доступа|Мастер-ключ',.1,3600)
add('log','Лента диспетчера|Запись смотрителя|Полевой дневник|Скважина 17|Отчёт геолога|Последний вылет|Протокол сна|Код запуска|Чертёж лифта|Финальная передача|Ядро проходчика|Сердце часового|Яйцо матки|Печать капитана',.3,520)
// Keep the historic numeric IDs allocated. Only the original suit ID in each rarity is a new item.
function canonicalItem(i){return Number.isInteger(i)&&i>=95&&i<=109?97+3*Math.floor((i-95)/3):i}
for(let i=95;i<=109;i++)if(i!==canonicalItem(i)){
 const suit=D[canonicalItem(i)];D[i]={...suit,id:i,legacy:true,canonical:suit.id,trade:false}
}
const activeItems=D.filter(d=>!d.legacy)
// One-for-one conversions retain all items, without changing unrelated IDs, progress or cash.
function migrateSuitCounts(o){
 if(!o)return;
 for(const i of ids(o)){const j=canonicalItem(i);if(j!==i){o[j]=(o[j]||0)+o[i];delete o[i]}}
}
function migrateSuitRefs(a){return Array.isArray(a)?[...new Set(a.map(canonicalItem))]:a}
function migrateSuitState(state){
 if(!state)return;
 migrateSuitCounts(state.stock);
 for(const g of [state.gear,state.raid?.g])if(g&&g.armor!=null)g.armor=canonicalItem(g.armor);
 for(const i of ids(state.wear||{})){const j=canonicalItem(i);if(j!==i){state.wear[j]=Math.max(state.wear[j]||0,state.wear[i]);delete state.wear[i]}}
 for(const prop of ['fav','lock'])if(Array.isArray(state[prop]))state[prop]=migrateSuitRefs(state[prop]);
 for(const job of state.jobs||[])job.i=canonicalItem(job.i);
 const a=state.raid;if(!a)return;
 // A previously protected old stack must not silently insure a different unprotected stack of the same new suit.
 const protectedCounts={};for(const i of new Set(a.secure||[])){const j=canonicalItem(i);protectedCounts[j]=(protectedCounts[j]||0)+Math.min(a.bag?.[i]||0,a.secureLimit?.[i]??Infinity)}
 migrateSuitCounts(a.bag);
 if(Array.isArray(a.secure)){
  a.secure=migrateSuitRefs(a.secure);
  for(const [key,n] of Object.entries(protectedCounts)){const i=+key;if(i>=95&&i<=109&&n<(a.bag?.[i]||0))(a.secureLimit??={})[i]=n}
 }
 for(const b of a.boxes||[]){b.i=canonicalItem(b.i);migrateSuitCounts(b.items);migrateSuitCounts(b.native)}
}
const maps='Жилой сектор|Грузовой терминал|Споровая долина|Буровой комплекс|Обогатительная фабрика|Военный аэродром|Подземная лаборатория|Реакторный комплекс|Сверхглубокая шахта|Орбитальная станция'.split('|')
const stories=['В посёлке все часы остановились в 04:17. Последняя смена увела детей к терминалу.','Медицинские контейнеры с людьми отправили в лес. Получатель засекречен.','В корнях деревьев слышен сигнал. На коре выжжены номера скважин.','Из скважины прозвучал голос диспетчера, погибшего за год до аварии.','Кристаллы записывают нервные импульсы. Образцы забрали военные.','Пилоты вскрыли лабораторию, узнав, что приказ об эвакуации поддельный.','Тысячи людей погружены в сон. Машины приняли их общую память за командира.','Если разомкнуть контур реактора, сигнал пробуждения дойдёт до шахты.','Ядро передало код возврата. Осталось включить передатчик на орбите.','Внизу снова идут часы. В эфире звучат имена проснувшихся. Колония жива.']
const floors=[1,1,1,2,2,1,4,2,6,3],bossNames=['Проходчик','Часовой','Матка','Командир'],maxhp=[35,85,70,50,50,65,65],parts=['Голова','Грудь','Живот','Левая рука','Правая рука','Левая нога','Правая нога']
const skills=['Спринт +18%','Силы +35','Ноша +8 кг','Рывок дешевле на 50%','Перезарядка −25%','Урон +12%','Патроны +50%','Первый удар +50%','Щит +20','Лечение ×2','Одно воскрешение','Защита от взрывов','Шаги тише','Маскировка ночью','Тихий выстрел','Тень после рывка','Износ вдвое ниже','Детали в ящиках','Взлом шлюзов','Урон роботам +30%','Дальний сканер','Опыт за маяки ×2','Ещё один перевыбор','Взлёт быстрее на 3 с']
const effects=['Импульс|Рывок заряжает двойной выстрел','Метка|Повторные попадания сильнее на 25%','Сборка|Убийства дают 8 брони','Тень|Рывок скрывает на 2 секунды','Скорость|После победы скорость +40%','Дубль|Дополнительная пуля за выстрел','Осколки|Снаряды пробивают цель','Реакция|Побеждённые цели взрываются','Резерв|Каждая победа даёт 6 патронов','Разряд|Перезарядка оглушает соседей','Наниты|Усиленное лечение','Пульс|Без щита урон +55%','Регенерация|Лечение вне боя','Радар|Все противники на карте','Рама|Дополнительно 5 слотов и 8 кг','Сплав|Износ остановлен','Перегрузка|Урон +60%, входящий урон +25%','Сорвиголова|Скорость +30%','Очередь|Темп огня +50%','Шунт|Перезарядка вдвое быстрее','Хищник|Добивание слабых врагов','Контур|Плюс 50 брони','Каток|Перекат наносит урон','Холод|Попадания замедляют','Сапёр|Взрывы шире на 45%','До рассвета|Пережить смертельный удар','Стимулятор|Выносливость удвоена','Залп|Каждая пятая пуля тройная','Критик|Шанс двойного урона 25%','Дрейф|Прыжки не тратят сил'].map(x=>x.split('|'))
const combos=[[0,1,'Гроза','Взрывной удар после рывка'],[1,2,'Сталь','За метку +20 щита'],[3,4,'Засада','Двойной урон из тени'],[5,6,'Триада','Третий выстрел'],[7,24,'Сверхновая','Урон взрыва ×2'],[8,9,'Индукция','Разряд ранит'],[10,12,'Ремонт','Лечение чинит щит'],[11,16,'Ярость','Без щита урон ×2'],[13,14,'Курьер','Вес груза вдвое меньше'],[15,18,'Стабилизатор','Урон +30%'],[17,22,'Таран','Двойной урон рывка'],[19,27,'Шквал','Тройной урон каждый третий выстрел'],[20,23,'Хрупкость','Бонус по замедленным целям'],[21,25,'Бастион','Полное возрождение'],[26,29,'Полет','Рывок без задержки']]
function fresh(){return {cash:15000,tokens:2,stock:{0:1,38:1,97:1,110:1,120:4,123:2,142:7,157:9,172:5},gear:{gun:2,alt:0,round:46,bomb:132,armor:97,bag:112,safe:111},xp:0,level:1,points:1,known:[0,4],hot:[0,4],wear:{},plans:[],logs:[],jobs:[],work:1,storage:1,fav:[],lock:[],stats:[0,0,0,0,0],daily:{},high:0,cycle:0,zone:0,aim:1,music:true,fx:true,zoom:1,tag:'Пилот '+Math.floor(1000+Math.random()*8999),raid:null}}
let p=fresh(),r=null,view='main',menu='',s={},net={lots:[],top:[]},rev=0,online=false
// Recurring contract slots are independent of calendar days; epoch timestamps survive reload/offline time.
function contractDef(k,j){
 if(!Number.isInteger(k)||k<0||k>1||!Number.isInteger(j)||j<0||j>2)return null
 return {goal:[5,2,8][j]*(k?5:1),minutes:(k?[240,360,480]:[20,30,40])[j],cash:k?8000:1500,tokens:k?5:1,label:['Устранить противников','Успешно эвакуироваться','Вывезти добычу'][j]}
}
function ensureContracts(now=Date.now()){
 let changed=false
 if(!Array.isArray(p.contracts)){
  const d=Math.floor(now/86400000), legacy=p.daily||{}, periods=[d,-Math.floor((d+3)/7)]
  p.contracts=range(2).map(k=>range(3).map(j=>{
   const def=contractDef(k,j),old=Number(legacy[periods[k]]?.[j])||0
   // A negative legacy sentinel means reward already paid, even if later raids incremented it.
   return old<0?{progress:def.goal,readyAt:now+def.minutes*60000}:{progress:clamp(Math.floor(old),0,def.goal),readyAt:0}
  }));changed=true
 }
 for(let k=0;k<2;k++){
  if(!Array.isArray(p.contracts[k])){p.contracts[k]=[];changed=true}
  for(let j=0;j<3;j++){
   const def=contractDef(k,j),a=p.contracts[k][j]
   if(!a||!Number.isFinite(a.progress)||!Number.isFinite(a.readyAt)){p.contracts[k][j]={progress:0,readyAt:0};changed=true;continue}
   if(a.readyAt>0&&a.readyAt<=now){a.readyAt=0;a.progress=0;changed=true}
  }
 }
 return changed
}
function recordContractProgress(values,now=Date.now()){
 ensureContracts(now)
 for(let k=0;k<2;k++)for(let j=0;j<3;j++){
  const a=p.contracts[k][j],def=contractDef(k,j),gain=Number(values[j])||0
  if(!a.readyAt&&gain>0)a.progress=Math.min(def.goal,a.progress+Math.floor(gain))
 }
}
function claimContract(k,j,now=Date.now()){
 const def=contractDef(k,j);if(!def)return false
 ensureContracts(now);const a=p.contracts[k][j]
 if(a.readyAt||a.progress<def.goal)return false
 a.readyAt=now+def.minutes*60000;a.progress=def.goal;p.cash+=def.cash;p.tokens+=def.tokens
 return true
}
function inc(a,i,n=1){a[i]=(a[i]||0)+n;if(a[i]<=0)delete a[i]}
function receive(i,n=1){i=canonicalItem(i);inc(p.stock,i,n);if(D[i].k==='blueprint'&&!p.plans.includes(i))p.plans.push(i);if(i>=236&&!p.logs.includes(i))p.logs.push(i)}
const hot=i=>p.hot.includes(i),perk=i=>r.mods.includes(i),combo=i=>perk(combos[i][0])&&perk(combos[i][1]),rank=i=>D[i]?.q??-1,charge=i=>[1,2,3,2][i%4],power=()=>4+Math.floor(p.level/5)+Math.min(3,p.cycle),used=()=>p.hot.reduce((v,i)=>v+charge(i),0)
// Each pilot starts with two learned talents and one spending point. Every level adds a point.
function recoverTalentPoints(){
 const known=p.known;
 if(!Number.isSafeInteger(p.level)||p.level<1||!Number.isSafeInteger(p.points)||p.points<0||
 !Array.isArray(known)||new Set(known).size!==known.length||!known.includes(0)||!known.includes(4)||
 known.some(i=>!Number.isInteger(i)||i<0||i>=skills.length))return false;
 const remaining=Math.max(0,p.level-(known.length-2));
 if(p.points>=remaining)return false;
 p.points=remaining;return true;
}
function addPilotXP(xp){
 const old=p.level;
 p.xp+=xp;while(p.xp>=p.level*100){p.xp-=p.level*100;p.level++;p.points++}
 return p.level-old;
}
function changeTalent(i){
 if(!Number.isInteger(i)||i<0||i>=skills.length)return 'Неизвестный талант';
 if(!p.known.includes(i)){
  if(p.points<1)return 'Нет очков изучения. До следующего очка '+Math.max(0,p.level*100-p.xp)+' опыта.';
  p.points--;p.known.push(i);
  if(used()+charge(i)<=power()){p.hot.push(i);return 'Талант изучен и включён';}
  return 'Талант изучен. Для включения требуется ещё '+(used()+charge(i)-power())+' энергии.';
 }
 if(hot(i)){p.hot=p.hot.filter(a=>a!==i);return 'Талант выключен. Энергия освобождена.'}
 if(used()+charge(i)>power())return 'Не хватает '+(used()+charge(i)-power())+' энергии. Выключи другой талант.';
 p.hot.push(i);return 'Талант включён';
}

const cap=g=>[4,10,15,20,25,30][rank(g.bag)+1]+(r&&perk(14)?5:0),kg=g=>[5,15,22,30,40,50][rank(g.bag)+1]+(hot(2)?8:0)+(r&&perk(14)?8:0),weight=()=>ids(r.bag).reduce((n,i)=>n+D[i].kg*r.bag[i],0)*(combo(8)?.5:1),shield=g=>([0,30,50,75,100,125][rank(g.armor)+1])+(hot(8)?20:0)
function gun(id,g={}){
 let d=D[id],i=!d?7:id<22?id%5:id<30?5:id<38?6:7
 let [dmg,rate,clip,cal]=[[27,.35,12,0],[14,.13,26,0],[23,.2,24,1],[16,.73,6,2],[60,.86,6,1],[30,.27,20,3],[43,.49,9,4],[d?54:24,.4,0,-1]][i]
 return {i,cal,name:d?.name||'Кулаки',dmg:Math.round(dmg*(1+.2*(d?.q||0)+(g.m5!=null?.16:0))),rate,clip:Math.round(clip*(g.m1!=null?1.4:1))}
}
const price=(i,d=day())=>Math.ceil(D[canonicalItem(i)].price*(1+.14*Math.sin(canonicalItem(i)+d*.8))),sell=i=>Math.round(price(i)*(D[i].slot?.length?.valueOf()?.toString()?0.48:.75))

