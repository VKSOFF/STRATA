
let audio,music,timer,busy=false,failed=false,queue=Promise.resolve(),localOK=true
const local=!!window.STRATA_MEDIA,url=n=>window.STRATA_MEDIA?.[n]||'/'+n
function tell(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2400)}
const audioDefaults={music:24,fx:100}
const rawVolume=kind=>Number.isFinite(p[kind+'Volume'])?clamp(Math.round(p[kind+'Volume']),0,100):audioDefaults[kind]
const volumePercent=kind=>p[kind]===false?0:rawVolume(kind)
let fxBus,fxContext,mediaSource,musicGain
function fxOutput(){
 if(fxContext!==audio||!fxBus){
  fxContext=audio
  fxBus=audio.createGain()
  fxBus.connect(audio.destination)
 }
 fxBus.gain.value=volumePercent('fx')/100
 return fxBus
}
function applyAudio(allowPlay=false){
 const v=volumePercent('music')/100
 if(fxBus&&fxContext===audio)fxBus.gain.value=volumePercent('fx')/100
 if(!music)return
 if(musicGain){music.volume=1;musicGain.gain.value=v}else music.volume=v
 if(!v){if(!music.paused)music.pause()}
 else if(allowPlay&&music.paused)music.play().catch(()=>{})
}
function setVolume(kind,value){
 if(!Object.hasOwn(audioDefaults,kind)||!Number.isFinite(value))return false
 p[kind+'Volume']=clamp(Math.round(value),0,100);p[kind]=p[kind+'Volume']>0
 applyAudio(true)
 return true
}
function toggleVolume(kind){
 p[kind]=volumePercent(kind)===0
 if(p[kind]&&rawVolume(kind)===0)p[kind+'Volume']=audioDefaults[kind]
 applyAudio(true)
}
function unlockAudio(){
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!audio&&Context)audio=new Context();
  if(audio?.state==='suspended'||audio?.state==='interrupted')audio.resume().catch(()=>{});
  if(audio&&music&&audio.createMediaElementSource&&!mediaSource){
   const gain=audio.createGain(),source=audio.createMediaElementSource(music);
   source.connect(gain);gain.connect(audio.destination);mediaSource=source;musicGain=gain;applyAudio();
  }
 }catch{}
}
let shotNoise,shotVoices=0,lastHostileShot=-Infinity;
function shotFX(enemy=false,distance=0,kind=1,suppressed=false){
 if(!volumePercent('fx')||!audio||audio.state!=='running'||shotVoices>=8)return false;
 const now=audio.currentTime;
 if(enemy&&(distance>600||now-lastHostileShot<.045))return false;
 try{
  if(!shotNoise){
   const length=Math.ceil(audio.sampleRate*.2);
   shotNoise=audio.createBuffer(1,length,audio.sampleRate);
   const data=shotNoise.getChannelData(0);
   let smooth=0;
   for(let i=0;i<length;i++){
    const noise=Math.random()*2-1;
    smooth=.7*smooth+.3*noise;
    const t=i/audio.sampleRate;
    data[i]=(noise*.7+smooth*.3)*Math.min(1,t/.001)*Math.exp(-t*24);
   }
  }
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  const level=enemy?.19*Math.max(.06,1-distance/600):suppressed?.11:.32;
  src.buffer=shotNoise;
  src.playbackRate.value=kind===3?.8:kind===4?.65:kind>=5?1.28:1;
  filter.type='lowpass';filter.frequency.value=suppressed?1300:kind>=5?4500:kind===3?2300:3300;
  gain.gain.setValueAtTime(level,now);
  gain.gain.exponentialRampToValueAtTime(.001,now+.13);
  src.connect(filter);filter.connect(gain);gain.connect(fxOutput());
  src.start(now);src.stop(now+.16);shotVoices++;
  src.onended=()=>{shotVoices--;src.disconnect();filter.disconnect();gain.disconnect()};
  if(enemy)lastHostileShot=now;
  return true;
 }catch{return false}
}
// Distance-based, transient footfalls; keep cadence out of saved raid state.
const footCadence=new WeakMap()
let footBuffers={},footRate=0,footVoices=0,lastFoot=[-Infinity,-Infinity]
function footSurface(o,mode){
 if(!r)return 'metal'
 if(mode==='swim'||actorDepth(o))return 'water'
 if(deckOf(o))return 'wood'
 if(buildings.some(b=>insideBuilding(o.x,o.y,b)))return 'wood'
 return r.z>=6?'metal':'soil'
}
// Soft impact under an uneven, delayed grass/dirt scuff. Separate material timbres
// rely on different envelopes and noise bands, not a pitch-shifted common clang.
function footSample(surface,rate,random=Math.random){
 const buf=new Float32Array(Math.ceil(rate*.245)),co=(hz)=>1-Math.exp(-2*Math.PI*hz/rate)
 const slow=co(145),mid=co(1150),high=co(2700)
 let bass=0,body=0,treble=0
 const wet=surface==='water',wood=surface==='wood',metal=surface==='metal'
 const delay=.046+random()*.026,finish=.165+random()*.027,spread=.004+random()*.009
 const bumps=Array.from({length:5},(_,i)=>[delay+i*.022+random()*.018,.3+random()*.7])
 const hump=(t,start,width)=>{const d=(t-start)/width;return d>0?d*Math.exp(1-d):0}
 for(let i=0;i<buf.length;i++){
  const n=random()*2-1,t=i/rate
  bass+=(n-bass)*slow;body+=(n-body)*mid;treble+=(n-treble)*high
  const soft=hump(t,.002,.025),scrape=bumps.reduce((sum,[time,strength])=>sum+strength*hump(t,time,spread),0)
  const tail=Math.min(1,Math.max(0,(.245-t)/.035))
  let v
  if(wet)v=.7*bass*soft+.72*(treble-body)*scrape+.23*body*hump(t,.014,.042)
  else if(wood)v=1.1*bass*hump(t,.001,.015)+.25*body*hump(t,delay,.013)+.11*Math.sin(2*Math.PI*210*t)*hump(t,0,.009)
  else if(metal)v=.8*body*hump(t,0,.009)+.22*Math.sin(2*Math.PI*510*t)*hump(t,0,.019)+.16*(treble-body)*hump(t,delay,.013)
  else v=1.48*bass*soft+.26*body*hump(t,.016,.030)+.36*(treble-body)*scrape+.15*body*hump(t,finish,.010)
  buf[i]=Math.max(-1,Math.min(1,v*tail))
 }
 return buf
}
function footFX(mode,enemy,dx=0,distance=0,surface=mode==='swim'?'water':'soil'){
 if(!volumePercent('fx')||!audio||audio.state!=='running'||footVoices>=(enemy?5:6)||distance>=430)return false
 const now=audio.currentTime,channel=+enemy
 if(now-lastFoot[channel]<(enemy?.07:.11))return false
 try{
  const rate=audio.sampleRate
  if(footRate!==rate){footBuffers={};footRate=rate}
  if(!footBuffers[surface])footBuffers[surface]=Array.from({length:4},()=>{
   const samples=footSample(surface,rate),buffer=audio.createBuffer(1,samples.length,rate)
   buffer.getChannelData(0).set(samples);return buffer
  })
  const src=audio.createBufferSource(),gain=audio.createGain()
  const pan=enemy&&audio.createStereoPanner?audio.createStereoPanner():null
  const quiet=mode==='crouch',run=mode==='sprint'
  const gainAt=(quiet?.25:run?.68:.49)*(enemy?.83*(1-distance/430)**1.5:1)
  src.buffer=footBuffers[surface][Math.floor(Math.random()*4)]
  src.playbackRate.value=.93+Math.random()*.14
  gain.gain.setValueAtTime(Math.max(.0005,gainAt*(.85+Math.random()*.3)),now)
  src.connect(gain)
  if(pan){pan.pan.value=clamp(dx/330,-.85,.85);gain.connect(pan);pan.connect(fxOutput())}
  else gain.connect(fxOutput())
  src.onended=()=>{footVoices--;src.disconnect();gain.disconnect();pan?.disconnect()}
  src.start(now);src.stop(now+.27);footVoices++;lastFoot[channel]=now
  return true
 }catch{return false}
}
function trackFootstep(o,x,y,mode,enemy=false){
 if(!mode||!volumePercent('fx')||!audio||audio.state!=='running'||r?.dead){footCadence.delete(o);return}
 const moved=Math.hypot(o.x-x,o.y-y)
 const distance=enemy&&r?dist(o,r):0
 if(distance>=430){footCadence.delete(o);return}
 if(moved<.02)return
 const stride=(enemy?(o.k>=4?42:28):mode==='sprint'?59:mode==='crouch'?39:mode==='swim'?37:49)*(expandedWorld()?(enemy?.84:.64):1)
 const prev=footCadence.get(o)
 const phase=(prev?.mode===mode?prev.phase:.66)+moved/stride
 footCadence.set(o,{mode,phase:phase%1})
 if(phase>=1)footFX(mode,enemy,enemy?o.x-r.x:0,distance,footSurface(o,mode))
}
function beep(f,t=.1){
 if(!audio||audio.state!=='running'||!volumePercent('fx'))return
 let o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.4,audio.currentTime+t);g.gain.value=.14;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+t);o.connect(g);g.connect(fxOutput());o.start();o.stop(audio.currentTime+t)
}
const statusText=()=>failed?'Синхронизация прервана. Обнови страницу':online?'Облако · STRATA':localOK?'Сохранение на устройстве':'Сохранение отключено браузером'
class ConnectionError extends Error {
 constructor(code,retry=false){super(code);this.code=code;this.retry=retry}
}
async function readNet(scope,timeout=8000){
 const controller=new AbortController(),timeoutId=setTimeout(()=>controller.abort(),timeout)
 try{
  const res=await fetch('/api/orbit?scope='+scope,{cache:'no-store',signal:controller.signal})
  if(res.status===401)throw new ConnectionError('session')
  if(!res.ok)throw new ConnectionError('http-'+res.status,res.status===408||res.status===429||res.status>=500)
  try{return await res.json()}catch(e){
   if(e instanceof SyntaxError)throw new ConnectionError('response')
   throw e
  }
 }catch(e){
  if(e instanceof ConnectionError)throw e
  throw new ConnectionError(controller.signal.aborted?'timeout':'network',true)
 }finally{clearTimeout(timeoutId)}
}
function decodeSave(value){
 if(value?.data===null)return null
 const data=value?.data
 if(!data||!Number.isSafeInteger(data.rev)||data.rev<1||typeof data.body!=='string')throw new ConnectionError('response')
 let body
 try{body=JSON.parse(data.body)}catch{throw new ConnectionError('save')}
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 if(!object(body)||!object(body.stock)||!object(body.gear)||!Array.isArray(body.stats)||!Number.isFinite(body.cash))throw new ConnectionError('save')
 return {rev:data.rev,body}
}
async function connectSave(onRetry,delays=[300,1200],timeout=8000){
 for(let attempt=0;;attempt++){
  try{return decodeSave(await readNet('save',timeout))}
  catch(e){
   if(!e.retry||attempt>=delays.length)throw e
   onRetry?.()
   await new Promise(resolve=>setTimeout(resolve,delays[attempt]))
  }
 }
}
let marketRead
async function sync(quiet=false){
 if(!online)return
 if(marketRead)return marketRead
 marketRead=(async()=>{
  try{
   const data=await readNet('market')
   if(!Array.isArray(data?.lots)||!Array.isArray(data?.top))throw new ConnectionError('response')
   net={...net,lots:data.lots,top:data.top}
   if((menu==='Биржа'||menu==='Профиль')&&!busy){
    const pos=$('.content')?.scrollTop||0,detail=$('.inspector')?.scrollTop||0
    drawUI();if($('.content'))$('.content').scrollTop=pos;if($('.inspector'))$('.inspector').scrollTop=detail
   }
  }catch{if(!quiet)tell('Связь с биржей потеряна')}
 })()
 try{await marketRead}finally{marketRead=null}
}
function redrawDevice(state){
 if(menu!=='Настройки'||s!==state)return
 const scroll=$('.content')?.scrollTop||0
 drawUI();if($('.content'))$('.content').scrollTop=scroll
}
async function issueDeviceCode(){
 if(!online||failed||r||s.devicePending)return
 const state=s;state.devicePending=true;state.deviceMessage='';redrawDevice(state)
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000)
 try{
  await queue
  if(failed)throw Error()
  const response=await fetch('/api/device-code',{method:'POST',cache:'no-store',signal:controller.signal})
  if(response.status===429)state.deviceMessage='Новый код можно получить через минуту после предыдущего.'
  else if(response.status===401)state.deviceMessage='Сеанс истёк. Войди снова.'
  else {
   if(!response.ok)throw Error()
   const data=await response.json()
   if(!/^d-[a-f0-9]{32}$/.test(data?.code)||!Number.isSafeInteger(data.expires)||data.expires<=Date.now()/1000)throw Error()
   state.device={code:data.code,expires:data.expires}
   const generated=state.device
   setTimeout(()=>{if(state.device===generated){delete state.device;redrawDevice(state)}},Math.max(0,data.expires*1000-Date.now()))
  }
 }catch{state.deviceMessage='Не удалось получить код. Попробуй через минуту.'}
 finally{clearTimeout(timeout);delete state.devicePending;redrawDevice(state)}
}
async function copyDeviceCode(){
 const state=s
 if(!state.device||state.device.expires<=Date.now()/1000)return
 try{await navigator.clipboard.writeText(state.device.code);state.deviceMessage='Код скопирован.'}
 catch{state.deviceMessage='Выдели и скопируй код вручную.'}
 redrawDevice(state)
}
function save(trade){
 if(!online){
 try{localStorage.setItem('strata-v09',JSON.stringify(p))}catch{localOK=false}
 return
 }
 const body=JSON.stringify(p)
 queue=queue.then(async()=>{
 if(failed)return
 try{
 let res=await fetch('/api/orbit',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"rev":'+rev+',"body":'+body+',"trade":'+JSON.stringify(trade||null)+'}',keepalive:new TextEncoder().encode(body).length<60000})
 if(res.status===409&&trade){tell('Лот недоступен или недостаточно средств');return}
 if(!res.ok)throw Error()
 let v=await res.json();rev=v.rev;if(v.body){p=v.body;migrateSuitState(p);applyAudio()}
 }catch{failed=true;tell(statusText())}
 })
 return queue
}
async function trade(t){busy=true;await save(t);await marketRead;await sync();busy=false;const pos=$('.content')?.scrollTop||0,detail=$('.inspector')?.scrollTop||0;drawUI();if($('.content'))$('.content').scrollTop=pos;if($('.inspector'))$('.inspector').scrollTop=detail}
function watchForUpdate(){
 const current=window.STRATA_BUILD?.build
 if(!online||!current)return
 let pending=false,shown=false
 async function check(){
  if(document.hidden||pending||shown)return
  pending=true
  try{
   const res=await fetch('/version.json',{cache:'no-store',signal:AbortSignal.timeout(6000)})
   if(!res.ok)return
   const {build}=await res.json()
   if(!/^[a-f0-9]{20}$/.test(build)||build===current)return
   const banner=document.createElement('div')
   banner.id='update-banner';banner.setAttribute('role','status')
   banner.textContent='Вышла новая версия, обновите страницу'
   document.body.append(banner)
   shown=true
   clearInterval(interval)
   document.removeEventListener('visibilitychange',check)
  }catch{}finally{pending=false}
 }
 const interval=setInterval(check,45000)
 document.addEventListener('visibilitychange',check)
}
let resetPointerInput=()=>{}
// Dynamic mobile viewport sizing. Keep accessible pinch zoom independent from game layout.
function viewportMetrics(v,width,height,standalone=false){
 if(v&&Number.isFinite(v.scale)&&Math.abs(v.scale-1)>.02)return null
 const w=Math.floor(v?.width||width),h=Math.floor(v?.height||height)
 if(!(w>0&&h>0))return null
 return {width:w,height:h,left:standalone?0:Math.round(v?.offsetLeft||0),top:standalone?0:Math.round(v?.offsetTop||0)}
}
function sizeGameViewport(){
 const standalone=isStandalone(),v=viewportMetrics(window.visualViewport,window.innerWidth,window.innerHeight,standalone),style=document.documentElement?.style
 if(!v||!style?.setProperty)return
 for(const [key,value] of Object.entries(v))style.setProperty('--viewport-'+key,value+'px')
 resetPointerInput()
}
function watchGameViewport(){
 sizeGameViewport()
 window.addEventListener('resize',sizeGameViewport,{passive:true})
 window.visualViewport?.addEventListener('resize',sizeGameViewport,{passive:true})
 window.visualViewport?.addEventListener('scroll',sizeGameViewport,{passive:true})
 document.addEventListener('fullscreenchange',sizeGameViewport)
 document.addEventListener('webkitfullscreenchange',sizeGameViewport)
}

function inputs(){
 const hold={}
 const cancelHold=()=>{for(const k of Object.keys(hold)){clearTimeout(hold[k].timer);delete hold[k]}}
 window.addEventListener('keydown',e=>{
 unlockAudio();let k=e.code
 if(e.target?.matches?.('[data-volume]')&&k!=='Escape')return
 if(menu==='Настройки'&&k==='Tab')return
 if(['Tab','Space','Escape'].includes(k))e.preventDefault()
 keys[k]=true;if(e.repeat)return
 if(view==='raid'&&!menu&&['KeyQ','KeyH'].includes(k)){
  if(quickMenu){closeQuickMenu();return}
  const press=hold[k]={long:false}
  press.timer=setTimeout(()=>{if(hold[k]===press&&view==='raid'&&!menu&&r){press.long=true;setQuickMenu(k==='KeyQ'?'weapon':'medical')}},260)
  return
 }
 if(k==='Escape'&&view==='raid'){
  cancelHold()
  if(menu==='Резонанс')click('hide-resonance')
  else if(menu)click('close')
  else if(quickMenu)closeQuickMenu()
  else if(big){big=false;keys={};stick={};mouse={};fire=false}
  else click('pause')
  return
 }
 if(quickMenu){if(k==='Tab'){closeQuickMenu()}else if(['Digit1','Digit2','Digit3'].includes(k)){const j=Number(k.slice(-1))-1;if(quickMenu==='weapon')click('KeyWeapon:'+['gun','alt','fists'][j]);else {const option=medicalOptions()[j];if(option)click('med-choice:'+option.id)}}return}

 if(k==='Escape'||k==='Tab'){
 if(menu&&menu!=='Резонанс'&&menu!=='Пауза')click('close')
 else if(!menu&&view==='raid')click(k==='Tab'?'open:Груз':'pause')
 else if(!menu&&view==='ship')click(k==='Tab'?'open:Склад':'main')
 return
 }
 if(view==='ship'&&!menu&&k==='KeyE'){
 let a=stations.map(([m,x,y])=>[m,Math.hypot(hero.x-x*8.2,hero.y-y*4.61)]).sort((a,b)=>a[1]-b[1])[0];click('open:'+a[0])
 }else if(view==='raid')act(k)
 })
 window.addEventListener('keyup',e=>{
  keys[e.code]=false
  const press=hold[e.code];if(!press)return
  clearTimeout(press.timer);delete hold[e.code]
  if(!press.long&&view==='raid'&&!menu&&!quickMenu)act(e.code)
 })
 $('#ui').addEventListener('click',e=>{let a=e.target.closest('button')?.dataset.a;if(a)click(a)})
 function audioSlider(e){
  const input=e.target,kind=input.dataset?.volume
  if(menu!=='Настройки'||!kind||!setVolume(kind,Number(input.value)))return
  const label=input.parentElement.querySelector('output')
  if(label)label.value=volumePercent(kind)+'%'
  if(e.type==='change')save()
 }
 $('#ui').addEventListener('input',audioSlider)
 $('#ui').addEventListener('change',audioSlider)
 $('#ui').addEventListener('dblclick',e=>{
  const command=e.target.closest('button')?.dataset.a
  if(menu==='Контейнер'&&command?.startsWith('inspect:')){const [,side,id]=command.split(':');if(side==='box'||side==='bag')click((side==='box'?'take-box':'leave-box')+':item:'+id)}
 })
 let padPointer=null,firePointer=null,crouchPointer=null,padElement=null,fireElement=null,crouchElement=null,floatingOrigin=null;
 const closest=(e,selector)=>e.target.closest?.(selector);
 const capture=(element,id)=>{try{element?.setPointerCapture?.(id)}catch{}};
 const release=(element,id)=>{try{if(id!=null&&element?.hasPointerCapture?.(id))element.releasePointerCapture(id)}catch{}};
 // The touch origin stays where the finger landed. Only the drawn ring is clamped at
 // screen edges so the whole control remains visible. Movement starts at zero.
 function hideFloating(){
  if(padElement?.dataset?.floating==='1'){
   delete padElement.dataset.active
   const ring=padElement.querySelector?.('.floating-stick');if(ring?.style)ring.style.width=''
  }
  floatingOrigin=null
 }
 function startFloating(pad,e){
  if(pad.dataset?.floating!=='1')return
  const area=pad.getBoundingClientRect(),ring=pad.querySelector?.('.floating-stick')
  const radius=Math.max(1,Math.min((ring?.getBoundingClientRect?.().width||80)/2,area.width/2,area.height/2))
  const thumb=ring?.querySelector?.('.floating-thumb')
  if(ring?.style){ring.style.width=2*radius+'px';ring.style.left=clamp(e.clientX-area.left,radius,area.width-radius)+'px';ring.style.top=clamp(e.clientY-area.top,radius,area.height-radius)+'px'}
  if(thumb?.style)thumb.style.transform='translate(-50%, -50%)'
  floatingOrigin={x:e.clientX,y:e.clientY,radius,thumb}
  pad.dataset.active='1';stick={x:0,y:0}
 }
 resetPointerInput=()=>{
  const pointers=[[padElement,padPointer],[fireElement,firePointer],[crouchElement,crouchPointer]]
  hideFloating();padPointer=firePointer=crouchPointer=null;padElement=fireElement=crouchElement=null
  stick={};fire=false;keys.KeyC=false
  for(const [element,id] of pointers)release(element,id)
 };
 function pointer(e){
  if(e.pointerId===padPointer){
   if(floatingOrigin){
    const o=floatingOrigin,x=(e.clientX-o.x)/o.radius,y=(e.clientY-o.y)/o.radius,n=Math.max(1,Math.hypot(x,y))
    stick={x:x/n,y:y/n}
    if(o.thumb?.style)o.thumb.style.transform='translate(-50%, -50%) translate('+stick.x*o.radius*.64+'px,'+stick.y*o.radius*.64+'px)'
    return
   }
   const a=padElement?.getBoundingClientRect();
   if(a?.width&&a.height){
    const x=2*(e.clientX-a.left)/a.width-1,y=2*(e.clientY-a.top)/a.height-1,n=Math.max(1,Math.hypot(x,y))
    stick={x:x/n,y:y/n}
   }
  }else if(view==='raid'&&!menu&&!quickMenu&&e.target===cv&&e.pointerType==='mouse'){
   mouse={on:true,clientX:e.clientX,clientY:e.clientY};
  }
 }
 window.addEventListener('pointerdown',e=>{
  unlockAudio();
  if((view!=='raid'&&view!=='ship')||menu||quickMenu)return;
  if(!fire&&firePointer!=null){const old=firePointer,element=fireElement;firePointer=null;fireElement=null;release(element,old)}
  const pad=closest(e,'.pad'),button=closest(e,'button'),k=button?.dataset.a;
  if(pad&&padPointer===null){
   padPointer=e.pointerId;padElement=pad;startFloating(pad,e);capture(pad,padPointer);if(e.pointerType!=='mouse')mouse={};
   e.preventDefault?.();
  }
  if(view==='raid'&&!pad&&(e.target===cv||k==='KeyJ')&&(e.pointerType!=='mouse'||e.button===0)){
   if(firePointer===null){
    firePointer=e.pointerId;fireElement=k==='KeyJ'?button:cv;capture(fireElement,firePointer);fire=true;
    if(k==='KeyJ'||e.pointerType!=='mouse')mouse={};
    e.preventDefault?.();
   }
  }
  if(view==='raid'&&k==='KeyC'&&crouchPointer===null){crouchPointer=e.pointerId;crouchElement=button;capture(button,crouchPointer);keys.KeyC=true;e.preventDefault?.()}
  pointer(e);
 },{passive:false});
 window.addEventListener('pointermove',pointer);
 function up(e,cancel=false){
  if(e.pointerId===padPointer){const element=padElement;hideFloating();padPointer=null;padElement=null;stick={};release(element,e.pointerId)}
  if(e.pointerId===firePointer&&(cancel||e.pointerType!=='mouse'||e.button===0||!(e.buttons&1))){const element=fireElement;firePointer=null;fireElement=null;fire=false;release(element,e.pointerId)}
  if(e.pointerId===crouchPointer){const element=crouchElement;crouchPointer=null;crouchElement=null;keys.KeyC=false;release(element,e.pointerId)}
 }
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',e=>up(e,true));window.addEventListener('lostpointercapture',e=>up(e,true),true);
 window.addEventListener('blur',()=>{cancelHold();const wasQuick=!!quickMenu;quickMenu='';resetPointerInput();keys={};mouse={};if(view==='raid'&&wasQuick){resumeRaidChoices();drawUI()}})
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden){cancelHold();resetPointerInput();keys={};mouse={}}})
 window.addEventListener('pagehide',()=>{if(!busy)save()})
}
function showConnectError(error){
 const ui=$('#ui')
 const session=error.code==='session'
 const msg=session?'Сеанс входа истёк. Войди снова, чтобы продолжить.':
  error.code==='save'?'Не удалось прочитать сохранение. Игра не будет его заменять.':
  'Не удалось загрузить сохранение. Попробуй подключиться снова.'
 ui.innerHTML='<div class="shade connection-shade"><section class="panel connection-panel" aria-label="Подключение"><div class="content"><h2>Связь с кораблём</h2><p role="status">'+msg+'</p><button class="primary">'+(session?'К экрану входа':'Повторить подключение')+'</button></div></section></div>'
 const button=ui.querySelector('button')
 button.focus()
 return new Promise(resolve=>button.addEventListener('click',()=>{
  if(session){location.replace('/');return}
  ui.innerHTML=''
  $('#toast').textContent='Подключаемся к серверу сохранений…'
  resolve()
 },{once:true}))
}
async function start(){
 watchGameViewport()
 $('#root').innerHTML='<div id="wall"></div><canvas></canvas><div id="ui"></div><div id="toast">STRATA　 /　 Связь с кораблём…</div>'
 cv=$('canvas');c=cv.getContext('2d',{willReadFrequently:true})
 music=new Audio(url('strata.mp3'));music.loop=true;music.volume=0
 const begin=()=>connectSave(()=>$('#toast').textContent='Переподключаемся к серверу сохранений…')
 const connection=local?null:begin().then(data=>({data}),error=>({error}))
 await Promise.all(['actors','atlas','cabin','dawn','floor','steel'].map(async n=>{let img=new Image();img.src=url(n+'.webp');await img.decode();media[n]=img}))
 actor=sheet(media.actors);bareFrames=makeBareFrames();atlas=sheet(media.atlas)
 if(local)try{p=JSON.parse(localStorage.getItem('strata-v09'))||p}catch{localOK=false}
 if(!local){
  let {data,error}=await connection
  while(error){
   $('#toast').textContent=''
   await showConnectError(error)
   ;({data,error}=await begin().then(data=>({data}),error=>({error})))
  }
  if(data){rev=data.rev;p=data.body}
  online=true
 }
 migrateSuitState(p);recoverTalentPoints();ensureContracts();applyAudio()
 r=p.raid;if(r)terrain()
 $('#toast').textContent='';if(!online&&!local||!localOK)tell(statusText())
 inputs();drawUI();if(local||rev===0)save();watchForUpdate();if(online)void sync(true)
 let last=performance.now(),ts=0,contractTick=0
 function frame(t){
 let delta=Math.min(.75,(t-last)/1000);last=t
 while(delta>0){let a=Math.min(1/60,delta);tick(a);delta-=a}
 if(r&&view==='raid'&&menu!=='Пауза'&&t-ts>10000){save();ts=t}
 if(menu==='Контракты'&&t-contractTick>=1000){refreshContractPanel();contractTick=t}
 refreshHealingHUD();refreshWeaponHUD();paint(t/1000);refreshQuickPosition();requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);$('#toast').textContent='Не удалось загрузить сектор. Обнови страницу.'})
})();

