import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const mode = process.argv[2];
if (!['--local','--remote'].includes(mode) || process.argv.length > 4) {
  console.error('Usage: npm run invite -- --local|--remote [existing-profile-uuid]');
  process.exit(2);
}
const uid = process.argv[3] || randomUUID();
if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(uid)) process.exit(2);
const token = randomBytes(16).toString('hex');
const digest = createHash('sha256').update(token).digest('hex');
const sql = "INSERT INTO invites(digest,uid) VALUES ('"+digest+"','"+uid+"')";
const result = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--no-install','wrangler','d1','execute','DB', mode, '--command', sql], {encoding:'utf8', stdio:['ignore','pipe','inherit']});
if (result.status !== 0) {
  console.error('Invitation was not saved; check Wrangler authentication and D1 migrations.');
  process.exit(result.status || 1);
}
console.log('Player ID:', uid);
console.log('One-time invite (send privately):', token);
