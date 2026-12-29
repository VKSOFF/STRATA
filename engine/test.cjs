const fs=require('node:fs'),assert=require('node:assert/strict')
const build=fs.readFileSync('public/game.js','utf8').split('start().catch')[0]
const mock={style:{}}
global.window={STRATA_MEDIA:{}}
global.document={body:{},querySelector:()=>mock}
global.matchMedia=()=>({matches:false})
global.localStorage={setItem(){}}
eval(build+`
music={paused:false};cv=mock;media.dawn=media.cabin={src:''}
assert.equal(D.length,250);assert.equal(D[230].k,'key')
for(let m of ['Профиль','Контракты','Склад','Биржа','Каталог','Верстак','Таланты','Архив','Справка','Настройки','Высадка'])click('open:'+m)
click('open:Склад');click('off:gun');assert.equal(p.stock[2],1);click('item:2');click('equip:gun');assert.equal(p.gear.gun,2)
launch(2);r.x=526;interact();assert.deepEqual(r.secure,[157]);end(false,'test');assert.equal(p.stock[157],10);assert.equal(p.gear.gun,undefined)
for(let z=0;z<10;z++){
 p.zone=z;launch(z%2)
 r.foes=[];r.x=526;interact();if(z%2===0)assert.equal(r.g.gun,0)
 Object.assign(r,signal);interact();assert.equal(r.log,true);assert.equal(menu,'Резонанс')
 click('mod:'+r.options[0]);Object.assign(r,home);interact()
 for(let n=0;n<550;n++)tick(1/60)
 assert.equal(r,null);assert.ok(p.logs.includes(236+z))
}
assert.equal(p.high,9)
for(let k=0;k<45;k++){
 p=fresh();p.gear.gun=k;launch(2);r.mods=range(30);r.foes=[];spawn(456,1100,k%8)
 fire=true;act('KeyV');act('Space');for(let n=0;n<470;n++)tick(1/60)
 assert.ok(r.kills>0,k);assert.ok(JSON.stringify(r).length<60000)
}

p=fresh();r=null;menu='Таланты';let saved;
global.localStorage.setItem=(key,val)=>{assert.equal(key,'strata-v09');saved=JSON.parse(val)}
assert.equal(p.points,1);assert.equal(used(),2);assert.equal(power(),4);
assert.ok(panel().includes('Очки изучения: <b>1'));
click('skill:2');assert.equal(p.points,0);assert.ok(p.known.includes(2));assert.ok(!hot(2));
assert.ok(panel().includes('Изучен · Не хватает энергии'));
assert.ok(panel().includes('Не изучен · Нужно 1 очко'));
click('skill:3');assert.equal(p.points,0);assert.ok(!p.known.includes(3));
click('skill:0');assert.equal(p.points,0);assert.equal(used(),1);
click('skill:2');assert.equal(p.points,0);assert.ok(hot(2));assert.equal(used(),4);
click('skill:2');assert.equal(p.points,0);assert.equal(used(),1);
p=JSON.parse(JSON.stringify(saved));assert.equal(p.points,0);assert.equal(recoverTalentPoints(),false);assert.ok(p.known.includes(2));assert.equal(used(),1);
assert.equal(addPilotXP(99),0);assert.equal(p.points,0);assert.equal(addPilotXP(1),1);assert.equal(p.level,2);assert.equal(p.points,1);
assert.equal(addPilotXP(200+300+400),3);assert.equal(p.level,5);assert.equal(p.points,4);assert.equal(power(),5);
p.points=2;assert.equal(recoverTalentPoints(),true);assert.equal(p.points,4);assert.equal(recoverTalentPoints(),false);
p.points=7;assert.equal(recoverTalentPoints(),false);assert.equal(p.points,7);
p=fresh();p.level=3;p.known=[0,4,4];p.points=0;assert.equal(recoverTalentPoints(),false);assert.equal(p.points,0);
p=fresh();p.cycle=1;assert.equal(power(),5);assert.equal(recoverTalentPoints(),false);
console.log('PASS talent unlock, activation, energy, level points, save, and deficit recovery');

// Aim and shooting sound regressions with browser event/audio mocks.
p=fresh();view='raid';menu='';launch(1);r.foes=[];
const listeners={};window.addEventListener=(event,callback)=>{listeners[event]=callback};
mock.addEventListener=()=>{};
cv={width:820,height:410,getBoundingClientRect:()=>({left:20,top:40,width:1640,height:820}),closest:()=>null,dataset:{}};
inputs();
const event=(x,y,extra={})=>({target:cv,pointerType:'mouse',pointerId:1,button:-1,buttons:0,clientX:x,clientY:y,...extra});
const mx=20+820,my=40+410-46*WORLD_ZOOM;
listeners.pointermove(event(mx+100,my));assert.equal(mouse.on,true);assert.ok(Math.abs(aim())<1e-8);assert.equal(fire,false);
listeners.pointerdown(event(mx+100,my,{button:2,buttons:2}));assert.equal(fire,false);
listeners.pointerdown(event(mx+100,my,{button:0,buttons:1}));assert.equal(fire,true);
listeners.pointermove(event(mx,my+100,{buttons:1}));assert.ok(Math.abs(aim()-Math.PI/2)<1e-8);
listeners.pointerup(event(mx,my+100,{button:0}));assert.equal(fire,false);assert.equal(mouse.on,true);assert.ok(Math.abs(aim()-Math.PI/2)<1e-8);
let pad={closest:s=>s==='.pad'?pad:null,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),setPointerCapture(){}};
let trigger={closest:s=>s==='button'?trigger:null,dataset:{a:'KeyJ'}};
listeners.pointerdown(event(80,40,{target:pad,pointerType:'touch',pointerId:2,button:0,buttons:1}));
assert.equal(mouse.on,undefined);assert.ok(stick.x>0);
listeners.pointerdown(event(200,40,{target:trigger,pointerType:'touch',pointerId:3,button:0,buttons:1}));assert.equal(fire,true);
listeners.pointerup(event(80,40,{target:pad,pointerType:'touch',pointerId:2,button:0}));assert.equal(fire,true);
listeners.pointerup(event(200,40,{target:trigger,pointerType:'touch',pointerId:3,button:0}));assert.equal(fire,false);
let starts=0,ended=[],resumes=0;
const audioNode=()=>({connect(){},disconnect(){}});
audio={state:'running',currentTime:0,sampleRate:8000,destination:{},
 createBuffer:(n,l)=>({getChannelData:()=>new Float32Array(l)}),
 createBiquadFilter:()=>({...audioNode(),frequency:{value:0}}),
 createGain:()=>({...audioNode(),gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}}),
 createBufferSource:()=>({...audioNode(),playbackRate:{value:1},start(){starts++;ended.push(this)},stop(){}}),
 resume(){resumes++;this.state='running';return Promise.resolve()}
};
p.fx=false;assert.equal(shotFX(false),false);assert.equal(starts,0);
p.fx=true;audio.state='suspended';assert.equal(shotFX(false),false);unlockAudio();assert.equal(resumes,1);
shotNoise=null;shotVoices=0;lastHostileShot=-Infinity;
assert.equal(shotFX(true,100),true);assert.equal(shotFX(true,100),false);
assert.equal(shotFX(true,700),false);assert.equal(starts,1);
for(let i=0;i<7;i++)assert.equal(shotFX(false),true);
assert.equal(shotFX(false),false);assert.equal(starts,8);
ended.splice(0).forEach(n=>n.onended());assert.equal(shotVoices,0);
r.cd=0;r.wait=0;r.heal=0;r.roll=0;
r.g.gun=2;r.mag[2]=4;r.mode=1;shoot();assert.equal(starts,9);
ended.splice(0).forEach(n=>n.onended());
spawn(r.x+150,r.y,1);r.foes[0].cd=0;r.foes[0].t=4;audio.currentTime=1;
tick(1/60);assert.ok(r.shots.some(s=>s.enemy));assert.equal(starts,10);
console.log('PASS passive mouse aim, right/LMB release, multi-touch, audio mute, resume, voice cap and weapon/hostile triggers');
console.log('PASS 250 items, menus, loss, safe, 10 story sectors, all 45 weapons')

// Character frames have equal standing height while walking and running.
actor=[{width:50,height:80},{width:80,height:70},{width:60,height:76},{width:85,height:68},{width:78,height:55},{width:90,height:50},{width:70,height:60},{width:46,height:81}]
for(const ship of [true,false])for(const i of [0,1,2,3,7])assert.ok(Math.abs(playerWidth(i,ship)*actor[i].height/actor[i].width-(ship?46:53))<1e-8)
assert.equal(WORLD_ZOOM,.87)
for(const kind of [0,1,2,9,10,11,12,13,14]){
 scene=[{x:500,y:500,w:120,k:kind}]
 for(const [x,y,dx,dy] of [[350,488,300,0],[650,488,-300,0],[500,350,0,300],[500,650,0,-300]]){
  const q={x,y};walkSolid(q,dx,dy,true);assert.ok(worldPenetration(q.x,q.y)<1e-5);assert.ok(Math.hypot(q.x-x,q.y-y)<300,kind)
 }
 const q={x:500,y:488};const before=worldPenetration(q.x,q.y);walkSolid(q,100,0,true);assert.ok(worldPenetration(q.x,q.y)<before)
}
scene=[{x:500,y:500,w:120,k:3}];let q={x:350,y:500};walkSolid(q,300,0,true);assert.ok(Math.abs(q.x-650)<1e-5)
scene=[{x:500,y:500,w:100,k:2}];q={x:440,y:480};walkSolid(q,90,90,true);assert.ok(q.y>480&&q.x>440);assert.equal(worldPenetration(q.x,q.y),0)
for(const [x,y,dx,dy] of [[490,280,-250,0],[520,365,180,0],[360,360,0,90]]){
 const q={x,y};walkSolid(q,dx,dy,false);assert.equal(cabinPenetration(q.x,q.y),0)
}
cv=mock;
// Reachability grid verifies each sector's protected start, loot, signal and exits.
for(let z=0;z<10;z++){
 p=fresh();p.zone=z;launch(1);const cols=Math.floor((W-80)/30)+1,rows=Math.floor((H-80)/30)+1;
 const cells=new Uint8Array(cols*rows),queue=[],idx=(x,y)=>Math.round((y-40)/30)*cols+Math.round((x-40)/30)
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++)if(worldPenetration(40+col*30,40+row*30)>0)cells[row*cols+col]=1
 const first=idx(r.x,r.y);assert.equal(cells[first],0);cells[first]=2;queue.push(first)
 for(let i=0;i<queue.length;i++){
  const n=queue[i],col=n%cols,row=Math.floor(n/cols)
  for(const [a,b] of [[col+1,row],[col-1,row],[col,row+1],[col,row-1]])if(a>=0&&a<cols&&b>=0&&b<rows&&cells[b*cols+a]===0){
   const mx=40+(a+col)*15,my=40+(b+row)*15;if(worldPenetration(mx,my)>0)continue;cells[b*cols+a]=2;queue.push(b*cols+a)
  }
 }
 for(const a of [home,secret,signal,...r.boxes]){assert.equal(worldPenetration(a.x,a.y),0);assert.equal(cells[idx(a.x,a.y)],2,'Unreachable sector '+z)}
}
console.log('PASS stable player height, camera, cabin & world collision, four sides, roll tunnelling, slide and every sector objective/loot reachable');
clearTimeout(timer)
})();`)
