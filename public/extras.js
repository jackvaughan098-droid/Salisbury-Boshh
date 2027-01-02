// Match reports, the gaffer's verdict, the jinx, tale of the tape and share pictures.
// Every line is built from real match stats.
// The Bugle's phrase book. To add a joke, add a line to the right list: the page picks it up by itself.
// A line isn't used again until every other line that fits has had a go. Blanks the page fills in:
//   {us} {them} the teams   {score} our goals first   {rev} theirs first   {gf} {ga} goals in words   {all} both added up
//   {p} surname   {nick} nickname   {n} the number, in words   {x} the number, in figures   {list} all the scorers   {u} {t} players on each side
// A capital first letter in a blank, like {N}, starts a sentence.
const PHRASES = {
  head: {
    win: ['{them} beaten, group chat unbearable', '{us} win, nobody more surprised than {us}', 'Three points, zero humility', '{them} dispatched, tea still warm', '{us} do a football', 'Somebody tell {them} it’s over', '{us} remember which way to kick', 'Scenes, limbs, {score}', '{them} add {us} to the block list', 'Competence spotted at {us}', 'Win for {us}, bragging until Thursday', '{us} get the job done, loudly'],
    winBig: ['{us} run riot', '{them} sent home in pieces', '{them} filleted', 'It was a mercy when the whistle went', '{us} show no manners at all', 'Someone check on {them}', '{them} last seen heading for the car park', 'Bully ball: {score}'],
    winClose: ['{us} squeak it', 'One goal in it, ten years off our lives', '{us} win by a whisker and a prayer', 'Nails bitten, points banked', '{them} edged out, hearts restarted', 'Just about, sort of, {us}'],
    winLeaky: ['{us} win, defending still optional', 'Attack wins, defence sends apologies', '{us} win despite {us}', 'Score one more than them: the whole tactic', 'Points in the bag, back line in the bin'],
    winClean: ['{them} nil by mouth', 'Clean sheet! Frame it! Frame it!', '{us} defend, historians summoned', '{them} draw a blank, {us} draw a crowd', 'Nothing gets past {us}, for once'],
    winOut: ['{U} against {t}, and {us} still win', 'Outnumbered, not outboshed', '{them} bring {t}, lose to {u}', 'Bring more mates next time, {them}', '{U} of us was plenty', 'Fewer men, more goals'],
    winFest: ['{All} goals, and we got most of them', '{All} goals and a win: bring a calculator', 'Basketball score, football points'],
    hatWin: ['{nick} hits {n} as {us} see off {them}', '{nick} {n}, {them} undone', '{nick} takes the match ball, and the mickey', '{N} for {nick}, and we’ll never hear the end of it', '{them} meet {nick}, wish they hadn’t', 'The {nick} show: {n} goals, no refunds'],
    draw: ['{us} and {them} share the points and the blame', 'Honours even, standards low', 'A draw, like kissing your nan', 'Nobody wins, everybody moans', '{us} neither here nor there', 'One point, two sulking teams', '{score}: a result for the neutrals', '{us} park the bus halfway'],
    drawFest: ['{All} goals, no winners, no defenders', '{us} and {them} forget what defending is', '{All} goals and nothing settled', 'Goals everywhere, sense nowhere', 'Defences on strike in {score} thriller', 'Absolute carnage ends level'],
    drawNil: ['Nil–nil. You missed nothing', 'Goalless, and somehow longer than usual', 'Both teams forget the point of football'],
    drawOut: ['{U} hold off {t}', 'Short-handed {us} refuse to lose', '{them} can’t beat {u} men with {t}', 'A moral victory, and we’re counting it'],
    hatDraw: ['{nick} hits {n} and still doesn’t win', '{N} from {nick}, one point from everyone else', '{nick} carries, {us} wobble'],
    loss: ['{them} send a thank-you card', '{us} generous to a fault', 'Defeat, blamed on the lag', '{us} find a new way to lose', 'Nothing to see here, says everyone at {us}', 'Controllers inspected after {rev} defeat', '{them} win, {us} demand a recount', 'Not our day, not our month', '{us} lose the match, and the plot', 'Points donated to {them}', 'Inquest opens at {us}', '{us} blame sun, moon and broadband'],
    lossBig: ['{us} in tatters', 'Make it stop', '{us} put through the mincer', '{them} help themselves', 'We don’t talk about this one', '{us} flattened, dignity missing', 'Officially a hiding'],
    lossClose: ['So close, so {us}', 'One goal short, as per', 'Nearly! But no', '{us} almost competent', 'The width of a toe, the story of our lives', 'Robbed, say robbers'],
    lossLeaky: ['{Ga} go in, questions go unanswered', '{us} defence listed as missing', '{Ga} conceded, {ga} different people blamed', 'Back line opens to the public', 'Revolving door fitted in {us} defence'],
    lossNil: ['{us} fire blanks', 'Goals wanted, apply within', '{us} still looking for the net'],
    lossOut: ['{T} of them, {u} of us, you do the maths', '{them} need {t} to beat {u}', 'Outnumbered {us} go down swinging', 'Hardly a fair fight', '{u} v {t}: call the authorities'],
    hatLoss: ['{nick} hits {n}, {us} lose anyway', '{N} goals from {nick}, no help from anyone', 'Somebody give {nick} some team-mates', '{nick} scores {n}, asks for a transfer'],
    quit: ['{us} and {them} call it early', 'Game over before it got going', 'Somebody had their tea ready', 'Match abandoned, dignity too', 'Rage quit or router? You decide', 'That’s all, folks, apparently'],
  },
  open: {
    win: ['{us} beat {them} {score}, and will be mentioning it for some time.', 'It finished {score} to {us}, and {them} can have no complaints.', '{them} turned up. {us} turned up more. {score}.', 'File this one under “told you so”: {us} {gf}, {them} {ga}.', 'A {score} win over {them}, and the lap of honour is still going.', 'For reasons scientists are still studying, {us} beat {them} {score}.', '{score} to the good guys. {them} were, legally speaking, the other team.', '{them} came looking for three points and left with a {rev} defeat.', 'Against the form book, the odds and common sense, {us} won {score}.', 'The record will show {us} {gf}, {them} {ga}. The record will be laminated.', '{us} saw off {them} {score} and celebrated like it was Wembley.', 'There were doubts. There are always doubts. But it ended {score} to {us}.'],
    winBig: ['{them} were taken apart {score}, and the instructions for putting them back are lost.', '{score}. At some point it stopped being a match and became a hobby.', 'It ended {score}, and {them} have asked for the footage to be destroyed.', '{us} won {score} and could have sold tickets for an encore.'],
    winClose: ['{us} edged it {score}, with several people watching through their fingers.', 'A single goal separated them, and for once it was ours: {score}.', '{us} clung on for {score} like a cat on a curtain.', 'It was {score}, it was horrible, and it still counts.'],
    winOut: ['{them} had {t} players. {us} had {u} and a grudge. It finished {score}.', 'With {u} against {t}, {us} had no right to win {score}. They did it anyway.', '{U} v {t} sounds unfair, and it was, on {them}: {score}.'],
    draw: ['It ended {score}, a result that pleased nobody and explained even less.', 'Nothing could separate {us} and {them}, except possibly some marking.', '{us} and {them} finished {score} and agreed never to speak of it.', 'A {score} draw, which is a win if you squint and a loss if you don’t.', 'After all that running about, {score}. Everyone could have stayed in.', '{score}, and both sides left convinced they’d been robbed.', 'The points were shared {score}, along with most of the responsibility.', '{us} took a point off {them} at {score}, or dropped two, depending who you ask.'],
    drawFest: ['{All} goals, no winner, and not one defender willing to be named.', 'It finished {score}, which is less a football score than a cry for help.', 'At {score}, somebody should have checked whether the keepers were plugged in.'],
    drawOut: ['{U} against {t}, and {them} still couldn’t finish the job: {score}.', '{them} had {t} players and needed every one of them to scrape a {score} draw.', 'Outnumbered {t} to {u}, {us} dug in for {score} and will be dining out on it.'],
    loss: ['{them} won it {rev}, and the controllers have been checked for faults.', '{us} went down {score} to {them}. It was the lag. It’s always the lag.', 'A {score} defeat to {them}, and nobody is taking responsibility.', '{them} took it {rev}. Witnesses describe the scenes as “avoidable”.', 'It finished {rev} to {them}, and the group chat went very quiet.', '{us} lost {score}, but the kit looked nice.', '{rev} to {them}. On another day we’d have lost by a slightly different score.', '{them} won {rev}, and {us} would like to speak to the manager.', 'There were positives to take from this {score} defeat. We’ll let you know when we find them.', 'The plan was sound. The football was not. {them} won {rev}.', 'A {rev} win for {them}, who were very polite about it, which made it worse.', '{us} fell to {them} {rev}, and then fell out with each other.'],
    lossBig: ['{them} won {rev}, and it wasn’t as close as that sounds.', 'It was {rev}. If you missed it, lucky you.', '{us} were beaten {rev} and may need to be identified by dental records.', '{them} ran out {rev} winners. {us} just ran out.'],
    lossClose: ['One goal. That was all. {them} took it {rev} and the kettle took a kicking.', 'It finished {rev}, close enough to hurt and not close enough to matter.', '{them} nicked it {rev}, and “nicked” is the word going to the police.', 'Beaten {rev} by the odd goal, and some of our goals are very odd.'],
    lossOut: ['{them} fielded {t} against our {u} and still made it look like work: {rev}.', 'It took {t} of them to beat {u} of us {rev}, so who really won? Them. They did.', 'Sent out {u} against {t}, {us} lost {rev} and have written to their MP.'],
    quit: ['This one never reached full time, and it goes in the book as {score}.', 'It stopped at {score}, when somebody decided they’d had enough.', 'The final whistle came early, possibly from a power switch, at {score}.', 'Officially {score}. Unofficially, somebody flounced.'],
  },
  goals: {
    many: ['The goals: {list}.', 'On the scoresheet: {list}.', 'Names for the trophy cabinet: {list}.', 'Take a bow: {list}.', 'The damage was done by {list}.', 'For the record, and for the group chat: {list}.', 'Credit where it’s grudgingly due: {list}.', 'The scorers, in order of smugness: {list}.', 'Doing the actual work: {list}.', 'Who scored? Glad you asked: {list}.'],
    solo: ['All {n} came from {p}, who has mentioned it {n} times already.', '{p} scored all {n}. The rest brought snacks.', '{P} got all {n} and is now walking differently.', 'Every goal was {p}’s. {N} of them. It’s exhausting.', 'The scoresheet reads {p}, {n} times, and then nobody else at all.', '{N} goals, one scorer, {p}, zero chance of a quiet evening.'],
    one: ['{p} got the only goal we managed.', 'Our lone goal came from {p}, who looked as surprised as anyone.', '{p} scored. Nobody else felt the need.', 'One goal for us, credited to {p} after no appeals.'],
    some: ['{p} got {n} of our {gf}. The rest weren’t down to any of us.', 'Of the {gf} we scored, {n} came from {p} and the rest just sort of happened.', '{N} of the {gf} belonged to {p}. What’s left is being claimed by everybody.', '{p} supplied {n}. Thank the computer for the rest.'],
    none: ['Nobody in the squad scored, which tends to be a problem.', 'None of the squad found the net. It was the white thing at the end.', 'The scorers: a blank space, tastefully presented.', 'Goals from the squad: none. Excuses: several.'],
  },
  star: {
    motm: ['{p} took player of the match with {r}.', 'Player of the match went to {p} on {r}. A speech was attempted.', '{p} was player of the match with {r}, and has told people who don’t play.', 'The award went to {p}, rated {x}, who will be insufferable.', '{p} picked up player of the match. {X}, if you’re asking, and {p} hopes you are.', 'Best on the pitch was {p} with {r}. Officially. It’s on the screen and everything.', '{P} walked off with player of the match and {r}, humming.', 'Player of the match: {p}, {x}. The mantelpiece has been cleared.'],
    best: ['{p} was the best of them with {r}, though player of the match went elsewhere.', '{p} led the squad on {x}. The actual award went to somebody else, and we’ve moved on.', 'Top of our class was {p} with {r}, which is a bit like winning a raffle.', '{p} had the highest rating in the squad at {x}, and has screenshotted it.', 'No player of the match for us, but {p} managed {r} and a shrug.', 'The least blameworthy was {p}, on {x}.', 'If anyone escapes with credit it’s {p}, rated {x}.', '{p} topped our ratings with {r}. Player of the match was robbed, or at least elsewhere.'],
  },
  colour: {
    leaky: ['{Ga} goals flew in at the other end. The defence has been contacted for comment.', 'The back line conceded {ga} and is believed to be still looking for them.', '{Ga} conceded. Our defending was more of a suggestion.', 'We let in {ga}, in keeping with the club’s open-door policy.', 'At the back, {ga} went in. Nobody has come forward.', 'The defence gave up {ga} goals and, by the end, hope.', '{them} helped themselves to {ga}, as you would at a buffet.', '{Ga} against. The goal net has asked for overtime.'],
    clean: ['There was even a clean sheet, which will be framed.', 'A clean sheet, too. Check the date, we may need a plaque.', 'Nothing conceded at the back, and nobody can explain it.', 'The defence kept a clean sheet and immediately asked for a pay rise.', 'Zero conceded. The keeper has been tested for witchcraft.'],
    loser: ['{p} gave the ball away {times}, in the spirit of sharing.', '{p} lost the ball {times} and has asked for it not to be mentioned.', '{p} gave up possession {times} without so much as a struggle.', '{Times}, {p} had the ball. {Times}, {p} then did not.', 'Anyone finding a football should return it to {p}, who lost it {times}.', '{p} mislaid the ball {times}, and that’s before we get to the car keys.', 'The ball left {p} {times} without saying goodbye.', '{p} coughed it up {times}. Somebody fetch a lozenge.', 'Giveaways: {n}. Sponsor: {p}.'],
    shy: ['{p} got through it without a tackle or an interception.', '{p} made no tackles and no interceptions, and the kit won’t need a wash.', 'Defensively, {p} was there in spirit.', 'Tackles by {p}: none. Interceptions: also none. Vibes: fine.', '{p} respected {them}’s personal space throughout.', '{p} treated defending as somebody else’s department.'],
    waste: ['{p} had {n} shots and {g} to show for it. Row Z has sent a bill.', '{N} shots from {p}, {g}. The corner flag is fine, thanks for asking.', '{p} tried {n} times from various postcodes and came away with {g}.', '{p} took {n} shots for {g}, which is volunteering more than finishing.', 'After {n} shots and {g}, {p} has asked whether the goal is regulation size.'],
    hat: ['{p} walked off with {n}, and the match ball is not coming back.', '{N} for {p}. Somewhere, a centre-back is staring at a wall.', 'With {n} goals, {p} has now run out of celebrations.', '{p} scored {n}, and there are plans for a small statue.', '{p} bagged {n}. We’ve asked nicely for the strutting to stop.', 'That’s {n} for {p}, who has started using the third person.'],
    assist: ['{p} set up {n}, and would like somebody to notice.', '{N} assists from {p}, the closest thing we have to a midfield.', '{p} laid on {n}, like a waiter with a good first touch.', '{p} made {n} goals for other people, which is basically charity.', 'With {n} assists, {p} did the hard bit and got none of the hugs.'],
    beat: ['{p} went past {n} players, and possibly the point.', '{N} opponents beaten by {p}. Some have asked for directions home.', '{p} left {n} of them on the floor and was very annoying about it.', '{p} took on {n} and won, which is more than can be said for most nights out.', 'Dribbling report: {p} beat {n}. One may have been a linesman.'],
    wall: ['{p} won it back {times}, mostly by being a nuisance.', '{p} broke up {n} attacks and looked disappointed it wasn’t more.', 'Ball-winner of the night was {p}, with {n} tackles and interceptions.', '{N} times {them} tried it on, and {n} times {p} said no.', '{p} made {n} tackles and interceptions, and holds a grudge over every one.'],
    neat: ['{p} found a teammate with {x}% of passes, and was clearly raised properly.', '{x}% passing from {p}. Tidy. Suspiciously tidy.', '{p} completed {x}% of passes. The rest are under investigation.', '{p} passed at {x}%, like somebody who reads the instructions first.'],
    sloppy: ['{p} found a teammate with {x}% of passes. The others were a gift to the community.', '{x}% passing from {p}, who may have been playing for both sides.', '{p} managed {x}% passing. We’re the ones in the same shirt.', 'At {x}% pass accuracy, {p} is now legally a hazard.'],
    outshot: ['{them} had {ts} shots to our {us2}, so it could have been a lot sillier.', 'The shot count was {ts} to {us2} in their favour. We were largely spectating.', '{them} took {ts} shots. We took {us2}, and the scenic route.'],
    outshoot: ['We had {us2} shots to their {ts}, which looks great on a spreadsheet.', '{us2} shots to {ts} in our favour. Subtlety was not the plan.', 'With {us2} shots to {ts}, {us} at least kept the ball boys fit.'],
    outnum: ['It was {u} of ours against {t} of theirs, and yes, we counted.', '{them} brought {t} players to our {u}. Friends are easy to find when you’re winning.', 'We had {u}, they had {t}. Absent teammates know who they are.', 'All this with {u} players against {t}. The no-shows have been named in private.', 'The head count was {u} v {t}. Somebody check who was “just having tea”.', 'For the lawyers: {u} humans on our side, {t} on theirs.'],
    solo: ['{p} played this one alone, like the last guest at a wedding.', 'Only {p} turned up. The rest of the squad sends its love.', '{p} was the entire squad. Team talk was brief.'],
    winRun: ['That’s {n} wins on the spin, and the talking has become unbearable.', '{N} in a row now. Nobody look directly at it.', 'A run of {n} straight wins. Cancel your plans, apparently we’re good.'],
    lossRun: ['That’s {n} defeats in a row, which at least shows commitment.', '{N} straight losses. The only way is up, or sideways, or down.', 'The losing run stretches to {n}. Send biscuits.'],
    late: ['Kick-off was after midnight, and it showed.', 'Played in the small hours, when all the best decisions are made.', 'It started gone midnight. Somebody has work in the morning.', 'A post-midnight fixture, fuelled by pride and crisps.'],
    card: ['{p} went in the book, for crimes the page is not at liberty to discuss.', '{p} was booked. It looked worse in slow motion, and not great at full speed.', 'A yellow card for {p}, who maintains it was a hug.'],
    off: ['{p} was sent off, and had the kettle on before the rest got in.', 'A red card for {p}, who saw the ball and chose violence.', '{p} saw red, in both senses.'],
    flag: ['{p} was caught offside {times}. The 10p counter thanks you.', '{p} strayed offside {times}. Kerching.', 'Offside {times}: {p}. That’s going on the tab.'],
  },
  close: {
    win: ['Drinks are on {them}.', 'More of the same next time, please.', 'Enjoy it. It never lasts.', 'The open-top bus is booked for Tuesday.', 'We’ll be impossible until the next defeat.', 'Statues are at the design stage.', 'Same again tomorrow? Obviously not, but it’s nice to dream.', 'Somebody screenshot the table.', 'The dressing room was, by all accounts, disgusting.', 'We are, briefly, a proper football team.'],
    draw: ['Nobody is happy. Nobody is sad. Somebody is hungry.', 'On we trudge.', 'A point’s a point, said no one with any enthusiasm.', 'Both teams go home and have a think.', 'We’ll take it, mainly because we have to.', 'The search for a winner continues elsewhere.', 'File under “could have been worse”.', 'One more game? One more game.'],
    loss: ['We go again. We always go again. That’s the problem.', 'Heads up, lads. Not that high.', 'The manager has gone for a long walk.', 'Thoughts and prayers to the group chat.', 'Training is now compulsory, or at least suggested.', 'One more game, then bed. Definitely one more.', 'The appeal will be heard by nobody.', 'Lessons will be learned, then forgotten by kick-off.', 'Nobody tell the other halves.', 'Delete the app? Never. Maybe. Never.'],
    quit: ['There is not enough here for a proper report, or a proper inquest.', 'The Bugle had a full page ready and would like compensation.', 'We move on. Some of us faster than others.', 'The Bugle will not be drawn on whose Wi-Fi it was.', 'Refunds are available from nobody.'],
  },
};
const EXTRAS = ({ data, esc, pic, plural, own, bundled, shown, eq }) => {
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];
  const word = n => WORDS[n] ?? String(n), times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${word(n)} times`, up = s => s[0].toUpperCase() + s.slice(1);
  const a = r => `${Math.floor(r) === 8 ? 'an' : 'a'} ${r.toFixed(1)}`;
  const join = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
  const real = name => Object.entries(NAMES).find(([x]) => eq(x, name))?.[1];
  const nick = name => real(name)?.[1] || name, sur = name => real(name)?.[2] || real(name)?.[0] || name;
  // The same match always gets the same wording.
  const pick = (list, key) => list[hash(key) % list.length];
  const hash = key => { let h = 7; for (const c of String(key)) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 13; return (Math.imul(h, 2654435761) >>> 0) >>> 8; };
  const top = (ps, f) => ps.reduce((a, p) => !a || f(p) > f(a) ? p : a, null);

  // Every report is written in the order the games were played, so the page knows which lines it has already used.
  // It always takes the one that has gone unused the longest. Old reports keep their wording when new games arrive.
  let book = null, wrote = null, used = null;
  const fresh = (ids, key) => { const age = id => used.get(id) ?? -1, old = Math.min(...ids.map(age)), id = pick(ids.filter(x => age(x) === old), key); used.set(id, used.size + (used.n = (used.n || 0) + 1)); return id; };
  function desk() {
    const ms = data().matches; if (wrote === ms) return book; wrote = ms; book = new Map(); used = new Map(); let run = 0, last = '';
    for (const m of [...ms].sort((a, b) => a.time - b.time || (a.id < b.id ? -1 : 1))) { run = m.result === last ? run + 1 : 1; last = m.result; book.set(m.id, { ...write(m, run), says: judge(m) }); }
    return book;
  }
  const report = m => desk().get(m.id) || write(m, 1);
  const fill = (line, v) => line.replace(/\{(\w+)\}/g, (_, k) => k in v ? String(v[k]) : up(String(v[k.toLowerCase()] ?? '')));

  function write(m, run) {
    const ps = m.players.map(own), full = ps.filter(p => p.more), us = data().club.name.split(' ').at(-1), gap = Math.abs(m.gf - m.ga), all = m.gf + m.ga;
    const few = m.us?.players && m.them?.players > m.us.players, by = { W: 'win', D: 'draw', L: 'loss' }[m.result], scorers = ps.filter(p => p.goals).sort((a, b) => b.goals - a.goals), s = scorers[0], n = s?.goals || 0;
    const base = { us, them: m.opponent, score: `${m.gf}–${m.ga}`, rev: `${m.ga}–${m.gf}`, gf: word(m.gf), ga: word(m.ga), all: word(all), u: word(m.us?.players || ps.length), t: word(m.them?.players || 0), us2: m.us?.shots, ts: m.them?.shots };
    const of = (p, x, more) => ({ p: sur(p.name), nick: nick(p.name), n: word(x), x, times: times(x), ...more });
    // Takes a line from any of the lists that fit this game.
    const told = new Set(), line = (part, kinds, v = {}) => { const ids = kinds.filter(Boolean).flatMap(k => PHRASES[part][k].map((_, i) => `${part}.${k}.${i}`)), [, k, i] = fresh(ids, m.id + part).split('.'); told.add(k); return fill(PHRASES[part][k][i], { ...base, ...v }); };
    const star = ps.find(p => p.motm) || top(ps, p => p.rating);
    if (m.quit) return { head: line('head', ['quit']), text: [line('open', ['quit']), line('close', ['quit'])] };

    const hat = n > 2 && of(s, n), kinds = m.result === 'W' ? ['win', gap > 2 && 'winBig', gap === 1 && 'winClose', m.ga > 1 && 'winLeaky', !m.ga && 'winClean', few && 'winOut', all > 7 && 'winFest', hat && 'hatWin']
      : m.result === 'D' ? [all && all < 8 && 'draw', all > 7 && 'drawFest', !all && 'drawNil', few && 'drawOut', hat && 'hatDraw'] : ['loss', gap > 2 && 'lossBig', gap === 1 && 'lossClose', m.ga > 3 && 'lossLeaky', !m.gf && 'lossNil', few && 'lossOut', hat && 'hatLoss'];
    const head = line('head', kinds, hat || {}), open = line('open', m.result === 'D' ? [all > 7 ? 'drawFest' : 'draw', few && 'drawOut'] : [by, gap > 2 && by + 'Big', gap === 1 && by + 'Close', few && by + 'Out']);

    // Things worth a mention in this game. The ones that haven't come up lately go first.
    const loser = top(full, p => p.more.lost), shy = full.find(p => !p.tackles && !p.more.intercepts), waste = top(full.filter(p => p.shots > 4 && p.goals < 2), p => p.shots), maker = top(full, p => p.assists), dancer = top(full, p => p.more.beat), stop = p => p.more.tackles + p.more.intercepts, wall = top(full, stop);
    const acc = p => Math.round(p.passes / p.passTries * 100), busy = full.filter(p => p.passTries > 9), neat = top(busy, acc), sloppy = top(busy, p => -acc(p)), flag = top(full, p => p.more.offside || 0), card = full.find(p => p.more.yellows), off = ps.find(p => p.reds);
    const hour = +new Date(m.time * 1000).toLocaleString('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Europe/London' });
    const facts = [
      off && ['off', of(off, 1)], m.ga > 3 && ['leaky'], !m.ga && ['clean'], few && !/Out/.test([...told]) && ['outnum'], loser?.more.lost > 4 && ['loser', of(loser, loser.more.lost)], waste && ['waste', of(waste, waste.shots, { g: waste.goals ? 'one goal' : 'nothing' })], hat && scorers.length > 1 && !/hat/.test([...told]) && ['hat', hat],
      maker?.assists > 1 && ['assist', of(maker, maker.assists)], dancer?.more.beat > 5 && ['beat', of(dancer, dancer.more.beat)], wall && stop(wall) > 4 && ['wall', of(wall, stop(wall))], shy && ['shy', of(shy, 0)], neat && acc(neat) > 89 && ['neat', of(neat, acc(neat))], sloppy && acc(sloppy) < 75 && ['sloppy', of(sloppy, acc(sloppy))],
      flag?.more.offside && ['flag', of(flag, flag.more.offside)], card && ['card', of(card, 1)], m.players.length === 1 && ['solo', of(ps[0], 1)], run > 2 && m.result === 'W' && ['winRun', { n: word(run) }], run > 2 && m.result === 'L' && ['lossRun', { n: word(run) }], hour < 5 && ['late'],
      base.ts - base.us2 > 3 && ['outshot'], base.us2 - base.ts > 3 && ['outshoot'],
    ].filter(Boolean);
    const chosen = []; for (let i = 0; i < 3 && facts.length; i++) {
      // Spread the blame: somebody already mentioned waits until everyone else has had theirs.
      const named = chosen.map(f => f[1]?.p).filter(Boolean), rest = facts.filter(f => !chosen.includes(f)), fair = rest.filter(f => !named.includes(f[1]?.p)), pool = fair.length ? fair : rest; if (!pool.length) break;
      const k = fresh(pool.map(f => 'fact.' + f[0]), m.id + i).slice(5); chosen.push(pool.find(f => f[0] === k));
    }
    const list = join(scorers.map(p => `${sur(p.name)} ${word(p.goals)}`));
    const text = [
      open,
      scorers.length > 1 ? line('goals', ['many'], { list }) : n > 1 ? n === m.gf ? line('goals', ['solo'], of(s, n)) : line('goals', ['some'], of(s, n)) : n ? line('goals', [m.gf === 1 ? 'one' : 'some'], of(s, 1)) : line('goals', ['none']),
      star && line('star', [star.motm ? 'motm' : 'best'], { ...of(star, star.rating.toFixed(1)), r: a(star.rating) }),
      ...chosen.map(([k, v]) => line('colour', [k], v)), line('close', [by]),
    ].filter(Boolean);
    return { head, text, star };
  }
  const paper = (m, teaser) => {
    const r = report(m), star = r.star && shown().find(x => eq(x.name, r.star.name));
    return `<section class="paper"><div class="sheet1"><p class="mast"><b>The ${esc(data().club.name.split(' ').at(-1))} Bugle</b><span>${new Date(m.time * 1000).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</span></p>
    <div class="story${star ? '' : ' plain'}"><div><h2>${esc(r.head)}</h2><div class="cols">${r.text.map(x => `<p>${esc(x)}</p>`).join('')}</div>${teaser ? `<button class="go" data-tab="match-${esc(m.id)}" data-sub="gaffer">Read the gaffer’s verdict</button>` : ''}</div>
    ${star ? `<figure><div class="print">${pic(star.name)}</div><figcaption>${esc(sur(star.name))}, rated ${r.star.rating.toFixed(1)}</figcaption></figure>` : ''}</div></div></section>`;
  };

  // Each rule: when it applies, how badly it wants to be said, and the lines to choose from.
  const RULES = [
    [p => p.reds, 99, () => ['Sent off. Have a shower and think about what you’ve done.', 'Red card. I’ve sold your locker.', 'Off you went. Best decision anyone made all night.', 'Sent off! I’ve seen calmer wasps.']],
    [(p, m) => p.goals > 2 && m.result === 'L', 95, p => [`${up(word(p.goals))} goals and we still lost. Not your fault, but I’m shouting at you anyway.`, `You score ${word(p.goals)} and we lose. I want to hug you and throw you in the sea.`, `${up(word(p.goals))}! And for what? FOR WHAT?`, `${up(word(p.goals))} goals, no points. That’s not a hat-trick, that’s a tragedy.`]],
    [p => p.shots > 4 && p.goals < 2, 92, p => [`${up(word(p.shots))} shots, ${word(p.goals)} ${p.goals === 1 ? 'goal' : 'goals'}. The corner flag wants an apology.`, `${up(word(p.shots))} shots for ${p.goals ? word(p.goals) : 'nothing'}. I’ve seen better finishing on a garden fence.`, `${up(word(p.shots))} shots! ${p.goals ? 'One went in' : 'None went in'}! Have you tried aiming?`, `You had ${word(p.shots)} goes. There’s a satellite up there with our badge on it now.`, `${up(word(p.shots))} shots and ${p.goals ? 'a single goal' : 'not one goal'}. My nan’s asking for a trial.`, `${up(word(p.shots))} shots. The bloke in row Z wants danger money.`]],
    [p => p.goals > 2, 90, p => [`${up(word(p.goals))} goals. Match ball’s yours. Now stop talking about it.`, `${up(word(p.goals))} goals. Annoyingly, I’ve got nothing.`, `${up(word(p.goals))}. Fine. You can choose the music. Once.`, `${up(word(p.goals))} goals. I’d say well done but I’d have to lie down after.`, `${up(word(p.goals))} goals. Don’t smile at me like that.`, `Scored ${word(p.goals)}. I always believed in you. Ignore what I said at half-time.`, `${up(word(p.goals))} goals. Now do it again, or I’ll say it was a fluke.`, `${up(word(p.goals))}! Where’s that been? Don’t answer. Just keep doing it.`]],
    [p => p.more.lost > 7, 88, p => [`Lost the ball ${times(p.more.lost)}. Are you allergic to it?`, `Gave it away ${times(p.more.lost)}. Christmas is over.`, `${up(times(p.more.lost))}! You gave it away ${times(p.more.lost)}! I’ve had firmer grips from a jellyfish.`, `Lost it ${times(p.more.lost)}. I’m putting a bell on it.`, `${up(word(p.more.lost))} giveaways. They’re thinking of offering you a contract.`, `You lost the ball ${times(p.more.lost)}. I lost my voice. We’re both finished.`]],
    [p => p.more.offside, 86, p => [`Offside ${times(p.more.offside)}. That’s ${money(p.more.offside * FINE)}. Cash only.`, `Caught offside ${times(p.more.offside)}. ${money(p.more.offside * FINE)} in the pot before you sit down.`, `Offside ${times(p.more.offside)}. Look along the line. It’s the long straight one. ${money(p.more.offside * FINE)}, please.`, `${money(p.more.offside * FINE)} for offside. At this rate you’re paying for the Christmas do.`]],
    [p => p.more.yellows, 84, () => ['Booked. For what, exactly? You never got near anyone.', 'Yellow card. If you’re going to kick someone, make it count. That’s a joke. Is the ref still here?', 'In the book. It’s the most writing anyone’s done about you all season.', 'Booked. Your tackling has the grace of a falling wardrobe.']],
    [p => p.more.beat > 7, 80, p => [`Beat ${word(p.more.beat)} players. Then what? THEN WHAT?`, `Went past ${word(p.more.beat)} of them. Lovely. You do know we’ve got a goal to aim at?`, `${up(word(p.more.beat))} players beaten. Was it the same bloke every time? Felt like it.`, `Skinned ${word(p.more.beat)} of them. Save some for your showreel.`, `You beat ${word(p.more.beat)} men. I timed it. I grew a beard.`]],
    [p => !p.goals && p.shots > 1, 76, p => [`${up(word(p.shots))} shots, no goals. Glasses. Specsavers. Tomorrow.`, `${up(word(p.shots))} shots and nothing to show for it. The goal hasn’t moved.`, `${up(word(p.shots))} shots, no goals. It’s eight yards wide. EIGHT YARDS.`, `No goals from ${word(p.shots)} shots. The keeper’s sent you flowers.`, `${up(word(p.shots))} efforts. I use the word “efforts” loosely.`]],
    [p => p.more.lost > 4, 70, p => [`Lost the ball ${times(p.more.lost)}. It’s round and it’s ours. Keep it.`, `Gave it away ${times(p.more.lost)}. They’ve asked if you’re free next week.`, `Lost it ${times(p.more.lost)}. You’d lose an argument with a cushion.`, `${up(word(p.more.lost))} times you gave it away. It’s a ball, not a hot potato.`, `Lost possession ${times(p.more.lost)}. Were you on commission?`, `Gave it up ${times(p.more.lost)}. I’ve seen toddlers hold on to things longer.`, `Ball lost ${times(p.more.lost)}. I’m checking your pockets on the way out.`]],
    [p => !p.more.tackles && !p.more.intercepts, 66, () => ['No tackles, no interceptions. Were you even facing the right way?', 'Didn’t make a single tackle. Your kit can go straight back in the drawer.', 'No tackles. None. I’ve seen scarecrows put in more of a shift.', 'You didn’t win the ball once. I thought you were a mascot.', 'Zero tackles. The only thing you closed down was the conversation.', 'Not one tackle, not one interception. Did you want a chair?']],
    [p => p.passTries > 9 && p.passes / p.passTries < .75, 62, p => [`${Math.round(p.passes / p.passTries * 100)}% of passes found a teammate. We’re the ones in the same shirt as you.`, `${Math.round(p.passes / p.passTries * 100)}% passing. I’ve had better service from a broken vending machine.`, `Passing at ${Math.round(p.passes / p.passTries * 100)}%. Who were the rest for? Your mum?`, `${Math.round(p.passes / p.passTries * 100)}% passing. I’d get a better connection with two tins and some string.`]],
    [p => !p.goals && !p.assists, 58, () => ['No goals, no assists. Did you enjoy watching?', 'No goals, no assists. I’ll be charging you for the seat.', 'Nothing going forward. Nothing! I checked twice!', 'No goals, no assists, lovely hair.']],
    [p => p.more.dribbles > 15, 50, p => [`${p.more.dribbles} dribbles. It’s a team game. Look it up.`, `${p.more.dribbles} dribbles. The ball’s applied for joint custody.`, `${p.more.dribbles} dribbles! There are other people here! I can see them from the bench!`, `${p.more.dribbles} dribbles. Are you taking it for a walk?`, `${p.more.dribbles} dribbles. Somebody fetch a bib.`]],
    [p => p.assists > 1, 46, p => [`${up(word(p.assists))} assists. Finally, somebody’s noticed there are other players.`, `${up(word(p.assists))} assists. Sharing. In this team. I’m welling up.`, `Set up ${word(p.assists)}. You’re my favourite. Tell no one.`, `${up(word(p.assists))} assists. See? It’s called passing. Write that down, the rest of you.`]],
    [p => p.goals, 30, p => [`Scored ${times(p.goals)}. I’ll allow it.`, 'On the scoresheet. Don’t let it go to your head.', `Scored ${times(p.goals)}. Acceptable. That’s the nicest thing I’ll say all week.`, 'You scored. I nearly stood up.', 'Got on the scoresheet. Your parking space is safe for another week.', `Scored ${times(p.goals)}. I’ve told my wife about you. Not by name.`]],
    [() => true, 1, p => [`${p.rating.toFixed(1)}. I honestly forgot you were playing.`, `${p.rating.toFixed(1)}. Fine. Not good. Not bad. Beige.`, `${p.rating.toFixed(1)}. I’ve written “present” next to your name.`, `${p.rating.toFixed(1)}. You were definitely there. I’ve seen the paperwork.`]],
  ];
  const SHORT = ['Not on long enough to be blamed. Lucky.', 'I’d only just sat down.', 'Hadn’t even finished my pie.', 'You got away with that one.', 'Too short to judge. I’m judging anyway.', 'You’d barely tied your laces.', 'All that warming up for nothing.', 'Blink and you missed yourself.'];
  function judge(m) {
    const ps = [...m.players].map(own).sort((a, b) => a.rating - b.rating), taken = new Set();
    return ps.map(p => {
      if (!p.more || m.quit) return [p, 0, SHORT[fresh(SHORT.map((_, i) => 'short.' + i), m.id + p.name).split('.')[1]]];
      const hit = RULES.map((r, i) => [r, i]).filter(([r, i]) => r[0](p, m) && !taken.has(i)).sort((a, b) => b[0][1] - a[0][1])[0] || [RULES.at(-1), RULES.length - 1], lines = hit[0][2](p);
      taken.add(hit[1]); return [p, hit[0][1], lines[fresh(lines.map((_, i) => `say.${hit[1]}.${i}`), m.id + p.name).split('.')[2]]];
    });
  }
  function verdicts(m) {
    const rows = report(m).says || judge(m); if (!rows.length) return '';
    // Only somebody who got a proper telling-off can have the hairdryer.
    const hair = rows.length > 1 && rows.find(r => r[1] > 46 && r[1] !== 90)?.[0];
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
