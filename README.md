# Salisbury Boshh

The stats page for our Pro Clubs team. It asks EA for new games on a schedule, adds them to the ones already saved, and rebuilds the page.

Stats, photos, names and saved games are stored locked (`*.enc`). The team password opens them, in the browser, on your own device.

- **Change the password:** in Settings, Secrets and variables, Actions, add the current one as `OLD_TEAM_PASSWORD`, then change `TEAM_PASSWORD`. Run "Update stats" from the Actions tab, then delete `OLD_TEAM_PASSWORD`. Anything locked before that can still be opened with the old one.
- **Lost the password?** The saved games can't be opened without it, so keep a copy.
- **Update now:** Actions, Update stats, Run workflow.

## Goal of the month

Goals and votes are sent from the page, locked with the team key, and saved in `goals.enc`. The rules are in `public/goals.js`.
