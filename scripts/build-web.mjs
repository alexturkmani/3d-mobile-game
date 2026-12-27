// Builds www/ for the app: index.html plus a local copy of the 3D engine, so the game runs with no connection.
import { mkdir, readFile, writeFile, rm, cp } from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';

const root = new URL('..', import.meta.url).pathname, out = join(root, 'www'), three = join(root, 'node_modules/three');
let html = await readFile(join(root, 'index.html'), 'utf8');
const wanted = html.match(/three@([\d.]+)/)[1], have = JSON.parse(await readFile(join(three, 'package.json'), 'utf8')).version;
if (wanted !== have) throw new Error(`index.html uses three ${wanted} but ${have} is installed`);

await rm(out, { recursive: true, force: true });
const done = new Set();
async function vendor(path) {
  if (done.has(path)) return; done.add(path);
  const code = await readFile(join(three, path), 'utf8'), to = join(out, 'three', path);
  await mkdir(dirname(to), { recursive: true }); await writeFile(to, code);
  for (const [, spec] of code.matchAll(/(?:from|import)\s*['"](\.[^'"]+)['"]/g)) await vendor(posix.join(posix.dirname(path), spec));
}
await vendor('build/three.module.min.js');
for (const [, spec] of html.matchAll(/from 'three\/addons\/([^']+)'/g)) await vendor('examples/jsm/' + spec);

html = html.replaceAll(`https://cdn.jsdelivr.net/npm/three@${wanted}/`, './three/');
// Online scores: online/config.json holds the Supabase project address and its publishable key. Empty means scores stay on the device.
const { url = '', key = '' } = JSON.parse(await readFile(join(root, 'online/config.json'), 'utf8')), slot = '{"url":"","key":""}';
if (url || key) {
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) throw new Error('online/config.json: url should look like https://abcdefgh.supabase.co, with nothing after it');
  let role = ''; try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role; } catch {}
  if (!/^sb_publishable_[\w-]+$/.test(key) && role !== 'anon') throw new Error('online/config.json: use the publishable key. A secret key must never go into the app');
  if (html.split(slot).length !== 2) throw new Error('index.html has no place for the online settings');
}
if (/https?:\/\/(?!www\.w3\.org)/.test(html)) throw new Error('index.html still points at the network');
if (url) html = html.replace(slot, () => JSON.stringify({ url, key }));
await writeFile(join(out, 'index.html'), html);
await cp(join(root, 'licenses'), join(out, 'licenses'), { recursive: true });
console.log(`www/ ready: ${done.size} engine files, three ${have}, online scores ${url ? 'on' : 'off'}`);
