// Does EA answer from here? Prints status codes and counts only.
const headers = {
  accept: 'application/json', 'accept-language': 'en-US,en;q=0.9',
  'sec-ch-ua': '"Google Chrome";v="141", "Not?A_Brand";v="8", "Chromium";v="141"',
  'sec-fetch-site': 'same-origin', referer: 'https://www.ea.com/',
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
};
const urls = { season: 'members/stats?platform=common-gen5&clubId=200298', matches: 'clubs/matches?platform=common-gen5&clubIds=200298&matchType=leagueMatch&maxResultCount=10', overall: 'clubs/overallStats?platform=common-gen5&clubIds=200298' };
(async () => {
  let ok = 0;
  for (const [name, u] of Object.entries(urls)) for (let i = 1; i <= 2; i++) {
    const t = Date.now();
    try {
      const r = await fetch('https://proclubs.ea.com/api/fc/' + u, { headers, signal: AbortSignal.timeout(20000) }), text = await r.text(); let n = 'not json';
      try { const v = JSON.parse(text); n = (v.members || v).length + ' rows'; if (r.ok) ok++; } catch {}
      console.log(name, 'try', i, 'status', r.status, n, Date.now() - t + 'ms');
    } catch (e) { console.log(name, 'try', i, 'failed', e.name, e.cause?.code || e.message, Date.now() - t + 'ms'); }
  }
  console.log(ok + ' of 6 worked'); process.exitCode = ok ? 0 : 1;
})();
