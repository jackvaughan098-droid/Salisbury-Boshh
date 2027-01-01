// Runs on GitHub: asks EA for new games, adds them to the saved ones, and builds the locked website in site/.
// Never print names, results or the password here: the logs of a public project are public.
const fs = require('fs'), os = require('os'), path = require('path'), v = require('./vault.js'), CLIPS = require('./public/goals.js');
const at = (...p) => path.join(__dirname, ...p), has = f => fs.existsSync(f), read = f => fs.readFileSync(f);
const list = (dir, end) => has(at(dir)) ? fs.readdirSync(at(dir)).filter(f => f.endsWith(end)).sort() : [];
const put = (f, buf) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); };
const month = m => new Date(m.time * 1000).toISOString().slice(0, 7);

(async () => {
  const password = (process.env.TEAM_PASSWORD || '').normalize('NFKC').trim(), old = process.env.OLD_TEAM_PASSWORD;
  if (!password) return console.log('No team password yet. Add a secret called TEAM_PASSWORD in the project settings.');
  if (password.length < 12) throw new Error('The team password is too short. Use at least 12 characters.');
  const { clubId } = JSON.parse(read(at('seed/config.json')));

  // Keys: made on the first run. A changed password needs the previous one once, as OLD_TEAM_PASSWORD.
  let key = null, fresh = false, priv = null;
  if (has(at('keys/team.json'))) {
    const t = JSON.parse(read(at('keys/team.json'))); key = v.unwrap(t, password);
    if (!key && old) { key = v.unwrap(t, old); fresh = !!key; }
    if (!key) throw new Error('The team password was changed. Add the previous one as a secret called OLD_TEAM_PASSWORD, then run this again.');
    priv = v.unlock(key, 'private', read(at('keys/private.enc')));
  } else if (list('history', '.enc').length) throw new Error('keys/team.json is missing, so the saved games cannot be opened. Restore it from the project history.');
  const first = !key;

  // Open what is saved.
  const load = (name, fallback) => has(at(name + '.enc')) ? v.unlock(key, name, read(at(name + '.enc'))) : fallback;
  const months = {}; for (const f of list('history', '.enc')) { const k = f.slice(0, -4); months[k] = load('history/' + k); }
  const season = load('season', null), extras = load('extras', { photos: {}, blurbs: {}, names: {} }), goals = load('goals', { clips: [], votes: {} }), before = { months: JSON.stringify(months), season: JSON.stringify({ ...season, fetchedAt: 0 }) };

  // New photos and blurbs that were dropped in, locked, since last time.
  const inbox = list('inbox', '.enc');
  for (const f of inbox) { const add = v.collect(priv, read(at('inbox', f))); for (const k of ['photos', 'blurbs', 'names']) Object.assign(extras[k], add[k] || {}); }

  // A goal or a vote sent from the page, locked with the team key. A bad one is ignored, never fatal.
  const post = (process.env.POST || '').trim(); let posted = null;
  if (post) try { posted = v.unlock(key, 'post', Buffer.from(post, 'base64')); } catch { console.log('Something was sent from the page, but it could not be opened.'); }

  // Ask EA, letting the page's own code do the merging.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'club-')); process.env.DATA_DIR = tmp;
  if (season) fs.writeFileSync(path.join(tmp, `club-${clubId}.json`), JSON.stringify({ ...season, matches: Object.values(months).flat().sort((a, b) => b.time - a.time) }));
  const { getData } = require('./server.js'); let d;
  for (let i = 0; i < (post ? 1 : 3); i++) { if (i) await new Promise(r => setTimeout(r, 16_000)); d = await getData(); if (!d.error) break; console.log('EA did not answer, try', i + 1); }
  fs.rmSync(tmp, { recursive: true, force: true });
  if (d.error && !inbox.length && !fresh && !post && process.env.GITHUB_EVENT_NAME !== 'push') throw new Error('EA could not be reached. The next run will try again.');
  if (!d.club) throw new Error('EA could not be reached, and nothing is saved yet.');

  const { matches, error, photos, selected, canEdit, ...now } = d, next = {};
  for (const m of matches) (next[month(m)] ??= []).push(m);
  const count = o => Object.values(o).flat().length, added = count(next) - count(months);
  if (added < 0) throw new Error('Some saved games went missing while adding new ones, so nothing was changed.');
  const same = JSON.stringify({ ...now, missing: [], fetchedAt: 0 }) === JSON.stringify({ ...season, missing: [], fetchedAt: 0 });
  const games = JSON.stringify(next) !== before.months, changed = first || fresh || games || !same || inbox.length > 0;

  let voted = false;
  if (posted) { const picked = now.members.map(m => m.name), wrong = CLIPS.apply(goals, posted, picked, Date.now()); voted = !wrong; console.log(wrong ? 'The goal or vote broke a rule, so it was not saved.' : 'Saved a goal or a vote.'); }

  if (first || fresh) {
    key = v.newKey(); put(at('keys/team.json'), JSON.stringify(v.wrap(key, password)));
    if (first) { const p = v.pair(); priv = p.privateKey; put(at('keys/public.pem'), p.publicKey); }
    put(at('keys/private.enc'), v.lock(key, 'private', priv));
  }
  const save = (name, value) => put(at(name + '.enc'), v.lock(key, name, value)), all = first || fresh;
  for (const k of Object.keys(next)) if (all || JSON.stringify(next[k]) !== JSON.stringify(months[k])) save('history/' + k, next[k]);
  const kept = same && season ? season : now;
  if (all || !same) save('season', kept);
  if (all || inbox.length) save('extras', extras);
  if (voted || (fresh && goals.clips.length)) save('goals', goals);
  for (const f of inbox) fs.rmSync(at('inbox', f));

  // The website: public code plus two locked files. UPDATE_TOKEN is optional. It should have
  // the Actions permission on this project and nothing else. It lets the page's "Get new games" button work for anyone who has the password.
  const token = (process.env.UPDATE_TOKEN || '').trim(), repo = process.env.GITHUB_REPOSITORY;
  fs.rmSync(at('site'), { recursive: true, force: true });
  const files = fs.readdirSync(at('public')).sort(), hash = require('crypto').createHash('sha256'); for (const f of files) hash.update(f).update(read(at('public', f)));
  const version = hash.digest('hex').slice(0, 10); put(at('site/version.txt'), version);
  for (const f of files) put(at('site', f), f === 'index.html' ? String(read(at('public', f))).replace('"style.css"', `"style.css?v=${version}"`).replace('"lock.js"', `"lock.js?v=${version}"`) : read(at('public', f)));
  fs.copyFileSync(at('keys/team.json'), at('site/team.json'));
  put(at('site/stats.enc'), v.lock(key, 'stats', { ...kept, checkedAt: now.fetchedAt, matches, goals, error: null, selected, photos: {}, canEdit: false }));
  put(at('site/extras.enc'), v.lock(key, 'site-extras', { ...extras, ...(token && repo ? { ask: { token, repo } } : {}) }));
  console.log(`${added} new games, ${matches.length} saved in total, ${changed ? 'something changed' : 'nothing changed'}`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'built=true\n');
})().catch(e => { console.error(e.message); process.exit(1); });
