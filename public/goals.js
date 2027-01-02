// Goal of the month: paste a link to a clip, then vote for as many as you like.
// The rules in CLIPS run twice: on the page, and again on GitHub before anything is saved.
const CLIPS = (() => {
  const month = t => new Date(t).toISOString().slice(0, 7), next = m => { const [y, n] = m.split('-').map(Number); return new Date(Date.UTC(y, n, 1)); };
  // Voting stays open for three days after the month ends, for goals scored on the last night.
  const closes = m => +next(m) + 3 * 864e5, open = (m, now) => now < closes(m);
  function parse(text) {
    let u; try { u = new URL(/^https?:\/\//i.test(text.trim()) ? text.trim() : 'https://' + text.trim()); } catch { return null; }
    const host = u.hostname.toLowerCase().replace(/^(www|m)\./, ''), path = u.pathname.split('/').filter(Boolean);
    if (host === 'youtu.be' || host === 'youtube.com') {
      const id = host === 'youtu.be' ? path[0] : ['shorts', 'embed', 'live'].includes(path[0]) ? path[1] : path[0] === 'watch' ? u.searchParams.get('v') : '';
      return /^[\w-]{11}$/.test(id || '') ? { site: 'YouTube', url: 'https://youtu.be/' + id, embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`, poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } : null;
    }
    if (host === 'streamable.com') { const id = path.at(-1); return /^[a-z0-9]{3,12}$/i.test(id || '') ? { site: 'Streamable', url: 'https://streamable.com/' + id, embed: `https://streamable.com/e/${id}?autoplay=1` } : null; }
    const other = { 'medal.tv': 'Medal', 'xbox.com': 'Xbox' }[host];
    return other && path.length && u.href.length < 300 ? { site: other, url: 'https://' + u.host + u.pathname } : null;
  }
  // Votes are kept per clip: { clip: { name: clip } }. The first version kept one per person per month.
  function tidy(goals) {
    for (const k of Object.keys(goals.votes)) if (/^\d{4}-\d\d$/.test(k)) { for (const [n, id] of Object.entries(goals.votes[k])) (goals.votes[id] ??= {})[n] = id; delete goals.votes[k]; }
    return goals;
  }
  // Returns what is wrong, or nothing once the change is made.
  function apply(goals, p, names, now) {
    const known = n => names.includes(n); tidy(goals);
    if (p?.act === 'views') { for (const [id, n] of Object.entries(p.views || {})) if (goals.clips.some(c => c.id === id)) (goals.views ??= {})[id] = (goals.views[id] || 0) + Math.min(Math.max(Math.round(+n) || 0, 0), 10); return; }
    if (!p || !known(p.by)) return 'Say who you are first.';
    if (p.act === 'add') {
      if (goals.clips.some(c => c.id === p.id)) return; const c = parse(String(p.url || '')), m = month(now);
      if (!c) return 'That link won’t work. Use one from YouTube, Streamable, Medal or Xbox.';
      if (!/^[a-z0-9]{12}$/.test(p.id) || !known(p.who)) return 'Pick who scored it.';
      if (goals.clips.some(x => x.month === m && x.url === c.url)) return 'That clip is already in this month.';
      if (goals.clips.filter(x => x.month === m && x.by === p.by).length >= 10) return 'That’s ten clips from you this month. Leave some for the others.';
      goals.clips.push({ id: p.id, url: c.url, who: p.who, by: p.by, title: String(p.title || '').trim().slice(0, 60), month: m, at: now }); return;
    }
    const c = goals.clips.find(x => x.id === (p.clip || '')); if (!c) return 'That clip has gone.';
    if (!open(c.month, now)) return 'Voting has closed for that month.';
    if (p.act === 'vote') { if (p.on === false) delete goals.votes[c.id]?.[p.by]; else (goals.votes[c.id] ??= {})[p.by] = c.id; return; }
    if (p.act === 'remove') {
      if (c.by !== p.by) return 'Only the person who added a clip can remove it.';
      goals.clips = goals.clips.filter(x => x !== c); delete goals.votes[c.id]; delete goals.views?.[c.id]; return;
    }
    return 'That didn’t make sense.';
  }
  const votes = (goals, c) => Object.keys(goals.votes[c.id] || {});
  const ranked = (goals, m) => tidy(goals).clips.filter(c => c.month === m).map(c => ({ ...c, votes: votes(goals, c), views: goals.views?.[c.id] || 0 })).sort((a, b) => b.votes.length - a.votes.length || a.at - b.at);
  return { parse, apply, month, open, closes, ranked };
})();
if (typeof module === 'object') module.exports = CLIPS;

const GOALS = ({ data, esc, pic, plural, shown, redraw, reload, preview }) => {
  const names = () => shown().map(x => x.name), goals = () => data().goals ||= { clips: [], votes: {} };
  const nick = n => Object.entries(NAMES).find(([x]) => x.toLowerCase() === n.toLowerCase())?.[1]?.[1] || n;
  const title = m => new Date(m + '-15T12:00:00Z').toLocaleDateString([], { month: 'long', year: 'numeric' });
  let me = ''; try { me = localStorage.me || ''; } catch {} if (preview) me = '';
  let msg = '', draft = {}, playing = '', sure = '', asking = '', sending = 0, failed = false;
  const can = () => preview || !!window.STATIC?.post, who = () => names().includes(me) ? me : '';
  const pickName = (id, label, now) => `<label>${label}<select id="${id}" required><option value="">Pick a name</option>${names().map(n => `<option value="${esc(n)}" ${n === now ? 'selected' : ''}>${esc(nick(n) === n ? n : `${nick(n)} (${n})`)}</option>`).join('')}</select></label>`;

  function card(c, i, all, live) {
    const v = CLIPS.parse(c.url), top = c.votes.length && c.votes.length === all[0].votes.length, mine = c.votes.includes(who()); if (!v) return '';
    const name = c.title || `${nick(c.who)}’s goal`;
    const screen = playing === c.id && v.embed ? `<iframe src="${esc(v.embed)}" title="${esc(name)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
      : v.embed ? `<button class="play" data-play="${c.id}" aria-label="Play ${esc(name)}">${v.poster ? `<img src="${v.poster}" alt="" loading="lazy" referrerpolicy="no-referrer">` : pic(c.who)}<i></i></button>`
      : `<a class="play" data-seen="${c.id}" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${esc(name)} on ${v.site}">${pic(c.who)}<i></i><span>Opens on ${v.site}</span></a>`;
    return `<article class="clip${top ? ' top' : ''}"><div class="screen">${screen}</div><div class="what"><h3>${esc(name)}</h3><p>Scored by <b>${esc(nick(c.who))}</b>${c.by !== c.who ? `, added by ${esc(nick(c.by))}` : ''}</p><p class="views">${plural(c.views, 'view')}</p>
      <div class="vote"><strong>${c.votes.length}</strong><span>${c.votes.length === 1 ? 'vote' : 'votes'}${c.votes.length ? `<small>${c.votes.map(n => esc(nick(n))).join(', ')}</small>` : ''}</span>
      ${live && can() ? `<button class="${mine ? 'done' : 'go'}" data-vote="${c.id}" aria-pressed="${mine}">${mine ? 'Voted' : 'Vote'}</button>` : ''}</div>
      ${live && asking === c.id ? `<div class="askme"><p>Who are you? You’ll only be asked once.</p>${names().map(n => `<button data-iam="${esc(n)}">${esc(nick(n))}</button>`).join('')}</div>` : ''}
      ${live && can() && c.by === who() ? `<button class="link" data-remove="${c.id}">${sure === c.id ? 'Tap again to remove it' : 'Remove this clip'}</button>` : ''}</div></article>`;
  }
  function page() {
    if (!can() && !goals().clips.length) return '';
    const now = Date.now(), cur = CLIPS.month(now), months = [...new Set([cur, ...goals().clips.map(c => c.month)])].sort().reverse(), live = months.filter(m => CLIPS.open(m, now)), past = months.filter(m => !live.includes(m));
    const day = t => new Date(t - 864e5).toLocaleDateString([], { day: 'numeric', month: 'long', timeZone: 'UTC' });
    const open = live.map(m => { const cs = CLIPS.ranked(goals(), m); return `<h3 class="month">${title(m)}<small>Voting closes at the end of ${day(CLIPS.closes(m))}</small></h3>${cs.length ? `<div class="clips">${cs.map((c, i) => card(c, i, cs, true)).join('')}</div>` : '<p class="none">No goals in yet. Be the first to show off.</p>'}`; }).join('');
    const won = past.map(m => { const cs = CLIPS.ranked(goals(), m), best = cs.filter(c => c.votes.length && c.votes.length === cs[0].votes.length); return best.length ? `<h3 class="month">${title(m)}<small>${best.length > 1 ? 'Shared between ' + best.length : `Won with ${plural(best[0].votes.length, 'vote')}`}</small></h3><div class="clips">${best.map((c, i) => card(c, i, best, false)).join('')}</div>` : ''; }).join('');
    return `<section class="band gotm"><h2>Goal of the month</h2><p class="lede">Vote for every goal you like. Most votes wins the month.${who() ? ` <span>You’re voting as <b>${esc(nick(who()))}</b>.</span> <button class="link" data-notme="1">Not you?</button>` : ''}</p><p class="say" role="status">${esc(msg)}</p>${open}</section>
    ${can() ? `<section class="band alt"><h2>Add a goal</h2><form id="addgoal" autocomplete="off">${who() ? '' : pickName('me', 'Who are you?', '')}<label>Link to the clip<input id="clipurl" type="text" inputmode="url" autocapitalize="none" spellcheck="false" placeholder="youtube.com/shorts/…" value="${esc(draft.url || '')}" required></label>${pickName('scorer', 'Who scored?', draft.who)}<label>What happened? (optional)<input id="cliptitle" type="text" maxlength="60" placeholder="Worldie from the halfway line" value="${esc(draft.title || '')}"></label><button class="go">Add this goal</button></form>
    <details class="how"><summary>How do I get a link?</summary><ol><li>Save the goal on your console or PC. On Xbox it then shows up in the Xbox app on your phone, under Captures, where you can download it.</li><li>Upload it to YouTube and set it to <b>Unlisted</b>, so only people with the link can see it.</li><li>Copy the link and paste it here.</li></ol><p>Streamable works too, but its free clips are deleted after 90 days. Medal and Xbox links open in a new tab.</p></details></section>` : ''}
    ${won ? `<section class="band gotm"><h2>Past winners</h2>${won}</section>` : ''}`;
  }

  // Show the change straight away, then save it. If it can't be saved, go back to what is really there.
  function send(p, done) {
    const wrong = CLIPS.apply(goals(), p, names(), Date.now()); if (wrong) { msg = wrong; return false; }
    if (preview) { msg = done + ' (Only in this preview.)'; return true; }
    msg = 'Saving for everyone. This takes about half a minute.'; sending++;
    window.STATIC.post(p).catch(() => { failed = true; if (p.act === 'add') draft = { url: p.url, who: p.who, title: p.title }; }).then(async () => {
      if (--sending) return; const bad = failed; failed = false; msg = bad ? 'That didn’t save. Check your connection, then try again.' : done;
      if (bad) { const d = draft; await reload(); draft = d; } refresh(bad);
    });
    return true;
  }
  const typed = () => { const v = id => document.getElementById(id)?.value || ''; if (document.getElementById('addgoal')) draft = { url: v('clipurl'), who: v('scorer'), title: v('cliptitle') }; };
  const refresh = keep => { const box = document.querySelector('.gotm'); if (!box) return; if (keep !== true) typed(); const y = scrollY, f = document.activeElement, id = f?.id, key = f?.dataset?.vote; redraw(); scrollTo(0, y); (id ? document.getElementById(id) : key && document.querySelector(`[data-vote="${key}"]`))?.focus({ preventScroll: true }); };
  // A view counts when somebody presses play, once per clip each time they open the page. They are sent together,
  // a little after the last press or as the page is closed, so watching five clips isn't five updates.
  const watched = new Set(); let unsent = {}, timer;
  const flush = () => { clearTimeout(timer); const views = unsent; unsent = {}; if (Object.keys(views).length) window.STATIC?.post?.({ act: 'views', views }).catch(() => {}); };
  const saw = id => { if (preview || !window.STATIC?.post || watched.has(id)) return; watched.add(id); CLIPS.apply(goals(), { act: 'views', views: { [id]: 1 } }, names(), Date.now()); unsent[id] = 1; clearTimeout(timer); timer = setTimeout(flush, 12_000); };
  document.addEventListener('click', e => { const a = e.target.closest?.('a[data-seen]'); if (a) saw(a.dataset.seen); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  const iam = n => { me = n; msg = ''; try { if (!preview) localStorage.me = n; } catch {} };
  const vote4 = (id, on) => send({ act: 'vote', clip: id, by: who(), on }, on ? 'Your vote is in.' : 'Vote taken back.');
  function click(b) {
    const { play, vote, remove, iam: name, notme } = b.dataset; if (!play && !vote && !remove && !name && !notme) return false;
    if (play) { playing = play; saw(play); refresh(); return true; }
    if (notme) { iam(''); asking = ''; }
    else if (name) { const id = asking; iam(name); asking = ''; if (id && !CLIPS.ranked(goals(), goals().clips.find(c => c.id === id)?.month).find(c => c.id === id)?.votes.includes(name)) vote4(id, true); }
    else if (vote) { if (who()) vote4(vote, b.getAttribute('aria-pressed') !== 'true'); else asking = asking === vote ? '' : vote; }
    else if (sure !== remove) { sure = remove; } else { sure = ''; send({ act: 'remove', clip: remove, by: who() }, 'Clip removed.'); }
    refresh(); return true;
  }
  function submit(form) {
    if (form.id !== 'addgoal') return false; typed(); if (!who()) iam(document.getElementById('me')?.value || '');
    const id = [...crypto.getRandomValues(new Uint8Array(12))].map(x => (x % 36).toString(36)).join('');
    if (send({ act: 'add', id, ...draft, by: who() }, 'Your goal is in. Tell the boys to vote.')) { draft = {}; for (const i of form.querySelectorAll('input,select')) i.value = ''; }
    refresh(); document.querySelector('.say')?.scrollIntoView({ block: 'center' }); return true;
  }
  const change = e => { if (e.id !== 'me') return false; return true; };
  // Don't swap the page out from under a playing clip, a half-typed link or a save.
  const hold = () => { if (sending) return true; typed(); return !!document.querySelector('.gotm') && (!!playing || !!(draft.url || draft.title)); };
  addEventListener('hashchange', () => { playing = sure = ''; });
  return { page, click, submit, change, hold, saving: () => sending > 0 };
};
