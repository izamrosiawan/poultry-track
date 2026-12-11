const test = require('node:test');
const assert = require('node:assert/strict');
const {debtLedger} = require('../core.js');
const entry = (type,total,date) => ({type,total,date,customerId:'ATUL'});
const sale = entry('bon',96000,'2026-12-01');
const pay = entry('cicilan_masuk',50000,'2026-12-05');
const book = (initialDebt,currentDebt,rows) => debtLedger({id:'ATUL',initialDebt,currentDebt},rows,'2026-12-10');

test('setoran parsial mengurangi bon dan mempertahankan umur nota', () => {
  const b = book(0,46000,[pay,sale]);
  assert.equal(b.age,9); assert.equal(b.computed,46000); assert.equal(b.difference,0);
  assert.equal(b.settledSales,50000); assert.equal(b.lastPayment,'2026-12-05');
});
test('saldo awal tanpa tanggal dan selisih tidak diberi umur semu', () => {
  const b = book(70000,116000,[pay,sale]);
  assert.equal(b.age,null); assert.equal(b.settledSales,0); assert.equal(b.outstandingSales,96000);
  assert.equal(book(0,45000,[pay,sale]).difference,-1000);
});
test('alokasi ke bon tertua, abaikan transaksi setelah cut-off', () => {
  const later = entry('bon',30000,'2026-12-08');
  const full = entry('cicilan_masuk',96000,'2026-12-05');
  const future = entry('bon',20000,'2026-12-11');
  assert.equal(book(0,30000,[future,later,full,sale]).age,2);
  assert.equal(book(0,0,[full,sale]).computed,0);
});
