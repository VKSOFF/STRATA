
const B=(a,l,cl='',off=false)=>`<button data-a="${a}" class="${cl}" ${off?'disabled':''}>${l}</button>`,P=(a,l,off=false)=>B(a,l,'primary',off),row=(...a)=>'<div class="row">'+a.join('')+'</div>',grid=a=>'<div class="grid">'+a.join('')+'</div>',openBtn=(m,l=m)=>B('open:'+m,l),wallet=()=>`<b>${money(p.cash)} STR</b>　<em>⬡ ${p.tokens}</em>`
// Input layout belongs to this browser/device, not the synchronized game save.
const screenControlsKey='strata-screen-controls-v1'
function readScreenControlsChoice(){
 try{const stored=window.localStorage?.getItem(screenControlsKey);if(stored==='1'||stored==='0')return stored==='1'}catch{}
 return null
}
let screenControlsChoice=readScreenControlsChoice()
function defaultScreenControls(){return matchMedia('(pointer:coarse)').matches||(!matchMedia('(pointer:fine)').matches&&(window.navigator?.maxTouchPoints||0)>0)}
function screenControlsEnabled(){return screenControlsChoice??defaultScreenControls()}
function toggleScreenControls(){
 screenControlsChoice=!screenControlsEnabled()
 try{window.localStorage?.setItem(screenControlsKey,screenControlsChoice?'1':'0')}catch{}
}
const joystick=()=>view==='raid'&&defaultScreenControls()?
 '<div class="pad" data-floating="1" aria-label="Область движения"><div class="floating-stick"><i class="floating-thumb">✥</i></div></div>':
 '<div class="pad" aria-label="Джойстик движения">✥</div>'
const slots={gun:'Основное',alt:'Запасное',round:'Боезапас',bomb:'Гранаты',armor:'Костюм',bag:'Рюкзак',safe:'Сейф',...Object.fromEntries(mods.map((v,i)=>['m'+i,v]))}
function salvage(i){
 const d=D[i];if(d.q===4)return null
 if(['gun','energy','tool','melee','mod','armor','bag'].includes(d.k))return {157:1,142:1}
 if(d.k==='junk')return {157:1}
 if(d.k==='grenade'||d.k==='med')return {142:1}
 return null
}
function itemDetails(i){
 const d=D[i],name=d.name,base=levels[d.q]+' · '+d.kg.toFixed(1)+' кг за шт. · '+(d.trade?'Продажа '+sell(i)+' STR':'Нельзя продать')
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
const storageLevel=()=>clamp(Math.floor(Number(p.storage)||1),1,5),storageCap=()=>40+20*(storageLevel()-1),storageUsed=()=>ids(p.stock).length
function storageAllows(changes){
 const counts={...p.stock};for(let [id,delta] of changes)inc(counts,id,delta)
 return ids(counts).length<=Math.max(storageCap(),storageUsed())
}
function storageWarning(){tell('Склад заполнен · освободи ячейку или улучши склад')}
const gearSlot=i=>i<45?'gun':D[i]?.slot
const validGear=(slot,i)=>Object.hasOwn(slots,slot)&&!!D[i]&&(slot==='gun'||slot==='alt'?i<45:D[i].slot===slot&&canonicalItem(i)===i)
const fitsGear=(slot,i)=>validGear(slot,i)&&p.stock[i]>0&&storageAllows([[i,-1],...(p.gear[slot]!=null?[[p.gear[slot],1]]:[])])
function gearGrid(){
 const g=p.gear
 return '<div class="grid gear-grid">'+Object.keys(slots).map(k=>{
  const opened=s.gearSlot===k
  const head=B('gear-slot:'+k,g[k]==null?'<small>'+slots[k]+'</small>':item(g[k],slots[k]),opened?'gear-trigger sel':'gear-trigger').replace('<button ','<button aria-expanded="'+opened+'" ')
  if(!opened)return '<div class="gear-cell">'+head+'</div>'
  const candidates=ids(p.stock).filter(i=>validGear(k,i))
  return '<div class="gear-cell gear-open">'+head+'<div class="gear-picker"><div class="gear-picker-title"><b>'+slots[k]+'</b>'+B('gear-dismiss','✕')+'</div>'+
   '<small>Выбери замену со склада</small><div class="gear-candidates">'+(candidates.map(i=>B('gear-candidate:'+k+':'+i,item(i,'×'+p.stock[i]),s.id===i?'sel':'')).join('')||'<p>Подходящих предметов нет.</p>')+'</div>'+
   (candidates.includes(s.id)?P('equip:'+k,g[k]==null?'Установить':'Заменить',!fitsGear(k,s.id)):'')+
   (g[k]!=null?B('off:'+k,'Снять в хранилище','',!storageAllows([[g[k],1]])):'')+'</div></div>'
 }).join('')+'</div>'
}

function comparison(i,slot=gearSlot(i)){
 const d=D[i],g=p.gear;if(!d||!slot||!['gun','alt','armor','bag','safe','bomb','round',...mods.map((_,n)=>'m'+n)].includes(slot))return ''
 const current=g[slot],next={...g,[slot]:i},lines=[]
 const metric=(label,oldValue,newValue,lower=false,unit='')=>{
  const num=n=>typeof n==='number'?String(Math.round(n*1000)/1000)+unit:String(n)
  const delta=typeof oldValue==='number'&&typeof newValue==='number'?Math.round((newValue-oldValue)*1000)/1000:0
  let cls=delta?(lower?delta<0:delta>0)?'gain':'loss':''
  lines.push(`<div class="compare-row"><span>${label}</span><b>${num(oldValue)} → ${num(newValue)}</b>${delta?`<em class="${cls}">${delta>0?'+':''}${delta}${unit}</em>`:'<small>—</small>'}</div>`)
 }
 const w0=gun(g.gun,g),w1=gun(next.gun,next)
 if(slot==='gun'||slot==='alt'){
  const a=gun(current,g),b=gun(i,next);metric('Урон за попадание',a.dmg,b.dmg);metric('Интервал атаки',a.rate,b.rate,true,' с');metric('Магазин',a.clip||'Ближний бой',b.clip||'Ближний бой');metric('Боеприпасы',a.cal<0?'—':D[a.cal+45].name.split(' · ')[0],b.cal<0?'—':D[b.cal+45].name.split(' · ')[0]);if(a.i===3||b.i===3)metric('Дробинок за выстрел',a.i===3?5:1,b.i===3?5:1)
 }else if(slot==='armor')metric('Броня',shield(g),shield(next))
 else if(slot==='bag'){const size=x=>[4,10,15,20,25,30][rank(x.bag)+1],mass=x=>[5,15,22,30,40,50][rank(x.bag)+1]+(hot(2)?8:0);metric('Слоты',size(g),size(next));metric('Грузоподъёмность',mass(g),mass(next),false,' кг')}
 else if(slot==='safe')metric('Защищённые стопки',rank(g.safe)+1,rank(next.safe)+1)
 else if(slot==='bomb'){
  const damage=x=>x==null?'—':110+(x-132)*12, effect=x=>x==null?'—':x===137?'Маскировка 5 с':[133,134,135].includes(x)?'Оглушение 4 с':'Взрыв';metric('Урон взрыва',damage(current),damage(i));metric('Эффект',effect(current),effect(i))
 }else if(slot==='round'){
  const effect=x=>x==null?'—':['Штатный','Урон ×1,4','Поджигание','Взрыв'][Math.floor((x-45)/5)];metric('Тип патронов',effect(current),effect(i));metric('Калибр',current==null?'—':D[current].name.split(' · ')[0],D[i].name.split(' · ')[0])
 }else{
  const j=+slot.slice(1),active=!!(current!=null),old=[408,w0.clip,hot(14)||active&&j===2?.08:1,.065,1.48*(hot(4)?.75:1),w0.dmg,320,.022],val=[575,w1.clip,.08,.032,1.48*(hot(4)?.75:1)*.8,w1.dmg,425,0]
  if(j===0)metric('Радиус захвата',active?575:408,575)
  if(j===1)metric('Магазин основного',w0.clip,w1.clip)
  if(j===2)metric('Шум выстрела',old[2],val[2],true)
  if(j===3)metric('Разброс очереди',active?.032:.065,.032,true)
  if(j===4)metric('Перезарядка',old[4]*(active?.8:1),val[4],true,' с')
  if(j===5)metric('Урон основного',w0.dmg,w1.dmg)
  if(j===6)metric('Радиус света',active?425:320,425)
  if(j===7)metric('Случайный разброс',active?0:.022,0,true)
  if(current!=null&&lines.length)lines.push('<small>Модули одного типа пока имеют одинаковый игровой эффект независимо от ранга.</small>')
 }
 return '<div class="comparison"><h3>Сравнение · '+slots[slot]+'</h3><small>'+ (D[current]?.name|| (slot==='gun'||slot==='alt'?'Кулаки':'Не установлено')) +' → '+d.name+'</small>'+lines.join('')+'<small>Показатели экипировки вне резонансов рейда.</small></div>'
}
function inspectMenu(){return ['Склад','Биржа','Каталог','Верстак'].includes(menu)}
function inspector(){
 const i=s.id,d=D[i],g=p.gear,m=menu==='Биржа',cat=menu==='Каталог',work=menu==='Верстак',own=p.stock[i]
 if(!d||s.inspectorHidden)return '<div class="inspector-empty"><h3>Сведения о предмете</h3><p>Выбери предмет в списке. Здесь будут характеристики и сравнение.</p></div>'
 const selectedSlot=menu==='Склад'&&s.gearSlot&&validGear(s.gearSlot,i)?s.gearSlot:null
 const a=gun(i,g),actions=work?P('make:'+s.recipe,'Создать · '+(ready(s.recipe)?'20 с':'недоступно'),!ready(s.recipe)):[m&&d.trade?P('buy','Купить · '+price(i),p.cash<price(i)||!storageAllows([[i,1]])):'',selectedSlot?P('equip:'+selectedSlot,g[selectedSlot]==null?'Установить · '+slots[selectedSlot]:'Заменить · '+slots[selectedSlot],!fitsGear(selectedSlot,i)):own&&d.slot&&!cat?P('equip:'+d.slot,'Надеть'):'',!selectedSlot&&own&&i<45&&!cat?B('equip:alt','В запас'):'',own&&i<45&&p.wear[i]&&!cat?B('repair','Ремонт · 300','',p.cash<300):'',own&&d.trade&&!cat?B('sell','Продать · '+sell(i)):'',own&&!m&&!cat&&salvage(i)?B('salvage','Разобрать ×1'):'',own&&d.trade&&m&&online?B('list','Выставить'):'',i===123&&!cat?B('barter','Обменять 3 лома','',!(p.stock[157]>=3)):''].join('')
 return '<div class="inspector-title"><h3>Предмет</h3>'+B('dismiss-inspector','✕')+'</div>'+detailCard(i)+(i<45?`<small>Износ: ${Math.floor(p.wear[i]||0)}%</small>`:'')+comparison(i,selectedSlot||gearSlot(i))+(m&&!storageAllows([[i,1]])?'<p class="warn">Склад заполнен: нет свободной ячейки.</p>':'')+(work?'<p>Провод ×1 · Лом ×2'+(s.recipe>2?' · Схема '+(s.recipe-2):'')+'</p>'+(!craftFits(s.recipe)?'<p class="warn">Склад заполнен: освободи ячейку.</p>':''):'')+'<div class="inspector-actions">'+actions+'</div>'
}
const healingLabel=()=>`Лечение ${r?.med||0}/${healingCap('med')} · ◉ ${r?.revive||0}/${healingCap('revive')}`
const canHeal=()=>!!r&&!r.dead&&!r.heal&&r.med>0&&health()<amt(maxhp)
function healingPanel(){
 const entries=field=>{
  let legacy=r[field]||0
  const cards=healingIds(field).map(i=>{
   const n=Math.min(legacy,r.healingItems[i]);legacy-=n
   return n?'<div class="tile">'+item(i,'×'+n)+'</div>':''
  })
  if(legacy)cards.push('<div class="tile"><span>'+ (field==='med'?'Стартовый / прежний запас лечения':'Стартовый / прежний реаниматор')+' ×'+legacy+'</span></div>')
  return cards.join('')||'<small>Пусто</small>'
 }
 return '<div class="healing-panel"><h3>Запас лечения</h3><div class="healing-columns"><section><b>Аптечки '+(r.med||0)+'/3</b><div class="grid">'+entries('med')+'</div>'+P('heal-now','Лечить · H',!canHeal())+'</section><section><b>Реаниматоры '+(r.revive||0)+'/1</b><div class="grid">'+entries('revive')+'</div><small>Срабатывает автоматически при смертельном уроне.</small></section></div><small>Запас не занимает слоты рюкзака. Излишки лекарств можно переложить из рюкзака, когда освободится место.</small></div>'
}
let quickMenu='',pausedRaidUI=null
function resumeRaidChoices(){
 if(view!=='raid'||!r||menu||quickMenu)return
 if(r.options?.length){if(!r.optionsHidden){menu='Резонанс';s={}}}else gain(0)
}
function resumePause(){
 const previous=pausedRaidUI;pausedRaidUI=null
 menu=previous?.menu||'';s=previous?.state||{};quickMenu=previous?.quick||''
 resumeRaidChoices()
}
function closeQuickMenu(){quickMenu='';resumeRaidChoices();drawUI()}
function setQuickMenu(kind){
 if(view!=='raid'||!r||menu)return false
 if(quickMenu===kind){closeQuickMenu();return true}
 quickMenu=kind;keys={};stick={};mouse={};fire=false;drawUI();return true
}
function quickButtons(){
 return B('quick:weapon','Оружие · '+(r?weapon().name:'Кулаки'),'quick-trigger')
}
// The camera tracks the pilot's feet at canvas centre; the sprite is drawn
// upright (inverse ground tilt), so its body centre uses aimHeight unscaled by tilt.
function quickOrigin(){
 const rect=cv?.getBoundingClientRect?.()
 if(!rect?.width||!rect.height||!cv.width||!cv.height)return null
 const tilt=groundTilt(),zoom=WORLD_ZOOM
 const cameraX=(r?.x||0)-cv.width/(2*zoom),cameraY=(r?.y||0)-cv.height/(2*zoom*tilt)
 const x=((r?.x||0)-cameraX)*zoom,y=((r?.y||0)-cameraY)*zoom*tilt-aimHeight()*zoom
 return {x:rect.left+x*rect.width/cv.width,y:rect.top+y*rect.height/cv.height}
}
function quickSlots(){
 return quickMenu==='weapon'?weaponOptions():medicalOptions().map((v,j)=>B('med-choice:'+v.id,'<small>'+(j+1)+' · Запас ×'+v.count+'</small><span>'+medicineName(v.id)+'</span>',selectedMedicine()===v.id?'sel':''))
}
function quickPanel(){
 if(!quickMenu||menu)return ''
 const options=quickSlots(),origin=quickOrigin(),heading=quickMenu==='weapon'?'Выбор оружия':'Выбор лечения'
 const angles=options.length===1?[-90]:options.length===2?[180,0]:options.map((_,j)=>-90+j*360/options.length)
 const cards=options.map((card,j)=>{
  const a=angles[j]*Math.PI/180
  return `<div class="radial-slot" style="left:${50+50*Math.cos(a)}%;top:${50+50*Math.sin(a)}%">${card}</div>`
 }).join('')
 return `<div class="quick-menu radial-menu" role="group" aria-label="${heading}" style="${origin?'left:'+origin.x+'px;top:'+origin.y+'px':''}"><div class="radial-ring"></div>${cards||'<div class="radial-empty">Нет аптечек в запасе.</div>'}<div class="radial-footer"><small>${heading} · ${quickMenu==='weapon'?'1–3':'выбери аптечку'}</small>${B('quick-close','Закрыть · Tab')}</div></div>`
}
function refreshQuickPosition(){
 if(!quickMenu)return
 const el=$('.radial-menu'),origin=quickOrigin()
 if(el?.style&&origin){el.style.left=origin.x+'px';el.style.top=origin.y+'px'}
}
function raidEquipActions(i){
 if(i<0||i>=45||!D[i])return ''
 return B('raid-equip:gun',r.g.gun!=null?'Заменить основное':'В основное','',r.g.gun===i||r.g.alt===i)+B('raid-equip:alt',r.g.alt!=null?'Заменить запасное':'В запасное','',r.g.gun===i||r.g.alt===i)
}
function raidWeaponComparison(i){
 if(i<0||i>=45||!D[i])return ''
 const candidate=gun(i,r.g),compare=slot=>{const old=gun(r.g[slot],r.g);return '<small>'+slots[slot]+': '+old.name+' · урон '+old.dmg+' → '+candidate.dmg+' · магазин '+old.clip+' → '+candidate.clip+'</small>'}
 return '<div class="raid-compare">'+compare('gun')+compare('alt')+((menu==='Груз'||s.side==='bag')&&r.secure?.includes(i)?'<small class="warn">Экипированное оружие не защищено сейфом.</small>':'')+'</div>'
}
function weaponOptions(){
 const active=activeWeaponSlot()
 return ['gun','alt','fists'].map((k,j)=>{
  const id=r?.g?.[k],empty=k!=='fists'&&id==null
  return B('KeyWeapon:'+k,'<small>'+['1 · Основное','2 · Запасное','3 · Кулаки'][j]+'</small><span>'+(k==='fists'?'Кулаки':empty?'Пусто':D[id].name+(gun(id,r.g).clip?' · '+(r.mag[id]||0)+' / '+(r.ammo[id]||0):''))+'</span>',active===k?'weapon-slot sel':'weapon-slot',empty)
 })
}
function weaponButtons(){return weaponOptions().join('')}
function refreshWeaponHUD(){
 if(view!=='raid'||!r)return
 const hud=$('.weapon-switch')
 if(!hud)return
 const markup=quickButtons()
 if(hud.dataset.markup!==markup){hud.dataset.markup=markup;hud.innerHTML=markup}
}
function refreshHealingHUD(){
 if(view!=='raid'||!r)return
 const btn=$('.hud [data-a="quick:medical"]')
 if(btn){
  const label=healingLabel()+' · '+medicineLabel()
  if(btn.textContent!==label)btn.textContent=label
  if(btn.disabled)btn.disabled=false
 }
 if(menu==='Контейнер'){
  const reserve=$('.loot-healing'),label='✚ '+(r.med||0)+'/3 · ◉ '+(r.revive||0)+'/1'
  if(reserve&&reserve.textContent!==label)reserve.textContent=label
 }
}
function containerSelection(items,part='box'){
 return ((part==='box'?s.selected:s.selectedBag)||[]).filter(i=>items[i]>0)
}
function containerActions(items){
 const selected=containerSelection(items),bag=containerSelection(r.bag,'bag')
 return P('take-box:selected','Забрать'+(selected.length?' · '+selected.length:''),!selected.length)+B('take-box:all','Взять всё','',!ids(items).length)+B('leave-box:selected','Оставить выбранное'+(bag.length?' · '+bag.length:''),'',!bag.length)
}
function containerDetails(items){
 const i=s.id,side=s.side,quantity=side==='box'?items[i]:r.bag[i]
 if(!quantity||!D[i])return '<p>Выбери предмет. Двойной щелчок переносит стопку между контейнером и рюкзаком.</p>'
 const actions=side==='box'?B('transfer:take:1','Забрать ×1')+(i<45&&r.g.gun==null&&r.g.alt==null?B('transfer:quick:1','В руки'):''):B('transfer:put:1','Оставить ×1')+B('transfer:put:'+quantity,'Оставить стопку','',quantity===1)
 return detailCard(i)+raidWeaponComparison(i)+row(actions+raidEquipActions(i))
}
function containerPanel(){
 const a=openBox();if(!a)return P('close','Закрыть')
 const items=boxItems(a),selected=containerSelection(items),selectedBag=containerSelection(r.bag,'bag'),count=ids(r.bag).length,capacity=cap(r.g)
 const list=(obj,part)=>ids(obj).map(j=>B('inspect:'+part+':'+j,item(j,'×'+obj[j]+' · '+(D[j].kg*obj[j]).toFixed(1)+' кг'),(part==='box'?selected.includes(j):selectedBag.includes(j))?'sel':'').replace('<button ','<button aria-pressed="'+(part==='box'?selected.includes(j):selectedBag.includes(j))+'" '))
 const empty=Array.from({length:Math.max(0,capacity-count)},()=>'<div class="loot-slot-empty" aria-label="Свободный слот">·</div>').join('')
 const tally=count+'/'+capacity+' слотов · '+weight().toFixed(1)+'/'+kg(r.g)+' кг'
 const reserve='✚ '+(r.med||0)+'/'+healingCap('med')+' · ◉ '+(r.revive||0)+'/'+healingCap('revive')
 return '<div class="loot-toolbar"><div class="loot-actions">'+containerActions(items)+'</div><small class="loot-notice" role="status">'+(s.notice||'')+'</small></div>'+
  '<div class="loot-columns"><div class="loot-column"><h3>Контейнер <small>'+ids(items).length+'/12</small></h3><div class="loot-list loot-box-list">'+(ids(items).length?'<div class="grid">'+list(items,'box').join('')+'</div>':'<p>Пусто. Можно оставить груз.</p>')+'</div></div>'+
  '<div class="loot-column"><h3>Рюкзак <small>'+tally+'</small></h3><small class="loot-healing" title="Запас лечения и реаниматоры">'+reserve+'</small><div class="loot-list loot-bag-list"><div class="grid">'+list(r.bag,'bag').join('')+empty+'</div></div></div></div>'+
  '<div class="loot-inspect" aria-label="Сведения о выбранном предмете">'+containerDetails(items)+'</div>'
}
// Preserve actual slot DOM nodes on selection, so browser double-click, focus and scroll remain stable.
function chooseContainer(part,i){
 const a=openBox();if(!reachableBox(a))return
 const items=boxItems(a)
 if(!(part==='box'?items[i]:part==='bag'&&r.bag[i]))return
 const property=part==='box'?'selected':'selectedBag'
 const selection=containerSelection(part==='box'?items:r.bag,part)
 s[property]=selection.includes(i)?selection.filter(v=>v!==i):[...selection,i]
 s.side=part;s.id=i;s.notice=''
 const actions=$('.loot-actions'),detail=$('.loot-inspect'),notice=$('.loot-notice')
 if(actions)actions.innerHTML=containerActions(items)
 if(detail)detail.innerHTML=containerDetails(items)
 if(notice)notice.textContent=''
 const selected=containerSelection(items),selectedBag=containerSelection(r.bag,'bag')
 document.querySelectorAll?.('.loot-list button[data-a]').forEach(button=>{
  const [,side,id]=button.dataset.a.split(':')
  const active=side==='box'?selected.includes(+id):selectedBag.includes(+id)
  button.classList.toggle('sel',active);button.setAttribute('aria-pressed',String(active))
 })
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
 resetPointerInput()
 if(menu||view!=='raid')quickMenu=''
 keys={};stick={};mouse={};fire=false
 document.body.className=view==='raid'&&!menu?'cross':''
 $('#wall').style.backgroundImage='url("'+media[view==='ship'?'cabin':'dawn'].src+'")'
 $('#wall').style.display=view==='raid'?'none':'block';cv.style.display=view==='main'?'none':'block'
 let top=`<div class="corner">${B('sound',volumePercent('music')?'♫ Вкл':'♫ Выкл')}${B('full','⛶')}${openBtn('Справка','?')}</div>`
 let html=view==='main'?top+`<div class="title">${P('play',r?'В рейд  ›':'На корабль  ›')}${openBtn('Профиль')+openBtn('Настройки')+openBtn('Справка','Как играть')}</div><div class="version">СЕВЕРНЫЙ ПРЕДЕЛ　 /　 ${window.STRATA_BUILD?.version||'0.9'}</div>`:view==='ship'?`<div class="top">${B('main','☰')}${openBtn('Профиль','Ур. '+p.level)} ${wallet()}</div><div class="corner">${openBtn('Настройки','⚙')+openBtn('Справка','?')+P('open:Высадка','В рейд  ›')}</div><div class="ship-stations">`+stations.map(([m,x,y])=>`<button class="loc" data-a="open:${m}" style="--station-x:${x/100};--station-y:${y/100}">${m}</button>`).join('')+'</div><div class="foot">WASD　·　E у станции　 /　 Нажми на название для доступа</div>'+(screenControlsEnabled()&&!defaultScreenControls()?joystick():''):`<div class="hud">${B('pause','Ⅱ')+openBtn('Груз','Груз')+B('KeyM','Карта')+B('quick:medical',healingLabel()+' · '+medicineLabel(),'heal-hud')+(r?.optionsHidden&&r.options?.length?B('resume-resonance','◆ Резонанс','resonance-ready'):'')}</div><div class="weapon-switch" aria-label="Быстрый выбор">${quickButtons()}</div>${quickPanel()}`+(screenControlsEnabled()?`${joystick()}<div class="controls">${['F Свет','C Сесть','H Лечить','G Бомба','Q Смена','R Заряд','V Рывок','Space Прыг','J Огонь','E Взять'].map(k=>B(k[0]==='Q'?'quick:weapon':k[0]==='H'?'quick:medical':'Key'+k.split(' ')[0],k.split(' ')[1],k[0]==='J'?'primary':'')).join('')}</div>`:'<div class="foot">E взять　 Удерживай Q / H: выбор　 Tab груз</div>')

 if(menu)html+=`<div class="shade${menu==='Резонанс'||menu==='Таланты'?' compact-shade':''}"><section class="panel${menu==='Резонанс'?' resonance-window':menu==='Таланты'?' talents-window':''}${inspectMenu()?' with-inspector':''}${menu==='Контейнер'?' container-window':''}"><div class="head"><strong>${menu}</strong>${wallet()}${view==='raid'&&menu!=='Пауза'?B('pause','Ⅱ','raid-pause-button'):''}${menu==='Резонанс'?B('hide-resonance','✕'):B('close','✕')}</div><div class="panel-body"><div class="content">${panel()}</div>${inspectMenu()?`<aside class="inspector ${D[s.id]&&!s.inspectorHidden?'is-open':''}">${inspector()}</aside>`:''}</div></section></div>`
 const ui=$('#ui');ui.className='view-'+view+(quickMenu&&!menu?' quick-open':'');ui.innerHTML=html
}
function audioSettings(){
 return '<div class="audio-settings">'+[['music','Музыка'],['fx','Звуковые эффекты']].map(([kind,title])=>{
  const value=volumePercent(kind)
  return `<label class="audio-setting"><span>${title}</span><input type="range" min="0" max="100" step="1" value="${value}" data-volume="${kind}" aria-label="${title}"><output>${value}%</output></label>`
 }).join('')+'</div>'
}
function panel(){
 let i=s.id,d=D[i],g=p.gear
 switch(menu){
 case 'Справка':return `<h2>Северный предел</h2>После аварии колония замолчала. Собери десять записей и найди способ разбудить поселенцев.
 <p>1. На корабле открой «В рейд». Для разведки возьми бесплатный комплект. Ориентируйся по карте. Найди ближайшие контейнеры, нажми E, чтобы открыть. Выбери одно из трёх усилений.</p>
 <p>2. Для эвакуации найди зелёный круг на карте. Очисти его от врагов, нажми E и оставайся внутри до взлёта. Попадание прерывает отсчёт: выйди из круга, вернись и нажми E заново. Для открытия следующего сектора забери жёлтый сигнал. Фиолетовый шлюз требует ключ.</p>
 <p>3. За 16 минут надо покинуть сектор. При гибели пропадут груз и свой комплект. Сейф спасает выбранные стопки, кроме легендарных. Патрули учащаются. Усиления сгорают после вылета, таланты остаются.</p>
 <h3>Управление</h3><p>WASD — движение · Shift — бег · C — крадучись · V — рывок · пробел — прыжок · ЛКМ — огонь по курсору · J — по ближайшей цели · R — зарядить · Q — сменить оружие · G — граната · H — аптечка · F — свет · Tab — груз и здоровье · M — карта · Esc — закрыть окно, на чистом экране пауза.</p>На телефоне коснись свободной области слева внизу: джойстик появится под пальцем. Для стрельбы удерживай «Огонь». На корабле нажимай названия станций. В открытых панелях рейд продолжается; остановить его можно только явной паузой.`
 case 'Полный экран':return fullscreenHelpPanel()
 case 'Настройки':return audioSettings()+grid([B('auto','Автозарядка · '+(p.auto===false?'выкл':'вкл')),B('pad','Экранные кнопки · '+(screenControlsEnabled()?'вкл':'выкл')),B('full','Во весь экран')])+'<p>'+statusText()+'</p>'+devicePanel()

 case 'Профиль':return `<h2>${p.tag}　 /　 Уровень ${p.level}</h2>${p.xp} из ${100*p.level} опыта · Цикл ${p.cycle+1} · ${statusText()}${grid(p.stats.map((v,j)=>'<div class="tile">'+['Вылеты','Возвраты','Победы в бою','Груз','Боссы'][j]+' <b>'+v+'</b></div>'))}<h3>Рейтинг пилотов</h3>${net.top.map(a=>a.tag+'　'+a.score).join('<br>')||'Пока нет записей'}<p>Новый цикл обнуляет имущество, уровни и сектора, добавляет энергию талантов до +3. Доступен после финала.</p>${B('reset',s.reset?'Подтвердить сброс':'Новый цикл','warn',!!r||!p.logs.includes(245))}`
 case 'Пауза':return '<h3>Рейд на паузе</h3><p>Открытие другой панели возобновит рейд.</p>'+row(P('close','Продолжить'),openBtn('Груз'),openBtn('Справка'),openBtn('Настройки'),B('main','Сохранить и выйти'),B('fail',s.fail?'Точно бросить груз?':'Сдаться','warn'))
 case 'Итоги':return result+P('close','На корабль')
 case 'Высадка':return `<h3>Сектор ${p.zone+1}　 /　 ${maps[p.zone]}　 ·　 ${bossNames[p.zone%4]}</h3>`+grid(maps.map((m,j)=>B('zone:'+j,(j>p.high?'▣ ':'')+(j+1)+' · '+m,j===p.zone?'sel':'',j>p.high)))+`<p>Доставь сигнал для доступа к следующему сектору. До бури 16 минут. Больше времени на поверхности — больше патрулей.</p>`+row(openBtn('Склад','Комплект'),openBtn('Таланты'),'<b>'+(D[g.gun]?.name||'Кулаки')+'</b> · '+cap(g)+' сл. / '+kg(g)+' кг · Сейф '+(rank(g.safe)+1))+grid([B('go:0','Налегке<small>Кулаки · 4 слота · 5 кг</small>'),B('go:1','Бесплатный<small>Пистолет · аптечка · без сейфа</small>'),P('go:2','Своя экипировка ›')])
 case 'Резонанс':return '<h2>Выбери усиление до конца рейда</h2>'+grid(r.options.map(j=>{let link=combos.find(([x,y])=>j===x&&perk(y)||j===y&&perk(x));return B('mod:'+j,'<span><b>'+effects[j][0]+'</b><p>'+effects[j][1]+'</p>'+(link?'<em>◆ '+link[2]+' · '+link[3]+'</em>':'')+'</span>')}))+B('reroll','Другие варианты · '+r.retry,'',!r.retry)
 case 'Контейнер':return containerPanel()
 case 'Груз':return row(...parts.map((n,j)=>n+' '+r.hp[j]+'/'+maxhp[j]),'<em>Броня '+r.armor+'</em>')+healingPanel()+`<h3>${ids(r.bag).length}/${cap(r.g)} слотов · ${weight().toFixed(1)}/${kg(r.g)} кг · Сейф ${r.secure?.length||0}/${safe()}</h3>`+grid(ids(r.bag).map(j=>B('loot:'+j,item(j,'×'+r.bag[j]+' · '+sell(j)+' STR '+(r.secure?.includes(j)?'◆':'')),i===j?'sel':'')))+(d?detailCard(i)+raidWeaponComparison(i)+row(raidEquipActions(i)+B('secure','Сейф ◆','',!safe()||d.q===4),B('drop','Выбросить стопку')+(healingField(i)?B('refill-med:'+i,'В запас лечения'+(r.secure?.includes(i)?' (вне сейфа)':''),'',!healingSpace(i)):'') ):'')+'<h3>Резонанс</h3>'+r.mods.map(j=>effects[j].join(' · ')).join('<br>')+'<p>'+combos.filter((a,j)=>combo(j)).map(a=>a.slice(2).join(' — ')).join('<br>')+'</p>'+P('close','Продолжить')
 case 'Таланты':return row('<div class="tile"><span>Очки изучения: <b>'+p.points+'</b><small>За каждый уровень +1 очко. До следующего: '+Math.max(0,p.level*100-p.xp)+' опыта.</small></span></div>','<div class="tile"><span>Энергия: <b>'+used()+' / '+power()+'</b><small>Свободно '+Math.max(0,power()-used())+' для включения изученных талантов.</small></span></div>')+'<p>Изучение расходует очко навсегда в текущем цикле. Включение и выключение бесплатны, но включённый талант занимает энергию. Каждые 5 уровней +1 к энергии.</p>'+['Движение','Оружие','Живучесть','Скрытность','Инженерия','Разведка'].map((n,k)=>'<em>'+n+'</em>'+grid(range(4).map(j=>{let a=k*4+j,known=p.known.includes(a),active=hot(a),need=charge(a),state=active?'Включён · Выключить':known?(used()+need<=power()?'Изучен · Включить':'Изучен · Не хватает энергии'):(p.points>0?'Не изучен · Изучить за 1 очко':'Не изучен · Нужно 1 очко');return B('skill:'+a,'<span>'+skills[a]+'<small>'+state+' · '+need+' эн.</small></span>',active?'sel':'')}))).join('')
 case 'Архив':return '<h2>Хроника тишины　'+p.logs.filter(j=>j<246).length+' / 10</h2>'+maps.map((m,j)=>'<p><b>'+m+'</b>　'+(p.logs.includes(236+j)?stories[j]:'Нет записи')+'</p>').join('')+openBtn('Каталог','Справочник · '+activeItems.length+' предметов')
 case 'Контракты':return contractPanel()
 case 'Верстак':return `<h3>Мастерская ${p.work} / 5</h3>Схемы изучаются при доставке. Один заказ занимает 20 секунд. Очередь равна уровню мастерской.<p>${p.jobs.map(a=>D[a.i].name+' · '+Math.max(0,Math.ceil((a.at-Date.now())/1000))+' с').join(' / ')}</p>`+row(B('upgrade','Улучшить · 2 ⬡','',p.work>=5||p.tokens<2),B('refresh','Обновить'),openBtn('Биржа'))+grid(recipes.map((j,n)=>B('recipe:'+n,item(j,'Провод ×1 · Лом ×2'+(n>2?' · Схема '+(n-2):'')+(!ready(n)?' · Недоступно':'')),s.recipe===n?'sel':'')))
 case 'Склад':case 'Биржа':case 'Каталог':return inventory()
 }
 return ''
}


const recipes=[120,123,132,2,7,10,19,23,36,100,106,109,116,117,129],craftFits=n=>recipes[n]!=null&&storageAllows([[157,-2],[142,-1],[recipes[n],1]]),ready=n=>recipes[n]!=null&&p.jobs.length<p.work&&p.stock[157]>=2&&p.stock[142]>0&&(n<3||p.plans.includes(215+n))&&craftFits(n)
function finish(){
 let a=p.jobs.filter(j=>j.at<=Date.now());p.jobs=p.jobs.filter(j=>j.at>Date.now())
 for(let j of a){receive(j.i);tell('Собрано · '+D[j.i].name)}
}
function inventory(){
 let m=menu==='Биржа',cat=menu==='Каталог',i=s.id,d=D[i],own=p.stock[i],a=gun(i,p.gear),g=p.gear
 let html=row(...['Склад','Биржа','Каталог','Верстак'].map(n=>openBtn(n)),openBtn('Высадка','В рейд'))
 if(!m&&!cat)html+='<h3>На пилоте · выбери ячейку</h3>'+gearGrid()+'<em>Рюкзак '+cap(g)+' сл. / '+kg(g)+' кг　 Сейф '+(rank(g.safe)+1)+'　 Броня '+shield(g)+'</em><p>До трёх аптечек и один реаниматор со склада берутся автоматически. Модули действуют на оба оружия.</p>'
 if(m)html+='<h3>Обмен между пилотами</h3>'+(online?grid(net.lots.map(l=>B('lot:'+l.id,item(l.item,(l.mine?l.state==='sold'?'Забрать STR':'Снять лот':'Купить')+' · '+l.price))))+'<small>Цена лота — 80% от магазинной. Легендарные предметы привязаны к владельцу.</small>':'Доступен только на сервере.')+'<h3>Снабженец　 /　 цены дня</h3>'
 let bounds=[0,45,65,95,120,142,218,250],group=s.group||0
 html+='<h3>'+(m?'Товары':cat?'Все предметы':'Хранилище · '+storageUsed()+'/'+storageCap()+' ячеек')+'</h3>'+row(...['Все','Оружие','Патроны','Модули','Защита','Медицина и гранаты','Сырьё','Схемы и ключи'].map((l,j)=>B('group:'+j,l,j===group?'sel':'')))
 if(!m&&!cat)html+=(storageUsed()>storageCap()?'<p class="warn">Склад переполнен: вещи сохранены. Освободи место.</p>':'')+row(B('storage-up',storageLevel()>=5?'Склад максимального уровня':'Расширить до '+(storageCap()+20)+' ячеек · 2 ⬡','',storageLevel()>=5||p.tokens<2))
 let list=(m||cat?activeItems.map(d=>d.id):ids(p.stock)).filter(j=>(!m||D[j].trade)&&(!group||j>=bounds[group-1]&&j<bounds[group]))
 return html+grid(list.map(j=>B('item:'+j,item(j,(m?money(price(j))+' STR · ':'')+'×'+(p.stock[j]||0)),i===j?'sel':'')))
}
function devicePanel(){
 if(!online)return ''
 const code=s.device?.expires>Date.now()/1000?s.device.code:null
 return '<h3>Вход на другом устройстве</h3><p>Открой игру на телефоне и введи код в обычном окне входа. Прогресс общий. Перед сменой устройства закончи рейд, сохрани прогресс и закрой игру на первом устройстве. Не играй одновременно на двух устройствах. Не передавай этот код другим людям.</p>'+
 (code&&/^d-[a-f0-9]{32}$/.test(code)?'<div class="device-code"><input readonly aria-label="Одноразовый код устройства" value="'+code+'">'+B('device-copy','Скопировать')+'</div><small>Код действует 10 минут после выдачи и только один раз.</small>':'')+
 (s.devicePending?'<p role="status">Получаем код…</p>':B('device-code',code?'Создать новый код':'Получить код для телефона','',!!r||!!failed))+
 (failed?'<p class="warn">Сохранение не синхронизировано. Сначала восстанови связь с сервером.</p>':r?'<p>Код доступен после завершения рейда.</p>':'')+
 (s.deviceMessage?'<p role="status">'+s.deviceMessage+'</p>':'')
}
const isStandalone=()=>Boolean(globalThis.navigator?.standalone||matchMedia('(display-mode: standalone)').matches)
const appleMobile=()=>{const n=globalThis.navigator;return /iPhone|iPad|iPod/i.test(n?.userAgent||'')||n?.platform==='MacIntel'&&n?.maxTouchPoints>1}
let fullscreenReturn=''
function fullscreenHelp(){
 fullscreenReturn=menu;menu='Полный экран';s={};drawUI()
}
function fullscreenHelpPanel(){
 const apple=appleMobile()
 return '<section class="fullscreen-help"><h3>Игра без панели браузера</h3>'+
 (apple?'<p>На iPhone Safari не позволяет обычной веб-игре самой скрыть адресную строку. Можно открыть STRATA отдельным веб-приложением:</p><ol><li>Закончи рейд и сохрани прогресс.</li><li>В Safari нажми «Поделиться» (квадрат со стрелкой вверх).</li><li>Выбери «На экран Домой». Если есть «Открывать как веб-приложение», включи.</li><li>Нажми «Добавить». Открой STRATA с экрана Домой и поверни телефон горизонтально.</li></ol><p>Если приложение попросит вход, получи в старой авторизованной вкладке новый код в «Настройки → Вход на другом устройстве» и введи его туда. Это тот же профиль. Закончив перенос, закрой прежнюю игру, не играй в двух окнах одновременно.</p>':
 '<p>Браузер не разрешил полноэкранный режим. Попробуй его стандартную команду полноэкранного режима или «Установить приложение» / «Добавить на главный экран», если доступно. Если отдельное приложение попросит вход, используй одноразовый код устройства из текущего авторизованного профиля.</p>')+
 P('full-back','Понятно')+'</section>'
}
async function toggleFullscreen(){
 if(isStandalone()){
  const screen=window.screen,visible=window.visualViewport,height=visible?.height||window.innerHeight,width=visible?.width||window.innerWidth
  if(appleMobile()&&width>height&&screen&&Math.min(screen.width,screen.height)-height>=40){
   // iOS standalone apps launched sideways can report a shortened drawable viewport.
   tell('Поверни iPhone вертикально и обратно, не закрывая STRATA.');return
  }
  tell('STRATA уже открыта отдельным веб-приложением');return
 }
 try{
  const element=document.fullscreenElement||document.webkitFullscreenElement
  const exit=document.exitFullscreen||document.webkitExitFullscreen
  if(element&&typeof exit==='function'){await exit.call(document);return}
  const root=document.documentElement,request=root?.requestFullscreen||root?.webkitRequestFullscreen
  if(typeof request!=='function'||document.fullscreenEnabled===false&&document.webkitFullscreenEnabled!==true){fullscreenHelp();return}
  await request.call(root)
 }catch{fullscreenHelp()}
}
function click(cmd){
 let [a,b,v]=cmd.split(':'),j=+b,i=s.id,d=D[i],pos=$('.content')?.scrollTop||0,detailPos=$('.inspector')?.scrollTop||0
 if(a==='KeyWeapon'){if(view==='raid'&&!menu){selectWeapon(b);if(quickMenu)closeQuickMenu()}return}
 if(a==='quick')return setQuickMenu(b)
 if(a==='pad'&&menu==='Настройки'){toggleScreenControls();drawUI();if($('.content'))$('.content').scrollTop=pos;return}
 if(a==='quick-close'){closeQuickMenu();return}
 if(a==='med-choice'){if(view==='raid'&&!menu&&quickMenu==='medical'){chooseMedicine(b==='legacy'?b:+b);closeQuickMenu()}return}

 if(a.startsWith('Key'))return act(a==='KeySpace'?'Space':a)
 if(a==='full')return toggleFullscreen()
 if(menu==='Полный экран'&&(a==='full-back'||a==='close')){menu=fullscreenReturn;s={};drawUI();return}
 if(busy)return tell('Синхронизация…')
 if(a==='device-code')return menu==='Настройки'&&issueDeviceCode()
 if(a==='device-copy')return menu==='Настройки'&&copyDeviceCode()
 if(a==='inspect')return menu==='Контейнер'&&chooseContainer(b,+v)
 const gearScroll=s.gearSlot?$('.gear-candidates')?.scrollTop||0:0,openedGear=s.gearSlot
 const boxScroll=menu==='Контейнер'?$('.loot-box-list')?.scrollTop||0:0,bagScroll=menu==='Контейнер'?$('.loot-bag-list')?.scrollTop||0:0
 finish()
 switch(a){
 case 'play':view=r?'raid':'ship';menu=r?.options&&!r.optionsHidden?'Резонанс':'';break
 case 'main':view='main';menu='';pausedRaidUI=null;quickMenu='';break
 case 'open':if(menu==='Пауза')pausedRaidUI=null;quickMenu='';menu=b;s={};pos=0;if(menu==='Биржа'||menu==='Профиль')sync(menu==='Профиль');break
 case 'pause':if(view==='raid'&&r&&menu!=='Пауза'){pausedRaidUI={menu,state:s,quick:quickMenu};quickMenu='';menu='Пауза';s={}}break
 case 'close':if(menu==='Пауза')resumePause();else {menu='';s={};resumeRaidChoices()}break
 case 'fail':if(s.fail)return end(false,'Пилот оставил груз');s.fail=true;break
 case 'reset':if(s.reset&&p.logs.includes(245)){let cycle=p.cycle+1,tag=p.tag;p={...fresh(),cycle,tag};s={}}else s.reset=true;break
 case 'fx':toggleVolume('fx');break
 case 'auto':p.auto=p.auto===false;break
 case 'sound':toggleVolume('music');break
 case 'zone':p.zone=j;break
 case 'go':return launch(j)
 case 'skill':tell(changeTalent(j));break
 case 'hide-resonance':if(view==='raid'&&menu==='Резонанс'&&r?.options?.length){r.optionsHidden=true;menu='';s={}}break
 case 'resume-resonance':if(view==='raid'&&!menu&&r?.options?.length){delete r.optionsHidden;quickMenu='';menu='Резонанс';s={}}break
 case 'mod':if(menu==='Резонанс'&&r?.options?.includes(j)){r.mods.push(j);delete r.options;delete r.optionsHidden;if(j===25)r.revive++;if(j===21)r.armor+=50;menu='';s={};resumeRaidChoices()}break
 case 'reroll':if(menu==='Резонанс'&&r?.retry){r.retry--;offer(true);save()}return
 case 'take-box':if(menu==='Контейнер'){
  const box=openBox();if(!reachableBox(box))break
  const items=boxItems(box),chosen=b==='all'?ids(items):b==='item'?[+v]:containerSelection(items)
  const result=takeFromBox(chosen)
  if(menu==='Контейнер'){s.selected=containerSelection(items);s.notice=result.notice;if(s.side==='box'&&!items[s.id])delete s.id}
 }break
 case 'leave-box':if(menu==='Контейнер'){
  const box=openBox();if(!reachableBox(box))break
  const chosen=b==='item'?[+v]:containerSelection(r.bag,'bag')
  const result=leaveToBox(chosen);s.selectedBag=containerSelection(r.bag,'bag');s.notice=result.notice
  if(s.side==='bag'&&!r.bag[s.id])delete s.id
 }break
 case 'transfer':if(menu==='Контейнер'){const error=transferBox(s.id,+v,b!=='put',b==='quick');if(error){s.notice=error;tell(error)}else if(menu==='Контейнер'){s.notice='';if(!(s.side==='box'?r.boxes[s.box].items[s.id]:r.bag[s.id]))delete s.id}}break
 case 'salvage':if(view!=='raid'&&p.stock[i]&&salvage(i)){const out=salvage(i);if(!storageAllows([[i,-1],...ids(out).map(j=>[j,out[j]])])){storageWarning();break}inc(p.stock,i,-1);ids(out).forEach(j=>receive(j,out[j]));tell('Разобрано: '+D[i].name)}break
 case 'raid-equip':if(view==='raid'&&r&&(menu==='Груз'||menu==='Контейнер')){
  const error=equipRaidWeapon(i,b,menu==='Контейнер'&&s.side==='box')
  if(error)tell(error)
  else {tell('В ячейке: '+D[i].name);if(menu==='Контейнер'&&s.side==='box'&&!openBox()?.items[i]||!r.bag[i]&&s.side!=='box')delete s.id}
 }break
 case 'heal-now':if(view==='raid'&&r&&(!menu||menu==='Груз')){
  if(startHealing()){menu='';s={};tell('Лечение начато')}
  else tell(r.heal?'Лечение уже идёт':health()>=amt(maxhp)?'Здоровье полное':medicalOptions().some(v=>v.id===selectedMedicine())?'Лечение недоступно':'Выбранная аптечка закончилась · выбери другую')
 }break
 case 'refill-med':if(view==='raid'&&menu==='Груз'&&r&&healingField(j)){
  const n=refillMedicine(j);tell(n?'В запас лечения: '+n:'Нет свободного места в запасе')
  if(!r.bag[j])delete s.id
 }break
 case 'loot':s.id=j;break
 case 'secure':if(r.secureLimit)delete r.secureLimit[i];r.secure??=[];if(r.secure.includes(i))r.secure=r.secure.filter(x=>x!==i);else if(r.secure.length<safe())r.secure.push(i);else tell('Сейф полон');break
 case 'drop':if(r.weaponRecords)delete r.weaponRecords[i];if(r.secureLimit)delete r.secureLimit[i];delete r.bag[i];r.secure=r.secure?.filter(x=>x!==i);s={};break
 case 'claim':if(menu==='Контракты'&&claimContract(j,+v))tell('Награда получена');break
 case 'make':if(menu==='Верстак'&&!craftFits(j)){storageWarning();break}if(menu==='Верстак'&&ready(j)){inc(p.stock,142,-1);inc(p.stock,157,-2);p.jobs.push({i:recipes[j],at:Math.max(Date.now(),p.jobs.at(-1)?.at||0)+20000})}break
 case 'upgrade':if(p.tokens>=2){p.tokens-=2;p.work++}break
 case 'gear-slot':if(menu==='Склад'&&Object.hasOwn(slots,b)){
  if(s.gearSlot===b)delete s.gearSlot;else s.gearSlot=b
  delete s.id;delete s.inspectorHidden
 }break
 case 'gear-dismiss':delete s.gearSlot;delete s.id;delete s.inspectorHidden;break
 case 'gear-candidate':if(menu==='Склад'&&s.gearSlot===b&&validGear(b,+v)&&p.stock[+v]){s.id=+v;delete s.inspectorHidden}break
 case 'off':if(Object.hasOwn(slots,b)&&p.gear[b]!=null){if(!storageAllows([[p.gear[b],1]])){storageWarning();break}receive(p.gear[b]);delete p.gear[b]}break
 case 'item':if(D[j]){delete s.gearSlot;delete s.inspectorHidden;s.id=j}break
 case 'recipe':if(recipes[j]!=null){s.recipe=j;s.id=recipes[j]}break
 case 'dismiss-inspector':if(s.gearSlot&&D[s.id])s.inspectorHidden=true;else {delete s.id;delete s.recipe}break
 case 'storage-up':if(menu==='Склад'&&storageLevel()<5&&p.tokens>=2){p.tokens-=2;p.storage=storageLevel()+1}break
 case 'group':s.group=j;delete s.id;delete s.gearSlot;delete s.inspectorHidden;break
 case 'equip':if(p.stock[i]&&validGear(b,i)){if(!fitsGear(b,i)){storageWarning();break}if(p.gear[b]!==i){if(p.gear[b]!=null)receive(p.gear[b]);inc(p.stock,i,-1);p.gear[b]=i}if(s.gearSlot){delete s.gearSlot;delete s.id;delete s.inspectorHidden}}break
 case 'repair':if(p.cash>=300){p.cash-=300;p.wear[i]=0}break
 case 'buy':if(d?.trade&&p.cash>=price(i)){if(!storageAllows([[i,1]])){storageWarning();break}p.cash-=price(i);receive(i)}break
 case 'sell':if(p.stock[i]&&d.trade){p.cash+=sell(i);inc(p.stock,i,-1)}break
 case 'barter':if(p.stock[157]>=3){if(!storageAllows([[157,-3],[123,1]])){storageWarning();break}inc(p.stock,157,-3);receive(123)}break
 case 'list':if(d.trade&&p.stock[i])return trade({item:i,price:Math.ceil(.8*price(i))});break
 case 'lot':{const lot=net.lots.find(x=>x.id===b);if(lot&&!lot.mine&&!storageAllows([[lot.item,1]])){storageWarning();break}return trade({id:b})}
 }
 applyAudio(true)
 drawUI();if(s.gearSlot===openedGear&&s.gearSlot&&$('.gear-candidates'))$('.gear-candidates').scrollTop=gearScroll;if(menu==='Контейнер'){if($('.loot-box-list'))$('.loot-box-list').scrollTop=boxScroll;if($('.loot-bag-list'))$('.loot-bag-list').scrollTop=bagScroll}if($('.content'))$('.content').scrollTop=pos;if($('.inspector'))$('.inspector').scrollTop=['item','recipe','open','group','gear-candidate'].includes(a)?0:detailPos;save()
}

