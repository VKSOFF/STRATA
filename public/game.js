window.STRATA_BUILD={"version":"0.9.17","build":"816ab0f9c3aebced7b63"};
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
(()=>{
'use strict'
const $=q=>document.querySelector(q),range=n=>Array.from({length:n},(_,i)=>i),pick=a=>a[Math.random()*a.length|0],clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x),ids=o=>Object.keys(o).map(Number),amt=o=>Object.values(o).reduce((a,b)=>a+b,0),money=n=>Math.floor(n).toLocaleString('ru-RU'),clock=n=>String(Math.floor(n/60)).padStart(2,0)+':'+String(Math.floor(n%60)).padStart(2,0),day=()=>Math.floor(Date.now()/86400000)
const D=[],levels=['Обычный','Необычный','Редкий','Эпический','Легендарный'],colors=['#e3e6fb','#58edbb','#69bbff','#d896ff','#ffc044'],mods='Прицел Магазин Глушитель Приклад Рукоять Ствол Фонарь Лазер'.split(' ')
function add(k,list,kg,base){
 list=typeof list==='string'?list.split('|'):list
 list.forEach((name,i)=>{
 let id=D.length,q=Math.floor(i*4/list.length),slot=id<45?'gun':k==='armor'?k:k==='bag'?(i%2?'safe':'bag'):k==='mod'?'m'+i%8:k==='ammo'?'round':k==='grenade'?'bomb':''
 if(id<45&&[20,21,29,37,44].includes(id)||id>=236)q=4
 if(k==='armor')q=i/3|0
 if(k==='bag')q=i>>1
 D.push({id,i,k,name,slot,q,kg,price:Math.round(base*[1,1.9,4,13,65][q]*(1+i%3*.09)),art:itemArt(k,i),trade:q<4})
 })
}
add('gun','Пистолет Крот|ПП Иней|Карабин Вектор|Помпа Кряж|Винтовка Дозор|Револьвер Яр|ПП Метель|Автомат Тайга|Двустволка Карст|Винтовка Тундра|Пистолет Искра|ПП Сойка|Автомат Полюс|Дробовик Заслон|Винтовка Штиль|Револьвер Буря|ПП Север|Автомат Разлом|Помпа Раскат|Винтовка Вершина|Пистолет Заря|ПП Орион',2.4,4100)
add('energy','Лазер Луч|Разрядник М2|Пульсар|Ионный резак|Плазмомёт|Шторм|Дуга|Фотон',2.6,5400)
add('tool','Гвоздомёт|Клепальщик|Шлакобой|Гарпун|Болтомёт|Рельсотрон|Пробойник|Копьё недр',3,3700)
add('melee','Монтажка|Тесак|Ледоруб|Кирка|Дубинка|Плазменный нож|Молот шахтёра',1,2200)
add('ammo',range(20).map(i=>['9 мм','5,6 мм','12 калибр','Импульс','Картридж'][i%5]+' · '+['штатный','бронебойный','огонь','взрыв'][i/5|0]),.4,480)
add('mod',range(30).map(i=>mods[i%8]+' М'+(1+(i>>3))),.3,1450)
add('armor',range(15).map(i=>['Шлем','Жилет','Костюм'][i%3]+' '+['Штольня','Дозор','Мерзлота','Титан','Цитадель'][i/3|0]),3,3200)
add('bag',range(10).map(i=>(i%2?'Сейф ':'Рюкзак ')+['Тропа','Склон','Дельта','Пик','Атлант'][i>>1]),1,2100)
add('med','Малая аптечка|Бинт|Кофеин|Реаниматор|Полевая аптечка|Гемостатик|Адреналин|Реаниматор М2|Нанокомплект|Биогель|Сверхстим|Реаниматор М3',.4,600)
add('grenade','Осколочная|Светошумовая|ЭМИ|Криогенная|Напалм|Дымовая|Фугас|Импульсная|Огненный рой|Сингулярность',.7,1400)
add('electronic','Провод|Диод|Микросхема|Аккумулятор|Конденсатор|Транзистор|Сервопривод|Датчик|Кварц|Модем|Процессор|Видеочип|Спектрометр|Нейроматрица|Квантовый блок',.4,1700)
add('part','Металлолом|Пружина|Шестерня|Подшипник|Поршень|Гидравлика|Шпиндель|Муфта|Фильтр|Редуктор|Коронка|Турбина|Гироскоп|Теплообменник|Сопло',.8,1300)
add('ore','Железо|Уголь|Медь|Никель|Серебро|Вольфрам|Титан|Платина|Рутений|Ванадий|Иридий|Холодный кварц',1,1800)
add('chemical','Смазка|Растворитель|Полимер|Смола|Сорбент|Топливо|Изотоп|Гелий-3',.5,1600)
add('bio','Мох|Грибница|Панцирь|Пыльца|Фермент|Сердце улья',.4,1800)
add('junk','Кружка|Мультитул|Компас|Карманные часы|Медаль|Термос|Серебряная цепь|Чёрный ящик|Плёнка|Бинокль|Радиостанция|Объектив|Старая монета|Резной идол|Кольцо|Золотая печать|Звёздный глобус|Призма|Старинная брошь|Камень зари',.6,3100)
add('blueprint',range(12).map(i=>'Схема №'+(i+1)),.1,4900)
add('key','Служебная карта|Ключ от шахты|Инженерный пропуск|Ключ диспетчера|Чип доступа|Мастер-ключ',.1,3600)
add('log','Лента диспетчера|Запись смотрителя|Полевой дневник|Скважина 17|Отчёт геолога|Последний вылет|Протокол сна|Код запуска|Чертёж лифта|Финальная передача|Ядро проходчика|Сердце часового|Яйцо матки|Печать капитана',.3,520)
// Keep the historic numeric IDs allocated. Only the original suit ID in each rarity is a new item.
function canonicalItem(i){return Number.isInteger(i)&&i>=95&&i<=109?97+3*Math.floor((i-95)/3):i}
for(let i=95;i<=109;i++)if(i!==canonicalItem(i)){
 const suit=D[canonicalItem(i)];D[i]={...suit,id:i,legacy:true,canonical:suit.id,trade:false}
}
const activeItems=D.filter(d=>!d.legacy)
// One-for-one conversions retain all items, without changing unrelated IDs, progress or cash.
function migrateSuitCounts(o){
 if(!o)return;
 for(const i of ids(o)){const j=canonicalItem(i);if(j!==i){o[j]=(o[j]||0)+o[i];delete o[i]}}
}
function migrateSuitRefs(a){return Array.isArray(a)?[...new Set(a.map(canonicalItem))]:a}
function migrateSuitState(state){
 if(!state)return;
 migrateSuitCounts(state.stock);
 for(const g of [state.gear,state.raid?.g])if(g&&g.armor!=null)g.armor=canonicalItem(g.armor);
 for(const i of ids(state.wear||{})){const j=canonicalItem(i);if(j!==i){state.wear[j]=Math.max(state.wear[j]||0,state.wear[i]);delete state.wear[i]}}
 for(const prop of ['fav','lock'])if(Array.isArray(state[prop]))state[prop]=migrateSuitRefs(state[prop]);
 for(const job of state.jobs||[])job.i=canonicalItem(job.i);
 const a=state.raid;if(!a)return;
 // A previously protected old stack must not silently insure a different unprotected stack of the same new suit.
 const protectedCounts={};for(const i of new Set(a.secure||[])){const j=canonicalItem(i);protectedCounts[j]=(protectedCounts[j]||0)+Math.min(a.bag?.[i]||0,a.secureLimit?.[i]??Infinity)}
 migrateSuitCounts(a.bag);
 if(Array.isArray(a.secure)){
  a.secure=migrateSuitRefs(a.secure);
  for(const [key,n] of Object.entries(protectedCounts)){const i=+key;if(i>=95&&i<=109&&n<(a.bag?.[i]||0))(a.secureLimit??={})[i]=n}
 }
 for(const b of a.boxes||[]){b.i=canonicalItem(b.i);migrateSuitCounts(b.items);migrateSuitCounts(b.native)}
}
const maps='Жилой сектор|Грузовой терминал|Споровая долина|Буровой комплекс|Обогатительная фабрика|Военный аэродром|Подземная лаборатория|Реакторный комплекс|Сверхглубокая шахта|Орбитальная станция'.split('|')
const stories=['В посёлке все часы остановились в 04:17. Последняя смена увела детей к терминалу.','Медицинские контейнеры с людьми отправили в лес. Получатель засекречен.','В корнях деревьев слышен сигнал. На коре выжжены номера скважин.','Из скважины прозвучал голос диспетчера, погибшего за год до аварии.','Кристаллы записывают нервные импульсы. Образцы забрали военные.','Пилоты вскрыли лабораторию, узнав, что приказ об эвакуации поддельный.','Тысячи людей погружены в сон. Машины приняли их общую память за командира.','Если разомкнуть контур реактора, сигнал пробуждения дойдёт до шахты.','Ядро передало код возврата. Осталось включить передатчик на орбите.','Внизу снова идут часы. В эфире звучат имена проснувшихся. Колония жива.']
const floors=[1,1,1,2,2,1,4,2,6,3],bossNames=['Проходчик','Часовой','Матка','Командир'],maxhp=[35,85,70,50,50,65,65],parts=['Голова','Грудь','Живот','Левая рука','Правая рука','Левая нога','Правая нога']
const skills=['Спринт +18%','Силы +35','Ноша +8 кг','Рывок дешевле на 50%','Перезарядка −25%','Урон +12%','Патроны +50%','Первый удар +50%','Щит +20','Лечение ×2','Одно воскрешение','Защита от взрывов','Шаги тише','Маскировка ночью','Тихий выстрел','Тень после рывка','Износ вдвое ниже','Детали в ящиках','Взлом шлюзов','Урон роботам +30%','Дальний сканер','Опыт за маяки ×2','Ещё один перевыбор','Взлёт быстрее на 3 с']
const effects=['Импульс|Рывок заряжает двойной выстрел','Метка|Повторные попадания сильнее на 25%','Сборка|Убийства дают 8 брони','Тень|Рывок скрывает на 2 секунды','Скорость|После победы скорость +40%','Дубль|Дополнительная пуля за выстрел','Осколки|Снаряды пробивают цель','Реакция|Побеждённые цели взрываются','Резерв|Каждая победа даёт 6 патронов','Разряд|Перезарядка оглушает соседей','Наниты|Усиленное лечение','Пульс|Без щита урон +55%','Регенерация|Лечение вне боя','Радар|Все противники на карте','Рама|Дополнительно 5 слотов и 8 кг','Сплав|Износ остановлен','Перегрузка|Урон +60%, входящий урон +25%','Сорвиголова|Скорость +30%','Очередь|Темп огня +50%','Шунт|Перезарядка вдвое быстрее','Хищник|Добивание слабых врагов','Контур|Плюс 50 брони','Каток|Перекат наносит урон','Холод|Попадания замедляют','Сапёр|Взрывы шире на 45%','До рассвета|Пережить смертельный удар','Стимулятор|Выносливость удвоена','Залп|Каждая пятая пуля тройная','Критик|Шанс двойного урона 25%','Дрейф|Прыжки не тратят сил'].map(x=>x.split('|'))
const combos=[[0,1,'Гроза','Взрывной удар после рывка'],[1,2,'Сталь','За метку +20 щита'],[3,4,'Засада','Двойной урон из тени'],[5,6,'Триада','Третий выстрел'],[7,24,'Сверхновая','Урон взрыва ×2'],[8,9,'Индукция','Разряд ранит'],[10,12,'Ремонт','Лечение чинит щит'],[11,16,'Ярость','Без щита урон ×2'],[13,14,'Курьер','Вес груза вдвое меньше'],[15,18,'Стабилизатор','Урон +30%'],[17,22,'Таран','Двойной урон рывка'],[19,27,'Шквал','Тройной урон каждый третий выстрел'],[20,23,'Хрупкость','Бонус по замедленным целям'],[21,25,'Бастион','Полное возрождение'],[26,29,'Полет','Рывок без задержки']]
function fresh(){return {cash:15000,tokens:2,stock:{0:1,38:1,97:1,110:1,120:4,123:2,142:7,157:9,172:5},gear:{gun:2,alt:0,round:46,bomb:132,armor:97,bag:112,safe:111},xp:0,level:1,points:1,known:[0,4],hot:[0,4],wear:{},plans:[],logs:[],jobs:[],work:1,storage:1,fav:[],lock:[],stats:[0,0,0,0,0],daily:{},high:0,cycle:0,zone:0,aim:1,music:true,fx:true,zoom:1,tag:'Пилот '+Math.floor(1000+Math.random()*8999),raid:null}}
let p=fresh(),r=null,view='main',menu='',s={},net={lots:[],top:[]},rev=0,online=false
// Recurring contract slots are independent of calendar days; epoch timestamps survive reload/offline time.
function contractDef(k,j){
 if(!Number.isInteger(k)||k<0||k>1||!Number.isInteger(j)||j<0||j>2)return null
 return {goal:[5,2,8][j]*(k?5:1),minutes:(k?[240,360,480]:[20,30,40])[j],cash:k?8000:1500,tokens:k?5:1,label:['Устранить противников','Успешно эвакуироваться','Вывезти добычу'][j]}
}
function ensureContracts(now=Date.now()){
 let changed=false
 if(!Array.isArray(p.contracts)){
  const d=Math.floor(now/86400000), legacy=p.daily||{}, periods=[d,-Math.floor((d+3)/7)]
  p.contracts=range(2).map(k=>range(3).map(j=>{
   const def=contractDef(k,j),old=Number(legacy[periods[k]]?.[j])||0
   // A negative legacy sentinel means reward already paid, even if later raids incremented it.
   return old<0?{progress:def.goal,readyAt:now+def.minutes*60000}:{progress:clamp(Math.floor(old),0,def.goal),readyAt:0}
  }));changed=true
 }
 for(let k=0;k<2;k++){
  if(!Array.isArray(p.contracts[k])){p.contracts[k]=[];changed=true}
  for(let j=0;j<3;j++){
   const def=contractDef(k,j),a=p.contracts[k][j]
   if(!a||!Number.isFinite(a.progress)||!Number.isFinite(a.readyAt)){p.contracts[k][j]={progress:0,readyAt:0};changed=true;continue}
   if(a.readyAt>0&&a.readyAt<=now){a.readyAt=0;a.progress=0;changed=true}
  }
 }
 return changed
}
function recordContractProgress(values,now=Date.now()){
 ensureContracts(now)
 for(let k=0;k<2;k++)for(let j=0;j<3;j++){
  const a=p.contracts[k][j],def=contractDef(k,j),gain=Number(values[j])||0
  if(!a.readyAt&&gain>0)a.progress=Math.min(def.goal,a.progress+Math.floor(gain))
 }
}
function claimContract(k,j,now=Date.now()){
 const def=contractDef(k,j);if(!def)return false
 ensureContracts(now);const a=p.contracts[k][j]
 if(a.readyAt||a.progress<def.goal)return false
 a.readyAt=now+def.minutes*60000;a.progress=def.goal;p.cash+=def.cash;p.tokens+=def.tokens
 return true
}
function inc(a,i,n=1){a[i]=(a[i]||0)+n;if(a[i]<=0)delete a[i]}
function receive(i,n=1){i=canonicalItem(i);inc(p.stock,i,n);if(D[i].k==='blueprint'&&!p.plans.includes(i))p.plans.push(i);if(i>=236&&!p.logs.includes(i))p.logs.push(i)}
const hot=i=>p.hot.includes(i),perk=i=>r.mods.includes(i),combo=i=>perk(combos[i][0])&&perk(combos[i][1]),rank=i=>D[i]?.q??-1,charge=i=>[1,2,3,2][i%4],power=()=>4+Math.floor(p.level/5)+Math.min(3,p.cycle),used=()=>p.hot.reduce((v,i)=>v+charge(i),0)
// Each pilot starts with two learned talents and one spending point. Every level adds a point.
function recoverTalentPoints(){
 const known=p.known;
 if(!Number.isSafeInteger(p.level)||p.level<1||!Number.isSafeInteger(p.points)||p.points<0||
 !Array.isArray(known)||new Set(known).size!==known.length||!known.includes(0)||!known.includes(4)||
 known.some(i=>!Number.isInteger(i)||i<0||i>=skills.length))return false;
 const remaining=Math.max(0,p.level-(known.length-2));
 if(p.points>=remaining)return false;
 p.points=remaining;return true;
}
function addPilotXP(xp){
 const old=p.level;
 p.xp+=xp;while(p.xp>=p.level*100){p.xp-=p.level*100;p.level++;p.points++}
 return p.level-old;
}
function changeTalent(i){
 if(!Number.isInteger(i)||i<0||i>=skills.length)return 'Неизвестный талант';
 if(!p.known.includes(i)){
  if(p.points<1)return 'Нет очков изучения. До следующего очка '+Math.max(0,p.level*100-p.xp)+' опыта.';
  p.points--;p.known.push(i);
  if(used()+charge(i)<=power()){p.hot.push(i);return 'Талант изучен и включён';}
  return 'Талант изучен. Для включения требуется ещё '+(used()+charge(i)-power())+' энергии.';
 }
 if(hot(i)){p.hot=p.hot.filter(a=>a!==i);return 'Талант выключен. Энергия освобождена.'}
 if(used()+charge(i)>power())return 'Не хватает '+(used()+charge(i)-power())+' энергии. Выключи другой талант.';
 p.hot.push(i);return 'Талант включён';
}

const cap=g=>[4,10,15,20,25,30][rank(g.bag)+1]+(r&&perk(14)?5:0),kg=g=>[5,15,22,30,40,50][rank(g.bag)+1]+(hot(2)?8:0)+(r&&perk(14)?8:0),weight=()=>ids(r.bag).reduce((n,i)=>n+D[i].kg*r.bag[i],0)*(combo(8)?.5:1),shield=g=>([0,30,50,75,100,125][rank(g.armor)+1])+(hot(8)?20:0)
function gun(id,g={}){
 let d=D[id],i=!d?7:id<22?id%5:id<30?5:id<38?6:7
 let [dmg,rate,clip,cal]=[[27,.35,12,0],[14,.13,26,0],[23,.2,24,1],[16,.73,6,2],[60,.86,6,1],[30,.27,20,3],[43,.49,9,4],[d?54:24,.4,0,-1]][i]
 return {i,cal,name:d?.name||'Кулаки',dmg:Math.round(dmg*(1+.2*(d?.q||0)+(g.m5!=null?.16:0))),rate,clip:Math.round(clip*(g.m1!=null?1.4:1))}
}
const price=(i,d=day())=>Math.ceil(D[canonicalItem(i)].price*(1+.14*Math.sin(canonicalItem(i)+d*.8))),sell=i=>Math.round(price(i)*(D[i].slot?.length?.valueOf()?.toString()?0.48:.75))


let keys={},stick={},mouse={},fire=false,hero={x:490,y:365},scene=[],fx=[],result='',big=false
let W=3050,H=2150
const home={x:270,y:1100},secret={x:2790,y:430},signal={x:2350,y:1480},names=['Гончая','Зонд','Старатель','Паук',...bossNames]
const v4World=()=>r?.world===4
const expandedWorld=()=>r?.world===2||r?.world===3||v4World()
// Deliberately different colony districts: local site clusters and street/rail networks.
const sectorProfiles=[
 {style:'habitat',wet:false,industrial:false,density:650,props:[2,2,9,10,3],sites:[[2,3],[3.1,3],[6.5,2.4],[7.6,2.4],[3.3,7],[6.7,7]],clusters:[[2.5,3],[7,2.5],[5,7]],route:[[[1,4.2],[9,4.2]],[[4.8,1],[4.8,9]],[[1,8.2],[9,8.2]]]},
 {style:'cargo',wet:false,industrial:true,density:595,props:[9,10,13,14,14,2],sites:[[2.1,2.1],[4.0,2.1],[6.1,2.1],[8.0,2.1],[2.1,7.6],[5,7.6],[8,7.6]],clusters:[[2.5,3.8],[5,3.8],[7.5,6.1]],route:[[[.8,5],[9.2,5]],[[1.0,3.4],[9,3.4]],[[1.0,6.6],[9,6.6]],[[5,1],[5,9]]]},
 {style:'spore',wet:true,industrial:false,density:930,props:[0,2,2,3,3,13],sites:[[1.8,2.5],[2.5,7.4],[7.5,3.5],[8.2,8.2]],clusters:[[2,2],[2,5.5],[1.8,8.6],[7,2],[8,5],[7.7,8]],route:[[[1.2,1.3],[2.8,4],[1.2,7.3],[2.5,9]],[[8.8,1.0],[7,4.2],[8.5,7.3],[7,9]]]},
 {style:'drilling',wet:true,industrial:false,density:690,props:[2,9,9,11,13],sites:[[2.1,2.2],[2.1,5],[2.1,8],[7.5,2.2],[7.5,7.5]],clusters:[[2.2,2.2],[2.2,5],[2.2,8],[7.5,2.2],[7.5,7.5]],route:[[[2.9,1],[2.9,9]],[[6.9,1],[6.9,9]],[[.8,5.1],[9.2,5.1]]]},
 {style:'refinery',wet:true,industrial:true,density:760,props:[9,10,11,12,13,14],sites:[[1.8,2],[3,3.4],[1.8,7.4],[7,2],[8.3,3.5],[7.1,7.4]],clusters:[[2,3],[2,7],[7.5,3],[7.5,7]],route:[[[1,4.8],[3.6,4.8],[3.6,8.3],[1,8.3]],[[6.4,1.7],[9,1.7],[9,5.8],[6.4,5.8]],[[.9,5.5],[9.1,5.5]]]},
 {style:'airfield',wet:false,industrial:true,density:440,props:[2,9,10,14],sites:[[1.6,2],[1.6,4.1],[1.6,6.1],[8.4,7.8]],clusters:[[1.5,2],[1.5,5],[8.5,8]],route:[[[4.5,.9],[4.5,9.1]],[[5.5,.9],[5.5,9.1]],[[1.8,2.8],[4.5,2.8]],[[5.5,7.7],[8.8,7.7]]]},
 {style:'laboratory',wet:false,industrial:true,density:660,props:[9,10,12,13,14],sites:[[2.1,2.1],[5,2.1],[7.9,2.1],[2.1,5],[7.9,5],[2.1,7.9],[7.9,7.9]],clusters:[[2.3,2.3],[7.7,2.3],[2.3,7.7],[7.7,7.7]],route:[[[3.5,3.5],[6.5,3.5],[6.5,6.5],[3.5,6.5],[3.5,3.5]],[[5,.9],[5,9.1]],[[.9,5],[9.1,5]]]},
 {style:'reactor',wet:true,industrial:true,density:770,props:[9,11,12,13,13,14],sites:[[1.6,3],[3.0,7.4],[7.0,2.5],[8.4,5.0],[7.0,8.0]],clusters:[[1.8,3.2],[3,7],[7,2.5],[8.3,5],[7,8]],route:[[[1,2],[3.4,2],[3.4,8],[1,8]],[[9,2],[6.6,2],[6.6,8],[9,8]],[[1,5.2],[9,5.2]]]},
 {style:'mine',wet:false,industrial:false,density:810,props:[2,2,2,9,11,13],sites:[[2.1,8.1],[5,5],[8.2,2.2],[8.3,8.4]],clusters:[[1.6,1.6],[3.7,3.5],[6.4,6.4],[8.6,8.6],[1.4,7.8]],route:[[[.8,8.4],[3.4,6.5],[4.1,4.2],[6.6,3.2],[8.6,.9]],[[4.1,4.2],[7.2,6.3],[9.1,8.1]]]},
 {style:'orbital',wet:false,industrial:true,density:635,props:[9,10,11,12,14],sites:[[1.8,5],[3.2,2.1],[6.8,2.1],[8.2,5],[5,8]],clusters:[[1.8,5],[3.2,2.1],[6.8,2.1],[8.2,5],[5,8]],route:[[[5,1],[8.5,3],[8.5,7],[5,9],[1.5,7],[1.5,3],[5,1]],[[5,1],[5,9]],[[1,5],[9,5]]]}
]
let routes=[],riverConfig=null,layoutFlipX=false,layoutFlipY=false,landing={x:380,y:1100},starterPoints=[]
const zonePoint=(x,y)=>({x:x*480,y:y*480})
function segmentDistance(x,y,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
 return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)
}
function nearRoute(x,y,margin){
 return routes.some(path=>path.slice(1).some((b,i)=>segmentDistance(x,y,path[i],b)<margin))
}
function nearBridgeApproach(x,y,pad=0){return hasWater(r.z)&&bridges.some(v=>Math.abs(y-v)<50+pad&&Math.abs(Math.abs(x-riverX(v))-bridgeHalf)<65+pad)}
function configureV4(){
 const rnd=seeded((r.mapSeed^0x7d37ac39)>>>0),profile=sectorProfiles[r.z]
 layoutFlipX=rnd()<.5;layoutFlipY=rnd()<.5
 const transform=(x,y)=>zonePoint(layoutFlipX?10-x:x,layoutFlipY?10-y:y)
 riverConfig=profile.wet?{center:2400+(rnd()-.5)*410,amp:110+rnd()*90,frequency:.0019+rnd()*.00075,phase:rnd()*6.28,secondary:30+rnd()*30,width:86+rnd()*16}:null
 bridges=profile.wet?[1240+Math.round(rnd()*460),3020+Math.round(rnd()*590)]:[]
 const n=profile.wet?Math.floor(rnd()*2)*2:Math.floor(rnd()*4)
 const edge=(side,t)=>side===0?{x:420,y:t}:side===1?{x:t,y:420}:side===2?{x:W-420,y:t}:{x:t,y:H-420}
 Object.assign(home,edge(n,720+rnd()*3360));Object.assign(secret,edge((n+2)%4,720+rnd()*3360))
 const dir=[{x:1,y:0},{x:0,y:1},{x:-1,y:0},{x:0,y:-1}][n]
 landing={x:home.x+dir.x*128,y:home.y+dir.y*128}
 starterPoints=[{x:landing.x+dir.x*150,y:landing.y+dir.y*150},{x:landing.x+dir.x*228-dir.y*85,y:landing.y+dir.y*228+dir.x*85}]
 let objective={x:W-home.x,y:H-home.y}
 for(let i=0;i<80;i++){
  const q={x:600+rnd()*3600,y:600+rnd()*3600}
  if(dist(q,home)>1950&&dist(q,secret)>600&&!riverDepth(q.x,q.y,r.z)&&!bridgeAt(q.x,q.y,r.z)){objective=q;break}
 }
 Object.assign(signal,objective)
 routes=profile.route.map(path=>path.map(([x,y])=>{const q=transform(x,y);return {x:q.x+(rnd()-.5)*85,y:q.y+(rnd()-.5)*85}}))
 const junctions=routes.flat()
 for(const a of [home,landing,secret,signal]){const nearest=junctions.reduce((p,q)=>dist(a,p)<dist(a,q)?p:q);routes.push([{x:a.x,y:a.y},nearest])}
 if(profile.wet)for(const y of bridges){const x=riverX(y);routes.push([{x:x-320,y},{x:x+320,y}])}
}
function setRaidWorld(){
 W=expandedWorld()?4800:3050;H=expandedWorld()?4800:2150
 if(v4World()){configureV4();return}
 Object.assign(home,{x:270,y:1100});Object.assign(secret,expandedWorld()?{x:4440,y:860}:{x:2790,y:430})
 Object.assign(signal,expandedWorld()?{x:3730,y:3690}:{x:2350,y:1480})
 routes=[];riverConfig=null;layoutFlipX=layoutFlipY=false;bridges=[1560,3180];landing={x:380,y:1100};starterPoints=[{x:526,y:1100},{x:654,y:1008}]
}
let buildings=[],relief=[],propIndex,propIndexSource,sceneWorld
const broadphase=180
function mapIndex(){
 propIndex=new Map();propIndexSource=scene
 for(const a of scene){
  if(!footprints[a.k])continue
  for(let col=Math.floor((a.x-a.w*.55-10)/broadphase);col<=Math.floor((a.x+a.w*.55+10)/broadphase);col++)
   for(let row=Math.floor((a.y-a.w*.48-10)/broadphase);row<=Math.floor((a.y+a.w*.48+10)/broadphase);row++){
    const key=col+row*100,list=propIndex.get(key)||[];list.push(a);propIndex.set(key,list)
   }
 }
}
function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function buildV4Landscape(){
 const p=sectorProfiles[r.z],rnd=seeded((r.mapSeed^0xefe59741)>>>0)
 // seed chooses mirrored orientations independently of landmark location
 const point=(x,y)=>zonePoint(layoutFlipX?10-x:x,layoutFlipY?10-y:y)
 const goals=[home,secret,signal,landing,...starterPoints]
 const valid=(x,y,w,h)=>x>240&&x<W-240&&y>240&&y<H-240&&
  goals.every(a=>dist(a,{x,y})>Math.max(300,w*.7))&&
  buildings.every(b=>Math.abs(x-b.x)>(w+b.w)/2+95||Math.abs(y-b.y)>(h+b.h)/2+100)&&
  (!p.wet||Math.abs(x-riverX(y))>riverWidth()+w/2+100)&&!nearRoute(x,y,Math.min(w,h)*.47)
 buildings=[]
 for(let i=0;i<p.sites.length;i++){
  const base=point(...p.sites[i]),w=210+Math.round(rnd()*95),h=150+Math.round(rnd()*65)
  for(let n=0;n<65;n++){
   const x=base.x+(rnd()-.5)*(n<20?400:1500),y=base.y+(rnd()-.5)*(n<20?400:1500)
   if(valid(x,y,w,h)){buildings.push({x,y,w,h,variant:(r.z+i)%4});break}
  }
 }
 for(let n=0;n<100&&buildings.length<3;n++){
  const x=400+rnd()*4000,y=400+rnd()*4000
  if(valid(x,y,260,184))buildings.push({x,y,w:260,h:184,variant:(r.z+n)%4})
 }
 const clusters=p.clusters.map(([x,y])=>point(x,y))
 relief=[]
 for(let i=0;i<(p.industrial?8:17);i++){
  const q=clusters[i%clusters.length],x=clamp(q.x+(rnd()-.5)*820,250,W-250),y=clamp(q.y+(rnd()-.5)*820,250,H-250)
  if(goals.some(a=>dist(a,{x,y})<190)||buildings.some(b=>insideBuilding(x,y,b,95)))continue
  relief.push({x,y,rx:160+rnd()*210,ry:115+rnd()*120,phase:rnd()*8,kind:(r.z+i)%6})
 }
}
function buildLandscape(){
 if(v4World())return buildV4Landscape()
 // Do not store scenery in the save: positions are fixed by sector + the raid's world version.
 const rand=seeded(826+r.z*51)
 const sites=[r.world===3?[815,1115,238,166]:[872,1335,238,166],[1770,2860,292,204],[3060,1980,276,184],[4070,3370,326,222],[3460,960,250,176]]
 buildings=sites.map(([x,y,w,h],i)=>({x:x+(i?Math.floor((rand()-.5)*140):0),y:y+(i?Math.floor((rand()-.5)*220):0),w,h,variant:(r.z+i)%4}))
 // Low slopes don't block movement; cliff-face boulders are normal solid scenery.
 relief=Array.from({length:15},(_,i)=>{
 const right=i%2,x=(right?2940:480)+rand()*(right?1500:1430),y=410+rand()*3950
 return {x,y,rx:160+rand()*210,ry:115+rand()*120,phase:rand()*8,kind:(r.z+i)%6}
 })
 if(r.world===3)relief.push({x:580,y:1390,rx:190,ry:115,phase:1.9,kind:r.z%6})
}
function terrain(){
 setRaidWorld();scene=[];buildings=[];relief=[]
 if(!expandedWorld()){
  const rnd=seeded(71+r.z*126)
  for(let i=0;i<590;i++){
   let x=rnd()*W,y=rnd()*H,k=i<12?9+(i+r.z)%4:i<210?(r.z>=6?13+(i%2):rnd()<.7?0:1):i<290?2:3
   let w=k>=9?(i<12?155:54):[72,98,63,38][k]
   if([home,secret,signal,...r.boxes].every(a=>dist(a,{x,y})>Math.max(a===home||a===secret?152:40,w*.65)))scene.push({x,y,k,w:w*(.7+rnd()*.6)})
  }
  scene=scene.filter(a=>!footprints[a.k]||[home,secret,signal,...r.boxes].every(b=>dist(a,b)>Math.max(b===home||b===secret?170:85,a.w*.7)))
 }else{
  buildLandscape()
  const rnd=seeded(v4World()?(r.mapSeed^0x5812f36b)>>>0:71+r.z*126),goals=[home,secret,signal,...(v4World()?[landing]:[]),...r.boxes.filter(a=>!a.drop)]
  const add=(x,y,k,w)=>{
   if(x<85||y<85||x>W-85||y>H-85||goals.some(a=>dist(a,{x,y})<Math.max(a===home||a===secret?195:96,w*.85)))return
   if(buildings.some(b=>Math.abs(x-b.x)<b.w/2+96&&Math.abs(y-b.y)<b.h/2+116))return
   if(riverDepth(x,y,r.z)||bridgeAt(x,y,r.z))return
   if(v4World()&&nearRoute(x,y,52+w*.34))return
   if(footprints[k]&&hasWater(r.z)&&bridges.some(v=>Math.abs(y-v)<50+w*.28&&Math.abs(Math.abs(x-riverX(v))-bridgeHalf)<65+w*.4))return
   scene.push({x,y,k,w})
  }
  if(v4World()){
   const p=sectorProfiles[r.z],clusters=p.clusters.map(([x,y])=>[layoutFlipX?10-x:x,layoutFlipY?10-y:y])
   for(let i=0;i<p.density;i++){
    const q=clusters[i%clusters.length],clustered=i%5!==0
    const x=clustered?q[0]*480+(rnd()-.5)*1450:rnd()*W,y=clustered?q[1]*480+(rnd()-.5)*1450:rnd()*H
    // More mechanical ruins and rock clusters; only alien spore fields retain flora silhouettes.
    const k=p.props[Math.floor(rnd()*p.props.length)],base=k>=9?(i%9===0?152:72):[90,98,80,40][k]
    add(x,y,k,base*(.72+rnd()*.56))
   }
   for(const a of relief)for(let i=0;i<5;i++){const t=a.phase+i*.58;add(a.x+Math.cos(t)*a.rx*.85,a.y+Math.sin(t)*a.ry*.72,p.industrial?13:2,75+rnd()*40)}
  }else{
   for(let i=0;i<1040;i++){
    const x=rnd()*W,y=rnd()*H,k=i<24?9+(i+r.z)%4:i<443?(r.z>=6?13+i%2:rnd()<.77?0:1):i<578?2:3
    add(x,y,k,(k>=9?(i<24?188:78):[106,116,85,42][k])*(.75+rnd()*.48))
   }
   for(const a of relief)for(let i=0;i<5;i++){
    const t=a.phase+i*.41
    add(a.x+Math.cos(t)*a.rx*.8,a.y+Math.sin(t)*a.ry*.72,r.z>=6?13+i%2:2,84+rnd()*40)
   }
  }
 }
 mapIndex();sceneWorld=r;nextRouteAt=0
}
function spawn(x,y,k){
 const hp=Math.round([49,45,95,78,760,900,930,1050][k]*(1+r.z*.09))
 const e={id:Math.random(),x,y,k,hp,max:hp,cd:1,t:0,phase:0,face:1,deck:0};r.foes.push(e);if(sceneWorld===r)clearSpawn(e)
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
// Discovery belongs to the individual persistent crate, not its contents or opened status.
function discoverCrates(){
 if(!r)return
 for(const a of r.boxes)if(a.k!==15&&!a.mapSeen&&dist(a,r)<=175&&!wallBetween(r.x,r.y,a.x,a.y))a.mapSeen=true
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
const healingField=i=>D[i]?.k==='med'?(i%4===3?'revive':'med'):null
const healingCap=field=>field==='revive'?1:3
const healingSpace=i=>{const field=healingField(i);return field?Math.max(0,healingCap(field)-(r[field]||0)):0}
function storeHealing(i,n){
 const field=healingField(i);r[field]=(r[field]||0)+n;inc(r.healingItems??={},i,n)
}
function healingIds(field){return ids(r.healingItems||{}).filter(i=>healingField(i)===field)}
function refillMedicine(i){
 if(!r||!healingField(i)||!r.bag[i])return 0
 const n=Math.min(r.bag[i],healingSpace(i))
 if(!n)return 0
 inc(r.bag,i,-n);storeHealing(i,n)
 if(r.secureLimit?.[i]!=null)r.secureLimit[i]=Math.min(r.secureLimit[i],r.bag[i]||0)
 if(!r.bag[i]){r.secure=r.secure?.filter(v=>v!==i);if(r.secureLimit)delete r.secureLimit[i]}
 return n
}
function medicalOptions(){
 if(!r)return []
 const idsInReserve=healingIds('med'),legacy=Math.max(0,(r.med||0)-idsInReserve.reduce((n,i)=>n+r.healingItems[i],0))
 return [...(legacy?[{id:'legacy',count:legacy}]:[]),...idsInReserve.map(i=>({id:i,count:r.healingItems[i]}))]
}
function selectedMedicine(){return r?.medChoice??medicalOptions()[0]?.id}
function medicineName(id){return id==='legacy'?'Стартовая аптечка':D[id]?.name||'Нет аптечек'}
function medicineLabel(){const id=selectedMedicine(),available=medicalOptions().find(v=>v.id===id);return medicineName(id)+(id!=null&&!available?' · закончилась':available?' ×'+available.count:'')}
function startHealing(){
 if(!r||r.dead||r.heal||!r.med||health()>=amt(maxhp))return false
 const pick=selectedMedicine()
 if(!medicalOptions().some(v=>v.id===pick&&v.count>0))return false
 if(pick==='legacy')r.med--
 else {inc(r.healingItems,pick,-1);r.med--}
 r.heal=1.6;return true
}
function chooseMedicine(id){
 if(!medicalOptions().some(v=>v.id===id&&v.count>0))return false
 r.medChoice=id
 startHealing()
 save();return true
}
function weaponRecord(owner,i,n=1){
 const records=owner?.weaponRecords?.[i]||[],taken=records.splice(0,n)
 if(!records.length&&owner?.weaponRecords)delete owner.weaponRecords[i]
 return taken
}
function addWeaponRecord(owner,i,records){
 if(records.length)(owner.weaponRecords??={})[i]=[...(owner.weaponRecords[i]||[]),...records]
}
function loanedSlot(a=r){
 return a.loanSlot===false?null:a.loanSlot|| (a.mode===1&&!a.found?(a.g.gun===0?'gun':a.g.alt===0?'alt':null):null)
}
function clampSecure(i){
 if(r.secureLimit?.[i]!=null)r.secureLimit[i]=Math.min(r.secureLimit[i],r.bag[i]||0)
 if(!r.bag[i]){r.secure=r.secure?.filter(v=>v!==i);if(r.secureLimit)delete r.secureLimit[i]}
}
// Atomic exchange. Removed gun returns to backpack with its exact loaded and spare ammo.
function equipRaidWeapon(i,slot,fromBox=false){
 if(!r||r.dead||!Number.isInteger(i)||i<0||i>=45||!['gun','alt'].includes(slot))return 'Недоступное действие'
 const box=fromBox?openBox():null
 if(fromBox&&!reachableBox(box))return 'Контейнер вне доступа'
 const source=fromBox?boxItems(box):r.bag
 if(!source[i])return 'Предмета нет'
 const other=slot==='gun'?'alt':'gun',old=r.g[slot]
 if(old===i)return 'Это оружие уже в ячейке'
 if(r.g[other]===i)return 'Такое же оружие уже во второй ячейке'
 const projected={...r.bag}
 if(!fromBox)inc(projected,i,-1)
 if(old!=null)inc(projected,old)
 const limit=cap(r.g),mass=ids(projected).reduce((n,j)=>n+D[j].kg*projected[j],0)*(combo(8)?.5:1)
 if(ids(projected).length>Math.max(limit,ids(r.bag).length)||mass>Math.max(kg(r.g),weight())+1e-7||old!=null&&projected[old]>250)return 'Не хватает места или грузоподъёмности для старого оружия'
 let [record]=weaponRecord(fromBox?box:r,i)
 const existingLoan=loanedSlot(),wasLoan=existingLoan===slot
 inc(source,i,-1)
 if(!fromBox)clampSecure(i)
 if(old!=null){
  inc(r.bag,old)
  const shared=r.g[other]===old
  addWeaponRecord(r,old,[{mag:shared?0:r.mag[old]||0,ammo:shared?0:r.ammo[old]||0,loan:wasLoan}])
  if(!shared){delete r.mag[old];delete r.ammo[old]}
 }
 r.g[slot]=i
 r.mag[i]=record?.mag??gun(i,r.g).clip;r.ammo[i]=record?.ammo??(fromBox&&(box.native[i]||0)>0?gun(i,r.g).clip*4:0)
 r.loanSlot=record?.loan?slot:wasLoan?false:existingLoan||false
 r.activeWeapon=slot;r.wait=0;r.cd=Math.max(r.cd||0,.25);r.flash=0;r.found=true;fire=false
 if(fromBox){
  const fresh=record?0:Math.min(1,box.native[i]||0);inc(box.native,i,-fresh);box.taken=!ids(source).length;if(!box.taken)box.i=ids(source)[0]
  if(fresh){r.loot+=fresh;gain(fresh)}
 }
 return ''
}

function consumeHealing(field){
 const items=healingIds(field)
 if(items.length&&r[field]<=items.reduce((sum,i)=>sum+r.healingItems[i],0))inc(r.healingItems,items[0],-1)
 r[field]--
}
function returnHealing(field,fallback,starter){
 let legacy=r[field]||0
 for(const i of healingIds(field)){const n=Math.min(legacy,r.healingItems[i]);if(n)receive(i,n);legacy-=n}
 if(legacy>starter)receive(fallback,legacy-starter)
}

const openBox=()=>r?.boxes[s.box]
const reachableBox=a=>a&&a.k!==15&&dist(r,a)<83&&bridgePlaneClear(r,{...a,deck:boxDeck(a)})&&(typeof wallBetween!=='function'||!wallBetween(r.x,r.y,a.x,a.y))
function transferBox(i,n,intoBag=true,quick=false,defer=null){
 const a=openBox(),d=D[i];if(!reachableBox(a)||!d)return 'Контейнер вне доступа'
 const items=boxItems(a),from=intoBag?items:r.bag,to=intoBag?r.bag:items
 if(!Number.isInteger(n)||n<1||!(from[i]>=n))return 'Недостаточно предметов'
 let packed=n,tracked=0
 if(quick){
  if(!intoBag||n!==1)return 'Недоступное действие'
  if(i<45&&r.g.gun==null&&r.g.alt==null){const taken=weaponRecord(a,i)[0];tracked=Number(!!taken);r.g.gun=i;r.activeWeapon='gun';r.found=true;r.mag[i]=taken?.mag??weapon().clip;r.ammo[i]=taken?.ammo??((a.native[i]||0)>0?weapon().clip*4:0);if(taken?.loan)r.loanSlot='gun';packed=0}
  else return 'Предмет нельзя использовать сейчас'
 }else{
  const field=intoBag?healingField(i):null,ready=field?Math.min(n,healingSpace(i)):0
  packed=n-ready
  const reason=intoBag?(packed?bagLimit(i,packed):''):((!to[i]&&ids(to).length>=12)?'В контейнере нет свободного слота':(to[i]||0)+n>250?'В контейнере лимит стопки 250 шт.':'')
  if(reason)return 'Нельзя переместить: '+reason
  if(packed){inc(to,i,packed);if(i<45){const records=weaponRecord(intoBag?a:r,i,packed);tracked=records.length;addWeaponRecord(intoBag?r:a,i,records)}}
  if(ready)storeHealing(i,ready)
 }
 inc(from,i,-n)
 if(!intoBag){if(r.secureLimit?.[i]!=null)r.secureLimit[i]=Math.min(r.secureLimit[i],r.bag[i]||0);if(!r.bag[i]){r.secure=r.secure?.filter(v=>v!==i);if(r.secureLimit)delete r.secureLimit[i]}}
 if(intoBag){
  const fresh=Math.min(n-tracked,a.native[i]||0);inc(a.native,i,-fresh)
  if(packed&&safe()&&(!r.secure||r.secure.length<safe())&&!r.secure?.includes(i)&&rank(i)<4)(r.secure??=[]).push(i)
  if(fresh){
   if(i<45&&packed){const clip=gun(i,r.g).clip;addWeaponRecord(r,i,Array.from({length:fresh},()=>({mag:clip,ammo:clip*4,loan:false})))}
   if(hot(17)&&!bagLimit(157))inc(r.bag,157)
   r.loot+=fresh
   if(defer)defer.xp+=fresh
   else gain(fresh)
  }
  if(!defer)beep(740)
 }
 a.taken=!ids(items).length
 if(!a.taken)a.i=ids(items)[0]
 return ''
}
function takeFromBox(chosen){
 const a=openBox();if(!reachableBox(a))return {moved:0,notice:'Контейнер вне доступа'}
 const items=boxItems(a),batch={xp:0}
 let moved=0,remaining=0,blocked=''
 for(const i of chosen){
  const count=items[i]||0
  if(!count)continue
  let lo=0,hi=count
  // Maximum admissible part of this stack, including medicine that fits in its own pockets.
  const medical=healingSpace(i)
  while(lo<hi){
   const mid=Math.ceil((lo+hi)/2)
   if(mid>medical&&bagLimit(i,mid-medical))hi=mid-1;else lo=mid
  }
  if(lo<count){remaining+=count-lo;blocked||=bagLimit(i,Math.max(1,count-medical))}
  if(lo&&!transferBox(i,lo,true,false,batch))moved+=lo
 }
 if(moved)beep(740)
 if(batch.xp)gain(batch.xp)
 return {moved,notice:remaining?(moved?'Забрано: '+moved+' · Осталось: '+remaining+' (не поместилось)':'Не поместилось: '+blocked):moved?'Забрано: '+moved:''}
}
function leaveToBox(chosen){
 const a=openBox();if(!reachableBox(a))return {moved:0,notice:'Контейнер вне доступа'}
 const items=boxItems(a)
 let moved=0,remaining=0
 for(const i of new Set(chosen)){
  const count=r.bag[i]||0
  if(!count)continue
  const room=(items[i]||ids(items).length<12)?Math.max(0,250-(items[i]||0)):0
  const n=Math.min(count,room)
  const sent=n&&!transferBox(i,n,false)?n:0
  moved+=sent;remaining+=count-sent
 }
 return {moved,notice:remaining?(moved?'Оставлено: '+moved+' · Осталось: '+remaining+' (нет места в контейнере)':'В контейнере не хватает места'):moved?'Оставлено: '+moved:''}
}
function launch(mode,world=4,mapSeed=(Math.random()*4294967296)>>>0){
 quickMenu='';pausedRaidUI=null
 let g=mode===0?{}:mode===1?{gun:0,bag:110}:{...p.gear}
 if(mode===2)p.gear={}
 r=p.raid={...home,x:380,z:p.zone,world,...(world===4?{mapSeed:mapSeed>>>0}:{}),deck:0,g,mode,t:0,sun:Math.random(),hp:[...maxhp],st:100,armor:shield(g),bag:{},boxes:[],foes:[],shots:[],mods:[],kills:0,loot:0,xp:0,next:2,retry:1+Number(hot(22)),revive:+hot(10),med:mode===1?1:0,bombs:g.bomb!=null?2:0,face:1,cd:0,roll:0,jump:0,wait:0,heal:0,hit:0,hide:0,fast:0,noise:0,extract:0,num:0,lights:false,mag:{},ammo:{},event:48,log:false}
 if(mode===2)for(let i of ids(p.stock).filter(i=>D[i].k==='med')){
 let n=Math.min(p.stock[i],i%4===3?1-r.revive:3-r.med)
 if(n>0){inc(p.stock,i,-n);storeHealing(i,n)}
 }
 for(let i of [g.gun,g.alt])if(i!=null){let a=gun(i,g);r.mag[i]=a.clip;r.ammo[i]=a.clip*(hot(6)?9:6)}
 setRaidWorld();Object.assign(r,landing);buildLandscape()
 let rand=seeded(v4World()?(r.mapSeed^0x3c421a35)>>>0:78+r.z*19),lootRand=v4World()?seeded((r.mapSeed^0x18bf23)>>>0):Math.random
 function box(x,y,k,i,extra=false){const a={x,y,k,i};if(k!==15){a.items=containerLoot(k,i,lootRand,extra);a.native={...a.items};a.i=ids(a.items)[0]}r.boxes.push(a)}
 box(starterPoints[0].x,starterPoints[0].y,4,mode===0?0:157);box(starterPoints[1].x,starterPoints[1].y,6,120);box(signal.x,signal.y,15,236+r.z)
 // Guaranteed loot in the buildings, with fewer scattered boxes. Raid loot never respawns.
 const indoorRand=seeded((r.mapSeed^0x543c7d91)>>>0)
 for(let i=0;i<buildings.length;i++){
  const b=buildings[i],k=i===0?6:i%2?4:5
  if(!v4World()){box(b.x+(i%2?-44:42),b.y-26,k,null,true);continue}
  // Three wall positions and a free-standing case; keep feet inside the walkable room.
  const kind=i===0?Math.floor(indoorRand()*2):(i+Math.floor(indoorRand()*4))%4
  let x=b.x+(indoorRand()-.5)*b.w*.42,y=b.y+(indoorRand()-.5)*b.h*.32,lean=0
  if(kind===0||kind===1){
   const side=kind===0?-1:1
   x=b.x+side*(b.w/2-27-indoorRand()*5)
   y=b.y-b.h*.20+(indoorRand()-.5)*b.h*.30
   lean=side*(.10+indoorRand()*.06)
  }else if(kind===2)y=b.y-b.h/2+49+indoorRand()*7
  box(x,y,k,null,true)
  if(lean)r.boxes.at(-1).lean=lean
 }
 for(let i=0,attempt=0;i<(v4World()?24-buildings.length:19)&&attempt++<(v4World()?500:130);){
  const x=460+rand()*(W-680),y=190+rand()*(H-380)
  if(buildings.some(b=>Math.abs(x-b.x)<b.w/2+100&&Math.abs(y-b.y)<b.h/2+100))continue
  if([home,secret,...(v4World()?[landing]:[]),...r.boxes].some(b=>dist(b,{x,y})<170)||bridgeAt(x,y,r.z)||(v4World()&&nearBridgeApproach(x,y,70)))continue
  box(x,y,i%6===0?5:i%6===2?6:4,null,true);i++
 }
 if(v4World()){
  for(let i=0,tries=0;i<42&&tries++<300;){
   const x=220+rand()*(W-440),y=220+rand()*(H-440)
   if(dist({x,y},home)<600||buildings.some(b=>insideBuilding(x,y,b,30))||bridgeAt(x,y,r.z))continue
   spawn(x,y,i%4);i++
  }
  let boss={x:signal.x+210,y:signal.y}
  for(let i=0;i<24;i++){const a=i*Math.PI/12,q={x:signal.x+Math.cos(a)*235,y:signal.y+Math.sin(a)*235};if(q.x>90&&q.y>90&&q.x<W-90&&q.y<H-90&&!buildings.some(b=>insideBuilding(q.x,q.y,b,30))&&!bridgeAt(q.x,q.y,r.z)){boss=q;break}}
  spawn(clamp(boss.x,90,W-90),clamp(boss.y,90,H-90),4+r.z%4)
  for(let e of net.top.filter(a=>a.zone===r.z&&a.tag!==p.tag).slice(0,3)){spawn(clamp(signal.x+(rand()-.5)*500,90,W-90),clamp(signal.y+(rand()-.5)*500,90,H-90),2);r.foes.at(-1).tag=e.tag}
 }else{
  for(let i=0;i<42;i++){
   const x=1040+Math.random()*(W-1220),y=140+Math.random()*(H-280)
   if(!buildings.some(b=>insideBuilding(x,y,b,30)))spawn(x,y,i%4)
  }
  spawn(3580,3430,4+r.z%4)
  for(let e of net.top.filter(a=>a.zone===r.z&&a.tag!==p.tag).slice(0,3)){spawn(1100+Math.random()*900,930,2);r.foes.at(-1).tag=e.tag}
 }
 terrain();for(const e of r.foes)clearSpawn(e);discoverCrates();view='raid';menu='';big=false;fx=[];drawUI();save();tell(v4World()?'Новая экспедиция · места эвакуации отмечены на карте':'Новая карта 1 × 1 км · Склад впереди, сигнал вдали')
}
// Keep equipped slots stable across switching; old raids used the primary slot as the active hand.
function activeWeaponSlot(a=r){
 if(a?.activeWeapon==='fists')return 'fists'
 if(['gun','alt'].includes(a?.activeWeapon)&&a.g[a.activeWeapon]!=null)return a.activeWeapon
 return a?.g?.gun!=null?'gun':a?.g?.alt!=null?'alt':'fists'
}
function weaponId(a=r){const k=activeWeaponSlot(a);return k==='fists'?null:a.g[k]}
function selectWeapon(k){
 if(!r||!['gun','alt','fists'].includes(k)||(k!=='fists'&&r.g[k]==null)||activeWeaponSlot()===k)return false
 r.activeWeapon=k;r.wait=0;r.cd=Math.max(r.cd||0,.25);r.flash=0;fire=false;save();return true
}
function cycleWeapon(){
 const available=['gun','alt','fists'].filter(k=>k==='fists'||r.g[k]!=null)
 selectWeapon(available[(available.indexOf(activeWeaponSlot())+1)%available.length])
}
const safe=()=>r.mode===2?rank(r.g.safe)+1:0,health=()=>amt(r.hp),weapon=()=>gun(weaponId(),r.g),strength=()=>(hot(1)?135:100)*(perk(26)?2:1),sun=()=>Math.sin(6.283*(r.sun+r.t/10800)),nearby=()=>r.boxes.filter(a=>(!a.taken||a.k!==15&&(!exitPoint()||dist(a,r)<36))&&dist(a,r)<83&&bridgePlaneClear(r,{...a,deck:boxDeck(a)})&&!wallBetween(r.x,r.y,a.x,a.y)).sort((a,b)=>dist(a,r)-dist(b,r))[0],exitPoint=()=>insideExit('home')?home:insideExit('secret')?secret:null
const exitId=point=>point===home?'home':point===secret?'secret':null
const exitCenter=id=>id==='home'?home:id==='secret'?secret:null
const exitRadius=id=>id==='home'?115:105
function insideExit(id,actor=r){const center=exitCenter(id);return !!center&&!!actor&&dist(center,actor)<exitRadius(id)}
function enemiesAtExit(id){return !!r&&r.foes.some(e=>e.hp>0&&insideExit(id,e))}
function refreshExitLock(){
 if(r?.extractLock&&!insideExit(r.extractLock)){delete r.extractLock;save()}
}
function interruptExtraction(message,id=r.extractSite||exitId(exitPoint())){
 const active=!!r.extract
 r.extract=0;delete r.extractSite
 if(id&&insideExit(id))r.extractLock=id
 tell(message+(r.extractLock?' · выйди из круга и вернись':''))
 if(active||r.extractLock)save()
}
function checkExtraction(){
 refreshExitLock()
 if(!r.extract)return false
 const id=r.extractSite||exitId(exitPoint())
 if(!id||!insideExit(id)){interruptExtraction('Взлёт отменён: пилот покинул круг',id);return false}
 r.extractSite=id
 if(enemiesAtExit(id)){interruptExtraction('Взлёт отменён: враг в круге',id);return false}
 return true
}
function startExtraction(site){
 const id=exitId(site)
 refreshExitLock()
 if(!id||!insideExit(id)||r.extract)return
 if(r.extractLock===id)return tell('Сначала выйди из круга и вернись')
 if(enemiesAtExit(id)){interruptExtraction('В зоне эвакуации есть враги',id);return}
 if(site===secret&&!r.bag[230+r.z%6]&&!r.bag[235]&&!hot(18))return tell('Нужен предмет «'+D[230+r.z%6].name+'»')
 r.extract=(site===home?9:5)-(hot(23)?3:0);r.extractSite=id;beep(290);save()
}
function extractionHint(site){
 const id=exitId(site)
 return r.extractLock===id?'Выйди из круга и вернись':enemiesAtExit(id)?'В круге враги · эвакуация недоступна':'[E]  Эвакуация'
}
function end(win,cause){
 quickMenu='';pausedRaidUI=null
 let a=r,kept=win?ids(a.bag):a.secure||[]
 for(let i of kept)if(a.bag[i]){const n=win?a.bag[i]:Math.min(a.bag[i],a.secureLimit?.[i]??Infinity),loans=(a.weaponRecords?.[i]||[]).filter(v=>v.loan).length;if(n>loans)receive(i,n-loans)}
 if(win){
 if(a.mode===2)p.gear=a.g
 else for(const k of ['gun','alt'])if(a.g[k]!=null&&loanedSlot(a)!==k)receive(a.g[k])
 returnHealing('med',120,Number(a.mode===1));returnHealing('revive',123,Number(hot(10))+Number(perk(25)))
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
function offer(show=!menu&&!quickMenu){
 let pool=range(30).filter(i=>!perk(i)),list=[]
 let pair=combos.find(([x,y])=>perk(x)!==perk(y))
 if(pair&&Math.random()<.75)list.push(perk(pair[0])?pair[1]:pair[0])
 while(list.length<Math.min(3,pool.length))list.push(pick(pool.filter(i=>!list.includes(i))))
 r.options=list;delete r.optionsHidden;if(show){menu='Резонанс';drawUI()}else tell('Резонанс готов · выбери после закрытия панели')
}
function interact(){
 if(!r||menu)return
 let a=nearby(),b=exitPoint()
 if(b&&(!a||dist(a,r)>=36||r.extract))return startExtraction(b)
 if(a){
 if(a.k===15){r.log=true;a.taken=true;r.loot++;beep(740);tell('+ '+D[a.i].name);gain(hot(21)?6:3);save();return}
 a.mapSeen=true;boxItems(a);s={box:r.boxes.indexOf(a)};menu='Контейнер';drawUI();save()
 }
}
function damage(n){
 if(n>0&&r.extract)interruptExtraction('Взлёт прерван попаданием')
 if(r.roll>0||r.jump>.2||r.hit>0)return
 let j=pick([0,1,1,1,2,2,3,4,5,6]);n=Math.ceil(n*(perk(16)?1.25:1));let absorbed=Math.min(n,r.armor)
 r.armor-=absorbed;r.hit=.38;r.last=r.t;beep(79,.17)
 if(!r.hp[j])j=1;r.hp[j]=Math.max(0,r.hp[j]-n+absorbed)
 if(!r.hp[0]||!r.hp[1]||!r.hp[2]){
 if(r.revive){consumeHealing('revive');r.hp=maxhp.map(h=>Math.ceil(h*(combo(13)?1:.5)));r.hit=2;tell('Реаниматор активирован')}
 else r.dead=true
 }
}
function restore(n){r.hp=r.hp.map((x,i)=>Math.min(maxhp[i],x+n));if(combo(6))r.armor+=n}
function blast(a,d,n){
 d*=perk(24)?1.45:1;fx.push({...a,rad:d,life:.27});beep(104,.15)
 for(let e of r.foes)if(e.hp>0&&dist(e,a)<d&&bridgePlaneClear(a,e)&&!solidBetween(a.x,a.y,e.x,e.y,0))strike(e,n,false)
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
 r.kills++;if(perk(2))r.armor+=8;if(perk(4))r.fast=4;if(perk(8)&&weapon().clip)r.ammo[weaponId()]+=6
 if(e.k>=4){r.boss=(r.boss||0)+1;r.boxes.push({x:e.x,y:e.y,k:5,i:246+e.k-4,drop:true,deck:deckOf(e)});tell('Охранник уничтожен · трофей в капсуле')}
 if(perk(7))blast(e,122,combo(4)?125:62)
 gain(e.k>=4?5:1)
 }
}
function reload(){let i=weaponId();if(i!=null&&!r.wait&&r.mag[i]<weapon().clip&&r.ammo[i])r.wait=1.48*(hot(4)?.75:1)*(perk(19)?.5:1)*(r.g.m4!=null?.8:1)*(r.hp[3]?1:1.6)}
function target(){return r.foes.filter(e=>e.hp>0&&dist(e,r)<(r.g.m0!=null?575:408)).sort((a,b)=>dist(r,a)-dist(r,b))[0]}
function aimVector(clientX,clientY){
 const rect=cv.getBoundingClientRect(),width=cv.width,height=cv.height;
 if(!rect.width||!rect.height)return {x:0,y:0};
 return {x:(clientX-rect.left)*width/rect.width-width/2,y:((clientY-rect.top)*height/rect.height-height/2+aimHeight()*WORLD_ZOOM)/groundTilt()};
}
function aim(){
 if(mouse.on&&!(keys.KeyJ&&!fire)){
  const {x,y}=aimVector(mouse.clientX,mouse.clientY);
  if(x||y)return Math.atan2(y,x);
 }
 let e=target();return e?angle(r,e):r.face===1?0:Math.PI;
}
function shot(a,dir,n,enemy=false,speed=720){
 r.shots.push({x:a.x,y:a.y,vx:Math.cos(dir)*speed,vy:Math.sin(dir)*speed,n,enemy,life:enemy?3:.86,deck:deckOf(a)})
}
function shoot(){
 let a=weapon(),i=weaponId()
 if(r.cd||r.wait||r.heal||r.roll)return
 if(a.clip&&!r.mag[i])return reload()
 if(i!=null&&r.mode===2&&(p.wear[i]||0)>=100)return tell('Поломка · смените оружие [Q]')
 let dir=aim(),round=r.g.round-45,type=round%5===a.cal?Math.floor(round/5):0
 r.face=Math.cos(dir)>0?1:-1;r.cd=a.rate/(perk(18)?1.5:1);r.num++
 let n=a.dmg*(type===1?1.4:1)*(r.boost?2:1)*(perk(16)?1.6:1)*(perk(11)&&!r.armor?combo(7)?2:1.55:1)*(combo(9)?1.3:1)*(combo(2)&&r.hide?2:1)*(combo(11)&&r.num%3===0?3:1)*(perk(28)&&Math.random()<.25?2:1)
 if(i!=null&&r.mode===2&&!perk(15))p.wear[i]=(p.wear[i]||0)+(hot(16)?.08:.16)
 if(a.clip){
 r.mag[i]--;let count=(a.i===3?5:1)+(perk(5)?combo(3)?2:1:0)+(perk(27)&&r.num%5===0?2:0)
 for(let j=0;j<count;j++){shot(r,dir+(j-(count-1)/2)*(r.g.m3!=null?.032:.065)+(Math.random()-.5)*(r.g.m7!=null?0:r.hp[4]?.022:.2),n);Object.assign(r.shots.at(-1),{type,boost:r.boost&&combo(0)})}
 r.noise=hot(14)||r.g.m2!=null?.08:1;shotFX(false,0,a.i,r.g.m2!=null)
 }else{for(let e of r.foes)if(dist(e,r)<90&&bridgePlaneClear(r,e)&&!solidBetween(r.x,r.y,e.x,e.y,0))strike(e,n,true);beep(220)}
 r.boost=false;r.flash=a.clip?.095:0
}


function act(k){
 if(!r||menu||quickMenu)return
 if(k==='KeyE')interact()
 if(k==='KeyR')reload()
 if(k==='KeyQ')cycleWeapon()
 if(k==='Digit1')selectWeapon('gun')
 if(k==='Digit2')selectWeapon('alt')
 if(k==='Digit3')selectWeapon('fists')
 if(k==='KeyF')r.lights=!r.lights
 if(k==='KeyM')big=!big
 if(k==='KeyH'){if(startHealing())save();else if(r.med&&!medicalOptions().some(v=>v.id===selectedMedicine()))tell('Выбранная аптечка закончилась · удерживай H для выбора')}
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
function obstaclePenetration(x,y,a,radius=8){
 const shape=footprints[a.k];if(!shape)return 0
 const [sx,sy,offset]=shape,rx=a.w*sx+radius+1,ry=a.w*sy+Math.max(0,radius-1)
 const dx=(x-a.x)/rx,dy=(y-a.y+a.w*offset)/ry
 return Math.max(0,1-Math.hypot(dx,dy))*Math.min(rx,ry)
}
function insideBuilding(x,y,b,pad=0){return Math.abs(x-b.x)<b.w/2+pad&&Math.abs(y-b.y)<b.h/2+pad}
function wallPenetration(x,y,radius=8){
 let depth=0
 for(const b of buildings){
  if(!insideBuilding(x,y,b,18+radius))continue
  const ux=x-b.x,uy=y-b.y,hw=b.w/2,hh=b.h/2,t=9+radius,d=36-radius
  if(Math.abs(uy)<=hh+t)depth=Math.max(depth,t-Math.abs(Math.abs(ux)-hw))
  if(ux>-hw-t&&ux<hw+t){
   depth=Math.max(depth,t-Math.abs(uy+hh))
   if(Math.abs(ux)>d)depth=Math.max(depth,t-Math.abs(uy-hh))
  }
 }
 return depth
}
function worldPenetration(x,y,radius=8){
 let depth=wallPenetration(x,y,radius)
 const cell=Math.floor(x/broadphase)+Math.floor(y/broadphase)*100
 for(const a of (scene===propIndexSource?propIndex.get(cell)||[]:scene)){
  if(Math.abs(x-a.x)>a.w*.55+10||Math.abs(y-a.y)>a.w*.48+10)continue
  depth=Math.max(depth,obstaclePenetration(x,y,a,radius))
 }
 for(const a of r?.boxes||[]){
  if(a.k===15||Math.abs(x-a.x)>36||Math.abs(y-a.y)>28)continue
  const size=ordinaryBoxWidth(a),rx=size*19/54+radius,ry=size*12/54+radius
  depth=Math.max(depth,Math.max(0,1-Math.hypot((x-a.x)/rx,(y-a.y+size*4/54)/ry))*Math.min(rx,ry))
 }
 return depth
}
function solidBetween(x,y,a,b,radius=8){
 const steps=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/4))
 for(let i=0;i<=steps;i++)if(worldPenetration(x+(a-x)*i/steps,y+(b-y)*i/steps,radius)>1e-6)return true
 return false
}
function clearSpawn(e){
 const x=clamp(e.x,40,W-40),y=clamp(e.y,40,H-40);e.x=x;e.y=y
 if(!worldPenetration(x,y))return
 for(let d=12;d<=180;d+=12)for(let i=0;i<16;i++){
  const a=i*Math.PI/8,xx=clamp(x+d*Math.cos(a),40,W-40),yy=clamp(y+d*Math.sin(a),40,H-40)
  if(!worldPenetration(xx,yy)){e.x=xx;e.y=yy;return}
 }
}
function wallBetween(x,y,a,b){
 if(!buildings.some(v=>Math.max(x,a)>=v.x-v.w/2-9&&Math.min(x,a)<=v.x+v.w/2+9&&Math.max(y,b)>=v.y-v.h/2-9&&Math.min(y,b)<=v.y+v.h/2+9))return false
 const steps=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/10))
 for(let i=1;i<=steps;i++)if(wallPenetration(x+(a-x)*i/steps,y+(b-y)*i/steps,0)>0)return true
 return false
}
function cabinPenetration(x,y){
 // The image is fixed in the same 820×461 coordinates as the cabin character.
 // Workbench, reactor surround and foreground rail/crates are physically solid.
 const desk=x<335&&y<319?Math.min(335-x,319-y):0
 const reactor=x>566&&y>304?Math.min(x-566,y-304):0
 const rail=y>382&&x<439?Math.min(y-382,439-x):0
 return Math.max(desk,reactor,rail)
}
function bridgeStep(o,x,y){
 const deck=deckOf(o)
 if(deck){
  const before=Math.abs(o.y-deck),after=Math.abs(y-deck)
  // Rails: a legacy actor on the old edge can move inward or along it, never out sideways.
  if(after>Math.max(bridgeLane,before)+1e-6)return -1
  return Math.abs(x-riverX(deck))<=bridgeHalf?deck:0
 }
 const id=bridgeId(x,y,r.z)
 // The ramps can only be entered by walking horizontally through either land end.
 if(id&&Math.abs(y-id)<=bridgeLane&&Math.abs(o.y-id)<=bridgeLane&&
    Math.abs(o.x-riverX(id))>bridgeHalf&&!riverDepth(o.x,o.y,r.z))return id
 return 0
}
function walkSolid(o,dx,dy,raid){
 const bounds=raid?[40,W-40,40,H-40]:[265,655,255,394],pen=raid?worldPenetration:cabinPenetration
 // Substeps prevent high-speed rolls or a long frame from tunnelling.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));dx/=n;dy/=n
 function advance(x,y,depth){
  const deck=raid?bridgeStep(o,x,y):0
  if(deck<0||pen(x,y)>Math.max(1e-6,depth-1e-6))return false
  o.x=x;o.y=y;if(raid)o.deck=deck;return true
 }
 for(let i=0;i<n;i++){
  const depth=pen(o.x,o.y),x=clamp(o.x+dx,bounds[0],bounds[1]),y=clamp(o.y+dy,bounds[2],bounds[3])
  // Existing saved positions inside a newly solid prop can move out, never deeper in.
  if(advance(x,y,depth))continue
  advance(x,o.y,depth)
  advance(o.x,y,pen(o.x,o.y))
 }
}
// Nearby pathfinding uses a small grid only while obstructed; no route data is saved.
const foeRoutes=new WeakMap(),bridgeDescents=new WeakMap();let nextRouteAt=0
function routeAround(e,target){
 const step=22,limit=280,originX=e.x,originY=e.y
 const tx=Math.round((target.x-originX)/step),ty=Math.round((target.y-originY)/step)
 const key=(x,y)=>(x+1000)*3000+y+1000
 const open=[{x:0,y:0,g:0,f:Math.hypot(tx,ty)}],cost=new Map([[key(0,0),0]]),parents=new Map()
 let best=open[0],bestD=Infinity
 for(let n=0;n<limit&&open.length;n++){
  let j=0;for(let i=1;i<open.length;i++)if(open[i].f<open[j].f)j=i
  const cur=open.splice(j,1)[0],k=key(cur.x,cur.y)
  if(cost.get(k)!==cur.g)continue
  const remain=Math.hypot(cur.x-tx,cur.y-ty),wx=originX+cur.x*step,wy=originY+cur.y*step
  if(remain<bestD){bestD=remain;best=cur}
  if(remain<=1&&!solidBetween(wx,wy,target.x,target.y)){best=cur;break}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const x=cur.x+dx,y=cur.y+dy,xx=originX+x*step,yy=originY+y*step,id=key(x,y)
   if(xx<40||yy<40||xx>W-40||yy>H-40||Math.abs(x)>40||Math.abs(y)>40||solidBetween(wx,wy,xx,yy))continue
   const g=cur.g+Math.hypot(dx,dy)
   if(g>=(cost.get(id)??Infinity))continue
   cost.set(id,g);parents.set(id,cur);open.push({x,y,g,f:g+Math.hypot(x-tx,y-ty)})
  }
 }
 const points=[]
 for(let a=best;a&&(a.x||a.y);a=parents.get(key(a.x,a.y)))points.push({x:originX+a.x*step,y:originY+a.y*step})
 return points.reverse()
}
function steerFoe(e,target,travel){
 if(!travel)return
 let path=foeRoutes.get(e),goal=target
 if(path&&dist(path.target,target)>55)path=null
 if(path){
  while(path.points.length&&dist(e,path.points[0])<Math.max(3,travel))path.points.shift()
  goal=path.points[0]||target
 }
 const a=Math.atan2(goal.y-e.y,goal.x-e.x),d=Math.min(travel,dist(goal,e)),x=e.x,y=e.y
 walkSolid(e,Math.cos(a)*d,Math.sin(a)*d,true)
 // Route around only after actual movement is blocked; at most one bounded search per tick.
 if(Math.hypot(e.x-x,e.y-y)<d*.6&&(!path||r.t>path.until)&&r.t>=nextRouteAt&&!worldPenetration(e.x,e.y)){
  nextRouteAt=r.t+.10
  foeRoutes.set(e,{target:{x:target.x,y:target.y},until:r.t+1.1,points:routeAround(e,target)})
 }
}
function move(dt,controls=true){
 let x=controls?(+!!keys.KeyD-!!keys.KeyA)+(stick.x||0):0,y=controls?(+!!keys.KeyS-!!keys.KeyW)+(stick.y||0):0,l=Math.hypot(x,y),o=r||hero
 o.moving=l>.12;if(x&&o.moving)o.face=x>0?1:-1
 let speed=166,stepMode='walk',run=false
 if(r){
 if(controls)r.low=keys.KeyC;r.swim=!!actorDepth(r)
 run=!!(keys.ShiftLeft&&r.st>1&&o.moving&&!r.low&&!r.roll&&!r.jump)
 stepMode=r.roll||r.jump?null:r.swim?'swim':r.low?'crouch':run?'sprint':'walk'
 speed=(r.roll?510:r.low?85:run?228*(hot(0)?1.18:1):152)*(expandedWorld()?.64:1)*(r.fast?1.4:1)*(perk(17)?1.3:1)*(r.swim&&!r.jump?.54:1)*(r.hp[5]&&r.hp[6]?1:.64)
 if(controls&&r.roll&&!o.moving){x=r.face;l=1}
 }
 const px=o.x,py=o.y;walkSolid(o,x/Math.max(1,l)*speed*dt,y/Math.max(1,l)*speed*dt,!!r)
 const moved=Math.hypot(o.x-px,o.y-py)
 o.moving=moved>1e-5
 if(r){
  r.swim=!!actorDepth(r);if(stepMode&&r.swim)stepMode='swim';else if(stepMode==='swim')stepMode=run?'sprint':r.low?'crouch':'walk'
  const effort=run&&speed*dt>0?clamp(moved/(speed*dt),0,1):0
  r.st=clamp(r.st+dt*(16-34*effort),0,strength())
 }
 trackFootstep(o,px,py,stepMode)
}
function tick(dt){
 const looting=view==='raid'&&menu==='Контейнер'
 if(view==='main'||menu==='Пауза'||view!=='raid'&&menu)return
 move(dt,!menu&&!quickMenu);if(!r)return
 discoverCrates()
 if(looting&&!reachableBox(openBox())){menu='';s={};resumeRaidChoices();drawUI();tell('Контейнер вне доступа')}
 r.t+=dt
 if(r.t>=960)return end(false,'Буря')
 for(let k of ['cd','flash','hit','roll','jump','cool','noise','fast','hide'])r[k]=Math.max(0,(r[k]||0)-dt)
 checkExtraction()
 if(r.t>=r.event){r.event+=Math.max(15,48-r.t/24);spawn(clamp(r.x+(Math.random()<.5?410:-410),60,W-60),clamp(r.y+pick([-220,220]),90,H-90),pick([0,1,2,3]))}
 if(perk(12)&&r.t-(r.last||0)>4&&(r.t|0)!==((r.t-dt)|0))restore(1)
 if(r.heal&&(r.heal=Math.max(0,r.heal-dt))===0)restore(21*(hot(9)?2:1)*(perk(10)?2:1))
 let i=weaponId()
 if(i==null||!weapon().clip)r.wait=0
 if(r.wait&&(r.wait=Math.max(0,r.wait-dt))===0){
 let n=Math.min(weapon().clip-r.mag[i],r.ammo[i]);r.mag[i]+=n;r.ammo[i]-=n;beep(432)
 if(perk(9))r.foes.forEach(e=>{if(dist(e,r)<180){e.stun=r.t+2;if(combo(5))strike(e,50,false)}})
 }
 if(!menu&&!quickMenu&&(fire||keys.KeyJ))shoot()
 if(weapon().clip&&!r.mag[i]&&!r.cd&&p.auto!==false)reload()
 for(let e of r.foes){
 if(e.hp<=0)continue
 e.cd-=dt;e.t-=dt;e.flash=(e.flash||0)-dt
 if(e.burn>r.t)strike(e,16*dt,false)
 if(e.stun>r.t){e.moving=false;continue}
 let d=dist(e,r),a=angle(e,r),boss=e.k>=4,melee=[0,3,4,6].includes(e.k)
 if(d<((r.low?123:hot(12)?198:262)*(sun()<0&&hot(13)?.65:1)+r.noise*275+(boss?100:0)))e.t=4
 if(boss&&e.phase<2&&e.hp<e.max*(.72-e.phase*.34)){e.phase++;spawn(e.x+75,e.y,0);spawn(e.x-60,e.y,1)}
 const ex=e.x,ey=e.y
 if(r.hide||e.t<0){if(boss)walkSolid(e,dt*39*Math.cos(r.t*.4)*(actorDepth(e)?.54:1),0,true);e.moving=Math.hypot(e.x-ex,e.y-ey)>1e-5;trackFootstep(e,ex,ey,actorDepth(e)?'swim':'walk',true);continue}
 e.face=Math.cos(a)>0?1:-1
 let speed=[101,65,58,87,74,55,80,54][e.k]*(e.slow>r.t?.45:1)*(1+e.phase*.22)*(expandedWorld()?.84:1)*(actorDepth(e)?.54:1)
 let goal=r
 const currentDeck=deckOf(e),targetDeck=deckOf(r),span=currentDeck||targetDeck
 if(span&&currentDeck!==targetDeck){
  const center=riverX(span),side=e.x<center?-1:1,edge=center+side*(bridgeHalf+22)
  if(currentDeck&&!targetDeck)bridgeDescents.set(e,{span,edge,y:span+(r.y<span?-1:1)*75})
  if(currentDeck||Math.abs(e.x-center)<bridgeHalf+8)goal={x:edge,y:span}
 }
 const descent=bridgeDescents.get(e)
 if(descent&&!currentDeck){
  if(Math.abs(e.y-descent.span)<66)goal={x:descent.edge,y:descent.y}
  else bridgeDescents.delete(e)
 }
 if(d>(melee?39:170)||goal!==r||solidBetween(e.x,e.y,r.x,r.y,0))steerFoe(e,goal,speed*dt)
 e.moving=Math.hypot(e.x-ex,e.y-ey)>1e-5
 trackFootstep(e,ex,ey,actorDepth(e)?'swim':'walk',true)
 if(e.cd<=0&&d<(melee?53:370)&&bridgePlaneClear(e,r)&&!solidBetween(e.x,e.y,r.x,r.y,0)){
 e.cd=(boss?1.45:melee?1.05:1.9)-e.phase*.17
 if(melee)damage(boss?23:10)
 if(!melee||boss){
  for(let j=-e.phase;j<=e.phase;j++)shot(e,a+j*.19,boss?16:9,true,196)
  shotFX(true,d,boss?3:1)
 }
 }
 }
 // An arriving enemy invalidates the extraction even if killed by a later shot in this tick.
 checkExtraction()
 for(let b of r.shots){
 const travel=Math.max(0,Math.min(dt,b.life)),dx=b.vx*travel,dy=b.vy*travel
 b.life-=dt
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3)),bx=b.x,by=b.y
 const hit=b.hitIds??(b.hitIds=b.skip==null?[]:[b.skip]);let stopped=false
 for(let i=0;i<=steps&&!stopped;i++){
  const x=bx+dx*i/steps,y=by+dy*i/steps,deck=deckOf(b)
  if(deck&&Math.abs(y-deck)>bridgeLane+4&&Math.abs(x-riverX(deck))<=bridgeHalf){b.life=0;break}
  b.deck=deck&&Math.abs(x-riverX(deck))<=bridgeHalf?deck:0;b.x=x;b.y=y
  if(worldPenetration(b.x,b.y,0)>1e-6){b.life=0;break}
  if(b.enemy){
   if(dist(b,r)<21&&bridgePlaneClear(b,r)&&!solidBetween(b.x,b.y,r.x,r.y,0)){damage(b.n*(hot(11)?0.65:1));b.life=0;stopped=true}
   continue
  }
  for(const e of r.foes)if(e.hp>0&&dist(b,e)<(e.k>=4?40:26)&&!hit.includes(e.id)&&bridgePlaneClear(b,e)&&!solidBetween(b.x,b.y,e.x,e.y,0)){
   strike(e,b.n,true);if(b.type===2)e.burn=r.t+2;if(b.type===3||b.boost)blast(e,90,35)
   if(!perk(6)){b.life=0;stopped=true;break}hit.push(e.id)
  }
 }
 }
 r.foes=r.foes.filter(e=>e.hp>0);r.shots=r.shots.filter(b=>b.life>0);fx=fx.filter(f=>(f.life-=dt)>0)
 if(r.dead)return end(false,'Критическое ранение')
 // Resolve enemy attacks and all projectile impacts before allowing the final extraction tick.
 if(checkExtraction()&&(r.extract-=dt)<=0){if(r.log)inc(r.bag,236+r.z);return end(true,'На борту')}
}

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


const B=(a,l,cl='',off=false)=>`<button data-a="${a}" class="${cl}" ${off?'disabled':''}>${l}</button>`,P=(a,l,off=false)=>B(a,l,'primary',off),row=(...a)=>'<div class="row">'+a.join('')+'</div>',grid=a=>'<div class="grid">'+a.join('')+'</div>',openBtn=(m,l=m)=>B('open:'+m,l),wallet=()=>`<b>${money(p.cash)} STR</b>　<em>⬡ ${p.tokens}</em>`
// Input layout belongs to this browser/device, not the synchronized game save.
const screenControlsKey='strata-screen-controls-v1'
function readScreenControlsChoice(){
 try{const stored=window.localStorage?.getItem(screenControlsKey);if(stored==='1'||stored==='0')return stored==='1'}catch{}
 return null
}
let screenControlsChoice=readScreenControlsChoice()
function defaultScreenControls(){return matchMedia('(pointer:coarse)').matches||(!matchMedia('(pointer:fine)').matches&&(window.navigator?.maxTouchPoints||0)>0)}
function screenControlsEnabled(){return screenControlsChoice??defaultScreenControls()}
function toggleScreenControls(){
 screenControlsChoice=!screenControlsEnabled()
 try{window.localStorage?.setItem(screenControlsKey,screenControlsChoice?'1':'0')}catch{}
}
const joystick=()=>view==='raid'&&defaultScreenControls()?
 '<div class="pad" data-floating="1" aria-label="Область движения"><div class="floating-stick"><i class="floating-thumb">✥</i></div></div>':
 '<div class="pad" aria-label="Джойстик движения">✥</div>'
const slots={gun:'Основное',alt:'Запасное',round:'Боезапас',bomb:'Гранаты',armor:'Костюм',bag:'Рюкзак',safe:'Сейф',...Object.fromEntries(mods.map((v,i)=>['m'+i,v]))}
function salvage(i){
 const d=D[i];if(d.q===4)return null
 if(['gun','energy','tool','melee','mod','armor','bag'].includes(d.k))return {157:1,142:1}
 if(d.k==='junk')return {157:1}
 if(d.k==='grenade'||d.k==='med')return {142:1}
 return null
}
function itemDetails(i){
 const d=D[i],name=d.name,base=levels[d.q]+' · '+d.kg.toFixed(1)+' кг за шт. · '+(d.trade?'Продажа '+sell(i)+' STR':'Нельзя продать')
 let use=''
 if(i<45){const a=gun(i);use='Оружие · урон '+a.dmg+' · интервал '+a.rate+' с · '+(a.clip?'магазин '+a.clip+', '+D[a.cal+45].name.split(' · ')[0]:'ближний бой')}
 else if(d.k==='armor')use='Защита · '+[30,50,75,100,125][d.q]+' брони (базовая)'
 else if(d.k==='bag')use=d.slot==='safe'?'Сейф · '+(d.q+1)+' стопок сохраняются при гибели':'Рюкзак · '+[10,15,20,25,30][d.q]+' слотов · '+[15,22,30,40,50][d.q]+' кг'
 else if(d.k==='mod')use=['Прицел · радиус захвата 575 вместо 408','Магазин · ёмкость ×1,4','Глушитель · шум выстрела 0,08 вместо 1','Приклад · разброс очереди 0,032 вместо 0,065','Рукоять · время перезарядки ×0,8','Ствол · +16% базового урона','Фонарь · радиус света 425 вместо 320','Лазер · убирает случайный разброс'][d.i%8]
 else if(d.k==='med')use=i%4===3?'Реаниматор · одно восстановление после смертельного урона':'Аптечка · лечение 21 HP на каждую часть тела; 1,6 с применения'
 else if(d.k==='grenade')use='Гранаты · базовый урон '+(110+(i-132)*12)+' · радиус 151; эффекты по типу гранаты'
 else if(d.k==='ammo')use='Боеприпасы · '+['штатный урон','урон ×1,4','поджигает цель','взрыв при попадании'][Math.floor(d.i/5)]
 else if(d.k==='blueprint')use='Изучается после успешной эвакуации, открывает рецепт верстака №'+(d.i+1)
 else if(d.k==='key')use='Ключ от дополнительного шлюза соответствующего сектора'
 else if(d.k==='log')use='Сюжетная запись или трофей · не продаётся'
 else if(i===142||i===157)use='Материал производства на верстаке'
 else use='Ресурс для продажи снабженцу или другим пилотам'
 const out=salvage(i),parts=out?ids(out).map(j=>D[j].name+' ×'+out[j]).join(', '):'Не разбирается'
 return {name,base,use,parts}
}
const escAttr=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const detailText=i=>{const d=itemDetails(i);return [d.name,d.base,d.use,'Разбор: '+d.parts].join(' · ')}
const detailCard=i=>{const d=itemDetails(i);return '<div class="tile loot-detail"><span><b>'+d.name+'</b><small>'+d.base+'</small><p>'+d.use+'</p><small>Разбор: '+d.parts+'</small></span></div>'}
const item=(i,sub='')=>`<img src="${D[i].art}" title="${escAttr(detailText(i))}"><span title="${escAttr(detailText(i))}" style="color:${colors[rank(i)]}">${D[i].name}<small>${sub}</small></span>`
const storageLevel=()=>clamp(Math.floor(Number(p.storage)||1),1,5),storageCap=()=>40+20*(storageLevel()-1),storageUsed=()=>ids(p.stock).length
function storageAllows(changes){
 const counts={...p.stock};for(let [id,delta] of changes)inc(counts,id,delta)
 return ids(counts).length<=Math.max(storageCap(),storageUsed())
}
function storageWarning(){tell('Склад заполнен · освободи ячейку или улучши склад')}
const gearSlot=i=>i<45?'gun':D[i]?.slot
const validGear=(slot,i)=>Object.hasOwn(slots,slot)&&!!D[i]&&(slot==='gun'||slot==='alt'?i<45:D[i].slot===slot&&canonicalItem(i)===i)
const fitsGear=(slot,i)=>validGear(slot,i)&&p.stock[i]>0&&storageAllows([[i,-1],...(p.gear[slot]!=null?[[p.gear[slot],1]]:[])])
function gearGrid(){
 const g=p.gear
 return '<div class="grid gear-grid">'+Object.keys(slots).map(k=>{
  const opened=s.gearSlot===k
  const head=B('gear-slot:'+k,g[k]==null?'<small>'+slots[k]+'</small>':item(g[k],slots[k]),opened?'gear-trigger sel':'gear-trigger').replace('<button ','<button aria-expanded="'+opened+'" ')
  if(!opened)return '<div class="gear-cell">'+head+'</div>'
  const candidates=ids(p.stock).filter(i=>validGear(k,i))
  return '<div class="gear-cell gear-open">'+head+'<div class="gear-picker"><div class="gear-picker-title"><b>'+slots[k]+'</b>'+B('gear-dismiss','✕')+'</div>'+
   '<small>Выбери замену со склада</small><div class="gear-candidates">'+(candidates.map(i=>B('gear-candidate:'+k+':'+i,item(i,'×'+p.stock[i]),s.id===i?'sel':'')).join('')||'<p>Подходящих предметов нет.</p>')+'</div>'+
   (candidates.includes(s.id)?P('equip:'+k,g[k]==null?'Установить':'Заменить',!fitsGear(k,s.id)):'')+
   (g[k]!=null?B('off:'+k,'Снять в хранилище','',!storageAllows([[g[k],1]])):'')+'</div></div>'
 }).join('')+'</div>'
}

function comparison(i,slot=gearSlot(i)){
 const d=D[i],g=p.gear;if(!d||!slot||!['gun','alt','armor','bag','safe','bomb','round',...mods.map((_,n)=>'m'+n)].includes(slot))return ''
 const current=g[slot],next={...g,[slot]:i},lines=[]
 const metric=(label,oldValue,newValue,lower=false,unit='')=>{
  const num=n=>typeof n==='number'?String(Math.round(n*1000)/1000)+unit:String(n)
  const delta=typeof oldValue==='number'&&typeof newValue==='number'?Math.round((newValue-oldValue)*1000)/1000:0
  let cls=delta?(lower?delta<0:delta>0)?'gain':'loss':''
  lines.push(`<div class="compare-row"><span>${label}</span><b>${num(oldValue)} → ${num(newValue)}</b>${delta?`<em class="${cls}">${delta>0?'+':''}${delta}${unit}</em>`:'<small>—</small>'}</div>`)
 }
 const w0=gun(g.gun,g),w1=gun(next.gun,next)
 if(slot==='gun'||slot==='alt'){
  const a=gun(current,g),b=gun(i,next);metric('Урон за попадание',a.dmg,b.dmg);metric('Интервал атаки',a.rate,b.rate,true,' с');metric('Магазин',a.clip||'Ближний бой',b.clip||'Ближний бой');metric('Боеприпасы',a.cal<0?'—':D[a.cal+45].name.split(' · ')[0],b.cal<0?'—':D[b.cal+45].name.split(' · ')[0]);if(a.i===3||b.i===3)metric('Дробинок за выстрел',a.i===3?5:1,b.i===3?5:1)
 }else if(slot==='armor')metric('Броня',shield(g),shield(next))
 else if(slot==='bag'){const size=x=>[4,10,15,20,25,30][rank(x.bag)+1],mass=x=>[5,15,22,30,40,50][rank(x.bag)+1]+(hot(2)?8:0);metric('Слоты',size(g),size(next));metric('Грузоподъёмность',mass(g),mass(next),false,' кг')}
 else if(slot==='safe')metric('Защищённые стопки',rank(g.safe)+1,rank(next.safe)+1)
 else if(slot==='bomb'){
  const damage=x=>x==null?'—':110+(x-132)*12, effect=x=>x==null?'—':x===137?'Маскировка 5 с':[133,134,135].includes(x)?'Оглушение 4 с':'Взрыв';metric('Урон взрыва',damage(current),damage(i));metric('Эффект',effect(current),effect(i))
 }else if(slot==='round'){
  const effect=x=>x==null?'—':['Штатный','Урон ×1,4','Поджигание','Взрыв'][Math.floor((x-45)/5)];metric('Тип патронов',effect(current),effect(i));metric('Калибр',current==null?'—':D[current].name.split(' · ')[0],D[i].name.split(' · ')[0])
 }else{
  const j=+slot.slice(1),active=!!(current!=null),old=[408,w0.clip,hot(14)||active&&j===2?.08:1,.065,1.48*(hot(4)?.75:1),w0.dmg,320,.022],val=[575,w1.clip,.08,.032,1.48*(hot(4)?.75:1)*.8,w1.dmg,425,0]
  if(j===0)metric('Радиус захвата',active?575:408,575)
  if(j===1)metric('Магазин основного',w0.clip,w1.clip)
  if(j===2)metric('Шум выстрела',old[2],val[2],true)
  if(j===3)metric('Разброс очереди',active?.032:.065,.032,true)
  if(j===4)metric('Перезарядка',old[4]*(active?.8:1),val[4],true,' с')
  if(j===5)metric('Урон основного',w0.dmg,w1.dmg)
  if(j===6)metric('Радиус света',active?425:320,425)
  if(j===7)metric('Случайный разброс',active?0:.022,0,true)
  if(current!=null&&lines.length)lines.push('<small>Модули одного типа пока имеют одинаковый игровой эффект независимо от ранга.</small>')
 }
 return '<div class="comparison"><h3>Сравнение · '+slots[slot]+'</h3><small>'+ (D[current]?.name|| (slot==='gun'||slot==='alt'?'Кулаки':'Не установлено')) +' → '+d.name+'</small>'+lines.join('')+'<small>Показатели экипировки вне резонансов рейда.</small></div>'
}
function inspectMenu(){return ['Склад','Биржа','Каталог','Верстак'].includes(menu)}
function inspector(){
 const i=s.id,d=D[i],g=p.gear,m=menu==='Биржа',cat=menu==='Каталог',work=menu==='Верстак',own=p.stock[i]
 if(!d||s.inspectorHidden)return '<div class="inspector-empty"><h3>Сведения о предмете</h3><p>Выбери предмет в списке. Здесь будут характеристики и сравнение.</p></div>'
 const selectedSlot=menu==='Склад'&&s.gearSlot&&validGear(s.gearSlot,i)?s.gearSlot:null
 const a=gun(i,g),actions=work?P('make:'+s.recipe,'Создать · '+(ready(s.recipe)?'20 с':'недоступно'),!ready(s.recipe)):[m&&d.trade?P('buy','Купить · '+price(i),p.cash<price(i)||!storageAllows([[i,1]])):'',selectedSlot?P('equip:'+selectedSlot,g[selectedSlot]==null?'Установить · '+slots[selectedSlot]:'Заменить · '+slots[selectedSlot],!fitsGear(selectedSlot,i)):own&&d.slot&&!cat?P('equip:'+d.slot,'Надеть'):'',!selectedSlot&&own&&i<45&&!cat?B('equip:alt','В запас'):'',own&&i<45&&p.wear[i]&&!cat?B('repair','Ремонт · 300','',p.cash<300):'',own&&d.trade&&!cat?B('sell','Продать · '+sell(i)):'',own&&!m&&!cat&&salvage(i)?B('salvage','Разобрать ×1'):'',own&&d.trade&&m&&online?B('list','Выставить'):'',i===123&&!cat?B('barter','Обменять 3 лома','',!(p.stock[157]>=3)):''].join('')
 return '<div class="inspector-title"><h3>Предмет</h3>'+B('dismiss-inspector','✕')+'</div>'+detailCard(i)+(i<45?`<small>Износ: ${Math.floor(p.wear[i]||0)}%</small>`:'')+comparison(i,selectedSlot||gearSlot(i))+(m&&!storageAllows([[i,1]])?'<p class="warn">Склад заполнен: нет свободной ячейки.</p>':'')+(work?'<p>Провод ×1 · Лом ×2'+(s.recipe>2?' · Схема '+(s.recipe-2):'')+'</p>'+(!craftFits(s.recipe)?'<p class="warn">Склад заполнен: освободи ячейку.</p>':''):'')+'<div class="inspector-actions">'+actions+'</div>'
}
const healingLabel=()=>`Лечение ${r?.med||0}/${healingCap('med')} · ◉ ${r?.revive||0}/${healingCap('revive')}`
const canHeal=()=>!!r&&!r.dead&&!r.heal&&r.med>0&&health()<amt(maxhp)
function healingPanel(){
 const entries=field=>{
  let legacy=r[field]||0
  const cards=healingIds(field).map(i=>{
   const n=Math.min(legacy,r.healingItems[i]);legacy-=n
   return n?'<div class="tile">'+item(i,'×'+n)+'</div>':''
  })
  if(legacy)cards.push('<div class="tile"><span>'+ (field==='med'?'Стартовый / прежний запас лечения':'Стартовый / прежний реаниматор')+' ×'+legacy+'</span></div>')
  return cards.join('')||'<small>Пусто</small>'
 }
 return '<div class="healing-panel"><h3>Запас лечения</h3><div class="healing-columns"><section><b>Аптечки '+(r.med||0)+'/3</b><div class="grid">'+entries('med')+'</div>'+P('heal-now','Лечить · H',!canHeal())+'</section><section><b>Реаниматоры '+(r.revive||0)+'/1</b><div class="grid">'+entries('revive')+'</div><small>Срабатывает автоматически при смертельном уроне.</small></section></div><small>Запас не занимает слоты рюкзака. Излишки лекарств можно переложить из рюкзака, когда освободится место.</small></div>'
}
let quickMenu='',pausedRaidUI=null
function resumeRaidChoices(){
 if(view!=='raid'||!r||menu||quickMenu)return
 if(r.options?.length){if(!r.optionsHidden){menu='Резонанс';s={}}}else gain(0)
}
function resumePause(){
 const previous=pausedRaidUI;pausedRaidUI=null
 menu=previous?.menu||'';s=previous?.state||{};quickMenu=previous?.quick||''
 resumeRaidChoices()
}
function closeQuickMenu(){quickMenu='';resumeRaidChoices();drawUI()}
function setQuickMenu(kind){
 if(view!=='raid'||!r||menu)return false
 if(quickMenu===kind){closeQuickMenu();return true}
 quickMenu=kind;keys={};stick={};mouse={};fire=false;drawUI();return true
}
function quickButtons(){
 return B('quick:weapon','Оружие · '+(r?weapon().name:'Кулаки'),'quick-trigger')
}
// The camera tracks the pilot's feet at canvas centre; the sprite is drawn
// upright (inverse ground tilt), so its body centre uses aimHeight unscaled by tilt.
function quickOrigin(){
 const rect=cv?.getBoundingClientRect?.()
 if(!rect?.width||!rect.height||!cv.width||!cv.height)return null
 const tilt=groundTilt(),zoom=WORLD_ZOOM
 const cameraX=(r?.x||0)-cv.width/(2*zoom),cameraY=(r?.y||0)-cv.height/(2*zoom*tilt)
 const x=((r?.x||0)-cameraX)*zoom,y=((r?.y||0)-cameraY)*zoom*tilt-aimHeight()*zoom
 return {x:rect.left+x*rect.width/cv.width,y:rect.top+y*rect.height/cv.height}
}
function quickSlots(){
 return quickMenu==='weapon'?weaponOptions():medicalOptions().map((v,j)=>B('med-choice:'+v.id,'<small>'+(j+1)+' · Запас ×'+v.count+'</small><span>'+medicineName(v.id)+'</span>',selectedMedicine()===v.id?'sel':''))
}
function quickPanel(){
 if(!quickMenu||menu)return ''
 const options=quickSlots(),origin=quickOrigin(),heading=quickMenu==='weapon'?'Выбор оружия':'Выбор лечения'
 const angles=options.length===1?[-90]:options.length===2?[180,0]:options.map((_,j)=>-90+j*360/options.length)
 const cards=options.map((card,j)=>{
  const a=angles[j]*Math.PI/180
  return `<div class="radial-slot" style="left:${50+50*Math.cos(a)}%;top:${50+50*Math.sin(a)}%">${card}</div>`
 }).join('')
 return `<div class="quick-menu radial-menu" role="group" aria-label="${heading}" style="${origin?'left:'+origin.x+'px;top:'+origin.y+'px':''}"><div class="radial-ring"></div>${cards||'<div class="radial-empty">Нет аптечек в запасе.</div>'}<div class="radial-footer"><small>${heading} · ${quickMenu==='weapon'?'1–3':'выбери аптечку'}</small>${B('quick-close','Закрыть · Tab')}</div></div>`
}
function refreshQuickPosition(){
 if(!quickMenu)return
 const el=$('.radial-menu'),origin=quickOrigin()
 if(el?.style&&origin){el.style.left=origin.x+'px';el.style.top=origin.y+'px'}
}
function raidEquipActions(i){
 if(i<0||i>=45||!D[i])return ''
 return B('raid-equip:gun',r.g.gun!=null?'Заменить основное':'В основное','',r.g.gun===i||r.g.alt===i)+B('raid-equip:alt',r.g.alt!=null?'Заменить запасное':'В запасное','',r.g.gun===i||r.g.alt===i)
}
function raidWeaponComparison(i){
 if(i<0||i>=45||!D[i])return ''
 const candidate=gun(i,r.g),compare=slot=>{const old=gun(r.g[slot],r.g);return '<small>'+slots[slot]+': '+old.name+' · урон '+old.dmg+' → '+candidate.dmg+' · магазин '+old.clip+' → '+candidate.clip+'</small>'}
 return '<div class="raid-compare">'+compare('gun')+compare('alt')+((menu==='Груз'||s.side==='bag')&&r.secure?.includes(i)?'<small class="warn">Экипированное оружие не защищено сейфом.</small>':'')+'</div>'
}
function weaponOptions(){
 const active=activeWeaponSlot()
 return ['gun','alt','fists'].map((k,j)=>{
  const id=r?.g?.[k],empty=k!=='fists'&&id==null
  return B('KeyWeapon:'+k,'<small>'+['1 · Основное','2 · Запасное','3 · Кулаки'][j]+'</small><span>'+(k==='fists'?'Кулаки':empty?'Пусто':D[id].name+(gun(id,r.g).clip?' · '+(r.mag[id]||0)+' / '+(r.ammo[id]||0):''))+'</span>',active===k?'weapon-slot sel':'weapon-slot',empty)
 })
}
function weaponButtons(){return weaponOptions().join('')}
function refreshWeaponHUD(){
 if(view!=='raid'||!r)return
 const hud=$('.weapon-switch')
 if(!hud)return
 const markup=quickButtons()
 if(hud.dataset.markup!==markup){hud.dataset.markup=markup;hud.innerHTML=markup}
}
function refreshHealingHUD(){
 if(view!=='raid'||!r)return
 const btn=$('.hud [data-a="quick:medical"]')
 if(btn){
  const label=healingLabel()+' · '+medicineLabel()
  if(btn.textContent!==label)btn.textContent=label
  if(btn.disabled)btn.disabled=false
 }
 if(menu==='Контейнер'){
  const reserve=$('.loot-healing'),label='✚ '+(r.med||0)+'/3 · ◉ '+(r.revive||0)+'/1'
  if(reserve&&reserve.textContent!==label)reserve.textContent=label
 }
}
function containerSelection(items,part='box'){
 return ((part==='box'?s.selected:s.selectedBag)||[]).filter(i=>items[i]>0)
}
function containerActions(items){
 const selected=containerSelection(items),bag=containerSelection(r.bag,'bag')
 return P('take-box:selected','Забрать'+(selected.length?' · '+selected.length:''),!selected.length)+B('take-box:all','Взять всё','',!ids(items).length)+B('leave-box:selected','Оставить выбранное'+(bag.length?' · '+bag.length:''),'',!bag.length)
}
function containerDetails(items){
 const i=s.id,side=s.side,quantity=side==='box'?items[i]:r.bag[i]
 if(!quantity||!D[i])return '<p>Выбери предмет. Двойной щелчок переносит стопку между контейнером и рюкзаком.</p>'
 const actions=side==='box'?B('transfer:take:1','Забрать ×1')+(i<45&&r.g.gun==null&&r.g.alt==null?B('transfer:quick:1','В руки'):''):B('transfer:put:1','Оставить ×1')+B('transfer:put:'+quantity,'Оставить стопку','',quantity===1)
 return detailCard(i)+raidWeaponComparison(i)+row(actions+raidEquipActions(i))
}
function containerPanel(){
 const a=openBox();if(!a)return P('close','Закрыть')
 const items=boxItems(a),selected=containerSelection(items),selectedBag=containerSelection(r.bag,'bag'),count=ids(r.bag).length,capacity=cap(r.g)
 const list=(obj,part)=>ids(obj).map(j=>B('inspect:'+part+':'+j,item(j,'×'+obj[j]+' · '+(D[j].kg*obj[j]).toFixed(1)+' кг'),(part==='box'?selected.includes(j):selectedBag.includes(j))?'sel':'').replace('<button ','<button aria-pressed="'+(part==='box'?selected.includes(j):selectedBag.includes(j))+'" '))
 const empty=Array.from({length:Math.max(0,capacity-count)},()=>'<div class="loot-slot-empty" aria-label="Свободный слот">·</div>').join('')
 const tally=count+'/'+capacity+' слотов · '+weight().toFixed(1)+'/'+kg(r.g)+' кг'
 const reserve='✚ '+(r.med||0)+'/'+healingCap('med')+' · ◉ '+(r.revive||0)+'/'+healingCap('revive')
 return '<div class="loot-toolbar"><div class="loot-actions">'+containerActions(items)+'</div><small class="loot-notice" role="status">'+(s.notice||'')+'</small></div>'+
  '<div class="loot-columns"><div class="loot-column"><h3>Контейнер <small>'+ids(items).length+'/12</small></h3><div class="loot-list loot-box-list">'+(ids(items).length?'<div class="grid">'+list(items,'box').join('')+'</div>':'<p>Пусто. Можно оставить груз.</p>')+'</div></div>'+
  '<div class="loot-column"><h3>Рюкзак <small>'+tally+'</small></h3><small class="loot-healing" title="Запас лечения и реаниматоры">'+reserve+'</small><div class="loot-list loot-bag-list"><div class="grid">'+list(r.bag,'bag').join('')+empty+'</div></div></div></div>'+
  '<div class="loot-inspect" aria-label="Сведения о выбранном предмете">'+containerDetails(items)+'</div>'
}
// Preserve actual slot DOM nodes on selection, so browser double-click, focus and scroll remain stable.
function chooseContainer(part,i){
 const a=openBox();if(!reachableBox(a))return
 const items=boxItems(a)
 if(!(part==='box'?items[i]:part==='bag'&&r.bag[i]))return
 const property=part==='box'?'selected':'selectedBag'
 const selection=containerSelection(part==='box'?items:r.bag,part)
 s[property]=selection.includes(i)?selection.filter(v=>v!==i):[...selection,i]
 s.side=part;s.id=i;s.notice=''
 const actions=$('.loot-actions'),detail=$('.loot-inspect'),notice=$('.loot-notice')
 if(actions)actions.innerHTML=containerActions(items)
 if(detail)detail.innerHTML=containerDetails(items)
 if(notice)notice.textContent=''
 const selected=containerSelection(items),selectedBag=containerSelection(r.bag,'bag')
 document.querySelectorAll?.('.loot-list button[data-a]').forEach(button=>{
  const [,side,id]=button.dataset.a.split(':')
  const active=side==='box'?selected.includes(+id):selectedBag.includes(+id)
  button.classList.toggle('sel',active);button.setAttribute('aria-pressed',String(active))
 })
}

function contractCountdown(ms){
 const seconds=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),sec=seconds%60
 return [h,m,sec].map(n=>String(n).padStart(2,'0')).join(':')
}
function contractState(a,def){return a.readyAt?'cooldown':a.progress>=def.goal?'ready':'active'}
function contractCard(k,j,now){
 const a=p.contracts[k][j],def=contractDef(k,j),state=contractState(a,def),reward=def.tokens+' ⬡ и '+money(def.cash)+' STR'
 return `<article class="contract-card" data-contract="${k}:${j}" data-state="${state}"><b>${def.label}</b><span>${a.progress}/${def.goal}</span><small>Награда: ${reward}</small>`+(state==='cooldown'?`<em>Контракт выполнен</em><small>Следующий через <time>${contractCountdown(a.readyAt-now)}</time></small>`:state==='ready'?`<em>Цель выполнена · награда доступна</em>${P('claim:'+k+':'+j,'Забрать награду')}`:`<small>В процессе</small><small>После награды: ожидание ${def.minutes<60?def.minutes+' мин':def.minutes/60+' ч'}</small>`)+`</article>`
}
function contractPanel(now=Date.now()){
 ensureContracts(now)
 return '<p>После получения награды новый контракт открывается по таймеру. Результаты рейдов во время ожидания не засчитываются.</p>'+range(2).map(k=>'<h2>'+['Обычные контракты','Сложные контракты'][k]+'</h2><div class="contract-grid">'+range(3).map(j=>contractCard(k,j,now)).join('')+'</div>').join('')
}
function refreshContractPanel(now=Date.now()){
 if(menu!=='Контракты')return
 ensureContracts(now)
 // Only the countdown or an expired card changes; do not rebuild the UI under a pointer press.
 for(let k=0;k<2;k++)for(let j=0;j<3;j++){
  const el=$('[data-contract="'+k+':'+j+'"]');if(!el?.dataset)continue
  const a=p.contracts[k][j],state=contractState(a,contractDef(k,j))
  if(el.dataset.state!==state)el.outerHTML=contractCard(k,j,now)
  else if(state==='cooldown'){const timer=el.querySelector('time');if(timer)timer.textContent=contractCountdown(a.readyAt-now)}
 }
}
const stations=[['Контракты',15,22],['Верстак',23,51],['Биржа',50,24],['Склад',81,40],['Таланты',85,68],['Архив',54,85]]
function drawUI(){
 resetPointerInput()
 if(menu||view!=='raid')quickMenu=''
 keys={};stick={};mouse={};fire=false
 document.body.className=view==='raid'&&!menu?'cross':''
 $('#wall').style.backgroundImage='url("'+media[view==='ship'?'cabin':'dawn'].src+'")'
 $('#wall').style.display=view==='raid'?'none':'block';cv.style.display=view==='main'?'none':'block'
 let top=`<div class="corner">${B('sound',volumePercent('music')?'♫ Вкл':'♫ Выкл')}${B('full','⛶')}${openBtn('Справка','?')}</div>`
 let html=view==='main'?top+`<div class="title">${P('play',r?'В рейд  ›':'На корабль  ›')}${openBtn('Профиль')+openBtn('Настройки')+openBtn('Справка','Как играть')}</div><div class="version">СЕВЕРНЫЙ ПРЕДЕЛ　 /　 ${window.STRATA_BUILD?.version||'0.9'}</div>`:view==='ship'?`<div class="top">${B('main','☰')}${openBtn('Профиль','Ур. '+p.level)} ${wallet()}</div><div class="corner">${openBtn('Настройки','⚙')+openBtn('Справка','?')+P('open:Высадка','В рейд  ›')}</div><div class="ship-stations">`+stations.map(([m,x,y])=>`<button class="loc" data-a="open:${m}" style="--station-x:${x/100};--station-y:${y/100}">${m}</button>`).join('')+'</div><div class="foot">WASD　·　E у станции　 /　 Нажми на название для доступа</div>'+(screenControlsEnabled()&&!defaultScreenControls()?joystick():''):`<div class="hud">${B('pause','Ⅱ')+openBtn('Груз','Груз')+B('KeyM','Карта')+B('quick:medical',healingLabel()+' · '+medicineLabel(),'heal-hud')+(r?.optionsHidden&&r.options?.length?B('resume-resonance','◆ Резонанс','resonance-ready'):'')}</div><div class="weapon-switch" aria-label="Быстрый выбор">${quickButtons()}</div>${quickPanel()}`+(screenControlsEnabled()?`${joystick()}<div class="controls">${['F Свет','C Сесть','H Лечить','G Бомба','Q Смена','R Заряд','V Рывок','Space Прыг','J Огонь','E Взять'].map(k=>B(k[0]==='Q'?'quick:weapon':k[0]==='H'?'quick:medical':'Key'+k.split(' ')[0],k.split(' ')[1],k[0]==='J'?'primary':'')).join('')}</div>`:'<div class="foot">E взять　 Удерживай Q / H: выбор　 Tab груз</div>')

 if(menu)html+=`<div class="shade${menu==='Резонанс'||menu==='Таланты'?' compact-shade':''}"><section class="panel${menu==='Резонанс'?' resonance-window':menu==='Таланты'?' talents-window':''}${inspectMenu()?' with-inspector':''}${menu==='Контейнер'?' container-window':''}"><div class="head"><strong>${menu}</strong>${wallet()}${view==='raid'&&menu!=='Пауза'?B('pause','Ⅱ','raid-pause-button'):''}${menu==='Резонанс'?B('hide-resonance','✕'):B('close','✕')}</div><div class="panel-body"><div class="content">${panel()}</div>${inspectMenu()?`<aside class="inspector ${D[s.id]&&!s.inspectorHidden?'is-open':''}">${inspector()}</aside>`:''}</div></section></div>`
 const ui=$('#ui');ui.className='view-'+view+(quickMenu&&!menu?' quick-open':'');ui.innerHTML=html
}
function audioSettings(){
 return '<div class="audio-settings">'+[['music','Музыка'],['fx','Звуковые эффекты']].map(([kind,title])=>{
  const value=volumePercent(kind)
  return `<label class="audio-setting"><span>${title}</span><input type="range" min="0" max="100" step="1" value="${value}" data-volume="${kind}" aria-label="${title}"><output>${value}%</output></label>`
 }).join('')+'</div>'
}
function panel(){
 let i=s.id,d=D[i],g=p.gear
 switch(menu){
 case 'Справка':return `<h2>Северный предел</h2>После аварии колония замолчала. Собери десять записей и найди способ разбудить поселенцев.
 <p>1. На корабле открой «В рейд». Для разведки возьми бесплатный комплект. Ориентируйся по карте. Найди ближайшие контейнеры, нажми E, чтобы открыть. Выбери одно из трёх усилений.</p>
 <p>2. Для эвакуации найди зелёный круг на карте. Очисти его от врагов, нажми E и оставайся внутри до взлёта. Попадание прерывает отсчёт: выйди из круга, вернись и нажми E заново. Для открытия следующего сектора забери жёлтый сигнал. Фиолетовый шлюз требует ключ.</p>
 <p>3. За 16 минут надо покинуть сектор. При гибели пропадут груз и свой комплект. Сейф спасает выбранные стопки, кроме легендарных. Патрули учащаются. Усиления сгорают после вылета, таланты остаются.</p>
 <h3>Управление</h3><p>WASD — движение · Shift — бег · C — крадучись · V — рывок · пробел — прыжок · ЛКМ — огонь по курсору · J — по ближайшей цели · R — зарядить · Q — сменить оружие · G — граната · H — аптечка · F — свет · Tab — груз и здоровье · M — карта · Esc — закрыть окно, на чистом экране пауза.</p>На телефоне коснись свободной области слева внизу: джойстик появится под пальцем. Для стрельбы удерживай «Огонь». На корабле нажимай названия станций. В открытых панелях рейд продолжается; остановить его можно только явной паузой.`
 case 'Полный экран':return fullscreenHelpPanel()
 case 'Настройки':return audioSettings()+grid([B('auto','Автозарядка · '+(p.auto===false?'выкл':'вкл')),B('pad','Экранные кнопки · '+(screenControlsEnabled()?'вкл':'выкл')),B('full','Во весь экран')])+'<p>'+statusText()+'</p>'+devicePanel()

 case 'Профиль':return `<h2>${p.tag}　 /　 Уровень ${p.level}</h2>${p.xp} из ${100*p.level} опыта · Цикл ${p.cycle+1} · ${statusText()}${grid(p.stats.map((v,j)=>'<div class="tile">'+['Вылеты','Возвраты','Победы в бою','Груз','Боссы'][j]+' <b>'+v+'</b></div>'))}<h3>Рейтинг пилотов</h3>${net.top.map(a=>a.tag+'　'+a.score).join('<br>')||'Пока нет записей'}<p>Новый цикл обнуляет имущество, уровни и сектора, добавляет энергию талантов до +3. Доступен после финала.</p>${B('reset',s.reset?'Подтвердить сброс':'Новый цикл','warn',!!r||!p.logs.includes(245))}`
 case 'Пауза':return '<h3>Рейд на паузе</h3><p>Открытие другой панели возобновит рейд.</p>'+row(P('close','Продолжить'),openBtn('Груз'),openBtn('Справка'),openBtn('Настройки'),B('main','Сохранить и выйти'),B('fail',s.fail?'Точно бросить груз?':'Сдаться','warn'))
 case 'Итоги':return result+P('close','На корабль')
 case 'Высадка':return `<h3>Сектор ${p.zone+1}　 /　 ${maps[p.zone]}　 ·　 ${bossNames[p.zone%4]}</h3>`+grid(maps.map((m,j)=>B('zone:'+j,(j>p.high?'▣ ':'')+(j+1)+' · '+m,j===p.zone?'sel':'',j>p.high)))+`<p>Доставь сигнал для доступа к следующему сектору. До бури 16 минут. Больше времени на поверхности — больше патрулей.</p>`+row(openBtn('Склад','Комплект'),openBtn('Таланты'),'<b>'+(D[g.gun]?.name||'Кулаки')+'</b> · '+cap(g)+' сл. / '+kg(g)+' кг · Сейф '+(rank(g.safe)+1))+grid([B('go:0','Налегке<small>Кулаки · 4 слота · 5 кг</small>'),B('go:1','Бесплатный<small>Пистолет · аптечка · без сейфа</small>'),P('go:2','Своя экипировка ›')])
 case 'Резонанс':return '<h2>Выбери усиление до конца рейда</h2>'+grid(r.options.map(j=>{let link=combos.find(([x,y])=>j===x&&perk(y)||j===y&&perk(x));return B('mod:'+j,'<span><b>'+effects[j][0]+'</b><p>'+effects[j][1]+'</p>'+(link?'<em>◆ '+link[2]+' · '+link[3]+'</em>':'')+'</span>')}))+B('reroll','Другие варианты · '+r.retry,'',!r.retry)
 case 'Контейнер':return containerPanel()
 case 'Груз':return row(...parts.map((n,j)=>n+' '+r.hp[j]+'/'+maxhp[j]),'<em>Броня '+r.armor+'</em>')+healingPanel()+`<h3>${ids(r.bag).length}/${cap(r.g)} слотов · ${weight().toFixed(1)}/${kg(r.g)} кг · Сейф ${r.secure?.length||0}/${safe()}</h3>`+grid(ids(r.bag).map(j=>B('loot:'+j,item(j,'×'+r.bag[j]+' · '+sell(j)+' STR '+(r.secure?.includes(j)?'◆':'')),i===j?'sel':'')))+(d?detailCard(i)+raidWeaponComparison(i)+row(raidEquipActions(i)+B('secure','Сейф ◆','',!safe()||d.q===4),B('drop','Выбросить стопку')+(healingField(i)?B('refill-med:'+i,'В запас лечения'+(r.secure?.includes(i)?' (вне сейфа)':''),'',!healingSpace(i)):'') ):'')+'<h3>Резонанс</h3>'+r.mods.map(j=>effects[j].join(' · ')).join('<br>')+'<p>'+combos.filter((a,j)=>combo(j)).map(a=>a.slice(2).join(' — ')).join('<br>')+'</p>'+P('close','Продолжить')
 case 'Таланты':return row('<div class="tile"><span>Очки изучения: <b>'+p.points+'</b><small>За каждый уровень +1 очко. До следующего: '+Math.max(0,p.level*100-p.xp)+' опыта.</small></span></div>','<div class="tile"><span>Энергия: <b>'+used()+' / '+power()+'</b><small>Свободно '+Math.max(0,power()-used())+' для включения изученных талантов.</small></span></div>')+'<p>Изучение расходует очко навсегда в текущем цикле. Включение и выключение бесплатны, но включённый талант занимает энергию. Каждые 5 уровней +1 к энергии.</p>'+['Движение','Оружие','Живучесть','Скрытность','Инженерия','Разведка'].map((n,k)=>'<em>'+n+'</em>'+grid(range(4).map(j=>{let a=k*4+j,known=p.known.includes(a),active=hot(a),need=charge(a),state=active?'Включён · Выключить':known?(used()+need<=power()?'Изучен · Включить':'Изучен · Не хватает энергии'):(p.points>0?'Не изучен · Изучить за 1 очко':'Не изучен · Нужно 1 очко');return B('skill:'+a,'<span>'+skills[a]+'<small>'+state+' · '+need+' эн.</small></span>',active?'sel':'')}))).join('')
 case 'Архив':return '<h2>Хроника тишины　'+p.logs.filter(j=>j<246).length+' / 10</h2>'+maps.map((m,j)=>'<p><b>'+m+'</b>　'+(p.logs.includes(236+j)?stories[j]:'Нет записи')+'</p>').join('')+openBtn('Каталог','Справочник · '+activeItems.length+' предметов')
 case 'Контракты':return contractPanel()
 case 'Верстак':return `<h3>Мастерская ${p.work} / 5</h3>Схемы изучаются при доставке. Один заказ занимает 20 секунд. Очередь равна уровню мастерской.<p>${p.jobs.map(a=>D[a.i].name+' · '+Math.max(0,Math.ceil((a.at-Date.now())/1000))+' с').join(' / ')}</p>`+row(B('upgrade','Улучшить · 2 ⬡','',p.work>=5||p.tokens<2),B('refresh','Обновить'),openBtn('Биржа'))+grid(recipes.map((j,n)=>B('recipe:'+n,item(j,'Провод ×1 · Лом ×2'+(n>2?' · Схема '+(n-2):'')+(!ready(n)?' · Недоступно':'')),s.recipe===n?'sel':'')))
 case 'Склад':case 'Биржа':case 'Каталог':return inventory()
 }
 return ''
}


const recipes=[120,123,132,2,7,10,19,23,36,100,106,109,116,117,129],craftFits=n=>recipes[n]!=null&&storageAllows([[157,-2],[142,-1],[recipes[n],1]]),ready=n=>recipes[n]!=null&&p.jobs.length<p.work&&p.stock[157]>=2&&p.stock[142]>0&&(n<3||p.plans.includes(215+n))&&craftFits(n)
function finish(){
 let a=p.jobs.filter(j=>j.at<=Date.now());p.jobs=p.jobs.filter(j=>j.at>Date.now())
 for(let j of a){receive(j.i);tell('Собрано · '+D[j.i].name)}
}
function inventory(){
 let m=menu==='Биржа',cat=menu==='Каталог',i=s.id,d=D[i],own=p.stock[i],a=gun(i,p.gear),g=p.gear
 let html=row(...['Склад','Биржа','Каталог','Верстак'].map(n=>openBtn(n)),openBtn('Высадка','В рейд'))
 if(!m&&!cat)html+='<h3>На пилоте · выбери ячейку</h3>'+gearGrid()+'<em>Рюкзак '+cap(g)+' сл. / '+kg(g)+' кг　 Сейф '+(rank(g.safe)+1)+'　 Броня '+shield(g)+'</em><p>До трёх аптечек и один реаниматор со склада берутся автоматически. Модули действуют на оба оружия.</p>'
 if(m)html+='<h3>Обмен между пилотами</h3>'+(online?grid(net.lots.map(l=>B('lot:'+l.id,item(l.item,(l.mine?l.state==='sold'?'Забрать STR':'Снять лот':'Купить')+' · '+l.price))))+'<small>Цена лота — 80% от магазинной. Легендарные предметы привязаны к владельцу.</small>':'Доступен только на сервере.')+'<h3>Снабженец　 /　 цены дня</h3>'
 let bounds=[0,45,65,95,120,142,218,250],group=s.group||0
 html+='<h3>'+(m?'Товары':cat?'Все предметы':'Хранилище · '+storageUsed()+'/'+storageCap()+' ячеек')+'</h3>'+row(...['Все','Оружие','Патроны','Модули','Защита','Медицина и гранаты','Сырьё','Схемы и ключи'].map((l,j)=>B('group:'+j,l,j===group?'sel':'')))
 if(!m&&!cat)html+=(storageUsed()>storageCap()?'<p class="warn">Склад переполнен: вещи сохранены. Освободи место.</p>':'')+row(B('storage-up',storageLevel()>=5?'Склад максимального уровня':'Расширить до '+(storageCap()+20)+' ячеек · 2 ⬡','',storageLevel()>=5||p.tokens<2))
 let list=(m||cat?activeItems.map(d=>d.id):ids(p.stock)).filter(j=>(!m||D[j].trade)&&(!group||j>=bounds[group-1]&&j<bounds[group]))
 return html+grid(list.map(j=>B('item:'+j,item(j,(m?money(price(j))+' STR · ':'')+'×'+(p.stock[j]||0)),i===j?'sel':'')))
}
function devicePanel(){
 if(!online)return ''
 const code=s.device?.expires>Date.now()/1000?s.device.code:null
 return '<h3>Вход на другом устройстве</h3><p>Открой игру на телефоне и введи код в обычном окне входа. Прогресс общий. Перед сменой устройства закончи рейд, сохрани прогресс и закрой игру на первом устройстве. Не играй одновременно на двух устройствах. Не передавай этот код другим людям.</p>'+
 (code&&/^d-[a-f0-9]{32}$/.test(code)?'<div class="device-code"><input readonly aria-label="Одноразовый код устройства" value="'+code+'">'+B('device-copy','Скопировать')+'</div><small>Код действует 10 минут после выдачи и только один раз.</small>':'')+
 (s.devicePending?'<p role="status">Получаем код…</p>':B('device-code',code?'Создать новый код':'Получить код для телефона','',!!r||!!failed))+
 (failed?'<p class="warn">Сохранение не синхронизировано. Сначала восстанови связь с сервером.</p>':r?'<p>Код доступен после завершения рейда.</p>':'')+
 (s.deviceMessage?'<p role="status">'+s.deviceMessage+'</p>':'')
}
const isStandalone=()=>Boolean(globalThis.navigator?.standalone||matchMedia('(display-mode: standalone)').matches)
const appleMobile=()=>{const n=globalThis.navigator;return /iPhone|iPad|iPod/i.test(n?.userAgent||'')||n?.platform==='MacIntel'&&n?.maxTouchPoints>1}
let fullscreenReturn=''
function fullscreenHelp(){
 fullscreenReturn=menu;menu='Полный экран';s={};drawUI()
}
function fullscreenHelpPanel(){
 const apple=appleMobile()
 return '<section class="fullscreen-help"><h3>Игра без панели браузера</h3>'+
 (apple?'<p>На iPhone Safari не позволяет обычной веб-игре самой скрыть адресную строку. Можно открыть STRATA отдельным веб-приложением:</p><ol><li>Закончи рейд и сохрани прогресс.</li><li>В Safari нажми «Поделиться» (квадрат со стрелкой вверх).</li><li>Выбери «На экран Домой». Если есть «Открывать как веб-приложение», включи.</li><li>Нажми «Добавить». Открой STRATA с экрана Домой и поверни телефон горизонтально.</li></ol><p>Если приложение попросит вход, получи в старой авторизованной вкладке новый код в «Настройки → Вход на другом устройстве» и введи его туда. Это тот же профиль. Закончив перенос, закрой прежнюю игру, не играй в двух окнах одновременно.</p>':
 '<p>Браузер не разрешил полноэкранный режим. Попробуй его стандартную команду полноэкранного режима или «Установить приложение» / «Добавить на главный экран», если доступно. Если отдельное приложение попросит вход, используй одноразовый код устройства из текущего авторизованного профиля.</p>')+
 P('full-back','Понятно')+'</section>'
}
async function toggleFullscreen(){
 if(isStandalone()){
  const screen=window.screen,visible=window.visualViewport,height=visible?.height||window.innerHeight,width=visible?.width||window.innerWidth
  if(appleMobile()&&width>height&&screen&&Math.min(screen.width,screen.height)-height>=40){
   // iOS standalone apps launched sideways can report a shortened drawable viewport.
   tell('Поверни iPhone вертикально и обратно, не закрывая STRATA.');return
  }
  tell('STRATA уже открыта отдельным веб-приложением');return
 }
 try{
  const element=document.fullscreenElement||document.webkitFullscreenElement
  const exit=document.exitFullscreen||document.webkitExitFullscreen
  if(element&&typeof exit==='function'){await exit.call(document);return}
  const root=document.documentElement,request=root?.requestFullscreen||root?.webkitRequestFullscreen
  if(typeof request!=='function'||document.fullscreenEnabled===false&&document.webkitFullscreenEnabled!==true){fullscreenHelp();return}
  await request.call(root)
 }catch{fullscreenHelp()}
}
function click(cmd){
 let [a,b,v]=cmd.split(':'),j=+b,i=s.id,d=D[i],pos=$('.content')?.scrollTop||0,detailPos=$('.inspector')?.scrollTop||0
 if(a==='KeyWeapon'){if(view==='raid'&&!menu){selectWeapon(b);if(quickMenu)closeQuickMenu()}return}
 if(a==='quick')return setQuickMenu(b)
 if(a==='pad'&&menu==='Настройки'){toggleScreenControls();drawUI();if($('.content'))$('.content').scrollTop=pos;return}
 if(a==='quick-close'){closeQuickMenu();return}
 if(a==='med-choice'){if(view==='raid'&&!menu&&quickMenu==='medical'){chooseMedicine(b==='legacy'?b:+b);closeQuickMenu()}return}

 if(a.startsWith('Key'))return act(a==='KeySpace'?'Space':a)
 if(a==='full')return toggleFullscreen()
 if(menu==='Полный экран'&&(a==='full-back'||a==='close')){menu=fullscreenReturn;s={};drawUI();return}
 if(busy)return tell('Синхронизация…')
 if(a==='device-code')return menu==='Настройки'&&issueDeviceCode()
 if(a==='device-copy')return menu==='Настройки'&&copyDeviceCode()
 if(a==='inspect')return menu==='Контейнер'&&chooseContainer(b,+v)
 const gearScroll=s.gearSlot?$('.gear-candidates')?.scrollTop||0:0,openedGear=s.gearSlot
 const boxScroll=menu==='Контейнер'?$('.loot-box-list')?.scrollTop||0:0,bagScroll=menu==='Контейнер'?$('.loot-bag-list')?.scrollTop||0:0
 finish()
 switch(a){
 case 'play':view=r?'raid':'ship';menu=r?.options&&!r.optionsHidden?'Резонанс':'';break
 case 'main':view='main';menu='';pausedRaidUI=null;quickMenu='';break
 case 'open':if(menu==='Пауза')pausedRaidUI=null;quickMenu='';menu=b;s={};pos=0;if(menu==='Биржа'||menu==='Профиль')sync(menu==='Профиль');break
 case 'pause':if(view==='raid'&&r&&menu!=='Пауза'){pausedRaidUI={menu,state:s,quick:quickMenu};quickMenu='';menu='Пауза';s={}}break
 case 'close':if(menu==='Пауза')resumePause();else {menu='';s={};resumeRaidChoices()}break
 case 'fail':if(s.fail)return end(false,'Пилот оставил груз');s.fail=true;break
 case 'reset':if(s.reset&&p.logs.includes(245)){let cycle=p.cycle+1,tag=p.tag;p={...fresh(),cycle,tag};s={}}else s.reset=true;break
 case 'fx':toggleVolume('fx');break
 case 'auto':p.auto=p.auto===false;break
 case 'sound':toggleVolume('music');break
 case 'zone':p.zone=j;break
 case 'go':return launch(j)
 case 'skill':tell(changeTalent(j));break
 case 'hide-resonance':if(view==='raid'&&menu==='Резонанс'&&r?.options?.length){r.optionsHidden=true;menu='';s={}}break
 case 'resume-resonance':if(view==='raid'&&!menu&&r?.options?.length){delete r.optionsHidden;quickMenu='';menu='Резонанс';s={}}break
 case 'mod':if(menu==='Резонанс'&&r?.options?.includes(j)){r.mods.push(j);delete r.options;delete r.optionsHidden;if(j===25)r.revive++;if(j===21)r.armor+=50;menu='';s={};resumeRaidChoices()}break
 case 'reroll':if(menu==='Резонанс'&&r?.retry){r.retry--;offer(true);save()}return
 case 'take-box':if(menu==='Контейнер'){
  const box=openBox();if(!reachableBox(box))break
  const items=boxItems(box),chosen=b==='all'?ids(items):b==='item'?[+v]:containerSelection(items)
  const result=takeFromBox(chosen)
  if(menu==='Контейнер'){s.selected=containerSelection(items);s.notice=result.notice;if(s.side==='box'&&!items[s.id])delete s.id}
 }break
 case 'leave-box':if(menu==='Контейнер'){
  const box=openBox();if(!reachableBox(box))break
  const chosen=b==='item'?[+v]:containerSelection(r.bag,'bag')
  const result=leaveToBox(chosen);s.selectedBag=containerSelection(r.bag,'bag');s.notice=result.notice
  if(s.side==='bag'&&!r.bag[s.id])delete s.id
 }break
 case 'transfer':if(menu==='Контейнер'){const error=transferBox(s.id,+v,b!=='put',b==='quick');if(error){s.notice=error;tell(error)}else if(menu==='Контейнер'){s.notice='';if(!(s.side==='box'?r.boxes[s.box].items[s.id]:r.bag[s.id]))delete s.id}}break
 case 'salvage':if(view!=='raid'&&p.stock[i]&&salvage(i)){const out=salvage(i);if(!storageAllows([[i,-1],...ids(out).map(j=>[j,out[j]])])){storageWarning();break}inc(p.stock,i,-1);ids(out).forEach(j=>receive(j,out[j]));tell('Разобрано: '+D[i].name)}break
 case 'raid-equip':if(view==='raid'&&r&&(menu==='Груз'||menu==='Контейнер')){
  const error=equipRaidWeapon(i,b,menu==='Контейнер'&&s.side==='box')
  if(error)tell(error)
  else {tell('В ячейке: '+D[i].name);if(menu==='Контейнер'&&s.side==='box'&&!openBox()?.items[i]||!r.bag[i]&&s.side!=='box')delete s.id}
 }break
 case 'heal-now':if(view==='raid'&&r&&(!menu||menu==='Груз')){
  if(startHealing()){menu='';s={};tell('Лечение начато')}
  else tell(r.heal?'Лечение уже идёт':health()>=amt(maxhp)?'Здоровье полное':medicalOptions().some(v=>v.id===selectedMedicine())?'Лечение недоступно':'Выбранная аптечка закончилась · выбери другую')
 }break
 case 'refill-med':if(view==='raid'&&menu==='Груз'&&r&&healingField(j)){
  const n=refillMedicine(j);tell(n?'В запас лечения: '+n:'Нет свободного места в запасе')
  if(!r.bag[j])delete s.id
 }break
 case 'loot':s.id=j;break
 case 'secure':if(r.secureLimit)delete r.secureLimit[i];r.secure??=[];if(r.secure.includes(i))r.secure=r.secure.filter(x=>x!==i);else if(r.secure.length<safe())r.secure.push(i);else tell('Сейф полон');break
 case 'drop':if(r.weaponRecords)delete r.weaponRecords[i];if(r.secureLimit)delete r.secureLimit[i];delete r.bag[i];r.secure=r.secure?.filter(x=>x!==i);s={};break
 case 'claim':if(menu==='Контракты'&&claimContract(j,+v))tell('Награда получена');break
 case 'make':if(menu==='Верстак'&&!craftFits(j)){storageWarning();break}if(menu==='Верстак'&&ready(j)){inc(p.stock,142,-1);inc(p.stock,157,-2);p.jobs.push({i:recipes[j],at:Math.max(Date.now(),p.jobs.at(-1)?.at||0)+20000})}break
 case 'upgrade':if(p.tokens>=2){p.tokens-=2;p.work++}break
 case 'gear-slot':if(menu==='Склад'&&Object.hasOwn(slots,b)){
  if(s.gearSlot===b)delete s.gearSlot;else s.gearSlot=b
  delete s.id;delete s.inspectorHidden
 }break
 case 'gear-dismiss':delete s.gearSlot;delete s.id;delete s.inspectorHidden;break
 case 'gear-candidate':if(menu==='Склад'&&s.gearSlot===b&&validGear(b,+v)&&p.stock[+v]){s.id=+v;delete s.inspectorHidden}break
 case 'off':if(Object.hasOwn(slots,b)&&p.gear[b]!=null){if(!storageAllows([[p.gear[b],1]])){storageWarning();break}receive(p.gear[b]);delete p.gear[b]}break
 case 'item':if(D[j]){delete s.gearSlot;delete s.inspectorHidden;s.id=j}break
 case 'recipe':if(recipes[j]!=null){s.recipe=j;s.id=recipes[j]}break
 case 'dismiss-inspector':if(s.gearSlot&&D[s.id])s.inspectorHidden=true;else {delete s.id;delete s.recipe}break
 case 'storage-up':if(menu==='Склад'&&storageLevel()<5&&p.tokens>=2){p.tokens-=2;p.storage=storageLevel()+1}break
 case 'group':s.group=j;delete s.id;delete s.gearSlot;delete s.inspectorHidden;break
 case 'equip':if(p.stock[i]&&validGear(b,i)){if(!fitsGear(b,i)){storageWarning();break}if(p.gear[b]!==i){if(p.gear[b]!=null)receive(p.gear[b]);inc(p.stock,i,-1);p.gear[b]=i}if(s.gearSlot){delete s.gearSlot;delete s.id;delete s.inspectorHidden}}break
 case 'repair':if(p.cash>=300){p.cash-=300;p.wear[i]=0}break
 case 'buy':if(d?.trade&&p.cash>=price(i)){if(!storageAllows([[i,1]])){storageWarning();break}p.cash-=price(i);receive(i)}break
 case 'sell':if(p.stock[i]&&d.trade){p.cash+=sell(i);inc(p.stock,i,-1)}break
 case 'barter':if(p.stock[157]>=3){if(!storageAllows([[157,-3],[123,1]])){storageWarning();break}inc(p.stock,157,-3);receive(123)}break
 case 'list':if(d.trade&&p.stock[i])return trade({item:i,price:Math.ceil(.8*price(i))});break
 case 'lot':{const lot=net.lots.find(x=>x.id===b);if(lot&&!lot.mine&&!storageAllows([[lot.item,1]])){storageWarning();break}return trade({id:b})}
 }
 applyAudio(true)
 drawUI();if(s.gearSlot===openedGear&&s.gearSlot&&$('.gear-candidates'))$('.gear-candidates').scrollTop=gearScroll;if(menu==='Контейнер'){if($('.loot-box-list'))$('.loot-box-list').scrollTop=boxScroll;if($('.loot-bag-list'))$('.loot-bag-list').scrollTop=bagScroll}if($('.content'))$('.content').scrollTop=pos;if($('.inspector'))$('.inspector').scrollTop=['item','recipe','open','group','gear-candidate'].includes(a)?0:detailPos;save()
}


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

