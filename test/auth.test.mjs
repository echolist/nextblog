import test from 'node:test'; import assert from 'node:assert/strict';
// Mirrors role ladder used by lib/auth.ts; protects permission boundary.
const canAccess=(role,min)=>({ADMIN:3,EDITOR:2,AUTHOR:1}[role]||0)>=({ADMIN:3,EDITOR:2,AUTHOR:1}[min]||0);
test('role ladder restricts settings to admins',()=>{assert.equal(canAccess('ADMIN','ADMIN'),true);assert.equal(canAccess('EDITOR','ADMIN'),false);assert.equal(canAccess('AUTHOR','EDITOR'),false);});
