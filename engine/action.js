
let keys={},stick={},mouse={},fire=false,hero={x:490,y:365},scene=[],fx=[],result='',big=false
const W=3050,H=2150,home={x:270,y:1100},secret={x:2790,y:430},signal={x:2350,y:1480},names=['Гончая','Зонд','Старатель','Паук',...bossNames]
function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function terrain(){
 const rnd=seeded(71+r.z*126);scene=[]
 for(let i=0;i<590;i++){
 let x=rnd()*W,y=rnd()*H,k=i<12?9+(i+r.z)%4:i<210?(r.z>=6?13+(i%2):rnd()<.7?0:1):i<290?2:3
 let w=k>=9?(i<12?155:54):[72,98,63,38][k]
 if([home,secret,signal,...r.boxes].every(a=>dist(a,{x,y})>Math.max(a===home||a===secret?152:40,w*.65)))scene.push({x,y,k,w:w*(.7+rnd()*.6)})
 }
 // Keep seeded placements stable for saved raids; remove only solid obstacles too close to goals.
 scene=scene.filter(a=>!footprints[a.k]||[home,secret,signal,...r.boxes].every(b=>dist(a,b)>Math.max(b===home||b===secret?170:85,a.w*.7)))
}
function spawn(x,y,k){
 const hp=Math.round([49,45,95,78,760,900,930,1050][k]*(1+r.z*.09))
 r.foes.push({id:Math.random(),x,y,k,hp,max:hp,cd:1,t:0,phase:0,face:1})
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
function transferBox(i,n,intoBag=true,quick=false){
 const a=r.boxes[s.box],d=D[i];if(!a||a.k===15||!d||dist(r,a)>=83)return 'Контейнер вне доступа'
 const items=boxItems(a),from=intoBag?items:r.bag,to=intoBag?r.bag:items
 if(!Number.isInteger(n)||n<1||!(from[i]>=n))return 'Недостаточно предметов'
 if(quick){
  if(!intoBag||n!==1)return 'Недоступное действие'
  if(d.k==='med'){if(i%4===3)r.revive++;else r.med++}
  else if(i<45&&r.g.gun==null&&r.g.alt==null){r.g.gun=i;r.found=true;r.mag[i]=weapon().clip;r.ammo[i]=weapon().clip*4}
  else return 'Предмет нельзя использовать сейчас'
 }else{
  const reason=intoBag?bagLimit(i,n):((!to[i]&&ids(to).length>=12)?'В контейнере нет свободного слота':(to[i]||0)+n>250?'В контейнере лимит стопки 250 шт.':'')
  if(reason)return 'Нельзя переместить: '+reason
  inc(to,i,n)
 }
 inc(from,i,-n)
 if(!intoBag){if(r.secureLimit?.[i]!=null)r.secureLimit[i]=Math.min(r.secureLimit[i],r.bag[i]||0);if(!r.bag[i]){r.secure=r.secure?.filter(v=>v!==i);if(r.secureLimit)delete r.secureLimit[i]}}
 if(intoBag){
  const fresh=Math.min(n,a.native[i]||0);inc(a.native,i,-fresh)
  if(!quick&&safe()&&(!r.secure||r.secure.length<safe())&&!r.secure?.includes(i)&&rank(i)<4)(r.secure??=[]).push(i)
  if(fresh){
   if(hot(17)&&!bagLimit(157))inc(r.bag,157)
   r.loot+=fresh;gain(fresh)
  }
  beep(740)
 }
 a.taken=!ids(items).length
 if(!a.taken)a.i=ids(items)[0]
 return ''
}
function launch(mode){
 let g=mode===0?{}:mode===1?{gun:0,bag:110}:{...p.gear}
 if(mode===2)p.gear={}
 r=p.raid={...home,x:380,z:p.zone,g,mode,t:0,sun:Math.random(),hp:[...maxhp],st:100,armor:shield(g),bag:{},boxes:[],foes:[],shots:[],mods:[],kills:0,loot:0,xp:0,next:2,retry:1+Number(hot(22)),revive:+hot(10),med:mode===1?1:0,bombs:g.bomb!=null?2:0,face:1,cd:0,roll:0,jump:0,wait:0,heal:0,hit:0,hide:0,fast:0,noise:0,extract:0,num:0,lights:false,mag:{},ammo:{},event:48,log:false}
 if(mode===2)for(let i of ids(p.stock).filter(i=>D[i].k==='med')){
 let n=Math.min(p.stock[i],i%4===3?1-r.revive:3-r.med)
 if(n>0){inc(p.stock,i,-n);if(i%4===3)r.revive+=n;else r.med+=n}
 }
 for(let i of [g.gun,g.alt])if(i!=null){let a=gun(i,g);r.mag[i]=a.clip;r.ammo[i]=a.clip*(hot(6)?9:6)}
 let rand=seeded(78+r.z*19)
 function box(x,y,k,i,extra=false){const a={x,y,k,i};if(k!==15){a.items=containerLoot(k,i,Math.random,extra);a.native={...a.items};a.i=ids(a.items)[0]}r.boxes.push(a)}
 box(526,1100,4,mode===0?0:157);box(654,1008,6,120);box(signal.x,signal.y,15,236+r.z)
 for(let i=0;i<54;i++){
 let x=460+rand()*2430,y=190+rand()*1760
 let j=pick([142,157,172,120,123,132,230+r.z%6,Math.floor(142+Math.random()*76),Math.floor(Math.random()*120),218+(Math.random()*12|0)])
 if(i%6===0)j=pick([Math.floor(6+Math.random()*39),Math.floor(97+Math.random()*23),218+i%12,230+r.z%6])
 box(x,y,i%6===0?5:j>=120&&j<132?6:4,null,true)
 }
 for(let i=0;i<34;i++)spawn(785+Math.random()*2100,140+Math.random()*1850,i%4)
 spawn(2260,1350,4+r.z%4)
 for(let e of net.top.filter(a=>a.zone===r.z&&a.tag!==p.tag).slice(0,3)){spawn(1100+Math.random()*900,930,2);r.foes.at(-1).tag=e.tag}
 terrain();view='raid';menu='';big=false;fx=[];drawUI();save();tell('Доберитесь до жёлтого сигнала или вернитесь с грузом')
}
const safe=()=>r.mode===2?rank(r.g.safe)+1:0,health=()=>amt(r.hp),weapon=()=>gun(r.g.gun,r.g),strength=()=>(hot(1)?135:100)*(perk(26)?2:1),sun=()=>Math.sin(6.283*(r.sun+r.t/10800)),nearby=()=>r.boxes.filter(a=>(!a.taken||a.k!==15&&!exitPoint())&&dist(a,r)<83).sort((a,b)=>dist(a,r)-dist(b,r))[0],exitPoint=()=>dist(home,r)<115?home:dist(secret,r)<105?secret:null
function end(win,cause){
 let a=r,kept=win?ids(a.bag):a.secure||[]
 for(let i of kept)if(a.bag[i])receive(i,win?a.bag[i]:Math.min(a.bag[i],a.secureLimit?.[i]??Infinity))
 if(win){
 if(a.mode===2)p.gear=a.g
 else if(a.found)receive(a.g.gun??a.g.alt)
 receive(120,Math.max(0,a.med-Number(a.mode===1)));receive(123,Math.max(0,a.revive-Number(hot(10))-Number(perk(25))))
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
function offer(){
 let pool=range(30).filter(i=>!perk(i)),list=[]
 let pair=combos.find(([x,y])=>perk(x)!==perk(y))
 if(pair&&Math.random()<.75)list.push(perk(pair[0])?pair[1]:pair[0])
 while(list.length<Math.min(3,pool.length))list.push(pick(pool.filter(i=>!list.includes(i))))
 r.options=list;menu='Резонанс';drawUI()
}
function interact(){
 if(!r||menu)return
 let a=nearby(),b=exitPoint()
 if(a){
 if(a.k===15){r.log=true;a.taken=true;r.loot++;beep(740);tell('+ '+D[a.i].name);gain(hot(21)?6:3);save();return}
 boxItems(a);s={box:r.boxes.indexOf(a)};menu='Контейнер';drawUI();save()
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
 if(r.revive){r.revive--;r.hp=maxhp.map(h=>Math.ceil(h*(combo(13)?1:.5)));r.hit=2;tell('Реаниматор активирован')}
 else r.dead=true
 }
}
function restore(n){r.hp=r.hp.map((x,i)=>Math.min(maxhp[i],x+n));if(combo(6))r.armor+=n}
function blast(a,d,n){
 d*=perk(24)?1.45:1;fx.push({...a,rad:d,life:.27});beep(104,.15)
 for(let e of r.foes)if(e.hp>0&&dist(e,a)<d)strike(e,n,false)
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
 r.kills++;if(perk(2))r.armor+=8;if(perk(4))r.fast=4;if(perk(8)&&weapon().clip)r.ammo[r.g.gun]+=6
 if(e.k>=4){r.boss=(r.boss||0)+1;r.boxes.push({x:e.x,y:e.y,k:5,i:246+e.k-4});tell('Охранник уничтожен · трофей в капсуле')}
 if(perk(7))blast(e,122,combo(4)?125:62)
 gain(e.k>=4?5:1)
 }
}
function reload(){let i=r.g.gun;if(!r.wait&&r.mag[i]<weapon().clip&&r.ammo[i])r.wait=1.48*(hot(4)?.75:1)*(perk(19)?.5:1)*(r.g.m4!=null?.8:1)*(r.hp[3]?1:1.6)}
function target(){return r.foes.filter(e=>e.hp>0&&dist(e,r)<(r.g.m0!=null?575:408)).sort((a,b)=>dist(r,a)-dist(r,b))[0]}
function aimVector(clientX,clientY){
 const rect=cv.getBoundingClientRect(),width=cv.width,height=cv.height;
 if(!rect.width||!rect.height)return {x:0,y:0};
 return {x:(clientX-rect.left)*width/rect.width-width/2,y:(clientY-rect.top)*height/rect.height-height/2+23*WORLD_ZOOM};
}
function aim(){
 if(mouse.on&&!(keys.KeyJ&&!fire)){
  const {x,y}=aimVector(mouse.clientX,mouse.clientY);
  if(x||y)return Math.atan2(y,x);
 }
 let e=target();return e?angle(r,e):r.face===1?0:Math.PI;
}
function shot(a,dir,n,enemy=false,speed=720){
 r.shots.push({x:a.x,y:a.y,vx:Math.cos(dir)*speed,vy:Math.sin(dir)*speed,n,enemy,life:enemy?3:.86})
}
function shoot(){
 let a=weapon(),i=r.g.gun
 if(r.cd||r.wait||r.heal||r.roll)return
 if(a.clip&&!r.mag[i])return reload()
 if(r.mode===2&&(p.wear[i]||0)>=100)return tell('Поломка · смените оружие [Q]')
 let dir=aim(),round=r.g.round-45,type=round%5===a.cal?Math.floor(round/5):0
 r.face=Math.cos(dir)>0?1:-1;r.cd=a.rate/(perk(18)?1.5:1);r.num++
 let n=a.dmg*(type===1?1.4:1)*(r.boost?2:1)*(perk(16)?1.6:1)*(perk(11)&&!r.armor?combo(7)?2:1.55:1)*(combo(9)?1.3:1)*(combo(2)&&r.hide?2:1)*(combo(11)&&r.num%3===0?3:1)*(perk(28)&&Math.random()<.25?2:1)
 if(i!=null&&r.mode===2&&!perk(15))p.wear[i]=(p.wear[i]||0)+(hot(16)?.08:.16)
 if(a.clip){
 r.mag[i]--;let count=(a.i===3?5:1)+(perk(5)?combo(3)?2:1:0)+(perk(27)&&r.num%5===0?2:0)
 for(let j=0;j<count;j++){shot(r,dir+(j-(count-1)/2)*(r.g.m3!=null?.032:.065)+(Math.random()-.5)*(r.g.m7!=null?0:r.hp[4]?.022:.2),n);Object.assign(r.shots.at(-1),{type,boost:r.boost&&combo(0)})}
 r.noise=hot(14)||r.g.m2!=null?.08:1;shotFX(false,0,a.i,r.g.m2!=null)
 }else{for(let e of r.foes)if(dist(e,r)<90)strike(e,n,true);beep(220)}
 r.boost=false;r.flash=.095
}


function act(k){
 if(!r||menu)return
 if(k==='KeyE')interact()
 if(k==='KeyR')reload()
 if(k==='KeyQ'){let g=r.g;[g.gun,g.alt]=[g.alt,g.gun];r.wait=0;r.cd=.25}
 if(k==='KeyF')r.lights=!r.lights
 if(k==='KeyM')big=!big
 if(k==='KeyH'&&r.med&&!r.heal&&health()<amt(maxhp)){r.med--;r.heal=1.6}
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
function obstaclePenetration(x,y,a){
 const shape=footprints[a.k];if(!shape)return 0
 const [sx,sy,offset]=shape,rx=a.w*sx+9,ry=a.w*sy+7
 const dx=(x-a.x)/rx,dy=(y-a.y+a.w*offset)/ry
 return Math.max(0,1-Math.hypot(dx,dy))*Math.min(rx,ry)
}
function worldPenetration(x,y){
 let depth=0
 for(const a of scene){
  if(Math.abs(x-a.x)>a.w*.55+10||Math.abs(y-a.y)>a.w*.48+10)continue
  depth=Math.max(depth,obstaclePenetration(x,y,a))
 }
 return depth
}
function cabinPenetration(x,y){
 // The image is fixed in the same 820×461 coordinates as the cabin character.
 // Workbench, reactor surround and foreground rail/crates are physically solid.
 const desk=x<335&&y<319?Math.min(335-x,319-y):0
 const reactor=x>566&&y>304?Math.min(x-566,y-304):0
 const rail=y>382&&x<439?Math.min(y-382,439-x):0
 return Math.max(desk,reactor,rail)
}
function walkSolid(o,dx,dy,raid){
 const bounds=raid?[40,W-40,40,H-40]:[265,655,255,394],pen=raid?worldPenetration:cabinPenetration
 // Substeps prevent high-speed rolls or a long frame from tunnelling.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));dx/=n;dy/=n
 for(let i=0;i<n;i++){
  const depth=pen(o.x,o.y),x=clamp(o.x+dx,bounds[0],bounds[1]),y=clamp(o.y+dy,bounds[2],bounds[3])
  // Existing saved positions inside a newly solid prop can move out, never deeper in.
  if(pen(x,y)<=Math.max(1e-6,depth-1e-6)){o.x=x;o.y=y;continue}
  if(pen(x,o.y)<=Math.max(1e-6,depth-1e-6))o.x=x
  const next=pen(o.x,o.y)
  if(pen(o.x,y)<=Math.max(1e-6,next-1e-6))o.y=y
 }
}
function move(dt){
 let x=(+!!keys.KeyD-!!keys.KeyA)+(stick.x||0),y=(+!!keys.KeyS-!!keys.KeyW)+(stick.y||0),l=Math.hypot(x,y),o=r||hero
 o.moving=l>.12;if(x&&o.moving)o.face=x>0?1:-1
 let speed=166
 if(r){
 r.low=keys.KeyC;r.swim=r.z<6&&Math.abs(r.x-1520-155*Math.sin(r.y*.005))<85
 let run=keys.ShiftLeft&&r.st>1&&o.moving
 speed=(r.roll?510:r.low?85:run?228*(hot(0)?1.18:1):152)*(r.fast?1.4:1)*(perk(17)?1.3:1)*(r.swim&&!r.jump?.54:1)*(r.hp[5]&&r.hp[6]?1:.64)
 r.st=clamp(r.st+dt*(run?-18:16),0,strength())
 if(r.roll&&!o.moving){x=r.face;l=1}
 }
 const px=o.x,py=o.y;walkSolid(o,x/Math.max(1,l)*speed*dt,y/Math.max(1,l)*speed*dt,!!r)
 o.moving=Math.hypot(o.x-px,o.y-py)>.02
}
function tick(dt){
 if(menu||view==='main')return
 move(dt);if(!r)return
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
 let i=r.g.gun
 if(r.wait&&(r.wait=Math.max(0,r.wait-dt))===0){
 let n=Math.min(weapon().clip-r.mag[i],r.ammo[i]);r.mag[i]+=n;r.ammo[i]-=n;beep(432)
 if(perk(9))r.foes.forEach(e=>{if(dist(e,r)<180){e.stun=r.t+2;if(combo(5))strike(e,50,false)}})
 }
 if(fire||keys.KeyJ)shoot()
 if(weapon().clip&&!r.mag[i]&&!r.cd&&p.auto!==false)reload()
 for(let e of r.foes){
 if(e.hp<=0)continue
 e.cd-=dt;e.t-=dt;e.flash=(e.flash||0)-dt
 if(e.burn>r.t)strike(e,16*dt,false)
 if(e.stun>r.t)continue
 let d=dist(e,r),a=angle(e,r),boss=e.k>=4,melee=[0,3,4,6].includes(e.k)
 if(d<((r.low?123:hot(12)?198:262)*(sun()<0&&hot(13)?.65:1)+r.noise*275+(boss?100:0)))e.t=4
 if(boss&&e.phase<2&&e.hp<e.max*(.72-e.phase*.34)){e.phase++;spawn(e.x+75,e.y,0);spawn(e.x-60,e.y,1)}
 if(r.hide||e.t<0){if(boss)e.x+=dt*39*Math.cos(r.t*.4);continue}
 e.face=Math.cos(a)>0?1:-1
 let speed=[101,65,58,87,74,55,80,54][e.k]*(e.slow>r.t?.45:1)*(1+e.phase*.22)
 if(d>(melee?39:170)){e.x+=Math.cos(a)*speed*dt;e.y+=Math.sin(a)*speed*dt}
 if(e.cd<=0&&d<(melee?53:370)){
 e.cd=(boss?1.45:melee?1.05:1.9)-e.phase*.17
 if(melee)damage(boss?23:10)
 if(!melee||boss){
  for(let j=-e.phase;j<=e.phase;j++)shot(e,a+j*.19,boss?16:9,true,196)
  shotFX(true,d,boss?3:1)
 }
 }
 }
 for(let b of r.shots){
 b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt
 if(b.enemy){if(dist(b,r)<21){damage(b.n*(hot(11)?0.65:1));b.life=0}continue}
 for(let e of r.foes)if(e.hp>0&&dist(b,e)<(e.k>=4?40:26)&&b.skip!==e.id){
 strike(e,b.n,true);if(b.type===2)e.burn=r.t+2;if(b.type===3||b.boost)blast(e,90,35)
 if(!perk(6)){b.life=0;break}b.skip=e.id
 }
 }
 r.foes=r.foes.filter(e=>e.hp>0);r.shots=r.shots.filter(b=>b.life>0);fx=fx.filter(f=>(f.life-=dt)>0)
 if(r.dead)end(false,'Критическое ранение')
}

