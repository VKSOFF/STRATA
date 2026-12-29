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
console.log('PASS 250 items, menus, loss, safe, 10 story sectors, all 45 weapons')
clearTimeout(timer)
})();`)
