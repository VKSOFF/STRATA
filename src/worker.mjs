const SESSION_KEY = '__Host-strata_alpha';
const SESSION_AGE = 30 * 24 * 60 * 60;
const DEVICE_AGE = 10 * 60, DEVICE_COOLDOWN = 60;
const hex = bytes => Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
const sha256 = async value => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const json = (value, status=200) => Response.json(value, {status, headers:{'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff'}});
const publicPwaAssets = new Map([
  ['/manifest.webmanifest','application/manifest+json; charset=utf-8'],
  ['/apple-touch-icon.png','image/png'],['/icon-192.png','image/png'],['/icon-512.png','image/png'],
  ['/favicon.svg','image/svg+xml']
]);
const loginHtml = '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#10132b"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="STRATA"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>STRATA · Закрытая альфа</title><style>body{box-sizing:border-box;margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:calc(12px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px));background:#10132b;color:#f5f4ec;font:17px system-ui}main{width:min(100%,28rem)}h1{color:#ffc15c;letter-spacing:.13em}p{line-height:1.55}input,button{box-sizing:border-box;width:100%;margin-top:.65rem;padding:.8rem;border:1px solid #625a87;border-radius:4px;font:inherit}input{background:#1c1e39;color:#fff}button{background:#ffbf59;color:#211832;font-weight:700}</style><main><h1>STRATA</h1><p>Северный предел · закрытая альфа</p><form action="/alpha/login" method="post"><label for="code">Код приглашения или устройства</label><input id="code" name="code" type="password" maxlength="34" minlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" required><button>Войти в игру</button></form></main></html>';
const csp = "default-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
const page = (message='', status=200) => new Response(loginHtml.replace('</form>', '</form>'+(message?'<p role="alert">'+message+'</p>':'')), {status,headers:{
  'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':csp.replace("style-src 'self'","style-src 'self' 'unsafe-inline'"),'X-Robots-Tag':'noindex, nofollow'
}});
const now = () => Math.floor(Date.now()/1000);
const stmt = (db, sql, ...args) => db.prepare(sql).bind(...args);
const guard = req => req.headers.get('Origin')===new URL(req.url).origin;
const guardSQL = "INSERT INTO sessions(digest) SELECT NULL WHERE changes()<>1";
async function profile(req, db){
  const token=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-strata_alpha=([0-9a-f]{64})(?=;|$)/)?.[1];
  if(!token) return null;
  return (await stmt(db,'SELECT uid FROM sessions WHERE digest=? AND expires>?',await sha256(token),now()).first())?.uid ?? null;
}
async function login(req, db) {
  if(!guard(req)) return page('Открой игру по ссылке и повтори вход.',403);
  const bytes=await readLimited(req,512);if(!bytes)return page('Проверь код приглашения.',400);
  const code=new URLSearchParams(bytes).get('code')?.trim().toLowerCase();
  if(!code||!(/^[a-f0-9]{32}$/.test(code)||/^d-[a-f0-9]{32}$/.test(code)))return page('Проверь код входа.',400);
  const digest=await sha256(code), token=random(), time=now();
  try{
    if(code.startsWith('d-'))await db.batch([
      stmt(db,'UPDATE device_codes SET used_at=? WHERE digest=? AND used_at IS NULL AND expires>?',time,digest,time),
      stmt(db,guardSQL),
      stmt(db,'INSERT INTO sessions(digest,uid,expires) SELECT ?,uid,? FROM device_codes WHERE digest=?',await sha256(token),time+SESSION_AGE,digest)
    ]);
    else await db.batch([
      stmt(db,'UPDATE invites SET used_at=? WHERE digest=? AND used_at IS NULL',time,digest),
      stmt(db,guardSQL),
      stmt(db,'INSERT INTO sessions(digest,uid,expires) SELECT ?,uid,? FROM invites WHERE digest=?',await sha256(token),time+SESSION_AGE,digest)
    ]);
  }catch{return page('Код недействителен, истёк или уже использован.',401)}
  return new Response(null,{status:303,headers:{Location:'/','Set-Cookie':SESSION_KEY+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+SESSION_AGE,'Cache-Control':'private, no-store'}});
}
async function deviceCode(req,db,uid){
  if(req.method!=='POST')return json({},405);
  if(!guard(req))return json({},403);
  const code='d-'+hex(crypto.getRandomValues(new Uint8Array(16))), time=now();
  const issued=await stmt(db,`INSERT INTO device_codes(uid,digest,issued_at,expires,used_at) VALUES(?,?,?,?,NULL)
    ON CONFLICT(uid) DO UPDATE SET digest=excluded.digest,issued_at=excluded.issued_at,expires=excluded.expires,used_at=NULL
    WHERE device_codes.issued_at<=? RETURNING expires`,uid,await sha256(code),time,time+DEVICE_AGE,time-DEVICE_COOLDOWN).first();
  return issued?json({code,expires:issued.expires}):json({error:'rate_limited'},429);
}
async function readLimited(req, limit) {
  if(!req.body || Number(req.headers.get('content-length'))>limit)return null;
  const reader=req.body.getReader(), data=new Uint8Array(limit);
  let length=0;
  try {
    for(;;){
      const {value,done}=await reader.read();
      if(done) return new TextDecoder().decode(data.subarray(0,length));
      if(length+value.length>limit){await reader.cancel();return null}
      data.set(value,length); length+=value.length;
    }
  } catch{return null}
}
const int = (value,min,max) => Number.isSafeInteger(value)&&value>=min&&value<=max;
const object = value => value!==null&&typeof value==='object'&&!Array.isArray(value);
const canonicalItem = i => Number.isInteger(i)&&i>=95&&i<=109?97+3*Math.floor((i-95)/3):i;
const migrateStock = p => {for(const key of Object.keys(p.stock)){const i=Number(key),j=canonicalItem(i);if(j!==i){p.stock[j]=(p.stock[j]||0)+p.stock[i];delete p.stock[i]}}};
const storageCap = p => 40+20*(Math.min(5,Math.max(1,Number.isInteger(p.storage)?p.storage:1))-1);
const forbidden = new Set([20,21,29,37,44,107,108,109,118,119]);
async function orbit(req, db, uid) {
  if(req.method==='GET'){
    const scope=new URL(req.url).searchParams.get('scope');
    const saved=stmt(db,'SELECT rev,body FROM users WHERE uid=?',uid);
    if(scope==='save')return json({data:await saved.first()??null});
    const publicQueries=[
      stmt(db,"SELECT id,item,price,state,seller=? AS mine FROM lots WHERE state='open' OR seller=? ORDER BY mine DESC LIMIT 100",uid,uid),
      stmt(db,'SELECT tag,score,zone FROM users ORDER BY score DESC LIMIT 30')
    ];
    const results=await db.batch(scope==='market'?publicQueries:[saved,...publicQueries]);
    const [lots,top]=results.slice(-2);
    return json({
      ...(scope==='market'?{}:{data:results[0].results[0]??null}),
      lots:lots.results.map(l=>({...l,item:canonicalItem(l.item)})),top:top.results
    });
  }
  if(req.method!=='POST')return json({},405);
  if(!guard(req))return json({},403);
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return json({},400);
  const raw=await readLimited(req,300000);if(!raw)return json({},413);
  let args;try{args=JSON.parse(raw)}catch{return json({},400)}
  if(!object(args))return json({},400);
  const {body:p,rev,trade:t}=args;
  if(!object(p)||!int(rev,0,1e9)||!int(p.cash,0,1e12)||typeof p.tag!=='string'||!/^Пилот [0-9]{4}$/.test(p.tag)
    ||!int(p.zone,0,9)||!int(p.cycle,0,1e9)||!Array.isArray(p.stats)||!int(p.stats[1],0,1e9)||!int(p.stats[2],0,1e9)
    ||!object(p.stock)||!Object.entries(p.stock).every(([key,count])=>/^(0|[1-9][0-9]{0,2})$/.test(key)&&int(Number(key),0,249)&&int(count,1,3e9))
    ||!Array.isArray(p.plans)||!p.plans.every(n=>int(n,0,249))||JSON.stringify(p).length>250000)return json({},400);
  migrateStock(p);
  const batch=[], q=(sql,...params)=>stmt(db,sql,...params);
  if(t!==null&&t!==undefined){
    if(!object(t)||p.raid)return json({},400);
    if(t.id!==undefined){
      if(typeof t.id!=='string'||!/^[0-9a-f-]{36}$/.test(t.id))return json({},400);
      const lot=await q('SELECT * FROM lots WHERE id=?',t.id).first();
      if(!lot)return json({},409);
      if(lot.seller===uid){
        if(lot.state==='sold')p.cash+=lot.price;
        else {const i=canonicalItem(lot.item);p.stock[i]=(p.stock[i]||0)+1;}
        batch.push(q('DELETE FROM lots WHERE id=? AND state=?',t.id,lot.state));
      }else{
        if(lot.state!=='open'||p.cash<lot.price)return json({},409);
        const i=canonicalItem(lot.item);
        if(!p.stock[i]&&Object.keys(p.stock).length>=storageCap(p))return json({},409);
        p.cash-=lot.price;p.stock[i]=(p.stock[i]||0)+1;
        if(lot.item>=218&&lot.item<230&&!p.plans.includes(lot.item))p.plans.push(lot.item);
        batch.push(q("UPDATE lots SET state='sold' WHERE id=? AND state='open'",t.id));
      }
      batch.push(q('INSERT INTO lots(id) SELECT NULL WHERE changes()<>1'));
    }else{
      const i=canonicalItem(t.item);
      if(!int(i,0,235)||forbidden.has(i)||!(p.stock[i]>0)||!int(t.price,1,1000000))return json({},400);
      if(--p.stock[i]===0)delete p.stock[i];
      batch.push(q("INSERT INTO lots(id,seller,item,price,state) VALUES(?,?,?,?,'open')",crypto.randomUUID(),uid,i,t.price));
    }
  }
  const score=Math.min(1e8,Math.floor(p.stats[1]*100+p.stats[2]*5+p.cycle*10000));
  batch.push(q('INSERT OR IGNORE INTO users(uid,body,rev,score,tag,zone) VALUES(?,?,0,?,?,?)',uid,'{}',score,p.tag,p.zone));
  batch.push(q('UPDATE users SET body=?,rev=CASE WHEN rev=? THEN rev+1 ELSE NULL END,score=?,tag=?,zone=? WHERE uid=?',JSON.stringify(p),rev,score,p.tag,p.zone,uid));
  try{await db.batch(batch)}catch{return json({},409)}
  return json({rev:rev+1,body:t?p:null});
}
export default {
  async fetch(req,env){
    const path=new URL(req.url).pathname;
    try{
      // Only a fixed allowlist of public install metadata; the game, media and API remain session-protected.
      if(publicPwaAssets.has(path)){
        if(req.method!=='GET'&&req.method!=='HEAD')return json({},405);
        const response=await env.ASSETS.fetch(req);
        if(!response.ok)return response;
        const headers=new Headers(response.headers);
        headers.set('Content-Type',publicPwaAssets.get(path));
        headers.set('Cache-Control','public, max-age=3600');
        headers.set('X-Content-Type-Options','nosniff');headers.set('X-Robots-Tag','noindex, nofollow');
        headers.set('Referrer-Policy','no-referrer');headers.delete('Set-Cookie');
        return new Response(req.method==='HEAD'?null:response.body,{status:response.status,headers});
      }
      if(!env.DB)return json({error:'database_unavailable'},503);
      if(path==='/alpha/login'&&req.method==='POST')return login(req,env.DB);
      const uid=await profile(req,env.DB);
      if(!uid){
        if((path==='/'||path==='/index.html'||path==='/alpha/login')&&req.method==='GET')return page();
        return json({},401);
      }
      if(path==='/api/orbit')return await orbit(req,env.DB,uid);
      if(path==='/api/device-code')return await deviceCode(req,env.DB,uid);
      if(req.method!=='GET'&&req.method!=='HEAD')return json({},405);
      const response=await env.ASSETS.fetch(req);
      const headers=new Headers(response.headers);
      headers.set('Cache-Control','private, no-store');
      headers.set('X-Content-Type-Options','nosniff');
      headers.set('X-Robots-Tag','noindex, nofollow');
      headers.set('Referrer-Policy','no-referrer');
      if(headers.get('Content-Type')?.startsWith('text/html'))headers.set('Content-Security-Policy',csp+"; style-src-attr 'unsafe-inline'");
      return new Response(response.body,{status:response.status,headers});
    }catch{return json({error:'temporarily_unavailable'},503)}
  }
};
