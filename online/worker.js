// Quayfall score server: a Cloudflare Worker with a D1 (SQLite) database. It makes its own table on first use.
// Players are a random id plus a callsign number the game turns into words, so there are no names or free text here.
const SETUP = [
  `CREATE TABLE IF NOT EXISTS scores (board TEXT NOT NULL, player TEXT NOT NULL, tag INTEGER NOT NULL, score INTEGER NOT NULL,
     wave INTEGER NOT NULL, at INTEGER NOT NULL, tried INTEGER NOT NULL, PRIMARY KEY (board, player)) WITHOUT ROWID`,
  'CREATE INDEX IF NOT EXISTS scores_rank ON scores (board, score DESC, at)',
  'CREATE INDEX IF NOT EXISTS scores_player ON scores (player)'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
const reply = (body, status = 200) => Response.json(body, { status, headers: { ...CORS, 'Cache-Control': 'no-store' } });
const dayBoard = back => 'd' + new Date(Date.now() - back * 864e5).toISOString().slice(0, 10);
class Refused extends Error {}
const need = (ok, why) => { if (!ok) throw new Refused(why); };
const whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
const isId = id => typeof id === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id);
const isBoard = b => b === 'quay' || b === 'frost' || (typeof b === 'string' && /^d\d{4}-\d\d-\d\d$/.test(b));

const place = async (db, board, score) => {
  const r = await db.prepare('SELECT (SELECT COUNT(*) FROM scores WHERE board = ?1 AND score > ?2) + 1 AS rank, (SELECT COUNT(*) FROM scores WHERE board = ?1) AS total').bind(board, score).first(); return r; };

const ROUTES = {
  /** Keep a player's best score on a board. */
  async submit(db, { id, tag, board, score, wave, secs }) {
    need(isId(id) && whole(tag, 0, 409599) && whole(score, 0, 2 ** 31 - 1) && whole(wave, 1, 80) && whole(secs, 0, 1e6), 'bad request');
    need(board === 'quay' || board === 'frost' || board === dayBoard(0) || board === dayBoard(1), 'board closed');
    // What a run can reach at most, with plenty of room. This stops silly numbers, not a careful cheat.
    need(secs >= 5 * (wave - 1) && score <= 20000 + 40000 * wave + 8000 * wave * wave, 'score not possible');
    const now = Date.now();
    await db.prepare(`INSERT INTO scores (board, player, tag, score, wave, at, tried) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6)
      ON CONFLICT (board, player) DO UPDATE SET tag = excluded.tag, tried = excluded.tried,
        at = CASE WHEN excluded.score > score THEN excluded.at ELSE at END, wave = CASE WHEN excluded.score > score THEN excluded.wave ELSE wave END, score = MAX(score, excluded.score)
      WHERE tried < ?6 - 3000`).bind(board, id, tag, score, wave, now).run();
    if (Math.random() < .01) await tidy(db);
    const best = await db.prepare('SELECT score FROM scores WHERE board = ? AND player = ?').bind(board, id).first('score');
    return { ...await place(db, board, best), best };
  },
  /** The top 50 plus the caller's own line. */
  async board(db, { id, board }) {
    need(isBoard(board) && (id == null || isId(id)), 'bad request');
    const { results } = await db.prepare('SELECT player, tag, score, wave FROM scores WHERE board = ? ORDER BY score DESC, at LIMIT 50').bind(board).all();
    let rank = 0; const top = results.map((x, i) => { if (!i || x.score < results[i - 1].score) rank = i + 1; return { r: rank, t: x.tag, s: x.score, w: x.wave, me: x.player === id }; });
    const mine = id && await db.prepare('SELECT tag, score, wave FROM scores WHERE board = ? AND player = ?').bind(board, id).first(), p = await place(db, board, mine ? mine.score : 0);
    return { total: p.total, top, me: mine ? { r: p.rank, t: mine.tag, s: mine.score, w: mine.wave } : null };
  },
  /** Delete everything stored about a player. */
  async forget(db, { id }) { need(isId(id), 'bad request'); await db.prepare('DELETE FROM scores WHERE player = ?').bind(id).run(); return {}; } };

/** Clear daily boards older than 30 days. */
const tidy = db => db.prepare("DELETE FROM scores WHERE board >= 'd0' AND board < ?").bind(dayBoard(30)).run();
let ready = null;
const setup = db => ready ??= db.batch(SETUP.map(s => db.prepare(s))).catch(e => { ready = null; throw e; });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const path = new URL(req.url).pathname.slice(1); if (req.method === 'GET' && !path) return new Response('Quayfall scores are up.');
    if (req.method === 'GET' && path === 'privacy') return new Response(PRIVACY, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    if (req.method !== 'POST' || !Object.hasOwn(ROUTES, path)) return reply({ error: 'not found' }, 404);
    try {
      const text = await req.text(); need(text.length < 1000, 'too long'); let body; try { body = JSON.parse(text); } catch {} need(body && typeof body === 'object', 'bad request');
      await setup(env.DB); return reply(await ROUTES[path](env.DB, body));
    } catch (e) { if (e instanceof Refused) return reply({ error: e.message }, 400); console.error(e); return reply({ error: 'try again later' }, 503); }
  },
  /** Nightly, if a schedule is set. */
  async scheduled(_, env) { await setup(env.DB); await tidy(env.DB); } };

// The privacy policy Google Play links to, served at /privacy.
const PRIVACY = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quayfall privacy policy</title>
<style>body{font:17px/1.6 system-ui,sans-serif;max-width:40em;margin:40px auto;padding:0 20px}</style>
<h1>Quayfall privacy policy</h1>
<p>Last updated: 27 December 2026</p>
<p>Quayfall has no accounts, adverts, purchases, analytics or tracking. It never asks for your name, email address or location.</p>
<p>Your progress and settings are saved on your device. If Android backup is switched on, Google may include them in your own device backup. Uninstalling the game or clearing its storage deletes them from the device.</p>
<h2>Online leaderboard (optional)</h2>
<p>Nothing is posted unless you press "Join the leaderboard". If you join, the game sends a random ID made on your device, a callsign picked from a word list, your best scores, the wave you reached and how long the run took. Other players can see the callsign, score and wave. They cannot see the ID.</p>
<p>Opening the scores screen downloads the board. As with any internet request, the hosting provider, Cloudflare, receives your IP address and may keep it for a short time in its server logs. The game does not store it or link it to your score.</p>
<p>To delete your scores, open Scores and press "Leave and delete my scores". They are removed from the leaderboard straight away. Do this before uninstalling, because the ID that identifies your scores is deleted with the game. Daily boards are cleared after about 30 days.</p>
<h2>Sharing and permissions</h2>
<p>If you choose to share a score, the text goes only to the app you pick. The vibration permission is for feedback during play. The internet permission is for the leaderboard.</p>
<p>Contact: use the developer email address shown on Quayfall's Google Play page.</p>
</html>
`;
