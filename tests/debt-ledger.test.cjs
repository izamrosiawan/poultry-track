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

test('aging memisahkan saldo awal dan empat interval; lunas mencatat tanggal dan durasi', () => {
  const rows = [entry('bon',100,'2026-08-01'),entry('bon',200,'2026-09-20'),entry('bon',300,'2026-10-20'),entry('bon',400,'2026-12-01')];
  const b = book(50,1050,rows);
  assert.deepEqual(b.aging,{'0–30':400,'31–60':300,'61–90':200,'>90':100,'Tanpa tanggal':50});
  const paid = book(0,0,[entry('cicilan_masuk',100,'2026-12-05'),entry('bon',100,'2026-12-01')]);
  assert.equal(paid.invoices[0].paidDate,'2026-12-05');
  assert.equal(paid.invoices[0].settlementDays,4);
  assert.equal(paid.allocated,100);
});

test('setoran berlebih tidak menaikkan tingkat pelunasan melampaui 100 persen', () => {
  const b = book(0,0,[entry('cicilan_masuk',120,'2026-12-05'),entry('bon',100,'2026-12-01')]);
  assert.equal(b.allocated,100); assert.equal(b.unallocated,20);
});

test('ID transaksi yang sama terdeteksi dan cadangan duplikat ditolak tanpa menghapus data', () => {
  const core = require('../core.js');
  const t = {...sale,id:'TRX-1'};
  const state = {customers:[],transactions:[t],supplies:[]};
  assert.equal(core.hasTransaction(state,'TRX-1'),true);
  assert.equal(core.hasTransaction(state,'TRX-2'),false);
  assert.throws(()=>core.normalizeState({...state,transactions:[t,t]}),/duplikat/);
});
