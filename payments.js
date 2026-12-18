window.PanelPayments = (() => {
  const K = window.Kit;
  const { h, icon, call, setView, failed, tone, note, card, field, select, grid, pager, openDialog, dlg, busy, alert, message, date } = K;
  const state = { state: 'pending', q: '', offset: 0 };
  const KIND = { course: 'دورة', lecture: 'محاضرة', wallet: 'شحن رصيد' };
  const STATUS = { pending: ['بانتظار المراجعة', 'warn'], approved: ['تم التفعيل', 'ok'], rejected: ['مرفوض', 'bad'] };
  const key = () => 'payments:' + JSON.stringify([state.state, state.q, state.offset]);
  const prefetch = () => K.get(key(), () => call('admin.payments', { state: state.state, q: state.q, offset: state.offset }));

  function showReceipt(p) {
    const img = h('img', { class: 'receipt-img', src: p.imageUrl || '', alt: 'إيصال التحويل', referrerpolicy: 'no-referrer' });
    const open = h('a', { class: 'btn outline small', href: p.imageUrl || '#', target: '_blank', rel: 'noopener noreferrer' }, icon('image'), 'فتح في تبويب');
    openDialog('إيصال ' + (p.name || ''), [h('div', { class: 'receipt-box' }, img), h('p', { class: 'muted small', text: 'قارن المبلغ ورقم المحفظة ورقم العملية في الإيصال بالبيانات المسجلة.' })], [open, h('button', { class: 'btn outline', type: 'button', onclick: () => dlg.close() }, 'إغلاق')]);
  }

  function reviewDialog(p, decision, done) {
    const box = note();
    const reason = h('input', { maxlength: 200, placeholder: decision === 'reject' ? 'سبب الرفض (هيظهر للطالب)' : 'ملاحظة اختيارية' });
    const approve = decision === 'approve';
    const go = h('button', { class: 'btn ' + (approve ? 'primary' : 'outline'), type: 'button', onclick: async e => {
      if (!approve && !reason.value.trim()) { alert(box, 'اكتب سبب الرفض عشان الطالب يعرف.'); reason.focus(); return; }
      busy(e.currentTarget, true);
      const x = await call('admin.paymentReview', { id: p.id, decision, note: reason.value.trim() });
      busy(e.currentTarget, false);
      if (!x.ok) { alert(box, message(x.code)); if (x.code === 'pay_done') { dlg.close(); done(); } return; }
      dlg.close(); done();
    } }, approve ? 'تأكيد التفعيل' : 'تأكيد الرفض');
    const what = p.kind === 'wallet' ? 'هيتضاف ' + p.amount + ' جنيه لمحفظة الطالب.' : 'هيتفتح للطالب: ' + p.title + '.';
    openDialog(approve ? 'قبول الطلب' : 'رفض الطلب', [h('p', { text: p.name + ' · ' + p.phone }), h('p', { class: 'muted', text: approve ? what : 'الطلب هيتقفل والطالب هيشوف السبب.' }), field('السبب', reason), box], [go, h('button', { class: 'btn outline', type: 'button', onclick: () => dlg.close() }, 'إلغاء')]);
  }

  async function payNumber() {
    if (!K.can(['contacts.edit', 'settings.edit'])) return null;
    const r = await K.get('settings', () => call('admin.settings'));
    if (!r.ok) return null;
    const s = r.settings;
    const msg = note('success');
    const number = h('input', { dir: 'ltr', inputmode: 'numeric', maxlength: 11, value: s.pay_number || '', placeholder: '01xxxxxxxxx', autocomplete: 'off' });
    const text = h('textarea', { rows: 2, maxlength: 400, value: s.pay_note || '', placeholder: 'تعليمات للطالب (اختياري)' });
    const save = h('button', { class: 'btn primary', type: 'button', onclick: async e => {
      const v = number.value.trim();
      if (v && !/^01[0125][0-9]{8}$/.test(v)) { alert(msg, 'الرقم لازم يكون رقم موبايل مصري صحيح.'); return; }
      busy(e.currentTarget, true);
      const x = await call('admin.settingsSave', { settings: { pay_number: v, pay_note: text.value.trim() } });
      busy(e.currentTarget, false);
      if (!x.ok) { alert(msg, message(x.code)); return; }
      K.drop('settings');
      msg.dataset.type = 'success'; msg.textContent = 'تم حفظ بيانات الدفع.'; msg.hidden = false;
    } }, 'حفظ');
    return h('div', { class: 'form-grid pay-setup' }, field('رقم فودافون كاش اللي الطلاب بيحولوا عليه', number), field('تعليمات الدفع', text, '', true), h('div', {}, save), msg);
  }

  async function view() {
    const r = await prefetch();
    if (!r.ok) return failed(r, view);
    const setup = await payNumber();
    const q = h('input', { type: 'search', value: state.q, placeholder: 'اسم أو رقم الطالب أو المحفظة أو العملية', maxlength: 60 });
    const fs = select([['pending', 'بانتظار المراجعة (' + r.counts.pending + ')'], ['approved', 'تم التفعيل (' + r.counts.approved + ')'], ['rejected', 'مرفوضة (' + r.counts.rejected + ')'], ['', 'الكل']], state.state);
    const run = () => { state.q = q.value.trim(); state.state = fs.value; state.offset = 0; K.loading(); view(); };
    fs.addEventListener('change', run);
    const search = h('form', { class: 'toolbar code-filters', role: 'search', onsubmit: e => { e.preventDefault(); run(); } }, field('بحث', q), field('الحالة', fs), h('button', { class: 'btn outline', type: 'submit' }, icon('search'), 'بحث'));
    const after = () => { K.drop('payments'); K.loading(); view(); };
    const rows = r.items.map(p => {
      const st = STATUS[p.status] || [p.status, ''];
      const acts = p.status === 'pending' ? h('div', { class: 'toolbar' },
        h('button', { class: 'btn primary small', type: 'button', onclick: () => reviewDialog(p, 'approve', after) }, icon('check'), 'قبول'),
        h('button', { class: 'btn outline small', type: 'button', onclick: () => reviewDialog(p, 'reject', after) }, icon('x'), 'رفض')) : h('small', { class: 'muted', text: (p.reviewedBy ? p.reviewedBy + ' · ' : '') + (p.reviewedAt ? date(p.reviewedAt, true) : '') + (p.note ? ' · ' + p.note : '') });
      return [
        h('div', {}, h('b', { text: p.name }), h('div', { class: 'muted small num', dir: 'ltr', text: p.phone })),
        h('div', {}, h('b', { text: KIND[p.kind] || p.kind }), h('div', { class: 'muted small', text: p.title })),
        h('b', { class: 'num', text: p.amount + ' ج' }),
        h('div', {}, h('span', { class: 'num', dir: 'ltr', text: p.sender }), p.ref ? h('div', { class: 'muted small num', dir: 'ltr', text: p.ref }) : null),
        p.imageUrl ? h('button', { class: 'btn outline small', type: 'button', onclick: () => showReceipt(p) }, icon('image'), 'الإيصال') : '—',
        h('small', { text: date(p.createdAt, true) }),
        tone(st[0], st[1]),
        acts
      ];
    });
    setView(card('طلبات الدفع', 'فودافون كاش. راجع الإيصال وقارنه بالمبلغ والرقم، وبعدين اقبل أو ارفض.', null,
      setup ? h('details', { class: 'pay-setup-box' }, h('summary', { text: 'بيانات الدفع اللي بتظهر للطلاب' }), setup) : null,
      search,
      grid(['الطالب', 'المطلوب', 'المبلغ', 'المحفظة / العملية', 'الإيصال', 'التاريخ', 'الحالة', 'إجراء'], rows, 'مفيش طلبات.'),
      pager(r.more || state.offset ? state.offset + r.items.length + (r.more ? 1 : 0) : r.items.length, state.offset, 40, o => { state.offset = o; K.loading(); view(); })));
  }
  return { view, prefetch };
})();
