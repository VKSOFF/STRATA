import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import worker from '../src/worker.mjs';

const origin='https://strata.example';
const sha=code=>createHash('sha256').update(code).digest('hex');
const state=(tag='Пилот 1234')=>({tag,cash:15000,zone:0,cycle:0,stats:[0,0,0,0,0],stock:{157:5},plans:[],raid:null});
const make=()=>{
  const sqlite=new DatabaseSync(':memory:');
  for(const name of ['0001_game','0002_alpha','0003_device_codes'])sqlite.exec(readFileSync(new URL('../migrations/'+name+'.sql',import.meta.url),'utf8'));
  let batchAvailable=true;
  const api={
    prepare(sql){return {bind(...args){const s=sqlite.prepare(sql);return {first(){return s.get(...args)??null},all(){return {results:s.all(...args)}}}}}},
    async batch(statements){
      if(!batchAvailable)throw Error('simulated batch outage');
      sqlite.exec('BEGIN IMMEDIATE');
      try{const results=statements.map(x=>x.all());sqlite.exec('COMMIT');return results}
      catch(e){sqlite.exec('ROLLBACK');throw e}
    }
  };
  const assets={fetch:()=>new Response('GAME ASSET',{headers:{'content-type':'text/html'}})};
  const fetch=(path,options)=>worker.fetch(new Request(origin+path,options),{ASSETS:assets,DB:api});
  function invite(uid){
    const code=crypto.randomUUID().replaceAll('-','');
    sqlite.prepare('INSERT INTO invites(digest,uid) VALUES (?,?)').run(sha(code),uid);
    return code;
  }
  async function login(code,from=origin){
    const res=await fetch('/alpha/login',{method:'POST',headers:{Origin:from},body:new URLSearchParams({code})});
    return {res, cookie:res.headers.get('set-cookie')?.split(';')[0]};
  }
  async function get(cookie){
    const r=await fetch('/api/orbit',{headers:{Cookie:cookie}});assert.equal(r.status,200);return r.json();
  }
  async function push(cookie,rev,body,trade=null,from=origin){
    return fetch('/api/orbit',{method:'POST',headers:{Origin:from,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({rev,body,trade})});
  }
  return {sqlite,fetch,invite,login,get,push,disableBatch:()=>{batchAvailable=false}};
};
test('closed game assets, origin check, one-time codes, hashed and expiring sessions',async()=>{
  const d=make(), code=d.invite('one');
  const landing=await d.fetch('/');
  assert.equal(landing.status,200);
  assert.match(await landing.text(),/Код приглашения/);
  for(const p of ['/game.js','/actors.webp','/strata.mp3','/api/orbit','/index.html/'])assert.equal((await d.fetch(p)).status,401,p);
  assert.equal((await d.login(code,'https://different.example')).res.status,403);
  assert.equal((await d.login('0'.repeat(32))).res.status,401);
  const a=await d.login(code);
  assert.equal(a.res.status,303);
  assert.match(a.res.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Lax/);
  assert.equal((await d.login(code)).res.status,401);
  const asset=await d.fetch('/game.js',{headers:{Cookie:a.cookie}});
  assert.equal(asset.status,200);assert.equal(asset.headers.get('cache-control'),'private, no-store');
  assert.equal(d.sqlite.prepare('select count(*) AS n from sessions where digest=?').get(sha(a.cookie.split('=')[1])).n,1);
  d.sqlite.exec('UPDATE sessions SET expires=0');
  assert.equal((await d.fetch('/api/orbit',{headers:{Cookie:a.cookie}})).status,401);
});
test('isolated saves and profile revision conflicts',async()=>{
  const d=make();
  const a=(await d.login(d.invite('a'))).cookie,b=(await d.login(d.invite('b'))).cookie;
  const x=state(),y=state('Пилот 2345');
  assert.equal((await d.push(a,0,x,null,'https://different.example')).status,403);
  assert.equal((await d.push(a,0,{...x,cash:-1})).status,400);
  assert.equal((await d.push(a,0,x)).status,200);
  assert.equal((await d.get(b)).data,null);
  assert.equal((await d.push(b,0,y)).status,200);
  assert.equal((await d.push(a,0,{...x,cash:0})).status,409);
  assert.equal(JSON.parse((await d.get(a)).data.body).cash,15000);
  assert.equal(JSON.parse((await d.get(b)).data.body).tag,y.tag);
  const renewed=(await d.login(d.invite('a'))).cookie;
  assert.equal((await d.get(renewed)).data.rev,1);
});
test('closed market preserves inventory, rejects forbidden goods, resolves purchase once',async()=>{
  const d=make();
  const a=(await d.login(d.invite('a'))).cookie,b=(await d.login(d.invite('b'))).cookie,c=(await d.login(d.invite('c'))).cookie;
  const x=state(),y=state('Пилот 2345'),z=state('Пилот 3456');
  assert.equal((await d.push(a,0,{...x,stock:{20:1}},{item:20,price:200})).status,400);
  const listed=await d.push(a,0,x,{item:157,price:200});assert.equal(listed.status,200);
  assert.equal((await listed.json()).body.stock[157],4);
  const id=(await d.get(b)).lots[0].id;
  const results=await Promise.all([d.push(b,0,y,{id}),d.push(c,0,z,{id})]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const buyers=await Promise.all([d.get(b),d.get(c)]);
  assert.equal(buyers.filter(x=>x.data).length,1);
  assert.equal(JSON.parse(buyers.find(x=>x.data).data.body).cash,14800);
  assert.equal((await d.get(a)).lots[0].state,'sold');
  const seller=JSON.parse((await d.get(a)).data.body);
  const claim=await d.push(a,1,seller,{id});assert.equal(claim.status,200);
  assert.equal((await claim.json()).body.cash,15200);
  assert.equal((await d.push(a,2,seller,{id})).status,409);
});

test('legacy suit listings retain price and identity; canonical stock on purchase, cancellation and new listings; full warehouse blocks buy only',async()=>{
 const d=make(),a=(await d.login(d.invite('a'))).cookie,b=(await d.login(d.invite('b'))).cookie;
 const seller=state(),buyer=state('Пилот 2345');
 seller.stock={95:2,96:3,97:4};const first=await d.push(a,0,seller,{item:96,price:200});assert.equal(first.status,200);assert.deepEqual((await first.json()).body.stock,{97:8});
 const newer=(await d.get(a)).lots[0];assert.equal(newer.item,97);
 const historical=crypto.randomUUID(),oldCancel=crypto.randomUUID();d.sqlite.prepare("INSERT INTO lots(id,seller,item,price,state) VALUES(?,?,?,?,'open')").run(historical,'a',98,345);d.sqlite.prepare("INSERT INTO lots(id,seller,item,price,state) VALUES(?,?,?,?,'open')").run(oldCancel,'a',99,350);
 const seen=(await d.get(b)).lots.find(l=>l.id===historical);assert.equal(seen.item,100);assert.equal(seen.price,345);assert.equal(d.sqlite.prepare('select item from lots where id=?').get(historical).item,98);
 const full={...buyer,stock:Object.fromEntries(Array.from({length:40},(_,i)=>[i,1]))};assert.equal((await d.push(b,0,full,{id:historical})).status,409);assert.equal((await d.get(b)).data,null);assert.equal((await d.get(a)).lots.find(l=>l.id===historical).state,'open');
 full.stock[99]=2;const buy=await d.push(b,0,full,{id:historical});assert.equal(buy.status,200);const bought=(await buy.json()).body;assert.equal(bought.stock[100],3);assert.equal(bought.stock[99],undefined);assert.equal(bought.cash,14655);
 const oldState=JSON.parse((await d.get(a)).data.body);oldState.stock=Object.fromEntries(Array.from({length:40},(_,i)=>[i,1]));const cancel=await d.push(a,1,oldState,{id:oldCancel});assert.equal(cancel.status,200);assert.equal((await cancel.json()).body.stock[100],1);
 assert.equal((await d.push(a,2,oldState,{id:oldCancel})).status,409);
 const updated=JSON.parse((await d.get(a)).data.body);const claim=await d.push(a,2,updated,{id:historical});assert.equal(claim.status,200);assert.equal((await claim.json()).body.cash,15345);
 assert.equal((await d.push(a,3,updated,{id:historical})).status,409);
 updated.stock[107]=1;assert.equal((await d.push(a,3,updated,{item:107,price:100})).status,400);
});

test('save reload is authenticated, read-only and independent of market or leaderboard failure',async()=>{
  const d=make(),a=(await d.login(d.invite('one'))).cookie,b=(await d.login(d.invite('two'))).cookie;
  const stored={...state(),cash:27430,stock:{95:1,157:9}};
  assert.equal((await d.push(a,0,stored)).status,200);
  const scope=path=>d.fetch('/api/orbit?scope='+path,{headers:{Cookie:a}});
  assert.equal((await d.fetch('/api/orbit?scope=save')).status,401);
  assert.equal((await d.fetch('/api/orbit?scope=market')).status,401);
  const market=await (await scope('market')).json();assert.deepEqual(Object.keys(market).sort(),['lots','top']);
  d.disableBatch();
  assert.equal((await scope('market')).status,503);
  assert.equal((await d.fetch('/api/orbit',{headers:{Cookie:a}})).status,503);
  for(let i=0;i<2;i++){
    const response=await scope('save');
    assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'private, no-store');
    const data=await response.json();assert.deepEqual(Object.keys(data),['data']);
    assert.equal(data.data.rev,1);assert.deepEqual(JSON.parse(data.data.body),{...stored,stock:{97:1,157:9}});
  }
  assert.deepEqual(await (await d.fetch('/api/orbit?scope=save',{headers:{Cookie:b}})).json(),{data:null});
  assert.equal(d.sqlite.prepare('select count(*) AS n from users').get().n,1);
});

test('device pairing is authenticated, rate limited, expiring, single-use, session-preserving and profile isolated',async()=>{
 const d=make(), a=(await d.login(d.invite('one'))).cookie,b=(await d.login(d.invite('two'))).cookie;
 const x=state(),y=state('Пилот 2345');
 await d.push(a,0,x);await d.push(b,0,y);
 const issue=(cookie,from=origin)=>d.fetch('/api/device-code',{method:'POST',headers:{Cookie:cookie,Origin:from}});
 assert.equal((await issue('')).status,401);
 assert.equal((await issue(a,'https://evil.example')).status,403);
 assert.equal((await d.fetch('/api/device-code',{headers:{Cookie:a}})).status,405);
 const res=await issue(a);assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'private, no-store');
 const {code,expires}=await res.json();assert.match(code,/^d-[a-f0-9]{32}$/);assert.ok(expires>Date.now()/1000+590);
 const row=d.sqlite.prepare('select * from device_codes where uid=?').get('one');assert.equal(row.digest,sha(code));
 assert.equal((await issue(a)).status,429);
 const other=await (await issue(b)).json();assert.notEqual(other.code,code);
 const redeemed=await Promise.all([d.login(code),d.login(code)]);assert.deepEqual(redeemed.map(x=>x.res.status).sort(),[303,401]);
 const phone=redeemed.find(x=>x.res.status===303).cookie;
 assert.deepEqual((await d.get(phone)).data,(await d.get(a)).data);
 assert.equal(JSON.parse((await d.get(phone)).data.body).tag,x.tag);assert.equal(JSON.parse((await d.get(b)).data.body).tag,y.tag);
 assert.equal((await d.push(phone,1,{...x,cash:1234})).status,200);
 assert.equal(JSON.parse((await d.get(a)).data.body).cash,1234);
 assert.equal((await d.push(a,1,x)).status,409);
 d.sqlite.exec("UPDATE device_codes SET issued_at=0 WHERE uid='one'");
 const newer=await (await issue(a)).json();
 d.sqlite.exec("UPDATE device_codes SET issued_at=0 WHERE uid='one'");
 const latest=await (await issue(a)).json();
 assert.equal((await d.login(newer.code)).res.status,401);
 d.sqlite.exec("UPDATE device_codes SET expires=0 WHERE uid='one'");
 assert.equal((await d.login(latest.code)).res.status,401);
 assert.equal((await d.get(phone)).data.rev,2);
 assert.equal((await d.get(b)).data.rev,1);
});

test('PWA shell exposes only benign manifest and icons while game, media and saves stay closed',async()=>{
 const publicNames=['manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','favicon.svg'];
 const assetCalls=[],ASSETS={fetch(req){
   const path=new URL(req.url).pathname,filename=path.slice(1);assetCalls.push(path);
   assert.ok(publicNames.includes(filename),'unexpected public asset '+path);
   return new Response(readFileSync(new URL('../public/'+filename,import.meta.url)),{headers:{'Set-Cookie':'untrusted=example'}});
 }};
 const publicFetch=(path,method='GET')=>worker.fetch(new Request(origin+path,{method}),{ASSETS});
 const manifest=await publicFetch('/manifest.webmanifest');assert.equal(manifest.status,200);
 assert.equal(manifest.headers.get('content-type'),'application/manifest+json; charset=utf-8');
 assert.equal(manifest.headers.get('set-cookie'),null);assert.match(manifest.headers.get('cache-control'),/^public/);
 const m=await manifest.json();assert.equal(m.start_url,'/');assert.equal(m.scope,'/');assert.equal(m.display,'standalone');assert.equal(m.orientation,'landscape');
 for(const name of publicNames.slice(1)){
  const response=await publicFetch('/'+name);assert.equal(response.status,200);
  if(name.endsWith('.png')){const bytes=Buffer.from(await response.arrayBuffer());assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.ok([180,192,512].some(x=>x===bytes.readUInt32BE(16)));assert.equal(bytes.readUInt32BE(16),bytes.readUInt32BE(20))}
 }
 const head=await publicFetch('/manifest.webmanifest','HEAD');assert.equal(head.status,200);assert.equal(await head.text(),'');
 assert.equal((await publicFetch('/manifest.webmanifest','POST')).status,405);
 const d=make(),landing=await d.fetch('/');
 const html=await landing.text();assert.match(html,/apple-mobile-web-app-capable/);assert.match(html,/viewport-fit=cover/);assert.match(html,/manifest.webmanifest/);
 for(const path of ['/game.js','/actors.webp','/strata.mp3','/api/orbit','/api/device-code','/version.json','/manifest.webmanifest/game.js','/game.css','/service-worker.js']){
   assert.equal((await d.fetch(path)).status,401,path)
 }
 assert.equal(assetCalls.length,6);
});
