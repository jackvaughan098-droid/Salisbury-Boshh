// Match reports, the gaffer's verdict, the jinx, tale of the tape and share pictures.
// Every line is built from real match stats. To add a joke, add a line to the lists below.
const EXTRAS = ({ data, esc, pic, plural, own, bundled, shown, eq }) => {
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];
  const word = n => WORDS[n] ?? String(n), times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${word(n)} times`, up = s => s[0].toUpperCase() + s.slice(1);
  const a = r => `${Math.floor(r) === 8 ? 'an' : 'a'} ${r.toFixed(1)}`;
  const join = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
  const real = name => Object.entries(NAMES).find(([x]) => eq(x, name))?.[1];
  const nick = name => real(name)?.[1] || name, sur = name => real(name)?.[2] || real(name)?.[0] || name;
  // The same match always gets the same wording.
  const pick = (list, key) => { let h = 7; for (const c of String(key)) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 13; h = Math.imul(h, 2654435761) >>> 0; return list[(h >>> 8) % list.length]; };
  const top = (ps, f) => ps.reduce((a, p) => !a || f(p) > f(a) ? p : a, null);

  function report(m) {
    const ps = m.players.map(own), us = data().club.name.split(' ').at(-1), them = m.opponent, all = m.gf + m.ga, gap = Math.abs(m.gf - m.ga);
    const say = (list, k) => pick(list.filter(Boolean), m.id + k);
    if (m.quit) return { head: say([`${us} and ${them} call it early`, `Game over before it got going`], 'h'), text: [`This one never reached full time, and it goes in the book as ${m.gf}–${m.ga}.`, 'There is not enough here for a proper report, or a proper inquest.'] };
    const s = top(ps, p => p.goals), n = s?.goals || 0, motm = ps.find(p => p.motm), best = motm || top(ps, p => p.rating), lost = top(ps.filter(p => p.more), p => p.more.lost), shy = ps.find(p => p.more && !p.tackles && !p.more.intercepts);
    const head = m.result === 'W' ? say([gap > 2 && `${us} run riot`, gap > 2 && `${them} sent home in pieces`, n > 1 && `${nick(s.name)} hits ${word(n)} as ${us} see off ${them}`, n > 2 && !m.ga && `${nick(s.name)} ${word(n)}, ${them} nil by mouth`, m.ga > 1 && `${us} win, defending still optional`, all > 7 && `${up(word(all))} goals, and we got most of them`, `${them} beaten, group chat unbearable`], 'h')
      : m.result === 'D' ? say([all > 7 && `${up(word(all))} goals, no winners, no defenders`, all > 7 && `${us} and ${them} forget what defending is`, all < 8 && `${us} and ${them} share the points and the blame`, n > 2 && `${nick(s.name)} hits ${word(n)} and still doesn’t win`], 'h')
      : say([gap > 2 && `${us} in tatters`, n > 2 && `${nick(s.name)} hits ${word(n)}, ${us} lose anyway`, gap === 1 && `So close, so ${us}`, `${them} send a thank-you card`, m.ga > 3 && `${up(word(m.ga))} go in, questions go unanswered`], 'h');
    const text = [
      m.result === 'W' ? say([`${us} beat ${them} ${m.gf}–${m.ga}, and will be mentioning it for some time.`, `It finished ${m.gf}–${m.ga} to ${us}, and ${them} can have no complaints.`, `${them} turned up. ${us} turned up more. ${m.gf}–${m.ga}.`], 'o')
        : m.result === 'D' ? say([`It ended ${m.gf}–${m.ga}, a result that pleased nobody and explained even less.`, `Nothing could separate ${us} and ${them}, except possibly some marking.`], 'o')
        : say([`${them} won it ${m.ga}–${m.gf}, and the controllers have been checked for faults.`, `${us} went down ${m.gf}–${m.ga} to ${them}. It was the lag. It’s always the lag.`, `A ${m.gf}–${m.ga} defeat to ${them}, and nobody is taking responsibility.`], 'o'),
      n ? say([`The goals: ${join([...ps].filter(p => p.goals).sort((a, b) => b.goals - a.goals).map(p => `${sur(p.name)} ${word(p.goals)}`))}.`], 'g') : 'Nobody in the squad scored, which tends to be a problem.',
      motm ? `${sur(best.name)} took player of the match with ${a(best.rating)}.` : best && `${sur(best.name)} was the best of them with ${a(best.rating)}, though player of the match went elsewhere.`,
      m.ga > 3 ? say([`${up(word(m.ga))} goals flew in at the other end. The defence has been contacted for comment.`, `The back line conceded ${word(m.ga)} and is believed to be still looking for them.`], 'd') : m.ga === 0 ? 'There was even a clean sheet, which will be framed.' : null,
      lost?.more.lost > 4 ? say([`${sur(lost.name)} gave the ball away ${times(lost.more.lost)}, in the spirit of sharing.`, `${sur(lost.name)} lost the ball ${times(lost.more.lost)} and has asked for it not to be mentioned.`], 'l') : shy && `${sur(shy.name)} got through it without a tackle or an interception.`,
    ].filter(Boolean);
    return { head, text, star: best };
  }
  const paper = (m, teaser) => {
    const r = report(m), star = r.star && shown().find(x => eq(x.name, r.star.name));
    return `<section class="paper"><div class="sheet1"><p class="mast"><b>The ${esc(data().club.name.split(' ').at(-1))} Bugle</b><span>${new Date(m.time * 1000).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</span></p>
    <div class="story${star ? '' : ' plain'}"><div><h2>${esc(r.head)}</h2><div class="cols">${r.text.map(x => `<p>${esc(x)}</p>`).join('')}</div>${teaser ? `<button class="go" data-tab="match-${esc(m.id)}" data-sub="gaffer">Read the gaffer’s verdict</button>` : ''}</div>
    ${star ? `<figure><div class="print">${pic(star.name)}</div><figcaption>${esc(sur(star.name))}, rated ${r.star.rating.toFixed(1)}</figcaption></figure>` : ''}</div></div></section>`;
  };

  // Each rule: when it applies, how badly it wants to be said, and the lines to choose from.
  const RULES = [
    [p => p.reds, 99, () => ['Sent off. Have a shower and think about what you’ve done.']],
    [(p, m) => p.goals > 2 && m.result === 'L', 95, p => [`${up(word(p.goals))} goals and we still lost. Not your fault, but I’m shouting at you anyway.`]],
    [p => p.shots > 4 && p.goals < 2, 92, p => [`${up(word(p.shots))} shots, ${word(p.goals)} ${p.goals === 1 ? 'goal' : 'goals'}. The corner flag wants an apology.`, `${up(word(p.shots))} shots for ${p.goals ? word(p.goals) : 'nothing'}. I’ve seen better finishing on a garden fence.`]],
    [p => p.goals > 2, 90, p => [`${up(word(p.goals))} goals. Match ball’s yours. Now stop talking about it.`, `${up(word(p.goals))} goals. Annoyingly, I’ve got nothing.`]],
    [p => p.more.lost > 7, 88, p => [`Lost the ball ${times(p.more.lost)}. Are you allergic to it?`, `Gave it away ${times(p.more.lost)}. Christmas is over.`]],
    [p => p.more.offside, 86, p => [`Offside ${times(p.more.offside)}. That’s ${money(p.more.offside * FINE)}. Cash only.`, `Caught offside ${times(p.more.offside)}. ${money(p.more.offside * FINE)} in the pot before you sit down.`]],
    [p => p.more.yellows, 84, () => ['Booked. For what, exactly? You never got near anyone.']],
    [p => p.more.beat > 7, 80, p => [`Beat ${word(p.more.beat)} players. Then what? THEN WHAT?`]],
    [p => !p.goals && p.shots > 1, 76, p => [`${up(word(p.shots))} shots, no goals. Glasses. Specsavers. Tomorrow.`, `${up(word(p.shots))} shots and nothing to show for it. The goal hasn’t moved.`]],
    [p => p.more.lost > 4, 70, p => [`Lost the ball ${times(p.more.lost)}. It’s round and it’s ours. Keep it.`, `Gave it away ${times(p.more.lost)}. They’ve asked if you’re free next week.`]],
    [p => !p.more.tackles && !p.more.intercepts, 66, () => ['No tackles, no interceptions. Were you even facing the right way?', 'Didn’t make a single tackle. Your kit can go straight back in the drawer.']],
    [p => p.passTries > 9 && p.passes / p.passTries < .75, 62, p => [`${Math.round(p.passes / p.passTries * 100)}% of passes found a teammate. We’re the ones in the same shirt as you.`]],
    [p => !p.goals && !p.assists, 58, () => ['No goals, no assists. Did you enjoy watching?']],
    [p => p.more.dribbles > 15, 50, p => [`${p.more.dribbles} dribbles. It’s a team game. Look it up.`]],
    [p => p.assists > 1, 46, p => [`${up(word(p.assists))} assists. Finally, somebody’s noticed there are other players.`]],
    [p => p.goals, 30, p => [`Scored ${times(p.goals)}. I’ll allow it.`, 'On the scoresheet. Don’t let it go to your head.']],
    [() => true, 1, p => [`${p.rating.toFixed(1)}. I honestly forgot you were playing.`]],
  ];
  function verdicts(m) {
    const ps = [...m.players].map(own).sort((a, b) => a.rating - b.rating), used = new Set(); if (!ps.length) return '';
    const rows = ps.map(p => {
      if (!p.more || m.quit) return [p, 0, 'Not on long enough to be blamed. Lucky.'];
      const hit = RULES.map((r, i) => [r, i]).filter(([r, i]) => r[0](p, m) && !used.has(i)).sort((a, b) => b[0][1] - a[0][1])[0] || [RULES.at(-1), -1];
      used.add(hit[1]); return [p, hit[0][1], pick(hit[0][2](p), m.id + p.name)];
    });
    // Only somebody who got a proper telling-off can have the hairdryer.
    const hair = ps.length > 1 && rows.find(r => r[1] > 46 && r[1] !== 90)?.[0];
    return `<section class="band gaffer"><h2>The gaffer’s verdict</h2><div class="says">${rows.map(([p, , line]) => `<div class="say"><span class="mini">${pic(shown().find(x => eq(x.name, p.name))?.name || p.name)}</span><div><b>${esc(nick(p.name))}${p === hair ? '<i>Hairdryer treatment</i>' : ''}</b><q>${esc(line)}</q></div></div>`).join('')}</div></section>`;
  }

  const tally = ms => ({ w: ms.filter(m => m.result === 'W').length, d: ms.filter(m => m.result === 'D').length, l: ms.filter(m => m.result === 'L').length, n: ms.length });
  function jinx() {
    const ms = data().matches, has = (m, name) => m.players.some(p => eq(p.name, name)), rate = t => t.w / t.n;
    const ps = shown().map(x => ({ name: x.name, on: tally(ms.filter(m => has(m, x.name))), off: tally(ms.filter(m => !has(m, x.name))) })).filter(x => x.on.n > 1 && x.off.n > 1).map(x => ({ ...x, diff: rate(x.on) - rate(x.off) })).sort((a, b) => a.diff - b.diff);
    const sides = {}; for (const m of ms) { const k = m.players.map(p => shown().find(x => eq(x.name, p.name))?.name || p.name).sort(); (sides[k.join('|')] ??= { k, ms: [] }).ms.push(m); }
    const rows = Object.values(sides).filter(x => x.ms.length > 1).map(x => ({ ...x, t: tally(x.ms) })).sort((a, b) => rate(b.t) - rate(a.t) || b.t.d / b.t.n - a.t.d / a.t.n || b.t.n - a.t.n);
    const bad = ps[0]?.diff < 0 && ps[0], good = ps.at(-1)?.diff > 0 && ps.at(-1); if (!bad && !good && rows.length < 2) return '';
    const card = (x, title, cls) => `<button class="omen ${cls}" data-tab="${esc(x.name)}"><span class="face">${pic(x.name)}</span><span class="what"><b>${title}</b><strong>${esc(nick(x.name))}</strong><span class="odds"><span><em>${Math.round(rate(x.on) * 100)}%</em>won with (${x.on.w} of ${x.on.n})</span><span><em>${Math.round(rate(x.off) * 100)}%</em>won without (${x.off.w} of ${x.off.n})</span></span></span></button>`;
    return `<section class="band"><h2>Who’s the jinx?</h2><div class="omens">${bad ? card(bad, 'The jinx', 'bad') : ''}${good ? card(good, 'Lucky charm', 'good') : ''}</div>
    ${rows.length > 1 ? `<h3>Results by line-up</h3><div class="sides">${rows.map(x => `<div class="side"><span class="faces">${x.k.map(n => `<span class="mini">${pic(n)}</span>`).join('')}</span><b>${esc(join(x.k.map(nick)))}</b><span class="wdl" role="img" aria-label="${x.t.w} won, ${x.t.d} drawn, ${x.t.l} lost">${[['W', x.t.w], ['D', x.t.d], ['L', x.t.l]].filter(([, v]) => v).map(([r, v]) => `<i class="${r}" style="flex:${v}">${v}</i>`).join('')}</span></div>`).join('')}</div>` : ''}
    <p class="cap2">${rows.length > 1 ? '<span class="key2"><span><i class="W"></i>Won</span><span><i class="D"></i>Drawn</span><span><i class="L"></i>Lost</span></span>' : ''}From the ${plural(ms.length, 'game')} the page has saved. It takes two games with a player and two without to be judged, so it gets fairer the more you play.</p></section>`;
  }

  // The 10p counter: every offside costs the player 10p, added up over every saved game.
  const FINE = 10, money = p => p < 100 ? `${p}p` : `£${(p / 100).toFixed(2)}`;
  function fines() {
    const ms = data().matches.filter(m => m.players.some(p => p.more?.offside !== undefined)); if (!ms.length) return '';
    const rows = shown().map(x => { const ps = ms.flatMap(m => m.players.filter(p => eq(p.name, x.name) && p.more?.offside !== undefined)); return { name: x.name, games: ps.length, n: ps.reduce((t, p) => t + p.more.offside, 0) }; }).sort((a, b) => b.n - a.n || b.games - a.games);
    const pot = rows.reduce((t, x) => t + x.n, 0) * FINE, worst = rows[0]?.n > (rows[1]?.n ?? 0) && rows[0];
    return `<section class="band tenp"><h2>The 10<span style="text-transform:none">p</span> counter</h2><div class="pot"><strong>${money(pot)}</strong><p>in the pot. Every offside costs 10p.${worst ? ` <b>${esc(nick(worst.name))}</b> ${worst.n * FINE === pot ? 'owes all of it' : 'owes the most'}.` : ''}</p></div>
    <div class="debts">${rows.map(x => `<button class="debt" data-tab="${esc(x.name)}"><span class="mini">${pic(x.name)}</span><span><b>${esc(nick(x.name))}</b><small>${!x.games ? 'Not in any saved game yet' : x.n ? `${plural(x.n, 'offside')} in ${plural(x.games, 'game')}` : `Never caught in ${plural(x.games, 'game')}`}</small></span><span class="coins" aria-hidden="true">${'<i>10</i>'.repeat(Math.min(x.n, 10))}</span><strong>${money(x.n * FINE)}</strong></button>`).join('')}</div>
    <p class="cap2">From the ${plural(ms.length, 'game')} the page has saved. EA doesn’t publish offsides. This uses a hidden counter that often misses some, so treat it as the least anyone owes.</p></section>`;
  }

  let duo = [];
  function tape() {
    const ps = shown().filter(x => x.games); if (ps.length < 2) return '';
    const find = (n, i) => ps.find(x => x.name === n) || [...ps].sort((a, b) => b.goals - a.goals)[i]; let [a, b] = [find(duo[0], 0), find(duo[1], 1)]; if (a === b) b = ps.find(x => x !== a);
    const foot = h => { const t = Math.round(h / 2.54); return `${Math.floor(t / 12)}′${t % 12}″`; }, one = x => x.toFixed(1), pc = x => x + '%';
    const rows = [['Games', x => x.games], ['Goals a game', x => x.goals / x.games, one], ['Assists a game', x => x.assists / x.games, one], ['Average rating', x => x.rating, one], ['Win rate', x => x.winRate, pc], ['Shots scored', x => x.shotPct, pc], ['Passing', x => x.passPct, pc], ['Tackles won', x => x.tacklePct, pc], ['Player of the match', x => x.motm], ['Red cards', x => x.reds, String, true]];
    let pa = 0, pb = 0; const body = rows.map(([l, f, show = String, low]) => { const x = show(f(a)), y = show(f(b)), d = (parseFloat(x) - parseFloat(y)) * (low ? -1 : 1); if (d > 0) pa++; if (d < 0) pb++; return `<div class="bout"><b class="${d > 0 ? 'won' : ''}">${x}</b><span>${l}</span><b class="${d < 0 ? 'won' : ''}">${y}</b></div>`; }).join('');
    const choose = (cur, other, i) => `<select data-duo="${i}" id="duo${i}" aria-label="Fighter ${i + 1}">${ps.filter(x => x !== other).map(x => `<option value="${esc(x.name)}" ${x === cur ? 'selected' : ''}>${esc(nick(x.name))}</option>`).join('')}</select>`;
    const ai = [a, b].find(x => bundled(x.name));
    return `<section class="band alt" id="tape"><h2>Tale of the tape</h2><div class="ring"><div class="corner"><div class="pose">${pic(a.name)}</div>${choose(a, b, 0)}</div><div class="bouts">${a.height && b.height ? `<div class="bout"><b>${foot(a.height)}</b><span>Pro’s height</span><b>${foot(b.height)}</b></div>` : ''}${body}</div><div class="corner"><div class="pose">${pic(b.name)}</div>${choose(b, a, 1)}</div></div>
    <p class="ruling">${pa === pb ? `A ${pa}–${pb} draw. Rematch.` : `<b>${esc(nick((pa > pb ? a : b).name))}</b> wins it ${Math.max(pa, pb)}–${Math.min(pa, pb)}${Math.abs(pa - pb) > 4 ? '. Somebody throw in the towel.' : ' on points.'}`}</p>${ai ? `<p class="cap2">${esc(nick(ai.name))}’s season numbers include the AI players.</p>` : ''}</section>`;
  }

  // Share pictures: 1080 by 1350, drawn in the browser.
  const F = (px, w = 800) => `italic ${w} ${px}px "Barlow Condensed","Arial Narrow",sans-serif`;
  const load = name => new Promise(done => { const src = data().photos[name], i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); if (src) i.src = src; else done(null); });
  const slant = (c, x, y, w, h, s) => { c.beginPath(); c.moveTo(x + s, y); c.lineTo(x + w, y); c.lineTo(x + w - s, y + h); c.lineTo(x, y + h); c.closePath(); };
  const photo = (c, img, x, y, w, h, s) => { c.save(); slant(c, x, y, w, h, s); c.clip(); c.fillStyle = '#5b22d6'; c.fillRect(x, y, w, h); if (img) { const k = Math.max(w / img.width, h / img.height), iw = img.width * k, ih = img.height * k; c.drawImage(img, x + (w - iw) / 2, y + (h - ih) * .15, iw, ih); } c.restore(); };
  const fit = (c, text, max, px, min = 40) => { do c.font = F(px); while (c.measureText(text).width > max && (px -= 4) > min); return px; };
  const wrap = (c, text, max) => { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? `${line} ${w}` : w; if (line && c.measureText(t).width > max) { out.push(line); line = w; } else line = t; } return [...out, line]; };
  const base = () => { const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d'); c.fillStyle = '#110627'; c.fillRect(0, 0, 1080, 1350); return [cv, c]; };
  const ready = () => Promise.all([document.fonts.load(F(80)), document.fonts.load(F(80, 700))]).catch(() => {});
  async function resultCard(m) {
    await ready(); const [cv, c] = base(), poly = (col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
    poly('#29105f', [560, 0], [1080, 0], [1080, 800], [250, 1350]); poly('#5b22d6', [760, 0], [1080, 0], [1080, 480], [540, 1350], [370, 1350]); poly('#c6f72f', [985, 0], [1015, 0], [672, 1350], [642, 1350]);
    c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; fit(c, data().club.name.toUpperCase(), 940, 120); c.fillText(data().club.name.toUpperCase(), 66, 158);
    c.fillStyle = '#c6f72f'; fit(c, `${m.gf}–${m.ga}`, 900, 420); c.fillText(`${m.gf}–${m.ga}`, 50, 490);
    c.fillStyle = '#fff'; fit(c, m.opponent.toUpperCase(), 940, 84); c.fillText(m.opponent.toUpperCase(), 66, 590);
    const r = report(m), ps = m.players.map(own).sort((a, b) => b.rating - a.rating).slice(0, 5), imgs = await Promise.all(ps.map(p => load(shown().find(x => eq(x.name, p.name))?.name)));
    let px = 62, ls; do { c.font = F(px, 700); ls = wrap(c, r.head, 860); } while (ls.length > 2 && (px -= 4) > 34);
    const bh = ls.length * px * 1.05 + 44; c.fillStyle = '#fff'; slant(c, 40, 636, 980, bh, 26); c.fill(); c.fillStyle = '#110627'; ls.forEach((l, i) => c.fillText(l, 90, 636 + 24 + px * .86 + i * px * 1.05));
    const y = 636 + bh + 40, h = 1262 - y, w = Math.min(330, (1000 + 26 * (ps.length - 1)) / ps.length);
    ps.forEach((p, i) => { const x = 40 + i * (w - 26); photo(c, imgs[i], x, y, w, h, 40); c.save(); slant(c, x, y, w, h, 40); c.clip(); poly('#0b0319', [x, y + h - 116], [x + w, y + h - 146], [x + w, y + h], [x, y + h]); c.fillStyle = '#fff'; const name = nick(p.name).toUpperCase(); fit(c, name, w - 76, 42, 18); c.fillText(name, x + 22, y + h - 72); c.fillStyle = '#c6f72f'; c.font = F(44); c.fillText(`${p.rating.toFixed(1)}`, x + 18, y + h - 20); c.restore(); });
    c.fillStyle = '#c4b2f5'; c.font = F(32, 700); c.fillText(new Date(m.time * 1000).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), 66, 1316);
    return cv;
  }
  async function formCard(f) {
    await ready(); const [cv, c] = base(), img = await load(f.name), box = [310, 250, 460, 560]; c.fillStyle = '#0b0319'; c.fillRect(0, 0, 1080, 1350); photo(c, img, ...box, 58);
    const gl = document.createElement('canvas'), k = .5; gl.width = 1080 * k; gl.height = 1350 * k; const draw = flames(gl);
    // The flames are drawn at half size, so they come out broad enough for the bigger photo.
    if (draw) { const z = 1.3; draw({ k: k * z, size: [1080 / z, 1350 / z], box: box.map(v => v / z), time: 41.3, base: .16, card: 1, flash: 0 }); c.drawImage(gl, 0, 0, 1080, 1350); }
    c.textAlign = 'center'; c.shadowColor = '#0b0319'; c.shadowBlur = 26; c.fillStyle = '#c6f72f'; c.font = F(58, 700); c.fillText('In-form player', 540, 930);
    c.fillStyle = '#fff'; const name = nick(f.name).toUpperCase(); fit(c, name, 980, 168); c.fillText(name, 540, 1066);
    [[f.goals, f.goals === 1 ? 'goal' : 'goals'], [f.assists, f.assists === 1 ? 'assist' : 'assists'], [f.rating.toFixed(1), 'rating']].forEach(([v, l], i) => { const x = 250 + i * 290; c.fillStyle = '#c6f72f'; c.font = F(132); c.fillText(v, x, 1198); c.fillStyle = '#fff'; c.font = F(40, 700); c.fillText(l, x, 1242); });
    c.fillStyle = '#fff'; c.font = F(34, 700); c.fillText(`${data().club.name}, last ${f.games.length} games`, 540, 1318); return cv;
  }
  async function share(cv, name, preview) {
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')), file = new File([blob], name + '.png', { type: 'image/png' }), url = preview ? cv.toDataURL('image/png') : URL.createObjectURL(blob);
    document.querySelector('#share')?.remove(); const d = document.createElement('dialog'), can = !preview && navigator.canShare?.({ files: [file] }); d.id = 'share'; d.setAttribute('aria-label', 'Share picture');
    d.innerHTML = `<img alt="Picture to share"><div class="acts">${can ? '<button class="go" data-do="send">Share</button>' : ''}${preview ? '' : '<button data-do="save">Save picture</button>'}<button data-do="shut">Close</button></div><p>${preview ? 'In this preview, press and hold the picture (or right-click it) to save it.' : 'Or press and hold the picture to copy it.'}</p>`;
    d.querySelector('img').src = url; document.body.append(d); d.showModal(); d.addEventListener('close', () => { if (!preview) URL.revokeObjectURL(url); d.remove(); });
    d.addEventListener('click', async e => { const a = e.target.dataset?.do; if (a === 'shut' || e.target === d) d.close(); if (a === 'send') navigator.share({ files: [file] }).catch(() => {}); if (a === 'save') { const l = document.createElement('a'); l.href = url; l.download = file.name; l.click(); } });
  }
  return { report, paper, verdicts, jinx, fines, tape, setDuo: (i, v) => { const now = ['duo0', 'duo1'].map(x => document.getElementById(x)?.value); now[i] = v; duo = now; }, resultCard, formCard, share };
};
