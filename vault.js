// Locks and unlocks the team's files. Everything private in this project is stored locked.
//   password --PBKDF2--> opens keys/team.json --> team key --AES-256-GCM--> every .enc file
//   keys/public.pem lets anyone add a file to inbox/ that only the team key can open.
const c = require('crypto'), zlib = require('zlib');
const ROUNDS = 600_000;
const seal = (key, name, buf) => { const iv = c.randomBytes(12), x = c.createCipheriv('aes-256-gcm', key, iv); x.setAAD(Buffer.from(name)); return Buffer.concat([iv, x.update(buf), x.final(), x.getAuthTag()]); };
const open = (key, name, buf) => { const x = c.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12), { authTagLength: 16 }); x.setAAD(Buffer.from(name)); x.setAuthTag(buf.subarray(-16)); return Buffer.concat([x.update(buf.subarray(12, -16)), x.final()]); };
const lock = (key, name, value) => seal(key, name, zlib.gzipSync(JSON.stringify(value)));
const unlock = (key, name, buf) => JSON.parse(zlib.gunzipSync(open(key, name, buf)));
const stretch = (password, salt, rounds) => c.pbkdf2Sync(password.normalize('NFKC').trim(), salt, rounds, 32, 'sha256');
const wrap = (key, password) => { const salt = c.randomBytes(16); return { rounds: ROUNDS, salt: salt.toString('base64'), key: seal(stretch(password, salt, ROUNDS), 'team', key).toString('base64') }; };
const unwrap = (t, password) => { try { return open(stretch(password, Buffer.from(t.salt, 'base64'), t.rounds), 'team', Buffer.from(t.key, 'base64')); } catch { return null; } };
const oaep = k => ({ key: k, padding: c.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' });
const post = (publicPem, value) => { const key = c.randomBytes(32), k = c.publicEncrypt(oaep(publicPem), key); return Buffer.concat([k, lock(key, 'inbox', value)]); };
const collect = (privatePem, buf) => { const n = c.createPrivateKey(privatePem).asymmetricKeyDetails.modulusLength / 8; return unlock(c.privateDecrypt(oaep(privatePem), buf.subarray(0, n)), 'inbox', buf.subarray(n)); };
const pair = () => c.generateKeyPairSync('rsa', { modulusLength: 3072, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
module.exports = { lock, unlock, wrap, unwrap, post, collect, pair, newKey: () => c.randomBytes(32) };
