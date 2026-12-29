import {readFile, writeFile} from 'node:fs/promises';
const engines = ['itemart', 'data', 'action', 'paint', 'ui', 'start'];
const content = await Promise.all(engines.map(name => readFile(new URL('../engine/'+name+'.js', import.meta.url))));
await writeFile(new URL('../public/game.js', import.meta.url), Buffer.concat(content));
