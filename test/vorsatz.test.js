import test from 'node:test';
import assert from 'node:assert/strict';
import { vorsatzStand } from '../domaene/vorsatz.js';
const v={hid:'wasser',n:2,ab:'2026-09-10'};
test('Geplanter Vorsatz zählt nicht heute',()=>assert.equal(vorsatzStand({...v,ab:'2026-09-11'},'2026-09-10',{},{}).zustand,'morgen'));
test('Aufschreiben trägt den Tag, erfüllt aber nicht die Aufgabe',()=>{
  const s=vorsatzStand(v,'2026-09-11',{'2026-09-10':{bereit:true}},{});
  assert.equal(s.zustand,'laeuft'); assert.equal(s.getan,0);
});
test('Zwei erfüllte Tage schließen ab; Schweigen lässt auslaufen',()=>{
  assert.equal(vorsatzStand(v,'2026-09-11',{'2026-09-10':{wasser:true},'2026-09-11':{wasser:true}},{}).zustand,'erfuellt');
  assert.equal(vorsatzStand(v,'2026-09-11',{},{}).zustand,'verfallen');
});
test('Zählaufgaben erfordern den Zielwert',()=>{
  assert.equal(vorsatzStand({...v,n:1},'2026-09-10',{'2026-09-10':{wasser:1}},{type:'count',target:2}).zustand,'laeuft');
});
