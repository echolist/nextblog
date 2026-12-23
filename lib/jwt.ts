import { jwtVerify, SignJWT, type JWTPayload } from 'jose';
function key(){const value=process.env.AUTH_SECRET; if(!value) throw new Error('AUTH_SECRET is required'); return new TextEncoder().encode(value);}
export async function sign(payload: JWTPayload, expiresIn='24h'){return new SignJWT(payload).setProtectedHeader({alg:'HS256'}).setExpirationTime(expiresIn).sign(key());}
export async function verify(token:string){try{return (await jwtVerify(token,key())).payload;}catch{return null;}}
