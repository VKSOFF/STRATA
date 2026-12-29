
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
let media={},actor,atlas,cv,c,w,h,cx,cy
function rect(x,y,l,b,col){c.fillStyle=col;c.fillRect(x,y,l,b)}
function bar(x,y,l,v,col){rect(x,y,l,5,'#352f4d');rect(x,y,l*clamp(v,0,1),5,col)}
function label(str,x,y,col=white,size=12,align='left'){
 c.font='bold '+size+'px Arial';c.textAlign=align;c.lineWidth=3;c.strokeStyle='#10102e';c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)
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
const riverX=y=>expandedWorld()?2400+230*Math.sin(y*.0025)+82*Math.sin(y*.0058):1520+155*Math.sin(y*.005)
const riverWidth=()=>expandedWorld()?108:85
const bridges=[1560,3180]
function bridgeAt(x,y,zone){
 return expandedWorld()&&zone<6&&bridges.some(v=>Math.abs(y-v)<50&&Math.abs(x-riverX(v))<154)
}
function riverDepth(x,y,zone){
 if(zone>=6||bridgeAt(x,y,zone))return 0;
 const d=Math.abs(x-riverX(y)),bank=riverWidth();
 return d<bank*.647?2:d<bank?1:0;
}
function polygon(points,color){
 c.fillStyle=color;c.beginPath();c.moveTo(points[0][0],points[0][1])
 for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1])
 c.closePath();c.fill()
}
// A small cached directional height-map tint, never an opaque replacement of the floor texture.
const reliefLight=[[150,159,93],[177,132,108],[160,171,93],[177,145,111],[138,151,186],[136,178,180]]
const reliefTiles=new WeakMap()
function reliefTint(a){
 const scale=3,w=Math.ceil(a.rx*2.35/scale),h=Math.ceil(a.ry*2.35/scale),tile=surface(w,h)
 const ctx=tile.getContext('2d'),img=ctx.createImageData(w,h),pixels=img.data
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
 function height(u,v){
  const ang=Math.atan2(v,u),d=Math.hypot(u,v)/(1+.09*Math.sin(ang*3+a.phase)+.06*Math.cos(ang*5-a.phase))
  const base=smooth(1-d)
  return base*(.78+.22*Math.sin(u*3.1-v*2.2+a.phase)+.13*Math.cos(v*5.2+u))
 }
 const light=reliefLight[a.kind],shade=[10,19,37]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(i+.5-w/2)*scale/a.rx,v=(j+.5-h/2)*scale/a.ry,z=height(u,v)
  if(z<=0)continue
  const dx=(height(u+.022,v)-height(u-.022,v))/.044,dy=(height(u,v+.022)-height(u,v-.022))/.044
  const slope=.57*dx+.82*dy,diff=clamp(slope,-1,1)
  const grain=((Math.imul(i+31,73856093)^Math.imul(j+77,19349663))>>>0)%17/16-.5
  const color=diff>=0?light:shade
  // Subtle 3-pixel dithering and stepped highlights read like pixel art, while the actual grass remains visible.
  const alpha=Math.min(.48,(Math.abs(diff)*.42+z*.035+grain*.07)*smooth(z*9.5))
  const k=(j*w+i)*4
  pixels[k]=color[0];pixels[k+1]=color[1];pixels[k+2]=color[2];pixels[k+3]=Math.max(0,Math.round(alpha*255))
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
function drawBridge(y){
 const x=riverX(y)
 rect(x-165,y-49,330,105,'#182940')
 rect(x-160,y-43,320,91,'#59615d')
 for(let xx=x-157;xx<x+158;xx+=14){rect(xx,y-42,12,89,'#7c7568');rect(xx,y-35,2,74,'#9b9180')}
 for(const dy of [-52,49]){
  rect(x-164,y+dy,328,4,'#afb09d')
  for(let xx=x-158;xx<x+158;xx+=32)rect(xx,y+dy-5,6,10,'#505054')
 }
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
function boxEmergence(depth){return depth===2?.15:depth===1?.25:1}
function waterContainer(img,x,y,width,t,depth){
 const sourceH=Math.max(1,Math.round(img.height*boxEmergence(depth))),height=width*sourceH/img.width;
 const phase=t*2.9+x*.011+y*.017,roll=depth===2?Math.sin(phase)*.045:0,bob=depth===2?Math.cos(phase)*.8:0;
 c.save();c.translate(Math.round(x),Math.round(y)+bob);c.rotate(roll);
 c.drawImage(img,0,0,img.width,sourceH,-width/2,-height,width,height);
 c.restore();waterRipples(x,y,width,t,x);
}
// Compose only gun-free upper body and the bottom legs of movement frames.
function unarmedPlayer(o,t,ship,id){
 const img=actor[7],width=playerWidth(7,ship),standing=width*img.height/img.width
 const stepIndex=o.roll?5:o.jump?6:o.low&&!o.moving?4:[1,2,1,3][t*11&3]
 if(!o.moving&&!o.low&&!o.jump&&!o.roll){sprite(img,o.x,o.y,width,o.face||1);return}
 const leg=actor[stepIndex],split=Math.round(leg.height*.70),upper=Math.round(img.height*.68),short=o.low?.80:o.roll?.70:1,jump=o.jump?Math.sin(o.jump*5.236)*37:0
 const height=standing*short,bodyH=height*.70,legWidth=playerWidth(stepIndex,ship)*.78
 c.save();c.translate(Math.round(o.x),Math.round(o.y));c.scale(o.face||1,1);
 c.fillStyle='#140d3090';c.beginPath();c.ellipse(0,-2,width*.46,width*.12,0,0,6.3);c.fill();
 c.drawImage(leg,0,split,leg.width,leg.height-split,-legWidth/2,-height+bodyH-jump,legWidth,height-bodyH);
 c.drawImage(img,0,0,img.width,upper,-width/2,-height-jump,width,bodyH);
 c.restore();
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
 const depth=view==='raid'?riverDepth(o.x,o.y,r.z):0;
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
function mapHUD(){
 let a=big?Math.min(w*.74,h*1.04):125,b=a*H/W,x=big?(w-a)/2:w-a-13,y=big?(h-b)/2:14
 rect(x-3,y-3,a+6,b+6,ink);rect(x,y,a,b,'#224150');c.save();c.translate(x,y)
 for(let i=1;i<6;i++){rect(a*i/6,0,1,b,'#ffffff14');rect(0,b*i/6,a,1,'#ffffff14')}
 function dot(o,d,col,str){let u=a*o.x/W,v=b*o.y/H;circle(u,v,d,col,true);if(str&&big)label(str,u,v-10,col,11,'center')}
 if(r.z<6)for(let y=0;y<H;y+=20)dot({x:riverX(y),y},a*riverWidth()/W,'#44789b')
 for(const a of buildings)dot(a,big?4:2.5,'#e6bb86',a.variant===0?'Склад':null)
 for(let e of r.foes)if(perk(13)||dist(r,e)<(hot(20)?480:244)||e.k>=4)dot(e,e.k>=4?4:2,red)
 dot(home,4,mint,'Взлёт');dot(secret,4,'#bc93ff','Шлюз');if(!r.log)dot(signal,4,gold,'Сигнал')
 dot(r,4,white);c.restore()
}
function paint(t){
 if(view==='main')return
 w=820;h=Math.round(820*innerHeight/innerWidth)
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 c.imageSmoothingEnabled=false;c.clearRect(0,0,w,h)
 if(view==='ship'){c.save();c.scale(1,h/461);player(hero,t);c.restore();return}
 const tilt=groundTilt(),visibleW=w/WORLD_ZOOM,visibleH=h/WORLD_ZOOM/tilt
 cx=r.x-visibleW/2;cy=r.y-visibleH/2;c.save();c.scale(WORLD_ZOOM,WORLD_ZOOM*tilt);c.translate(-cx,-cy)
 for(let x=Math.floor(cx/416)*416;x<cx+visibleW;x+=416)for(let y=Math.floor(cy/416)*416;y<cy+visibleH;y+=416)c.drawImage(r.z>=6?media.steel:media.floor,x,y,416,416)
 rect(cx,cy,visibleW,visibleH,['#18224422','#50263244','#0b471b33','#b2542044','#43197544','#729fc433','#0a404d55','#b62d1144','#100c2466','#3349a144'][r.z])
 for(const a of relief)if(Math.abs(a.x-r.x)<visibleW/2+a.rx&&Math.abs(a.y-r.y)<visibleH/2+a.ry+30)drawRelief(a)
 if(r.z<6)for(let y=Math.floor(cy/4)*4;y<cy+visibleH;y+=4){const x=riverX(y),bank=riverWidth();rect(x-bank-5,y,bank*2+10,4,'#afe0da99');rect(x-bank,y,bank*2,4,'#3b7192eb');rect(x-bank*.647,y,bank*1.294,4,'#234b8cdb');rect(x+bank*.76*Math.sin(t*2+y*23),y,11,1,'#a4ffff77')}
 if(expandedWorld()&&r.z<6)for(const y of bridges)if(Math.abs(y-r.y)<visibleH/2+70)drawBridge(y)
 const visibleBuilding=buildings.filter(a=>Math.abs(a.x-r.x)<visibleW/2+a.w/2+25&&Math.abs(a.y-r.y)<visibleH/2+a.h/2+130)
 for(const b of visibleBuilding)buildingFloor(b)
 const upright=(x,y,draw)=>{c.save();c.translate(x,y);c.scale(1,1/tilt);draw();c.restore()}
 for(let a of [home,secret]){
  circle(a.x,a.y,a===home?115:105,mint);
  upright(a.x,a.y,()=>{sprite(atlas[a===home?8:10],0,10,165);label(a===home?'▲ ВЗЛЁТ':'▲ ШЛЮЗ',0,-128,mint,12,'center')})
 }
 let rows=[...scene,...visibleBuilding,...r.boxes.filter(a=>a.k!==15||!a.taken),...r.foes,r].filter(a=>Math.abs(a.x-r.x)<visibleW/2+230&&Math.abs(a.y-r.y)<visibleH/2+295).sort((a,b)=>(a.h?a.y+a.h/2:a.y)-(b.h?b.y+b.h/2:b.y))
 for(const a of rows){
  const {x,y,k}=a
  if(a.h){buildingRoof(a);continue}
  upright(x,y,()=>{
   if(a===r){player(a,r.t,true);return}
   if(a.hp!=null){
    const boss=k>=4,l=boss?101:expandedWorld()?42:50
    if(a.flash>0)c.globalAlpha=.6
    sprite(actor[8+k],0,0,l,-a.face,k===1?10+Math.sin(t*4)*6:Math.abs(3*Math.sin(t*7)))
    c.globalAlpha=1;bar(-l/2,-l-12,l,a.hp/a.max,red)
    if(boss||a.tag)label(a.tag||names[k],0,-l-17,gold,12,'center')
   }else if(a.w){
    if(Math.abs(x-r.x)<a.w*.55&&y>r.y-4&&y-r.y<a.w*1.5)c.globalAlpha=.25
    sprite(atlas[k],0,0,a.w);c.globalAlpha=1
   }else{
    const depth=k===15?0:riverDepth(x,y,r.z),size=k===15?82:expandedWorld()?54:45;
    if(depth)waterContainer(atlas[k],0,0,size,t+x*.004+y*.006,depth);
    else sprite(atlas[k],0,0,size);
    if(k===15&&!a.taken)label('◆',0,-90+Math.sin(t*4)*3,gold,13,'center')
   }
  })
 }
 for(let a of r.shots){const z=aimHeight()/tilt;c.strokeStyle=a.enemy?red:'#fff793';c.lineWidth=a.enemy?5:3;c.beginPath();c.moveTo(a.x,a.y-z);c.lineTo(a.x-a.vx*.023,a.y-z-a.vy*.023);c.stroke()}
 for(let a of fx)if(a.rad)circle(a.x,a.y,a.rad*(1-a.life/.28),'#ffb43288',true);else label(a.text,a.x,a.y+a.life*60-43,gold)
 let night=clamp(.24-.45*sun(),0,.52)
 if(night){
 let grad=c.createRadialGradient(r.x,r.y,34,r.x,r.y,r.lights?(r.g.m6!=null?425:320):145)
 grad.addColorStop(0,'#1b164000');grad.addColorStop(1,'rgba(8,12,59,'+night+')');rect(cx,cy,visibleW,visibleH,grad)
 }
 for(let j=0;j<20;j++){let d=j*6,col='#b4c5ec19';rect(-500,cy,620-d,visibleH,col);rect(W-120+d,cy,600,visibleH,col);rect(cx,-600,visibleW,720-d,col);rect(cx,H-120+d,visibleW,650,col)}
 c.restore()
 if(r.hit>0)rect(0,0,w,h,'#ff111127')
 let a=weapon(),i=weaponId(),L=nearby(),ex=exitPoint(),x=w/2,y=h/2
 rect(12,12,193,63,ink);label('♥  '+health()+'     ◈  '+r.armor+'     ✚  '+r.med+'     ◉  '+r.revive,21,30)
 bar(21,38,172,health()/amt(maxhp),red);bar(21,48,172,r.armor/Math.max(1,shield(r.g)),mint);bar(21,58,172,r.st/strength(),gold)
 rect(x-136,12,272,54,ink);label(maps[r.z]+'  /  '+clock(960-r.t),x,29,white,13,'center')
 label(expandedWorld()?(r.world===3?'Новый сектор · 1 × 1 км':'Расширенный сектор · 1 × 1 км'):'Старая карта · новая после эвакуации',x,60,expandedWorld()?mint:gold,10,'center')
 label(r.log?'Вернитесь к кораблю':('◆ Сигнал   '+mapMeters(dist(r,signal))+' м   ·   ▲ Взлёт   '+mapMeters(dist(r,home))+' м'),x,45,r.log?mint:gold,11,'center')
 let dir=aim();circle(x+Math.cos(dir)*67*WORLD_ZOOM,y-aimHeight()*WORLD_ZOOM+Math.sin(dir)*67*WORLD_ZOOM*tilt,5,white)
 label(a.name+'   '+(a.clip?r.mag[i]+' / '+r.ammo[i]:'Ближний бой')+'   ✹ '+r.bombs,x,h-38,white,14,'center')
 bar(x-84,h-29,168,a.clip?r.mag[i]/a.clip:1,gold)
 label('Груз '+ids(r.bag).length+'/'+cap(r.g)+'   ·   '+weight().toFixed(1)+' кг   ·   '+r.mods.length+' мод.',x,h-10,white,11,'center')
 let info=r.extract?'Взлёт через '+Math.ceil(r.extract):r.heal?'Лечение…':r.wait?'Перезарядка…':L?L.k===15?'[E]  '+D[L.i].name:'[E]  Открыть контейнер':ex?'[E]  Эвакуация':''
 if(info){rect(x-121,y+22,242,25,ink);label(info,x,y+39,mint,13,'center')}
 mapHUD()
}

