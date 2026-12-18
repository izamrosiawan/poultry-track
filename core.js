(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PoultryCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function parseNumber(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
    let text = String(value ?? '').trim();
    if (!text) return NaN;
    if (text.includes(',')) {
      if (!/^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(text)) return NaN;
      text = text.replace(/\./g, '').replace(',', '.');
    }
    if (!/^-?\d+(?:\.\d+)?$/.test(text)) return NaN;
    return Number(text);
  }

  function parseCurrency(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
    const text = String(value ?? '').trim().replace(/^Rp\s*/i, '');
    if (!/^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(text)) return NaN;
    return Number(text.replace(/\./g, '').replace(',', '.'));
  }

  function localDateKey(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(date);
    const get = type => parts.find(p => p.type === type).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  }

  function normalizePhone(value) {
    const raw = String(value ?? '').trim();
    if (!/^[+\d\s()-]+$/.test(raw)) return '';
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    return /^628\d{8,11}$/.test(digits) ? digits : '';
  }

  function daysLate(customer, asOf, today = localDateKey()) {
    if (Number(customer.currentDebt) <= 0) return 0;
    if (customer.dueDate && Number.isFinite(Date.parse(customer.dueDate))) {
      return Math.max(0, Math.floor((Date.parse(today) - Date.parse(customer.dueDate)) / 86400000));
    }
    const elapsed = Math.max(0, Math.floor((Date.parse(today) - Date.parse(asOf || today)) / 86400000));
    return Number(customer.daysLate || 0) > 0 ? Number(customer.daysLate) + elapsed : 0;
  }

  function nextQueueStatus(status) {
    return {waiting: 'processing', processing: 'ready', ready: 'done'}[status] || 'done';
  }

  function normalizeState(input, today = localDateKey()) {
    if (!input || !['customers', 'transactions', 'supplies'].every(key => Array.isArray(input[key]))) throw new Error('Format data tidak valid.');
    const state = JSON.parse(JSON.stringify(input));
    const records = [...state.customers, ...state.transactions, ...state.supplies];
    if (records.some(record => !record || typeof record !== 'object' || Array.isArray(record))) throw new Error('Catatan tidak valid.');
    const numericFields = ['currentDebt', 'initialDebt', 'plafon', 'daysLate', 'total', 'totalModal', 'kg', 'ekor', 'pricePerKg'];
    for (const record of records) for (const key of numericFields) {
      if (key in record) {
        const value = Number(record[key]);
        if (!Number.isFinite(value) || value < 0) throw new Error('Angka dalam catatan tidak valid.');
        record[key] = value;
      }
    }
    for (const customer of state.customers) {
      if (typeof customer.id !== 'string' || !customer.id || typeof customer.name !== 'string' || !customer.name) throw new Error('Identitas mitra tidak valid.');
      customer.currentDebt ??= 0;
      customer.plafon ??= 0;
      if (customer.dueDate != null && (typeof customer.dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(customer.dueDate) || !Number.isFinite(Date.parse(customer.dueDate)))) throw new Error('Tanggal tempo tidak valid.');
    }
    if (new Set(state.customers.map(c => c.id)).size !== state.customers.length) throw new Error('Kode mitra duplikat.');
    const transactionIds = state.transactions.map(t => t.id);
    if (transactionIds.some(id => typeof id !== 'string' || !id) || new Set(transactionIds).size !== transactionIds.length) throw new Error('ID transaksi kosong atau duplikat; periksa cadangan sebelum memulihkan.');
    for (const key of ['openingCash', 'cashCounts']) {
      if (state[key] == null) continue;
      if (typeof state[key] !== 'object' || Array.isArray(state[key])) throw new Error('Format saldo kas tidak valid.');
      for (const amount of Object.values(state[key])) {
        if (!Number.isSafeInteger(amount) || amount < 0) throw new Error('Saldo kas tidak valid.');
      }
    }
    if (!Array.isArray(state.queue)) {
      state.queue = state.transactions.filter(t => t.type !== 'cicilan_masuk').map((t, i) => ({...t, transactionId: t.id, status: i === 0 ? 'processing' : 'waiting'}));
    }
    const ids = new Set();
    state.queue = state.queue.filter(q => q && typeof q === 'object' && q.type !== 'cicilan_masuk').map(q => ({
      ...q, transactionId: q.transactionId || q.id,
      status: ['waiting', 'processing', 'ready', 'done'].includes(q.status) ? q.status : 'waiting'
    })).filter(q => {
      if (!q.transactionId || ids.has(q.transactionId)) return false;
      ids.add(q.transactionId);
      return true;
    }).sort((a, b) => `${a.date || ''} ${a.time || ''}`.localeCompare(`${b.date || ''} ${b.time || ''}`));
    for (const order of state.queue) {
      for (const row of [order, ...(Array.isArray(order.items) ? order.items : [])]) {
        for (const key of ['ekor', 'kg']) {
          row[key] = Number(row[key] || 0);
          if (!Number.isFinite(row[key]) || row[key] < 0) throw new Error('Angka antrean tidak valid.');
        }
      }
    }
    state.schemaVersion = 2;
    state.debtAsOf ||= today;
    return state;
  }

  function reportTotals(state, period = 'today', today = localDateKey()) {
    const transactions = state.transactions.filter(t => t.date <= today && (period !== 'today' || t.date === today));
    const supplies = state.supplies.filter(s => s.date <= today && (period !== 'today' || s.date === today));
    const sum = (rows, key) => Math.round(rows.reduce((total, row) => total + Number(row[key] || 0), 0) * 100) / 100;
    const sales = transactions.filter(t => t.type === 'tunai');
    const payments = transactions.filter(t => t.type === 'cicilan_masuk');
    const credit = transactions.filter(t => t.type === 'bon');
    const productSales = transactions.filter(t => ['tunai', 'bon'].includes(t.type));
    const cashSales = sum(sales, 'total');
    const cashPayments = sum(payments, 'total');
    const cashSupplies = sum(supplies.filter(s => /lunas|tunai/i.test(s.paymentStatus) && !/tempo|belum/i.test(s.paymentStatus)), 'totalModal');
    const openingCash = period === 'today' ? Number(state.openingCash?.[today] || 0) : 0;
    return {transactions, supplies, sales, payments, cashSales, cashPayments, cashSupplies,
      kg: sum(productSales, 'kg'), ekor: sum(productSales, 'ekor'), bon: sum(credit, 'total'),
      openingCash, cashIn: cashSales + cashPayments, net: openingCash + cashSales + cashPayments - cashSupplies};
  }

  function inventory(state, today = localDateKey()) {
    const supplied = state.supplies.filter(s => s.date <= today);
    const sold = state.transactions.filter(t => t.date <= today && ['tunai', 'bon'].includes(t.type));
    const balance = key => Math.round((supplied.reduce((n, s) => n + Number(s[key] || 0), 0) - sold.reduce((n, t) => n + Number(t[key] || 0), 0)) * 100) / 100;
    return {ekor: balance('ekor'), kg: balance('kg')};
  }

  // ID yang sama hanya dapat dicatat sekali; pemeriksaan sebelum perubahan saldo.
  function hasTransaction(state, id) {
    return state.transactions.some(t => t.id === id);
  }
  // Setoran melunasi saldo awal, disusul nota tertua (FIFO).
  function debtLedger(customer, transactions, today = localDateKey()) {
    const opening = customer.initialDebt || 0;
    const entries = transactions.filter(t => t.customerId === customer.id &&
      ['bon', 'cicilan_masuk'].includes(t.type) && t.date <= today)
      .reverse().sort((a,b) => (a.date + ' ' + (a.time || '')).localeCompare(b.date + ' ' + (b.time || '')));
    const lots = [{date:null, dueDate: opening > 0 ? (customer.dueDate || null) : null, left:opening, total:opening}];
    let billed = 0, paid = 0, head = 0, unallocated = 0, lastPayment = null, lastPaymentAmount = 0;
    for (const t of entries) {
      if (t.type === 'bon') {
        billed += t.total;
        lots.push({id:t.id,date:t.date,dueDate:t.dueDate || null,left:t.total,total:t.total, paidDate:null});
      } else {
        paid += t.total;
        lastPayment = t.date;
        lastPaymentAmount = t.total;
        let remaining = t.total;
        while (head < lots.length && remaining > 0) {
          const used = Math.min(remaining,lots[head].left);
          remaining -= used;
          lots[head].left -= used;
          if (!lots[head].left) { if (lots[head].date) lots[head].paidDate = t.date; head++; }
        }
        unallocated += remaining;
      }
    }
    const base = opening + billed;
    const computed = base - paid;
    const difference = customer.currentDebt - computed;
    const oldest = lots.find(lot => lot.left > 0);
    const age = !difference && !unallocated && oldest?.date ?
      Math.floor((Date.parse(today)-Date.parse(oldest.date))/86400000) : null;
    const outstandingSales = lots.slice(1).reduce((n,lot) => n + lot.left,0);
    const aging = {'0–30':0,'31–60':0,'61–90':0,'>90':0,'Tanpa tanggal':0};
    const dueAging = {'Belum jatuh tempo':0,'1–30 hari':0,'31–60 hari':0,'61–90 hari':0,'>90 hari':0,'Tanpa jatuh tempo':0};
    const classifyDue = (lot) => {
      if (!(lot.left > 0)) return;
      if (!lot.dueDate || !Number.isFinite(Date.parse(lot.dueDate))) {
        dueAging['Tanpa jatuh tempo'] += lot.left;
        return;
      }
      const overdue = Math.floor((Date.parse(today) - Date.parse(lot.dueDate)) / 86400000);
      if (overdue <= 0) dueAging['Belum jatuh tempo'] += lot.left;
      else if (overdue <= 30) dueAging['1–30 hari'] += lot.left;
      else if (overdue <= 60) dueAging['31–60 hari'] += lot.left;
      else if (overdue <= 90) dueAging['61–90 hari'] += lot.left;
      else dueAging['>90 hari'] += lot.left;
    };
    const invoices = lots.slice(1).map(lot => ({
      ...lot,
      ageDays: Math.max(0, Math.floor((Date.parse(today)-Date.parse(lot.date))/86400000)),
      overdueDays: lot.dueDate && Number.isFinite(Date.parse(lot.dueDate)) ? Math.max(0, Math.floor((Date.parse(today)-Date.parse(lot.dueDate))/86400000)) : null,
      settlementDays:lot.paidDate ? Math.floor((Date.parse(lot.paidDate)-Date.parse(lot.date))/86400000) : null
    }));
    aging['Tanpa tanggal'] = lots[0].left;
    classifyDue(lots[0]);
    for (const lot of invoices) {
      if (lot.left > 0) {
        aging[lot.ageDays <= 30 ? '0–30' : lot.ageDays <= 60 ? '31–60' : lot.ageDays <= 90 ? '61–90' : '>90'] += lot.left;
        classifyDue(lot);
      }
    }
    const allocated = paid - unallocated;
    return {opening,billed,paid,allocated,base,computed,difference,age,lastPayment,lastPaymentAmount,unallocated,aging,dueAging,invoices,
      outstandingSales,settledSales:billed-outstandingSales,entries:entries.reverse()};
  }

  return {debtLedger, hasTransaction, parseNumber, parseCurrency, localDateKey, normalizePhone, daysLate, nextQueueStatus, normalizeState, reportTotals, inventory};
});
