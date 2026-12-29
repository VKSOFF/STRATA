
function surface(w,h=w){let v=document.createElement('canvas');v.width=w;v.height=h;return v}
function sheet(source){
 const n=Math.floor(source.width/4),m=Math.floor(source.height/4)
 return range(16).map(i=>{
 const v=surface(n,m),c=v.getContext('2d',{willReadFrequently:true});c.drawImage(source,Math.floor((i%4)*source.width/4),Math.floor(Math.floor(i/4)*source.height/4),n,m,0,0,n,m)
 let img=c.getImageData(0,0,n,m),a=img.data,minx=n,miny=m,maxx=0,maxy=0
 for(let y=0;y<m;y++)for(let x=0;x<n;x++){
 let j=(y*n+x)*4,r=a[j],g=a[j+1],b=a[j+2]
 if(r-g>75&&b-g>75&&r>129&&b>127){a[j+3]=0;continue}
 if(r>g+50&&b>g+60){a[j+2]=g+47;a[j]=g+25}
 minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y)
 }
 c.putImageData(img,0,0);let cut=surface(maxx-minx+1,maxy-miny+1)
 cut.getContext('2d').drawImage(v,-minx,-miny);return cut
 })
}
const mint='#61ffcb',gold='#ffbb43',red='#ff585d',white='#fffcf0',ink='#090b22d9'
const WORLD_ZOOM=.87
const groundTilt=()=>expandedWorld()?.79:1
const aimHeight=()=>expandedWorld()?18:23
const mapMeters=d=>Math.round(d/(expandedWorld()?4.8:10))
let media={},actor,atlas,cv,c,w,h,cx,cy,compactCanvas=false
function canvasViewport(){
 const b=cv?.getBoundingClientRect?.(),width=b?.width||cv?.clientWidth||innerWidth,height=b?.height||cv?.clientHeight||innerHeight
 return {width:Math.max(1,width),height:Math.max(1,height)}
}
// Keep the interactive HUD in the measured safe rectangle while the decor and world fill the screen.
function safeCanvasViewport(viewport){
 const frame=cv?.getBoundingClientRect?.(),safe=$('#ui')?.getBoundingClientRect?.()
 if(!frame?.width||!safe?.width||!safe.height)return {left:0,top:0,width:viewport.width,height:viewport.height}
 return {left:safe.left-frame.left,top:safe.top-frame.top,width:safe.width,height:safe.height}
}
function rect(x,y,l,b,col){c.fillStyle=col;c.fillRect(x,y,l,b)}
function bar(x,y,l,v,col){rect(x,y,l,5,'#352f4d');rect(x,y,l*clamp(v,0,1),5,col)}
function label(str,x,y,col=white,size=12,align='left'){
 c.font='bold '+size+'px Arial';c.textAlign=align;c.lineWidth=3;c.strokeStyle='#10102e';c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)
}
// A short, content-sized interaction caption sits immediately above weapon status.
function promptLayout(text,compact,width,height,cssWidth,measure){
 const size=11,padding=7,lineHeight=13
 // Reserve enough space for both side touch rails even on the narrowest landscape.
 const rail=clamp(cssWidth*.28,200,250),scale=width/cssWidth
 const cap=compact?Math.max(90,Math.min(220,width-2*(rail+12)*scale)):300
 const limit=cap-2*padding,lines=[]
 let line=''
 for(const word of text.split(/\s+/)){
  const next=line?line+' '+word:word
  if(line&&measure(next)>limit){lines.push(line);line=word}else line=next
 }
 if(line)lines.push(line)
 const boxWidth=Math.min(cap,Math.ceil(Math.max(0,...lines.map(measure)))+2*padding)
 const boxHeight=lines.length*lineHeight+5,bottom=height-(compact?40:56)
 return {lines,size,padding,lineHeight,x:(width-boxWidth)/2,y:bottom-boxHeight,width:boxWidth,height:boxHeight}
}
function interactionCaption(text,color,compact,width,height,cssWidth){
 c.font='bold 11px Arial'
 const measure=value=>c.measureText?.(value)?.width??value.length*6
 const box=promptLayout(text,compact,width,height,cssWidth,measure)
 rect(box.x,box.y,box.width,box.height,ink)
 for(let i=0;i<box.lines.length;i++)label(box.lines[i],width/2,box.y+13+i*box.lineHeight,color,box.size,'center')
 return box
}
function circle(x,y,d,col,fill=false){
 c.beginPath();c.arc(x,y,d,0,Math.PI*2);c.fillStyle=c.strokeStyle=col;c.lineWidth=1.6;fill?c.fill():c.stroke()
}
function sprite(img,x,y,l,face=1,j=0){
 let b=l*img.height/img.width
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1)
 c.fillStyle='#140d3090';c.beginPath();c.ellipse(0,-2,l*.46,l*.12,0,0,6.3);c.fill()
 c.drawImage(img,-l/2,-b-j,l,b);c.restore()
}
function playerWidth(i,ship){
 const img=actor[i],standing=ship?64:expandedWorld()?40:53
 const height=i<=3||i===7?standing:standing*img.height/actor[0].height
 return height*img.width/img.height
}
const hasWater=zone=>v4World()?!!sectorProfiles[zone]?.wet:zone<6
const riverX=y=>v4World()&&riverConfig?riverConfig.center+riverConfig.amp*Math.sin(y*riverConfig.frequency+riverConfig.phase)+riverConfig.secondary*Math.sin(y*.0046+riverConfig.phase):expandedWorld()?2400+230*Math.sin(y*.0025)+82*Math.sin(y*.0058):1520+155*Math.sin(y*.005)
const riverWidth=()=>v4World()&&riverConfig?riverConfig.width:expandedWorld()?108:85
let bridges=[1560,3180]
const bridgeHalf=154,bridgeLane=41,bridgeRiseMax=33
function bridgeId(x,y,zone){
 return expandedWorld()&&hasWater(zone)?bridges.find(v=>Math.abs(y-v)<50&&Math.abs(x-riverX(v))<=bridgeHalf)||0:0
}
function bridgeAt(x,y,zone){return !!bridgeId(x,y,zone)}
function riverDepth(x,y,zone){
 if(!hasWater(zone))return 0;
 const d=Math.abs(x-riverX(y)),bank=riverWidth();
 return d<bank*.647?2:d<bank?1:0;
}
// Unmarked old saves occupied the old flat bridge; keep those actors on the deck.
function deckOf(o){const id=bridgeId(o.x,o.y,r?.z);return id&&(o.deck===undefined||o.deck===id)?id:0}
function actorDepth(o){return deckOf(o)?0:riverDepth(o.x,o.y,r.z)}
function deckRiseAt(x,id){return id?bridgeRiseMax*clamp((bridgeHalf-Math.abs(x-riverX(id)))/42,0,1):0}
function deckRise(o){return deckRiseAt(o.x,deckOf(o))}
function boxDeck(a){return a.deck!=null?deckOf(a):a.drop?deckOf(a):0}
function bridgePlaneClear(a,b){return Math.abs(deckRise(a)-deckRise(b))<14}
function polygon(points,color){
 c.fillStyle=color;c.beginPath();c.moveTo(points[0][0],points[0][1])
 for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1])
 c.closePath();c.fill()
}
// Procedural hill lighting and displaced ground pixels: the elevation has a broad sunny
// ridge, textured slope facets and a soft lee-side shadow. It remains walkable scenery.
const reliefLight=[[150,159,93],[177,132,108],[160,171,93],[177,145,111],[138,151,186],[136,178,180]]
const reliefTiles=new WeakMap(),reliefTextures=new WeakMap()
function reliefTexture(source){
 if(!source)return null
 if(reliefTextures.has(source))return reliefTextures.get(source)
 try{
  const v=surface(416),ctx=v.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false
  ctx.drawImage(source,0,0,416,416)
  const data=ctx.getImageData(0,0,416,416).data;reliefTextures.set(source,data);return data
 }catch{return null}
}
function reliefTint(a){
 const scale=3,w=Math.ceil(a.rx*2.7/scale),h=Math.ceil(a.ry*2.85/scale),tile=surface(w,h)
 const ctx=tile.getContext('2d'),img=ctx.createImageData(w,h),pixels=img.data
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
 function height(u,v){
  const ang=Math.atan2(v,u),d=Math.hypot(u,v)/(1+.12*Math.sin(ang*3+a.phase)+.09*Math.cos(ang*5-a.phase))
  const base=smooth(1-d)
  // Smooth double-lobed crown with fine undulations instead of a polygonal plateau.
  return Math.max(0,base*(.92+.19*Math.sin(u*4.3-v*2.2+a.phase)+.15*Math.cos(v*5.2+u)+.09*Math.sin(u*9+v*6+a.phase)))
 }
 const texture=reliefTexture(alienWorld()?alienGroundTile(Math.floor(a.x/416)*416,Math.floor(a.y/416)*416,r.z):r?.z>=6?media.steel:media.floor),light=reliefLight[a.kind],shade=[10,20,36]
 const surfaceAt=(x,y)=>{const xx=((Math.floor(x)%416)+416)%416,yy=((Math.floor(y)%416)+416)%416,k=(yy*416+xx)*4;return texture?[texture[k],texture[k+1],texture[k+2]]:null}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(i+.5-w/2)*scale/a.rx,projected=(j+.5-h/2)*scale/a.ry
  const rise=Math.min(48,a.ry*.25);let v=projected
  for(let refine=0;refine<3;refine++)v=projected+height(u,v)*rise/a.ry
  const z=height(u,v)
  // Shadow extends softly down-right beyond the mound; no hard edges or fake obstruction.
  const shadow=height(u-.16,projected-.28),shadowAlpha=.46*smooth(shadow*2.4)
  const dx=(height(u+.022,v)-height(u-.022,v))/.044,dy=(height(u,v+.022)-height(u,v-.022))/.044
  const slope=.60*dx+.80*dy,diff=clamp(slope*1.35,-1,1)
  const grain=((Math.imul(i+31,73856093)^Math.imul(j+77,19349663))>>>0)%17/16-.5
  const mask=smooth(z*5.6)
  if(mask<=0&&shadowAlpha<=0)continue
  const k=(j*w+i)*4
  if(texture){
   const wx=a.x+(i+.5-w/2)*scale,wy=a.y+(j+.5-h/2)*scale
   const ground=surfaceAt(wx+z*3,a.y+v*a.ry),dark=diff<0?Math.abs(diff):0,bright=Math.max(0,diff)
   const terrace=(1-Math.abs(Math.sin(z*12.7+Math.sin(u*8+v*5)*.8)))*dark
   const wear=smooth((terrace-.36)*2.1)*.36*smooth((z-.13)*5)
   // Texture is lifted along the profile, then lit by a consistent upper-left sun;
   // slight desaturation in shadow and warm glints on ridge keep the floor recognizable.
   for(let q=0;q<3;q++){
    const base=ground[q]*(.88+bright*.83-dark*.57)+light[q]*(.06+bright*.12)+grain*6
    const lit=base*(1-wear)+[99,84,66][q]*wear
    pixels[k+q]=Math.round(clamp(lit*(mask)+shade[q]*(1-mask),0,255))
   }
   pixels[k+3]=Math.round(255*Math.max(mask*.80,shadowAlpha*(1-mask)))
  }else{
   const color=diff>=0?light:shade
   pixels[k]=color[0];pixels[k+1]=color[1];pixels[k+2]=color[2]
   pixels[k+3]=Math.round(255*Math.max(shadowAlpha*(1-mask),Math.min(.76,(Math.abs(diff)*.62+z*.10+grain*.07)*mask)))
  }
 }
 ctx.putImageData(img,0,0)
 return tile
}
function drawRelief(a){
 let tile=reliefTiles.get(a)
 if(!tile){tile=reliefTint(a);reliefTiles.set(a,tile)}
 c.drawImage(tile,Math.round(a.x-tile.width*1.5),Math.round(a.y-tile.height*1.5),tile.width*3,tile.height*3)
}
const houseColors=[
 ['#8c6558','#714f4c','#be8970','#4e393b','#ddab7b'],
 ['#65747a','#445665','#8da1a1','#303c49','#a7bcbc'],
 ['#596750','#454c3f','#899174','#374034','#b9ac7a'],
 ['#697087','#444a68','#9699ac','#343b52','#b4cbe0']
]
function buildingFloor(b){
 if(alienWorld())return alienBuildingFloor(b,r.z)
 const {x,y,w,h,variant}=b,[wall,dim,light,dark,accent]=houseColors[variant],left=x-w/2,top=y-h/2,front=top+h
 rect(left-13,top+9,w+24,h+16,'#080c1a70')
 rect(left,top,w,h,'#343747')
 for(let i=0;i<Math.floor(h/18);i++){
  rect(left+8,top+4+i*18,w-16,16,i%2?'#484856':'#55515d')
  for(let j=left+26+(i%2)*18;j<left+w-10;j+=35)rect(j,top+5+i*18,1,14,'#323646')
 }
 rect(x-35,front-32,70,42,'#4e4b54');rect(x-34,front+4,68,6,accent)
 for(const edge of [left,left+w-10])rect(edge,top,10,h,dim)
 rect(left,top,w,12,dark);rect(left,top,w,5,light)
 if(insideBuilding(r.x,r.y,b,4)){
  rect(left+10,top+10,w-20,4,wall)
  rect(left+21,top+14,41,20,'#252d45');rect(left+22,top+13,38,5,light)
  rect(left+w-52,top+13,31,16,'#37344a');rect(left+w-51,top+12,29,4,accent)
 }
}
function buildingRoof(b){
 if(alienWorld())return alienBuildingRoof(b,r.z)
 const {x,y,w,h,variant}=b,[wall,dim,light,dark,accent]=houseColors[variant],left=x-w/2,top=y-h/2,front=top+h;
 const inside=insideBuilding(r.x,r.y,b,5)
 if(inside){
  c.globalAlpha=.52
  rect(left,front-12,w/2-36,10,dark);rect(x+36,front-12,w/2-36,10,dark)
  rect(left,front-14,w/2-36,3,light);rect(x+36,front-14,w/2-36,3,light)
  c.globalAlpha=1
  return
 }
 const e=15,ridge=top+h*.36-56,edge=front-52,rear=top-46;
 // Pitched corrugated roof with eaves, gutters, foundation, open black doorway and warm sill.
 rect(left,edge,w,52,wall)
 rect(left,front-10,w,10,dark)
 rect(x-35,front-46,70,46,dark);rect(x-28,front-42,56,40,'#151c2d')
 rect(x-36,front-48,6,48,light);rect(x+30,front-48,6,48,light)
 rect(x-35,front-2,70,4,accent)
 for(const wx of [left+24,left+w-69]){
  rect(wx,front-38,43,20,dark);rect(wx+3,front-35,37,14,'#29506a')
  rect(wx+7,front-34,23,4,'#a1a48f');rect(wx+21,front-36,3,19,dim)
 }
 polygon([[left-e,rear],[left+w+e,rear],[left+w+e,ridge],[left-e,ridge]],light);
 polygon([[left-e,ridge],[left+w+e,ridge],[left+w+e,edge],[left-e,edge]],dim);
 for(let xx=left-e+7;xx<left+w+e;xx+=13){
  rect(xx,rear+2,2,ridge-rear-1,wall);
  rect(xx,ridge+2,2,edge-ridge-1,dark);
 }
 rect(left-e,ridge-2,w+e*2,4,light);rect(left-e,edge-1,w+e*2,7,dark)
 rect(left-e,edge,w+e*2,2,light)
 label(['СКЛАД','ПОСТ','ГАРАЖ','РЕМБЛОК'][variant],x,edge-8,accent,12,'center')
}
function bridgeSupports(y){
 const x=riverX(y)
 // Shadow lies at water level; piers reach from the deck down into it.
 rect(x-bridgeHalf,y-42,bridgeHalf*2,96,'#08172b65')
 for(const xx of [x-103,x+103]){
  rect(xx-10,y-38,19,bridgeRiseMax+86,'#192a3ba8')
  rect(xx-7,y+24,13,31,'#4a4b50');rect(xx-7,y+20,4,36,'#748287')
  rect(xx-13,y+54,25,4,'#102b4780')
 }
}
function bridgeDeck(y,railOnly=false){
 const x=riverX(y),left=x-bridgeHalf,right=x+bridgeHalf
 const profile=xx=>y-deckRiseAt(xx,y)
 const fade=deckOf(r)!==y&&bridgeId(r.x,r.y,r.z)===y?.32:1
 c.save();c.globalAlpha=fade
 const bands=[left,left+42,right-42,right]
 for(let i=0;i<bands.length-1;i++){
  const a=bands[i],b=bands[i+1],ya=profile(a),yb=profile(b)
  if(!railOnly){
   polygon([[a,ya-47],[b,yb-47],[b,yb+47],[a,ya+47]],'#64605c')
   polygon([[a,ya+43],[b,yb+43],[b,yb+55],[a,ya+55]],'#2a3545')
   for(let xx=a+2;xx<b;xx+=10){
    const zz=Math.min(b,xx+9),yy=profile(xx),end=profile(zz)
    polygon([[xx,yy-43],[zz,end-43],[zz,end+43],[xx,yy+43]],'#81786a')
    polygon([[xx,yy-41],[zz,end-41],[zz,end-38],[xx,yy-38]],'#a49a85')
   }
  }
  // Rear railing behind occupants and front railing in its own foreground pass.
  const side=railOnly?42:-42
  polygon([[a,ya+side-7],[b,yb+side-7],[b,yb+side-11],[a,ya+side-11]],'#a8b2a7')
  for(let xx=a+2;xx<b;xx+=20)rect(xx-2,profile(xx)+side-13,5,16,'#4d5862')
 }
 c.restore()
}
function waterRipples(x,y,width,t,phase=0){
 const pulse=Math.sin(t*5+phase),span=width*.46;
 rect(x-span-5-pulse*2,y+2,span*.7,1.6,'#a4ffffa0');
 rect(x+span*.34+pulse*2,y+2,span*.7,1.6,'#a4ffffa0');
 rect(x-span*.52+pulse*3,y+6,span,1.4,'#589bbccc');
}
function crouchWalk(o,t){
 const torso=actor[4],width=playerWidth(4,view==='ship'),height=width*torso.height/torso.width;
 const step=actor[[1,2,1,3][t*8&3]],phase=Math.sin(t*8*1.57),sy=Math.floor(step.height*.60);
 const upper=Math.floor(torso.height*.67),bodyH=height*upper/torso.height;
 c.save();c.translate(Math.round(o.x),Math.round(o.y));c.scale(o.face||1,1);
 c.fillStyle='#140d3090';c.beginPath();c.ellipse(0,-2,width*.46,width*.12,0,0,6.3);c.fill();
 // Actual walking-frame legs under the low torso, keeping the knees bent and the silhouette short.
 const legWidth=playerWidth([1,2,1,3][t*8&3],view==='ship')*.82;
 c.drawImage(step,0,sy,step.width,step.height-sy,-legWidth/2,-height+bodyH-1,legWidth,height-bodyH+1);
 c.drawImage(torso,0,0,torso.width,upper,-width/2,-height+Math.abs(phase)*1.3,width,bodyH);
 c.restore();
}
function swimmingPlayer(o,t,depth){
 const armed=gun(weaponId(o),o.g).clip>0,img=actor[armed?0:7],width=playerWidth(armed?0:7,false),
 fraction=depth===2?.46:.60,sourceH=Math.max(1,Math.round(img.height*fraction)),height=width*sourceH/img.width;
 const phase=o.moving?Math.sin(t*8):Math.sin(t*2.7),bob=phase*(o.moving?1.6:.8);
 c.save();c.translate(Math.round(o.x),Math.round(o.y));c.scale(o.face||1,1);
 c.drawImage(img,0,0,img.width,sourceH,-width/2,-height+bob,width,height);
 // Alternating pixel splash strokes make the paddling cycle visible without exposing the legs.
 if(o.moving){
  rect(-width*.42+phase*5,-3,width*.24,3,'#e28b54');
  rect(width*.2-phase*5,-4,width*.19,2,'#ac6444');
  rect(-width*.54-phase*4,1,width*.24,2,'#b1ebdf');
  rect(width*.23+phase*4,-1,width*.27,2,'#9bded8');
 }
 c.restore();waterRipples(o.x,o.y,width,t);
}
// Appearance is a pure coordinate hash, independent of item generation and save state.
const crateNames=['Медшкаф','Шкафчик','Инструментальный кейс','Технический ящик','Дорожная сумка','Патронный ящик','Деревянный ящик','Контейнер-бочка','Грузовая связка','Электронный блок']
const crateWidths=[20,22,28,30,29,27,30,24,30,28]
const crateCache=new Map()
function boxHash(o){return (Math.imul(Math.round(o.x*16),0x9e3779b1)^Math.imul(Math.round(o.y*16),0x85ebca6b)^Math.imul(o.k||0,0xc2b2ae35)^Math.imul(r?.mapSeed||0,0x27d4eb2d))>>>0}
function crateStyle(o){const hash=boxHash(o);return (hash^(hash>>>16))>>>0}
function crateVariant(o){return crateStyle(o)%crateNames.length}
function ordinaryBoxWidth(o){return o?crateWidths[crateVariant(o)]:29}
function crateArt(i){
 if(crateCache.has(i))return crateCache.get(i)
 const sizes=[[22,36],[23,40],[34,21],[34,26],[34,22],[31,20],[34,30],[25,32],[35,24],[32,29]]
 const [w,h]=sizes[i],img=surface(w,h),g=img.getContext('2d'),out='#20192c'
 function r(x,y,a,b,col){g.fillStyle=col;g.fillRect(x,y,a,b)}
 function shell(top,front,side,hi){
  // Square pixels, chamfered top and right side; silhouette ends at the ground.
  r(6,0,w-10,2,out);r(2,2,w-3,3,out);r(0,5,w-1,h-8,out);r(2,h-3,w-4,2,out)
  r(6,1,w-11,2,hi);r(4,3,w-8,3,top);r(2,6,w-8,h-8,front)
  r(w-6,5,4,h-8,side);r(w-7,6,1,h-9,out);r(3,6,w-12,1,hi)
  r(2,h-3,w-9,1,side);r(4,h-2,3,2,out);r(w-10,h-2,3,2,out)
  // Scuffs and rivets are painted into the pixel sheet, not separate scene objects.
  for(const [x,y] of [[4,8],[w-10,8],[4,h-5],[w-10,h-5]])r(x,y,1,1,hi)
  r(5,h-5,2,1,side);r(w-12,10,3,1,side)
 }
 switch(i){
 case 0: // Field medical cabinet, cross and recessed drawer.
  shell('#d0d5c9','#859a91','#4b5a68','#edf4d8')
  r(5,9,10,15,'#afc6b6');r(9,12,4,9,'#a93248');r(6,15,10,3,'#a93248');r(5,25,11,7,'#46696f');r(8,27,6,2,'#d9e3ca');break
 case 1: // Vertical steel locker, stepped vents and latch.
  shell('#8291a3','#52677c','#323d55','#b6c3ca')
  r(5,9,12,26,'#354558');r(6,10,10,24,'#64798b');for(let y=12;y<21;y+=3)r(7,y,8,1,'#243047')
  r(14,24,2,6,'#bbc3b6');r(5,35,12,1,'#222b42');break
 case 2: // Hard-shell tool case, top handle and steel corner locks.
  shell('#839398','#364f65','#283444','#b2b6aa');r(13,0,9,4,out);r(15,1,5,2,'#bec3bf')
  r(4,10,24,2,out);r(7,8,4,7,'#dcb86d');r(23,8,4,7,'#dcb86d');r(5,15,22,2,'#6b8795');break
 case 3: // Broad ribbed equipment crate.
  shell('#b68a50','#86643a','#473d36','#eedca2');r(3,10,25,2,'#503a2b')
  for(let x=6;x<28;x+=7){r(x,8,3,15,'#403935');r(x,8,1,14,'#bd9863')}
  r(13,9,7,5,'#4e4e53');r(15,10,3,2,'#bdb9ac');break
 case 4: // Soft duffel with rounded edges, canvas folds and straps.
  r(8,0,19,3,out);r(10,1,15,2,'#829474');r(5,3,26,4,out);r(1,7,32,12,out);r(4,19,26,3,out)
  r(7,4,22,4,'#84936f');r(3,8,28,10,'#4b6352');r(6,18,23,2,'#36443f')
  r(10,4,4,15,'#b69a69');r(22,4,4,15,'#b69a69');r(13,7,10,3,'#202e31');r(15,7,6,1,'#d2c49b')
  r(5,10,6,1,'#8ea68b');r(27,11,3,5,'#304743');break
 case 5: // Military latch box, olive plating, orange warning strip.
  shell('#84936c','#536d4c','#314339','#bec294');r(3,8,23,2,'#182c2c');r(11,10,9,7,'#344e42')
  r(13,11,5,4,'#c0bb8f');r(5,14,5,3,'#dcb671');r(24,7,2,9,'#929b74');break
 case 6: // Rough timber crate and diagonal brace.
  shell('#bc986b','#856040','#4e3729','#f0c894');for(let y=9;y<27;y+=5)r(3,y,25,1,'#3c2928')
  for(let y=8;y<27;y++){const x=6+Math.floor((y-8)*.86);r(x,y,4,1,'#b18a5d')}
  r(4,7,3,20,'#bd9b71');r(25,7,3,20,'#bd9b71');r(7,8,2,2,out);r(23,24,2,2,out);break
 case 7: // Salvage drum with rolled shoulders, metal bands and hazard plate.
  r(6,0,13,3,out);r(7,1,11,2,'#829498');r(2,3,21,26,out);r(5,29,15,3,out);r(5,3,15,5,'#92a0a4')
  r(4,8,16,20,'#866255');r(20,8,1,20,'#493943');for(let y of [10,23]){r(3,y,19,3,'#b1b1ad');r(3,y+2,19,1,'#4f4e57')}
  r(8,15,9,6,'#dcb775');r(11,16,3,4,'#4c4654');break
 case 8: // Strapped small parcels gathered as one stash.
  r(1,7,17,17,out);r(17,0,17,24,out);r(3,9,13,13,'#937457');r(19,2,13,20,'#78929a')
  r(3,9,13,3,'#c9a578');r(19,2,13,3,'#c0c4ae');r(9,9,4,13,'#353f50');r(24,2,4,20,'#354756')
  r(3,17,29,2,'#4d555b');r(20,6,3,3,'#e1c995');break
 case 9: // Radio/electronics enclosure, glowing status marks and vents.
  shell('#718f9e','#49657f','#28384c','#adc2c8');r(6,9,19,10,'#273347');r(7,10,12,7,'#204149')
  r(9,12,8,2,'#73cdc0');r(21,11,2,2,'#e9b86b');for(let y=21;y<27;y+=2)r(5,y,17,1,'#243748');break
 }
 crateCache.set(i,img);return img
}
function drawCrate(o,x,y,width,t,depth){
 const img=crateArt(crateVariant(o)),hash=crateStyle(o),flip=hash&256?-1:1,angle=Number.isFinite(o.lean)?clamp(o.lean,-.16,.16)*flip:((hash>>>10)%5-2)*.034
 if(depth)return waterContainer(img,x,y,width,t,depth)
 const h=width*img.height/img.width
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip,1)
 c.fillStyle='#140d3090';c.beginPath();c.ellipse(0,-2,width*.46,width*.12,0,0,6.3);c.fill()
 c.rotate(angle);c.drawImage(img,-width/2,-h-Math.abs(Math.sin(angle))*width*.5,width,h);c.restore()
}
function boxEmergence(depth){return depth===2?.15:depth===1?.25:1}
function waterContainer(img,x,y,width,t,depth){
 const sourceH=Math.max(1,Math.round(img.height*boxEmergence(depth))),height=width*sourceH/img.width;
 const phase=t*2.9+x*.011+y*.017,roll=depth===2?Math.sin(phase)*.045:0,bob=depth===2?Math.cos(phase)*.8:0;
 c.save();c.translate(Math.round(x),Math.round(y)+bob);c.rotate(roll);
 c.drawImage(img,0,0,img.width,sourceH,-width/2,-height,width,height);
 c.restore();waterRipples(x,y,width,t,x);
}
// Keep each original movement frame whole (helmet, backpack, hips and legs all
// belong to the same pose). Replace only the weapon/aimed forearm with a free arm.
let bareFrames
const barePoses=[
 // Pixel-space weapon contour below the visor; arm starts inside existing sleeve.
 {mask:[[27,15],[33,15],[33,11],[50,11],[50,27],[26,27],[26,22]],arm:[[21,20],[23,26],[20,30]]},
 {mask:[[25,15],[32,15],[32,11],[49,11],[49,26],[24,26],[24,22]],arm:[[20,19],[24,26],[28,24]]},
 {mask:[[32,15],[39,15],[39,11],[58,11],[58,27],[31,27],[31,22]],arm:[[27,20],[32,25],[36,21]]},
 {mask:[[29,15],[37,15],[37,11],[55,11],[55,27],[28,27],[28,22]],arm:[[25,20],[30,25],[34,24]]},
 {mask:[[33,15],[44,15],[44,11],[57,11],[57,26],[33,26],[33,21]],arm:[[27,20],[31,25],[34,24]]},
 {mask:[[26,15],[33,15],[33,11],[52,11],[52,26],[25,26],[25,22]],arm:[[22,20],[26,26],[30,24]]}
]
function bareArm(ctx,points){
 // Square pixel stamps, avoiding interpolated edges on the hand.
 function stroke(col,thick,from,to){
  ctx.fillStyle=col
  const n=Math.max(Math.abs(to[0]-from[0]),Math.abs(to[1]-from[1]),1)
  for(let i=0;i<=n;i++)ctx.fillRect(Math.round(from[0]+(to[0]-from[0])*i/n)-Math.floor(thick/2),Math.round(from[1]+(to[1]-from[1])*i/n)-Math.floor(thick/2),thick,thick)
 }
 stroke('#211827',6,points[0],points[1]);stroke('#211827',5,points[1],points[2])
 stroke('#ab4434',4,points[0],points[1]);stroke('#b14e34',3,points[1],points[2])
 stroke('#e46e3b',2,points[0],points[1])
 const end=points[2];ctx.fillStyle='#211827';ctx.fillRect(end[0]-2,end[1]-2,5,5)
 ctx.fillStyle='#59414b';ctx.fillRect(end[0]-1,end[1]-1,3,3)
}
function makeBareFrames(){
 return barePoses.map((pose,j)=>{
  const src=actor[j+1],f=surface(Math.round(src.width/4),Math.round(src.height/4)),ctx=f.getContext('2d')
  ctx.imageSmoothingEnabled=false;ctx.drawImage(src,0,0,f.width,f.height)
  ctx.save();ctx.beginPath();pose.mask.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.clearRect(0,0,f.width,f.height);ctx.restore()
  bareArm(ctx,pose.arm)
  // Centre on pelvis, not the erased muzzle; avoid sideways sprite jumps.
  const pivot=[23,21,28,25,27,22][j],pixels=ctx.getImageData(0,0,f.width,f.height).data
  let half=1
  for(let y=0;y<f.height;y++)for(let x=0;x<f.width;x++)if(pixels[(y*f.width+x)*4+3]>16)half=Math.max(half,Math.abs(x-pivot)+1)
  const centered=surface(2*half,f.height),gc=centered.getContext('2d')
  gc.imageSmoothingEnabled=false;gc.drawImage(f,half-pivot,0)
  return centered
 })
}
function unarmedPlayer(o,t,ship,id){
 const idle=actor[7],standing=playerWidth(7,ship)*idle.height/idle.width
 if(!o.moving&&!o.low&&!o.jump&&!o.roll){sprite(idle,o.x,o.y,playerWidth(7,ship),o.face||1);return}
 const index=o.roll?5:o.jump?6:o.low?(o.moving?[4,2,4,1][t*8&3]:4):[1,2,1,3][t*11&3]
 const frame=bareFrames[index-1],height=standing*(o.low?.84:o.roll?.82:o.jump?.95:1)
 const bob=o.moving&&!o.roll&&!o.jump?Math.sin(t*11*Math.PI)*.65:0
 sprite(frame,o.x,o.y,height*frame.width/frame.height,o.face||1,(o.jump?Math.sin(o.jump*5.236)*37:0)+bob)
}
function meleeInHand(o,id,ship){
 if(id==null||D[id]?.k!=='melee')return
 const scale=playerWidth(7,ship)/actor[7].width*actor[7].height/40
 c.save();c.translate(Math.round(o.x),Math.round(o.y));c.scale((o.face||1)*scale,scale);
 // Pixel silhouette: dark handle, metal head (or blade), no firearm.
 rect(7,-14,3,14,'#291e2a');rect(8,-13,1,12,'#ba8260')
 if([39,43].includes(id)){rect(7,-23,4,10,'#81b5be');rect(8,-25,2,3,'#d7e5df')}
 else if([40,41,44].includes(id)){rect(4,-17,11,4,'#4e596f');rect(4,-18,10,2,'#acbbc8')}
 else {rect(7,-20,4,9,'#7b8496');rect(8,-22,4,3,'#aab3bb')}
 c.restore()
}
function player(o,t,anchored=false){
 const depth=view==='raid'?actorDepth(o):0;
 const ship=view==='ship',id=ship?null:weaponId(o),armed=gun(id,o.g).clip>0;
 let i=o.roll?5:o.jump?6:o.low?4:o.moving?[1,2,1,3][t*11&3]:armed?0:7;
 if(anchored)o={...o,x:0,y:0};
 if(o.hide)c.globalAlpha=.6;
 if(depth&&!o.jump)swimmingPlayer(o,t,depth);
 else if(!armed){unarmedPlayer(o,t,ship,id);meleeInHand(o,id,ship)}
 else if(i===4&&o.moving)crouchWalk(o,t);
 else sprite(actor[i],o.x,o.y,playerWidth(i,view==='ship'),o.face,o.jump?Math.sin(o.jump*5.236)*37:0);
 c.globalAlpha=1;
 if(armed&&o.flash)circle(o.x+o.face*29,o.y-(depth&&!o.jump?13:29),6,gold,true);
}
const mapColors={pilot:'#fffdef',base:mint,gate:'#d7a6ff',signal:gold,building:'#dfb78a',loot:'#89e4ff',enemy:'#ff646d'}
function mapIcon(kind,x,y,size,dir=0){
 c.save();c.translate(x,y)
 const color=mapColors[kind],s=size,dark='#101c2c',poly=(pts,col)=>polygon(pts.map(([x,y])=>[x*s,y*s]),col)
 if(kind==='pilot'){
  c.rotate(dir);poly([[1.32,0],[-.91,-.76],[-.55,0],[-.91,.76]],dark)
  poly([[1,0],[-.75,-.53],[-.35,0],[-.75,.53]],color)
 }else if(kind==='base'){
  circle(0,0,s,dark,true);circle(0,0,s*.89,color)
  poly([[0,-.7],[.55,.47],[0,.2],[-.55,.47]],color)
 }else if(kind==='gate'){
  rect(-s,-s,s*2,s*2,dark);rect(-s*.81,-s*.81,s*1.62,s*1.62,color);rect(-s*.46,-s*.34,s*.92,s*1.15,dark)
 }else if(kind==='signal'){
  poly([[0,-1.15],[1.15,0],[0,1.15],[-1.15,0]],dark);poly([[0,-.87],[.87,0],[0,.87],[-.87,0]],color)
  rect(-s*.16,-s*.2,s*.32,s*.67,dark)
 }else if(kind==='building'){
  poly([[-1,-.15],[0,-1],[1,-.15],[.8,-.15],[.8,.85],[-.8,.85],[-.8,-.15]],dark)
  poly([[-.83,-.18],[0,-.79],[.83,-.18],[.65,-.18],[.65,.64],[-.65,.64],[-.65,-.18]],color)
 }else if(kind==='loot'){
  rect(-s,-s*.68,s*2,s*1.42,dark);rect(-s*.82,-s*.52,s*1.64,s*1.08,color);rect(-s*.82,-s*.13,s*1.64,s*.2,dark);rect(-s*.15,-s*.13,s*.3,s*.43,dark)
 }else{
  poly([[-.86,-.6],[-.6,-.86],[0,-.29],[.6,-.86],[.86,-.6],[.29,0],[.86,.6],[.6,.86],[0,.29],[-.6,.86],[-.86,.6],[-.29,0]],color)
 }
 c.restore()
}
function mapHUD(){
 const portrait=h>w,wide=h<330,ratio=H/W
 const legendHeight=portrait?68:48,sideWidth=wide?115:0
 if(big)rect(0,0,w,h,'#090d20e0')
 const a=big?Math.min(w*.82,Math.max(28,h-24-(wide?0:legendHeight))/ratio):compactCanvas?Math.min(96,Math.max(62,h*.28)):portrait?166:156,b=a*ratio
 const x=big?(w-a-sideWidth)/2:w-a-13,y=big?Math.max(12,(h-b-(wide?0:legendHeight))/2):compactCanvas?7:14
 rect(x-3,y-3,a+6,b+6,ink);rect(x,y,a,b,'#224150');c.save();c.translate(x,y)
 for(let i=1;i<6;i++){rect(a*i/6,0,1,b,'#ffffff14');rect(0,b*i/6,a,1,'#ffffff14')}
 const icon=(o,kind,size)=>mapIcon(kind,a*o.x/W,b*o.y/H,size)
 if(hasWater(r.z))for(let y=0;y<H;y+=20)circle(a*riverX(y)/W,b*y/H,a*riverWidth()/W,'#44789b',true)
 if(expandedWorld()&&hasWater(r.z))for(const y of bridges)rect(a*(riverX(y)-bridgeHalf)/W,b*y/H-1,a*bridgeHalf*2/W,2,'#b1aa94')
 for(const o of buildings)icon(o,'building',big?5:compactCanvas?2.3:3)
 for(const o of r.boxes)if(o.k!==15&&o.mapSeen)icon(o,'loot',big?4:compactCanvas?1.9:2.6)
 for(const e of r.foes)if(e.hp>0&&(perk(13)||dist(r,e)<(hot(20)?480:244)||e.k>=4))icon(e,'enemy',e.k>=4?(big?6:compactCanvas?3:4):big?4:compactCanvas?2.2:2.8)
 icon(home,'base',big?8:compactCanvas?3.7:5);icon(secret,'gate',big?7:compactCanvas?3:4);if(!r.log)icon(signal,'signal',big?7:compactCanvas?3:4)
 const v=mouse.on?aimVector(mouse.clientX,mouse.clientY):null,dir=v&&(v.x||v.y)?Math.atan2(v.y,v.x):Math.atan2(0,r.face||1)
 mapIcon('pilot',a*r.x/W,b*r.y/H,big?8:compactCanvas?4.7:5.8,dir)
 c.restore()
 if(big){
  const entries=[['pilot','Вы'],['base','База'],['gate','Шлюз'],['signal','Сигнал'],['building','Здание'],['loot','Тайник'],['enemy','Враг']]
  const cols=wide?1:4,cell=wide?100:portrait?119:85,font=portrait?18:12,row=wide?14:portrait?28:20,width=cols*cell
  const rows=Math.ceil(entries.length/cols),ly=wide?Math.max(6,y+(b-row*rows)/2):y+b+7,lx=wide?x+a+12:(w-width)/2
  rect(lx-4,ly-3,width+8,row*rows+5,ink)
  for(let i=0;i<entries.length;i++){
   const ux=lx+(i%cols)*cell+9,uy=ly+row*(Math.floor(i/cols)+.5)
   mapIcon(entries[i][0],ux,uy,portrait?7:5)
   label(entries[i][1],ux+12,uy+font*.33,mapColors[entries[i][0]],font)
  }
 }
}
// Decorative border only: terrain and movement bounds are unchanged.
// Pixel tiles share world-space noise, so adjacent tiles have no seams or moving screen-space bands.
const edgeScale=4,edgeTile=256,edgeDepth=150,edgeCache=new Map()
const edgePalettes=[
 [[15,29,43],[45,74,83],[93,123,132]],[[29,26,43],[79,61,73],[137,112,113]],
 [[14,35,34],[42,78,61],[91,126,104]],[[32,29,40],[89,67,65],[148,115,98]],
 [[24,25,48],[62,56,94],[115,105,145]],[[25,41,58],[67,100,124],[138,171,182]],
 [[14,31,42],[48,77,91],[101,137,148]],[[32,29,37],[82,61,61],[149,106,91]],
 [[15,19,40],[47,50,82],[113,119,154]],[[16,28,58],[55,75,120],[112,145,194]]
]
const edgeHash=(x,y,n=0)=>((Math.imul(x+279,374761393)^Math.imul(y+937,668265263)^Math.imul(n+39,1274126177))>>>0)
function edgeRand(x,y,n=0){let a=edgeHash(x,y,n);a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296}
const edgeSmooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)}
function edgeNoise(x,y,scale,n){
 const x0=Math.floor(x/scale),y0=Math.floor(y/scale),u=edgeSmooth(x/scale-x0),v=edgeSmooth(y/scale-y0)
 const a=edgeRand(x0,y0,n)*(1-u)+edgeRand(x0+1,y0,n)*u
 const b=edgeRand(x0,y0+1,n)*(1-u)+edgeRand(x0+1,y0+1,n)*u
 return a*(1-v)+b*v
}
const edgeDistance=(x,y)=>Math.min(x-40,y-40,W-40-x,H-40-y)
function edgeCloud(x,y){
 return .55*edgeNoise(x,y,170,11)+.28*edgeNoise(x,y,68,17)+.17*edgeNoise(x,y,25,31)
}
function edgeColor(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t))}
function edgeSilhouette(ctx,x,y,width,height,col,forest,seed){
 ctx.fillStyle=col
 if(forest==='fungus'){
  ctx.fillRect(Math.round(x-1),Math.round(y-height*.76),3,Math.round(height*.76))
  ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y-height*.78),Math.max(1,width*.55),Math.max(1,height*.15),0,0,Math.PI*2);ctx.fill()
 }else if(forest){
  // Stepped, asymmetric conifers; crown and ground contact belong to the same silhouette.
  const k=Math.round(width/2),lean=Math.floor((seed-.5)*width*.36)
  const verts=[[x-1,y],[x-1,y-height*.13],[x-k,y-height*.13],[x-k*.48,y-height*.45],[x-k*.77,y-height*.45],[x-k*.29,y-height*.69],[x-k*.49,y-height*.69],[x+lean,y-height],[x+k*.47,y-height*.69],[x+k*.28,y-height*.69],[x+k*.84,y-height*.43],[x+k*.47,y-height*.43],[x+k,y-height*.13],[x+1,y-height*.13],[x+1,y]]
  ctx.beginPath();for(let i=0;i<verts.length;i++){const [vx,vy]=verts[i].map(Math.round);i?ctx.lineTo(vx,vy):ctx.moveTo(vx,vy)}ctx.closePath();ctx.fill()
 }else{
  ctx.beginPath();ctx.moveTo(Math.round(x-width*.5),y);ctx.lineTo(Math.round(x-width*.29),Math.round(y-height*.57));ctx.lineTo(Math.round(x+width*(seed-.5)*.24),Math.round(y-height));ctx.lineTo(Math.round(x+width*.29),Math.round(y-height*.67));ctx.lineTo(Math.round(x+width*.54),y);ctx.closePath();ctx.fill()
 }
}
function makeEdgeTile(tx,ty,zone){
 const n=edgeTile/edgeScale,tile=surface(n),ctx=tile.getContext('2d'),[deep,mid,light]=edgePalettes[zone],forest=alienWorld()?(zone===2?'fungus':false):zone<6
 ctx.imageSmoothingEnabled=false
 const mask=ctx.createImageData(n,n),base=ctx.createImageData(n,n),fog=ctx.createImageData(n,n)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=tx+(i+.5)*edgeScale,y=ty+(j+.5)*edgeScale,d=edgeDistance(x,y),cloud=edgeCloud(x,y)
  const rough=(cloud-.5)*90
  const depth=-d+rough,band=edgeSmooth((depth+85)/175),outside=edgeSmooth((depth+15)/130)
  const tone=edgeColor(deep,mid,.13+.47*cloud+.23*edgeSmooth((depth+55)/155))
  const k=(j*n+i)*4
  // Ground transitions from transparent at the inner edge to opaque distant blue-green shadow.
  base.data.set([...tone,Math.round(255*Math.max(band*.92,edgeSmooth((depth-5)/180)))],k)
  // Volumetric pockets use anisotropic horizontal flow and broken strands, not vertical strips.
  const stream=edgeNoise(x*1.03,y*2.7,170,43)*.67+edgeNoise(x,y*2.2,54,51)*.33
  const veil=edgeSmooth((stream+.52*cloud-.45)/.65)
  const lightMix=edgeColor(mid,light,.4+cloud*.45)
  const wisps=band*(.12+.32*veil)*(.7+.3*outside)
  fog.data.set([...lightMix,Math.round(wisps*255)],k)
  // No decorative trunks in walkable ground, not even where the fog is uneven.
  mask.data[k+3]=Math.round(255*edgeSmooth((-d-4)/31))
 }
 ctx.putImageData(base,0,0)
 const silhouettes=surface(n),sc=silhouettes.getContext('2d');sc.imageSmoothingEnabled=false
 // Two staggered layers share global deterministic anchors; distant pale shapes behind close dark forms.
 for(const layer of [0,1]){
  const spacing=layer?71:51
  const startX=Math.floor((tx-110)/spacing),endX=Math.ceil((tx+edgeTile+110)/spacing)
  const startY=Math.floor((ty-30)/spacing),endY=Math.ceil((ty+edgeTile+190)/spacing)
  for(let gy=startY;gy<=endY;gy++)for(let gx=startX;gx<=endX;gx++){
   const x=gx*spacing+edgeRand(gx,gy,5+layer)*spacing,y=gy*spacing+edgeRand(gx,gy,8+layer)*spacing,d=edgeDistance(x,y)
   if(d>-(layer?48:155)||d<-(layer?360:740))continue
   const seed=edgeRand(gx,gy,57+layer),height=(layer?112:78)*(0.73+.65*seed),width=height*(forest?.61:.82)
   const color=edgeColor(deep,mid,layer?.16+.24*seed:.73+.18*seed)
   sc.globalAlpha=layer?.72:.55
   edgeSilhouette(sc,Math.round((x-tx)/edgeScale),Math.round((y-ty)/edgeScale),width/edgeScale,height/edgeScale,'rgb('+color.join(',')+')',forest,seed)
  }
 }
 sc.globalAlpha=1
 const maskTile=surface(n);maskTile.getContext('2d').putImageData(mask,0,0)
 sc.globalCompositeOperation='destination-in';sc.drawImage(maskTile,0,0)
 ctx.drawImage(silhouettes,0,0)
 const fogTile=surface(n);fogTile.getContext('2d').putImageData(fog,0,0);ctx.drawImage(fogTile,0,0)
 return tile
}
let edgeView
function drawWorldEdge(x,y,width,height,zone){
 if(x>=40+edgeDepth&&y>=40+edgeDepth&&x+width<=W-40-edgeDepth&&y+height<=H-40-edgeDepth)return
 const x0=Math.floor(x/edgeTile)*edgeTile,y0=Math.floor(y/edgeTile)*edgeTile
 const x1=Math.ceil((x+width)/edgeTile)*edgeTile,y1=Math.ceil((y+height)/edgeTile)*edgeTile
 const key=W+':'+H+':'+zone+':'+[x0,y0,x1,y1].join(':')+':'+(alienWorld()?4:3)
 if(edgeView?.key!==key){
  // Stitch at native resolution before transforming: no fractional-pixel gaps between scaled tiles.
  const canvas=surface((x1-x0)/edgeScale,(y1-y0)/edgeScale),ctx=canvas.getContext('2d')
  ctx.imageSmoothingEnabled=false
  for(let tx=x0;tx<x1;tx+=edgeTile)for(let ty=y0;ty<y1;ty+=edgeTile){
   if(tx>=40+edgeDepth&&ty>=40+edgeDepth&&tx+edgeTile<=W-40-edgeDepth&&ty+edgeTile<=H-40-edgeDepth)continue
   const tileKey=W+':'+H+':'+zone+':'+tx+':'+ty+':'+(alienWorld()?4:3)
   let tile=edgeCache.get(tileKey)
   if(!tile){tile=makeEdgeTile(tx,ty,zone);edgeCache.set(tileKey,tile);if(edgeCache.size>100)edgeCache.delete(edgeCache.keys().next().value)}
   ctx.drawImage(tile,(tx-x0)/edgeScale,(ty-y0)/edgeScale)
  }
  edgeView={key,canvas}
 }
 c.drawImage(edgeView.canvas,x0,y0,x1-x0,y1-y0)
}
function paint(t){
 if(view==='main')return
 const viewport=canvasViewport(),safe=safeCanvasViewport(viewport);w=Math.max(820,Math.round(820*viewport.width/safe.width));h=Math.max(1,Math.round(w*viewport.height/viewport.width))
 compactCanvas=viewport.width>viewport.height&&(viewport.height<=520||defaultScreenControls())

 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 c.imageSmoothingEnabled=false;c.clearRect(0,0,w,h)
 if(view==='ship'){c.save();c.scale(w/820,h/461);player(hero,t);c.restore();return}
 const tilt=groundTilt(),visibleW=w/WORLD_ZOOM,visibleH=h/WORLD_ZOOM/tilt
 cx=r.x-visibleW/2;cy=r.y-deckRise(r)-visibleH/2;c.save();c.scale(WORLD_ZOOM,WORLD_ZOOM*tilt);c.translate(-cx,-cy)
 for(let x=Math.floor(cx/416)*416;x<cx+visibleW;x+=416)for(let y=Math.floor(cy/416)*416;y<cy+visibleH;y+=416)c.drawImage(alienWorld()?alienGroundTile(x,y,r.z):r.z>=6?media.steel:media.floor,x,y,416,416)
 if(!alienWorld())rect(cx,cy,visibleW,visibleH,['#18224422','#50263244','#0b471b33','#b2542044','#43197544','#729fc433','#0a404d55','#b62d1144','#100c2466','#3349a144'][r.z])
 for(const a of relief)if((!alienWorld()||![6,7,9].includes(r.z))&&Math.abs(a.x-r.x)<visibleW/2+a.rx&&Math.abs(a.y-r.y)<visibleH/2+a.ry+30)drawRelief(a)
 if(alienWorld())drawAlienRoutes(cx,cy,visibleW,visibleH,r.z)
 if(hasWater(r.z))for(let y=Math.floor(cy/4)*4;y<cy+visibleH;y+=4){const x=riverX(y),bank=riverWidth(),water=alienWorld()?alienTheme(r.z).water:['#afe0da','#3b7192','#234b8c'];rect(x-bank-5,y,bank*2+10,4,water[0]+'99');rect(x-bank,y,bank*2,4,water[1]+'eb');rect(x-bank*.647,y,bank*1.294,4,water[2]+'db');rect(x+bank*.76*Math.sin(t*2+y*23),y,11,1,water[0]+'77')}
 const visibleBridges=expandedWorld()&&hasWater(r.z)?bridges.filter(y=>Math.abs(y-r.y)<visibleH/2+100):[]

 for(const y of visibleBridges)bridgeSupports(y)
 drawWorldEdge(cx,cy,visibleW,visibleH,r.z)
 const visibleBuilding=buildings.filter(a=>Math.abs(a.x-r.x)<visibleW/2+a.w/2+25&&Math.abs(a.y-r.y)<visibleH/2+a.h/2+130)
 for(const b of visibleBuilding)buildingFloor(b)
 const upright=(x,y,draw)=>{c.save();c.translate(x,y);c.scale(1,1/tilt);draw();c.restore()}
 for(let a of [home,secret]){
  circle(a.x,a.y,a===home?115:105,mint);
  upright(a.x,a.y,()=>{sprite(atlas[a===home?8:10],0,10,165);label(a===home?'▲ ВЗЛЁТ':'▲ ШЛЮЗ',0,-128,mint,12,'center')})
 }
 let rows=[...scene,...visibleBuilding,...r.boxes.filter(a=>a.k!==15||!a.taken),...r.foes,r].filter(a=>Math.abs(a.x-r.x)<visibleW/2+230&&Math.abs(a.y-r.y)<visibleH/2+295).sort((a,b)=>(a.h?a.y+a.h/2:a.y)-(b.h?b.y+b.h/2:b.y))
 const drawRow=a=>{
  const {x,y,k}=a
  if(a.h){buildingRoof(a);return}
  upright(x,y-(a.hp!=null||a===r?deckRise(a):a.w?0:deckRiseAt(x,boxDeck(a))),()=>{
   if(a===r){player(a,r.t,true);return}
   if(a.hp!=null){
    const boss=k>=4,l=boss?101:expandedWorld()?42:50
    if(a.flash>0)c.globalAlpha=.6
    const depth=actorDepth(a),img=actor[8+k]
    let head=l*img.height/img.width
    if(depth){
     const n=Math.max(1,Math.round(img.height*(depth===2?.46:.60))),height=l*n/img.width,phase=Math.sin(t*(a.moving?8:2.7)+a.id)
     head=height;c.save();c.scale(-a.face||1,1);c.drawImage(img,0,0,img.width,n,-l/2,-height+phase*1.6,l,height);c.restore()
     waterRipples(0,0,l,t,a.id);if(a.moving)waterRipples(0,5,l*.7,t+1,a.id)
    }else sprite(img,0,0,l,-a.face,k===1?10+Math.sin(t*4)*6:Math.abs(3*Math.sin(t*7)))
    c.globalAlpha=1;bar(-l/2,-head-10,l,a.hp/a.max,red)
    if(boss||a.tag)label(a.tag||names[k],0,-head-15,gold,12,'center')
   }else if(a.w){
    if(Math.abs(x-r.x)<a.w*.55&&y>r.y-4&&y-r.y<a.w*1.5)c.globalAlpha=.25
    sprite(alienWorld()?alienProp(k,r.z):atlas[k],0,0,a.w);c.globalAlpha=1
   }else{
    const depth=k===15||boxDeck(a)?0:riverDepth(x,y,r.z),size=k===15?82:ordinaryBoxWidth(a);
    if(k===15)sprite(atlas[k],0,0,size);else drawCrate(a,0,0,size,t+x*.004+y*.006,depth);
    if(k===15&&!a.taken)label('◆',0,-90+Math.sin(t*4)*3,gold,13,'center')
   }
  })
 }
 const onBridge=a=>a===r||a.hp!=null?deckOf(a):!a.w&&!a.h&&boxDeck(a)
 for(const a of rows)if(!onBridge(a))drawRow(a)
 for(const y of visibleBridges)bridgeDeck(y)
 for(const a of rows)if(onBridge(a))drawRow(a)
 for(const y of visibleBridges)bridgeDeck(y,true)
 for(let a of r.shots){const z=aimHeight()/tilt+deckRise(a);c.strokeStyle=a.enemy?red:'#fff793';c.lineWidth=a.enemy?5:3;c.beginPath();c.moveTo(a.x,a.y-z);c.lineTo(a.x-a.vx*.023,a.y-z-a.vy*.023);c.stroke()}
 for(let a of fx)if(a.rad)circle(a.x,a.y,a.rad*(1-a.life/.28),'#ffb43288',true);else label(a.text,a.x,a.y+a.life*60-43,gold)
 let night=clamp(.24-.45*sun(),0,.52)
 if(night){
 let grad=c.createRadialGradient(r.x,r.y,34,r.x,r.y,r.lights?(r.g.m6!=null?425:320):145)
 grad.addColorStop(0,'#1b164000');grad.addColorStop(1,'rgba(8,12,59,'+night+')');rect(cx,cy,visibleW,visibleH,grad)
 }
 c.restore()
 if(r.hit>0)rect(0,0,w,h,'#ff111127')
 const a=weapon(),i=weaponId(),L=nearby(),ex=exitPoint()
 const distances=r.log?'Вернитесь к кораблю':('◆ Сигнал   '+mapMeters(dist(r,signal))+' м   ·   ▲ Взлёт   '+mapMeters(dist(r,home))+' м')
 const sector=expandedWorld()?(r.world===4?'Экспедиция · 1 × 1 км':r.world===3?'Новый сектор · 1 × 1 км':'Расширенный сектор · 1 × 1 км'):'Старая карта · новая после эвакуации'
 const info=r.extract?'Взлёт через '+Math.ceil(r.extract):ex&&(!L||dist(L,r)>=36)?extractionHint(ex):r.heal?'Лечение…':r.wait?'Перезарядка…':L?L.k===15?'[E]  '+D[L.i].name:'[E]  Открыть контейнер':''
 const infoColor=ex&&(r.extractLock===exitId(ex)||enemiesAtExit(exitId(ex)))?gold:mint
 let dir=aim();circle(w/2+Math.cos(dir)*67*WORLD_ZOOM,h/2-aimHeight()*WORLD_ZOOM+Math.sin(dir)*67*WORLD_ZOOM*tilt,5,white)
 const fullW=w,fullH=h,sx=w/viewport.width,sy=h/viewport.height
 c.save();c.translate(safe.left*sx,safe.top*sy)
 w=safe.width*sx;h=safe.height*sy
 const x=w/2,y=h/2
 if(compactCanvas){
  // HUD space is translated into the measured safe playable viewport.
  // Keep the entire left/right rail and joystick free below the first 44 logical pixels.
  rect(8,5,176,38,ink);label('♥ '+health()+'   ◈ '+r.armor+'   ✚ '+r.med+'   ◉ '+r.revive,15,17,white,12)
  rect(15,21,162,4,'#352f4d');rect(15,21,162*clamp(health()/amt(maxhp),0,1),4,red)
  rect(15,27,162,4,'#352f4d');rect(15,27,162*clamp(r.armor/Math.max(1,shield(r.g)),0,1),4,mint)
  rect(15,33,162,4,'#352f4d');rect(15,33,162*clamp(r.st/strength(),0,1),4,gold)
  rect(x-123,5,246,39,ink);label(maps[r.z]+' · '+clock(960-r.t),x,16,white,12,'center')
  label(distances,x,29,r.log?mint:gold,11,'center')
  label(sector,x,40,expandedWorld()?mint:gold,10,'center')
  rect(x-108,h-35,216,31,ink)
  const name=a.name.length>20?a.name.slice(0,19)+'…':a.name
  label(name+' · '+(a.clip?r.mag[i]+' / '+r.ammo[i]:'Ближний бой')+'  ✹'+r.bombs,x,h-23,white,12,'center')
  rect(x-72,h-20,144,3,'#352f4d');rect(x-72,h-20,144*clamp(a.clip?r.mag[i]/a.clip:1,0,1),3,gold)
  label('Груз '+ids(r.bag).length+'/'+cap(r.g)+' · '+weight().toFixed(1)+' кг · '+r.mods.length+' мод.',x,h-7,white,11,'center')
 }else{
  rect(12,12,193,63,ink);label('♥  '+health()+'     ◈  '+r.armor+'     ✚  '+r.med+'     ◉  '+r.revive,21,30)
  bar(21,38,172,health()/amt(maxhp),red);bar(21,48,172,r.armor/Math.max(1,shield(r.g)),mint);bar(21,58,172,r.st/strength(),gold)
  rect(x-136,12,272,54,ink);label(maps[r.z]+'  /  '+clock(960-r.t),x,29,white,13,'center')
  label(sector,x,60,expandedWorld()?mint:gold,10,'center')
  label(distances,x,45,r.log?mint:gold,11,'center')
  label(a.name+'   '+(a.clip?r.mag[i]+' / '+r.ammo[i]:'Ближний бой')+'   ✹ '+r.bombs,x,h-38,white,14,'center')
  bar(x-84,h-29,168,a.clip?r.mag[i]/a.clip:1,gold)
  label('Груз '+ids(r.bag).length+'/'+cap(r.g)+'   ·   '+weight().toFixed(1)+' кг   ·   '+r.mods.length+' мод.',x,h-10,white,11,'center')

 }
 if(info&&!big)interactionCaption(info,infoColor,compactCanvas,w,h,safe.width)
 mapHUD();w=fullW;h=fullH;c.restore()
}

