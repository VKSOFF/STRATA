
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
 const img=actor[i],standing=ship?46:53
 const height=i<=3||i===7?standing:standing*img.height/actor[0].height
 return height*img.width/img.height
}
// Match the existing river footprint; deep water occupies its central 110 world pixels.
function riverDepth(x,y,zone){
 if(zone>=6)return 0;
 const d=Math.abs(x-(1520+155*Math.sin(y*.005)));
 return d<55?2:d<85?1:0;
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
 const img=actor[o.g?.gun!=null?0:7],width=playerWidth(o.g?.gun!=null?0:7,false),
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
function boxEmergence(depth){return depth===2?.06:depth===1?.15:1}
function waterContainer(img,x,y,width,t,depth){
 const sourceH=Math.max(1,Math.round(img.height*boxEmergence(depth))),height=width*sourceH/img.width;
 const phase=t*2.9+x*.011+y*.017,roll=depth===2?Math.sin(phase)*.045:0,bob=depth===2?Math.cos(phase)*.8:0;
 c.save();c.translate(Math.round(x),Math.round(y)+bob);c.rotate(roll);
 c.drawImage(img,0,0,img.width,sourceH,-width/2,-height,width,height);
 c.restore();waterRipples(x,y,width,t,x);
}
function player(o,t){
 const depth=view==='raid'?riverDepth(o.x,o.y,r.z):0;
 let i=o.roll?5:o.jump?6:o.low?4:o.moving?[1,2,1,3][t*11&3]:o.g?.gun!=null?0:7;
 if(o.hide)c.globalAlpha=.6;
 if(depth&&!o.jump)swimmingPlayer(o,t,depth);
 else if(i===4&&o.moving)crouchWalk(o,t);
 else sprite(actor[i],o.x,o.y,playerWidth(i,view==='ship'),o.face,o.jump?Math.sin(o.jump*5.236)*37:0);
 c.globalAlpha=1;
 if(o.flash)circle(o.x+o.face*29,o.y-(depth&&!o.jump?13:29),6,gold,true);
}
function mapHUD(){
 let a=big?Math.min(w*.74,h*1.04):125,b=a*H/W,x=big?(w-a)/2:w-a-13,y=big?(h-b)/2:14
 rect(x-3,y-3,a+6,b+6,ink);rect(x,y,a,b,'#224150');c.save();c.translate(x,y)
 for(let i=1;i<6;i++){rect(a*i/6,0,1,b,'#ffffff14');rect(0,b*i/6,a,1,'#ffffff14')}
 function dot(o,d,col,str){let u=a*o.x/W,v=b*o.y/H;circle(u,v,d,col,true);if(str&&big)label(str,u,v-10,col,11,'center')}
 if(r.z<6)for(let y=0;y<H;y+=15)dot({x:1520+155*Math.sin(y*.005),y},a*.027,'#44789b')
 for(let o of r.boxes)if(!o.taken&&(perk(13)||dist(o,r)<(hot(20)?800:360)))dot(o,1.8,o.k===5?gold:'#c3d6ff')
 for(let e of r.foes)if(dist(r,e)<(hot(20)?480:244)||e.k>=4)dot(e,e.k>=4?4:2,red)
 dot(home,4,mint,'Взлёт');dot(secret,4,'#bc93ff','Шлюз');if(!r.log)dot(signal,4,gold,'Сигнал')
 dot(r,4,white);c.restore()
}
function paint(t){
 if(view==='main')return
 w=820;h=Math.round(820*innerHeight/innerWidth)
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 c.imageSmoothingEnabled=false;c.clearRect(0,0,w,h)
 if(view==='ship'){c.save();c.scale(1,h/461);player(hero,t);c.restore();return}
 const visibleW=w/WORLD_ZOOM,visibleH=h/WORLD_ZOOM
 cx=r.x-visibleW/2;cy=r.y-visibleH/2;c.save();c.scale(WORLD_ZOOM,WORLD_ZOOM);c.translate(-cx,-cy)
 for(let x=Math.floor(cx/416)*416;x<cx+visibleW;x+=416)for(let y=Math.floor(cy/416)*416;y<cy+visibleH;y+=416)c.drawImage(r.z>=6?media.steel:media.floor,x,y,416,416)
 rect(cx,cy,visibleW,visibleH,['#18224422','#50263244','#0b471b33','#b2542044','#43197544','#729fc433','#0a404d55','#b62d1144','#100c2466','#3349a144'][r.z])
 if(r.z<6)for(let y=cy;y<cy+visibleH;y+=4){let x=1520+155*Math.sin(y*.005);rect(x-89,y,178,4,'#afe0da99');rect(x-84,y,168,4,'#3b7192eb');rect(x-55,y,110,4,'#234b8cdb');rect(x+64*Math.sin(t*2+y*23),y,11,1,'#a4ffff77')}
 for(let a of [home,secret]){circle(a.x,a.y,a===home?115:105,mint);sprite(atlas[a===home?8:10],a.x,a.y+10,165);label(a===home?'▲ ВЗЛЁТ':'▲ ШЛЮЗ',a.x,a.y-128,mint,12,'center')}
 let rows=[...scene,...r.boxes.filter(a=>!a.taken||a.items),...r.foes,r].filter(a=>Math.abs(a.x-r.x)<visibleW/2+170&&Math.abs(a.y-r.y)<visibleH/2+230).sort((a,b)=>a.y-b.y)
 for(let a of rows){
 let {x,y,k}=a
 if(a===r){player(a,r.t);continue}
 if(a.hp!=null){
 let boss=k>=4,l=boss?101:50
 if(a.flash>0)c.globalAlpha=.6
 sprite(actor[8+k],x,y,l,-a.face,k===1?10+Math.sin(t*4)*6:Math.abs(3*Math.sin(t*7)))
 c.globalAlpha=1;bar(x-l/2,y-l-12,l,a.hp/a.max,red)
 if(boss||a.tag)label(a.tag||names[k],x,y-l-17,gold,12,'center')
 }else if(a.w){
 if(Math.abs(x-r.x)<a.w*.55&&y>r.y-4&&y-r.y<a.w*1.5)c.globalAlpha=.25
 sprite(atlas[k],x,y,a.w);c.globalAlpha=1
 }else{
 const depth=k===15?0:riverDepth(x,y,r.z);
 if(depth)waterContainer(atlas[k],x,y,45,t,depth);
 else sprite(atlas[k],x,y,k===15?82:45);
 if(!a.taken)label('◆',x,y-(k===15?90:depth?21:48)+Math.sin(t*4)*3,k===15?gold:colors[rank(a.i)],13,'center')
 }
 }
 for(let a of r.shots){c.strokeStyle=a.enemy?red:'#fff793';c.lineWidth=a.enemy?5:3;c.beginPath();c.moveTo(a.x,a.y-24);c.lineTo(a.x-a.vx*.023,a.y-24-a.vy*.023);c.stroke()}
 for(let a of fx)if(a.rad)circle(a.x,a.y,a.rad*(1-a.life/.28),'#ffb43288',true);else label(a.text,a.x,a.y+a.life*60-43,gold)
 let night=clamp(.24-.45*sun(),0,.52)
 if(night){
 let grad=c.createRadialGradient(r.x,r.y,34,r.x,r.y,r.lights?(r.g.m6!=null?425:320):145)
 grad.addColorStop(0,'#1b164000');grad.addColorStop(1,'rgba(8,12,59,'+night+')');rect(cx,cy,visibleW,visibleH,grad)
 }
 for(let j=0;j<20;j++){let d=j*6,col='#b4c5ec19';rect(-500,cy,620-d,visibleH,col);rect(W-120+d,cy,600,visibleH,col);rect(cx,-600,visibleW,720-d,col);rect(cx,H-120+d,visibleW,650,col)}
 c.restore()
 if(r.hit>0)rect(0,0,w,h,'#ff111127')
 let a=weapon(),i=r.g.gun,L=nearby(),ex=exitPoint(),x=w/2,y=h/2
 rect(12,12,193,63,ink);label('♥  '+health()+'     ◈  '+r.armor+'     ✚  '+r.med+'     ◉  '+r.revive,21,30)
 bar(21,38,172,health()/amt(maxhp),red);bar(21,48,172,r.armor/Math.max(1,shield(r.g)),mint);bar(21,58,172,r.st/strength(),gold)
 rect(x-120,12,240,40,ink);label(maps[r.z]+'  /  '+clock(960-r.t),x,29,white,13,'center')
 label(r.log?'Вернитесь к кораблю':('◆ Сигнал   '+Math.round(dist(r,signal)/10)+' м   ·   ▲ Взлёт   '+Math.round(dist(r,home)/10)+' м'),x,45,r.log?mint:gold,11,'center')
 let dir=aim();circle(x+Math.cos(dir)*67*WORLD_ZOOM,y-23*WORLD_ZOOM+Math.sin(dir)*67*WORLD_ZOOM,5,white)
 label(a.name+'   '+(a.clip?r.mag[i]+' / '+r.ammo[i]:'∞')+'   ✹ '+r.bombs,x,h-38,white,14,'center')
 bar(x-84,h-29,168,a.clip?r.mag[i]/a.clip:1,gold)
 label('Груз '+ids(r.bag).length+'/'+cap(r.g)+'   ·   '+weight().toFixed(1)+' кг   ·   '+r.mods.length+' мод.',x,h-10,white,11,'center')
 let info=r.extract?'Взлёт через '+Math.ceil(r.extract):r.heal?'Лечение…':r.wait?'Перезарядка…':L?L.k===15?'[E]  '+D[L.i].name:'[E]  Открыть контейнер':ex?'[E]  Эвакуация':''
 if(info){rect(x-121,y+22,242,25,ink);label(info,x,y+39,mint,13,'center')}
 mapHUD()
}

