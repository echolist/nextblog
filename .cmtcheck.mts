import { PrismaClient } from '@prisma/client';
import { createCsrfToken } from './lib/csrf';
const p = new PrismaClient();
const posts = await p.post.findMany({ where: { status: 'PUBLISHED' }, select: { id: true, slug: true, title: true }, take: 2 });
console.log(JSON.stringify(posts));
// backdate 5s so the too-fast guard passes
console.log(createCsrfToken(posts[0].id, Date.now() - 5000));
console.log(createCsrfToken(posts[1].id, Date.now() - 5000));
await p.$disconnect();
