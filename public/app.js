{
const $ = s => document.querySelector(s), main = $('#main'), top_ = $('#top'), tip = $('#tip');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const api = async (url, body) => {
  const r = await fetch(url, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const v = await r.json(); if (!r.ok) throw new Error(v.error); return v;
};
const preview = window.SNAPSHOT; // set only in the click-through preview
let at = '', from = '', solo = false;
try { solo = localStorage.solo === '1'; } catch {}
const demo = !window.STATIC && new URLSearchParams(location.search).has('demo');
const CDN = 'https://eafc24.content.easports.com/fifa/fltOnlineAssets/24B23FDE-7835-41C2-87A2-F453DFDB2E82/2024/fcweb/crests/256x256/l';
const initials = s => esc(String(s).split(/[\s_.-]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase());
const mono = name => `<span class="crest mono" aria-hidden="true">${initials(name)}</span>`;
const crest = (ids, name) => ids?.length ? `<img class="crest" alt="" data-rest="${esc(ids.slice(1).join())}" data-name="${esc(name)}" src="${CDN}${encodeURIComponent(ids[0])}.png">` : mono(name);
// A crest that fails tries the club's other crest, then falls back to initials.
document.addEventListener('error', e => {
  const i = e.target; if (!i.matches?.('img.crest')) return;
  const [next, ...rest] = (i.dataset.rest || '').split(',').filter(Boolean);
  if (next) { i.dataset.rest = rest.join(); i.src = `${CDN}${encodeURIComponent(next)}.png`; } else i.outerHTML = mono(i.dataset.name);
}, true);
const lines = `<svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M52 0h48v78L24 100z" fill="#29105f"/><path d="M70 0h30v44L50 100H34z" fill="#5b22d6"/><path class="beam" d="M91 0h2.5L62 100h-2.5z" fill="#c6f72f"/></svg>`;
// Shown until a real photo is added.
const figure = () => { const skin = '#a88bff', hair = '#110627';
  return `<svg class="pic" viewBox="0 0 300 420" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Placeholder picture"><path d="M0 0h300v420H0z" fill="#4519a8"/><path d="M0 420 190 0h110v420z" fill="#5b22d6"/><path d="M28 420c2-92 30-134 86-146h72c56 12 84 54 86 146z" fill="#ffffff"/><path d="M186 274c56 12 84 54 86 146h-66z" fill="#d9ccff"/><path d="M118 274c8 30 56 30 64 0l-8-6h-48z" fill="#c6f72f"/><path d="M126 222h48v46c-8 20-40 20-48 0z" fill="${skin}"/><path d="M126 240c14 18 34 18 48 2v14c-16 12-34 10-48-2z" fill="#000" opacity=".18"/><ellipse cx="150" cy="178" rx="48" ry="60" fill="${skin}"/><path d="M98 176c-8-60 24-84 56-82 36 2 54 32 48 84-8-22-14-34-28-42-24 8-48 8-62 2-8 10-12 22-14 38z" fill="${hair}"/><path d="M168 122c26 14 32 84-8 114 54-8 54-100 8-114z" fill="#000" opacity=".14"/></svg>`; };
const pic = name => D.photos[name] ? `<img class="pic" alt="${esc(name)}" src="${esc(D.photos[name])}">` : figure();
const plural = (v, w) => `${v} ${w}${v === 1 ? '' : 's'}`;
const date = t => new Date(t * 1000).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const kinds = { leagueMatch: 'League', playoffMatch: 'Playoff', friendlyMatch: 'Friendly' };
const eq = (a, b) => a.toLowerCase() === b.toLowerCase();
let X = null, G = null;
let D = null, busy = false, editing = false, notice = '';
const shown = () => D.selected?.length ? D.members.filter(m => D.selected.some(s => eq(s, m.name))) : D.members;
// The address is "#/section" for the club, or "#name/section" for a player or match. Pages are lists of [section name, html].
// The club's sections are the top row, or the bottom bar on a phone. Squad opens on the player with the most games,
// with the players' faces across the top and that player's sections down the left.
const path = () => preview ? at : location.hash.slice(1), link = (t, s) => encodeURIComponent(t) + (s ? '/' + s : '');
const hash = () => { try { return decodeURIComponent(path().split('/')[0]); } catch { return ''; } };
let pages = [], sections = [], drawn = '';
const key = label => label.toLowerCase().replace(/\W+/g, '-'), page = () => pages.find(([l]) => key(l) === path().split('/')[1]) || pages[0];
const match = () => { const h = hash(); return h.startsWith('match-') && D.matches.find(m => 'match-' + m.id === h); };
const tab = () => { const h = hash(); return shown().find(m => m.name === h) ? h : ''; };

const byGames = () => [...shown()].sort((a, b) => b.games - a.games);
// The player on screen, if any.
const who = () => tab() || (!hash() && path().split('/')[1] === 'squad' && byGames()[0]?.name) || '';

const button = (tab, sub, label, on) => `<button data-tab="${esc(tab)}" data-sub="${esc(sub)}" ${on ? 'aria-current="page"' : ''}>${esc(label)}</button>`;
// When the shared website last asked EA: just the time today, with the day otherwise.
const checked = () => { const t = new Date(D.checkedAt || D.fetchedAt), time = { hour: 'numeric', minute: '2-digit' }; return t.toDateString() === new Date().toDateString() ? t.toLocaleTimeString([], time) : t.toLocaleString([], { ...(Date.now() - t < 6 * 864e5 ? { weekday: 'short' } : { day: 'numeric', month: 'short' }), ...time }); };
// The first four sections have a tab each. The others are under More, each with a line on what it is.
const ICONS = { home: 'M3 11 12 3l9 8v10h-6v-6H9v6H3z', squad: 'M8 3 2 7l2 5 3-1v10h10V11l3 1 2-5-6-4c-1 3-7 3-8 0z', matches: 'M2 5h9v14H2zM13 5h9v14h-9z', goals: 'M3 4h18v16H3zM10 8v8l6-4z', more: 'M3 5h18v3H3zM3 10.5h18v3H3zM3 16h18v3H3z' };
const ABOUT = { versus: 'Two players, head to head', records: 'The best and worst of every game', '10p-counter': 'Who owes what', jinx: 'Who brings the bad luck', shame: 'The wooden spoons' };
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICONS[k]}"/></svg>`;
function tabs(lit) {
  const main = sections.filter(([l]) => ICONS[key(l)]), rest = sections.filter(([l]) => !ICONS[key(l)]), on = k => k === lit ? 'aria-current="page"' : '';
  return main.map(([l]) => `<button data-tab="" data-sub="${key(l)}" ${on(key(l))}>${icon(key(l))}<span>${esc(l)}</span></button>`).join('')
    + (rest.length ? `<div class="more-tab"><button id="more" aria-expanded="false" aria-controls="menu" ${rest.some(([l]) => key(l) === lit) ? 'aria-current="true"' : ''}>${icon('more')}<span>More</span><i></i></button>
    <div id="menu" hidden>${rest.map(([l]) => `<button data-tab="" data-sub="${key(l)}" ${on(key(l))}><b>${esc(l)}</b><small>${ABOUT[key(l)] || ''}</small></button>`).join('')}</div></div>` : '');
}
const menu = open => { const m = $('#menu'); if (m) { m.hidden = !open; $('#more').setAttribute('aria-expanded', open); } };
document.addEventListener('click', e => menu(!!e.target.closest('#more') && $('#menu').hidden));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#menu')?.hidden === false) { menu(false); $('#more').focus(); } });
function head() {
  const t = who(), m = match(), lit = m ? 'matches' : t ? 'squad' : key(page()[0]), mins = Math.round((Date.now() - D.fetchedAt) / 60000);
  const notes = [
    preview && `Preview with your stats as they stood on ${date(preview.fetchedAt / 1000)}. Photos you try here are not saved.`,
    D.demo && 'These are made-up sample players and results, to show how the page looks.',
    D.error && `EA could not be reached just now (${D.error}). Showing the last saved stats.`,
    !D.error && D.missing?.length && `EA did not send everything this time. Possibly out of date: ${D.missing.join(', ')}.`, notice,
  ].filter(Boolean);
  top_.innerHTML = `<div class="bar"><div class="row"><span class="who"><span class="name">${esc(D.club.name)}</span>${window.STATIC ? `<span class="checked">Last checked ${checked()}</span>` : ''}</span>
    <span class="when">${preview || window.STATIC ? '' : mins < 1 ? 'Updated just now' : `Updated ${plural(mins, 'minute')} ago`}</span>
    ${D.canEdit ? '<button id="edit">Change squad</button>' : ''}${preview ? '' : `<button id="refresh" class="go" ${busy ? 'disabled' : ''}>${busy ? window.STATIC?.ask ? 'Asking EA…' : 'Refreshing…' : window.STATIC?.ask ? '<span class="wide">Get new games</span><span class="short">New games</span>' : 'Refresh'}</button>`}</div>
    <nav class="tabs" aria-label="Sections">${tabs(lit)}</nav>
    <nav class="subs" aria-label="Match">${m ? pages.map(([l]) => button(hash(), key(l), l, l === page()[0])).join('') : ''}</nav></div>
    ${notes.map(x => `<p class="note">${esc(x)}</p>`).join('')}`;
  const bar = $('.subs'), on = $('.subs [aria-current]'); if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
}

// How many real players each side had. Red when the other team had more.
const sides = m => m.us?.players && m.them?.players ? [m.us.players, m.them.players] : null;
const outnumbered = m => { const s = sides(m); return !!s && s[0] < s[1]; };
const heads = m => { const s = sides(m); return s ? `<span class="heads${s[0] < s[1] ? ' out4' : ''}">${s[0] < s[1] ? 'Outnumbered' : s[0] > s[1] ? 'Extra players' : 'Even sides'}<i>Us ${s[0]} v ${s[1]} Them</i></span>` : ''; };
function tally() {
  const all = D.matches.filter(sides), few = all.filter(outnumbered); if (!few.length) return '';
  const c = r => few.filter(m => m.result === r).length;
  return `<p class="cap2 lift">Outnumbered in <b>${few.length} of the ${plural(all.length, 'game')}</b> saved: won ${c('W')}, drew ${c('D')}, lost ${c('L')}.</p>`;
}
const matchRow = (m, raw, p = raw && view(raw)) => `<button class="match" data-tab="match-${esc(m.id)}"><span class="r ${m.result}" title="${{ W: 'Win', L: 'Loss', D: 'Draw' }[m.result]}">${m.result}</span>${crest(m.crests, m.opponent)}
  <div><b>${esc(m.opponent)}</b>${heads(m)}<small>${kinds[m.type]}, ${date(m.time)}${m.quit ? ', ended early' : ''}</small><small>${p
    ? `${archetype(p) ? archetype(p) + ', rated' : 'Rated'} ${p.rating.toFixed(1)}, ${plural(p.goals, 'goal')}, ${plural(p.assists, 'assist')}, ${p.passes} of ${p.passTries} passes, ${plural(p.tackles, 'tackle')} won${p.saves ? `, ${plural(p.saves, 'save')}` : ''}${p.motm ? ', player of the match' : ''}`
    : m.players.filter(x => x.goals).map(x => esc(x.name) + (x.goals > 1 ? ` ×${x.goals}` : '')).join(', ')}</small></div>
  <span class="sc">${m.gf}–${m.ga}</span></button>`;

// The season table: every player in Squad, and each player's own numbers on their page.
const pc = x => x + '%', COLS = [['Games', 'games'], ['Goals', 'goals'], ['Assists', 'assists'], ['Rating', 'rating', x => x.toFixed(1)], ['Win rate', 'winRate', pc], ['Player of match', 'motm'], ['Passing', 'passPct', pc], ['Tackles won', 'tacklePct', pc]];
const value = (m, [, k, f = x => x]) => m.games || k === 'games' ? f(m[k]) : '–';
const nth = n => n + (['st', 'nd', 'rd'][n - 1] || 'th');
// Each number with a bar against the squad's best, and where it ranks.
function bars(m) {
  const all = shown().filter(x => x.games), v = (x, c) => parseFloat(value(x, c));
  return `<div class="bars">${COLS.map(c => {
    const top = Math.max(...all.map(x => v(x, c))), n = 1 + all.filter(x => v(x, c) > v(m, c)).length, tied = all.filter(x => v(x, c) === v(m, c)).length > 1, best = m.games && n === 1;
    return `<div class="${best ? 'best' : ''}"><span>${c[0]}</span><b>${value(m, c)}</b><em>${!m.games || all.length < 2 ? '' : best ? (tied ? 'Joint best' : 'Best in squad') : (tied ? 'Joint ' : '') + nth(n)}</em><div><i style="width:${m.games && top > 0 ? v(m, c) / top * 100 : 0}%"></i></div></div>`; }).join('')}</div>`;
}

// The month calendar on the Matches page. Picking a day swaps the list under it for that day's games.
// Until someone moves it, it opens on the month of the newest game, so it is never empty.
let calMonth = '', calDay = '';
const two = n => String(n).padStart(2, '0'), dayKey = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const playedOn = m => dayKey(new Date(m.time * 1000)), dayOf = k => { const [y, m, d = 1] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const record = ms => { const c = r => ms.filter(m => m.result === r).length; return `${plural(ms.length, 'game')}: won ${c('W')}, drew ${c('D')}, lost ${c('L')}`; };
const longDay = (k, more) => dayOf(k).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', ...more });
function calendar() {
  if (!D.matches.length) return '';
  const today = dayKey(new Date()), newest = playedOn(D.matches[0]).slice(0, 7), oldest = playedOn(D.matches[D.matches.length - 1]).slice(0, 7), end = [newest, today.slice(0, 7)].sort()[1];
  const now = calMonth || newest, first = dayOf(now), y = first.getFullYear(), mo = first.getMonth(), step = n => dayKey(new Date(y, mo + n, 1)).slice(0, 7);
  const days = {}; for (const m of [...D.matches].reverse()) if (playedOn(m).startsWith(now)) (days[playedOn(m)] ??= []).push(m);
  const cells = Array.from({ length: new Date(y, mo + 1, 0).getDate() }, (_, i) => {
    const k = `${now}-${two(i + 1)}`, ms = days[k], at = k === today ? ' today' : '';
    return ms ? `<button class="day${at}" data-day="${k}" aria-pressed="${k === calDay}" aria-label="${esc(`${longDay(k)}, ${record(ms)}`)}"><b>${i + 1}</b><span>${ms.map(m => `<i class="${m.result}">${m.gf}–${m.ga}</i>`).join('')}</span></button>` : `<div class="day${at}"><b>${i + 1}</b></div>`; });
  const all = Object.values(days).flat(), go = (to, label, off) => `<button data-month="${to}" class="${label === 'Next month' ? 'next' : 'prev'}" aria-label="${label}" ${off ? 'disabled' : ''}></button>`;
  return `<section class="band" id="cal"><div class="cal-top"><h2 aria-live="polite">${first.toLocaleDateString([], { month: 'long', year: 'numeric' })}</h2>${go(step(-1), 'Previous month', now <= oldest)}${go(step(1), 'Next month', now >= end)}</div>
  <p class="cap2 lift">${all.length ? `${record(all)}. Pick a day to see its games.` : 'No games saved this month.'}</p>
  <div class="cal"><div class="dows" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}</div><div class="days">${'<span></span>'.repeat((first.getDay() + 6) % 7)}${cells.join('')}</div></div>
  <p class="cap2 calkey"><span><i class="W"></i>Won</span><span><i class="D"></i>Drew</span><span><i class="L"></i>Lost</span></p></section>`;
}
function matchList() {
  const ms = calDay ? D.matches.filter(m => playedOn(m) === calDay) : [];
  if (ms.length) return `<section class="band alt" id="list"><h2>${longDay(calDay)}</h2><p class="cap2 lift">${record(ms)}. Open a match for everyone’s stats.</p><div>${ms.map(m => matchRow(m)).join('')}</div><button class="go more" data-day="">Back to recent matches</button></section>`;
  return `<section class="band alt" id="list"><h2>Recent matches</h2><p class="cap2" style="margin:-8px 0 16px">Open a match for everyone’s stats.</p>${tally()}<div>${D.matches.slice(0, 15).map(m => matchRow(m)).join('') || '<p>No matches yet. Play one and refresh.</p>'}</div></section>`;
}

function club() {
  const c = D.club, ps = byGames(), has = c.wins !== undefined;
  const banner = `<section class="band court">${lines}<h1>${esc(c.name).split(' ').join('<br>')}</h1>
  <div class="strip">${c.tier ? `<span>${c.tier === 1 ? 'Elite Division' : `Division ${c.tier - 1}`}</span>` : ''}${has ? `<span>${plural(c.wins, 'win')}, ${plural(c.ties, 'draw')}, ${c.losses} ${c.losses === 1 ? 'loss' : 'losses'}</span><span>${c.goals.toLocaleString()} scored, ${c.against.toLocaleString()} conceded</span>` : ''}
</div></section>
  ${D.matches.length ? `<div class="ticker">${D.matches.slice(0, 6).map(m => `<button class="t${m.result}" data-tab="match-${esc(m.id)}"><b>${m.gf}–${m.ga}</b><span>${esc(m.opponent)}<small>${{ W: 'Won', L: 'Lost', D: 'Drew' }[m.result]}, ${new Date(m.time * 1000).toLocaleDateString([], { day: 'numeric', month: 'short' })}</small></span></button>`).join('')}</div>` : ''}`;
  const squad = `<section class="band"><h2>The line-up</h2>
  <div class="squad">${ps.map(m => `<button class="card" data-tab="${esc(m.name)}"><div class="pic">${pic(m.name)}</div><div class="cap">${m.games ? `<i class="rate">${m.rating.toFixed(1)}</i>` : ''}<b>${esc(m.name)}</b><span>${m.games ? `${plural(m.goals, 'goal')}, ${plural(m.assists, 'assist')}` : 'No games this season'}</span></div></button>`).join('')}</div></section>`;
  const season = `<section class="band alt"><h2>This season, side by side</h2><div class="scroll"><table><thead><tr><th>Player</th>${COLS.map(([l]) => `<th>${l}</th>`).join('')}</tr></thead>
  <tbody>${ps.map(m => `<tr><td><button data-tab="${esc(m.name)}">${esc(m.name)}</button></td>${COLS.map(c => `<td>${value(m, c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${ps.filter(m => bundled(m.name)).map(m => `<p class="cap2">${esc(m.name)}’s season totals include the AI players.</p>`).join('')}</section>`;
  return [['Home', banner + (inForm() || squad) + latest() + shame(true)], ['Squad', ps.length && squad], ['Matches', (D.matches.length ? X.paper(D.matches[0], true) : '') + calendar() + matchList()],
    ['10p counter', X.fines()], ['Goals', G.page()], ['Versus', X.tape() + season], ['Jinx', X.jinx()], ['Shame', shame()], ['Records', records()]].filter(p => p[1]);
}

// Home page highlight: the newest game with its headline, then the three before it.
function latest() {
  const [m, ...rest] = D.matches; if (!m) return '';
  const { head, star } = X.report(m), face = star && shown().find(x => eq(x.name, star.name))?.name;
  return `<section class="band"><h2>Recent games</h2><div class="latest${rest.length ? '' : ' alone'}"><button class="lead" data-tab="match-${esc(m.id)}">${face ? `<span class="face">${pic(face)}</span>` : ''}<span class="what"><small>${{ W: 'Won', L: 'Lost', D: 'Drew' }[m.result]} against ${esc(m.opponent)}, ${date(m.time)}</small>${heads(m)}<strong>${m.gf}–${m.ga}</strong><b>${esc(head)}</b></span></button>
  ${rest.length ? `<div>${rest.slice(0, 3).map(x => matchRow(x)).join('')}</div>` : ''}</div><button class="go more" data-tab="" data-sub="matches">See all matches</button></section>`;
}

// The headline on a player's page: the real name when there is one, otherwise the gamertag.
const title = name => { const n = Object.entries(NAMES).find(([x]) => eq(x, name))?.[1]; return n ? [esc(n[0]), n[1] && `<span class="nick">“${esc(n[1])}”</span>`, esc(n[2])].filter(Boolean).join(' ') : esc(name); };
const blurb = m => { const t = Object.entries(BLURBS).find(([n]) => eq(n, m.name))?.[1]; return t && m.games ? `<p class="blurb">${esc(t.replace(/\{(\w+)\}/g, (x, k) => m[k] ?? x))}</p>` : ''; };
const NATIONS = { 14: 'England', 25: 'Republic of Ireland', 35: 'Northern Ireland', 42: 'Scotland', 50: 'Wales' };

// Every detailed stat, added up over the saved games. Numbers are EA's counter ids, see server.js.
// An optional third part turns a row into a percentage: these ids out of those ids.
const DETAIL = [
  ['Attack', ['Goals', [214]], ['Assists', [11]], ['Second assists', [115]], ['Assists from through balls', [118]], ['Shots', [217, 218]], ['Shots on target', [217]], ['Shots off target', [218]], ['Shots scored', [214], [217, 218]], ['Shots on target rate', [217], [217, 218]], ['Shots from inside the box', [13, 14]], ['Shots from outside the box', [18, 19]], ['Shots saved by the keeper', [202]], ['First-time goals', [128]], ['Weak foot goals', [131]], ['Goals in off the post', [136]]],
  ['Passing', ['Passes completed', [215]], ['Passes misplaced', [216]], ['Pass accuracy', [215], [215, 216]], ['Forward passes', [30]], ['Sideways passes', [34]], ['Backward passes', [32]], ['Short passes', [24]], ['Medium passes', [26]], ['Long passes', [28]], ['Through balls', [152]], ['Crosses completed', [36]], ['First-time passes', [143]], ['Switches of play', [144]], ['Flair passes', [147]], ['Corners taken', [145]], ['Passes to someone offside', [153]]],
  ['On the ball', ['Dribbles completed', [174]], ['Players beaten', [112]], ['Beaten with a skill move', [38]], ['Fouls won', [4]], ['Offsides', [104]], ['Attacking headers won', [265]], ['Possession lost', [105, 106, 107]], ['Lost in our third', [105]], ['Lost in midfield', [106]], ['Lost in their third', [107]]],
  ['Defending', ['Tackles won', p => own(p).tackles], ['Tackles lost', [1]], ['Standing tackles won', [229]], ['Sliding tackles won', [230]], ['Interceptions', [6]], ['Crosses blocked', [156]], ['Defensive headers won', [266]], ['Possession won', [108, 109, 110]], ['Won in our third', [108]], ['Won in midfield', [109]], ['Won in their third', [110]], ['Corners conceded', [10]]],
  ['Discipline', ['Fouls', [2, 3]], ['Dangerous tackles', [163]], ['Yellow cards', [95, 213]], ['Red cards', p => p.reds], ['Penalties conceded', [94]]],
  ['Decisions and positioning', ['Best pass chosen', [177]], ['Good pass chosen', [176]], ['Should have passed elsewhere', [182]], ['In position', [111]], ['Out of position', [219]], ['Badly out of position', [102, 103]]],
  ['Time and goalkeeping', ['Minutes played', p => p.seconds / 60], ['Saves', p => p.saves]],
];
// EA sends a number for the archetype used in each game. Names worked out by the community:
// https://github.com/Interactive-63/eafc-pro-clubs-api-research/issues/5
const ARCHETYPES = { 1: 'Keeper', 2: 'Keeper', 3: 'Progressor', 4: 'Boss', 5: 'Disruptor', 6: 'Marauder', 7: 'Recycler', 8: 'Maestro', 9: 'Creator', 10: 'Spark', 11: 'Magician', 12: 'Finisher', 13: 'Target' };
const archetype = p => p.arch ? ARCHETYPES[p.arch] || `Archetype ${p.arch}` : '';
const lately = name => [...new Set(logOf(name).map(x => archetype(x.p)).filter(Boolean))];
function byArchetype(name) {
  const all = {}; for (const x of logOf(name)) if (x.p.arch && !x.m.quit) (all[archetype(x.p)] ??= []).push({ m: x.m, p: pro(x.p) });
  const cols = Object.entries(all).sort((a, b) => b[1].length - a[1].length).map(([label, xs]) => ({ label, xs, n: xs.length, s: f => xs.reduce((t, x) => t + (f(x.p) || 0), 0) })); if (!cols.length) return '';
  const each = f => c => (c.s(f) / c.n).toFixed(1), part = (a, b) => c => c.s(b) ? Math.round(c.s(a) / c.s(b) * 100) + '%' : '–';
  const rows = [['Games', c => c.n, 1], ['Won', c => c.xs.filter(x => x.m.result === 'W').length, 1], ['Average rating', each(p => p.rating)], ['Goals', c => c.s(p => p.goals), 1], ['Goals a game', each(p => p.goals)], ['Assists', c => c.s(p => p.assists), 1], ['Assists a game', each(p => p.assists)], ['Shots scored', part(p => p.goals, p => p.shots)], ['Pass accuracy', part(p => p.passes, p => p.passTries)],
    ['Dribbles a game', each(p => p.more?.dribbles)], ['Players beaten a game', each(p => p.more?.beat)], ['Tackles won a game', each(p => p.tackles)], ['Interceptions a game', each(p => p.more?.intercepts)], ['Possession lost a game', each(p => p.more?.lost), 1], ['Player of the match', c => c.s(p => p.motm), 1]];
  // Totals depend on how many games each one got, so only the averages are highlighted.
  const row = ([l, f, plain]) => { const v = cols.map(f), top = Math.max(...v.map(x => parseFloat(x) || 0)), lead = !plain && cols.length > 1 && top > 0 && v.filter(x => parseFloat(x) === top).length === 1; return `<tr><td>${l}</td>${v.map(x => `<td>${lead && parseFloat(x) === top ? `<mark>${x}</mark>` : x}</td>`).join('')}</tr>`; };
  const total = cols.reduce((t, c) => t + c.n, 0);
  return `<section class="band alt"><h2>By archetype</h2>${cols.length === 1 ? `<p class="cap2 lift">${esc(name)} has only used ${cols[0].label} in the games saved so far. Others get their own column once they’re played.</p>` : ''}<div class="scroll"><table class="sheet arch"><thead><tr><th>Stat</th>${cols.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>
  <p class="cap2">From the ${plural(total, 'full game')} saved so far. ${cols.length > 1 ? 'Highlighted averages are the best of the lot, but a few games can swing them. ' : ''}${bundled(name) ? 'These are the pro alone, without the AI players. ' : ''}EA’s season totals can’t be split, because it only sends the archetype for recent games.</p></section>`;
}
function detailed(name) {
  const ps = logOf(name).map(x => x.p).filter(p => p.events), sum = f => ps.reduce((t, p) => t + (typeof f === 'function' ? f(p) : f.reduce((s, id) => s + (p.events[id] || 0), 0)), 0);
  if (!ps.length) return `<section class="band alt"><h2>Every detail</h2><p>EA only sends the finer detail for a club’s last ten games, and ${esc(name)} isn’t in any the page has saved. It fills in after their next game.</p></section>`;
  const tracked = sum([111, 219]) > 0; // EA sends no positioning feedback for someone playing as "any"
  return `<section class="band alt"><h2>Every detail</h2><p class="cap2 lift">Added up from the ${plural(ps.length, 'saved game')} ${esc(name)} played.${bundled(name) ? ' These are always the pro alone, without the AI players.' : ''}</p><div class="groups">${DETAIL.map(([g, ...rows], i) => `<details ${i && innerWidth <= 760 ? '' : 'open'}><summary>${g}</summary><table class="own"><thead><tr><th>Stat</th><th>Total</th><th>Per game</th></tr></thead><tbody>${rows.filter(([, f]) => tracked || !f.some?.(id => id === 111 || id === 219 || id === 103)).map(([l, f, of]) => {
    const v = sum(f); if (!of) return `<tr><td>${l}</td><td>${Math.round(v).toLocaleString()}</td><td>${(v / ps.length).toFixed(1)}</td></tr>`;
    const all = sum(of); return `<tr><td>${l}</td><td>${all ? Math.round(v / all * 100) + '%' : '–'}</td><td></td></tr>`; }).join('')}</tbody></table></details>`).join('')}</div>
  <p class="cap2">EA doesn’t publish most of these. They come from its hidden match counters, decoded by the community, so a few may be slightly off. Offsides are often undercounted.</p></section>`;
}
function player(name) {
  const any = bundled(name), just = any && solo, season = D.members.find(x => x.name === name), car = D.career.find(x => eq(x.name, name));
  const log = logOf(name), mine = log.map(x => pro(x.p)), part = (a, b) => b ? Math.round(a / b * 100) : 0;
  // EA sends only bundled season totals, so "just my pro" adds up the saved games instead.
  const m = !just ? season : { ...season, games: mine.length, goals: add(mine, 'goals'), assists: add(mine, 'assists'), rating: add(mine, 'rating') / (mine.length || 1), motm: add(mine, 'motm'), reds: add(mine, 'reds'),
    passes: add(mine, 'passes'), tackles: add(mine, 'tackles'), winRate: part(log.filter(x => x.m.result === 'W').length, log.length), shotPct: part(add(mine, 'goals'), add(mine, 'shots')), passPct: part(add(mine, 'passes'), add(mine, 'passTries')), cleanGk: 0, cleanDef: 0 };
  const played = log.filter(x => x.p.rating > 0).slice(0, 20).reverse(), best = Math.max(...played.map(x => x.p.rating));
  const bestAt = played.findLastIndex(x => x.p.rating === best), per = v => m.games ? (v / m.games).toFixed(1) : '0';
  const extra = [[m.games, 'games'], [m.goals, 'goals'], [m.assists, 'assists'], [m.rating.toFixed(1), 'average rating'], [per(m.goals), 'goals a game'], [per(m.assists), 'assists a game'], [m.motm, 'player of the match'], ...(m.motm ? [[`1 in ${Math.round(m.games / m.motm)}`, 'games as the best player']] : []),
    [m.passes.toLocaleString(), 'passes completed'], [per(m.passes), 'passes a game'], [m.tackles.toLocaleString(), 'tackles won'], [per(m.tackles), 'tackles won a game'],
    ...(m.cleanGk ? [[m.cleanGk, 'clean sheets in goal']] : []), ...(m.cleanDef ? [[m.cleanDef, 'clean sheets in defence']] : []), [m.reds, m.reds === 1 ? 'red card' : 'red cards']];
  const who = any ? `<div class="whose">${toggle()}</div>` : '';
  const overview = `<section class="band me1"><div class="shot">${pic(name)}${D.canEdit || preview ? `<label>${D.photos[name] ? 'Change photo' : 'Add photo'}<input type="file" id="photo" accept="image/*"></label>` : ''}</div>
  <div class="text"><h1>${title(name)}</h1>${blurb(season)}
  <div class="facts">${m.proName ? `<span>Plays as ${esc(m.proName)}</span>` : ''}${m.position ? `<span>Mostly a ${esc(m.position)}</span>` : ''}${lately(name).length ? `<span>Lately: ${esc(lately(name).join(', '))}</span>` : ''}${m.overall ? `<span>${m.overall} overall</span>` : ''}${m.height ? `<span>${Math.floor(Math.round(m.height / 2.54) / 12)} ft ${Math.round(m.height / 2.54) % 12}</span>` : ''}${NATIONS[m.nation] ? `<span>${NATIONS[m.nation]}</span>` : ''}</div>
  ${any ? `${toggle()}<p class="cap2">${just ? `Your pro alone, over the ${plural(log.length, 'game')} saved so far` : 'Full season, including the AI players you controlled'}</p>` : ''}</div>
  ${just ? `<div class="key"><div><span class="big">${m.goals}</span><span>goals</span></div><div><span class="big">${m.assists}</span><span>assists</span></div><div><span class="big hot">${m.rating.toFixed(1)}</span><span>average rating</span></div><div><span class="big">${m.games}</span><span>games</span></div></div>` : bars(season)}</section>`;
  const ratings = `<section class="band">${who}<h2>Match ratings</h2>${played.length ? `<div class="chart"><span class="ref" style="top:50%">5</span><span class="ref" style="top:0">10</span>${played.map((x, i) =>
    `<button class="col ${i === bestAt ? 'best' : ''}" aria-label="${esc(`${x.p.rating.toFixed(1)} against ${x.m.opponent}`)}" data-tip="${esc(`${x.p.rating.toFixed(1)} against ${x.m.opponent}\n${x.m.gf}–${x.m.ga}, ${date(x.m.time)}\n${plural(view(x.p).goals, 'goal')}, ${plural(view(x.p).assists, 'assist')}`)}"><i style="height:${x.p.rating * 10}%"></i>${i === bestAt ? `<em style="bottom:${x.p.rating * 10}%">${best.toFixed(1)}</em>` : ''}</button>`).join('')}</div>
    <p class="cap2">Last ${plural(played.length, 'match').replace('matchs', 'matches')}, newest on the right. Best one highlighted.</p>` : '<p>Ratings appear after the next match.</p>'}</section>`;
  const stats = `<section class="band">${who}<div class="two"><div><h2>How often it comes off</h2>${[['Games won', m.winRate], ['Shots scored', m.shotPct], ['Passes completed', m.passPct], ...(just ? [] : [['Tackles won', m.tacklePct]])].map(([l, v]) => `<div class="meter"><span>${l}</span><b>${v}%</b><div><i style="width:${Math.min(100, v)}%"></i></div></div>`).join('')}</div>
  <div><h2>${just ? 'Saved games' : 'This season'}</h2><div class="list">${extra.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div></div></div>
  ${car && !just && car.games !== season.games ? `<p class="cap2" style="margin-top:28px;font-size:16px">EA’s career total, which seems to include other clubs: ${plural(car.games, 'game')}, ${plural(car.goals, 'goal')}, ${plural(car.assists, 'assist')}, ${car.rating.toFixed(1)} average rating, ${car.motm} times player of the match.</p>` : ''}</section>`;
  const games = `<section class="band alt"><h2>Match by match</h2><div>${log.slice(0, 30).map(x => matchRow(x.m, x.p)).join('') || '<p>No recent matches with this player yet.</p>'}</div></section>`;
  return [['Overview', overview], ['Stats', stats], ['Archetypes', byArchetype(name)], ['Detail', detailed(name)], ['Matches', ratings + games], ['Pro and AI', any ? split(name) : '']].filter(p => p[1]);
}

// Someone playing as "any" also controls the AI players, and EA's headline numbers add those in.
// The detailed counters do not, so a big gap in passes gives it away.
const logOf = name => D.matches.map(m => ({ m, p: m.players.find(p => eq(p.name, name)) })).filter(x => x.p);
const bundled = name => { const ps = logOf(name).map(x => x.p).filter(p => p.more), s = f => ps.reduce((t, p) => t + f(p), 0); return s(p => p.passes) > 1.5 * s(p => p.more.passes) && ps.length > 0; };
const pro = p => ({ ...p, goals: p.more?.goals ?? p.goals, assists: p.more?.assists ?? p.assists, shots: p.more?.shots ?? p.shots, passes: p.more?.passes ?? p.passes, passTries: p.more ? p.more.passes + p.more.missed : p.passTries, tackles: p.more?.tackles ?? p.tackles });
const own = p => bundled(p.name) ? pro(p) : p;
const view = p => solo ? own(p) : p;
const toggle = () => `<div class="switch" role="group" aria-label="Whose numbers to show"><button data-solo="1" aria-pressed="${solo}">Just my pro</button><button data-solo="" aria-pressed="${!solo}">With AI</button></div>`;
const add = (ps, k) => ps.reduce((t, p) => t + p[k], 0);

// Form: goals plus assists over each player's last five games, out of the club's last ten. Always without AI players.
function form() {
  const recent = D.matches.slice(0, 10);
  return shown().map(m => {
    const games = recent.map(x => x.players.find(p => eq(p.name, m.name))).filter(Boolean).map(own).slice(0, 5);
    const all = logOf(m.name).map(x => own(x.p)), stop = all.findIndex(p => !p.goals);
    return { name: m.name, games, goals: add(games, 'goals'), assists: add(games, 'assists'), rating: games.length ? add(games, 'rating') / games.length : 0, streak: stop < 0 ? all.length : stop };
  }).filter(f => f.games.length >= 3).sort((a, b) => b.goals + b.assists - a.goals - a.assists || b.rating - a.rating);
}
const ga = x => `${plural(x.goals, 'goal')} and ${plural(x.assists, 'assist')}`;
// The reveal is sealed again whenever there is a new game or a new name on top.
const sealKey = f => `${f.name}|${D.matches[0]?.id}`;
let openKey = ''; try { openKey = preview ? '' : localStorage.inform || ''; } catch {}
const keep = k => { openKey = k; try { if (!preview) localStorage.inform = k; } catch {} };
function inForm() {
  const fs = form(), f = fs[0]; if (!f || !(f.goals + f.assists)) return '';
  const open = openKey === sealKey(f);
  return `<section class="fire" id="fire"><div class="inner"><button class="hero-pic" data-tab="${esc(f.name)}" aria-label="Open ${esc(f.name)}’s page">${pic(f.name)}</button>
  <div class="text"><p class="kick">In-form player</p><h2 tabindex="-1" style="outline:0">${esc(f.name)}</h2><div class="nums"><div><b>${f.goals}</b>${f.goals === 1 ? 'goal' : 'goals'}</div><div><b>${f.assists}</b>${f.assists === 1 ? 'assist' : 'assists'}</div><div><b>${f.rating.toFixed(1)}</b>rating</div></div>
  <p class="streak">${f.streak > 1 ? `Scored in ${f.streak} games running` : `In the last ${f.games.length} games played`}</p></div></div>
  <canvas aria-hidden="true"></canvas>
  <button class="cover"><span class="ask">Who’s on fire?</span><span class="do">Bring them out</span></button>
  <button class="again send" id="sendform" ${open ? '' : 'hidden'}>Share</button><button class="again" id="seal" ${open ? '' : 'hidden'}>Hide and replay</button></section>
  <section class="band alt" id="chase" ${open ? '' : 'hidden'}><h2>The form table</h2><div class="chase">${fs.map(x => `<div class="run"><button class="link" data-tab="${esc(x.name)}">${esc(x.name)}</button><span class="boxes">${[...x.games].reverse().map(g => `<i class="${g.goals ? 'on' : ''}">${g.goals}</i>`).join('')}</span><small>${ga(x)}</small></div>`).join('')}</div>
  <p class="cap2">Goals in each player’s last five games, newest on the right. Ranked by goals plus assists. AI players’ goals don’t count.</p></section>`;
}
function light() {
  const el = $('#fire'), f = form()[0]; if (!f) return; const open = openKey === sealKey(f);
  const mark = () => [...document.querySelectorAll('.squad .card')].find(c => c.dataset.tab === f.name)?.classList.add('lit'); if (open) mark(); if (!el) return;
  mountFire(el, { sealed: !open, clues: [`${f.rating.toFixed(1)} average rating`, plural(f.assists, 'assist'), plural(f.goals, 'goal')], onStart() {
      // Centre the show in the part of the screen below the sticky bar.
      const b = $('.bar'), css = getComputedStyle(b), bar = css.position === 'sticky' ? b.offsetHeight + parseFloat(css.top) : 0, r = el.getBoundingClientRect(); scrollBy({ top: r.top - bar - Math.max(0, (innerHeight - bar - r.height) / 2), behavior: 'smooth' });
    }, onLost() { const y = scrollY; draw(); scrollTo(0, y); }, onOpen() { keep(sealKey(f)); mark(); $('#seal').hidden = $('#sendform').hidden = $('#chase').hidden = false; } });
}
// Wall of shame. Each award: who can win it, the score (highest is worst), and the line to show.
function shame(brief) {
  const last = D.matches.slice(0, 10), ps = shown().filter(m => m.games >= 10).map(m => {
    const ai = bundled(m.name), full = last.map(x => x.players.find(p => eq(p.name, m.name))).filter(p => p?.more), passes = add(full.map(p => p.more), 'passes'), missed = add(full.map(p => p.more), 'missed');
    // With AI players in the season totals, passing is judged on the pro's own recent passes instead.
    return { ...m, passing: ai ? passes + missed ? Math.round(passes / (passes + missed) * 100) : null : m.passPct, lost: full.length >= 3 ? add(full.map(p => p.more), 'lost') / full.length : null, away: last.filter(x => !x.players.some(p => eq(p.name, m.name))).length, ai };
  });
  const list = [
    ['Early bath', m => m.reds ? m.reds / m.games : null, m => `1 in ${Math.round(m.games / m.reds)}`, m => `That’s how often a game ends in a red card. ${m.reds} so far this season.`],
    ['Hospital pass', m => m.passing === null ? null : 100 - m.passing, m => `${m.passing}%`, () => 'of passes find a teammate. The rest are gifts.'],
    ['Butterfingers', m => m.lost, m => m.lost.toFixed(1), () => 'times losing the ball per game, over the club’s last ten.'],
    ['Allergic to assists', m => !m.ai && m.goals && m.assists ? m.goals / m.assists : null, m => (m.goals / m.assists).toFixed(1), () => 'goals for every assist. Square it, for once.'],
    ['Always the bridesmaid', m => -m.motm / m.games, m => m.motm, m => `player of the match ${m.motm === 1 ? 'award' : 'awards'} in ${m.games} games.`],
    ['Missing in action', m => last.length >= 5 && m.away * 2 >= last.length ? m.away : null, m => `${last.length - m.away} of ${last.length}`, () => 'recent club games played. Last seen on the side of a milk carton.'],
  ].map(([title, score, big, line]) => { const w = ps.filter(m => score(m) !== null).sort((a, b) => score(b) - score(a) || b.games - a.games)[0]; return w && { title, w, big: big(w), line: line(w) }; }).filter(Boolean);
  if (ps.length < 2 || !list.length) return '';
  const tally = ps.map(m => [m.name, list.filter(a => a.w.name === m.name).length]).sort((a, b) => b[1] - a[1]), spoon = tally[0][1] > tally[1][1] && tally[0];
  // On the home page, show two awards: one of the wooden spoon holder's, and one of somebody else's.
  const first = list.find(a => a.w.name === spoon[0]) || list[0], some = brief ? [first, list.find(a => a.w.name !== first.w.name)].filter(Boolean) : list;
  return `<section class="band shame${brief ? ' brief' : ''}"><h2>Wall of shame</h2><p class="spoon">${spoon ? `<b>${esc(spoon[0])}</b> holds the wooden spoon with ${plural(spoon[1], 'award')}.` : 'Nobody has earned the wooden spoon outright. Yet.'}</p>
  <div class="mugs">${some.map(a => `<button class="mug" data-tab="${esc(a.w.name)}"><span class="face">${pic(a.w.name)}</span><span class="what"><b>${a.title}</b><span>${esc(a.w.name)}</span><strong>${a.big}</strong><small>${a.line}</small></span></button>`).join('')}</div>${brief ? '<button class="go more" data-tab="" data-sub="shame">See the whole wall</button>' : ''}</section>`;
}
// Records from every game the page has saved. Games that ended early don't count, and a record stands until it is beaten.
function records() {
  const ms = [...D.matches].reverse().filter(m => !m.quit); if (!ms.length) return '';
  const top = (xs, ...by) => xs.reduce((a, x) => { if (!a) return x; for (const f of by) { const d = f(x) - f(a); if (d) return d > 0 ? x : a; } return a; }, null);
  const plays = ms.flatMap(m => m.players.filter(p => p.rating > 0 && shown().some(s => eq(s.name, p.name))).map(p => ({ m, p: own(p) })));
  const win = top(ms.filter(m => m.gf > m.ga), m => m.gf - m.ga, m => m.gf), loss = top(ms.filter(m => m.gf < m.ga), m => m.ga - m.gf, m => m.ga), wild = top(ms, m => m.gf + m.ga);
  const best = (f, ...more) => { const x = top(plays, x => f(x.p) ?? 0, ...more); return x && f(x.p) ? x : null; };
  const goals = best(p => p.goals, x => x.p.rating), beat = best(p => p.more?.beat), rate = best(p => p.rating, x => x.p.goals + x.p.assists);
  const score = m => `${m.gf}–${m.ga}`, vs = m => `against ${esc(m.opponent)}`;
  const rows = [win && ['Biggest win', score(win), vs(win), win], loss && ['Heaviest defeat', score(loss), vs(loss), loss], wild && ['Most goals in a game', score(wild), vs(wild), wild],
    goals && ['Most goals by one player', goals.p.goals, `${esc(goals.p.name)} ${vs(goals.m)}`, goals.m], rate && ['Best match rating', rate.p.rating.toFixed(1), `${esc(rate.p.name)} ${vs(rate.m)}`, rate.m], beat && ['Most players beaten', beat.p.more.beat, `${esc(beat.p.name)} ${vs(beat.m)}`, beat.m]].filter(Boolean);
  const all = D.members.filter(c => shown().some(s => eq(s.name, c.name))), legend = k => top(all.filter(c => k === 'games' || !bundled(c.name)), c => c[k]);
  const legends = [['games', 'games'], ['goals', 'goals'], ['assists', 'assists']].map(([k, l]) => [legend(k), k, l]).filter(([c, k]) => c?.[k]);
  const skip = all.find(c => bundled(c.name) && legends.some(([x, k]) => k !== 'games' && c[k] > x[k]));
  const day = t => new Date(t * 1000).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
  return `<section class="band"><h2>Club records</h2><div class="recs">${rows.map(([l, v, d, m]) => `<button class="rec" data-tab="match-${esc(m.id)}"><span>${l}</span><b>${v}</b><span class="who">${d}</span><small>${day(m.time)}${m === D.matches[0] ? '<mark>Latest game</mark>' : ''}</small></button>`).join('')}</div>
  <p class="cap2">From the ${plural(ms.length, 'full game')} saved since ${day(ms[0].time)}. A record stands until someone beats it.</p>
  ${legends.length ? `<div class="legends">${legends.map(([c, k, l]) => `<div><b>${c[k].toLocaleString()}</b><span>Most ${l} for the club</span><button class="link" data-tab="${esc(D.members.find(m => eq(m.name, c.name))?.name || c.name)}">${esc(c.name)}</button></div>`).join('')}</div>${skip ? `<p class="cap2">${esc(skip.name)} is left out of ${skip.goals > (legend('goals')?.goals ?? 0) ? 'goals and assists' : 'most assists'}, because that total includes the AI players.</p>` : ''}` : ''}</section>`;
}
function split(name) {
  const ps = logOf(name).map(x => x.p).filter(p => p.more?.goals !== undefined); if (!ps.length) return '';
  const rows = [['Goals', 'goals'], ['Assists', 'assists'], ['Shots', 'shots'], ['Passes completed', 'passes'], ['Tackles won', 'tackles']];
  return `<section class="band"><h2>Your pro and the AI players</h2><p class="key2"><span><i class="me"></i>Your pro</span><span><i class="ai"></i>AI players you controlled</span></p>${rows.map(([l, k]) => {
    const all = add(ps, k), me = Math.min(all, add(ps.map(pro), k)), w = all ? me / all * 100 : 0;
    return `<div class="part"><b>${l}</b><span>${me} of ${all}</span><div>${me ? `<i class="me" style="flex:${w}"></i>` : ''}${all > me ? `<i class="ai" style="flex:${100 - w}"></i>` : ''}</div></div>`; }).join('')}
  <p class="cap2">From the ${plural(ps.length, 'saved game')} with detailed stats. EA doesn’t label this split, so it is worked out from its detailed match counters.</p></section>`;
}

const ROWS = [
  ['Attack', ['Goals', p => p.goals], ['Assists', p => p.assists], ['Second assists', p => p.more?.second], ['Shots', p => p.shots], ['Shots on target', p => p.more && Math.min(p.more.onTarget, p.more.shots ?? p.shots)], ['Dribbles completed', p => p.more?.dribbles], ['Players beaten', p => p.more?.beat]],
  ['Passing', ['Passes completed', p => p.passes], ['Pass accuracy', p => p.passTries ? Math.round(p.passes / p.passTries * 100) : undefined, '%'], ['Forward passes', p => p.more?.forward], ['Through balls', p => p.more?.through], ['Crosses', p => p.more?.crosses]],
  ['Defending', ['Tackles won', p => p.tackles], ['Interceptions', p => p.more?.intercepts], ['Possession won', p => p.more?.won], ['Possession lost', p => p.more?.lost, '', 1], ['Saves', p => p.saves || undefined], ['Fouls', p => p.more?.fouls, '', 1], ['Offsides', p => p.more?.offside, '', 1], ['Yellow cards', p => p.more?.yellows || undefined, '', 1], ['Red cards', p => p.reds || undefined, '', 1]],
];
function game(m) {
  const any = m.players.filter(p => bundled(p.name)), ps = m.players.map(view).sort((a, b) => b.rating - a.rating), pct = t => t.passTries ? Math.round(t.passes / t.passTries * 100) : 0;
  const duel = m.us && m.them?.players ? [['Shots', m.us.shots, m.them.shots], ['Passes completed', m.us.passes, m.them.passes], ['Pass accuracy', pct(m.us), pct(m.them), '%'], ['Tackles won', m.us.tackles, m.them.tackles]] : [];
  const member = p => D.members.find(x => eq(x.name, p.name))?.name || p.name;
  const row = ([label, get, unit = '', low]) => {
    const v = ps.map(get); if (v.every(x => x === undefined)) return '';
    const top = Math.max(...v.map(x => x ?? 0)), lead = !low && ps.length > 1 && top > 0 && v.filter(x => x === top).length === 1;
    return `<tr><td>${label}</td>${v.map(x => `<td>${x === undefined ? '–' : lead && x === top ? `<mark>${x}${unit}</mark>` : x + unit}</td>`).join('')}</tr>`;
  };
  const [back, part] = from.split('/'), who = decodeURIComponent(back), home = `<button class="link" data-tab="${esc(who)}" data-sub="${esc(part || '')}">Back to ${esc(who || sections.find(([l]) => key(l) === part)?.[0] || 'Home')}</button>`;
  const slim = `<div class="slim"><div>${home}<b>${esc(D.club.name)} <em>${m.gf}–${m.ga}</em> ${esc(m.opponent)}</b></div></div>`;
  const banner = `<section class="band court">${lines}${home}
  <div class="score"><h1>${esc(D.club.name)}</h1><span class="big">${m.gf}–${m.ga}</span><h1>${esc(m.opponent)}</h1></div>
  <div class="facts"><span class="form"><span class="r ${m.result}">${m.result}</span>${{ W: 'Win', L: 'Loss', D: 'Draw' }[m.result]}${m.quit ? ', ended early' : ''}</span><span>${kinds[m.type]}</span><span>${date(m.time)}</span>${heads(m)}</div><button class="go sharer" data-share="${esc(m.id)}">Make a share picture</button></section>`;
  const cards = `<section class="band"><div class="squad few" style="margin-top:0">${ps.map(p => `<button class="card" data-tab="${esc(member(p))}"><div class="pic">${pic(member(p))}</div><div class="cap"><i class="rate">${p.rating.toFixed(1)}</i><b>${esc(p.name)}</b><span>${plural(p.goals, 'goal')}, ${plural(p.assists, 'assist')}${p.motm ? ', player of the match' : ''}</span></div></button>`).join('')}</div></section>`;
  const sheet = `<section class="band alt"><h2>Who did what</h2>${any.length ? toggle() : ''}<div class="scroll"><table class="sheet"><thead><tr><th>Stat</th>${ps.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead>${ROWS.map(([g, ...rs]) => `<tbody><tr><th colspan="${ps.length + 1}" class="group">${g}</th></tr>${rs.map(row).join('')}</tbody>`).join('')}</table></div>
  <p class="cap2">Highlighted numbers led the squad.${any.length ? solo ? ` ${esc(any[0].name)}’s numbers leave out the AI players.` : ` ${esc(any[0].name)}’s goals, assists, shots, passes and tackles include the AI players. The other rows are always the pro alone.` : ''}</p></section>`;
  const teams = `${duel.length ? `<section class="band alt"><h2>Team against team</h2><div class="duels"><div class="duel"><b>${esc(D.club.name)}</b><span></span><b>${esc(m.opponent)}</b></div>${duel.map(([l, a, b, u = '']) => { const t = Math.max(a, b, 1); return `<div class="duel"><b>${a}${u}</b><span>${l}</span><b>${b}${u}</b><div class="half us"><i style="width:${a / t * 100}%"></i></div><div class="half"><i style="width:${b / t * 100}%"></i></div></div>`; }).join('')}</div><p class="cap2">Each side had ${m.us.players === m.them.players ? plural(m.us.players, 'real player') : `a different number of real players: ${m.us.players} against ${m.them.players}`}.</p></section>` : ''}`;
  return [['Report', banner + X.paper(m)], ['Gaffer', slim + X.verdicts(m)], ['Players', slim + cards + sheet], ['Teams', teams && slim + teams]].filter(p => p[1]);
}

let found = [], chosen = null, members = [];
function setup(msg = '') {
  top_.innerHTML = '';
  main.innerHTML = `<section class="band court" style="min-height:100vh">${lines}<div class="setup"><h1>${chosen ? 'Who’s in the squad?' : 'Find your club'}</h1>
  ${chosen ? `<p class="facts">Pick who gets a tab from ${esc(chosen.name)}.</p><div style="margin:26px 0 18px">${members.map((m, i) => `<label class="pick"><input type="checkbox" id="m${i}" value="${esc(m.name)}" ${!D?.selected?.length || D.selected.some(s => eq(s, m.name)) ? 'checked' : ''}><span>${esc(m.name)}<small>${m.games ? plural(m.games, 'game') + ' this season' : 'No games this season'}</small></span></label>`).join('') || '<p>EA lists no members for this club.</p>'}</div><button class="go" id="save" ${members.length ? '' : 'disabled'}>Show our stats</button> <button id="back">Different club</button>`
    : `<form id="find"><input type="text" id="q" value="Salisbury Bosh" aria-label="Club name" placeholder="Exact club name" autocomplete="off"><button class="go">Search</button></form><div>${found.map((c, i) => `<button class="pick" data-club="${i}">${crest(c.crests, c.name)}<span>${esc(c.name)}<small>${c.wins} won, ${c.ties} drawn, ${c.losses} lost</small></span></button>`).join('')}</div>
    ${D?.club ? '<button class="link" id="cancel">Back to our stats</button>' : '<a href="/?demo" style="color:#fff">Look around with sample players</a>'}`}<p id="msg" role="status" style="margin-top:16px;font-weight:700">${esc(msg)}</p></div></section>`;
}

function draw() {
  tip.hidden = true;
  if (D.setup && !D.canEdit) { main.innerHTML = '<p class="band load">No club has been picked yet.</p>'; return; }
  if (D.setup || editing) return setup();
  if (!D.club) { top_.innerHTML = ''; main.innerHTML = `<div class="band load"><h2>EA could not be reached</h2><p>${esc(D.error)}. There are no saved stats yet, so there is nothing to show.</p><p style="margin-top:20px"><button class="go" id="refresh">Try again</button></p></div>`; return; }
  const t = who(), m = match(); drawn = path(); sections = club(); pages = m ? game(m) : t ? player(t) : sections; head();
  const now = page()[0], html = page()[1];
  main.innerHTML = t && !m ? `<div class="faces-bar"><div class="squad-top"><h2>The squad</h2><button id="starttour" class="go"><i aria-hidden="true"></i>Tour the squad</button></div><nav class="faces-row" aria-label="Players">${byGames().map(x => `<button data-tab="${esc(x.name)}" data-sub="${key(now)}" ${x.name === t ? 'aria-current="page"' : ''}><span>${pic(x.name)}</span><b>${esc(x.name)}</b></button>`).join('')}</nav></div>
  <div class="profile"><nav class="parts" aria-label="${esc(t)}">${pages.map(([l]) => button(t, key(l), l, l === now)).join('')}</nav><div>${html}</div></div>` : html;
  light();
}
// The 3D tour. It is a big download, so nothing is fetched until someone asks for it.
async function tour() {
  const c = D.club, ps = byGames().filter(m => m.games), last = D.matches[0], top = k => Math.max(...ps.map(m => m[k])), real = n => Object.entries(NAMES).find(([x]) => eq(x, n))?.[1];
  const src = document.querySelector('script[src*="app.js"]').src;
  if (!window.squadTour) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = src.replace('app.js', 'tour.js'); s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.body.append(s); });
  window.squadTour({ club: c.name, goals: c.goals || add(ps, 'goals'), line: [c.tier && (c.tier === 1 ? 'Elite Division' : `Division ${c.tier - 1}`), c.wins !== undefined && `${plural(c.wins, 'win')}, ${plural(c.ties, 'draw')}, ${c.losses} ${c.losses === 1 ? 'loss' : 'losses'}`].filter(Boolean).join('. '),
    board: last && { gf: last.gf, ga: last.ga, r: last.result, opp: last.opponent },
    players: ps.map(m => ({ name: m.name, title: title(m.name), sur: real(m.name)?.[2] || real(m.name)?.[0] || m.name, photo: D.photos[m.name], blurb: blurb(m), nums: [['games', 'games'], ['goals', 'goals'], ['assists', 'assists'], ['rating', 'rating']].map(([k, l]) => [k === 'rating' ? m[k].toFixed(1) : m[k], l, m[k] === top(k)]) })) },
  name => { const to = link(name, ''); if (preview) at = to; else location.hash = to; draw(); scrollTo(0, 0); });
}
async function load(quiet) {
  if (busy || G.saving()) return; busy = true; const old = D; if (!quiet) notice = '';
  if (D?.club && !editing && !quiet) head();
  try { D = preview || (demo ? demoData() : window.STATIC ? await window.STATIC() : await api('/api/data')); } catch (e) {
    busy = false;
    if (D?.club) { notice = window.STATIC ? 'Could not get the latest just now. Check your connection, then refresh.' : 'The page’s server is not running. Start it again, then refresh.'; return head(); }
    main.innerHTML = `<div class="band load"><p>${window.STATIC ? 'Could not load the stats. Check your connection, then reload.' : 'The page’s server did not answer. Start it again, then reload.'}</p></div>`; return;
  }
  busy = false; if (editing) return; if (old && G.saving()) D.goals = old.goals;
  const last = D.matches?.[0];
  if (old?.matches && last && !old.matches.some(m => m.id === last.id)) notice = `New result: ${D.club.name} ${last.gf}–${last.ga} ${last.opponent}.`;
  const key = d => JSON.stringify([d?.matches, d?.members, d?.error, d?.missing, d?.goals]);
  if (quiet && D.club && (key(old) === key(D) || G.hold())) head(); else draw();
}
// On the shared website: start an update on GitHub, which takes about a minute, then show what it found.
async function fetchGames() {
  if (busy) return; busy = true; notice = 'Asking EA for new games. This takes about a minute, and you can keep looking around.'; head();
  const had = D.matches[0]?.id; let problem = '';
  try { await window.STATIC.ask(); } catch (e) { problem = { refused: 'GitHub turned the request away. The update token may have expired.', failed: 'EA did not answer this time. Try again in a few minutes.', slow: 'This is taking longer than usual. Check back in a few minutes.' }[e.message] || 'Could not reach GitHub. Check your connection, then try again.'; }
  busy = false; if (problem) { notice = problem; return head(); }
  await load(true); if (D.matches[0]?.id === had) {
    const text = notice = 'No new games yet. EA can take a few minutes after the final whistle.'; head();
    setTimeout(() => { if (notice === text) { notice = ''; [...document.querySelectorAll('.note')].find(x => x.textContent === text)?.remove(); } }, 10_000);
  }
}
const shrink = async file => {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1200 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .88);
};
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab !== undefined) {
    const to = link(b.dataset.tab, b.dataset.sub), box = b.closest('.tabs,.subs,.faces-row,.parts')?.classList[0]; if (b.dataset.tab.startsWith('match-') && !match()) from = path();
    if (preview) { at = to; draw(); } else if (location.hash.slice(1) !== to) { location.hash = to; draw(); } scrollTo(0, 0); if (box) $(`.${box} [aria-current]`)?.focus({ preventScroll: true }); return; }
  if (b.dataset.share || b.id === 'sendform') {
    const m = b.dataset.share && D.matches.find(x => x.id === b.dataset.share); b.disabled = true;
    try { await X.share(m ? await X.resultCard(m) : await X.formCard(form()[0]), m ? 'result' : 'in-form', preview); } finally { b.disabled = false; } return; }
  if (b.id === 'starttour') { b.disabled = true; try { await tour(); } catch { notice = 'The tour could not load. Check your connection, then try again.'; head(); } finally { b.disabled = false; } return; }
  if (b.dataset.month || b.dataset.day !== undefined) {
    const same = b.dataset.day === calDay, next = b.classList.contains('next'), y = scrollY;
    if (b.dataset.month) { calMonth = b.dataset.month; calDay = ''; } else calDay = same ? '' : b.dataset.day;
    draw(); scrollTo(0, y);
    if (b.dataset.month) { const [back, on] = document.querySelectorAll('[data-month]'), to = next ? on : back; (to.disabled ? next ? back : on : to).focus({ preventScroll: true }); return; }
    ($(`.day[data-day="${b.dataset.day}"]`) || $('.day[data-day]'))?.focus({ preventScroll: true });
    // Bring the day's games into view when they are off the bottom of the screen.
    const list = $('#list').getBoundingClientRect(); if (calDay && list.top > innerHeight - 220) scrollBy({ top: list.top - innerHeight * .55, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    return; }
  if (G.click(b)) return;
  if (b.id === 'seal') { keep(''); const y = scrollY; draw(); scrollTo(0, y); $('.cover').focus({ preventScroll: true }); return; }
  if (b.dataset.solo !== undefined) { solo = !!b.dataset.solo; try { localStorage.solo = solo ? '1' : ''; } catch {} const y = scrollY; draw(); scrollTo(0, y); $(`[data-solo="${solo ? 1 : ''}"]`)?.focus({ preventScroll: true }); return; }
  try {
    if (b.id === 'refresh') return window.STATIC?.ask && D?.club ? fetchGames() : load();
    if (b.id === 'edit') { editing = true; const c = await api('/api/search?q=' + encodeURIComponent(D.club.name)).catch(() => []); found = c; chosen = null; return setup(); }
    if (b.id === 'cancel') { editing = false; return draw(); }
    if (b.id === 'back') { chosen = null; return setup(); }
    if (b.dataset.club) { b.disabled = true; $('#msg').textContent = 'Getting the players…'; const c = found[b.dataset.club]; members = await api('/api/roster?id=' + c.id); chosen = c; return setup(); }
    if (b.id === 'save') {
      const on = [...document.querySelectorAll('.pick input:checked')].map(i => i.value);
      if (!on.length) { $('#msg').textContent = 'Pick at least one player.'; return; }
      b.disabled = true; $('#msg').textContent = 'Getting your stats…';
      await api('/api/config', { clubId: chosen.id, clubName: chosen.name, players: on });
      chosen = null; found = []; editing = false; location.hash = ''; return load();
    }
  } catch (err) { b.disabled = false; $('#msg').textContent = err.message; }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); if (G.submit(e.target)) return; const q = $('#q').value.trim(); if (!q) return; $('#msg').textContent = 'Searching…';
  try { found = await api('/api/search?q=' + encodeURIComponent(q)); setup(found.length ? '' : 'No club found with that name. Check the spelling in game.'); } catch (err) { setup(err.message); }
  $('#q').value = q;
});
document.addEventListener('change', async e => {
  if (G.change(e.target)) return;
  if (e.target.dataset.duo) { const i = e.target.dataset.duo; X.setDuo(+i, e.target.value); $('#tape').outerHTML = X.tape(); $('#duo' + i).focus({ preventScroll: true }); return; }
  if (e.target.id !== 'photo' || !e.target.files[0]) return; const name = who();
  try { const image = await shrink(e.target.files[0]); D.photos[name] = preview ? image : (await api('/api/photo', { player: name, image })).url; notice = ''; }
  catch (err) { notice = `That photo could not be saved: ${err.message}`; }
  draw();
});
const show = e => { const c = e.target.closest?.('[data-tip]'); tip.hidden = !c; if (!c) return; tip.style.whiteSpace = 'pre-line'; tip.textContent = c.dataset.tip;
  const r = c.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight + 30) + 'px'; };
document.addEventListener('mouseover', show); document.addEventListener('focusin', show);
addEventListener('hashchange', () => { if (D && !editing && path() !== drawn) draw(); });
// While the page is open and in view, look for a new game every two minutes, and on coming back to it.
const check = () => { if (!preview && !demo && D?.club && !editing && !document.hidden) load(true); };
// A browser still holding the old front door won't have loaded goals.js yet, so that one tab waits.
G = typeof GOALS === 'undefined' ? { page: () => '', click: () => false, submit: () => false, change: () => false, hold: () => false, saving: () => false } : GOALS({ data: () => D, esc, pic, plural, shown, redraw: () => draw(), reload: () => load(true), preview });
X = EXTRAS({ data: () => D, esc, pic, plural, own, bundled, shown, eq });
setInterval(check, 120_000); document.addEventListener('visibilitychange', check);
load();
}
