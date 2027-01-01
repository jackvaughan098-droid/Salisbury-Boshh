// Adds photos and blurbs without knowing the password: node send-extras.js <file.plain.json>
// The file holds { photos: { gamertag: base64 jpeg }, blurbs: {...}, names: {...} }. Only the locked copy goes in the project.
const fs = require('fs'), path = require('path'), v = require('./vault.js');
fs.mkdirSync(path.join(__dirname, 'inbox'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'inbox', Date.now() + '.enc'), v.post(fs.readFileSync(path.join(__dirname, 'keys/public.pem'), 'utf8'), JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))));
