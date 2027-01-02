// Pro Clubs stats page. No dependencies: needs only Node 18 or newer.
// Run: node server.js   then open http://localhost:2727
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');

const PORT = +process.env.PORT || 2727;
const HOST = process.env.HOST || '127.0.0.1';
// Changing the club, players or photos is allowed only when the page is private to this PC,
// unless EDIT=1 is set on purpose.
const CAN_EDIT = process.env.EDIT ? process.env.EDIT === '1' : HOST === '127.0.0.1';
const EA = process.env.EA_BASE || 'https://proclubs.ea.com/api/fc';
const PLATFORM = 'common-gen5'; // PS5, Xbox Series X|S and PC share this
const FRESH_MS = 60_000;        // never ask EA more than once a minute
const PUB = path.join(__dirname, 'public');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const PHOTOS = path.join(DATA, 'photos');
fs.mkdirSync(PHOTOS, { recursive: true });

// EA turns away requests that do not look like its own website's.
const HEADERS = {
  accept: 'application/json', 'accept-language': 'en-US,en;q=0.9',
  'sec-ch-ua': '"Google Chrome";v="141", "Not?A_Brand";v="8", "Chromium";v="141"',
  'sec-fetch-site': 'same-origin', referer: 'https://www.ea.com/',
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
};

const read = (name, fallback) => {
  const file = path.join(DATA, name);
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, 'utf8')); // a damaged file should be seen, not overwritten
};
const write = (name, value) => {
  const file = path.join(DATA, name);
  fs.writeFileSync(file + '.tmp', JSON.stringify(value));
  fs.renameSync(file + '.tmp', file);
};
// A first copy of the club and its matches ships with the page; the data folder takes over from it.
const SEED = path.join(__dirname, 'seed');
const seed = name => { const f = path.join(SEED, name); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const config = () => read('config.json', null) || seed('config.json');
const saved = id => read(`club-${id}.json`, null) || seed(`club-${id}.json`);
const n = v => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

async function ea(endpoint, params) {
  const url = `${EA}/${endpoint}?${new URLSearchParams({ platform: PLATFORM, ...params })}`;
  let last;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(12_000) });
      if (!r.ok) throw new Error(`EA answered ${r.status}`);
      return (await r.json()) ?? [];
    } catch (e) {
      last = e.name === 'TimeoutError' ? new Error('EA did not answer in time') : e;
      if (attempt === 0) await new Promise(r => setTimeout(r, 800));
    }
  }
  throw last;
}

const crests = (team, info) => [...new Set([team, info?.customKit?.selectedKitType === '1' ? info?.customKit?.crestAssetId : info?.teamId,
  info?.customKit?.crestAssetId, info?.teamId].filter(x => n(x) > 0).map(String))];

async function search(name) {
  const rows = await ea('allTimeLeaderboard/search', { clubName: name, maxResultCount: 50 });
  return (Array.isArray(rows) ? rows : []).map(c => ({
    id: String(c.clubId), name: c.clubName || c.clubInfo?.name || '',
    wins: n(c.wins), ties: n(c.ties), losses: n(c.losses), crests: crests(null, c.clubInfo),
  }));
}

// EA counts the Elite Division as 1, so the game's Division 1 arrives as 2 and its Division 5 as 6.
// This comes from the current season's board: the all-time board can be months out of date.
async function tier(cfg) {
  const rows = await ea('currentSeasonLeaderboard/search', { clubName: cfg.clubName });
  return n((Array.isArray(rows) ? rows : []).find(c => String(c.clubId) === String(cfg.clubId))?.currentDivision);
}

const roster = raw => (raw?.members || []).map(m => ({
  name: String(m.name), proName: m.proName || '', overall: n(m.proOverall), position: m.favoritePosition || '', height: n(m.proHeight), nation: n(m.proNationality),
  games: n(m.gamesPlayed), winRate: n(m.winRate), goals: n(m.goals), assists: n(m.assists), rating: n(m.ratingAve),
  motm: n(m.manOfTheMatch), shotPct: n(m.shotSuccessRate), passes: n(m.passesMade), passPct: n(m.passSuccessRate),
  tackles: n(m.tacklesMade), tacklePct: n(m.tackleSuccessRate), cleanDef: n(m.cleanSheetsDef), cleanGk: n(m.cleanSheetsGK),
  reds: n(m.redCards),
}));

// EA's detailed counters arrive as "id:count" lists. Meanings come from the community's research:
// https://github.com/Interactive-63/eafc-pro-clubs-api-research
function counts(p) {
  const c = {};
  for (let i = 0; i < 4; i++) for (const pair of String(p[`match_event_aggregate_${i}`] || '').split(',')) {
    const [id, v] = pair.split(':'); if (id) c[id] = (c[id] || 0) + n(v);
  }
  return Object.keys(c).length ? c : null;
}
function detail(p) {
  const c = counts(p); if (!c) return null;
  const s = (...ids) => ids.reduce((t, id) => t + (c[id] || 0), 0);
  return { goals: s(214), assists: s(11), shots: s(217, 218), passes: s(215, 153), missed: s(216), forward: s(30), through: s(152), crosses: s(36), second: s(115), onTarget: s(217), offTarget: s(218),
    dribbles: s(174), beat: s(112), tackles: s(0), intercepts: s(6), won: s(108, 109, 110), lost: s(105, 106, 107), fouls: s(2, 3), yellows: s(95, 213), offside: s(104) };
}
const teamTotals = players => {
  const ps = Object.values(players || {}), s = k => ps.reduce((t, p) => t + n(p[k]), 0);
  return { players: ps.length, shots: s('shots'), onTarget: ps.reduce((t, p) => t + (detail(p)?.onTarget || 0), 0), passes: s('passesmade'), passTries: s('passattempts'), tackles: s('tacklesmade') };
};

function trimMatch(m, clubId, type) {
  const us = m.clubs?.[clubId], oppId = Object.keys(m.clubs || {}).find(k => k !== clubId), them = m.clubs?.[oppId];
  if (!us || !them) return null;
  const gf = n(us.goals), ga = n(them.goals);
  let result = gf > ga ? 'W' : gf < ga ? 'L' : 'D';
  if (type !== 'friendlyMatch') result = n(us.wins) ? 'W' : n(us.losses) ? 'L' : n(us.ties) ? 'D' : result;
  return {
    id: String(m.matchId), type, time: n(m.timestamp), gf, ga, result,
    quit: n(us.winnerByDnf) || n(them.winnerByDnf) ? true : false,
    us: teamTotals(m.players?.[clubId]), them: teamTotals(m.players?.[oppId]),
    opponent: them.details?.name || 'Unknown club', crests: crests(them.TEAM, them.details),
    players: Object.values(m.players?.[clubId] || {}).map(p => ({
      name: String(p.playername || ''), pos: p.pos || '', arch: n(p.archetypeid), rating: n(p.rating), goals: n(p.goals), assists: n(p.assists),
      shots: n(p.shots), passes: n(p.passesmade), passTries: n(p.passattempts), tackles: n(p.tacklesmade),
      tackleTries: n(p.tackleattempts), saves: n(p.saves), motm: n(p.mom), reds: n(p.redcards), more: detail(p),
      // Every raw counter is kept, because EA drops older games and a new stat may need them later.
      events: counts(p), seconds: n(p.secondsPlayed),
    })),
  };
}

async function pull(cfg) {
  const id = cfg.clubId, types = ['leagueMatch', 'playoffMatch', 'friendlyMatch'];
  const [members, career, info, overall, found, ...lists] = await Promise.allSettled([
    ea('members/stats', { clubId: id }), ea('members/career/stats', { clubId: id }), ea('clubs/info', { clubIds: id }),
    ea('clubs/overallStats', { clubIds: id }), tier(cfg),
    ...types.map(t => ea('clubs/matches', { clubIds: id, matchType: t, maxResultCount: 10 })),
  ]);
  if (members.status === 'rejected') throw members.reason;
  const prev = saved(id) || { matches: [] };
  const byId = new Map(prev.matches.map(m => [m.type + m.id, m]));
  lists.forEach((l, i) => { if (l.status === 'fulfilled' && Array.isArray(l.value))
    for (const raw of l.value) { const m = trimMatch(raw, id, types[i]); if (m) byId.set(m.type + m.id, m); } });
  const i = info.value?.[id], o = overall.value?.[0];
  const labels = ['season stats', 'career totals', 'club details', 'club record', 'division', 'league matches', 'playoff matches', 'friendlies'];
  const missing = [members, career, info, overall, found, ...lists].flatMap((r, k) => r.status === 'rejected' ? [labels[k]] : []);
  const out = {
    fetchedAt: Date.now(), missing,
    club: o || i ? {
      name: i?.name || cfg.clubName, stadium: i?.customKit?.stadName || prev.club?.stadium || '',
      crests: i ? crests(null, i) : prev.club?.crests || [], tier: found.value || prev.club?.tier || 0,
      ...(o ? { wins: n(o.wins), ties: n(o.ties), losses: n(o.losses), goals: n(o.goals), against: n(o.goalsAgainst),
        streak: n(o.wstreak), unbeaten: n(o.unbeatenstreak), skill: n(o.skillRating) }
        : (({ wins, ties, losses, goals, against, streak, unbeaten, skill }) => ({ wins, ties, losses, goals, against, streak, unbeaten, skill }))(prev.club || {})),
    } : prev.club || { name: cfg.clubName, crests: [] },
    members: roster(members.value),
    career: career.status === 'fulfilled' ? roster(career.value) : prev.career || [],
    matches: [...byId.values()].sort((a, b) => b.time - a.time),
  };
  write(`club-${id}.json`, out);
  return out;
}

let running = null, lastFail = null;
async function getData() {
  const cfg = config();
  if (!cfg) return { setup: true, canEdit: CAN_EDIT };
  let data = saved(cfg.clubId), error = null;
  const recentFail = lastFail && lastFail.id === cfg.clubId && Date.now() - lastFail.at < 15_000;
  if (recentFail) error = lastFail.message;
  else if (!data || Date.now() - data.fetchedAt > FRESH_MS) {
    if (!running || running.id !== cfg.clubId) {
      const job = { id: cfg.clubId };
      job.p = pull(cfg).finally(() => { if (running === job) running = null; });
      running = job;
    }
    try { data = await running.p; lastFail = null; }
    catch (e) { error = e.cause?.code || e.message; lastFail = { id: cfg.clubId, at: Date.now(), message: error }; }
  }
  return { ...(data || {}), error, selected: cfg.players, photos: photoMap(data?.members || []), canEdit: CAN_EDIT };
}

const photoFile = name => crypto.createHash('sha1').update(name.toLowerCase()).digest('hex').slice(0, 16) + '.jpg';
// A photo added on this PC wins over the one that came with the page.
const photoPath = f => [path.join(PHOTOS, f), path.join(SEED, 'photos', f)].find(p => fs.existsSync(p));
function photoMap(members) {
  const out = {};
  for (const m of members) {
    const f = photoFile(m.name), p = photoPath(f);
    if (p) out[m.name] = `/photos/${f}?v=${Math.round(fs.statSync(p).mtimeMs)}`;
  }
  return out;
}

const bad = (message, status = 400) => Object.assign(new Error(message), { status });
const body = req => new Promise((ok, no) => {
  const parts = []; let size = 0;
  req.on('data', c => { size += c.length; if (size > 6e6) { no(bad('That picture is too large', 413)); req.destroy(); } else parts.push(c); });
  req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts))); } catch { no(bad('Bad request')); } });
  req.on('error', no);
});

async function post(req, url) {
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || ''); // a shared link is always view only
  if (!CAN_EDIT || (!process.env.EDIT && !local)) throw bad('This copy of the page is view only', 403);
  const origin = req.headers.origin;
  if (!/^application\/json/.test(req.headers['content-type'] || '') || !origin || new URL(origin).host !== req.headers.host) throw bad('Refused', 403);
  const b = await body(req);
  if (url.pathname === '/api/config') {
    if (!/^\d{1,15}$/.test(b.clubId) || typeof b.clubName !== 'string' || !Array.isArray(b.players)) throw bad('Pick a club first');
    write('config.json', { clubId: String(b.clubId), clubName: b.clubName.slice(0, 80), players: b.players.map(String).slice(0, 100) });
    lastFail = null;
    return { ok: true };
  }
  if (url.pathname === '/api/photo') {
    const cfg = config(), d = cfg && saved(cfg.clubId);
    const who = d?.members.find(m => same(m.name, b.player));
    if (!who) throw bad('That player is not in the club');
    const img = Buffer.from(String(b.image || '').replace(/^data:image\/jpeg;base64,/, ''), 'base64');
    if (img[0] !== 0xff || img[1] !== 0xd8) throw bad('That file is not a picture');
    fs.writeFileSync(path.join(PHOTOS, photoFile(who.name)), img);
    return { url: photoMap([who])[who.name] };
  }
  throw bad('Not found', 404);
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
if (require.main !== module) module.exports = { getData, DATA, photoPath, PUB };
else http.createServer(async (req, res) => {
  const json = (status, v) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(v)); };
  try {
    const url = new URL(req.url, 'http://x');
    if (req.method === 'POST') return json(200, await post(req, url));
    if (req.method !== 'GET') throw bad('Not found', 404);
    if (url.pathname === '/api/data') return json(200, await getData());
    if (url.pathname === '/api/search') {
      const q = (url.searchParams.get('q') || '').trim();
      if (!q) throw bad('Type a club name');
      return json(200, await search(q).catch(e => { throw bad(`Could not reach EA: ${e.cause?.code || e.message}`, 502); }));
    }
    if (url.pathname === '/api/roster') {
      const id = url.searchParams.get('id') || '';
      if (!/^\d{1,15}$/.test(id)) throw bad('Pick a club first');
      return json(200, roster(await ea('members/stats', { clubId: id }).catch(e => { throw bad(`Could not reach EA: ${e.cause?.code || e.message}`, 502); })));
    }
    const photo = /^\/photos\/([0-9a-f]{16}\.jpg)$/.exec(url.pathname);
    const asset = { '/': 'index.html', '/app.js': 'app.js', '/fire.js': 'fire.js', '/blurbs.js': 'blurbs.js', '/extras.js': 'extras.js', '/goals.js': 'goals.js', '/demo.js': 'demo.js', '/tour.js': 'tour.js', '/three.js': 'three.js', '/bloom.js': 'bloom.js', '/crowd.mp3': 'crowd.mp3', '/cheer1.mp3': 'cheer1.mp3', '/cheer2.mp3': 'cheer2.mp3', '/cheer3.mp3': 'cheer3.mp3', '/style.css': 'style.css' }[url.pathname];
    const file = photo ? photoPath(photo[1]) : asset && path.join(PUB, asset);
    if (!file || !fs.existsSync(file)) throw bad('Not found', 404);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)], 'cache-control': photo ? 'max-age=31536000' : 'no-cache', 'x-content-type-options': 'nosniff' });
    res.end(fs.readFileSync(file));
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.headersSent) json(e.status || 500, { error: e.status ? e.message : 'Something went wrong. The black window has the details.' });
  }
}).on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `The page is already running: http://localhost:${PORT}` : e);
  process.exit(1);
}).listen(PORT, HOST, () => console.log(`\n  Your stats page is running: http://localhost:${PORT}\n  Keep this window open while you use it.\n`));
