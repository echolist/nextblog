import 'dotenv/config';
const k = process.env.TURNSTILE_SECRET_KEY || '';
const s = process.env.TURNSTILE_SITE_KEY || '';
console.log('site test-pass:', s === '1x00000000000000000000AA', 'len', s.length);
console.log('secret test-pass:', k === '1x0000000000000000000000000000000AA', 'len', k.length);
