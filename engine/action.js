
let keys={},stick={},mouse={},fire=false,hero={x:490,y:365},scene=[],fx=[],result='',big=false
let W=3050,H=2150
const home={x:270,y:1100},secret={x:2790,y:430},signal={x:2350,y:1480},names=['Гончая','Зонд','Старатель','Паук',...bossNames]
const expandedWorld=()=>r?.world===2||r?.world===3
function setRaidWorld(){
 W=expandedWorld()?4800:3050;H=expandedWorld()?4800:2150
 Object.assign(secret,expandedWorld()?{x:4440,y:860}:{x:2790,y:430})
 Object.assign(signal,expandedWorld()?{x:3730,y:3690}:{x:2350,y:1480})
}
let buildings=[],relief=[],propIndex,propIndexSource,sceneWorld
const broadphase=180
function mapIndex(){
 propIndex=new Map();propIndexSource=scene
 for(const a of scene){
  if(!footprints[a.k])continue
  for(let col=Math.floor((a.x-a.w*.55-10)/broadphase);col<=Math.floor((a.x+a.w*.55+10)/broadphase);col++)
   for(let row=Math.floor((a.y-a.w*.48-10)/broadphase);row<=Math.floor((a.y+a.w*.48+10)/broadphase);row++){
    const key=col+row*100,list=propIndex.get(key)||[];list.push(a);propIndex.set(key,list)
   }
 }
}
function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function buildLandscape(){
 // Do not store scenery in the save: positions are fixed by sector + the raid's world version.
 const rand=seeded(826+r.z*51)
 const sites=[r.world===3?[815,1115,238,166]:[872,1335,238,166],[1770,2860,292,204],[3060,1980,276,184],[4070,3370,326,222],[3460,960,250,176]]
 buildings=sites.map(([x,y,w,h],i)=>({x:x+(i?Math.floor((rand()-.5)*140):0),y:y+(i?Math.floor((rand()-.5)*220):0),w,h,variant:(r.z+i)%4}))
 // Low slopes don't block movement; cliff-face boulders are normal solid scenery.
 relief=Array.from({length:15},(_,i)=>{
 const right=i%2,x=(right?2940:480)+rand()*(right?1500:1430),y=410+rand()*3950
 return {x,y,rx:160+rand()*210,ry:115+rand()*120,phase:rand()*8,kind:(r.z+i)%6}
 })
 if(r.world===3)relief.push({x:580,y:1390,rx:190,ry:115,phase:1.9,kind:r.z%6})
}
function terrain(){
 setRaidWorld();scene=[];buildings=[];relief=[]
 if(!expandedWorld()){
  const rnd=seeded(71+r.z*126)
  for(let i=0;i<590;i++){
   let x=rnd()*W,y=rnd()*H,k=i<12?9+(i+r.z)%4:i<210?(r.z>=6?13+(i%2):rnd()<.7?0:1):i<290?2:3
   let w=k>=9?(i<12?155:54):[72,98,63,38][k]
   if([home,secret,signal,...r.boxes].every(a=>dist(a,{x,y})>Math.max(a===home||a===secret?152:40,w*.65)))scene.push({x,y,k,w:w*(.7+rnd()*.6)})
  }
  scene=scene.filter(a=>!footprints[a.k]||[home,secret,signal,...r.boxes].every(b=>dist(a,b)>Math.max(b===home||b===secret?170:85,a.w*.7)))
 }else{
  buildLandscape()
  const rnd=seeded(71+r.z*126),goals=[home,secret,signal,...r.boxes.filter(a=>!a.drop)]
  const add=(x,y,k,w)=>{
   if(x<85||y<85||x>W-85||y>H-85||goals.some(a=>dist(a,{x,y})<Math.max(a===home||a===secret?195:96,w*.85)))return
   if(buildings.some(b=>Math.abs(x-b.x)<b.w/2+96&&Math.abs(y-b.y)<b.h/2+116))return
   if(riverDepth(x,y,r.z)||bridgeAt(x,y,r.z))return
   if(footprints[k]&&r.z<6&&bridges.some(v=>Math.abs(y-v)<50+w*.28&&Math.abs(Math.abs(x-riverX(v))-bridgeHalf)<65+w*.4))return
   scene.push({x,y,k,w})
  }
  for(let i=0;i<1040;i++){
   const x=rnd()*W,y=rnd()*H,k=i<24?9+(i+r.z)%4:i<443?(r.z>=6?13+i%2:rnd()<.77?0:1):i<578?2:3
   add(x,y,k,(k>=9?(i<24?188:78):[106,116,85,42][k])*(.75+rnd()*.48))
  }
  for(const a of relief)for(let i=0;i<5;i++){
   const t=a.phase+i*.41
   add(a.x+Math.cos(t)*a.rx*.8,a.y+Math.sin(t)*a.ry*.72,r.z>=6?13+i%2:2,84+rnd()*40)
  }
 }
 mapIndex();sceneWorld=r;nextRouteAt=0
}
function spawn(x,y,k){
 const hp=Math.round([49,45,95,78,760,900,930,1050][k]*(1+r.z*.09))
 const e={id:Math.random(),x,y,k,hp,max:hp,cd:1,t:0,phase:0,face:1,deck:0};r.foes.push(e);if(sceneWorld===r)clearSpawn(e)
}
const lootPools=range(4).map(q=>activeItems.filter(d=>d.q===q&&d.id<236).map(d=>d.id))
function containerLoot(k,first,rng=Math.random,extra=true){
 const items={};first=canonicalItem(first);if(first!=null&&rank(first)<4)inc(items,first)
 const n=extra?1+Math.floor(rng()*6):1
 const chances=k===5?[.46,.34,.16,.04]:k===6?[.72,.23,.045,.005]:[.67,.25,.07,.01]
 for(let j=amt(items);j<n;j++){
  const v=rng();let q=0,total=chances[0];while(v>=total&&q<3)total+=chances[++q]
  let pool=lootPools[q];if(k===6&&rng()<.65)pool=pool.filter(i=>D[i].k==='med'||D[i].k==='grenade')
  if(!pool.length)pool=lootPools[q];inc(items,pool[Math.floor(rng()*pool.length)])
 }
 return items
}
// Discovery belongs to the individual persistent crate, not its contents or opened status.
function discoverCrates(){
 if(!r)return
 for(const a of r.boxes)if(a.k!==15&&!a.mapSeen&&dist(a,r)<=175&&!wallBetween(r.x,r.y,a.x,a.y))a.mapSeen=true
}
function boxItems(a){
 if(!a.items){a.items=a.taken?{}:{[a.i]:1};a.native={...a.items}}
 if(!a.native)a.native={}
 return a.items
}
function bagLimit(i,n=1){
 const extra=D[i].kg*n*(combo(8)?.5:1),short=Math.max(0,weight()+extra-kg(r.g)),slots=ids(r.bag).length
 const issues=[]
 if(!r.bag[i]&&slots>=cap(r.g))issues.push('не хватает 1 слота ('+slots+'/'+cap(r.g)+')')
 if(short>1e-7)issues.push('не хватает '+short.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')+' кг свободного веса')
 if((r.bag[i]||0)+n>250)issues.push('лимит стопки 250 шт.')
 return issues.join('; ')
}
const healingField=i=>D[i]?.k==='med'?(i%4===3?'revive':'med'):null
const healingCap=field=>field==='revive'?1:3
const healingSpace=i=>{const field=healingField(i);return field?Math.max(0,healingCap(field)-(r[field]||0)):0}
function storeHealing(i,n){
 const field=healingField(i);r[field]=(r[field]||0)+n;inc(r.healingItems??={},i,n)
}
function healingIds(field){return ids(r.healingItems||{}).filter(i=>healingField(i)===field)}
function refillMedicine(i){
 if(!r||!healingField(i)||!r.bag[i])return 0
 const n=Math.min(r.bag[i],healingSpace(i))
 if(!n)return 0
 inc(r.bag,i,-n);storeHealing(i,n)
 if(r.secureLimit?.[i]!=null)r.secureLimit[i]=Math.min(r.secureLimit[i],r.bag[i]||0)
 if(!r.bag[i]){r.secure=r.secure?.filter(v=>v!==i);if(r.secureLimit)delete r.secureLimit[i]}
 return n
}
function medicalOptions(){
 if(!r)return []
 const idsInReserve=healingIds('med'),legacy=Math.max(0,(r.med||0)-idsInReserve.reduce((n,i)=>n+r.healingItems[i],0))
 return [...(legacy?[{id:'legacy',count:legacy}]:[]),...idsInReserve.map(i=>({id:i,count:r.healingItems[i]}))]
}
function selectedMedicine(){return r?.medChoice??medicalOptions()[0]?.id}
function medicineName(id){return id==='legacy'?'Стартовая аптечка':D[id]?.name||'Нет аптечек'}
function medicineLabel(){const id=selectedMedicine(),available=medicalOptions().find(v=>v.id===id);return medicineName(id)+(id!=null&&!available?' · закончилась':available?' ×'+available.count:'')}
function startHealing(){
 if(!r||r.dead||r.heal||!r.med||health()>=amt(maxhp))return false
 const pick=selectedMedicine()
 if(!medicalOptions().some(v=>v.id===pick&&v.count>0))return false
 if(pick==='legacy')r.med--
 else {inc(r.healingItems,pick,-1);r.med--}
 r.heal=1.6;return true
}
function chooseMedicine(id){
 if(!medicalOptions().some(v=>v.id===id&&v.count>0))return false
 r.medChoice=id
 startHealing()
 save();return true
}
function weaponRecord(owner,i,n=1){
 const records=owner?.weaponRecords?.[i]||[],taken=records.splice(0,n)
 if(!records.length&&owner?.weaponRecords)delete owner.weaponRecords[i]
 return taken
}
function addWeaponRecord(owner,i,records){
 if(records.length)(owner.weaponRecords??={})[i]=[...(owner.weaponRecords[i]||[]),...records]
}
function loanedSlot(a=r){
 return a.loanSlot===false?null:a.loanSlot|| (a.mode===1&&!a.found?(a.g.gun===0?'gun':a.g.alt===0?'alt':null):null)
}
function clampSecure(i){
 if(r.secureLimit?.[i]!=null)r.secureLimit[i]=Math.min(r.secureLimit[i],r.bag[i]||0)
 if(!r.bag[i]){r.secure=r.secure?.filter(v=>v!==i);if(r.secureLimit)delete r.secureLimit[i]}
}
// Atomic exchange. Removed gun returns to backpack with its exact loaded and spare ammo.
function equipRaidWeapon(i,slot,fromBox=false){
 if(!r||r.dead||!Number.isInteger(i)||i<0||i>=45||!['gun','alt'].includes(slot))return 'Недоступное действие'
 const box=fromBox?openBox():null
 if(fromBox&&!reachableBox(box))return 'Контейнер вне доступа'
 const source=fromBox?boxItems(box):r.bag
 if(!source[i])return 'Предмета нет'
 const other=slot==='gun'?'alt':'gun',old=r.g[slot]
 if(old===i)return 'Это оружие уже в ячейке'
 if(r.g[other]===i)return 'Такое же оружие уже во второй ячейке'
 const projected={...r.bag}
 if(!fromBox)inc(projected,i,-1)
 if(old!=null)inc(projected,old)
 const limit=cap(r.g),mass=ids(projected).reduce((n,j)=>n+D[j].kg*projected[j],0)*(combo(8)?.5:1)
 if(ids(projected).length>Math.max(limit,ids(r.bag).length)||mass>Math.max(kg(r.g),weight())+1e-7||old!=null&&projected[old]>250)return 'Не хватает места или грузоподъёмности для старого оружия'
 let [record]=weaponRecord(fromBox?box:r,i)
 const existingLoan=loanedSlot(),wasLoan=existingLoan===slot
 inc(source,i,-1)
 if(!fromBox)clampSecure(i)
 if(old!=null){
  inc(r.bag,old)
  const shared=r.g[other]===old
  addWeaponRecord(r,old,[{mag:shared?0:r.mag[old]||0,ammo:shared?0:r.ammo[old]||0,loan:wasLoan}])
  if(!shared){delete r.mag[old];delete r.ammo[old]}
 }
 r.g[slot]=i
 r.mag[i]=record?.mag??gun(i,r.g).clip;r.ammo[i]=record?.ammo??(fromBox&&(box.native[i]||0)>0?gun(i,r.g).clip*4:0)
 r.loanSlot=record?.loan?slot:wasLoan?false:existingLoan||false
 r.activeWeapon=slot;r.wait=0;r.cd=Math.max(r.cd||0,.25);r.flash=0;r.found=true;fire=false
 if(fromBox){
  const fresh=record?0:Math.min(1,box.native[i]||0);inc(box.native,i,-fresh);box.taken=!ids(source).length;if(!box.taken)box.i=ids(source)[0]
  if(fresh){r.loot+=fresh;gain(fresh)}
 }
 return ''
}

function consumeHealing(field){
 const items=healingIds(field)
 if(items.length&&r[field]<=items.reduce((sum,i)=>sum+r.healingItems[i],0))inc(r.healingItems,items[0],-1)
 r[field]--
}
function returnHealing(field,fallback,starter){
 let legacy=r[field]||0
 for(const i of healingIds(field)){const n=Math.min(legacy,r.healingItems[i]);if(n)receive(i,n);legacy-=n}
 if(legacy>starter)receive(fallback,legacy-starter)
}

const openBox=()=>r?.boxes[s.box]
const reachableBox=a=>a&&a.k!==15&&dist(r,a)<83&&bridgePlaneClear(r,{...a,deck:boxDeck(a)})&&(typeof wallBetween!=='function'||!wallBetween(r.x,r.y,a.x,a.y))
function transferBox(i,n,intoBag=true,quick=false,defer=null){
 const a=openBox(),d=D[i];if(!reachableBox(a)||!d)return 'Контейнер вне доступа'
 const items=boxItems(a),from=intoBag?items:r.bag,to=intoBag?r.bag:items
 if(!Number.isInteger(n)||n<1||!(from[i]>=n))return 'Недостаточно предметов'
 let packed=n,tracked=0
 if(quick){
  if(!intoBag||n!==1)return 'Недоступное действие'
  if(i<45&&r.g.gun==null&&r.g.alt==null){const taken=weaponRecord(a,i)[0];tracked=Number(!!taken);r.g.gun=i;r.activeWeapon='gun';r.found=true;r.mag[i]=taken?.mag??weapon().clip;r.ammo[i]=taken?.ammo??((a.native[i]||0)>0?weapon().clip*4:0);if(taken?.loan)r.loanSlot='gun';packed=0}
  else return 'Предмет нельзя использовать сейчас'
 }else{
  const field=intoBag?healingField(i):null,ready=field?Math.min(n,healingSpace(i)):0
  packed=n-ready
  const reason=intoBag?(packed?bagLimit(i,packed):''):((!to[i]&&ids(to).length>=12)?'В контейнере нет свободного слота':(to[i]||0)+n>250?'В контейнере лимит стопки 250 шт.':'')
  if(reason)return 'Нельзя переместить: '+reason
  if(packed){inc(to,i,packed);if(i<45){const records=weaponRecord(intoBag?a:r,i,packed);tracked=records.length;addWeaponRecord(intoBag?r:a,i,records)}}
  if(ready)storeHealing(i,ready)
 }
 inc(from,i,-n)
 if(!intoBag){if(r.secureLimit?.[i]!=null)r.secureLimit[i]=Math.min(r.secureLimit[i],r.bag[i]||0);if(!r.bag[i]){r.secure=r.secure?.filter(v=>v!==i);if(r.secureLimit)delete r.secureLimit[i]}}
 if(intoBag){
  const fresh=Math.min(n-tracked,a.native[i]||0);inc(a.native,i,-fresh)
  if(packed&&safe()&&(!r.secure||r.secure.length<safe())&&!r.secure?.includes(i)&&rank(i)<4)(r.secure??=[]).push(i)
  if(fresh){
   if(i<45&&packed){const clip=gun(i,r.g).clip;addWeaponRecord(r,i,Array.from({length:fresh},()=>({mag:clip,ammo:clip*4,loan:false})))}
   if(hot(17)&&!bagLimit(157))inc(r.bag,157)
   r.loot+=fresh
   if(defer)defer.xp+=fresh
   else gain(fresh)
  }
  if(!defer)beep(740)
 }
 a.taken=!ids(items).length
 if(!a.taken)a.i=ids(items)[0]
 return ''
}
function takeFromBox(chosen){
 const a=openBox();if(!reachableBox(a))return {moved:0,notice:'Контейнер вне доступа'}
 const items=boxItems(a),batch={xp:0}
 let moved=0,remaining=0,blocked=''
 for(const i of chosen){
  const count=items[i]||0
  if(!count)continue
  let lo=0,hi=count
  // Maximum admissible part of this stack, including medicine that fits in its own pockets.
  const medical=healingSpace(i)
  while(lo<hi){
   const mid=Math.ceil((lo+hi)/2)
   if(mid>medical&&bagLimit(i,mid-medical))hi=mid-1;else lo=mid
  }
  if(lo<count){remaining+=count-lo;blocked||=bagLimit(i,Math.max(1,count-medical))}
  if(lo&&!transferBox(i,lo,true,false,batch))moved+=lo
 }
 if(moved)beep(740)
 if(batch.xp)gain(batch.xp)
 return {moved,notice:remaining?(moved?'Забрано: '+moved+' · Осталось: '+remaining+' (не поместилось)':'Не поместилось: '+blocked):moved?'Забрано: '+moved:''}
}
function leaveToBox(chosen){
 const a=openBox();if(!reachableBox(a))return {moved:0,notice:'Контейнер вне доступа'}
 const items=boxItems(a)
 let moved=0,remaining=0
 for(const i of new Set(chosen)){
  const count=r.bag[i]||0
  if(!count)continue
  const room=(items[i]||ids(items).length<12)?Math.max(0,250-(items[i]||0)):0
  const n=Math.min(count,room)
  const sent=n&&!transferBox(i,n,false)?n:0
  moved+=sent;remaining+=count-sent
 }
 return {moved,notice:remaining?(moved?'Оставлено: '+moved+' · Осталось: '+remaining+' (нет места в контейнере)':'В контейнере не хватает места'):moved?'Оставлено: '+moved:''}
}
function launch(mode){
 quickMenu='';pausedRaidUI=null
 let g=mode===0?{}:mode===1?{gun:0,bag:110}:{...p.gear}
 if(mode===2)p.gear={}
 r=p.raid={...home,x:380,z:p.zone,world:3,deck:0,g,mode,t:0,sun:Math.random(),hp:[...maxhp],st:100,armor:shield(g),bag:{},boxes:[],foes:[],shots:[],mods:[],kills:0,loot:0,xp:0,next:2,retry:1+Number(hot(22)),revive:+hot(10),med:mode===1?1:0,bombs:g.bomb!=null?2:0,face:1,cd:0,roll:0,jump:0,wait:0,heal:0,hit:0,hide:0,fast:0,noise:0,extract:0,num:0,lights:false,mag:{},ammo:{},event:48,log:false}
 if(mode===2)for(let i of ids(p.stock).filter(i=>D[i].k==='med')){
 let n=Math.min(p.stock[i],i%4===3?1-r.revive:3-r.med)
 if(n>0){inc(p.stock,i,-n);storeHealing(i,n)}
 }
 for(let i of [g.gun,g.alt])if(i!=null){let a=gun(i,g);r.mag[i]=a.clip;r.ammo[i]=a.clip*(hot(6)?9:6)}
 setRaidWorld();buildLandscape()
 let rand=seeded(78+r.z*19)
 function box(x,y,k,i,extra=false){const a={x,y,k,i};if(k!==15){a.items=containerLoot(k,i,Math.random,extra);a.native={...a.items};a.i=ids(a.items)[0]}r.boxes.push(a)}
 box(526,1100,4,mode===0?0:157);box(654,1008,6,120);box(signal.x,signal.y,15,236+r.z)
 // Guaranteed loot in the buildings, with fewer scattered boxes. Raid loot never respawns.
 for(let i=0;i<buildings.length;i++){const b=buildings[i];box(b.x+(i%2?-44:42),b.y-26,i===0?6:i%2?4:5,null,true)}
 for(let i=0,attempt=0;i<19&&attempt++<130;){
  const x=460+rand()*(W-680),y=190+rand()*(H-380)
  if(buildings.some(b=>Math.abs(x-b.x)<b.w/2+100&&Math.abs(y-b.y)<b.h/2+100))continue
  if([home,secret,...r.boxes].some(b=>dist(b,{x,y})<170)||bridgeAt(x,y,r.z))continue
  box(x,y,i%6===0?5:i%6===2?6:4,null,true);i++
 }
 for(let i=0;i<42;i++){
  const x=1040+Math.random()*(W-1220),y=140+Math.random()*(H-280)
  if(!buildings.some(b=>insideBuilding(x,y,b,30)))spawn(x,y,i%4)
 }
 spawn(3580,3430,4+r.z%4)
 for(let e of net.top.filter(a=>a.zone===r.z&&a.tag!==p.tag).slice(0,3)){spawn(1100+Math.random()*900,930,2);r.foes.at(-1).tag=e.tag}
 terrain();for(const e of r.foes)clearSpawn(e);discoverCrates();view='raid';menu='';big=false;fx=[];drawUI();save();tell('Новая карта 1 × 1 км · Склад впереди, сигнал вдали')
}
// Keep equipped slots stable across switching; old raids used the primary slot as the active hand.
function activeWeaponSlot(a=r){
 if(a?.activeWeapon==='fists')return 'fists'
 if(['gun','alt'].includes(a?.activeWeapon)&&a.g[a.activeWeapon]!=null)return a.activeWeapon
 return a?.g?.gun!=null?'gun':a?.g?.alt!=null?'alt':'fists'
}
function weaponId(a=r){const k=activeWeaponSlot(a);return k==='fists'?null:a.g[k]}
function selectWeapon(k){
 if(!r||!['gun','alt','fists'].includes(k)||(k!=='fists'&&r.g[k]==null)||activeWeaponSlot()===k)return false
 r.activeWeapon=k;r.wait=0;r.cd=Math.max(r.cd||0,.25);r.flash=0;fire=false;save();return true
}
function cycleWeapon(){
 const available=['gun','alt','fists'].filter(k=>k==='fists'||r.g[k]!=null)
 selectWeapon(available[(available.indexOf(activeWeaponSlot())+1)%available.length])
}
const safe=()=>r.mode===2?rank(r.g.safe)+1:0,health=()=>amt(r.hp),weapon=()=>gun(weaponId(),r.g),strength=()=>(hot(1)?135:100)*(perk(26)?2:1),sun=()=>Math.sin(6.283*(r.sun+r.t/10800)),nearby=()=>r.boxes.filter(a=>(!a.taken||a.k!==15&&(!exitPoint()||dist(a,r)<36))&&dist(a,r)<83&&bridgePlaneClear(r,{...a,deck:boxDeck(a)})&&!wallBetween(r.x,r.y,a.x,a.y)).sort((a,b)=>dist(a,r)-dist(b,r))[0],exitPoint=()=>dist(home,r)<115?home:dist(secret,r)<105?secret:null
function end(win,cause){
 quickMenu='';pausedRaidUI=null
 let a=r,kept=win?ids(a.bag):a.secure||[]
 for(let i of kept)if(a.bag[i]){const n=win?a.bag[i]:Math.min(a.bag[i],a.secureLimit?.[i]??Infinity),loans=(a.weaponRecords?.[i]||[]).filter(v=>v.loan).length;if(n>loans)receive(i,n-loans)}
 if(win){
 if(a.mode===2)p.gear=a.g
 else for(const k of ['gun','alt'])if(a.g[k]!=null&&loanedSlot(a)!==k)receive(a.g[k])
 returnHealing('med',120,Number(a.mode===1));returnHealing('revive',123,Number(hot(10))+Number(perk(25)))
 p.stats[1]++;p.cash+=350+a.kills*40
 if(a.log){p.high=Math.max(p.high,Math.min(9,a.z+1));p.tokens+=2;p.cash+=2500}
 }
 p.stats[0]++;p.stats[2]+=a.kills;p.stats[3]+=win?a.loot:0;p.stats[4]+=a.boss||0
 recordContractProgress([a.kills,+win,win?a.loot:0])
 let xp=10+a.kills*18+a.loot*6+(win?60:0)+(a.log&&win?120:0)
 const gained=addPilotXP(xp)
 result=`<h1>${win?'Эвакуация завершена':'Сигнал потерян'}</h1>${maps[a.z]} · ${clock(a.t)} · ${cause}<h3>+${xp} опыта　 /　 Устранено ${a.kills}</h3>${gained?'<p>Новых очков изучения: +'+gained+'</p>':''}${win&&a.log?'<p>'+stories[a.z]+'</p>+2 жетона · +2 500 STR':''}<p>${win?'Доставлено':'Спасено в сейфе'} · ${kept.map(i=>D[i].name).join(', ')||'пусто'}</p>`
 p.raid=r=null;view='ship';menu='Итоги';drawUI();save()
}
function gain(n=1){
 r.xp+=n
 if(r.xp>=r.next&&r.mods.length<30&&!r.options){r.xp-=r.next;r.next=Math.min(6,r.next+1);offer()}
}
function offer(show=!menu&&!quickMenu){
 let pool=range(30).filter(i=>!perk(i)),list=[]
 let pair=combos.find(([x,y])=>perk(x)!==perk(y))
 if(pair&&Math.random()<.75)list.push(perk(pair[0])?pair[1]:pair[0])
 while(list.length<Math.min(3,pool.length))list.push(pick(pool.filter(i=>!list.includes(i))))
 r.options=list;if(show){menu='Резонанс';drawUI()}else tell('Резонанс готов · выбери после закрытия панели')
}
function interact(){
 if(!r||menu)return
 let a=nearby(),b=exitPoint()
 if(a){
 if(a.k===15){r.log=true;a.taken=true;r.loot++;beep(740);tell('+ '+D[a.i].name);gain(hot(21)?6:3);save();return}
 a.mapSeen=true;boxItems(a);s={box:r.boxes.indexOf(a)};menu='Контейнер';drawUI();save()
 }else if(b){
 if(b===secret&&!r.bag[230+r.z%6]&&!r.bag[235]&&!hot(18))return tell('Нужен предмет «'+D[230+r.z%6].name+'»')
 if(!r.extract){r.extract=(b===home?9:5)-(hot(23)?3:0);spawn(r.x+(b===home?380:-380),r.y+160,2);beep(290)}
 }
}
function damage(n){
 if(r.roll>0||r.jump>.2||r.hit>0)return
 let j=pick([0,1,1,1,2,2,3,4,5,6]);n=Math.ceil(n*(perk(16)?1.25:1));let absorbed=Math.min(n,r.armor)
 r.armor-=absorbed;r.hit=.38;r.last=r.t;beep(79,.17)
 if(!r.hp[j])j=1;r.hp[j]=Math.max(0,r.hp[j]-n+absorbed)
 if(!r.hp[0]||!r.hp[1]||!r.hp[2]){
 if(r.revive){consumeHealing('revive');r.hp=maxhp.map(h=>Math.ceil(h*(combo(13)?1:.5)));r.hit=2;tell('Реаниматор активирован')}
 else r.dead=true
 }
}
function restore(n){r.hp=r.hp.map((x,i)=>Math.min(maxhp[i],x+n));if(combo(6))r.armor+=n}
function blast(a,d,n){
 d*=perk(24)?1.45:1;fx.push({...a,rad:d,life:.27});beep(104,.15)
 for(let e of r.foes)if(e.hp>0&&dist(e,a)<d&&bridgePlaneClear(a,e)&&!solidBetween(a.x,a.y,e.x,e.y,0))strike(e,n,false)
}
function strike(e,n,bullet){
 if(e.hp<=0)return
 let marked=e.mark>r.t
 n=Math.round(n*(hot(19)&&[0,1,4,5].includes(e.k)?1.3:1)*(hot(7)&&e.hp===e.max?1.5:1)*(marked&&perk(1)?1.25:1)*(combo(12)&&e.slow>r.t?1.6:1))
 if(perk(20)&&e.hp<e.max*.18)n+=e.hp
 if(bullet&&perk(23))e.slow=r.t+2
 if(marked&&combo(1)&&bullet)r.armor=Math.min(200,r.armor+20)
 e.mark=r.t+1.6;e.hp-=n;e.t=6;e.flash=.1;fx.push({x:e.x,y:e.y-50,text:n,life:.48})
 if(e.hp<=0){
 r.kills++;if(perk(2))r.armor+=8;if(perk(4))r.fast=4;if(perk(8)&&weapon().clip)r.ammo[weaponId()]+=6
 if(e.k>=4){r.boss=(r.boss||0)+1;r.boxes.push({x:e.x,y:e.y,k:5,i:246+e.k-4,drop:true,deck:deckOf(e)});tell('Охранник уничтожен · трофей в капсуле')}
 if(perk(7))blast(e,122,combo(4)?125:62)
 gain(e.k>=4?5:1)
 }
}
function reload(){let i=weaponId();if(i!=null&&!r.wait&&r.mag[i]<weapon().clip&&r.ammo[i])r.wait=1.48*(hot(4)?.75:1)*(perk(19)?.5:1)*(r.g.m4!=null?.8:1)*(r.hp[3]?1:1.6)}
function target(){return r.foes.filter(e=>e.hp>0&&dist(e,r)<(r.g.m0!=null?575:408)).sort((a,b)=>dist(r,a)-dist(r,b))[0]}
function aimVector(clientX,clientY){
 const rect=cv.getBoundingClientRect(),width=cv.width,height=cv.height;
 if(!rect.width||!rect.height)return {x:0,y:0};
 return {x:(clientX-rect.left)*width/rect.width-width/2,y:((clientY-rect.top)*height/rect.height-height/2+aimHeight()*WORLD_ZOOM)/groundTilt()};
}
function aim(){
 if(mouse.on&&!(keys.KeyJ&&!fire)){
  const {x,y}=aimVector(mouse.clientX,mouse.clientY);
  if(x||y)return Math.atan2(y,x);
 }
 let e=target();return e?angle(r,e):r.face===1?0:Math.PI;
}
function shot(a,dir,n,enemy=false,speed=720){
 r.shots.push({x:a.x,y:a.y,vx:Math.cos(dir)*speed,vy:Math.sin(dir)*speed,n,enemy,life:enemy?3:.86,deck:deckOf(a)})
}
function shoot(){
 let a=weapon(),i=weaponId()
 if(r.cd||r.wait||r.heal||r.roll)return
 if(a.clip&&!r.mag[i])return reload()
 if(i!=null&&r.mode===2&&(p.wear[i]||0)>=100)return tell('Поломка · смените оружие [Q]')
 let dir=aim(),round=r.g.round-45,type=round%5===a.cal?Math.floor(round/5):0
 r.face=Math.cos(dir)>0?1:-1;r.cd=a.rate/(perk(18)?1.5:1);r.num++
 let n=a.dmg*(type===1?1.4:1)*(r.boost?2:1)*(perk(16)?1.6:1)*(perk(11)&&!r.armor?combo(7)?2:1.55:1)*(combo(9)?1.3:1)*(combo(2)&&r.hide?2:1)*(combo(11)&&r.num%3===0?3:1)*(perk(28)&&Math.random()<.25?2:1)
 if(i!=null&&r.mode===2&&!perk(15))p.wear[i]=(p.wear[i]||0)+(hot(16)?.08:.16)
 if(a.clip){
 r.mag[i]--;let count=(a.i===3?5:1)+(perk(5)?combo(3)?2:1:0)+(perk(27)&&r.num%5===0?2:0)
 for(let j=0;j<count;j++){shot(r,dir+(j-(count-1)/2)*(r.g.m3!=null?.032:.065)+(Math.random()-.5)*(r.g.m7!=null?0:r.hp[4]?.022:.2),n);Object.assign(r.shots.at(-1),{type,boost:r.boost&&combo(0)})}
 r.noise=hot(14)||r.g.m2!=null?.08:1;shotFX(false,0,a.i,r.g.m2!=null)
 }else{for(let e of r.foes)if(dist(e,r)<90&&bridgePlaneClear(r,e)&&!solidBetween(r.x,r.y,e.x,e.y,0))strike(e,n,true);beep(220)}
 r.boost=false;r.flash=a.clip?.095:0
}


function act(k){
 if(!r||menu||quickMenu)return
 if(k==='KeyE')interact()
 if(k==='KeyR')reload()
 if(k==='KeyQ')cycleWeapon()
 if(k==='Digit1')selectWeapon('gun')
 if(k==='Digit2')selectWeapon('alt')
 if(k==='Digit3')selectWeapon('fists')
 if(k==='KeyF')r.lights=!r.lights
 if(k==='KeyM')big=!big
 if(k==='KeyH'){if(startHealing())save();else if(r.med&&!medicalOptions().some(v=>v.id===selectedMedicine()))tell('Выбранная аптечка закончилась · удерживай H для выбора')}
 if(k==='KeyG'&&r.bombs){
 r.bombs--;let a=aim(),t=target(),v=t&&(!mouse.on||Math.cos(a-angle(r,t))>.85)?t:{x:r.x+200*Math.cos(a),y:r.y+200*Math.sin(a)}
 let u=r.g.bomb-132
 if(u===5)r.hide=5
 if([1,2,3].includes(u))r.foes.forEach(e=>{if(dist(e,v)<185)e.stun=r.t+4})
 blast(v,151,110+u*12)
 }
 if(k==='Space'&&!r.jump&&(r.st>=14||perk(29))){r.jump=.6;if(!perk(29))r.st-=14}
 if(k==='KeyV'&&!r.roll&&!r.cool&&r.st>=(hot(3)?12:24)){
 r.roll=.28;r.cool=combo(14)?0:.9;r.st-=hot(3)?12:24;r.boost=perk(0);if(perk(3)||hot(15))r.hide=2
 if(perk(22))blast(r,120,combo(10)?144:72)
 }
}
// Feet are the ground anchor. Trees use trunk footprints, stones and structures
// use their base, not the tall visible silhouette; decorative grass stays walkable.
const footprints={0:[.18,.13,.06],1:[.34,.16,.08],2:[.39,.21,.11],9:[.35,.20,.10],10:[.38,.22,.11],11:[.43,.22,.11],12:[.43,.23,.09],13:[.41,.22,.10],14:[.40,.22,.10]}
function obstaclePenetration(x,y,a,radius=8){
 const shape=footprints[a.k];if(!shape)return 0
 const [sx,sy,offset]=shape,rx=a.w*sx+radius+1,ry=a.w*sy+Math.max(0,radius-1)
 const dx=(x-a.x)/rx,dy=(y-a.y+a.w*offset)/ry
 return Math.max(0,1-Math.hypot(dx,dy))*Math.min(rx,ry)
}
function insideBuilding(x,y,b,pad=0){return Math.abs(x-b.x)<b.w/2+pad&&Math.abs(y-b.y)<b.h/2+pad}
function wallPenetration(x,y,radius=8){
 let depth=0
 for(const b of buildings){
  if(!insideBuilding(x,y,b,18+radius))continue
  const ux=x-b.x,uy=y-b.y,hw=b.w/2,hh=b.h/2,t=9+radius,d=36-radius
  if(Math.abs(uy)<=hh+t)depth=Math.max(depth,t-Math.abs(Math.abs(ux)-hw))
  if(ux>-hw-t&&ux<hw+t){
   depth=Math.max(depth,t-Math.abs(uy+hh))
   if(Math.abs(ux)>d)depth=Math.max(depth,t-Math.abs(uy-hh))
  }
 }
 return depth
}
function worldPenetration(x,y,radius=8){
 let depth=wallPenetration(x,y,radius)
 const cell=Math.floor(x/broadphase)+Math.floor(y/broadphase)*100
 for(const a of (scene===propIndexSource?propIndex.get(cell)||[]:scene)){
  if(Math.abs(x-a.x)>a.w*.55+10||Math.abs(y-a.y)>a.w*.48+10)continue
  depth=Math.max(depth,obstaclePenetration(x,y,a,radius))
 }
 for(const a of r?.boxes||[]){
  if(a.k===15||Math.abs(x-a.x)>36||Math.abs(y-a.y)>28)continue
  const size=ordinaryBoxWidth(),rx=size*19/54+radius,ry=size*12/54+radius
  depth=Math.max(depth,Math.max(0,1-Math.hypot((x-a.x)/rx,(y-a.y+size*4/54)/ry))*Math.min(rx,ry))
 }
 return depth
}
function solidBetween(x,y,a,b,radius=8){
 const steps=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/4))
 for(let i=0;i<=steps;i++)if(worldPenetration(x+(a-x)*i/steps,y+(b-y)*i/steps,radius)>1e-6)return true
 return false
}
function clearSpawn(e){
 const x=clamp(e.x,40,W-40),y=clamp(e.y,40,H-40);e.x=x;e.y=y
 if(!worldPenetration(x,y))return
 for(let d=12;d<=180;d+=12)for(let i=0;i<16;i++){
  const a=i*Math.PI/8,xx=clamp(x+d*Math.cos(a),40,W-40),yy=clamp(y+d*Math.sin(a),40,H-40)
  if(!worldPenetration(xx,yy)){e.x=xx;e.y=yy;return}
 }
}
function wallBetween(x,y,a,b){
 if(!buildings.some(v=>Math.max(x,a)>=v.x-v.w/2-9&&Math.min(x,a)<=v.x+v.w/2+9&&Math.max(y,b)>=v.y-v.h/2-9&&Math.min(y,b)<=v.y+v.h/2+9))return false
 const steps=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/10))
 for(let i=1;i<=steps;i++)if(wallPenetration(x+(a-x)*i/steps,y+(b-y)*i/steps,0)>0)return true
 return false
}
function cabinPenetration(x,y){
 // The image is fixed in the same 820×461 coordinates as the cabin character.
 // Workbench, reactor surround and foreground rail/crates are physically solid.
 const desk=x<335&&y<319?Math.min(335-x,319-y):0
 const reactor=x>566&&y>304?Math.min(x-566,y-304):0
 const rail=y>382&&x<439?Math.min(y-382,439-x):0
 return Math.max(desk,reactor,rail)
}
function bridgeStep(o,x,y){
 const deck=deckOf(o)
 if(deck){
  const before=Math.abs(o.y-deck),after=Math.abs(y-deck)
  // Rails: a legacy actor on the old edge can move inward or along it, never out sideways.
  if(after>Math.max(bridgeLane,before)+1e-6)return -1
  return Math.abs(x-riverX(deck))<=bridgeHalf?deck:0
 }
 const id=bridgeId(x,y,r.z)
 // The ramps can only be entered by walking horizontally through either land end.
 if(id&&Math.abs(y-id)<=bridgeLane&&Math.abs(o.y-id)<=bridgeLane&&
    Math.abs(o.x-riverX(id))>bridgeHalf&&!riverDepth(o.x,o.y,r.z))return id
 return 0
}
function walkSolid(o,dx,dy,raid){
 const bounds=raid?[40,W-40,40,H-40]:[265,655,255,394],pen=raid?worldPenetration:cabinPenetration
 // Substeps prevent high-speed rolls or a long frame from tunnelling.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));dx/=n;dy/=n
 function advance(x,y,depth){
  const deck=raid?bridgeStep(o,x,y):0
  if(deck<0||pen(x,y)>Math.max(1e-6,depth-1e-6))return false
  o.x=x;o.y=y;if(raid)o.deck=deck;return true
 }
 for(let i=0;i<n;i++){
  const depth=pen(o.x,o.y),x=clamp(o.x+dx,bounds[0],bounds[1]),y=clamp(o.y+dy,bounds[2],bounds[3])
  // Existing saved positions inside a newly solid prop can move out, never deeper in.
  if(advance(x,y,depth))continue
  advance(x,o.y,depth)
  advance(o.x,y,pen(o.x,o.y))
 }
}
// Nearby pathfinding uses a small grid only while obstructed; no route data is saved.
const foeRoutes=new WeakMap(),bridgeDescents=new WeakMap();let nextRouteAt=0
function routeAround(e,target){
 const step=22,limit=280,originX=e.x,originY=e.y
 const tx=Math.round((target.x-originX)/step),ty=Math.round((target.y-originY)/step)
 const key=(x,y)=>(x+1000)*3000+y+1000
 const open=[{x:0,y:0,g:0,f:Math.hypot(tx,ty)}],cost=new Map([[key(0,0),0]]),parents=new Map()
 let best=open[0],bestD=Infinity
 for(let n=0;n<limit&&open.length;n++){
  let j=0;for(let i=1;i<open.length;i++)if(open[i].f<open[j].f)j=i
  const cur=open.splice(j,1)[0],k=key(cur.x,cur.y)
  if(cost.get(k)!==cur.g)continue
  const remain=Math.hypot(cur.x-tx,cur.y-ty),wx=originX+cur.x*step,wy=originY+cur.y*step
  if(remain<bestD){bestD=remain;best=cur}
  if(remain<=1&&!solidBetween(wx,wy,target.x,target.y)){best=cur;break}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const x=cur.x+dx,y=cur.y+dy,xx=originX+x*step,yy=originY+y*step,id=key(x,y)
   if(xx<40||yy<40||xx>W-40||yy>H-40||Math.abs(x)>40||Math.abs(y)>40||solidBetween(wx,wy,xx,yy))continue
   const g=cur.g+Math.hypot(dx,dy)
   if(g>=(cost.get(id)??Infinity))continue
   cost.set(id,g);parents.set(id,cur);open.push({x,y,g,f:g+Math.hypot(x-tx,y-ty)})
  }
 }
 const points=[]
 for(let a=best;a&&(a.x||a.y);a=parents.get(key(a.x,a.y)))points.push({x:originX+a.x*step,y:originY+a.y*step})
 return points.reverse()
}
function steerFoe(e,target,travel){
 if(!travel)return
 let path=foeRoutes.get(e),goal=target
 if(path&&dist(path.target,target)>55)path=null
 if(path){
  while(path.points.length&&dist(e,path.points[0])<Math.max(3,travel))path.points.shift()
  goal=path.points[0]||target
 }
 const a=Math.atan2(goal.y-e.y,goal.x-e.x),d=Math.min(travel,dist(goal,e)),x=e.x,y=e.y
 walkSolid(e,Math.cos(a)*d,Math.sin(a)*d,true)
 // Route around only after actual movement is blocked; at most one bounded search per tick.
 if(Math.hypot(e.x-x,e.y-y)<d*.6&&(!path||r.t>path.until)&&r.t>=nextRouteAt&&!worldPenetration(e.x,e.y)){
  nextRouteAt=r.t+.10
  foeRoutes.set(e,{target:{x:target.x,y:target.y},until:r.t+1.1,points:routeAround(e,target)})
 }
}
function move(dt,controls=true){
 let x=controls?(+!!keys.KeyD-!!keys.KeyA)+(stick.x||0):0,y=controls?(+!!keys.KeyS-!!keys.KeyW)+(stick.y||0):0,l=Math.hypot(x,y),o=r||hero
 o.moving=l>.12;if(x&&o.moving)o.face=x>0?1:-1
 let speed=166,stepMode='walk',run=false
 if(r){
 if(controls)r.low=keys.KeyC;r.swim=!!actorDepth(r)
 run=!!(keys.ShiftLeft&&r.st>1&&o.moving&&!r.low&&!r.roll&&!r.jump)
 stepMode=r.roll||r.jump?null:r.swim?'swim':r.low?'crouch':run?'sprint':'walk'
 speed=(r.roll?510:r.low?85:run?228*(hot(0)?1.18:1):152)*(expandedWorld()?.64:1)*(r.fast?1.4:1)*(perk(17)?1.3:1)*(r.swim&&!r.jump?.54:1)*(r.hp[5]&&r.hp[6]?1:.64)
 if(controls&&r.roll&&!o.moving){x=r.face;l=1}
 }
 const px=o.x,py=o.y;walkSolid(o,x/Math.max(1,l)*speed*dt,y/Math.max(1,l)*speed*dt,!!r)
 const moved=Math.hypot(o.x-px,o.y-py)
 o.moving=moved>1e-5
 if(r){
  r.swim=!!actorDepth(r);if(stepMode&&r.swim)stepMode='swim';else if(stepMode==='swim')stepMode=run?'sprint':r.low?'crouch':'walk'
  const effort=run&&speed*dt>0?clamp(moved/(speed*dt),0,1):0
  r.st=clamp(r.st+dt*(16-34*effort),0,strength())
 }
 trackFootstep(o,px,py,stepMode)
}
function tick(dt){
 const looting=view==='raid'&&menu==='Контейнер'
 if(view==='main'||menu==='Пауза'||view!=='raid'&&menu)return
 move(dt,!menu&&!quickMenu);if(!r)return
 discoverCrates()
 if(looting&&!reachableBox(openBox())){menu='';s={};resumeRaidChoices();drawUI();tell('Контейнер вне доступа')}
 r.t+=dt
 if(r.t>=960)return end(false,'Буря')
 for(let k of ['cd','flash','hit','roll','jump','cool','noise','fast','hide'])r[k]=Math.max(0,(r[k]||0)-dt)
 if(r.extract){
 if(!exitPoint()){r.extract=0;tell('Взлёт отменён')}
 else if((r.extract-=dt)<=0){if(r.log)inc(r.bag,236+r.z);return end(true,'На борту')}
 }
 if(r.t>=r.event){r.event+=Math.max(15,48-r.t/24);spawn(clamp(r.x+(Math.random()<.5?410:-410),60,W-60),clamp(r.y+pick([-220,220]),90,H-90),pick([0,1,2,3]))}
 if(perk(12)&&r.t-(r.last||0)>4&&(r.t|0)!==((r.t-dt)|0))restore(1)
 if(r.heal&&(r.heal=Math.max(0,r.heal-dt))===0)restore(21*(hot(9)?2:1)*(perk(10)?2:1))
 let i=weaponId()
 if(i==null||!weapon().clip)r.wait=0
 if(r.wait&&(r.wait=Math.max(0,r.wait-dt))===0){
 let n=Math.min(weapon().clip-r.mag[i],r.ammo[i]);r.mag[i]+=n;r.ammo[i]-=n;beep(432)
 if(perk(9))r.foes.forEach(e=>{if(dist(e,r)<180){e.stun=r.t+2;if(combo(5))strike(e,50,false)}})
 }
 if(!menu&&!quickMenu&&(fire||keys.KeyJ))shoot()
 if(weapon().clip&&!r.mag[i]&&!r.cd&&p.auto!==false)reload()
 for(let e of r.foes){
 if(e.hp<=0)continue
 e.cd-=dt;e.t-=dt;e.flash=(e.flash||0)-dt
 if(e.burn>r.t)strike(e,16*dt,false)
 if(e.stun>r.t){e.moving=false;continue}
 let d=dist(e,r),a=angle(e,r),boss=e.k>=4,melee=[0,3,4,6].includes(e.k)
 if(d<((r.low?123:hot(12)?198:262)*(sun()<0&&hot(13)?.65:1)+r.noise*275+(boss?100:0)))e.t=4
 if(boss&&e.phase<2&&e.hp<e.max*(.72-e.phase*.34)){e.phase++;spawn(e.x+75,e.y,0);spawn(e.x-60,e.y,1)}
 const ex=e.x,ey=e.y
 if(r.hide||e.t<0){if(boss)walkSolid(e,dt*39*Math.cos(r.t*.4)*(actorDepth(e)?.54:1),0,true);e.moving=Math.hypot(e.x-ex,e.y-ey)>1e-5;trackFootstep(e,ex,ey,actorDepth(e)?'swim':'walk',true);continue}
 e.face=Math.cos(a)>0?1:-1
 let speed=[101,65,58,87,74,55,80,54][e.k]*(e.slow>r.t?.45:1)*(1+e.phase*.22)*(expandedWorld()?.84:1)*(actorDepth(e)?.54:1)
 let goal=r
 const currentDeck=deckOf(e),targetDeck=deckOf(r),span=currentDeck||targetDeck
 if(span&&currentDeck!==targetDeck){
  const center=riverX(span),side=e.x<center?-1:1,edge=center+side*(bridgeHalf+22)
  if(currentDeck&&!targetDeck)bridgeDescents.set(e,{span,edge,y:span+(r.y<span?-1:1)*75})
  if(currentDeck||Math.abs(e.x-center)<bridgeHalf+8)goal={x:edge,y:span}
 }
 const descent=bridgeDescents.get(e)
 if(descent&&!currentDeck){
  if(Math.abs(e.y-descent.span)<66)goal={x:descent.edge,y:descent.y}
  else bridgeDescents.delete(e)
 }
 if(d>(melee?39:170)||goal!==r||solidBetween(e.x,e.y,r.x,r.y,0))steerFoe(e,goal,speed*dt)
 e.moving=Math.hypot(e.x-ex,e.y-ey)>1e-5
 trackFootstep(e,ex,ey,actorDepth(e)?'swim':'walk',true)
 if(e.cd<=0&&d<(melee?53:370)&&bridgePlaneClear(e,r)&&!solidBetween(e.x,e.y,r.x,r.y,0)){
 e.cd=(boss?1.45:melee?1.05:1.9)-e.phase*.17
 if(melee)damage(boss?23:10)
 if(!melee||boss){
  for(let j=-e.phase;j<=e.phase;j++)shot(e,a+j*.19,boss?16:9,true,196)
  shotFX(true,d,boss?3:1)
 }
 }
 }
 for(let b of r.shots){
 const travel=Math.max(0,Math.min(dt,b.life)),dx=b.vx*travel,dy=b.vy*travel
 b.life-=dt
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3)),bx=b.x,by=b.y
 const hit=b.hitIds??(b.hitIds=b.skip==null?[]:[b.skip]);let stopped=false
 for(let i=0;i<=steps&&!stopped;i++){
  const x=bx+dx*i/steps,y=by+dy*i/steps,deck=deckOf(b)
  if(deck&&Math.abs(y-deck)>bridgeLane+4&&Math.abs(x-riverX(deck))<=bridgeHalf){b.life=0;break}
  b.deck=deck&&Math.abs(x-riverX(deck))<=bridgeHalf?deck:0;b.x=x;b.y=y
  if(worldPenetration(b.x,b.y,0)>1e-6){b.life=0;break}
  if(b.enemy){
   if(dist(b,r)<21&&bridgePlaneClear(b,r)&&!solidBetween(b.x,b.y,r.x,r.y,0)){damage(b.n*(hot(11)?0.65:1));b.life=0;stopped=true}
   continue
  }
  for(const e of r.foes)if(e.hp>0&&dist(b,e)<(e.k>=4?40:26)&&!hit.includes(e.id)&&bridgePlaneClear(b,e)&&!solidBetween(b.x,b.y,e.x,e.y,0)){
   strike(e,b.n,true);if(b.type===2)e.burn=r.t+2;if(b.type===3||b.boost)blast(e,90,35)
   if(!perk(6)){b.life=0;stopped=true;break}hit.push(e.id)
  }
 }
 }
 r.foes=r.foes.filter(e=>e.hp>0);r.shots=r.shots.filter(b=>b.life>0);fx=fx.filter(f=>(f.life-=dt)>0)
 if(r.dead)end(false,'Критическое ранение')
}

