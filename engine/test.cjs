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
for(let m of ['Профиль','Контракты','Склад','Биржа','Каталог','Верстак','Таланты','Архив','Справка','Настройки','Высадка']){click('open:'+m);if(m==='Таланты'){assert.ok(mock.innerHTML.includes('talents-window'));assert.ok(mock.innerHTML.includes('compact-shade'))}}
click('open:Склад');click('off:gun');assert.equal(p.stock[2],1);click('item:2');click('equip:gun');assert.equal(p.gear.gun,2)
launch(2,3);r.x=526;interact();assert.equal(menu,'Контейнер');click('inspect:box:157');click('transfer:take:1');click('close');assert.deepEqual(r.secure,[157]);end(false,'test');assert.equal(p.stock[157],10);assert.equal(p.gear.gun,undefined)
for(let z=0;z<10;z++){
 p.zone=z;launch(z%2,3)
 r.foes=[];r.x=526;interact();click('inspect:box:'+(z%2===0?0:157));click('transfer:'+(z%2===0?'quick':'take')+':1');click('close');if(z%2===0)assert.equal(r.g.gun,0)
 Object.assign(r,signal);interact();assert.equal(r.log,true);assert.equal(menu,'Резонанс')
 click('mod:'+r.options[0]);Object.assign(r,home);interact()
 for(let n=0;n<550;n++)tick(1/60)
 assert.equal(r,null);assert.ok(p.logs.includes(236+z))
}
assert.equal(p.high,9)
// Extraction can only start/restart in an empty circle; impacts on its final tick still win over takeoff.
p=fresh();launch(2);r.foes=[];r.shots=[];Object.assign(r,home);r.deck=0;r.armor=50;r.hit=0
interact();assert.equal(r.extract,9);assert.equal(r.extractSite,'home')
const hpBefore=health();r.extract=.005;shot({x:r.x-25,y:r.y},0,10,true);tick(.05);
assert.equal(r.extract,0);assert.equal(r.extractLock,'home');assert.equal(r.armor,40);assert.equal(health(),hpBefore);assert.ok(r)
interact();assert.equal(r.extract,0);assert.ok(extractionHint(home).includes('Выйди'));
Object.assign(r,JSON.parse(JSON.stringify(r)));interact();assert.equal(r.extract,0)
r.x=home.x+116;tick(.016);assert.equal(r.extractLock,undefined);Object.assign(r,home);interact();assert.equal(r.extract,9)
r.foes=[];spawn(home.x+116,home.y,0);const entrant=r.foes.at(-1);entrant.x=home.x+116;entrant.y=home.y;entrant.t=4;entrant.cd=5;tick(.2)
assert.ok(insideExit('home',entrant));assert.equal(r.extract,0);assert.equal(r.extractLock,'home')
r.foes=[];r.x=home.x+116;tick(.02);Object.assign(r,home);spawn(home.x+10,home.y,0);interact();assert.equal(r.extract,0);assert.equal(r.extractLock,'home')
r.foes[0].hp=0;interact();assert.equal(r.extract,0)
r.x=home.x+116;tick(.02);r.foes=[];r.x=home.x+110;r.y=home.y;r.hit=0;interact();assert.equal(r.extract,9)
spawn(home.x+149,home.y,0);let meleeFoe=r.foes.at(-1);meleeFoe.x=home.x+149;meleeFoe.y=home.y;meleeFoe.cd=0;meleeFoe.t=4;tick(.01);assert.equal(r.extract,0);assert.equal(r.extractLock,'home')
r.foes=[];r.x=home.x+116;tick(.02);Object.assign(r,home);interact();assert.equal(r.extract,9);r.roll=.2;const shieldBefore=r.armor;damage(10);assert.equal(r.armor,shieldBefore);assert.equal(r.extractLock,'home')
r.roll=0;r.x=home.x+116;tick(.02);Object.assign(r,home);r.extract=.1;delete r.extractSite;tick(.05);assert.equal(r.extractSite,'home');tick(.06);assert.equal(r,null)
// Secret exit identity and required key remain distinct; no accidental transfer between sites.
p=fresh();launch(1);r.foes=[];Object.assign(r,secret);interact();assert.equal(r.extract,0);r.bag[235]=1;interact();assert.equal(r.extractSite,'secret');damage(1);assert.equal(r.extractLock,'secret');Object.assign(r,home);tick(.01);interact();assert.equal(r.extractSite,'home');
console.log('PASS evacuation enemy-free ring, projectile final tick, armor and melee cancellation, persisted exit lock/reentry, legacy countdown and secret key')

for(let k=0;k<45;k++){
 p=fresh();p.gear.gun=k;launch(2,3);r.mods=range(30);r.foes=[];spawn(456,1100,k%8)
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
p=fresh();view='raid';menu='';launch(1,3);r.foes=[];
const listeners={};window.addEventListener=(event,callback)=>{listeners[event]=callback};
const uiEvents={},uiListeners=uiEvents;mock.addEventListener=(event,callback)=>{uiEvents[event]=callback};
cv={width:820,height:410,getBoundingClientRect:()=>({left:20,top:40,width:1640,height:820}),closest:()=>null,dataset:{}};
inputs();
const event=(x,y,extra={})=>({target:cv,pointerType:'mouse',pointerId:1,button:-1,buttons:0,clientX:x,clientY:y,...extra});
const mx=20+820,my=40+410-2*aimHeight()*WORLD_ZOOM;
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
spawn(r.x,r.y+150,1);r.foes[0].cd=0;r.foes[0].t=4;audio.currentTime=1;
tick(1/60);assert.ok(r.shots.some(s=>s.enemy));assert.equal(starts,10);
console.log('PASS passive mouse aim, right/LMB release, multi-touch, audio mute, resume, voice cap and weapon/hostile triggers');
// Per-device mobile layout and actual multi-pointer lifecycle, including UI redraws.
cv.style={}
const oldMatch=global.matchMedia,oldWindowStorage=window.localStorage,localPrefs={}
window.localStorage={getItem:k=>localPrefs[k]??null,setItem:(k,v)=>localPrefs[k]=v}
global.matchMedia=q=>({matches:q==='(pointer:coarse)'})
screenControlsChoice=readScreenControlsChoice();assert.equal(screenControlsEnabled(),true)
const oldPad=p.pad;click('open:Настройки');assert.ok(panel().includes('Экранные кнопки · вкл'))
click('pad');assert.equal(screenControlsEnabled(),false);assert.equal(localPrefs[screenControlsKey],'0');assert.equal(p.pad,oldPad);assert.ok(panel().includes('Экранные кнопки · выкл'))
screenControlsChoice=readScreenControlsChoice();assert.equal(screenControlsEnabled(),false);click('close');assert.ok(!mock.innerHTML.includes('class="pad"'))
click('open:Настройки');click('pad');click('close');assert.ok(mock.innerHTML.includes('class="pad"'));assert.ok(mock.innerHTML.includes('class="controls"'))
let prevented=0,captured=new Set(),released=[]
pad.setPointerCapture=id=>captured.add(id);pad.hasPointerCapture=id=>captured.has(id);pad.releasePointerCapture=id=>{captured.delete(id);released.push(id)}
listeners.pointerdown(event(80,40,{target:pad,pointerType:'touch',pointerId:17,button:0,buttons:1,preventDefault(){prevented++}}))
assert.equal(captured.has(17),true);assert.equal(prevented,1)
listeners.pointermove(event(240,60,{target:cv,pointerType:'touch',pointerId:17,buttons:1}));assert.ok(stick.x>.9);assert.ok(Math.hypot(stick.x,stick.y)<=1.00001)
listeners.pointerdown(event(200,40,{target:trigger,pointerType:'touch',pointerId:18,button:0,buttons:1}));assert.equal(fire,true)
listeners.lostpointercapture(event(200,40,{target:trigger,pointerType:'touch',pointerId:18}));assert.equal(fire,false);assert.ok(stick.x>.9)
const touchCrouch={dataset:{a:'KeyC'},closest:s=>s==='button'?touchCrouch:null}
listeners.pointerdown(event(150,60,{target:touchCrouch,pointerType:'touch',pointerId:19,button:0,buttons:1}));assert.equal(keys.KeyC,true)
listeners.pointercancel(event(150,60,{target:touchCrouch,pointerType:'touch',pointerId:19}));assert.equal(keys.KeyC,false)
click('open:Груз');assert.equal(stick.x,undefined);assert.ok(released.includes(17));click('close')
listeners.pointerdown(event(70,50,{target:pad,pointerType:'touch',pointerId:20,button:0,buttons:1}));assert.ok(stick.x>0)
listeners.pointercancel(event(70,50,{target:pad,pointerType:'touch',pointerId:20}));assert.equal(stick.x,undefined)
// The desktop default does not inherit legacy profile p.pad or the mobile device's stored choice.
global.matchMedia=q=>({matches:q==='(pointer:fine)'})
delete localPrefs[screenControlsKey];screenControlsChoice=readScreenControlsChoice();p.pad=true;assert.equal(screenControlsEnabled(),false)
if(oldPad===undefined)delete p.pad;else p.pad=oldPad
// Floating movement starts at the actual press, not the fixed ring center.
global.matchMedia=q=>({matches:q==='(pointer:coarse)'});screenControlsChoice=true;view='raid';menu='';drawUI();assert.ok(mock.innerHTML.includes('data-floating="1"'))
const thumb={style:{}},ring={style:{},getBoundingClientRect:()=>({width:80}),querySelector:()=>thumb}
const floating={dataset:{floating:'1'},style:{},closest:s=>s==='.pad'?floating:null,getBoundingClientRect:()=>({left:6,top:150,width:174,height:88}),querySelector:()=>ring,setPointerCapture(){}}
listeners.pointerdown(event(9,153,{target:floating,pointerType:'touch',pointerId:41,button:0,buttons:1}))
assert.deepEqual(stick,{x:0,y:0});assert.equal(fire,false);assert.equal(floating.dataset.active,'1')
assert.equal(ring.style.left,'40px');assert.equal(ring.style.top,'40px')
listeners.pointermove(event(49,153,{target:cv,pointerType:'touch',pointerId:41,buttons:1}))
assert.ok(stick.x>.99&&Math.abs(stick.y)<.001);assert.ok(thumb.style.transform.includes('25.6px'))
listeners.pointerdown(event(200,40,{target:trigger,pointerType:'touch',pointerId:42,button:0,buttons:1}));assert.equal(fire,true)
listeners.pointercancel(event(49,153,{target:cv,pointerType:'touch',pointerId:41}));assert.equal(floating.dataset.active,undefined);assert.equal(stick.x,undefined);assert.equal(fire,true)
listeners.pointerup(event(200,40,{target:trigger,pointerType:'touch',pointerId:42,button:0}));assert.equal(fire,false)
listeners.pointerdown(event(120,215,{target:floating,pointerType:'touch',pointerId:43,button:0,buttons:1}));assert.deepEqual(stick,{x:0,y:0})
drawUI();assert.equal(floating.dataset.active,undefined);assert.equal(stick.x,undefined)
console.log('PASS floating mobile joystick neutral start, edge-clamped ring, relative movement, separate firing, cancel and redraw cleanup')
global.matchMedia=oldMatch;window.localStorage=oldWindowStorage;screenControlsChoice=null
console.log('PASS device-local screen controls, persistent off/on, touch capture, independent fingers, cancel/lost capture, safe redraw and desktop default')

// Footfalls are made by actual displacement, not held movement keys.
{
 const flush=()=>ended.splice(0).forEach(n=>n.onended())
 flush();keys={};fire=false;stick={};r.foes=[];r.shots=[];r.x=460;r.y=1080;
 r.g.gun=0;r.mag[0]=6;r.ammo[0]=6;r.wait=0;r.roll=0;r.jump=0
 const dt=1/60;
 const frames=(n,fn=tick)=>{for(let i=0;i<n;i++){audio.currentTime+=dt;fn(dt);flush()}}
 let before=starts;frames(30);assert.equal(starts,before)
 keys.KeyD=true;frames(28);assert.ok(starts>before,'pilot step while walking')
 keys={};before=starts;frames(30);assert.equal(starts,before)
 p.fx=false;keys.KeyA=true;frames(28);assert.equal(starts,before,'muted pilot step')
 p.fx=true;keys={};r.x=460;r.y=1080;
 spawn(r.x+200,r.y,0);r.foes[0].t=4;r.foes[0].cd=100;
 const ranged=[];
 audio.createStereoPanner=()=>({...audioNode(),pan:{set value(x){ranged.push(x)}}})
 frames(28);assert.ok(starts>before,'enemy footfall when approaching');assert.ok(ranged.some(x=>x>0),'right-side attenuation panner')
 const moving=r.foes[0];r.foes=[];r.dead=true;before=starts
 trackFootstep(moving,moving.x-60,moving.y,'walk',true);assert.equal(starts,before);r.dead=false
 audio.currentTime=20;lastFoot=[-Infinity,-Infinity]
 for(let i=0;i<5;i++){audio.currentTime+=.1;assert.equal(footFX('walk',true,1,90),true)}
 audio.currentTime+=.1;assert.equal(footFX('walk',true,1,90),false)
 assert.equal(footFX('swim',false),true);audio.currentTime+=.15
 assert.equal(footFX('sprint',false),false)
 flush();assert.equal(footVoices,0)
 console.log('PASS pilot and enemy footfall movement triggers, stationary and mute checks, directional audio, voice cap')
}
// Material routing and envelope: earth has a soft heel then longer granular scuff,
 // not a narrow metallic resonant hit. Keep this synthesis independent of device rate.
{
 const oldZ=r.z,oldWorld=r.world,oldBuildings=buildings
 r.z=0;r.world=2;buildings=[{x:800,y:800,w:180,h:160}]
 assert.equal(footSurface({x:460,y:1080},'walk'),'soil')
 assert.equal(footSurface({x:800,y:800},'walk'),'wood')
 assert.equal(footSurface({x:riverX(bridgeY()),y:bridgeY()},'walk'),'wood')
 assert.equal(footSurface({x:riverX(900),y:900},'walk'),'water')
 r.z=6;assert.equal(footSurface({x:460,y:1080},'walk'),'metal')
 r.z=oldZ;r.world=oldWorld;buildings=oldBuildings
 function bridgeY(){return bridges[0]}
 const rate=24000,soil=footSample('soil',rate,seeded(123456)),metal=footSample('metal',rate,seeded(123456)),water=footSample('water',rate,seeded(123456))
 const rms=(a,l,h)=>Math.sqrt(a.slice(rate*l|0,rate*h|0).reduce((sum,v)=>sum+v*v,0)/((rate*h|0)-(rate*l|0)))
 for(const sample of [soil,metal,water]){assert.ok(sample.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));assert.ok(rms(sample,.225,.245)<.005)}
 assert.ok(rms(soil,.015,.065)>.05)
 assert.ok(rms(soil,.095,.165)>rms(metal,.095,.165)*3)
 assert.ok(rms(water,.095,.165)>rms(soil,.095,.165))
 function tonal(a,hz){
  let x=0,y=0,e=0
  for(let i=0;i<a.length;i++){const w=.5-.5*Math.cos(i/(a.length-1)*Math.PI*2),v=a[i]*w,t=i/rate*hz*2*Math.PI;x+=v*Math.cos(t);y+=v*Math.sin(t);e+=v*v}
  return (x*x+y*y)/(e*a.length)
 }
 assert.ok(tonal(metal,510)>tonal(soil,510)*5)
 assert.notDeepEqual(footSample('soil',rate,seeded(1)),footSample('soil',rate,seeded(2)))
 console.log('PASS natural soil heel and grass scuff, distinct wood/metal/water surfaces, finite decaying non-tonal waveform')
}
// Verify actual slider events, saved value, and independent audio buses.
{
 const oldMusic=music;
 let savedCount=0,stored,played=0,paused=0,oscillations=0;
 const oldStorage=global.localStorage.setItem;
 global.localStorage.setItem=(_,value)=>{savedCount++;stored=JSON.parse(value)}
 music={paused:true,volume:0,play(){played++;this.paused=false;return Promise.resolve()},pause(){paused++;this.paused=true}}
 audio.createOscillator=()=>({...audioNode(),frequency:{exponentialRampToValueAtTime(){}},start(){oscillations++},stop(){}})
 p=fresh();p.music=false;p.fx=false;menu='Настройки';
 assert.match(panel(),/data-volume="music" aria-label="Музыка"/)
 assert.equal(volumePercent('music'),0);assert.equal(volumePercent('fx'),0);
 assert.equal(shotFX(false),false);assert.equal(footFX('walk',false),false);beep(220);assert.equal(oscillations,0)
 const out={},input={dataset:{volume:'music'},value:'37',parentElement:{querySelector:()=>out}};
 const markup=mock.innerHTML;
 uiEvents.input({target:input,type:'input'});assert.equal(played,1);assert.equal(music.volume,.37);assert.equal(out.value,'37%');assert.equal(volumePercent('fx'),0)
 assert.equal(savedCount,0);assert.equal(mock.innerHTML,markup)
 uiEvents.change({target:input,type:'change'});assert.equal(savedCount,1);assert.equal(stored.musicVolume,37)
 input.dataset.volume='fx';input.value='42'
 uiEvents.input({target:input,type:'input'});assert.equal(fxBus.gain.value,.42);assert.equal(music.volume,.37);beep(220);assert.equal(oscillations,1)
 uiEvents.change({target:input,type:'change'});assert.equal(stored.fxVolume,42)
 input.value='0';uiEvents.input({target:input,type:'input'});assert.equal(fxBus.gain.value,0);beep(220);assert.equal(oscillations,1)
 input.dataset.volume='music';uiEvents.input({target:input,type:'input'});assert.equal(paused,1);assert.equal(music.volume,0)
 toggleVolume('music');assert.equal(music.volume,.24);
 music=oldMusic;global.localStorage.setItem=oldStorage;
 console.log('PASS persisted independent audio sliders, immediate playback/gain, mute and no redraw while dragging')
}
// Short-landscape controls and modal CSS use separate rails and predictable rows.
{
 const css=fs.readFileSync('public/game.css','utf8')
 for(const needle of ['#ui.view-main .title{left:4.7%','@container (max-height:280px)','top:clamp(74px,calc(var(--viewport-height)*var(--station-y) - var(--safe-top)),calc(100% - 35px))','grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:44px','grid-column:span 2','min-height:44px','grid-template-rows:auto minmax(0,1fr) auto','touch-action:pan-y'])assert.ok(css.includes(needle),needle)
 const cap=(lo,v,hi)=>Math.max(lo,Math.min(v,hi))
 const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3]
 for(const [W,H] of [[844,290],[844,390],[756,372],[756,269],[667,260],[579,239]]){
  const short=H<=280,columns=short?3:2,rows=short?2:3,titleH=rows*44+(rows-1)*4,titleY=H*.43
  const titleX=W*.047,titleW=Math.min(short?W*.53:W*.48,short?cap(225,W*.42,300):cap(210,W*.38,288))
  assert.ok(titleY>=50&&titleY+titleH<=H-17,'menu sits below art and above version')
  assert.ok(titleX+titleW<=W*.55&&(titleW-(columns-1)*4)/columns>=68,'menu leaves the ship clear and has usable touch targets')
  const joySize=cap(76,H*.35,124),joy=[8,H-8-joySize,8+joySize,H-8]
  const labels=stations.map(([name,x,y])=>{
   const cx=W*x/100,cy=cap(74,H*y/100,H-35),half=name==='Контракты'?57:43
   assert.ok(cx-half>=0&&cx+half<=W&&cy-22>=50&&cy+22<=H,'station within HQ and clear of top bar')
   return [cx-half,cy-22,cx+half,cy+22]
  })
  for(const [i,label] of labels.entries()){
   assert.ok(!hit(label,joy),'station clear of joystick')
   for(const other of labels.slice(i+1))assert.ok(!hit(label,other),'stations do not overlap')
  }
  const pad=cap(76,H*.35,124),padY=H-pad-8,ctrlW=cap(200,W*.28,250),ctrlY=H-6-3*44-2*4
  assert.ok(padY>=100&&ctrlY>=50,'bottom controls clear top rails')
  assert.ok((ctrlW-3*4)/4>=44,'44px action targets')
  assert.ok(W-ctrlW-6>W/2+20&&pad+8<W/2-20,'clear player centre')
  // 4px outer inset + 44px sticky head + 2px border on each side.
  const bodyH=H-8-44-4,lootRowsH=bodyH-8-38-8-cap(32,H*.24,90)
  assert.ok(lootRowsH>44,'at least one scrollable slot row at shortest height')
 }
 const oldView=view,oldMenu=menu,oldCV=cv;cv=mock;view='ship';menu='';drawUI();
 assert.equal(mock.className,'view-ship');assert.ok(mock.innerHTML.includes('ship-stations'))
 const priorMatch=global.matchMedia,priorChoice=screenControlsChoice
 screenControlsChoice=true;global.matchMedia=q=>({matches:q==='(pointer:coarse)'});drawUI()
 assert.ok(!mock.innerHTML.includes('class="pad"'),'mobile ship uses direct station taps, no joystick')
 global.matchMedia=()=>({matches:false});drawUI()
 assert.ok(mock.innerHTML.includes('class="pad"'),'desktop can still opt into ship joystick')
 global.matchMedia=priorMatch;screenControlsChoice=priorChoice;drawUI()

 for(const [name,x,y] of stations)assert.ok(mock.innerHTML.includes('data-a="open:'+name+'" style="--station-x:'+x/100+';--station-y:'+y/100+'"'),'station action preserves the art anchor')
 view='main';drawUI();assert.ok(mock.className.includes('view-main'));assert.ok(mock.innerHTML.includes('version'))
 view=oldView;menu=oldMenu;drawUI();cv=oldCV;
 console.log('PASS mobile CSS/DOM layout geometry at 844×290/390, 667×260 and 579×240; central view and scrollable loot')
}
console.log('PASS 250 items, menus, loss, safe, 10 story sectors, all 45 weapons')

// Character frames have equal standing height while walking and running.
actor=[{width:50,height:80},{width:80,height:70},{width:60,height:76},{width:85,height:68},{width:78,height:55},{width:90,height:50},{width:70,height:60},{width:46,height:81}]
for(const ship of [true,false])for(const i of [0,1,2,3,7])assert.ok(Math.abs(playerWidth(i,ship)*actor[i].height/actor[i].width-(ship?64:40))<1e-8)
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
 p=fresh();p.zone=z;launch(1,3);const cols=Math.floor((W-80)/30)+1,rows=Math.floor((H-80)/30)+1;
 const cells=new Uint8Array(cols*rows),queue=[],idx=(x,y)=>Math.round((y-40)/30)*cols+Math.round((x-40)/30)
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++)if(worldPenetration(40+col*30,40+row*30)>0)cells[row*cols+col]=1
 const first=idx(r.x,r.y);assert.equal(cells[first],0);cells[first]=2;queue.push(first)
 for(let i=0;i<queue.length;i++){
  const n=queue[i],col=n%cols,row=Math.floor(n/cols)
  for(const [a,b] of [[col+1,row],[col-1,row],[col,row+1],[col,row-1]])if(a>=0&&a<cols&&b>=0&&b<rows&&cells[b*cols+a]===0){
   const mx=40+(a+col)*15,my=40+(b+row)*15;if(worldPenetration(mx,my)>0)continue;cells[b*cols+a]=2;queue.push(b*cols+a)
  }
 }
 for(const a of [home,secret,signal]){assert.equal(worldPenetration(a.x,a.y),0);assert.equal(cells[idx(a.x,a.y)],2,'Unreachable sector '+z)}
 for(const a of r.boxes)if(a.k!==15){
  const rr=Math.round((a.y-40)/30),cc=Math.round((a.x-40)/30)
  let access=false
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const x=40+(cc+dx)*30,y=40+(rr+dy)*30
   if(cells[(rr+dy)*cols+cc+dx]===2&&Math.hypot(a.x-x,a.y-y)<83&&!wallBetween(x,y,a.x,a.y))access=true
  }
  assert.ok(access,'Unreachable crate sector '+z)
 }
}
// Bigger world, walk-in interiors, finite loot and unchanged old saves.
p=fresh();p.zone=0;launch(1,3);
assert.equal(r.world,3);assert.equal(W,4800);assert.equal(H,4800);
assert.equal(mapMeters(W),1000);assert.ok(groundTilt()<1);
assert.equal(buildings.length,5);assert.equal(r.boxes.length,27);
assert.ok(r.boxes.length<30);assert.ok(relief.length>=12);
const hut=buildings[0],hinge=hut.y+hut.h/2,roomLoot=r.boxes.find(a=>insideBuilding(a.x,a.y,hut));
assert.ok(roomLoot&&Object.keys(roomLoot.items).length);
let enter={x:hut.x,y:hinge+46};walkSolid(enter,0,-122,true);assert.ok(insideBuilding(enter.x,enter.y,hut));
let blocked={x:hut.x+65,y:hinge+46};walkSolid(blocked,0,-122,true);assert.ok(!insideBuilding(blocked.x,blocked.y,hut));
assert.equal(wallBetween(hut.x,hinge+36,hut.x,hinge-36),false);
assert.equal(wallBetween(hut.x+65,hinge+36,hut.x+65,hinge-36),true);
assert.equal(riverDepth(riverX(bridges[0]),bridges[0],0),2);assert.equal(actorDepth({x:riverX(bridges[0]),y:bridges[0]}),0);
assert.equal(riverDepth(riverX(bridges[0]+142),bridges[0]+142,0),2);
// Paint the actual game entry frame without loot diamonds, including an exhausted pre-0.9.4 crate.
{
 const oldCanvas=cv,oldContext=c,oldBoxes=r.boxes,oldFoes=r.foes,oldX=r.x,oldY=r.y,oldActor=actor,oldAtlas=atlas;
 const oldWidth=global.innerWidth,oldHeight=global.innerHeight,oldMediaFloor=media.floor,oldMediaSteel=media.steel;
 const oldCreate=global.document.createElement
 global.document.createElement=()=>{const tile={};tile.getContext=()=>({
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>{tile.image=img},fillRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){},drawImage(){}
 });return tile}
 const styles=new Set(),boxFixtures=Array.from({length:200},(_,i)=>({x:180+i*33,y:100+i*19,k:i%8,items:{157:1}})),snap=JSON.stringify(boxFixtures)
 const originalMapSeed=r.mapSeed
 r.mapSeed=123
 for(const box of boxFixtures){styles.add(crateVariant(box));assert.equal(crateVariant(box),crateVariant(JSON.parse(JSON.stringify(box))));assert.ok(ordinaryBoxWidth(box)<=30)}
 assert.equal(styles.size,10);assert.equal(JSON.stringify(boxFixtures),snap)
 const oldStyle=boxFixtures.map(crateVariant);r.mapSeed=124;assert.ok(boxFixtures.some((box,i)=>crateVariant(box)!==oldStyle[i]));r.mapSeed=originalMapSeed
 const sampleHill=relief.at(-1),geometry=JSON.stringify(sampleHill),tile=reliefTint(sampleHill),pixels=tile.image.data
 assert.equal(JSON.stringify(sampleHill),geometry)
 assert.deepEqual(reliefTint(sampleHill).image.data,pixels)
 assert.equal(pixels[3],0)
 let brights=0,darks=0
 for(let k=0;k<pixels.length;k+=4){
  assert.ok(pixels[k+3]<=204)
  if(pixels[k+3]>35){if(pixels[k]>90)brights++;else darks++}
 }
 assert.ok(brights>50&&darks>50)
 const painted=[],imgs=[],fills=[];
 cv={width:0,height:0,style:{}}
 c=new Proxy({createRadialGradient:()=>({addColorStop(){}}),strokeText(str){painted.push(str)},drawImage(img){imgs.push(img)},fill(){fills.push(this.fillStyle)}},{
 get(obj,key){return obj[key]??((...args)=>{assert.ok(args.filter(v=>typeof v==='number').every(Number.isFinite),String(key))})}
 });
 media.floor=media.steel={width:100,height:100};atlas=range(16).map(i=>({width:100,height:100,i}));actor=[...actor,...range(8).map(()=>({width:100,height:100}))]
 r.foes=[];r.x=380;r.y=1100;r.boxes=[{x:526,y:1100,k:4,i:157,taken:true},{x:654,y:1008,k:6,i:120,items:{120:1},native:{120:1}}]
 global.innerWidth=1920;global.innerHeight=1080;paint(1)
 assert.ok(painted.includes('СКЛАД'));assert.ok(painted.includes('Новый сектор · 1 × 1 км'))
 assert.ok(imgs.includes(crateArt(crateVariant(r.boxes[0]))));assert.ok(imgs.includes(crateArt(crateVariant(r.boxes[1]))));assert.ok(imgs.includes(reliefTiles.get(sampleHill)))
 const cachedHill=reliefTiles.get(sampleHill);paint(2);assert.equal(reliefTiles.get(sampleHill),cachedHill);assert.ok(!painted.includes('◆'));assert.ok(!fills.includes('#c3d6ff'))
 painted.length=0;global.innerWidth=390;global.innerHeight=844;r.x=hut.x;r.y=hut.y;paint(2);assert.ok(!painted.includes('СКЛАД'));assert.ok(!painted.includes('◆'));assert.ok(cv.height>820)
 // Mobile backing follows the safe CSS viewport, not outer browser dimensions; aiming shares the same geometry.
 global.innerWidth=1920;global.innerHeight=1080
 for(const [vw,vh] of [[844,290],[844,390],[667,260],[1920,1080]]){
  cv.getBoundingClientRect=()=>({left:35,top:8,width:vw,height:vh})
  paint(3);assert.equal(cv.width,820);assert.equal(cv.height,Math.round(820*vh/vw));assert.equal(compactCanvas,vh<=520)
  const origin=quickOrigin(),v=aimVector(origin.x,origin.y)
  assert.ok(Math.abs(v.x)<1e-8&&Math.abs(v.y)<1e-8,JSON.stringify(v))
  const shown=big;big=true;paint(3);big=shown
 }
 // Fullbleed art rect and true safe UI rect differ; the painted world still fills the canvas.
 const oldQuery=document.querySelector
 cv.getBoundingClientRect=()=>({left:0,top:0,width:930,height:371})
 document.querySelector=q=>q==='#ui'?{getBoundingClientRect:()=>({left:59,top:0,width:812,height:350})}:oldQuery(q)
 assert.deepEqual(safeCanvasViewport(canvasViewport()),{left:59,top:0,width:812,height:350})
 paint(3);assert.equal(cv.width,Math.round(820*930/812));assert.equal(cv.height,Math.round(cv.width*371/930));assert.equal(w,cv.width);assert.equal(h,cv.height)
 const fullAim=quickOrigin(),fullVector=aimVector(fullAim.x,fullAim.y);assert.ok(Math.abs(fullVector.x)<1e-8&&Math.abs(fullVector.y)<1e-8)
 document.querySelector=oldQuery
 delete cv.getBoundingClientRect
 console.log('PASS safe mobile viewport canvas, HUD, expanded map and consistent aiming origin')
 // The compact interaction caption stays above weapon status and fits the central lane.
 for(const [cssWidth,cssHeight,compact] of [[756,372,true],[756,269,true],[579,239,true],[1920,1080,false]]){
  const W=820,H=W*cssHeight/cssWidth,measure=t=>t.length*6,short=promptLayout('[E]  Открыть контейнер',compact,W,H,cssWidth,measure),
   long=promptLayout('В круге враги · эвакуация недоступна',compact,W,H,cssWidth,measure)
  for(const box of [short,long]){
   assert.ok(box.y>=0&&box.y+box.height<=H-(compact?40:56))
   assert.ok(box.x>=0&&box.x+box.width<=W)
   if(compact){const rail=clamp(cssWidth*.28,200,250);assert.ok((box.x+box.width)*cssWidth/W<=cssWidth-rail-7)}
  }
  assert.ok(short.width<216&&short.y>H/2&&short.size===11)
  assert.equal(long.lines.join(' '),'В круге враги · эвакуация недоступна')
 }
 // Border is visual only, uses the same fixed bounds for all sides and caches the stitched view.
 const beforeEdge=JSON.stringify(r),oldEdgeSize=[W,H];imgs.length=0
 edgeCache.clear();edgeView=null
 drawWorldEdge(2000,2000,500,500,0);assert.equal(edgeCache.size,0);assert.equal(imgs.length,0)
 for(const [x,y] of [[-300,2000],[W-150,2000],[2000,-300],[2000,H-150],[-200,-200],[W-150,-200],[-200,H-150],[W-150,H-150]]){
  drawWorldEdge(x,y,500,500,0);assert.ok(edgeCache.size>0);const cache=edgeView.canvas,size=edgeCache.size
  drawWorldEdge(x,y,500,500,0);assert.equal(edgeView.canvas,cache);assert.equal(edgeCache.size,size);assert.ok(size<=100)
 }
 assert.deepEqual([W,H],oldEdgeSize);assert.equal(JSON.stringify(r),beforeEdge)
 const previousRaid=r;r={...r};delete r.world;setRaidWorld();assert.equal(edgeDistance(W-40,H-40),0)
 drawWorldEdge(W-100,H-100,500,500,8);assert.ok(edgeView.key.startsWith('3050:2150:8:'))
 r=previousRaid;setRaidWorld();assert.equal(JSON.stringify(r),beforeEdge)
 console.log('PASS border rendering at all sides/corners; cache reuse; legacy dimensions and unmodified gameplay state')
 // Map observation: only nearby crates seen unobstructed; opened and empty look identical.
 const mapState={x:r.x,y:r.y,boxes:r.boxes,foes:r.foes,world:r.world},oldBig=big,oldMouse=mouse
 const front=hut.y+hut.h/2
 r.x=hut.x+65;r.y=front+35;r.boxes=[
  {x:r.x,y:r.y+22,k:4,i:157,taken:true},{x:r.x+25,y:r.y+22,k:6,i:120,items:{120:1}},
  {x:hut.x+65,y:front-32,k:5,i:142},{x:4100,y:4010,k:4,i:157},
  {x:r.x,y:r.y,k:15,i:236}
 ];
 r.foes=[{x:r.x+50,y:r.y,k:1,hp:3},{x:r.x-50,y:r.y,k:0,hp:0},{x:4100,y:4010,k:2,hp:4}]
 discoverCrates()
 assert.deepEqual(r.boxes.map(a=>!!a.mapSeen),[true,true,false,false,false]);assert.equal(r.foes.length,3)
 const seen=JSON.parse(JSON.stringify(r));r.boxes=seen.boxes
 r.x=300;r.y=1800;discoverCrates();assert.deepEqual(r.boxes.map(a=>!!a.mapSeen),[true,true,false,false,false])
 r.x=hut.x+65;r.y=front+35
 const realIcon=mapIcon,icons=[]
 mapIcon=(kind,x,y,size,dir)=>{icons.push({kind,x,y,size,dir});realIcon(kind,x,y,size,dir)}
 big=false;mouse={};r.face=-1;mapHUD()
 assert.equal(icons.filter(a=>a.kind==='loot').length,2)
 assert.equal(icons.filter(a=>a.kind==='enemy').length,1)
 assert.equal(icons.find(a=>a.kind==='pilot').dir,Math.PI)
 assert.ok(icons.some(a=>a.kind==='base')&&icons.some(a=>a.kind==='gate')&&icons.some(a=>a.kind==='signal')&&icons.some(a=>a.kind==='building'))
 delete r.world;terrain();r.x=300;r.y=1800;discoverCrates();assert.deepEqual(r.boxes.map(a=>!!a.mapSeen),[true,true,false,false,false])
 Object.assign(r,mapState);terrain();mapIcon=realIcon;big=oldBig;mouse=oldMouse
 // Round-trip a depleted container and a partial container; opening either must never call loot generation.
 const saved=JSON.parse(JSON.stringify(r));r=saved;terrain()
 r.x=526;r.y=1100;menu='';interact();assert.equal(menu,'Контейнер');assert.deepEqual(r.boxes[0].items,{});click('close')
 r.x=654;r.y=1008;menu='';interact();assert.equal(menu,'Контейнер');assert.deepEqual(r.boxes[1].items,{120:1});click('close')
 assert.deepEqual(r.boxes.map(a=>[a.x,a.y]),[[526,1100],[654,1008]])
 r.boxes=oldBoxes;r.foes=oldFoes;r.x=oldX;r.y=oldY;terrain()
 global.document.createElement=oldCreate;cv=oldCanvas;c=oldContext;actor=oldActor;atlas=oldAtlas;media.floor=oldMediaFloor;media.steel=oldMediaSteel;global.innerWidth=oldWidth;global.innerHeight=oldHeight
}
const savedExpanded=JSON.parse(JSON.stringify(r));savedExpanded.world=2;
const oldExpanded=JSON.stringify(savedExpanded);r=savedExpanded;terrain()
assert.equal(JSON.stringify(r),oldExpanded);assert.equal(buildings[0].x,872)
const legacy=JSON.parse(JSON.stringify(r));delete legacy.world;
legacy.x=570;legacy.y=1100;legacy.boxes=[{x:526,y:1100,k:4,i:157,items:{157:2},native:{157:1}},{x:2350,y:1480,k:15,i:236,taken:false}];
const beforeLegacy=JSON.stringify(legacy);r=legacy;terrain();
assert.equal(JSON.stringify(r),beforeLegacy);assert.equal(W,3050);assert.equal(H,2150);assert.equal(buildings.length,0);
assert.deepEqual(signal,{x:2350,y:1480});assert.deepEqual(secret,{x:2790,y:430});
assert.equal(groundTilt(),1);assert.equal(nearby(),legacy.boxes[0]);
console.log('PASS expanded world, indoor loot accessible through doors, walls occlude fire, bridge, bounded crate count, and untouched legacy raid');

// Actual raid simulation: all physical obstacle classes stop enemies and swept shots.
{
 const oldAudio=audio;audio=undefined;keys={};stick={};mouse={};fire=false
 for(const version of [undefined,3]){
  p=fresh();launch(1,3);if(version==null)delete r.world;terrain()
  scene=[];buildings=[];r.boxes=[];r.foes=[];r.mods=[];r.next=999;r.event=999;r.x=300;r.y=650
  for(const kind of [0,1,2,9,10,11,12,13,14,'crate','wall']){
   scene=[];buildings=[];r.boxes=[]
   if(kind==='crate')r.boxes=[{x:500,y:650,k:4,i:157,taken:true}]
   else if(kind==='wall')buildings=[{x:500,y:650,w:120,h:150}]
   else scene=[{x:500,y:650,w:140,k:kind}]
   assert.ok(solidBetween(300,650,700,650,0))
   let foe={x:300,y:650};walkSolid(foe,400,0,true);assert.ok(foe.x<500);assert.equal(worldPenetration(foe.x,foe.y),0)
   r.x=300;r.y=650;r.foes=[];r.shots=[];spawn(700,650,0);r.foes[0].stun=999
   const hp=r.foes[0].hp;shot(r,0,10,false,1000);tick(.5);assert.equal(r.foes[0].hp,hp);assert.equal(r.shots.length,0)
   const healthBefore=health();r.shots=[];shot(r.foes[0],Math.PI,10,true,1000);tick(.5);assert.equal(health(),healthBefore);assert.equal(r.shots.length,0)
  }
  scene=[{x:500,y:650,w:150,k:2}];buildings=[];r.boxes=[];r.x=700;r.y=650
  const walker={x:300,y:650}
  for(let i=0;i<420;i++){r.t+=1/60;steerFoe(walker,r,1.8);assert.ok(worldPenetration(walker.x,walker.y)<1e-5)}
  assert.ok(dist(walker,r)<24,'foe routes around stone')
  buildings=[{x:500,y:650,w:180,h:150}];scene=[]
  assert.ok(!solidBetween(500,770,500,680,0));assert.ok(solidBetween(560,770,560,680,0))
  const escaped={x:500,y:650};scene=[{x:500,y:650,w:140,k:2}];buildings=[]
  const depth=worldPenetration(escaped.x,escaped.y);walkSolid(escaped,250,0,true);assert.ok(worldPenetration(escaped.x,escaped.y)<depth)
  r.foes=[];r.shots=[];r.x=300;r.y=650;r.st=40;keys={ShiftLeft:true,KeyD:true};scene=[];buildings=[];r.boxes=[]
  move(.25);assert.ok(r.st<40);r.x=W-40;r.st=40;move(.25);assert.ok(r.st>40)
  r.x=500;r.y=500;r.st=40;scene=[{x:500,y:570,w:150,k:2}];keys={ShiftLeft:true,KeyS:true}
  for(let i=0;i<40;i++)move(1/60);assert.ok(!r.moving);const blocked=r.st;move(.25);assert.ok(r.st>blocked)
  r.st=40;keys={ShiftLeft:true,KeyD:true,KeyS:true};move(.25);assert.ok(r.st<40&&r.moving)
  keys={};scene=[];buildings=[];r.boxes=[];r.x=300;r.y=650;r.mods=[6];r.foes=[];spawn(480,650,2);spawn(482,652,2);r.foes.forEach(e=>e.stun=999)
  const before=r.foes.map(e=>e.hp);r.shots=[];shot(r,0,5,false,1000);tick(.25)
  assert.deepEqual(r.foes.map(e=>e.hp),before.map(h=>h-5));assert.equal(r.shots[0].hitIds.length,2)
 }
 audio=oldAudio;keys={};stick={};mouse={};fire=false
}
console.log('PASS common enemy movement and routed stone bypass, every solid against swept shots both teams, door gap, legacy overlap, actual sprint stamina and single-hit pierce');
// Two-level bridge: both directions across a ramp, forbidden side entry/exit, swim under.
{
 p=fresh();p.zone=0;launch(1,3);const y=bridges[0],x=riverX(y)
 const oldScene=scene,oldBuildings=buildings,oldBoxes=r.boxes
 scene=[];buildings=[];r.boxes=[]
 const from={x:x-bridgeHalf-25,y,deck:0}
 walkSolid(from,bridgeHalf+25,0,true);assert.ok(Math.abs(from.x-x)<.01);assert.equal(deckOf(from),y);assert.equal(actorDepth(from),0);assert.equal(deckRise(from),bridgeRiseMax)
 walkSolid(from,0,120,true);assert.ok(Math.abs(from.y-y)<=bridgeLane+1e-6);assert.equal(deckOf(from),y)
 walkSolid(from,bridgeHalf+30,0,true);assert.equal(deckOf(from),0);assert.ok(from.x>x+bridgeHalf)
 const reverse={x:x+bridgeHalf+25,y,deck:0};walkSolid(reverse,-bridgeHalf-25,0,true);assert.equal(deckOf(reverse),y)
 const swimmer={x,y:y+112,deck:0};walkSolid(swimmer,0,-112,true);assert.equal(deckOf(swimmer),0);assert.equal(actorDepth(swimmer),2)
 assert.equal(bridgePlaneClear(swimmer,reverse),false)
 const loaded=JSON.parse(JSON.stringify(swimmer));assert.equal(deckOf(loaded),0)
 const old={x,y};assert.equal(deckOf(old),y);assert.equal(actorDepth(old),0);assert.equal(old.deck,undefined)
 walkSolid(old,0,-100,true);assert.equal(old.deck,y);assert.ok(old.y>=y-bridgeLane)
 walkSolid(swimmer,0,-112,true);assert.ok(swimmer.y<=y-111);assert.equal(deckOf(swimmer),0)
 r.x=x;r.y=y;r.deck=y;r.foes=[];r.shots=[];r.event=999
 let e={x:x+30,y,deck:0,k:0,face:1,hp:100,max:100,t:999,cd:999};r.foes.push(e)
 e.stun=999;const before=e.hp;shot(r,0,8,false,500);tick(.08);assert.equal(e.hp,before)
 r.shots=[];const hpBefore=health();shot(e,Math.PI,8,true,500);tick(.08);assert.equal(health(),hpBefore)
 assert.equal(footSurface(r,'walk'),'wood');assert.equal(footSurface(e,'swim'),'water')
 scene=oldScene;buildings=oldBuildings;r.boxes=oldBoxes;delete r.deck
}
// Crate footprint shrinks with its sprite while the original interaction radius and coordinates remain.
{
 p=fresh();p.zone=0;launch(1,3);const originalWorld=r.world,oldScene=scene,oldBuildings=buildings,oldBoxes=r.boxes
 scene=[];buildings=[];r.boxes=[{x:500,y:650,k:4,i:157,taken:true}];r.x=500;r.y=650
 for(const version of [undefined,3]){
  r.world=version;const width=ordinaryBoxWidth(r.boxes[0]);assert.ok(width>=20&&width<=30)
  assert.ok(worldPenetration(500+width*.28,650-width*4/54,0)>0)
  assert.equal(worldPenetration(500+width*.36,650-width*4/54,0),0)
  r.x=575;assert.equal(nearby(),r.boxes[0]);r.x=584;assert.equal(nearby(),undefined)
 }
 r.world=originalWorld;scene=oldScene;buildings=oldBuildings;r.boxes=oldBoxes
}
console.log('PASS raised bridge ramp and side rails, underwater transit, deck/under reload and cross-level combat')
// Production v4 launch + saved layout stability with several seeds in every district.
{
 const fingerprints=new Set(),styles=new Set()
 for(let z=0;z<10;z++){
  styles.add(sectorProfiles[z].style)
  for(const seed of [0,77,1234567,0xffffffff]){
   p=fresh();p.zone=z;launch(2,4,seed)
   assert.equal(r.mapSeed,seed);assert.equal(r.world,4);assert.deepEqual({x:r.x,y:r.y},landing)
   assert.equal(r.boxes.length,27);assert.ok(buildings.length>=3&&routes.length>=6)
   fingerprints.add(JSON.stringify([z,home,secret,signal,buildings]))
   const layout=()=>JSON.stringify([home,secret,signal,landing,buildings,relief,scene,routes,bridges,riverConfig])
   const before=layout(),saved=JSON.stringify(r),initialBoxes=JSON.stringify(r.boxes)
   r=JSON.parse(saved);terrain();assert.equal(layout(),before);assert.equal(JSON.stringify(r),saved)
   r.boxes[0].taken=true;r.boxes[0].items={};r.boxes[0].mapSeen=true
   r.boxes.push({x:1000,y:1000,k:5,i:246,drop:true})
   terrain();assert.equal(layout(),before)
   r.boxes.pop()
   const step=40,cols=Math.floor((W-80)/step)+1,rows=Math.floor((H-80)/step)+1,cells=new Uint8Array(cols*rows),queue=[]
   const idx=(x,y)=>Math.round((y-40)/step)*cols+Math.round((x-40)/step)
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++)if(worldPenetration(40+col*step,40+row*step)>0)cells[row*cols+col]=1
   const first=idx(r.x,r.y);assert.equal(cells[first],0);cells[first]=2;queue.push(first)
   for(let i=0;i<queue.length;i++){
    const n=queue[i],col=n%cols,row=Math.floor(n/cols)
    for(const [a,b] of [[col+1,row],[col-1,row],[col,row+1],[col,row-1]])if(a>=0&&a<cols&&b>=0&&b<rows&&cells[b*cols+a]===0){
     if(worldPenetration(40+(a+col)*step/2,40+(b+row)*step/2)>0)continue;cells[b*cols+a]=2;queue.push(b*cols+a)
    }
   }
   for(const a of [home,secret,signal,...r.boxes,...r.foes]){
    let reachable=false,rr=Math.round((a.y-40)/step),cc=Math.round((a.x-40)/step)
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
     const x=40+(cc+dx)*step,y=40+(rr+dy)*step
     if(cells[(rr+dy)*cols+cc+dx]===2&&Math.hypot(a.x-x,a.y-y)<83&&!wallBetween(x,y,a.x,a.y))reachable=true
    }
    assert.ok(reachable,'v4 unreachable goal '+z+' seed '+seed)
   }
   if(hasWater(z))for(const y of bridges)for(const side of [-1,1]){
    let x=riverX(y),q={x:x+side*(bridgeHalf+30),y,deck:0};walkSolid(q,-side*(bridgeHalf+30),0,true);assert.equal(deckOf(q),y)
   }
   else assert.equal(bridges.length,0)
   p=fresh();p.zone=z;launch(2,4,seed);assert.equal(layout(),before);assert.equal(JSON.stringify(r.boxes),initialBoxes)
  }
 }
 assert.equal(styles.size,10);assert.equal(fingerprints.size,40)
 p=fresh();launch(1);assert.equal(r.world,4);assert.ok(Number.isInteger(r.mapSeed))
}
console.log('PASS v4 procedural all ten districts, 40 seed combinations, same-seed launch/reload and emptied/drop crates, routes and bridge accessibility')
console.log('PASS stable player height, camera, cabin & world collision, four sides, roll tunnelling, slide and every sector objective/loot reachable');

// River visual depth, standing/rocking containers, crouched gait and swimming.
delete r.world;terrain();assert.equal(W,3050);assert.equal(H,2150);
const ry=1100,rx=1520+155*Math.sin(ry*.005);
assert.equal(riverDepth(rx,ry,0),2);assert.equal(riverDepth(rx+55,ry,0),1);
assert.equal(riverDepth(rx+84,ry,5),1);assert.equal(riverDepth(rx+86,ry,0),0);
assert.equal(riverDepth(rx,ry,6),0);assert.equal(boxEmergence(2),.15);assert.equal(boxEmergence(1),.25);
let draws=[],rots=[],trans=[];
c={save(){},restore(){},translate(...a){trans.push(a)},scale(){},rotate(a){rots.push(a)},fillRect(){},beginPath(){},ellipse(){},fill(){},drawImage(...a){draws.push(a)}};
const boxImg={width:100,height:100},pos={x:rx,y:ry};waterContainer(boxImg,pos.x,pos.y,45,0,1);
assert.equal(draws[0][4],25);assert.equal(rots[0],0);
draws=[];rots=[];trans=[];waterContainer(boxImg,pos.x,pos.y,45,0,2);waterContainer(boxImg,pos.x,pos.y,45,Math.PI/2.9,2);
assert.equal(draws[0][4],15);assert.ok(Math.abs(rots[0]+rots[1])<1e-8);assert.ok(Math.abs(rots[0]-rots[1])>1e-4);
assert.ok(Math.abs(trans[0][1]-trans[1][1])>1e-4);
view='raid';r.z=0;let swimmer={x:rx,y:ry,face:1,moving:true,g:{gun:2}};draws=[];player(swimmer,0);
assert.equal(draws.length,1);assert.equal(draws[0][4],Math.round(actor[0].height*.46));
swimmer.x=rx+70;draws=[];player(swimmer,.1);assert.equal(draws[0][4],Math.round(actor[0].height*.60));
swimmer.x=rx+400;swimmer.low=true;draws=[];player(swimmer,0);player(swimmer,.125);assert.equal(draws.length,4);assert.notEqual(draws[0][0],draws[2][0]);assert.equal(draws[1][0],actor[4]);assert.equal(draws[3][0],actor[4]);
r.x=rx;r.y=ry;r.boxes=[{...pos,k:4,i:157,taken:false}];assert.equal(nearby(),r.boxes[0]);assert.equal(r.boxes[0].x,rx);assert.equal(r.boxes[0].y,ry);
console.log('PASS animated crouch steps, clipped swimming silhouette, shallow 25% stationary / deep 15% rocking box and unchanged accessibility');
// Gun-free player composition and slot synchronization, including old raid saves.
swimmer.x=rx+400;swimmer.g={};swimmer.low=false;swimmer.moving=false;draws=[];player(swimmer,0);assert.equal(draws[0][0],actor[7])
bareFrames=actor.slice(1,7).map(a=>({width:a.width,height:a.height}))
for(const pose of [{moving:true},{low:true,moving:true},{low:true,moving:false},{roll:.15,moving:true},{jump:.3,moving:true}]){
 Object.assign(swimmer,{moving:false,low:false,roll:0,jump:0},pose);draws=[];player(swimmer,.1);assert.equal(draws.length,1);assert.ok(bareFrames.includes(draws[0][0]));assert.equal(draws[0].length,5)
}
Object.assign(swimmer,{moving:true,low:false,roll:0,jump:0});draws=[];player(swimmer,0);player(swimmer,.10);assert.notEqual(draws[0][0],draws[1][0])
swimmer.x=rx;Object.assign(swimmer,{moving:true,low:false,roll:0,jump:0,g:{gun:2},activeWeapon:'fists'});draws=[];player(swimmer,.1);assert.equal(draws[0][0],actor[7])
view='ship';draws=[];player({x:490,y:365,face:1,moving:false},0);assert.equal(draws[0][0],actor[7]);assert.equal(draws[0][4],64)
p=fresh();p.gear.gun=2;p.gear.alt=0;launch(2,3);r.foes=[];r.mag[2]=8;r.ammo[2]=22;r.mag[0]=4;r.ammo[0]=33
assert.equal(weaponId(),2);assert.ok(weaponButtons().includes(D[0].name))
act('KeyQ');assert.equal(weaponId(),0);assert.equal(r.g.gun,2);assert.equal(r.g.alt,0);assert.equal(r.mag[0],4)
r.cd=0;shoot();assert.equal(r.mag[0],3);assert.equal(r.mag[2],8)
act('KeyQ');assert.equal(weaponId(),null);assert.equal(weapon().name,'Кулаки')
r.cd=0;const shotsBefore=r.shots.length;shoot();assert.equal(r.shots.length,shotsBefore);assert.equal(r.flash,0)
click('KeyWeapon:gun');assert.equal(weaponId(),2);assert.equal(r.ammo[2],22)
act('Digit2');assert.equal(weaponId(),0);act('Digit3');assert.equal(weaponId(),null)
assert.equal(weaponId(JSON.parse(JSON.stringify(r))),null)
delete r.activeWeapon;delete r.g.gun;assert.equal(weaponId(),0);assert.equal(selectWeapon('gun'),false)
delete r.g.alt;assert.equal(weaponId(),null);assert.ok(weaponButtons().includes('Пусто'))
console.log('PASS enlarged HQ pilot, unarmed stand/move/crouch/roll/jump/swim, stable weapon slots, HUD and keyboard switching, independent ammo and legacy save')


audio=undefined;cv=mock;
// Exact screenshot case: 3/4 slots, 4/5 kg; 3 kg costume is refused for weight only.
p=fresh();r=null;menu='';launch(0,3);r.x=526;r.y=1100;
r.bag={0:1,142:2,157:1};r.boxes[0]={x:526,y:1100,k:4,i:97,items:{97:1},native:{97:1}};
interact();assert.equal(menu,'Контейнер');assert.equal(ids(r.bag).length,3);assert.equal(weight(),4)
click('inspect:box:97');assert.ok(containerPanel().includes(D[97].name));assert.ok(containerPanel().includes('3.0 кг'));assert.ok(containerPanel().includes('Разбор:'));
click('transfer:take:1');assert.ok(s.notice.includes('2 кг'));assert.ok(!s.notice.includes('слота'));assert.equal(r.bag[97],undefined);assert.equal(r.boxes[0].items[97],1)
click('inspect:bag:0');click('transfer:put:1');assert.ok(weight()<2);assert.equal(r.boxes[0].items[0],1)
click('inspect:box:97');click('transfer:take:1');assert.equal(r.bag[97],1);assert.equal(r.boxes[0].items[97],undefined)
const earned=r.loot;
click('inspect:bag:97');click('transfer:put:1');click('inspect:box:97');click('transfer:take:1');assert.equal(r.loot,earned)
assert.equal(JSON.parse(JSON.stringify(r)).boxes[0].items[0],1)
for(let k of [4,5,6])for(let n=0;n<100;n++){const items=containerLoot(k,null);assert.ok(amt(items)>=1&&amt(items)<=6);assert.ok(ids(items).every(i=>rank(i)<4))}
const old={i:157,k:4};assert.deepEqual(boxItems(old),{157:1});assert.deepEqual(boxItems({i:157,k:4,taken:true}),{})
assert.ok(item(97).includes('title='))
p=fresh();r=null;view='ship';menu='Склад';s={id:0};p.stock[0]=1;let metal=p.stock[157];click('salvage');assert.equal(p.stock[0],undefined);assert.equal(p.stock[157],metal+1)
console.log('PASS loot 1–6, rarity, exact capacity error, two-way transfers, persistent containers, no XP farming, real salvage and detail tooltip')

// Container controls use delegated click/double click and keep the raid alive.
p=fresh();r=null;menu='';launch(1,3);r.foes=[];r.med=2;r.revive=0;r.next=99;r.x=526;r.y=1100;
r.g.bag=activeItems.find(i=>i.k==='bag'&&i.slot==='bag'&&i.q===2).id
r.bag={1:1,142:1,143:1,157:1,172:1};
r.boxes=[{x:r.x,y:r.y,k:4,items:{121:3,123:2,140:1,141:1},native:{121:3,123:2,140:1,141:1}}]
interact();let lootHtml=containerPanel()
assert.ok(lootHtml.includes('Рюкзак <small>5/20 слотов'));
assert.equal((lootHtml.match(/loot-slot-empty/g)||[]).length,15);
assert.ok(lootHtml.indexOf('Взять всё')<lootHtml.indexOf('loot-bag-list'));
const lootEvent=command=>({target:{closest:()=>({dataset:{a:command}})}});
uiListeners.click(lootEvent('inspect:box:121'));uiListeners.click(lootEvent('inspect:box:123'));
assert.deepEqual(s.selected,[121,123]);
uiListeners.click(lootEvent('take-box:selected'));
assert.equal(r.med,3);assert.equal(r.revive,1);assert.deepEqual(r.healingItems,{121:1,123:1});
assert.equal(r.bag[121],2);assert.equal(r.bag[123],1);assert.equal(r.boxes[0].items[140],1);
uiListeners.dblclick(lootEvent('inspect:box:140'));assert.equal(r.bag[140],1);assert.equal(r.boxes[0].items[140],undefined);
uiListeners.click(lootEvent('take-box:all'));assert.equal(r.bag[141],1);assert.deepEqual(r.boxes[0].items,{});
const time=r.t,shots=r.num;fire=true;keys.KeyJ=true;
r.y+=45;spawn(r.x+110,r.y,1);r.foes.at(-1).cd=0;r.foes.at(-1).t=4;tick(1/60);
assert.ok(r.t>time);assert.ok(r.shots.some(s=>s.enemy));assert.equal(r.num,shots);assert.equal(menu,'Контейнер')
r.x+=90;tick(1/60);assert.equal(menu,'');
const oldMed=p.stock[121]||0,oldRevive=p.stock[123]||0;end(true,'test');assert.equal(p.stock[121],oldMed+3);assert.equal(p.stock[123],oldRevive+2);

// Full pack still accepts medicine to its separate reserve; blocked stacks stay in the box.
p=fresh();r=null;menu='';launch(0,3);r.foes=[];r.x=526;r.y=1100;
r.bag={142:1,143:1,157:1,172:1};r.boxes=[{x:r.x,y:r.y,k:4,items:{121:4,146:1},native:{121:4,146:1}}];
interact();click('take-box:all');assert.equal(r.med,3);assert.equal(r.bag[121],undefined);
assert.deepEqual(r.boxes[0].items,{121:1,146:1});assert.equal(r.loot,3);
assert.equal(menu,'Контейнер');assert.match(s.notice,/Осталось: 2/)
click('close');assert.equal(menu,'Резонанс');click('mod:'+r.options[0]);
console.log('PASS visible empty slots and quick controls, selection/double-click/take all, medicine overflow, live enemies and deferred resonance')

// Symmetric multi-select and actual doubled delegated clicks on the backpack.
p=fresh();r=null;menu='';launch(2,3);r.foes=[];r.x=526;r.y=1100;r.next=99;r.med=1;r.revive=0;
r.bag={1:1,121:3,142:2,157:1};r.secure=[1,121];r.secureLimit={1:1,121:2};r.weaponRecords={1:[{mag:3,ammo:17,loan:false}]}
r.boxes=[{x:r.x,y:r.y,k:4,items:{146:1},native:{146:1}}];interact();
const chosenDOM={}
document.querySelectorAll=()=>[121,142,1,157].map(i=>({dataset:{a:'inspect:bag:'+i},classList:{toggle:(k,v)=>chosenDOM[i]=v},setAttribute(){}}))
uiListeners.click(lootEvent('inspect:bag:121'));uiListeners.click(lootEvent('inspect:bag:142'));assert.deepEqual(s.selectedBag,[121,142]);assert.equal(chosenDOM[121],true);assert.equal(chosenDOM[142],true)
assert.ok(containerPanel().includes('Оставить выбранное · 2'))
uiListeners.click(lootEvent('leave-box:selected'));assert.equal(r.bag[121],undefined);assert.equal(r.bag[142],undefined);assert.equal(r.boxes[0].items[121],3);assert.equal(r.boxes[0].items[142],2);assert.equal(r.med,1);assert.equal(r.secureLimit[121],undefined)
uiListeners.click(lootEvent('inspect:bag:1'));uiListeners.click(lootEvent('inspect:bag:1'));uiListeners.dblclick(lootEvent('inspect:bag:1'));assert.equal(r.bag[1],undefined);assert.equal(r.boxes[0].items[1],1);assert.deepEqual(r.boxes[0].weaponRecords[1],[{mag:3,ammo:17,loan:false}]);assert.equal(r.secureLimit[1],undefined);
// Fresh nodes after rerender: double-click opposite direction, preserving ammunition, no native XP.
const xp0=r.loot
uiListeners.click(lootEvent('inspect:box:1'));uiListeners.click(lootEvent('inspect:box:1'));uiListeners.dblclick(lootEvent('inspect:box:1'));assert.equal(r.bag[1],1);assert.deepEqual(r.weaponRecords[1],[{mag:3,ammo:17,loan:false}]);assert.equal(r.loot,xp0);
r.bag={121:3,142:2,157:2};r.secure=[121];r.secureLimit={121:2};r.boxes[0].items=Object.fromEntries([121,140,141,143,144,145,146,147,148,149,150,151].map(i=>[i,i===121?249:1]))
s.selectedBag=[];uiListeners.click(lootEvent('inspect:bag:121'));uiListeners.click(lootEvent('inspect:bag:142'));uiListeners.click(lootEvent('leave-box:selected'));
assert.equal(r.boxes[0].items[121],250);assert.equal(r.bag[121],2);assert.equal(r.bag[142],2);assert.equal(r.secureLimit[121],2);assert.equal(ids(r.boxes[0].items).length,12);assert.match(s.notice,/Осталось: 4/);
assert.equal(r.med,1);assert.equal(r.loot,xp0);assert.deepEqual(s.selectedBag,[121,142])
delete document.querySelectorAll
console.log('PASS symmetric backpack selection, two clicks + double click after redraw, cap/secure/ammo/medicine and no native XP')


// Medical pockets are visible separately, old saves still show generic charges.
p=fresh();r=null;menu='';launch(1,3);r.foes=[];r.med=1;r.revive=0;r.bag={121:3,123:2};r.secure=[121];r.secureLimit={121:2}
assert.ok(healingLabel().includes('Лечение 1/3'))
click('open:Груз');assert.ok(panel().includes('Стартовый / прежний запас лечения'))
click('loot:121');assert.ok(panel().includes('data-a="refill-med:121"'))
click('refill-med:121');assert.equal(r.med,3);assert.equal(r.bag[121],1);assert.equal(r.secureLimit[121],1)
assert.ok(panel().includes(D[121].name));assert.ok(panel().includes('Аптечки 3/3'));
click('loot:123');click('refill-med:123');assert.equal(r.revive,1);assert.equal(r.bag[123],1)
const persistedHealing=JSON.parse(JSON.stringify(r.healingItems));assert.deepEqual(persistedHealing,{121:2,123:1})
click('heal-now');assert.equal(r.med,3);assert.equal(menu,'Груз')
r.hp[1]-=25;click('heal-now');assert.equal(menu,'');assert.equal(r.med,2);assert.equal(r.heal,1.6)
click('heal-now');act('KeyH');assert.equal(r.med,2);assert.deepEqual(r.healingItems,persistedHealing)
r.heal=0;r.hp[1]-=10;act('KeyH');assert.equal(r.med,1);assert.equal(r.healingItems[121],1)
r.hp[0]=0;r.hit=0;r.roll=0;r.jump=0;r.armor=0;damage(10);assert.equal(r.revive,0);assert.equal(r.healingItems[123],undefined)
const stock121=p.stock[121]||0,stock123=p.stock[123]||0;end(true,'test');assert.equal(p.stock[121],stock121+2);assert.equal(p.stock[123],stock123+1)
console.log('PASS visible separate healing pockets, HUD action, legacy charges, safe refill, exact item persistence and auto revive')

// Q/H taps versus hold menu; chosen medicine is never consumed on pristine health.
p=fresh();p.gear.gun=2;p.gear.alt=0;launch(2,3);r.foes=[];r.med=2;r.healingItems={121:1,122:1};r.hp=[...maxhp];
const realTimeout=global.setTimeout,realClearTimeout=global.clearTimeout,heldTimer=[]
global.setTimeout=(fn,ms,...args)=>ms===260?(heldTimer.push(fn),-heldTimer.length):realTimeout(fn,ms,...args)
global.clearTimeout=id=>{if(typeof id!=='number'||id>=0)realClearTimeout(id)}
const keyEvt=k=>({code:k,repeat:false,preventDefault(){}})
listeners.keydown(keyEvt('KeyQ'));assert.equal(weaponId(),2);listeners.keyup(keyEvt('KeyQ'));assert.equal(weaponId(),0)
listeners.keydown(keyEvt('KeyQ'));heldTimer.at(-1)();assert.equal(quickMenu,'weapon');const qt=r.t;tick(.016);assert.ok(r.t>qt);listeners.keyup(keyEvt('KeyQ'));assert.equal(quickMenu,'weapon');click('KeyWeapon:gun');assert.equal(quickMenu,'');assert.equal(weaponId(),2)
listeners.keydown(keyEvt('KeyH'));heldTimer.at(-1)();listeners.keyup(keyEvt('KeyH'));assert.equal(quickMenu,'medical');click('med-choice:122');assert.equal(r.medChoice,122);assert.equal(r.med,2)
r.hp[1]-=10;listeners.keydown(keyEvt('KeyH'));listeners.keyup(keyEvt('KeyH'));assert.equal(r.med,1);assert.equal(r.healingItems[122],undefined)
r.heal=0;r.hp[1]-=4;act('KeyH');assert.equal(r.med,1);assert.equal(r.healingItems[121],1);assert.ok(medicineLabel().includes('закончилась'))
click('quick:medical');click('med-choice:121');assert.equal(r.med,0);assert.equal(quickMenu,'')
global.setTimeout=realTimeout;global.clearTimeout=realClearTimeout;

// Quick wheel uses the actual canvas CSS rect, not window pixels or map coordinates.
{
 const oldCV=cv,oldWorld=r.world
 r.world=2;
 cv={width:820,height:410,style:{},getBoundingClientRect:()=>({left:20,top:40,width:1640,height:820})}
 assert.equal(quickOrigin().x,840);assert.ok(Math.abs(quickOrigin().y-(450-2*aimHeight()*WORLD_ZOOM))<1e-8)
 setQuickMenu('weapon');let html=quickPanel();assert.ok(html.includes('radial-menu')&&html.includes('left:840px')&&html.includes('radial-ring')&&html.includes('KeyWeapon:gun')&&html.includes('KeyWeapon:fists'))
 assert.equal((html.match(/radial-slot/g)||[]).length,3);assert.ok(html.includes('weapon-slot sel'))
 cv={width:820,height:360,style:{},getBoundingClientRect:()=>({left:11,top:7,width:615,height:270})}
 const origin=quickOrigin();assert.equal(origin.x,318.5);assert.ok(Math.abs(origin.y-(142-.75*aimHeight()*WORLD_ZOOM))<1e-8)
 refreshQuickPosition();assert.equal(mock.style.left,origin.x+'px');assert.equal(mock.style.top,origin.y+'px')
 listeners.keydown(keyEvt('Digit3'));assert.equal(quickMenu,'');assert.equal(activeWeaponSlot(),'fists')
 r.med=3;r.healingItems={120:1,121:1,122:1};r.hp=[...maxhp];r.heal=0;setQuickMenu('medical')
 assert.ok(quickPanel().includes('med-choice:121'));assert.equal((quickPanel().match(/radial-slot/g)||[]).length,3)
 listeners.keydown(keyEvt('Digit2'));assert.equal(r.medChoice,121);assert.equal(r.med,3);assert.equal(quickMenu,'')
 r.world=oldWorld;cv=oldCV;
 console.log('PASS projected radial weapon/medicine selection, scaled DOMRect/tilt, resize and keyboard choice')
}

// Real slot swaps preserve ammo and physical ownership; same-ID rejects; full pack exchange atomic.
p=fresh();p.gear.gun=2;delete p.gear.alt;launch(2,3);r.foes=[];r.next=99;r.mag[2]=3;r.ammo[2]=7;r.bag={5:1};r.secure=[5];r.secureLimit={5:1}
click('open:Груз');click('loot:5');click('raid-equip:gun');assert.equal(r.g.gun,5);assert.equal(r.bag[2],1);assert.equal(r.bag[5],undefined);assert.deepEqual(r.weaponRecords[2],[{mag:3,ammo:7,loan:false}]);assert.equal(r.secureLimit[5],undefined)
click('loot:2');click('raid-equip:gun');assert.equal(r.g.gun,2);assert.equal(r.mag[2],3);assert.equal(r.ammo[2],7);assert.equal(r.bag[5],1)
r.bag[2]=1;assert.notEqual(equipRaidWeapon(2,'alt'), '');delete r.bag[2];
r.g.bag=undefined;r.bag={5:1,142:1,157:1,172:1};r.x=526;r.y=1100;scene=[];r.boxes=[{x:r.x,y:r.y,k:4,items:{6:1},native:{6:1}}];click('close');interact();click('inspect:box:6');
const beforeGear=JSON.stringify({g:r.g,bag:r.bag,mag:r.mag,ammo:r.ammo,box:r.boxes[0].items});click('raid-equip:gun');assert.equal(JSON.stringify({g:r.g,bag:r.bag,mag:r.mag,ammo:r.ammo,box:r.boxes[0].items}),beforeGear)
click('inspect:bag:142');click('transfer:put:1');click('inspect:bag:5');click('transfer:put:1');click('inspect:box:6');click('raid-equip:gun');assert.equal(r.g.gun,6);assert.equal(r.bag[2],1);const ammo6=r.ammo[6];assert.ok(ammo6>0)
click('inspect:bag:2');click('transfer:put:1');click('inspect:box:2');click('raid-equip:gun');assert.equal(r.g.gun,2);assert.equal(r.mag[2],3);assert.equal(r.ammo[2],7)
click('inspect:bag:6');click('raid-equip:alt');assert.equal(r.g.alt,6);assert.equal(r.ammo[6],ammo6)

// Starter pistol loan cannot turn into a warehouse item on successful extraction.
p=fresh();const origStock0=p.stock[0]||0,origStock7=p.stock[7]||0,origGear=JSON.stringify(p.gear);launch(1,3);r.foes=[];r.bag={7:1};click('open:Груз');click('loot:7');click('raid-equip:gun');
assert.equal(r.g.gun,7);assert.equal(r.weaponRecords[0][0].loan,true);assert.equal(r.loanSlot,false)
end(true,'test');assert.equal(p.stock[0]||0,origStock0);assert.equal(p.stock[7],origStock7+1);assert.equal(JSON.stringify(p.gear),origGear)
console.log('PASS tap/hold chooser, explicit healing selection, atomic raid weapon exchange, reversible ammo and starter loan protection')

// All raid panels stay live; only explicit Pause freezes time/combat and remembers what was open.
p=fresh();r=null;launch(1,3);r.foes=[];r.x=526;r.y=1100;scene=[];r.next=2;const raidEsc={code:'Escape',repeat:false,preventDefault(){}};
for(const panelName of ['Груз','Настройки','Справка','Профиль']){
 click('open:'+panelName);const time=r.t,x=r.x,y=r.y,shots=r.num;keys.KeyD=true;keys.KeyJ=true;fire=true;tick(.10)
 assert.equal(menu,panelName);assert.ok(r.t>time);assert.equal(r.x,x);assert.equal(r.y,y);assert.equal(r.num,shots)
 assert.ok(mock.innerHTML.includes('raid-pause-button'))
 listeners.keydown(raidEsc);assert.equal(menu,'');tick(.1);assert.ok(r.t>time)
 listeners.keydown(raidEsc);assert.equal(menu,'Пауза');const pauseTime=r.t;tick(.5);assert.equal(r.t,pauseTime)
 listeners.keydown(raidEsc);assert.equal(menu,'');tick(.1);assert.ok(r.t>pauseTime)
 click('open:'+panelName);click('pause');tick(.1);click('close');assert.equal(menu,panelName);click('close')
}
click('open:Груз');r.xp=0;gain(2);assert.equal(menu,'Груз');assert.ok(r.options.length);const choices=[...r.options]
click('pause');assert.equal(menu,'Пауза');click('close');assert.equal(menu,'Груз');assert.deepEqual(r.options,choices)
click('close');assert.equal(menu,'Резонанс');assert.ok(mock.innerHTML.includes('resonance-window'));assert.ok(mock.innerHTML.includes('compact-shade'));assert.deepEqual(r.options,choices);const rt=r.t;tick(.1);assert.ok(r.t>rt)
click('pause');tick(.5);assert.equal(r.t,rt+.1);click('close');assert.equal(menu,'Резонанс');assert.deepEqual(r.options,choices);listeners.keydown(raidEsc);assert.equal(menu,'');assert.equal(r.optionsHidden,true);assert.ok(mock.innerHTML.includes('resume-resonance'));assert.deepEqual(r.options,choices);click('resume-resonance');assert.equal(menu,'Резонанс');click('mod:'+choices[0]);assert.equal(menu,'');assert.equal(r.optionsHidden,undefined)
click('quick:weapon');assert.equal(quickMenu,'weapon');listeners.keydown(raidEsc);assert.equal(menu,'');assert.equal(quickMenu,'');listeners.keydown(raidEsc);assert.equal(menu,'Пауза');click('close');assert.equal(menu,'');click('quick:weapon');click('pause');click('close');assert.equal(quickMenu,'weapon');click('quick-close')
r.boxes=[{x:r.x,y:r.y,k:4,items:{157:1},native:{157:1}}];interact();assert.equal(menu,'Контейнер');listeners.keydown(raidEsc);assert.equal(menu,'');big=true;listeners.keydown(raidEsc);assert.equal(menu,'');assert.equal(big,false);listeners.keydown(raidEsc);assert.equal(menu,'Пауза');click('close');
listeners.blur();assert.equal(menu,'');const blurT=r.t;tick(.1);assert.ok(r.t>blurT)
// Enemy attacks remain active behind a settings panel; timeout settles the raid from that panel.
click('open:Настройки');r.x=526;r.y=1145;r.foes=[];spawn(r.x+110,r.y,1);r.foes.at(-1).cd=0;r.foes.at(-1).t=4;tick(.1);assert.ok(r.shots.some(s=>s.enemy))
r.t=959.99;tick(.02);assert.equal(r,null);assert.equal(menu,'Итоги');assert.ok(result.includes('Буря'))
assert.ok(build.includes("if(r&&view==='raid'&&menu!=='Пауза'&&t-ts>10000)"))
console.log('PASS live raid all panels, pending resonance, explicit ESC pause/resume, no implicit blur pause, enemy attack and storm settlement')




// Repeatable contracts: real cooldowns, no double claim, no calendar reset or banking.
let ct=Date.UTC(2026,11,29,23,59,50),realNow=Date.now;Date.now=()=>ct;
p=fresh();r=null;view='ship';click('open:Контракты');assert.ok(panel().includes('В процессе'));
let bank=p.cash,tokens=p.tokens;
click('claim:0:0');assert.equal(p.cash,bank);assert.equal(p.tokens,tokens);
recordContractProgress([4,1,7]);assert.equal(p.contracts[0][0].progress,4);
recordContractProgress([1,1,1]);assert.ok(panel().includes('Цель выполнена · награда доступна'));
click('claim:0:0');assert.equal(p.cash,bank+1500);assert.equal(p.tokens,tokens+1);let expiry=p.contracts[0][0].readyAt;
assert.equal(expiry,ct+20*60000);assert.ok(panel().includes('Контракт выполнен'));assert.ok(panel().includes('00:20:00'));assert.ok(!panel().includes('-1000000'));
click('claim:0:0');assert.equal(p.cash,bank+1500);assert.equal(p.tokens,tokens+1);
ct+=15*1000;recordContractProgress([100,100,100]);assert.equal(p.contracts[0][0].progress,5);assert.equal(p.contracts[0][0].readyAt,expiry);
assert.ok(panel().includes('00:19:45'));p=JSON.parse(JSON.stringify(p));ensureContracts();assert.equal(p.contracts[0][0].readyAt,expiry);
click('claim:1:0');assert.equal(p.contracts[1][0].readyAt,ct+240*60000);assert.equal(p.cash,bank+9500);
ct=expiry;ensureContracts();assert.deepEqual(p.contracts[0][0],{progress:0,readyAt:0});assert.equal(p.contracts[1][0].progress,25);
assert.ok(panel().includes('0/5'));click('claim:0:0');assert.equal(p.cash,bank+9500);recordContractProgress([1,0,0]);assert.equal(p.contracts[0][0].progress,1);
// Legacy in-progress, reward already queued, and paid sentinel from earlier client.
p=fresh();const dd=Math.floor(ct/86400000),ww=-Math.floor((dd+3)/7);p.daily[dd]=[-999998,2,7];p.daily[ww]=[24,-1000000,40];bank=p.cash;tokens=p.tokens;
ensureContracts();assert.equal(p.contracts[0][0].readyAt,ct+20*60000);assert.equal(p.contracts[0][1].progress,2);assert.equal(p.contracts[0][2].progress,7);assert.equal(p.contracts[1][0].progress,24);assert.equal(p.contracts[1][1].readyAt,ct+360*60000);assert.equal(p.contracts[1][2].progress,40);
assert.equal(claimContract(0,0),false);assert.equal(claimContract(1,1),false);assert.equal(p.cash,bank);assert.equal(p.tokens,tokens);assert.ok(!panel().includes('-999998'));
expiry=p.contracts[0][0].readyAt;p=JSON.parse(JSON.stringify(p));ct+=1000;ensureContracts();assert.equal(p.contracts[0][0].readyAt,expiry);
for(let k=0;k<2;k++)for(let j=0;j<3;j++)assert.ok(contractDef(1,j).minutes>contractDef(0,j).minutes);
assert.equal(claimContract(2,0),false);assert.equal(claimContract(0,-1),false);
// Actual raid completion settles contract progress only once, per the original gameplay.
p=fresh();launch(0,3);r.kills=3;r.loot=2;end(false,'test');assert.equal(p.contracts[0][0].progress,3);assert.equal(p.contracts[0][1].progress,0);assert.equal(p.contracts[0][2].progress,0);
launch(0,3);r.kills=2;r.loot=8;end(true,'test');assert.equal(p.contracts[0][0].progress,5);assert.equal(p.contracts[0][1].progress,1);assert.equal(p.contracts[0][2].progress,8);
Date.now=realNow;console.log('PASS recurring contract UI, actual raid settlement, legacy payment, persisted countdown, midnight, expiry and double claim prevention');
// Unified suit IDs preserve all other identities, rarity and equivalent protection.
assert.equal(D.length,250);assert.equal(activeItems.length,240);
assert.deepEqual(activeItems.filter(d=>d.k==='armor').map(d=>d.id),[97,100,103,106,109]);
for(let i=95;i<=109;i++){
 const j=canonicalItem(i);assert.equal(rank(i),rank(j));assert.equal(D[i].name,D[j].name);assert.equal(D[i].art,D[j].art);assert.equal(shield({armor:i}),shield({armor:j}));assert.equal(price(i,0),price(j,0));
 assert.ok(!lootPools.flat().includes(i)||i===j);
}
assert.deepEqual(containerLoot(4,95,()=>0,false),{97:1});
p=fresh();assert.equal(p.stock[97],1);assert.equal(p.gear.armor,97);p.stock={95:2,96:3,97:4,98:1,109:1,157:9};p.gear.armor=96;p.wear={95:7,96:2,97:5,2:14};p.fav=[95,96,157];p.lock=[98,99];p.jobs=[{i:99,at:1},{i:104,at:2},{i:2,at:3}];p.level=5;p.xp=52;p.zone=3;
const cashBefore=p.cash;const pointsBefore=p.points;
launch(2,3);r.bag={95:2,96:3,97:1,157:4};r.secure=[95,157];r.boxes=[{x:500,y:500,k:4,i:98,items:{98:2,99:3,100:1},native:{98:1,99:2},taken:false},{x:600,y:600,k:4,i:101,taken:false},{x:700,y:700,k:15,i:239}];r.armor=17;
migrateSuitState(p);assert.deepEqual(p.stock,{97:9,100:1,109:1,157:9});assert.equal(r.g.armor,97);assert.equal(r.armor,17);assert.deepEqual(r.bag,{97:6,157:4});assert.deepEqual(r.secure,[97,157]);assert.equal(r.secureLimit[97],2);
assert.deepEqual(r.boxes[0].items,{100:6});assert.deepEqual(r.boxes[0].native,{100:3});assert.equal(r.boxes[0].i,100);assert.equal(r.boxes[1].i,103);assert.equal(r.boxes[2].i,239);assert.deepEqual(p.wear,{97:7,2:14});assert.deepEqual(p.fav,[97,157]);assert.deepEqual(p.lock,[100]);assert.deepEqual(p.jobs.map(j=>j.i),[100,106,2]);assert.equal(p.cash,cashBefore);assert.equal(p.points,pointsBefore);assert.equal(p.level,5);assert.equal(p.xp,52);assert.equal(p.zone,3);
const snapshot=JSON.stringify(p);migrateSuitState(p);assert.equal(JSON.stringify(p),snapshot);
end(false,'test');assert.equal(p.stock[97],11);assert.equal(p.stock[157],13);
receive(95,2);assert.equal(p.stock[97],13);assert.equal(p.stock[95],undefined);
console.log('PASS unified suits: stable IDs, 5 active armor tiers, lossless old stock/gear/boxes/jobs/favorites/wear, active raid armor unchanged, safe only previously-protected quantities, idempotent save and no new legacy drops');
// Storage/workbench inspector uses a separate pane and preserves the list scroll on selection.
p=fresh();r=null;view='ship';menu='';const originalSelector=document.querySelector,contentMock={scrollTop:0},inspectorMock={scrollTop:0};
const uiMock={set innerHTML(html){this.html=html;contentMock.scrollTop=0;inspectorMock.scrollTop=0}};
document.querySelector=q=>q==='#ui'?uiMock:q==='.content'?contentMock:q==='.inspector'?inspectorMock:mock;
click('open:Склад');assert.ok(uiMock.html.includes('with-inspector'));assert.ok(uiMock.html.includes('Сведения о предмете'));assert.ok(inventory().includes(storageUsed()+'/'+storageCap()));
contentMock.scrollTop=376;const beforeGun=p.gear.gun;click('item:0');assert.equal(contentMock.scrollTop,376);assert.equal(p.gear.gun,beforeGun);assert.ok(inspector().includes('Сравнение · Основное'));assert.ok(inspector().includes(gun(beforeGun,p.gear).dmg+' → '+gun(0,p.gear).dmg));assert.ok(inspector().includes('Интервал атаки'));assert.ok(!inventory().includes('Сравнение · Основное'));
click('dismiss-inspector');assert.equal(contentMock.scrollTop,376);assert.equal(s.id,undefined);
click('open:Верстак');contentMock.scrollTop=213;click('recipe:3');assert.equal(contentMock.scrollTop,213);assert.equal(s.id,2);assert.equal(p.jobs.length,0);assert.ok(inspector().includes('Сравнение'));assert.ok(inspector().includes('Создать'));assert.equal(p.gear.gun,beforeGun);
assert.ok(comparison(110).includes('Грузоподъёмность'));assert.ok(comparison(65).includes('Радиус захвата'));assert.equal(comparison(157),'');
// Full storage blocks voluntary new types but keeps extraction/delivery and does not lose old items.
p=fresh();p.stock=Object.fromEntries(range(40).map(i=>[i,1]));p.cash=1e6;p.tokens=2;click('open:Биржа');click('item:142');const initialCash=p.cash;click('buy');assert.equal(p.cash,initialCash);assert.equal(p.stock[142],undefined);
receive(142,1);assert.equal(storageUsed(),41);assert.equal(p.stock[142],1);assert.ok(!storageAllows([[157,1]]));assert.ok(storageAllows([[0,1]]));assert.ok(storageAllows([[0,-1],[157,1]]));click('open:Склад');assert.ok(inventory().includes('41/40'));assert.ok(inventory().includes('переполнен'));click('storage-up');assert.equal(storageCap(),60);assert.equal(storageUsed(),41);
click('open:Биржа');click('item:157');click('buy');assert.equal(p.stock[157],1);assert.ok(p.cash<initialCash);
document.querySelector=originalSelector;// Equip by explicit selected slot, never remove on opening or candidate choice.
p=fresh();r=null;view='ship';click('open:Склад');p.gear.gun=2;p.gear.alt=3;p.stock[5]=2;p.stock[6]=1
const oldOutfit=JSON.stringify(p.gear),oldWarehouse=JSON.stringify(p.stock)
click('gear-slot:alt');assert.equal(JSON.stringify(p.gear),oldOutfit);assert.equal(JSON.stringify(p.stock),oldWarehouse)
assert.ok(gearGrid().includes('gear-candidate:alt:5'));assert.ok(!gearGrid().includes('gear-candidate:alt:157'))
click('gear-candidate:alt:5');assert.equal(JSON.stringify(p.gear),oldOutfit);assert.ok(inspector().includes('Сравнение · Запасное'))
click('dismiss-inspector');assert.equal(s.id,5);assert.ok(gearGrid().includes('Заменить'));click('equip:alt');assert.equal(p.gear.gun,2);assert.equal(p.gear.alt,5);assert.equal(p.stock[5],1);assert.equal(p.stock[3],1)
click('gear-slot:alt');click('gear-candidate:alt:5');const sameGearStock=JSON.stringify(p.stock);click('equip:alt');assert.equal(JSON.stringify(p.stock),sameGearStock);assert.equal(p.gear.alt,5);
delete p.gear.m0;click('gear-slot:m0');assert.ok(gearGrid().includes('aria-expanded="true"'))
click('gear-candidate:m0:5');assert.equal(s.id,undefined)
for(const slot of Object.keys(slots)){click('gear-slot:'+slot);assert.ok(Object.hasOwn(slots,slot));if(s.gearSlot===slot)assert.equal(gearGrid().split('gear-candidate:'+slot+':').slice(1).every(v=>validGear(slot,parseInt(v,10))),true)}
p.stock=Object.fromEntries(activeItems.map(d=>d.id).filter(i=>i!==2&&i!==5).slice(0,39).map(i=>[i,1]));p.stock[5]=2;p.gear.gun=2;p.storage=1
click('open:Склад');click('gear-slot:gun');click('gear-candidate:gun:5');assert.equal(fitsGear('gun',5),false);click('equip:gun');assert.equal(p.gear.gun,2);assert.equal(p.stock[5],2)
p.stock[5]=1;assert.equal(fitsGear('gun',5),true);click('equip:gun');assert.equal(p.gear.gun,5);assert.equal(p.stock[2],1);assert.equal(p.stock[5],undefined);assert.equal(storageUsed(),40)
click('gear-slot:gun');assert.equal(p.gear.gun,5);click('off:gun');assert.equal(p.gear.gun,5)
console.log('PASS inline equipment picker, compatible candidates, secondary comparison, explicit atomic swap and full storage')
console.log('PASS stable list scroll, selected inspector, actual equipment comparison, recipe preview, and safe storage overflow');
p=fresh();menu='Настройки';s={};online=true;failed=false;r=null;
assert.ok(panel().includes('Получить код для телефона'));
const fakeCode='d-'+'a'.repeat(32);
s.device={code:fakeCode,expires:Math.floor(Date.now()/1000)+600};
assert.ok(panel().includes(fakeCode));assert.ok(!JSON.stringify(p).includes(fakeCode));
s.device.expires=0;assert.ok(!panel().includes(fakeCode));
s.device={code:'<img onerror=alert(1)>',expires:Math.floor(Date.now()/1000)+600};assert.ok(!panel().includes('onerror'));
failed=true;assert.match(panel(),/data-a="device-code"[^>]*disabled/);
online=false;assert.ok(!panel().includes('Вход на другом устройстве'));
console.log('PASS device settings: secure code display, expiry, no saved secret, failed-save gate, offline hiding');
assert.deepEqual(viewportMetrics({width:852.8,height:313.9,offsetTop:2.6,offsetLeft:0,scale:1},999,999),{width:852,height:313,left:0,top:3})
assert.equal(viewportMetrics({width:500,height:300,scale:1.6},999,999),null)
assert.deepEqual(viewportMetrics(null,820,360),{width:820,height:360,left:0,top:0})
assert.equal(viewportMetrics(null,0,0),null)
assert.deepEqual(viewportMetrics({width:852,height:337,offsetTop:0,scale:1},852,393,true),{width:852,height:337,left:0,top:0})
assert.deepEqual(viewportMetrics({width:852,height:393,scale:1},852,337,true),{width:852,height:393,left:0,top:0})
// Ordinary Safari must not draw beyond the visible toolbar.
assert.deepEqual(viewportMetrics({width:852,height:337,offsetTop:10,scale:1},852,393,false),{width:852,height:337,left:0,top:10})
const oldFullDoc=document.documentElement,navDesc=Object.getOwnPropertyDescriptor(globalThis,'navigator'),oldFullscreenMatch=global.matchMedia;
(async()=>{
 try{
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{userAgent:'Mozilla/5.0 (iPhone)',standalone:false}})
  global.matchMedia=()=>({matches:false})
  document.documentElement={};menu='Настройки';view='main';r=null;busy=false;
  await click('full');assert.equal(menu,'Полный экран');assert.match(panel(),/На экран Домой/);assert.match(panel(),/Вход на другом устройстве/)
  click('full-back');assert.equal(menu,'Настройки')
  let requested=0;document.documentElement={requestFullscreen(){requested++;return Promise.resolve()}}
  await click('full');assert.equal(requested,1);assert.equal(menu,'Настройки')
  document.documentElement={requestFullscreen(){return Promise.reject(Error('denied'))}}
  await click('full');assert.equal(menu,'Полный экран');click('close');assert.equal(menu,'Настройки')
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{userAgent:'iPhone',standalone:true}})
  document.documentElement={requestFullscreen(){throw Error('must not call')}}
  await click('full');assert.equal(menu,'Настройки')
  console.log('PASS viewport follows visible dimensions, accessible pinch not overridden; iPhone fallback, same-profile help, native fullscreen and rejection, standalone no-op prevention')
 }finally{
  document.documentElement=oldFullDoc;global.matchMedia=oldFullscreenMatch
  if(navDesc)Object.defineProperty(globalThis,'navigator',navDesc);else delete globalThis.navigator
  clearTimeout(timer)
 }
})().catch(err=>{console.error(err);process.exitCode=1})
})();`)
