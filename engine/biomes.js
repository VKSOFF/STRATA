// STRATA v4: original extraterrestrial terrain, colony equipment, and industrial landmarks.
// All assets are tiny procedural pixel surfaces, cached per material and seed. No collision or save changes.
const alienWorld=()=>r?.world===4
const alienThemes=[
 {name:'Гелиос',material:'regolith',base:[65,48,92],low:[32,30,55],high:[112,78,135],accent:'#bba4ff',light:'#ead4ff',dark:'#28213f',wall:'#78728c',roof:'#a4a0b9',water:['#baadf2','#6765a0','#3d406c'],prop:'blade',building:'ЖИЛОЙ МОДУЛЬ'},
 {name:'Причал',material:'freight',base:[108,80,54],low:[58,44,41],high:[166,126,76],accent:'#ffc76d',light:'#ffe5a7',dark:'#44333a',wall:'#9f7849',roof:'#c19d62',water:['#ffe5b1','#95734b','#604b4d'],prop:'cargo',building:'ГРУЗОВОЙ АНГАР'},
 {name:'Споры',material:'mycelium',base:[29,65,66],low:[13,33,45],high:[58,104,97],accent:'#75f9e3',light:'#afffec',dark:'#173040',wall:'#566e83',roof:'#91b5bd',water:['#89fbe6','#327e88','#204961'],prop:'fungus',building:'БИОСТАНЦИЯ'},
 {name:'Рифт',material:'basalt',base:[98,47,51],low:[39,25,40],high:[157,80,62],accent:'#ff8a55',light:'#ffc481',dark:'#432a35',wall:'#98634e',roof:'#bb8765',water:['#e9ad83','#a65e67','#533750'],prop:'vent',building:'БУРЕНИЕ'},
 {name:'Солончак',material:'salt',base:[121,130,133],low:[69,80,101],high:[183,192,185],accent:'#7ff3dd',light:'#f1f8d8',dark:'#3c5165',wall:'#a0b4b1',roof:'#c9d8c6',water:['#e2fcdc','#52a9a0','#306c79'],prop:'salt',building:'ОЧИСТКА'},
 {name:'Буря',material:'ash',base:[79,80,91],low:[38,43,60],high:[127,124,130],accent:'#ffe394',light:'#eef5ff',dark:'#333747',wall:'#797d8f',roof:'#b1b8c2',water:['#c9e6ff','#617482','#344957'],prop:'radar',building:'АНГАР АЭРОДРОМА'},
 {name:'Криос',material:'lab',base:[68,96,112],low:[36,60,78],high:[121,161,173],accent:'#80ffed',light:'#d4f9ff',dark:'#243e51',wall:'#8bb5c0',roof:'#c6e2e5',water:['#aef7ff','#549caf','#286779'],prop:'pod',building:'ЛАБОРАТОРИЯ'},
 {name:'Ядро',material:'reactor',base:[45,45,57],low:[20,23,36],high:[83,75,78],accent:'#ffbf52',light:'#fff09d',dark:'#272737',wall:'#77726c',roof:'#a49d83',water:['#fff3a0','#c19a55','#735343'],prop:'coil',building:'РЕАКТОРНЫЙ БЛОК'},
 {name:'Глубина',material:'ore',base:[51,43,75],low:[24,24,46],high:[99,70,130],accent:'#e197ff',light:'#facdff',dark:'#302640',wall:'#6e627e',roof:'#9682a9',water:['#e6bfff','#8a61b2','#513b83'],prop:'crystal',building:'ШАХТНЫЙ УЗЕЛ'},
 {name:'Надир',material:'orbital',base:[43,64,100],low:[17,27,51],high:[86,123,164],accent:'#82cfff',light:'#e5f4ff',dark:'#1d3357',wall:'#7291b5',roof:'#a1bfdc',water:['#c5e9ff','#6299c8','#394d80'],prop:'solar',building:'ОРБИТАЛЬНЫЙ МОДУЛЬ'}
]
const alienTheme=z=>alienThemes[z]||alienThemes[0]
const alienTiles=new Map(),alienSprites=new Map()
const aHash=(x,y,n=0)=>{let a=(Math.imul(x+173,374761393)^Math.imul(y+963,668265263)^Math.imul(n+29,1274126177))>>>0;a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296}
const aSmooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
function aNoise(x,y,k,n=0){
 const X=Math.floor(x/k),Y=Math.floor(y/k),u=aSmooth(x/k-X),v=aSmooth(y/k-Y)
 const A=aHash(X,Y,n)*(1-u)+aHash(X+1,Y,n)*u,B=aHash(X,Y+1,n)*(1-u)+aHash(X+1,Y+1,n)*u
 return A*(1-v)+B*v
}
const aMix=(a,b,v)=>a.map((q,i)=>Math.round(q+(b[i]-q)*v))
const aMod=(x,p)=>(x%p+p)%p
const aRGB=a=>'rgb('+a.join(',')+')'
function alienGroundTile(tx,ty,z){
 const seed=(r?.mapSeed||0)>>>0,key=[seed,z,tx,ty].join(':')
 if(alienTiles.has(key)){const old=alienTiles.get(key);alienTiles.delete(key);alienTiles.set(key,old);return old}
 const T=alienTheme(z),n=104,step=4,tile=surface(n),ctx=tile.getContext('2d'),img=ctx.createImageData(n,n),p=img.data
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=tx+(i+.5)*step,y=ty+(j+.5)*step,h=aNoise(x,y,145,seed+z*13),f=aNoise(x,y,39,seed+6),g=aHash(Math.floor(x/4),Math.floor(y/4),seed+11)
  const v=.63*h+.27*f+.1*g;let color=aMix(T.low,T.high,v),mark=0
  if(z===0){ // Wind-scoured violet regolith: pits, crystalline flecks and wind ripples.
   const cellX=Math.floor(x/174),cellY=Math.floor(y/174)
   const dx=aMod(x,174)-87+(aHash(cellX,cellY,seed)-.5)*58,dy=aMod(y,174)-87+(aHash(cellX,cellY,seed+1)-.5)*58
   const radius=22+36*aHash(cellX,cellY,seed+2),d=Math.hypot(dx,dy),rim=Math.abs(d-radius)
   if(rim<5)color=aMix(color,dy<0?T.high:T.low,.5);else if(d<radius)color=aMix(color,T.low,.20)
   if(g>.967)color=aMix(color,[174,144,195],.54)
   if(Math.sin(x*.12+y*.044+h*12)>.95)color=aMix(color,T.low,.16)
  }else if(z===1){ // Cargo yard: repeating hardstand slabs, joints, grit and occasional bolts.
   const u=aMod(x,104),w=aMod(y,104),bay=aHash(Math.floor(x/104),Math.floor(y/104),seed+2)
   color=aMix(color,[132,115,97],bay*.36+.17)
   if(u<4||w<4)color=aMix(color,T.low,.58)
   if((u<10||u>96)&&(w<10||w>96))color=aMix(color,[203,165,105],.33)
   if(g>.93)color=aMix(color,[198,148,80],.24)
  }else if(z===2){ // Mycelium: fine branching veins, clustered spores, no terrestrial grass.
   const lace=Math.abs(Math.sin(x*.045+h*8)+Math.sin(y*.037+f*7))
   if(lace<.15)color=aMix(color,[65,139,134],.36)
   if(g>.97&&f>.36)color=aMix(color,[120,217,180],.68)
   if(v<.35)color=aMix(color,[24,43,76],.42)
  }else if(z===3){ // Rust-red fissured basalt, stratified mineral sheets and lit hairline cracks.
   const fault=Math.abs(Math.sin(x*.023+y*.031+h*9)+.8*Math.sin(x*.012-y*.038+f*6))
   if(fault<.12)color=aMix(color,T.low,.68)
   if(fault<.038&&h>.57)color=aMix(color,[246,132,65],.70)
   const band=Math.sin(y*.17+x*.034+f*3);if(band>.84)color=aMix(color,[164,96,69],.36)
  }else if(z===4){ // Evaporite: tessellated salt crust with delicate pale crystal network.
   const cell=72,CX=Math.floor(x/cell),CY=Math.floor(y/cell)
   let one=Infinity,two=Infinity
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=CX+dx,Y=CY+dy,kx=(X+aHash(X,Y,seed+19))*cell,ky=(Y+aHash(X,Y,seed+20))*cell,d=Math.hypot(x-kx,y-ky);if(d<one){two=one;one=d}else if(d<two)two=d}
   color=aMix(color,[158,172,166],.28)
   if(two-one<4)color=aMix(color,[75,96,110],.60)
   if(g>.92)color=aMix(color,[216,224,202],.45)
  }else if(z===5){ // Airfield ash: long wind grooves and compact dark asphalt islands.
   const stripe=Math.sin(x*.025+y*.145+h*4)
   if(stripe>.76)color=aMix(color,T.high,.22)
   if(g>.95)color=aMix(color,[163,155,146],.24)
   if(aNoise(x,y,250,seed+38)>.66)color=aMix(color,[53,62,75],.32)
  }else if(z===6){ // Sterile laboratory ceramic floor; fine blue seams and luminous service conduits.
   const X=Math.floor(x/96),Y=Math.floor(y/96),u=aMod(x,96),w=aMod(y,96)
   color=aMix(T.low,T.high,.68+.13*aHash(X,Y,seed))
   if(u<4||w<4)color=aMix(color,T.dark==null?T.low:[29,49,66],.7)
   if(u>80&&u<92&&w>80)color=aMix(color,[97,213,218],.60)
   if(aMod(x,384)<8)color=aMix(color,[56,176,178],.5)
  }else if(z===7){ // Black reactor floor: slotted steel grate, conduits, bronze hazard accents.
   const u=aMod(x,76),w=aMod(y,76)
   color=aMix(T.low,T.high,.40+.20*f)
   if(u<4||w<4)color=aMix(color,T.low,.8)
   else if(aMod(x,12)<4&&w>12&&w<64)color=aMix(color,[15,24,35],.62)
   if(aMod(y,228)<8)color=aMix(color,[173,115,54],.68)
  }else if(z===8){ // Ancient violet rock, glittering ore seams and slate laminae.
   const fault=Math.abs(Math.sin(y*.073+x*.04+h*6)+Math.sin(x*.031-y*.027+f*7)*.7)
   if(fault<.14)color=aMix(color,[29,25,50],.72)
   if(fault<.047&&h>.47)color=aMix(color,[193,124,218],.68)
   if(g>.975)color=aMix(color,[216,172,235],.46)
  }else{ // Orbital pressure hull: staggered bevel panels and service circuitry.
   const row=Math.floor(y/88),u=aMod(x+(row%2)*64,128),w=aMod(y,88),X=Math.floor((x+(row%2)*64)/128)
   color=aMix(T.low,T.high,.42+.17*aHash(X,row,seed))
   const bevel=Math.min(u,w,128-u,88-w)
   if(bevel<4)color=aMix(color,T.low,.84);else if(bevel<8)color=aMix(color,[132,164,188],.30)
   if(w>12&&w<20&&u>96&&u<115)color=aMix(color,[88,205,235],.57)
   if(u>20&&u<92&&w>42&&w<75&&aHash(X,row,seed+5)>.74)color=aMix(color,[23,48,94],.6)
  }
  if(z>=6){const abrasion=(g-.5)*12+(f-.5)*9;color=color.map(q=>Math.round(clamp(q+abrasion,0,255)));if(g>.985)color=aMix(color,T.high,.32)}
  const at=(j*n+i)*4;p[at]=color[0];p[at+1]=color[1];p[at+2]=color[2];p[at+3]=255
 }
 ctx.putImageData(img,0,0);alienTiles.set(key,tile);if(alienTiles.size>90)alienTiles.delete(alienTiles.keys().next().value);return tile
}
function drawAlienRoutes(x,y,w,h,z){
 if(typeof routes==='undefined'||!Array.isArray(routes))return
 const T=alienTheme(z),width=z===5?116:z===1?78:z===6||z===7||z===9?64:46
 for(const route of routes){
  if(!Array.isArray(route))continue
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i]
   if(Math.max(a.x,b.x)<x-width||Math.min(a.x,b.x)>x+w+width||Math.max(a.y,b.y)<y-width||Math.min(a.y,b.y)>y+h+width)continue
   const stroke=(color,lineWidth)=>{c.strokeStyle=color;c.lineWidth=lineWidth;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
   c.lineCap='butt';stroke(T.dark+'aa',width+8);stroke(z===5?'#404858':z===1?'#79664f':z===6?'#466b7b':z===9?'#273f67':T.dark+'a0',width)
   if(z===5||z===1||z===6||z===7||z===9||z===8){
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)
    if(len>0){
     for(let q=12;q<len;q+=z===5?64:36){const xx=a.x+dx*q/len,yy=a.y+dy*q/len
      if(xx<x-15||xx>x+w+15||yy<y-15||yy>y+h+15)continue
      c.save();c.translate(xx,yy);c.rotate(Math.atan2(dy,dx));rect(-10,-2,20,4,T.accent+'ab');c.restore()
     }
    }
   }
  }
 }
 c.lineCap='butt'
}
// Pixel kit: line, beveled poly, modular tanks/vents, and original alien vegetation.
function alienProp(k,z){
 const key=z+':'+k;if(alienSprites.has(key))return alienSprites.get(key)
 const T=alienTheme(z),big=k>=9&&k<=12,tall=k===0||k===1||big,n=48,m=big?67:tall?74:k===3?22:38
 const tile=surface(n,m),g=tile.getContext('2d');g.imageSmoothingEnabled=false
 const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 const P=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()}
 const L=(x,y,X,Y,col,width=1)=>{g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 const E=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
 const base=m-2,D=T.dark,A=T.accent,B=T.wall,H=T.roof,I=T.light
 const foot=()=>{R(10,base-4,28,5,D);R(12,base-5,24,2,H)}
 function shard(x,y,w,h,col=A){
  P([[x-w/2,y],[x-w*.4,y-h*.67],[x+w*.06,y-h],[x+w*.42,y-h*.65],[x+w*.5,y]],D)
  P([[x-w*.31,y-2],[x-w*.26,y-h*.66],[x+w*.05,y-h+3],[x+w*.11,y-3]],col)
  P([[x+w*.05,y-h+3],[x+w*.35,y-h*.61],[x+w*.34,y-3],[x+w*.11,y-3]],B)
  L(x+w*.05,y-h+4,x-w*.15,y-h*.67,I)
 }
 function crate(x,y,w,h){R(x-1,y-1,w+2,h+2,D);P([[x,y],[x+5,y-5],[x+w+4,y-5],[x+w,y]],H);P([[x+w,y],[x+w+4,y-5],[x+w+4,y+h-4],[x+w,y+h]],D);R(x,y,w,h,B);R(x+2,y+2,w-4,h-4,T.dark+'85');for(let j=3;j<w;j+=8)R(x+j,y,2,h,H);R(x+3,y+1,w-5,2,A)}
 function pod(x,y,w,h){R(x-1,y,w+2,h,D);E(x+w/2,y,w/2+1,4,D);R(x+1,y+1,w-2,h-2,B);E(x+w/2,y+1,w/2-1,4,H);R(x+3,y+6,w-6,h-11,D);R(x+5,y+7,w-10,h-14,A+'9e');R(x+5,y+8,2,h-16,I);R(x,y+h-4,w,3,H);R(x+w/2-2,y+h-9,4,2,A)}
 function tank(x,y,w,h){R(x-1,y,w+2,h,D);E(x+w/2,y,w/2+1,5,D);R(x+1,y,w-2,h-1,B);E(x+w/2,y,w/2-1,4,H);R(x+3,y+3,3,h-6,H);R(x+w-4,y+2,3,h-4,D);R(x,y+Math.round(h*.65),w,3,A);E(x+w/2,y+h-1,w/2,4,D)}
 function panel(x,y,w,h){R(x-1,y-1,w+2,h+2,D);R(x,y,w,h,'#263f69');for(let xx=x+2;xx<x+w;xx+=5)R(xx,y+1,1,h-2,'#83b1d0');for(let yy=y+3;yy<y+h;yy+=5)R(x+1,yy,w-2,1,'#476b9d');R(x,y,w,1,I)}
 function mast(height){R(21,base-height,6,height,D);R(22,base-height,2,height,H);R(24,base-height+6,2,height-10,B);foot()}
 function mushroom(x,y,w,h){const stem=Math.max(3,Math.floor(w*.16));P([[x-stem,y],[x-stem*.7,y-h*.79],[x+stem*.7,y-h*.79],[x+stem,y]],D);R(x-stem+1,y-h*.76,stem*2-2,h*.75,B);R(x-stem+2,y-h*.74,1,h*.68,A);const cy=y-h*.79;E(x,cy,w*.5,w*.19,D);E(x,cy-2,w*.47,w*.16,A);E(x-w*.06,cy-4,w*.35,w*.105,H);for(let i=0;i<5;i++){const xx=x+(i-2)*w*.15;R(xx,cy+2,2,2,I);if(i%2===0)R(xx,cy+5,1,6,A+'77')}}
 if(k===3){
  if(z===2){mushroom(15,base,14,20);mushroom(30,base-1,10,14)}
  else if(z===0||z===4||z===8){for(let i=0;i<4;i++)shard(8+i*9,base,7,9+(i%3)*3)}
  else if(z===3){P([[5,base],[15,9],[26,15],[29,6],[43,base]],D);R(12,base-7,18,2,A)}
  else {R(12,base-10,23,9,D);R(14,base-9,19,6,B);R(16,base-8,4,3,A);R(25,base-8,6,2,H)}
 }else if(!tall){
  if(z===0||z===4||z===8){shard(10,base-4,15,28);shard(28,base,22,32);shard(40,base-6,9,21,I)}
  else if(z===2){mushroom(15,base,24,35);mushroom(33,base,20,28)}
  else if(z===3){P([[2,base-2],[9,9],[21,2],[36,9],[46,base]],D);P([[6,base-5],[13,11],[22,5],[34,10],[24,base-4]],B);L(14,12,25,base-4,A,2);L(25,12,32,base-8,H)}
  else if(z===6){pod(3,11,18,25);pod(26,7,18,30)}
  else if(z===7){tank(4,8,17,28);tank(24,5,20,31)}
  else {crate(2,12,22,21);crate(25,8,18,27)}
 }else if(k===0||k===1){
  if(z===2){mushroom(24,base,k===0?32:44,k===0?70:61);if(k===1)mushroom(12,base-2,19,42)}
  else if(z===0){R(22,base-28,4,27,D);for(let i=0;i<5;i++){let x=24+(i-2)*(k===0?7:9),hh=35+20*(1-Math.abs(i-2)/2);P([[24,base-5],[x-3,base-hh],[x+1,base-hh-10],[x+5,base-hh+6],[24,base-12]],D);P([[24,base-8],[x-1,base-hh],[x+1,base-hh-8],[x+3,base-hh+7]],i%2?H:A);L(x+1,base-hh-7,24,base-12,I)}}
  else if(z===3||z===4||z===8){shard(24,base,k===0?24:37,k===0?70:58);shard(11,base-2,13,35,B);shard(39,base,14,44,k===1?I:A)}
  else if(z===6){pod(13,11,22,60);R(17,7,14,4,A)}
  else if(z===7){tank(13,9,23,58);R(19,3,11,8,D);for(let y=18;y<65;y+=10)R(11,y,26,3,A)}
  else if(z===9){mast(51);panel(3,13,19,33);panel(26,13,19,33)}
  else {mast(61);R(10,10,28,8,D);R(12,11,24,4,H);R(15,15,18,3,A);if(k===1){R(6,23,36,22,D);R(8,25,32,18,B);R(12,29,22,5,A)}}
 }else{
  foot()
  // Major landmarks: biome-specific machine families, alternate meaningful modules by ID.
  const variant=k-9
  if(z===0){if(variant%2){mast(52);panel(3,12,19,35);panel(26,12,19,35)}else{R(5,base-28,38,25,D);P([[3,base-28],[9,base-46],[21,base-55],[34,base-52],[45,base-31]],H);P([[8,base-30],[12,base-44],[23,base-50],[34,base-47],[40,base-31]],'#627da0');L(24,base-50,24,base-31,I);R(9,base-26,32,18,B);R(19,base-24,10,20,D);R(22,base-23,5,3,A)}}
  else if(z===1){if(variant%2){R(5,base-53,5,53,D);R(38,base-53,5,53,D);R(4,base-54,40,6,A);R(8,base-49,32,3,H);L(25,base-46,25,base-20,D,2);crate(15,base-20,20,15)}else{crate(5,base-21,35,18);crate(7,base-42,31,17);crate(11,base-59,25,14)}}
  else if(z===2){mushroom(24,base,45,65);mushroom(11,base-2,17,36);mushroom(38,base-1,19,42);R(20,base-13,8,4,D)}
  else if(z===3){if(variant%2){tank(8,10,32,52);R(21,3,9,16,D);R(23,1,5,4,A)}else{P([[4,base],[22,4],[30,4],[46,base],[39,base],[26,17],[12,base]],D);L(8,base-1,25,8,A,3);L(41,base-1,28,7,H,3);for(let y=24;y<base-4;y+=12){L(15,y,36,y,H,2);L(15,y,35,y+9,A)}R(19,base-16,13,16,B)}}
  else if(z===4){tank(3,12,20,52);tank(25,25,21,39);R(20,27,11,5,D);R(20,28,10,2,A);R(9,4,7,11,H)}
  else if(z===5){mast(54);if(variant%2){P([[4,15],[43,6],[42,11],[34,21],[20,25],[8,22]],H);P([[9,16],[39,10],[32,20],[19,22]],B);L(24,18,32,5,I,2)}else{R(4,20,40,24,D);R(7,23,34,18,B);for(let xx=9;xx<43;xx+=6)R(xx,24,3,15,A);R(20,15,7,6,I)}}
  else if(z===6){pod(9,8,29,55);R(16,2,13,9,A);R(2,base-18,12,15,D);R(4,base-16,8,7,I)}
  else if(z===7){tank(11,9,27,54);for(let yy=15;yy<58;yy+=10){R(7,yy,34,4,D);R(10,yy,29,2,A)}R(17,2,17,10,H);R(21,4,8,5,I)}
  else if(z===8){shard(13,base-4,23,54);shard(33,base,25,61);shard(24,base-2,14,37,I);if(variant%2){R(6,base-7,35,6,D);R(10,base-13,28,5,B)}}
  else{mast(51);panel(1,9,21,39);panel(26,9,21,39);R(18,base-21,12,14,B);R(21,base-18,6,6,A)}
 }
 // Pixel lighting and microtexture turn broad colored faces into material surfaces. Keep silhouettes unchanged.
 try{
  const img=g.getImageData(0,0,n,m),pp=img.data,src=new Uint8ClampedArray(pp)
  const alpha=(x,y)=>x>=0&&y>=0&&x<n&&y<m?src[(y*n+x)*4+3]:0
  for(let y=0;y<m;y++)for(let x=0;x<n;x++){
   const k=(y*n+x)*4;if(src[k+3]<245)continue
   const nearEdge=alpha(x+1,y)<100||alpha(x,y+1)<100,litEdge=alpha(x-1,y)<100||alpha(x,y-1)<100
   const luma=(src[k]+src[k+1]+src[k+2])/3,metal=z!==0&&z!==2&&z!==4&&z!==8
   const bevel=nearEdge?-.22:litEdge?.20:0
   const shade=1+bevel+.13*(1-y/m)+.07*(1-x/n)-(metal?.08:.04)*x/n
   const grain=(aHash(x,y,z*13+k)-.5)*(metal?12:19)
   const speck=aHash(x,y,z*53+7)>.962&&luma>80?11:0
   for(let j=0;j<3;j++)pp[k+j]=Math.round(clamp(src[k+j]*shade+grain+speck,0,255))
  }
  g.putImageData(img,0,0)
 }catch{}
 alienSprites.set(key,tile);return tile
}
// Buildings follow existing rectangular collision footprints and entrance at front.
function alienBuildingFloor(b,z){
 const T=alienTheme(z),{x,y,w,h}=b,left=x-w/2,top=y-h/2,front=top+h
 rect(left-8,top+7,w+16,h+9,'#0b102b70');rect(left,top,w,h,T.dark)
 rect(left+5,top+5,w-10,h-10,T.wall)
 for(let yy=top+9;yy<front-13;yy+=20){rect(left+9,yy,w-18,17,T.dark+'77');for(let xx=left+25;xx<left+w-15;xx+=45)rect(xx,yy,2,17,T.roof+'6a')}
 rect(left,top,w,8,T.dark);rect(left,top,7,h,T.dark);rect(left+w-7,top,7,h,T.dark)
 rect(x-34,front-32,68,34,T.dark);rect(x-34,front-4,68,5,T.accent)
 if(insideBuilding(r.x,r.y,b,4)){
  for(let i=0;i<3;i++){rect(left+13+i*35,top+13,26,18,T.dark);rect(left+15+i*35,top+15,22,3,T.accent)}
  rect(left+w-45,top+16,31,32,T.dark);rect(left+w-42,top+19,24,20,T.roof);rect(left+w-41,top+21,22,6,T.accent)
 }
}
function alienBuildingRoof(b,z){
 const T=alienTheme(z),{x,y,w,h,variant}=b,left=x-w/2,top=y-h/2,front=top+h
 if(insideBuilding(r.x,r.y,b,5)){
  c.globalAlpha=.6;rect(left,front-10,w/2-36,10,T.dark);rect(x+36,front-10,w/2-36,10,T.dark);rect(left,front-12,w/2-36,3,T.accent);rect(x+36,front-12,w/2-36,3,T.accent);c.globalAlpha=1;return
 }
 const e=9,rear=top-46,ridge=top+h*.47-48,edge=front-48
 rect(left,edge,w,48,T.wall);rect(left,front-8,w,8,T.dark)
 rect(x-35,front-45,70,45,T.dark);rect(x-28,front-37,56,37,'#182136');rect(x-34,front-3,68,4,T.accent)
 for(const wx of [left+17,left+w-60]){rect(wx,front-34,43,18,T.dark);rect(wx+3,front-31,37,12,z===0||z===6?'#466f97':T.roof);rect(wx+5,front-29,30,3,T.accent)}
 const pressure=z===0||z===2,hangar=z===5,hull=z===9
 // Different exterior geometry inside the unchanged collision footprint.
 const roofPoly=pressure?[[left-e,ridge],[left+5,rear+25],[left+w*.24,rear+2],[left+w*.42,rear-5],[left+w*.68,rear-2],[left+w-5,rear+24],[left+w+e,ridge],[left+w+e,edge],[left-e,edge]]:
 hangar?[[left-e,rear+16],[x,rear-14],[left+w+e,rear+16],[left+w+e,edge],[left-e,edge]]:
 hull?[[left-e,rear+24],[left+22,rear],[left+w-22,rear],[left+w+e,rear+24],[left+w+e,edge-10],[left+w-9,edge],[left+9,edge],[left-e,edge-10]]:
 [[left-e,rear+12],[left+8,rear],[left+w-8,rear],[left+w+e,rear+12],[left+w+e,edge],[left-e,edge]]
 polygon(roofPoly,T.dark)
 polygon(roofPoly.map(([xx,yy])=>[x+(xx-x)*.96,(rear+edge)/2+(yy-(rear+edge)/2)*.94]),T.roof)
 polygon([[left-5,ridge],[left+w+5,ridge],[left+w+5,edge-5],[left-5,edge-5]],T.wall)
 const oval=(xx,yy,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(xx,yy,rx,ry,0,0,Math.PI*2);c.fill()}
 const stroke=(x1,y1,x2,y2,col,l=2)=>{c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
 const cap=(xx,yy,ww,hh)=>{
  rect(xx-2,yy-2,ww+4,hh+4,T.dark);rect(xx,yy,ww,hh,T.wall);rect(xx+3,yy+3,ww-6,hh-7,T.roof);rect(xx+4,yy+5,ww-8,3,T.light+'77')
  for(let i=8;i<ww-5;i+=9)rect(xx+i,yy+9,3,hh-15,T.dark+'aa')
 }
 const roofH=edge-rear
 if(z===0||z===2){
  // Pressure domes: raised rounded habitat canopy vs transparent glowing spore research greenhouse.
  const RY=Math.min(roofH*.34,46),RX=w*.42,cyy=rear+roofH*.43
  oval(x+4,cyy+10,RX,RY,T.dark);oval(x,cyy,RX,RY,T.roof);oval(x-3,cyy-2,RX-5,RY-6,z===0?'#697da3':'#427d85')
  oval(x-RX*.10,cyy-RY*.12,RX*.79,RY*.70,z===0?'#8297bd':'#62abb1')
  for(let k=-2;k<=2;k++){const xx=x+k*RX*.35;stroke(xx,cyy-RY*.65*Math.sqrt(1-(k/3)**2),xx,cyy+RY*.64,T.dark,3)}
  stroke(x-RX*.83,cyy+5,x+RX*.83,cyy+5,T.accent,3)
  for(const xx of [left+10,left+w-24])cap(xx,edge-31,15,19)
 }else if(z===1){
  // Freight container bays and transverse heavy-load rails.
  for(let xx=left+11;xx<left+w-34;xx+=54){cap(xx,rear+15,43,roofH*.65);rect(xx+3,rear+18,5,roofH*.54,T.accent);rect(xx+10,rear+21,13,3,T.light)}
  rect(left+12,edge-18,w-24,6,T.dark);rect(left+12,edge-16,w-24,2,T.accent)
 }else if(z===3){
  // Trussed service building for the drilling field, exposed pipe racks.
  for(let xx=left+15;xx<left+w-20;xx+=32){stroke(xx,rear+10,xx+22,ridge,T.dark,4);stroke(xx+22,rear+10,xx,ridge,T.accent,2)}
  rect(left+10,ridge-8,w-20,14,T.dark);rect(left+11,ridge-6,w-22,5,T.accent)
  for(let xx=left+14;xx<left+w-25;xx+=38)cap(xx,ridge+13,27,edge-ridge-20)
 }else if(z===4){
  // Evaporator vessels seen from above, rounded tanks, pipe manifold.
  for(let xx=left+32;xx<left+w-28;xx+=58){const tankY=rear+roofH*.39;oval(xx+4,tankY+5,25,22,T.dark);oval(xx,tankY,23,20,T.roof);oval(xx-3,tankY-2,17,14,T.wall);oval(xx-4,tankY-6,10,7,T.light);rect(xx-3,tankY,7,30,T.accent)}
  rect(left+10,ridge+6,w-20,12,T.dark);rect(left+12,ridge+8,w-24,5,T.accent)
  for(let xx=left+18;xx<left+w-20;xx+=50)cap(xx,edge-25,24,16)
 }else if(z===5){
  // Pitched corrugated lunar hangar, runway designation and maintenance strip.
  polygon([[left+7,rear+8],[x,rear-5],[left+w-7,rear+8],[left+w-7,edge-7],[x,edge-13],[left+7,edge-7]],T.roof)
  polygon([[x,rear-5],[left+w-7,rear+8],[left+w-7,edge-7],[x,edge-13]],T.wall)
  stroke(x,rear-5,x,edge-13,T.light,3)
  for(let yy=rear+17;yy<edge-8;yy+=14){stroke(left+10,yy,x,yy-8,T.dark+'88',2);stroke(x,yy-8,left+w-10,yy,T.dark+'88',2)}
  label('A-'+(variant+1),x,ridge+10,T.light,18,'center')
 }else if(z===6){
  // Sterile laboratory: multiple chilled skylights and service airlocks.
  for(let xx=left+16;xx<left+w-36;xx+=53){cap(xx,rear+10,44,roofH*.64);rect(xx+6,rear+16,31,roofH*.48,'#40697f');for(let yy=rear+18;yy<ridge+10;yy+=10)rect(xx+8,yy,27,3,T.accent+'88')}
  rect(left+10,edge-15,w-20,4,T.accent);rect(x-12,edge-29,24,18,T.dark);rect(x-8,edge-25,16,5,T.light)
 }else if(z===7){
  // Reactor hall: heavy circular cooling drums and armored busbars.
  for(let xx=left+35;xx<left+w-30;xx+=62){const drumY=rear+roofH*.42;oval(xx+3,drumY+7,28,28,T.dark);oval(xx,drumY+3,25,25,T.wall);oval(xx-2,drumY,21,21,T.roof);oval(xx-2,drumY,15,15,T.dark);for(let n=0;n<6;n++){const q=n*Math.PI/3;stroke(xx-2,drumY,xx-2+Math.cos(q)*14,drumY+Math.sin(q)*14,T.accent,3)}}
  rect(left+8,edge-27,w-16,16,T.dark);rect(left+10,edge-23,w-20,6,T.accent)
 }else if(z===8){
  // Mine processing shed, ore sorting belts and dark open vents.
  for(let xx=left+12;xx<left+w-40;xx+=60){cap(xx,rear+13,45,roofH*.55);rect(xx+7,rear+17,30,roofH*.39,T.dark);for(let i=5;i<30;i+=8)rect(xx+i,rear+20,3,roofH*.29,T.roof)}
  stroke(left+14,edge-23,left+w-14,ridge-4,T.dark,17);stroke(left+14,edge-23,left+w-14,ridge-4,T.wall,11)
  for(let xx=left+20;xx<left+w-20;xx+=19){const yy=edge-23+(ridge-4-edge+23)*(xx-left-14)/(w-28);rect(xx,yy-2,10,5,T.accent)}
 }else{
  // Orbital module: blue photovoltaic banks and articulated panel frames.
  for(const side of [-1,1]){const xx=side<0?left+12:x+12,ww=w/2-24;rect(xx-2,rear+10,ww+4,roofH-25,T.dark);rect(xx,rear+12,ww,roofH-29,'#253f71')
   for(let i=4;i<ww;i+=12)rect(xx+i,rear+14,2,roofH-33,T.roof+'9a')
   for(let yy=rear+18;yy<edge-16;yy+=13)rect(xx+2,yy,ww-4,2,'#5988b2')}
  rect(x-9,rear+5,18,roofH-10,T.roof);rect(x-4,rear+9,8,roofH-18,T.dark);rect(x-2,rear+11,4,roofH-22,T.accent)
 }
 // Hull bolts, shadow trim and alternating illuminated details integrate all facilities with the colony kit.
 for(let xx=left+10;xx<left+w-8;xx+=26){rect(xx,edge-5,4,3,T.light+'ad');rect(xx,front-8,3,2,T.accent)}
 rect(left-e,edge-2,w+e*2,4,T.accent);label(T.building,x,edge-9,T.light,11,'center')
}
