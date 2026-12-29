
let audio,music,timer,busy=false,failed=false,queue=Promise.resolve(),localOK=true
const local=!!window.STRATA_MEDIA,url=n=>window.STRATA_MEDIA?.[n]||'/'+n
function tell(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2400)}
function unlockAudio(){
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!audio&&Context)audio=new Context();
  if(audio?.state==='suspended'||audio?.state==='interrupted')audio.resume().catch(()=>{});
 }catch{}
}
let shotNoise,shotVoices=0,lastHostileShot=-Infinity;
function shotFX(enemy=false,distance=0,kind=1,suppressed=false){
 if(!p.fx||!audio||audio.state!=='running'||shotVoices>=8)return false;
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
  src.connect(filter);filter.connect(gain);gain.connect(audio.destination);
  src.start(now);src.stop(now+.16);shotVoices++;
  src.onended=()=>{shotVoices--;src.disconnect();filter.disconnect();gain.disconnect()};
  if(enemy)lastHostileShot=now;
  return true;
 }catch{return false}
}
function beep(f,t=.1){
 if(!audio||audio.state!=='running'||!p.fx)return
 let o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.4,audio.currentTime+t);g.gain.value=.14;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+t);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+t)
}
const statusText=()=>failed?'Синхронизация прервана. Обнови страницу':online?'Облако · STRATA':localOK?'Сохранение на устройстве':'Сохранение отключено браузером'
async function readNet(){let res=await fetch('/api/orbit',{cache:'no-store',signal:AbortSignal.timeout(6000)});if(res.status===401&&!local){location.replace('/');throw Error()}if(!res.ok)throw Error();return res.json()}
async function sync(){if(online)try{net=await readNet();if(menu==='Биржа'&&!busy){let pos=$('.content').scrollTop;drawUI();$('.content').scrollTop=pos}}catch{tell('Связь с биржей потеряна')}}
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
 let v=await res.json();rev=v.rev;if(v.body)p=v.body
 }catch{failed=true;tell(statusText())}
 })
 return queue
}
async function trade(t){busy=true;await save(t);await sync();busy=false;drawUI()}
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
function inputs(){
 window.addEventListener('keydown',e=>{
 unlockAudio();let k=e.code
 if(['Tab','Space','Escape'].includes(k))e.preventDefault()
 keys[k]=true;if(e.repeat)return
 if(k==='Escape'||k==='Tab'){
 if(menu&&menu!=='Резонанс')click('close')
 else if(!menu&&view==='raid')click(k==='Tab'?'open:Груз':'pause')
 else if(!menu&&view==='ship')click(k==='Tab'?'open:Склад':'main')
 return
 }
 if(view==='ship'&&!menu&&k==='KeyE'){
 let a=stations.map(([m,x,y])=>[m,Math.hypot(hero.x-x*8.2,hero.y-y*4.61)]).sort((a,b)=>a[1]-b[1])[0];click('open:'+a[0])
 }else if(view==='raid')act(k)
 })
 window.addEventListener('keyup',e=>keys[e.code]=false)
 $('#ui').addEventListener('click',e=>{let a=e.target.closest('button')?.dataset.a;if(a)click(a)})
 let padPointer=null,firePointer=null,crouchPointer=null;
 const closest=(e,selector)=>e.target.closest?.(selector);
 function pointer(e){
  if(e.pointerId===padPointer){
   const a=closest(e,'.pad')?.getBoundingClientRect();
   if(a?.width&&a.height)stick={x:2*(e.clientX-a.left)/a.width-1,y:2*(e.clientY-a.top)/a.height-1};
  }else if(view==='raid'&&!menu&&e.target===cv&&e.pointerType==='mouse'){
   mouse={on:true,clientX:e.clientX,clientY:e.clientY};
  }
 }
 window.addEventListener('pointerdown',e=>{
  unlockAudio();
  if(view!=='raid'||menu)return;
  if(!fire)firePointer=null;
  const pad=closest(e,'.pad'),k=closest(e,'button')?.dataset.a;
  if(pad&&padPointer===null){padPointer=e.pointerId;pad.setPointerCapture?.(e.pointerId);if(e.pointerType!=='mouse')mouse={}}
  if((e.target===cv||k==='KeyJ')&&(e.pointerType!=='mouse'||e.button===0)){
   if(firePointer===null){
    firePointer=e.pointerId;fire=true;
    if(k==='KeyJ'||e.pointerType!=='mouse')mouse={};
   }
  }
  if(k==='KeyC'&&crouchPointer===null){crouchPointer=e.pointerId;keys.KeyC=true}
  pointer(e);
 });
 window.addEventListener('pointermove',pointer);
 function up(e){
  if(e.pointerId===padPointer){padPointer=null;stick={}}
  if(e.pointerId===firePointer&&(e.pointerType!=='mouse'||e.button===0||!(e.buttons&1))){firePointer=null;fire=false}
  if(e.pointerId===crouchPointer){crouchPointer=null;keys.KeyC=false}
 }
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 window.addEventListener('blur',()=>{keys={};fire=false;stick={};mouse={};padPointer=firePointer=crouchPointer=null;if(view==='raid'&&!menu)click('pause')})
 window.addEventListener('pagehide',()=>{if(!busy)save()})
}
async function start(){
 $('#root').innerHTML='<div id="wall"></div><canvas></canvas><div id="ui"></div><div id="toast">STRATA　 /　 Связь с кораблём…</div>'
 cv=$('canvas');c=cv.getContext('2d',{willReadFrequently:true})
 music=new Audio(url('strata.mp3'));music.loop=true;music.volume=.24
 let connection=local?null:readNet().catch(()=>null)
 await Promise.all(['actors','atlas','cabin','dawn','floor','steel'].map(async n=>{let img=new Image();img.src=url(n+'.webp');await img.decode();media[n]=img}))
 actor=sheet(media.actors);atlas=sheet(media.atlas)
 let data=await connection
 if(data){online=true;net=data;if(net.data){rev=net.data.rev;p=JSON.parse(net.data.body)}}
 else if(local)try{p=JSON.parse(localStorage.getItem('strata-v09'))||p}catch{localOK=false}
 else {$('#toast').textContent='Нет связи с сервером сохранений. Обнови страницу, чтобы переподключиться.';return}
 recoverTalentPoints();ensureContracts();
 r=p.raid;if(r)terrain()
 $('#toast').textContent='';if(!online&&!local||!localOK)tell(statusText())
 inputs();drawUI();save();watchForUpdate()
 let last=performance.now(),ts=0,contractTick=0
 function frame(t){
 let delta=Math.min(.75,(t-last)/1000);last=t
 while(delta>0){let a=Math.min(1/60,delta);tick(a);delta-=a}
 if(r&&view==='raid'&&!menu&&t-ts>10000){save();ts=t}
 if(menu==='Контракты'&&t-contractTick>=1000){refreshContractPanel();contractTick=t}
 paint(t/1000);requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);$('#toast').textContent='Не удалось загрузить сектор. Обнови страницу.'})
})();

