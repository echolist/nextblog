import { SignJWT } from 'jose';
import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l.includes('=')&&!l.trim().startsWith('#')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1).trim()]}));
const tok = await new SignJWT({ id:'cmy2o1oru0000pzdvlutnyohf', email:'admin@example.com', role:'ADMIN' }).setProtectedHeader({alg:'HS256'}).setExpirationTime('2h').sign(new TextEncoder().encode(env.AUTH_SECRET));
console.log(tok);
