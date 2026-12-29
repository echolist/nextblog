import { sign } from './lib/jwt';
console.log(await sign({ id: 'cmy2o1oru0000pzdvlutnyohf', email: 'admin@example.com', role: 'ADMIN' }, '2h'));
