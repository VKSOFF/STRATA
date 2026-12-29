/* STRATA : field equipment. Original 32 px sprites, built once per variant.
   No browser canvas, image imports or third-party assets are required. */
(()=>{
'use strict';
const memo = new Map(), N=32;
const ramps = ('141426 2c2947 433d60 635e85 9a9fc3 dbdaf1|'+ // charcoal
'1a1933 383653 596081 8895b6 c8d4e7 fcfaeb|'+ // brushed steel
'27203d 534563 9284a0 d3bfbc f8e1c4 fffadf|'+ // ivory ceramic
'381930 882841 c14b39 fc7535 ffb14d ffe499|'+ // enamel orange
'10223d 20395c 1a6c85 2eb8b7 76f3da dafff0|'+ // turquoise
'431836 89374b c47632 ffb32a ffe556 fffacd|'+ // amber 
'361730 7a1838 b92436 ec3c45 ff7960 ffd6a4|'+ // red
'231537 592766 933e99 e161b9 ff9ad2 ffdff4|'+ // rose
'131d3e 28367f 3257ac 4888e4 74c2ff d8f5ff|'+ // blue
'102640 21504d 367451 64b346 b6e95c f3ffbc|'+ // green
'111e3d 283f7a 316d9c 40b5df 9feeff e8fffe|'+ // arctic 
'241740 483278 7148ba a763ed e2a2ff fce5ff|'+ // violet
'1c1d34 383047 61545a 98846a d7bd84 f9e9b5|'+ // sand
'161931 2b354b 414d53 69775f aaba7c e0ebc1|'+ // olive
'241832 582841 8b4540 ca6940 f69754 ffdb90' // copper
).split('|').map(v=>v.split(' '));
const table=[0,0x0b0c1f, 0x24243e];
for (const row of ramps) for(const hex of row)table.push(parseInt(hex,16));
const [D,S,W,O,T,G,R,P,B,V,C,U,H,L,K]=ramps.map((_,n)=>Array.from({length:6},(_,q)=>3+6*n+q));
const X=1, F=W[5];
const odd=[O,T,G,B,R,U,V,K,C,L,P,H];
const steel=[S,W,D,H,L,S,W,D];
const plte=table.flatMap(x=>[x>>>16,(x>>>8)&255,x&255]);
const be=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255];
const poly=Array.from({length:256},(_,c)=>{
  for(let j=8;j--;) c=(c>>>1)^((c&1)?0xedb88320:0);
  return c;
});
function chunk(k,bytes){
  const seg=[...k].map(ch=>ch.charCodeAt(0)).concat(bytes);
  let c=-1;
  for(const x of seg)c=poly[(c^x)&255]^(c>>>8);
  return [...be(bytes.length),...seg,...be(~c)];
}
const prefix=[137,80,78,71,13,10,26,10,...chunk('IHDR',[...be(N),...be(N),8,3,0,0,0]),
  ...chunk('PLTE',plte),...chunk('tRNS',[0])], suffix=chunk('IEND',[]);
function encode(raster) {
  const block=[]; let a=1,b=0;
  for(let i=0;i<raster.length;i++){
    if(i%N===0){block.push(0);b=(b+a)%65521;}
    const v=raster[i];
    block.push(v);a=(a+v)%65521;b=(b+a)%65521;
  }
  const n=block.length, z=[120,1,1,n&255,n>>8,255-(n&255),255-(n>>8),...block,...be((b<<16)|a)];
  return 'data:image/png;base64,'+btoa(String.fromCharCode(...prefix,...chunk('IDAT',z),...suffix));
}
function art(type,i=0){
  i=Math.abs(Math.trunc(Number(i)||0))%65536;
  const id=type+'/'+i;
  if(memo.has(id))return memo.get(id);
  const a=new Uint8Array(48*48);
  const put=(x,y,v)=>{a[(y+8)*48+x+8]=v;};
  const get=(x,y)=>a[(y+8)*48+x+8]||0;
  const rect=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)a.fill(v,(j+8)*48+x+8,(j+8)*48+x+w+8);};
  function line(x,y,r,b,v,n=1){
    const steps=Math.max(Math.abs(r-x),Math.abs(y-b),1);
    for(let k=0;k<=steps;k++)rect(x+Math.round((r-x)*k/steps),y+Math.round((b-y)*k/steps),n,n,v);
  }
  function disk(x,y,w,h,v){
    for(let j=-h;j<=h;j++){
      const u=Math.round(Math.sqrt(1-(j/(h+.15))**2)*w);
      rect(x-u,y+j,u*2+1,1,v);
    }
  }
  function ring(x,y,r,t){
    disk(x,y,r,r,X);disk(x,y,r-1,r-1,t[1]);
    disk(x,y-1,r-1,r-2,t[3]);disk(x,y-1,r-2,r-2,t[4]);
    disk(x,y,r-2,r-2,t[2]);put(x-r+2,y-2,t[5]);put(x+1,y+r-1,t[3]);
  }
  function shape(co,v){
    let lo=99,hi=-99;
    for(let j=1;j<co.length;j+=2){lo=Math.min(lo,co[j]); hi=Math.max(hi,co[j]);}
    for(let y=lo;y<=hi;y++){
      const xx=[];
      for(let j=0,k=co.length-2;j<co.length;k=j,j+=2){
        const h=co[j+1],b=co[k+1];
        if((h<=y&&b>y)||(h>y&&b<=y))xx.push(Math.round(co[j]+(co[k]-co[j])*(y-h)/(b-h)));
      }
      xx.sort((u,v)=>u-v);
      for(let j=1;j<xx.length;j+=2)rect(xx[j-1],y,xx[j]-xx[j-1]+1,1,v);
    }
    for(let j=0,k=co.length-2;j<co.length;k=j,j+=2)line(co[k],co[k+1],co[j],co[j+1],v);
  }
  function block(x,y,w,h,t=S,f=3){
    rect(x+1,y,w-2,h,X);rect(x,y+1,w,h-2,X);
    rect(x+1,y+1,w-2,h-2,t[1]);
    if(w>3&&h>3)rect(x+1,y+1,w-3,h-3,t[f]);
    rect(x+1,y+1,w-2,1,t[Math.min(5,f+1)]);
    rect(x+1,y+1,1,h-3,t[Math.min(5,f+1)]);
    if(h>4)rect(x+2,y+h-3,w-4,1,t[2]);
    put(x+1,y+1,t[5]);
  }
  function lip(x,y,w,t=S){
    rect(x,y,w,1,t[4]);rect(x,y+1,w,1,t[2]);rect(x,y+2,w,1,t[0]);rect(x+1,y,2,1,t[5]);put(x+w-1,y,t[1]);
  }
  function shine(x,y,t=C,sz=2){
    line(x-sz,y,x+sz,y,t[3]);line(x,y-sz,x,y+sz,t[3]);put(x,y,t[5]);
  }
  function screw(x,y){put(x,y,S[0]); put(x,y+1,S[4]);}
  function can(x,y,w,h,t){
    rect(x,y+1,w,h-2,X);rect(x+1,y,w-2,h,X);
    rect(x+1,y+1,w-2,h-2,t[2]);rect(x+1,y+1,w-4,h-3,t[3]);
    rect(x+2,y+2,2,h-4,t[4]);rect(x+2,y+2,1,Math.min(4,h-4),t[5]);
    rect(x+2,y+1,w-4,1,t[5]);rect(x+w-2,y+2,1,h-4,t[1]);
    rect(x+2,y+h-2,w-4,1,t[1]);
  }
  function grip(x,y,w,h,t){
    for(let k=0;k<h;k++){
      const d=x-Math.floor(k/3);
      rect(d,y+k,w,1,X);
      if(k<h-1){rect(d+1,y+k,w-2,1,t[2]);put(d+1,y+k,t[3]);if(k%2===0)rect(d+2,y+k,w-3,1,t[1]);}
    }
    put(x+3,y+1,t[5]);
  }
  // All silhouettes use the same one-pixel ink and ambient blue under-rim.
  let angle=0, shear=0;
  const accent=odd[i%odd.length], metal=steel[i%steel.length];
  const rifle=(k,charge=false)=>{
    const t=charge?[T,U,C,B,P,V,G,R][i%8]:[O,H,S,L,K,G,C,R,W,B,T,U,D,H,L,O,B,R,H,W,C,G][i%22];
    const m=charge?W:(metal===D?S:metal);
    shear=-.22;
    const pistol=k===1||k===7;
    const long=k===3||k===6;
    const heavy=k===4||k===8;
    const pump=k===2||k===5;
    const bull=k===6||k===9;
    if(pistol){
      shear=-.34;
      grip(8,15,8,11,D);
      shape([9,17,14,17,12,23,7,23],t[2]);line(9,18,8,22,t[4]);
      for(let j=0;j<3;j++)rect(10-(j>>1),18+j*2,3,1,D[1]);
      line(15,20,19,20,X);line(19,20,21,15,X);line(16,16,16,18,S[3]);put(17,19,X);
      block(7,11,16,7,D,2);block(6,9,20,7,m);
      rect(7,13,17,2,t[3]);rect(23,11,3,4,D[1]);put(24,11,S[4]);
      rect(6,16,14,1,D[1]);rect(6,15,3,2,D[3]);rect(20,16,3,2,S[2]);
      for(let n=0;n<3;n++)rect(9+n*2,11,1,2,D[1]);rect(16,11,5,1,X);
      rect(8,8,3,2,D[2]);rect(22,8,2,2,S[1]);put(22,8,t[4]);
      if(charge){block(13,11,9,5,t);rect(14,13,7,1,t[5]);}
      if(k===7){block(19,15,7,4,D);put(24,16,T[4]);rect(25,11,4,3,S[2]);}
      return;
    }
    const b=long?18:(heavy?25:23);
    // Stock, butt pad and grip assembly
    if(!bull)shape([1,12,5,12,8,14,10,14,10,17,5,17,1,20],X);
    if(!bull){shape([2,13,4,13,8,15,6,16,2,18],m[2]);rect(2,13,3,1,m[4]);rect(1,13,1,6,D[1]);}
    else block(1,12,11,7,m);
    if(k===5||k===8){rect(1,13,7,3,t[2]);rect(1,13,5,1,t[4]);}
    const gx=bull?14:9;
    grip(gx,16,5,8,D);
    rect(gx+4,20,4,1,X);rect(gx+7,17,1,4,X);
    put(gx+5,18,S[2]); put(gx+5,19,X);
    if(heavy){
      block(14,16,9,8,D,2);block(15,17,7,6,t,2);
      for(let n=0;n<2;n++)rect(17+n*2,18,1,4,t[1]);
    }else if(!pump){
      const x=bull?5:16;
      shape([x,16,x+4,16,x+5,20,x+7,22,x+3,24,x+1,21],X);
      shape([x+1,17,x+3,17,x+4,20,x+5,22,x+3,22],t[2]);
      line(x+1,17,x+3,22,t[4]);put(x+5,22,m[3]);
    }
    // Barrel, muzzle, fore-end and slotted receiver
    rect(15,13,15,3,X);rect(20,13,10,1,S[3]);rect(24,14,6,1,S[1]);
    if(long){rect(20,13,5,1,D[2]);rect(19,14,4,1,m[3]);}
    if(k===3||k===9)block(25,12,6,5,D);
    else{rect(28,12,3,4,D[0]);rect(28,12,3,1,S[4]);put(28,13,t[3]);}
    if(heavy){rect(21,15,9,3,X);rect(21,15,8,1,S[3]);rect(27,12,2,6,D[1]);}
    if(pump){rect(19,16,9,2,D[1]);rect(21,16,6,1,S[3]);}
    block(7,12,b-5,6,D,2);
    block(8,11,b-6,6,m);
    rect(9,14,6,2,m[2]);rect(11,13,5,1,D[1]);put(11,13,S[4]);put(10,15,t[4]);
    if(!long){
      block(16,11,b-13,pump?7:6,t);
      for(let x=18;x<b+1;x+=2)rect(x,13,1,pump?3:2,t[1]);
      rect(b,12,2,5,D[1]);put(b,12,m[4]);
    }
    if(heavy)rect(10,10,12,2,S[2]);
    if(k%2===0||long){
      rect(10,10,6,2,X);block(9,7,long?10:7,5,D);
      rect(9,7,2,5,D[0]);put(9,7,S[4]);
      rect(long?17:15,7,2,5,D[1]);rect(long?18:16,8,1,3,T[3]);rect(11,8,long?5:3,1,m[4]);
    }else{rect(8,10,3,2,D[1]);rect(b,10,2,2,D[0]);put(b,10,t[4]);}
    rect(9,12,5,1,m[5]);
    rect(2,13,3,1,m[4]);
    put(9,19,m[3]);
    if(k===3||k===9)rect(26,13,4,1,m[4]);
    if(bull){rect(4,17,3,1,t[3]);put(7,22,t[4]);}
    if(pump){block(16,15,9,4,t,2);for(let n=0;n<3;n++)put(18+n*2,16,t[1]);}
    if(k===0||k===8){rect(22,16,3,5,D[1]);rect(22,17,1,3,S[3]);}
    if(charge){
      block(9,11,11,6,D);rect(10,12,9,3,t[3]);rect(11,13,7,1,t[5]);put(11,12,t[5]);
      for(let x=13;x<17;x+=3)rect(x,12,1,4,t[1]);
      for(let j=0;j<3;j++){rect(22+j*2,10,1,8,m[1]);rect(22+j*2,11,1,4,m[4]);}
      rect(29,13,2,2,t[4]);put(30,13,t[5]);rect(3,14,3,1,t[3]);
    }
  };
  function blade(k){
    angle=.72;
    const t=metal,q=accent;
    rect(13,16,5,14,X);rect(14,17,3,12,D[2]);rect(14,18,1,11,H[4]);
    for(let j=0;j<5;j++)line(14,21+j*2,16,20+j*2,q[3]);
    block(12,28,7,4,S);
    if(k===0||k===3||k===6){
      const len=k===0?19:21;
      block(9,len-1,13,4,D);
      shape([12,len-1,12,5,15,1,18,6,19,len-1],S[2]);
      shape([12,len-2,12,6,15,1,14,7,14,len-2],S[5]);
      shape([15,4,17,8,18,len-2,15,len-2],q[3]);
      line(13,8,13,len-2,S[4]);line(16,8,16,len-3,D[1]);
      if(k===6)for(let y=9;y<19;y+=2)rect(18,y,2,1,q[4]);
    }else if(k===1||k===4){
      shape([3,5,13,5,21,2,24,8,22,17,18,13,8,11,3,11],S[1]);
      shape([4,6,12,6,21,3,22,9,20,13,15,11,4,10],q[3]);
      shape([20,3,22,2,24,8,22,17,19,13,21,9],S[4]);
      line(23,6,22,14,F);rect(14,4,3,16,S[2]);rect(14,4,1,13,S[4]);block(12,5,6,8,D);screw(14,8);
      if(k===4)rect(3,4,3,8,D[3]);
    }else{
      rect(13,9,5,11,S[2]);rect(14,11,1,8,S[4]);
      block(3,4,24,11,D);block(4,4,20,9,q);block(1,4,6,11,S);block(23,4,7,11,S);
      block(11,5,9,9,D);rect(13,7,5,2,q[4]);rect(13,10,5,1,q[3]);
    }
  }
  function toolGun(k){
    shear=-.32;
    const t=[O,G,R,C,U,T,H,V][k];
    grip(5,16,6,9,D);rect(6,23,11,2,D[2]);block(13,17,6,9,S);
    block(2,8,18,12,D);
    block(1,9,13,9,t);block(11,7,9,14,S);
    for(let n=0;n<3;n++)rect(4+n*2,11,1,5,t[0]);
    rect(13,10,5,7,D[0]);line(14,11,14,15,t[4]);line(16,11,16,15,t[4]);
    if(k%3===0){
      shape([19,8,31,14,19,20],S[2]);shape([20,9,30,14,20,13],S[4]);
      for(let j=0;j<3;j++)line(20+3*j,18-j,22+3*j,10+j,D[1]);
    }else if(k%3===1){
      for(let j=0;j<12;j++){const h=j*Math.PI/6;rect(23+Math.round(7*Math.cos(h)),13+Math.round(7*Math.sin(h)),2,3,S[4]);}
      ring(24,14,7,S);ring(24,14,4,t);rect(23,13,3,3,D[0]);
    }else{
      rect(18,9,11,10,D[1]);rect(18,11,13,3,t[4]);rect(18,12,11,1,F);
      for(let n=0;n<3;n++)block(17+4*n,8,5,12,D,2);
      rect(30,11,2,6,t[4]);
    }
    block(6,5,8,5,S);put(11,7,t[5]);
  }
  function accessory(k){
    const t=[S,H,D,W][Math.floor(i/8)%4],q=[T,G,R,U][Math.floor(i/8)%4];
    shear=-.36;
    if(k===0||k===6||k===7){
      block(5,10,19,10,D);block(8,18,11,6,t);lip(7,22,14,D);
      block(1,9,8,12,t);block(3,10,4,10,D);
      block(16,8,8,14,t);
      ring(24,15,7,t);disk(24,15,5,5,D[0]);
      const c=k===6?G:(k===7?R:q);
      disk(24,15,4,4,c[1]);disk(25,16,3,3,c[3]);line(21,15,24,12,c[5]);put(26,18,c[5]);
      if(k===0){block(9,6,7,7,t);rect(10,9,5,1,D[0]);}
      if(k===7){rect(25,14,7,2,c[4]);shine(27,14,c);}
      rect(9,14,6,1,q[3]);rect(10,16,3,1,t[3]);
    }else if(k===1){
      shear=0;angle=.3;
      block(9,3,14,25,D);block(10,5,12,20,t,2);
      for(let j=0;j<3;j++)rect(12+j*3,8,2,13,D[1]);
      block(8,1,16,6,S);block(9,23,15,6,D);rect(12,2,8,2,G[3]);rect(12,4,7,1,G[1]);
      rect(11,25,11,1,q[4]);rect(19,12,1,5,q[4]);
    }else if(k===3){
      shape([2,10,11,10,19,13,29,13,29,19,12,19,4,25],t[1]);
      shape([3,11,11,11,19,14,24,14,23,17,10,17,4,22],t[3]);
      line(5,12,11,12,t[5]);block(1,9,6,18,D);block(21,11,10,10,D);
      rect(8,14,6,2,q[3]);rect(23,13,6,2,S[4]);screw(17,15);
    }else if(k===4){
      shear=0;angle=.33;
      block(10,9,12,19,D);block(11,10,10,16,t);
      for(let y=13;y<=22;y+=3)rect(11,y,9,1,D[1]);
      block(7,5,18,7,S);rect(8,7,15,2,D[0]);rect(13,7,4,1,q[4]);
      block(9,24,14,6,t);lip(10,26,D);
    }else{
      block(2,10,27,11,t);block(1,11,7,9,D);block(24,10,6,11,D);
      rect(8,13,15,1,t[5]);rect(8,17,15,1,t[1]);
      if(k===2)for(let y=13;y<=17;y+=2)for(let x=10;x<23;x+=3)put(x,y,t[0]);
      else for(let x=9;x<23;x+=4)block(x,9,4,13,D);
      rect(25,11,1,9,q[3]);rect(28,13,2,5,X);
      if(k===5)rect(5,11,19,1,t[4]);
    }
  }
  function bullet(){
    const t=accent;
    shear=-.27;
    if(i%5===4){
      block(3,6,25,20,D);rect(5,8,21,5,t[2]);lip(4,12,S);
      for(let j=0;j<3;j++)block(7+j*6,7,5,5,t);
      block(10,17,11,7,t);for(let n=0;n<3;n++)rect(12+3*n,18,1,4,D[0]);return;
    }
    for(let k=0;k<3;k++){
      const x=4+8*k, y=4-k;
      shape([x+1,y+8,x+2,y+2,x+3,y,x+5,y+3,x+5,y+9],t[2]);
      line(x+3,y+1,x+2,y+6,t[4]);
      can(x,y+7,7,16,i%4===2?S:G);lip(x,y+8,t);rect(x+1,y+19,5,1,D[0]);lip(x,y+21,H);
    }
  }
  function helmet(t,trim){
    shear=-.12;
    disk(15,15,12,12,X);disk(15,14,11,11,t[2]);disk(14,13,10,10,t[3]);
    disk(13,11,8,7,t[4]);line(8,7,15,5,t[5]);rect(10,5,5,2,t[5]);
    shape([10,11,14,10,25,10,27,14,26,21,12,20],t[1]);
    shape([12,12,15,11,25,11,26,16,24,20,13,19],X);
    shape([13,12,16,11,24,11,18,16,14,17],C[1]);
    line(15,12,20,12,C[4]);line(14,13,14,15,C[3]);put(16,13,F);
    block(5,20,19,7,t);rect(10,23,12,1,t[1]);
    for(let j=0;j<3;j++)rect(13+j*3,22,2,2,D[0]);
    block(21,20,6,6,t);block(4,14,9,11,D);block(5,15,7,8,trim);
    rect(7,18,3,2,D[0]);block(2,14,4,8,S);
    rect(9,26,14,2,D[0]);rect(11,26,10,1,S[2]);rect(14,7,8,2,trim[3]);
  }
  function jacket(t,trim,suit){
    if(suit){
      for(let j=0;j<2;j++){
        const x=8+j*9;
        block(x,15,8,14,t);block(x,26,9,5,D);rect(x+2,28,5,1,S[3]);block(x,21,7,5,trim);
      }
    }
    const y=suit?0:4;
    for(let j=0;j<2;j++){
      const x=3+j*18;
      block(x+1,y+4,7,suit?14:7,t);block(x,y+3,8,7,trim);
      rect(x+1,y+6,5,1,trim[1]);if(suit)block(x+1,y+15,6,5,D);
      block(x+4-j*6,y+1,6,9,D);rect(x+5-j*6,y+2,3,5,t[3]);
    }
    block(7,y+6,18,suit?13:18,D);
    block(8,y+7,16,8,t);rect(10,y+10,12,1,t[1]);rect(11,y+9,3,1,trim[4]);
    rect(9,y+8,1,5,t[5]);screw(20,y+11);
    for(let j=0;j<3;j++)block(7+j*6,y+13,6,suit?5:8,j===1?trim:t,2);
    if(!suit){rect(9,y+21,13,2,D[2]);block(13,y+20,6,5,S);}
    block(12,y,8,6,S);rect(13,y+1,6,3,X);rect(14,y+3,4,1,D[2]);
  }
  function pack(t,q){
    block(10,2,12,9,D);rect(13,5,6,4,0);
    block(2,13,28,13,D);block(3,14,6,10,q);block(23,14,6,10,q);
    block(6,6,20,23,D);block(7,6,18,17,t);
    block(8,7,16,8,t);lip(8,14,D);
    rect(11,9,10,1,t[4]);rect(10,12,12,1,t[2]);
    block(8,18,16,10,t);rect(10,21,12,1,D[0]);
    for(let j=0;j<2;j++){const x=9+10*j;rect(x,7,4,11,D[0]);rect(x,7,3,10,q[2]);rect(x+1,7,1,8,q[4]);block(x-1,13,6,5,S);}
    rect(14,23,4,2,q[4]);rect(12,28,8,1,S[2]);
  }
  function caseBox(t,medical=false){
    shear=-.2;
    block(9,4,14,8,S);rect(12,7,8,3,0);
    block(3,9,27,19,D);block(2,8,26,19,t);
    rect(3,15,24,2,t[1]);lip(3,16,t);
    for(const x of [3,22]){
      block(x,9,5,7,S);block(x,21,5,5,S);screw(x+1,11);
      rect(x+1,16,2,5,D[1]);
    }
    if(medical){
      block(9,10,13,15,R);rect(10,11,11,12,F);
      rect(14,12,3,10,R[3]);rect(11,16,9,3,R[3]);
    }else{
      block(10,13,10,9,D);rect(12,16,6,2,t[5]);rect(13,19,4,1,S[4]);
    }
  }
  function syringe(t){
    angle=.72;
    rect(15,-1,1,8,S[4]);rect(16,1,1,6,S[1]);
    block(13,5,6,5,K);can(11,8,10,16,S);can(12,10,8,12,t);rect(14,11,1,8,t[5]);
    for(let y=12;y<=19;y+=3)rect(17,y,3,1,D[1]);
    rect(14,24,4,6,D[2]);rect(15,24,1,6,S[4]);block(9,21,14,5,D);block(11,28,10,5,t);
    put(15,7,F);rect(13,24,6,1,t[4]);
  }
  function vial(t,big){
    angle=.26;can(12,3,8,7,S);block(10,2,12,6,D);
    for(let j=0;j<4;j++)rect(12+2*j,3,1,3,S[3]);
    const q=big?6:9,w=32-2*q;
    can(q,9,w,20,S);can(q+1,11,w-2,16,t);
    rect(q+1,11,w-2,3,t[1]);rect(q+2,14,w-4,1,t[4]);
    put(13,11,t[5]);put(17,12,t[4]);rect(q+3,12,1,6,F);
    rect(q+2,18,w-4,6,W[3]);rect(q+2,18,2,6,W[4]);rect(14,19,4,4,t[2]);
    put(15,19,F);lip(q+1,26,S);
  }
  function roll(){
    shear=-.25;
    can(5,10,21,16,W);disk(15,10,10,6,W[4]);disk(15,10,7,4,W[2]);disk(15,10,5,3,W[3]);
    disk(15,10,3,2,D[1]);rect(11,5,7,1,F);
    rect(6,18,18,2,W[2]);rect(6,19,17,1,W[4]);
    rect(14,16,3,8,R[3]);rect(12,19,7,3,R[3]);
    shape([20,16,29,17,29,26,20,25],W[3]);line(20,16,28,17,F);rect(23,20,5,1,W[4]);
  }
  function bomb(t){
    angle=.29;
    ring(9,6,5,S);disk(9,6,2,2,0);
    can(10,5,11,8,D);can(7,10,18,19,t);
    disk(16,20,8,9,t[2]);disk(14,18,7,7,t[3]);
    for(let x=10;x<23;x+=4)rect(x,13,1,13,t[1]);
    for(let y=15;y<25;y+=4)rect(8,y,15,1,t[1]);
    lip(10,10,G);lip(12,5,S);rect(20,6,3,4,D[2]);
    line(21,6,25,9,D[1],3);line(25,9,25,20,D[1],3);
    line(22,6,26,9,S[4]);line(26,9,26,18,S[3]);put(13,13,F);
  }
  function chip(t,board){
    shear=-.17;
    if(board){
      block(3,3,26,26,D);block(4,4,24,24,V,2);
      for(let x=6;x<27;x+=4){
        rect(x,5,2,20,V[1]);rect(x,25,2,2,G[4]);line(x,7,x+2,9,V[4]);
      }
    }
    for(let n=0;n<6;n++){
      const c=8+n*3;
      rect(c,4,2,24,H[3]);rect(c,4,1,24,H[5]);rect(4,c,24,2,H[3]);rect(4,c,1,1,F);rect(26,c,2,1,F);
    }
    block(6,6,20,20,D);block(8,8,16,16,t);block(10,10,12,12,t,2);
    rect(12,12,7,7,t[3]);line(12,17,17,12,t[4],2);put(12,12,F);
    rect(18,18,3,1,t[1]);screw(7,22);
  }
  function core(t){
    angle=.92;
    can(9,1,14,30,D);
    can(10,4,12,24,t);rect(13,5,5,22,t[4]);rect(14,7,2,17,t[5]);
    for(const y of [2,23]){
      block(7,y,18,7,S);lip(8,y+3,D);
      for(let x=9;x<24;x+=4)rect(x,y+2,2,3,D[1]);
      rect(12,y+4,2,1,t[5]);
    }
    rect(10,9,1,14,t[4]);rect(20,9,1,14,t[1]);
    shine(18,13,t);shine(11,21,t,1);
  }
  function cog(t){
    for(let n=0;n<8;n++){
      const z=n*Math.PI/4;
      block(13+Math.round(Math.cos(z)*10),12+Math.round(Math.sin(z)*10),6,7,t);
    }
    ring(15,15,11,t);ring(15,15,7,D);ring(15,15,5,t);
    disk(15,15,3,3,0);
    for(let j=0;j<4;j++)screw(15+Math.round(8*Math.cos(j*Math.PI/2)),15+Math.round(8*Math.sin(j*Math.PI/2)));
  }
  function cable(t){
    for(let j=0;j<3;j++){
      const y=20-j*4;
      disk(15,y,11,7,t[1]);disk(14,y-1,10,6,t[3]);
      disk(14,y-2,9,5,t[4]);disk(14,y-1,8,4,t[2]);disk(14,y-1,6,3,t[0]);disk(14,y-1,5,2,0);
      rect(9,y+2,2,2,t[5]);put(16,y-6,t[5]);
    }
    line(20,9,27,17,t[2],3);line(22,9,28,16,t[4]);
    block(24,16,6,8,S);rect(26,22,2,4,G[4]);
    block(11,13,6,14,D);rect(12,15,4,1,S[4]);rect(12,20,4,1,S[3]);put(13,21,t[4]);
  }
  function ore(t){
    shear=-.07;
    shape([3,18,8,9,20,7,28,15,28,21,18,27,6,24],D[1]);
    shape([3,18,7,9,15,7,22,14,17,20,6,22],D[3]);
    shape([3,18,7,9,13,8,8,17],S[3]);
    for(let j=0;j<3;j++){
      const x=5+7*j,y=[11,2,9][j],h=22+2*(j%2);
      shape([x,y+4,x+4,y,x+8,y+4,x+8,h,x+4,h+1,x,h-1],t[1]);
      shape([x,y+4,x+4,y,x+8,y+4,x+5,y+7],t[4]);
      shape([x,y+4,x+4,y+6,x+4,h,x,h-2],t[3]);
      line(x+1,y+5,x+1,h-4,t[4]);line(x+6,y+7,x+6,h-2,t[2]);
      put(x+4,y+1,t[5]);rect(x+1,y+5,1,2,F);
    }
    shape([8,24,10,21,16,23,20,22,25,25,18,28,12,27],D[2]);line(10,21,15,23,D[4]);put(20,23,t[4]);
    shine(23,9,t);shine(11,17,t,1);
  }
  function flora(t){
    line(7,28,20,11,V[1],3);line(8,27,21,10,V[4]);
    shape([16,15,18,6,27,2,26,12,17,19],t[2]);
    shape([16,13,19,6,27,2,18,13],t[4]);
    shape([9,22,4,16,5,7,12,11,14,19],t[3]);
    shape([9,22,5,16,5,7,9,14],t[4]);
    shape([11,23,21,17,29,18,23,25,15,26],t[2]);
    line(13,23,26,19,t[4]);line(7,11,12,19,t[2]);line(16,16,24,6,t[5]);
    for(let n=0;n<3;n++){const x=[11,17,14][n],y=[20,19,23][n];disk(x,y,3,3,R[1]);disk(x,y-1,2,2,R[3]);put(x-1,y-2,F);}
  }
  function plans(t,k){
    shear=-.08;
    block(8,3,20,25,S);block(4,5,20,24,t);rect(7,8,14,17,t[2]);
    if(k){
      for(let n=0;n<4;n++)rect(8,15+2*n,n%2?7:11,1,t[4]);
      rect(8,9,4,4,t[5]);rect(14,9,5,1,t[4]);rect(14,12,4,1,t[3]);
      block(17,21,9,6,G);
    }else{
      for(let n=0;n<3;n++){rect(8,10+6*n,12,1,t[3]);rect(8+n*5,9,1,14,t[3]);}
      rect(10,12,7,7,t[4]);rect(11,13,5,5,t[2]);line(14,14,18,14,F);line(14,11,14,21,t[5]);rect(9,22,6,1,t[5]);
      lip(4,5,S);lip(4,26,S);
    }
  }
  function card(t){
    shear=-.35;
    block(3,7,26,19,W);rect(4,10,24,4,D[1]);rect(5,15,8,7,t[3]);
    line(5,19,9,15,t[4]);rect(15,16,10,2,t[1]);rect(15,19,7,1,t[2]);rect(14,22,13,2,t[3]);
    block(22,8,5,5,G);rect(6,23,4,1,S[2]);
    for(let j=0;j<3;j++)put(7+j*2,11,t[4]);
  }
  function token(t,star){
    ring(15,16,13,t);ring(15,15,11,t);disk(15,15,8,8,t[1]);
    if(star){
      shape([15,7,18,12,23,13,19,17,20,22,15,19,10,22,11,17,7,13,12,12],t[4]);
      line(15,9,15,15,F);line(9,13,15,15,t[5]);line(15,16,18,20,t[2]);
    }else{
      for(let j=0;j<3;j++){
        const w=j===1?10:7,x=j===0?13:10,y=j*4+10;
        line(x,y+1,x+w-2,y,t[4],2);put(x+2,y,F);
      }
    }
    shine(7,6,t);
  }
  function salvage(t,k){
    if(k===0||k===1){
      angle=k===1?-.7:.2;
      const c=k===1?S:t;
      block(7,3,18,27,D);block(8,4,16,24,c);
      lip(9,7,D);lip(9,23,D);rect(11,10,10,12,c[2]);
      rect(12,10,3,12,c[4]);rect(19,10,2,12,c[1]);rect(12,16,9,2,c[3]);
      if(k===0){rect(11,13,10,6,D[2]);rect(13,15,5,2,c[5]);put(19,16,T[4]);}
      return;
    }
    if(k===2){
      block(18,9,12,13,t);rect(21,12,6,7,0);can(4,6,19,21,t);
      disk(13,7,9,4,W[4]);disk(13,7,7,3,K[1]);rect(8,7,3,1,K[3]);
      rect(7,13,2,9,t[5]);rect(11,15,6,5,W[4]);rect(13,14,2,7,W[4]);return;
    }
    if(k===3){
      shear=-.15;
      block(4,8,24,18,D);block(7,4,10,7,S);
      block(6,9,21,6,t);ring(16,17,8,S);ring(16,17,6,D);disk(15,16,3,3,B[2]);put(14,14,T[5]);rect(22,11,3,1,F);return;
    }
    if(k===4){token(t,true);return;}
    if(k===5){cable(t);return;}
    angle=.47;
    block(11,2,10,28,t);rect(13,4,6,24,t[1]);for(let y=5;y<27;y+=4)rect(14,y,4,1,t[3]);
    ring(15,15,9,S);disk(15,15,6,6,D[1]);line(15,15,15,10,F);line(15,15,19,17,F);put(15,15,t[4]);put(12,12,t[4]);
  }
  switch(type){
    case 'gun':rifle([[1,7],[9,0],[4,0],[2,5],[3,6]][i%5][Math.floor(i/5)%2]);break;
    case 'energy':rifle([0,1,2,4,5,6,7,8][i%8],true);break;
    case 'tool':toolGun(i%8);break;
    case 'melee':blade(i%7);break;
    case 'ammo':bullet();break;
    case 'mod':accessory(i%8);break;
    case 'armor':{
      const t=[S,L,W,D,H][Math.floor(i/3)%5],q=[O,K,T,R,G][Math.floor(i/3)%5];
      if(i%3===0)helmet(t,q);else jacket(t,q,i%3===2);
      break;
    }
    case 'bag':if(i%2===0)pack(metal,accent);else caseBox(accent);break;
    case 'med':[()=>caseBox([W,S,R][Math.floor(i/4)%3],true),roll,()=>vial([V,T,U][Math.floor(i/4)%3]),()=>syringe([T,R,G][Math.floor(i/4)%3])][i%4]();break;
    case 'grenade':bomb(accent);break;
    case 'electronic':[()=>cable(K),()=>chip(accent,true),()=>core(accent),()=>salvage(accent,0),()=>chip(accent,false)][i%5]();break;
    case 'part':[()=>cog(metal),()=>cable(accent),()=>salvage(metal,1),()=>accessory(5),()=>salvage(accent,0)][i%5]();break;
    case 'ore':ore([C,S,O,V,U,G,T,R,P,H,B,W][i%12]);break;
    case 'chemical':vial(accent,!(i%2));break;
    case 'bio':if(i%2)flora(accent);else vial([V,T,P][i/2%3],true);break;
    case 'junk':salvage(accent,i%7);break;
    case 'blueprint':plans([B,C,U][i%3]);break;
    case 'key':card(accent);break;
    case 'log':plans([H,D,B,O][i%4],true);break;
    case 'cell':core([G,T,U,B,R][i%5]);break;
    case 'injector':syringe([T,R,V,U][i%4]);break;
    case 'coin':token([G,T,S,U][i%4]);break;
    case 'chip':chip([U,C,G,T][i%4],false);break;
    case 'badge':token([G,T,S,U][i%4],true);break;
    default:caseBox(S);break;
  }
  // Rasterize the finished piece on a centered pixel lattice.
  const c=Math.cos(angle),s=Math.sin(angle), b=new Uint8Array(48*48);
  let minX=47,maxX=0,minY=47,maxY=0;
  for(let y=-8;y<40;y++)for(let x=-8;x<40;x++){
    const u=x-15.5,v=y-15.5;
    const px=get(Math.round(u*c+v*s+15.5),Math.round(v*c-u*s+15.5)-Math.round(u*shear));
    if(!px)continue;
    b[x+8+(y+8)*48]=px;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  }
  const pixels=new Uint8Array(N*N);
  const x0=Math.floor((maxX+minX-31)*.5),y0=Math.floor((maxY+minY-31)*.5);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const p=(x0+x+8)+(y0+y+8)*48;
    pixels[x+y*N]=b[p]||((b[p-1]||b[p+1]||b[p-48]||b[p+48])?X:((b[p-49]||b[p-47])?2:0));
  }
  const png=encode(pixels);memo.set(id,png);return png;
}
globalThis.itemArt=art;
})();
