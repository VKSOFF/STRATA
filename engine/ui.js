
const touch=matchMedia('(pointer:coarse)').matches,B=(a,l,cl='',off=false)=>`<button data-a="${a}" class="${cl}" ${off?'disabled':''}>${l}</button>`,P=(a,l,off=false)=>B(a,l,'primary',off),row=(...a)=>'<div class="row">'+a.join('')+'</div>',grid=a=>'<div class="grid">'+a.join('')+'</div>',openBtn=(m,l=m)=>B('open:'+m,l),wallet=()=>`<b>${money(p.cash)} STR</b>　<em>⬡ ${p.tokens}</em>`
const slots={gun:'Основное',alt:'Запасное',round:'Боезапас',bomb:'Гранаты',armor:'Броня',bag:'Рюкзак',safe:'Сейф',...Object.fromEntries(mods.map((v,i)=>['m'+i,v]))}
function salvage(i){
 const d=D[i];if(d.q===4)return null
 if(['gun','energy','tool','melee','mod','armor','bag'].includes(d.k))return {157:1,142:1}
 if(d.k==='junk')return {157:1}
 if(d.k==='grenade'||d.k==='med')return {142:1}
 return null
}
function itemDetails(i){
 const d=D[i],name=d.name,base=levels[d.q]+' · '+d.kg.toFixed(1)+' кг за шт. · Продажа '+sell(i)+' STR'
 let use=''
 if(i<45){const a=gun(i);use='Оружие · урон '+a.dmg+' · интервал '+a.rate+' с · '+(a.clip?'магазин '+a.clip+', '+D[a.cal+45].name.split(' · ')[0]:'ближний бой')}
 else if(d.k==='armor')use='Защита · '+[30,50,75,100,125][d.q]+' брони (базовая)'
 else if(d.k==='bag')use=d.slot==='safe'?'Сейф · '+(d.q+1)+' стопок сохраняются при гибели':'Рюкзак · '+[10,15,20,25,30][d.q]+' слотов · '+[15,22,30,40,50][d.q]+' кг'
 else if(d.k==='mod')use=['Прицел · радиус захвата 575 вместо 408','Магазин · ёмкость ×1,4','Глушитель · шум выстрела 0,08 вместо 1','Приклад · разброс очереди 0,032 вместо 0,065','Рукоять · время перезарядки ×0,8','Ствол · +16% базового урона','Фонарь · радиус света 425 вместо 320','Лазер · убирает случайный разброс'][d.i%8]
 else if(d.k==='med')use=i%4===3?'Реаниматор · одно восстановление после смертельного урона':'Аптечка · лечение 21 HP на каждую часть тела; 1,6 с применения'
 else if(d.k==='grenade')use='Гранаты · базовый урон '+(110+(i-132)*12)+' · радиус 151; эффекты по типу гранаты'
 else if(d.k==='ammo')use='Боеприпасы · '+['штатный урон','урон ×1,4','поджигает цель','взрыв при попадании'][Math.floor(d.i/5)]
 else if(d.k==='blueprint')use='Изучается после успешной эвакуации, открывает рецепт верстака №'+(d.i+1)
 else if(d.k==='key')use='Ключ от дополнительного шлюза соответствующего сектора'
 else if(d.k==='log')use='Сюжетная запись или трофей · не продаётся'
 else if(i===142||i===157)use='Материал производства на верстаке'
 else use='Ресурс для продажи снабженцу или другим пилотам'
 const out=salvage(i),parts=out?ids(out).map(j=>D[j].name+' ×'+out[j]).join(', '):'Не разбирается'
 return {name,base,use,parts}
}
const escAttr=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const detailText=i=>{const d=itemDetails(i);return [d.name,d.base,d.use,'Разбор: '+d.parts].join(' · ')}
const detailCard=i=>{const d=itemDetails(i);return '<div class="tile loot-detail"><span><b>'+d.name+'</b><small>'+d.base+'</small><p>'+d.use+'</p><small>Разбор: '+d.parts+'</small></span></div>'}
const item=(i,sub='')=>`<img src="${D[i].art}" title="${escAttr(detailText(i))}"><span title="${escAttr(detailText(i))}" style="color:${colors[rank(i)]}">${D[i].name}<small>${sub}</small></span>`
function containerPanel(){
 const a=r.boxes[s.box];if(!a)return P('close','Закрыть')
 const items=boxItems(a),i=s.id,side=s.side,quantity=side==='box'?items[i]:r.bag[i]
 const list=(obj,part)=>grid(ids(obj).map(j=>B('inspect:'+part+':'+j,item(j,'×'+obj[j]+' · '+(D[j].kg*obj[j]).toFixed(1)+' кг'),side===part&&i===j?'sel':'')))
 const details=quantity?detailCard(i)+row(side==='box'?P('transfer:take:'+1,'В рюкзак ×1')+B('transfer:take:'+quantity,'Всю стопку · '+quantity)+(D[i].k==='med'||(i<45&&r.g.gun==null&&r.g.alt==null)?B('transfer:quick:1',D[i].k==='med'?'В запас лечения':'В руки'):''):P('transfer:put:1','В контейнер ×1')+B('transfer:put:'+quantity,'Всю стопку · '+quantity)):'<p>Выбери предмет для подробностей и переноса.</p>'
 return `<h3>${ids(r.bag).length}/${cap(r.g)} слотов · ${weight().toFixed(1)}/${kg(r.g)} кг</h3>`+(s.notice?'<p class="warn">'+s.notice+'</p>':'')+'<div class="loot-columns"><div><h3>Контейнер · '+ids(items).length+'/12</h3>'+(ids(items).length?list(items,'box'):'<p>Пусто. Можно оставить груз.</p>')+'</div><div><h3>Рюкзак</h3>'+(ids(r.bag).length?list(r.bag,'bag'):'<p>Пусто</p>')+'</div></div>'+details+P('close','Закрыть')
}

function contractCountdown(ms){
 const seconds=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),sec=seconds%60
 return [h,m,sec].map(n=>String(n).padStart(2,'0')).join(':')
}
function contractState(a,def){return a.readyAt?'cooldown':a.progress>=def.goal?'ready':'active'}
function contractCard(k,j,now){
 const a=p.contracts[k][j],def=contractDef(k,j),state=contractState(a,def),reward=def.tokens+' ⬡ и '+money(def.cash)+' STR'
 return `<article class="contract-card" data-contract="${k}:${j}" data-state="${state}"><b>${def.label}</b><span>${a.progress}/${def.goal}</span><small>Награда: ${reward}</small>`+(state==='cooldown'?`<em>Контракт выполнен</em><small>Следующий через <time>${contractCountdown(a.readyAt-now)}</time></small>`:state==='ready'?`<em>Цель выполнена · награда доступна</em>${P('claim:'+k+':'+j,'Забрать награду')}`:`<small>В процессе</small><small>После награды: ожидание ${def.minutes<60?def.minutes+' мин':def.minutes/60+' ч'}</small>`)+`</article>`
}
function contractPanel(now=Date.now()){
 ensureContracts(now)
 return '<p>После получения награды новый контракт открывается по таймеру. Результаты рейдов во время ожидания не засчитываются.</p>'+range(2).map(k=>'<h2>'+['Обычные контракты','Сложные контракты'][k]+'</h2><div class="contract-grid">'+range(3).map(j=>contractCard(k,j,now)).join('')+'</div>').join('')
}
function refreshContractPanel(now=Date.now()){
 if(menu!=='Контракты')return
 ensureContracts(now)
 // Only the countdown or an expired card changes; do not rebuild the UI under a pointer press.
 for(let k=0;k<2;k++)for(let j=0;j<3;j++){
  const el=$('[data-contract="'+k+':'+j+'"]');if(!el?.dataset)continue
  const a=p.contracts[k][j],state=contractState(a,contractDef(k,j))
  if(el.dataset.state!==state)el.outerHTML=contractCard(k,j,now)
  else if(state==='cooldown'){const timer=el.querySelector('time');if(timer)timer.textContent=contractCountdown(a.readyAt-now)}
 }
}
const stations=[['Контракты',15,22],['Верстак',23,51],['Биржа',50,24],['Склад',81,40],['Таланты',85,68],['Архив',54,85]]
function drawUI(){
 keys={};stick={};mouse={};fire=false
 document.body.className=view==='raid'&&!menu?'cross':''
 $('#wall').style.backgroundImage='url("'+media[view==='ship'?'cabin':'dawn'].src+'")'
 $('#wall').style.display=view==='raid'?'none':'block';cv.style.display=view==='main'?'none':'block'
 let top=`<div class="corner">${B('sound',p.music?'♫ Вкл':'♫ Выкл')}${B('full','⛶')}${openBtn('Справка','?')}</div>`
 let html=view==='main'?top+`<div class="title">${P('play',r?'В рейд  ›':'На корабль  ›')}${openBtn('Профиль')+openBtn('Настройки')+openBtn('Справка','Как играть')}</div><div class="version">СЕВЕРНЫЙ ПРЕДЕЛ　 /　 ${window.STRATA_BUILD?.version||'0.9'}</div>`:view==='ship'?`<div class="top">${B('main','☰')}${openBtn('Профиль','Ур. '+p.level)} ${wallet()}</div><div class="corner">${openBtn('Настройки','⚙')+openBtn('Справка','?')+P('open:Высадка','В рейд  ›')}</div>`+stations.map(([m,x,y])=>`<button class="loc" data-a="open:${m}" style="left:${x}%;top:${y}%">${m}</button>`).join('')+'<div class="foot">WASD　·　E у станции　 /　 Нажми на название для доступа</div>':`<div class="hud">${B('pause','Ⅱ')+openBtn('Груз','Груз')+B('KeyM','Карта')}</div>`+(touch||p.pad?`<div class="pad">✥</div><div class="controls">${['F Свет','C Сесть','H Лечить','G Бомба','Q Смена','R Заряд','V Рывок','Space Прыг','J Огонь','E Взять'].map(k=>B('Key'+k.split(' ')[0],k.split(' ')[1],k[0]==='J'?'primary':'')).join('')}</div>`:'<div class="foot">E взять　 H лечить　 M карта　 Tab груз</div>')
 if(menu)html+=`<div class="shade"><section class="panel"><div class="head"><strong>${menu}</strong>${wallet()}${menu!=='Резонанс'?B('close','✕'):''}</div><div class="content">${panel()}</div></section></div>`
 $('#ui').innerHTML=html
}
function panel(){
 let i=s.id,d=D[i],g=p.gear
 switch(menu){
 case 'Справка':return `<h2>Северный предел</h2>После аварии колония замолчала. Собери десять записей и найди способ разбудить поселенцев.
 <p>1. На корабле открой «В рейд». Для разведки возьми бесплатный комплект. Иди вправо, нажми E у синего контейнера, затем у аптечки. Выбери одно из трёх усилений.</p>
 <p>2. Для быстрой добычи вернись к зелёному кругу слева. Нажми E и удерживай позицию до взлёта. Чтобы открыть следующий сектор, сначала забери жёлтый сигнал справа внизу. Фиолетовый шлюз требует ключ.</p>
 <p>3. За 16 минут надо покинуть сектор. При гибели пропадут груз и свой комплект. Сейф спасает выбранные стопки, кроме легендарных. Патрули учащаются. Усиления сгорают после вылета, таланты остаются.</p>
 <h3>Управление</h3><p>WASD — движение · Shift — бег · C — крадучись · V — рывок · пробел — прыжок · ЛКМ — огонь по курсору · J — по ближайшей цели · R — зарядить · Q — сменить оружие · G — граната · H — аптечка · F — свет · Tab — груз и здоровье · M — карта · Esc — пауза.</p>На телефоне используй левый круг и удерживай «Огонь». На корабле нажимай названия станций. Рейд останавливается в меню.`
 case 'Настройки':return grid([B('sound','Музыка · '+(p.music?'вкл':'выкл')),B('fx','Эффекты · '+(p.fx?'вкл':'выкл')),B('auto','Автозарядка · '+(p.auto===false?'выкл':'вкл')),B('pad','Экранные кнопки · '+(touch||p.pad?'вкл':'выкл')),B('full','Во весь экран')])+'<p>'+statusText()+'</p>'
 case 'Профиль':return `<h2>${p.tag}　 /　 Уровень ${p.level}</h2>${p.xp} из ${100*p.level} опыта · Цикл ${p.cycle+1} · ${statusText()}${grid(p.stats.map((v,j)=>'<div class="tile">'+['Вылеты','Возвраты','Победы в бою','Груз','Боссы'][j]+' <b>'+v+'</b></div>'))}<h3>Рейтинг пилотов</h3>${net.top.map(a=>a.tag+'　'+a.score).join('<br>')||'Пока нет записей'}<p>Новый цикл обнуляет имущество, уровни и сектора, добавляет энергию талантов до +3. Доступен после финала.</p>${B('reset',s.reset?'Подтвердить сброс':'Новый цикл','warn',!!r||!p.logs.includes(245))}`
 case 'Пауза':return row(P('close','Продолжить'),openBtn('Груз'),openBtn('Справка'),openBtn('Настройки'),B('main','Сохранить и выйти'),B('fail',s.fail?'Точно бросить груз?':'Сдаться','warn'))
 case 'Итоги':return result+P('close','На корабль')
 case 'Высадка':return `<h3>Сектор ${p.zone+1}　 /　 ${maps[p.zone]}　 ·　 ${bossNames[p.zone%4]}</h3>`+grid(maps.map((m,j)=>B('zone:'+j,(j>p.high?'▣ ':'')+(j+1)+' · '+m,j===p.zone?'sel':'',j>p.high)))+`<p>Доставь сигнал для доступа к следующему сектору. До бури 16 минут. Больше времени на поверхности — больше патрулей.</p>`+row(openBtn('Склад','Комплект'),openBtn('Таланты'),'<b>'+(D[g.gun]?.name||'Кулаки')+'</b> · '+cap(g)+' сл. / '+kg(g)+' кг · Сейф '+(rank(g.safe)+1))+grid([B('go:0','Налегке<small>Кулаки · 4 слота · 5 кг</small>'),B('go:1','Бесплатный<small>Пистолет · аптечка · без сейфа</small>'),P('go:2','Своя экипировка ›')])
 case 'Резонанс':return '<h2>Выбери усиление до конца рейда</h2>'+grid(r.options.map(j=>{let link=combos.find(([x,y])=>j===x&&perk(y)||j===y&&perk(x));return B('mod:'+j,'<span><b>'+effects[j][0]+'</b><p>'+effects[j][1]+'</p>'+(link?'<em>◆ '+link[2]+' · '+link[3]+'</em>':'')+'</span>')}))+B('reroll','Другие варианты · '+r.retry,'',!r.retry)
 case 'Контейнер':return containerPanel()
 case 'Груз':return row(...parts.map((n,j)=>n+' '+r.hp[j]+'/'+maxhp[j]),'<em>Броня '+r.armor+'</em>')+`<h3>${ids(r.bag).length}/${cap(r.g)} слотов · ${weight().toFixed(1)}/${kg(r.g)} кг · Сейф ${r.secure?.length||0}/${safe()}</h3>`+grid(ids(r.bag).map(j=>B('loot:'+j,item(j,'×'+r.bag[j]+' · '+sell(j)+' STR '+(r.secure?.includes(j)?'◆':'')),i===j?'sel':'')))+(d?detailCard(i)+row(B('secure','Сейф ◆','',!safe()||d.q===4),B('drop','Выбросить стопку')):'')+'<h3>Резонанс</h3>'+r.mods.map(j=>effects[j].join(' · ')).join('<br>')+'<p>'+combos.filter((a,j)=>combo(j)).map(a=>a.slice(2).join(' — ')).join('<br>')+'</p>'+P('close','Продолжить')
 case 'Таланты':return row('<div class="tile"><span>Очки изучения: <b>'+p.points+'</b><small>За каждый уровень +1 очко. До следующего: '+Math.max(0,p.level*100-p.xp)+' опыта.</small></span></div>','<div class="tile"><span>Энергия: <b>'+used()+' / '+power()+'</b><small>Свободно '+Math.max(0,power()-used())+' для включения изученных талантов.</small></span></div>')+'<p>Изучение расходует очко навсегда в текущем цикле. Включение и выключение бесплатны, но включённый талант занимает энергию. Каждые 5 уровней +1 к энергии.</p>'+['Движение','Оружие','Живучесть','Скрытность','Инженерия','Разведка'].map((n,k)=>'<em>'+n+'</em>'+grid(range(4).map(j=>{let a=k*4+j,known=p.known.includes(a),active=hot(a),need=charge(a),state=active?'Включён · Выключить':known?(used()+need<=power()?'Изучен · Включить':'Изучен · Не хватает энергии'):(p.points>0?'Не изучен · Изучить за 1 очко':'Не изучен · Нужно 1 очко');return B('skill:'+a,'<span>'+skills[a]+'<small>'+state+' · '+need+' эн.</small></span>',active?'sel':'')}))).join('')
 case 'Архив':return '<h2>Хроника тишины　'+p.logs.filter(j=>j<246).length+' / 10</h2>'+maps.map((m,j)=>'<p><b>'+m+'</b>　'+(p.logs.includes(236+j)?stories[j]:'Нет записи')+'</p>').join('')+openBtn('Каталог','Справочник · 250 предметов')
 case 'Контракты':return contractPanel()
 case 'Верстак':return `<h3>Мастерская ${p.work} / 5</h3>Схемы изучаются при доставке. Один заказ занимает 20 секунд. Очередь равна уровню мастерской.<p>${p.jobs.map(a=>D[a.i].name+' · '+Math.max(0,Math.ceil((a.at-Date.now())/1000))+' с').join(' / ')}</p>`+row(B('upgrade','Улучшить · 2 ⬡','',p.work>=5||p.tokens<2),B('refresh','Обновить'),openBtn('Биржа'))+grid(recipes.map((j,n)=>B('make:'+n,item(j,'Провод ×1 · Лом ×2'+(n>2?' · Схема '+(n-2):'')),'',!ready(n))))
 case 'Склад':case 'Биржа':case 'Каталог':return inventory()
 }
 return ''
}


const recipes=[120,123,132,2,7,10,19,23,36,99,104,108,116,117,129],ready=n=>p.jobs.length<p.work&&p.stock[157]>=2&&p.stock[142]>0&&(n<3||p.plans.includes(215+n))
function finish(){
 let a=p.jobs.filter(j=>j.at<=Date.now());p.jobs=p.jobs.filter(j=>j.at>Date.now())
 for(let j of a){receive(j.i);tell('Собрано · '+D[j.i].name)}
}
function inventory(){
 let m=menu==='Биржа',cat=menu==='Каталог',i=s.id,d=D[i],own=p.stock[i],a=gun(i,p.gear),g=p.gear
 let html=row(...['Склад','Биржа','Каталог','Верстак'].map(n=>openBtn(n)),openBtn('Высадка','В рейд'))
 if(!m&&!cat)html+='<h3>На пилоте · нажми, чтобы снять</h3>'+grid(Object.keys(slots).map(k=>B('off:'+k,g[k]==null?'<small>'+slots[k]+'</small>':item(g[k],slots[k]),'',g[k]==null)))+'<em>Рюкзак '+cap(g)+' сл. / '+kg(g)+' кг　 Сейф '+(rank(g.safe)+1)+'　 Броня '+shield(g)+'</em><p>До трёх аптечек и один реаниматор со склада берутся автоматически. Модули действуют на оба оружия.</p>'
 if(m)html+='<h3>Обмен между пилотами</h3>'+(online?grid(net.lots.map(l=>B('lot:'+l.id,item(l.item,(l.mine?l.state==='sold'?'Забрать STR':'Снять лот':'Купить')+' · '+l.price))))+'<small>Цена лота — 80% от магазинной. Легендарные предметы привязаны к владельцу.</small>':'Доступен только на сервере.')+'<h3>Снабженец　 /　 цены дня</h3>'
 if(d)html+=detailCard(i)+`<div class="tile">${item(i,levels[d.q]+' · '+d.kg+' кг')}<div>${i<45?'Урон '+a.dmg+' · магазин '+a.clip+' · '+(a.cal<0?'ближний бой':D[a.cal+45].name.split(' · ')[0])+' · износ '+Math.floor(p.wear[i]||0)+'%':slots[d.slot]||''}${row(...[m&&d.trade?P('buy','Купить · '+price(i),p.cash<price(i)):'',own&&d.slot&&!cat?P('equip:'+d.slot,'Надеть'):'',own&&i<45?B('equip:alt','В запас'):'',own&&i<45&&p.wear[i]?B('repair','Ремонт · 300','',p.cash<300):'',own&&d.trade?B('sell','Продать · '+sell(i)):'',own&&!m&&!cat&&salvage(i)?B('salvage','Разобрать ×1'):'',own&&d.trade&&m&&online?B('list','Выставить'):'',i===123?B('barter','Обменять 3 лома','',!(p.stock[157]>=3)):''])}</div></div>`
 let bounds=[0,45,65,95,120,142,218,250],group=s.group||0
 html+='<h3>'+(m?'Товары':cat?'Все предметы':'Хранилище · '+ids(p.stock).length+' видов')+'</h3>'+row(...['Все','Оружие','Патроны','Модули','Защита','Медицина и гранаты','Сырьё','Схемы и ключи'].map((l,j)=>B('group:'+j,l,j===group?'sel':'')))
 let list=(m||cat?range(250):ids(p.stock)).filter(j=>(!m||D[j].trade)&&(!group||j>=bounds[group-1]&&j<bounds[group]))
 return html+grid(list.map(j=>B('item:'+j,item(j,(m?money(price(j))+' STR · ':'')+'×'+(p.stock[j]||0)),i===j?'sel':'')))
}
function click(cmd){
 let [a,b,v]=cmd.split(':'),j=+b,i=s.id,d=D[i],pos=$('.content')?.scrollTop||0
 if(a.startsWith('Key'))return act(a==='KeySpace'?'Space':a)
 if(a==='full'){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>tell('Полный экран недоступен'))}catch{}return}
 if(busy)return tell('Синхронизация…')
 finish()
 switch(a){
 case 'play':view=r?'raid':'ship';menu=r?.options?'Резонанс':'';break
 case 'main':view='main';menu='';break
 case 'open':menu=b;s={};pos=0;if(menu==='Биржа')sync();break
 case 'pause':menu='Пауза';s={};break
 case 'close':menu='';s={};break
 case 'fail':if(s.fail)return end(false,'Пилот оставил груз');s.fail=true;break
 case 'reset':if(s.reset&&p.logs.includes(245)){let cycle=p.cycle+1,tag=p.tag;p={...fresh(),cycle,tag};s={}}else s.reset=true;break
 case 'pad':case 'fx':p[a]=!p[a];break
 case 'auto':p.auto=p.auto===false;break
 case 'sound':p.music=!p.music;if(!p.music)music.pause();break
 case 'zone':p.zone=j;break
 case 'go':return launch(j)
 case 'skill':tell(changeTalent(j));break
 case 'mod':r.mods.push(j);delete r.options;if(j===25)r.revive++;if(j===21)r.armor+=50;menu='';s={};break
 case 'reroll':if(r.retry){r.retry--;offer()}return
 case 'inspect':if(menu==='Контейнер'){s.side=b;s.id=+v;s.notice=''}break
 case 'transfer':if(menu==='Контейнер'){const error=transferBox(s.id,+v,b!=='put',b==='quick');if(error){s.notice=error;tell(error)}else if(menu==='Контейнер'){s.notice='';if(!(s.side==='box'?r.boxes[s.box].items[s.id]:r.bag[s.id]))delete s.id}}break
 case 'salvage':if(view!=='raid'&&p.stock[i]&&salvage(i)){const out=salvage(i);inc(p.stock,i,-1);ids(out).forEach(j=>receive(j,out[j]));tell('Разобрано: '+D[i].name)}break
 case 'loot':s.id=j;break
 case 'secure':r.secure??=[];if(r.secure.includes(i))r.secure=r.secure.filter(x=>x!==i);else if(r.secure.length<safe())r.secure.push(i);else tell('Сейф полон');break
 case 'drop':delete r.bag[i];r.secure=r.secure?.filter(x=>x!==i);s={};break
 case 'claim':if(menu==='Контракты'&&claimContract(j,+v))tell('Награда получена');break
 case 'make':if(ready(j)){inc(p.stock,142,-1);inc(p.stock,157,-2);p.jobs.push({i:recipes[j],at:Math.max(Date.now(),p.jobs.at(-1)?.at||0)+20000})}break
 case 'upgrade':if(p.tokens>=2){p.tokens-=2;p.work++}break
 case 'off':if(p.gear[b]!=null){receive(p.gear[b]);delete p.gear[b]}break
 case 'item':s.id=j;pos=0;break
 case 'group':s.group=j;delete s.id;break
 case 'equip':if(p.stock[i]){if(p.gear[b]!=null)receive(p.gear[b]);inc(p.stock,i,-1);p.gear[b]=i}break
 case 'repair':if(p.cash>=300){p.cash-=300;p.wear[i]=0}break
 case 'buy':if(p.cash>=price(i)&&d.trade){p.cash-=price(i);receive(i)}break
 case 'sell':if(p.stock[i]&&d.trade){p.cash+=sell(i);inc(p.stock,i,-1)}break
 case 'barter':if(p.stock[157]>=3){inc(p.stock,157,-3);receive(123)}break
 case 'list':if(d.trade&&p.stock[i])return trade({item:i,price:Math.ceil(.8*price(i))});break
 case 'lot':return trade({id:b})
 }
 if(p.music&&music.paused)music.play().catch(()=>{})
 drawUI();if($('.content'))$('.content').scrollTop=pos;save()
}

