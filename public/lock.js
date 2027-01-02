// The front door. The password opens the team key, and the team key opens the stats, photos and names.
// Nothing is sent anywhere: it is all worked out on this device.
(async () => {
  const main = document.querySelector('#main'), text = s => new TextEncoder().encode(s), bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const aes = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const open = (key, name, buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12), additionalData: text(name) }, key, buf.slice(12));
  const get = async f => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error('offline'); return r; };
  const unlock = async (key, name, file) => { const buf = new Uint8Array(await (await get(file)).arrayBuffer()), zip = await open(key, name, buf); return new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).json(); };
  const store = (() => { try { return localStorage; } catch { return {}; } })();

  // Browsers hold on to old page code for about ten minutes, so ask which version is newest and load that one.
  const newest = async () => (await (await get('version.txt')).text()).trim();
  const restyle = v => new Promise(ok => { const old = document.querySelector('link[href^="style.css"]'); if (old.getAttribute('href') === 'style.css?v=' + v) return ok(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'style.css?v=' + v; l.onload = () => { old.remove(); ok(); }; l.onerror = ok; old.after(l); });

  // Starts the update on GitHub and waits for it to finish. Each request carries its own tag, so two people pressing at once don't get mixed up.
  // A post is a goal or a vote, locked with the team key before it leaves this device.
  async function ask4games({ token, repo }, post) {
    const tag = [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');
    const api = (p, body) => fetch(`https://api.github.com/repos/${repo}/actions/workflows/update.yml/${p}`, { method: body ? 'POST' : 'GET', cache: 'no-store', keepalive: !!body, headers: { accept: 'application/vnd.github+json', authorization: 'Bearer ' + token }, body: body && JSON.stringify(body) });
    const mine = async () => { const r = await api('runs?event=workflow_dispatch&per_page=30'); if (!r.ok) throw new Error('refused'); return (await r.json()).workflow_runs.find(x => `${x.display_title} ${x.name}`.includes(tag)); };
    const r = await api('dispatches', { ref: 'main', inputs: { tag, ...(post && { post }) } }); if (!r.ok) throw new Error('refused');
    for (let i = 0; i < 45; i++) { await new Promise(r => setTimeout(r, 4000)); const run = await mine().catch(() => null); if (run?.status === 'completed') { if (run.conclusion !== 'success') throw new Error('failed'); return; } }
    throw new Error('slow');
  }
  async function enter(raw) {
    const version = await newest();
    const key = await aes(raw), stats = await unlock(key, 'stats', 'stats.enc'), extras = await unlock(key, 'site-extras', 'extras.enc');
    const photos = {}; for (const [name, b64] of Object.entries(extras.photos)) photos[name] = URL.createObjectURL(new Blob([bytes(b64)], { type: 'image/jpeg' }));
    let first = stats;
    window.BLURBS = extras.blurbs; window.NAMES = extras.names;
    window.STATIC = async () => { if (!first && store.team && await newest().catch(() => version) !== version) { location.reload(); return new Promise(() => {}); } const d = first || await unlock(key, 'stats', 'stats.enc?t=' + Date.now()); first = null; return { ...d, photos }; };
    if (extras.ask) {
      window.STATIC.ask = () => ask4games(extras.ask);
      window.STATIC.post = async value => {
        const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), iv = crypto.getRandomValues(new Uint8Array(12)), zip = await new Response(new Blob([JSON.stringify(value)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
        const shut = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: text('post') }, k, zip));
        const sent = ask4games(extras.ask, btoa(String.fromCharCode(...iv, ...shut))); if (value.act === 'views') return sent;
        await sent;
        const { goals } = await unlock(key, 'stats', 'stats.enc?t=' + Date.now()), has = id => goals?.clips.some(c => c.id === id);
        if (value.act === 'add' ? !has(value.id) : value.act === 'remove' ? has(value.clip) : !!goals?.votes[value.clip]?.[value.by] !== (value.on !== false)) throw new Error('not saved');
      };
    }
    await restyle(version);
    for (const f of ['fire.js', 'extras.js', 'goals.js', 'app.js']) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = f + '?v=' + version; s.onload = ok; s.onerror = no; document.body.append(s); });
  }
  function ask(msg = '') {
    main.innerHTML = `<section class="band court gate"><svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M52 0h48v78L24 100z" fill="#29105f"/><path d="M70 0h30v44L50 100H34z" fill="#5b22d6"/><path class="beam" d="M91 0h2.5L62 100h-2.5z" fill="#c6f72f"/></svg>
      <form class="setup"><h1>Team sheet only</h1><p class="facts"><label for="pw">What’s the team password?</label></p>
      <div class="pw"><input id="pw" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required><button type="button" id="peek" aria-pressed="false">Show</button></div>
      <label class="stay"><input type="checkbox" id="stay" checked>Keep me signed in on this device</label>
      <button class="go" id="in">Let me in</button><p id="msg" role="status"></p></form></section>`;
    const $ = s => main.querySelector(s), say = m => $('#msg').textContent = m; say(msg);
    $('#peek').onclick = e => { const on = $('#pw').type === 'password'; $('#pw').type = on ? 'text' : 'password'; e.target.textContent = on ? 'Hide' : 'Show'; e.target.setAttribute('aria-pressed', on); };
    $('form').onsubmit = async e => {
      e.preventDefault(); const b = $('#in'); b.disabled = true; say('Checking…');
      let t; try { t = await (await get('team.json')).json(); } catch { b.disabled = false; return say('Could not connect. Try again in a moment.'); }
      try {
        const base = await crypto.subtle.importKey('raw', text($('#pw').value.normalize('NFKC').trim()), 'PBKDF2', false, ['deriveBits']);
        const raw = new Uint8Array(await open(await aes(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(t.salt), iterations: t.rounds }, base, 256)), 'team', bytes(t.key)));
        const stay = $('#stay').checked; say('You’re in. Loading the stats…');
        try { await enter(raw); } catch { b.disabled = false; return say('The password is right, but the stats did not load. Try again in a moment.'); }
        if (stay) try { store.team = btoa(String.fromCharCode(...raw)); } catch {}
      } catch { b.disabled = false; say('That’s not it. Check the spelling, or ask the gaffer.'); $('#pw').select(); }
    };
    $('#pw').focus();
  }
  if (!window.crypto?.subtle || !window.DecompressionStream) { main.innerHTML = '<div class="band load"><h2>This browser is too old</h2><p>Update it, or open the page on another device.</p></div>'; return; }
  if (!store.team) return ask();
  try { await enter(bytes(store.team)); } catch (e) {
    if (e.name === 'OperationError') { delete store.team; return ask('The password has changed. Ask for the new one.'); }
    main.innerHTML = '<div class="band load"><h2>Could not load the stats</h2><p>Check your connection, then reload the page.</p></div>';
  }
})();
