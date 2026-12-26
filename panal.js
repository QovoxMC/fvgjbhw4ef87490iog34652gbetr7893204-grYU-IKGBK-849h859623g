const RAW_SERVERS = [
  'https://alpah-py.mahmoudmomajeed.workers.dev',
  ''
];
const NORMALIZED_APIS = RAW_SERVERS.map(u => String(u || '').trim().replace(/\/+$/, '')).filter(Boolean).map(u => u.endsWith('/api') ? u : u + '/api');
window.PANEL_CONFIG = Object.freeze({
  api: NORMALIZED_APIS[0] || '',
  apis: Object.freeze(NORMALIZED_APIS),
  site: 'https://alpha-shaheen.pages.dev'
});
const Panel = (() => {
  const KEY = 'sc-panel-token';
  const THEME = 'sc-panel-theme';
  const root = document.documentElement;
  const session = {
    get() { try { return sessionStorage.getItem(KEY); } catch { return null; } },
    set(v) { try { sessionStorage.setItem(KEY, v); } catch {} },
    del() { try { sessionStorage.removeItem(KEY); } catch {} }
  };
  const local = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };
  const messages = {
    network: 'تعذر الاتصال بالخادم. تأكد من الإنترنت وحاول تاني.',
    invalid: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
    otp_wrong: 'كود التحقق غلط أو منتهي. اكتب الكود الحالي من التطبيق.',
    otp_locked: 'محاولات كود التحقق كتير غلط. استنى ربع ساعة وحاول تاني.',
    otp_expired: 'انتهت مهلة التفعيل. ابدأ من الأول.',
    weak_password: 'كلمة المرور لازم تكون من 10 لـ 64 حرف، وفيها حروف وأرقام (ومن غير مسافات).',
    locked: 'محاولات كتير غلط. الحساب اتقفل ربع ساعة.',
    disabled: 'الحساب ده موقوف. كلّم المسؤول عنك.',
    session: 'انتهت الجلسة. سجّل دخولك تاني.',
    forbidden: 'مش عندك صلاحية للعملية دي.',
    validation: 'في بيانات مش صحيحة. راجعها وحاول تاني.',
    pay_done: 'الطلب ده اتراجع قبل كده.',
    not_found: 'العنصر ده مش موجود أو اتحذف.',
    exists: 'رقم الطالب ده مستخدم في حساب تاني.',
    email_exists: 'البريد ده مستخدم في حساب تاني.',
    username_exists: 'اسم المستخدم ده موجود قبل كده.',
    duplicate: 'في مرحلتين بنفس الاسم.',
    confirm: 'كلمة التأكيد غير صحيحة.',
    wrong_password: 'كلمة المرور الحالية غلط.',
    reason_required: 'لازم تحدد سبب الرفض أو تكتبه.',
    note_required: 'اخترت «سبب تاني»، اكتب السبب في الملاحظة.',
    audience: 'حدد المراحل أو الأرقام اللي الإشعار هيظهر لها.',
    dates: 'ميعاد الانتهاء لازم يكون بعد ميعاد البداية.',
    site_url: 'فحص الموقع مش متاح دلوقتي. جرّب تاني بعد شوية.',
    manifest: 'تعذر قراءة قائمة ملفات الموقع. أعد رفع الموقع بالكامل أو تواصل مع المسؤول.',
    center: 'اختار السنتر والميعاد، أو خليه أونلاين.',
    file: 'في عنصر في المحاضرة من غير ملف أو الملف اتحذف. اختار ملف لكل عنصر.',
    file_used: 'الملف ده مستخدم في محاضرة. شيله من المحاضرة الأول.',
    drive_folder: 'فولدر حفظ الملفات غير جاهز. تواصل مع المسؤول عن إعداد المنصة.',
    drive_keys: 'خدمة رفع الملفات مش متاحة دلوقتي. جرّب تاني بعد شوية.',
    drive_auth: 'تعذر رفع الملف دلوقتي. جرّب تاني بعد شوية.',
    drive_quota: 'مساحة حفظ الملفات ممتلئة حالياً. تواصل مع الإدارة.',
    drive_scope: 'تعذر رفع الملف حالياً. جرّب تاني بعد شوية.',
    drive_access: 'تعذر حفظ الملف حالياً. جرّب تاني بعد شوية.',
    drive: 'تعذر إتمام عملية الملف الآن. جرّب تاني بعد شوية.',
    upload_expired: 'جلسة الرفع انتهت. ابدأ رفع الملف من الأول.',
    upload: 'تعذر رفع الصورة. حاول لاحقًا أو تواصل مع المسؤول.',
    exam_time: 'الامتحان لازم يكون له وقت (دقيقة على الأقل).',
    questions: 'كل سؤال محتاج نص، واختيارين على الأقل، وإجابة صح.',
    answers: 'حدد الإجابة الصح لكل صفحة.',
    too_long: 'الأسئلة طويلة أوي. قسّمها على أكتر من واجب.',
    slow: 'طلبات كتير ورا بعض. استنى دقيقة وحاول تاني.',
    sheet_locked: 'البيانات دي محمية ومش بتتعدل من هنا. عدّلها من القسم الخاص بيها.',
    conflict: 'في صف اتغير من وقت ما فتحت الصفحة. حدّث البيانات وراجع تعديلاتك تاني.',
    data_value: 'في قيمة غير مناسبة. راجع التواريخ والأرقام.',
    data_headers: 'أعمدة الملف مش مطابقة للقالب المطلوب. حمّل الملف الأول وعدّل عليه.',
    duplicate_id: 'في صفين بنفس المعرف. تأكد إن كل صف مختلف.',
    bad: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
    bad_password: 'كلمة المرور الحالية غلط.',
    totp_required: 'الحساب ده عليه تحقق بخطوتين. اكتب الكود من تطبيق المصادقة.',
    totp_bad: 'كود التحقق غلط أو منتهي. اكتب الكود الحالي من التطبيق.',
    totp_expired: 'انتهت مهلة التفعيل. ابدأ من الأول.',
    otp_required: 'الحساب ده عليه تحقق بخطوتين. اكتب الكود من تطبيق المصادقة.',
    blocked: 'تم حظر الطلب مؤقتاً لحماية المنصة.',
    server_missing: 'الخدمة غير متاحة دلوقتي. حاول تاني بعد شوية.',
    img_keys: 'خدمة رفع الصور غير مفعلة حاليًا. راجع إعدادات المنصة.',
    otp_unavailable: 'خدمة إرسال البريد غير متاحة حاليًا.',
    server: 'حصلت مشكلة مؤقتة. حاول تاني بعد شوية.'
  };
  const PERM_LABELS = {
    'students.view': 'عرض الطلاب وبياناتهم',
    'students.approve': 'تفعيل ورفض وإيقاف الطلاب',
    'students.edit': 'تعديل بيانات الطلاب',
    'students.password': 'تغيير كلمة مرور الطالب',
    'students.logout': 'إنهاء جلسات الطالب',
    'students.devices': 'عرض وإعادة ضبط بصمات الأجهزة',
    'students.delete': 'حذف الطلاب',
    'stages.edit': 'المراحل الدراسية',
    'courses.edit': 'الدورات والمحاضرات',
    'centers.edit': 'السناتر والمواعيد',
    'notices.edit': 'إشعارات الطلاب',
    'community.manage': 'إدارة المجتمع',
    'assess.edit': 'إنشاء وتعديل الواجبات والامتحانات والإجابات',
    'results.view': 'عرض الدرجات',
    'media.upload': 'رفع الفيديوهات والملفات',
    'media.delete': 'حذف الملفات المرفوعة',
    'codes.create': 'إنشاء الأكواد',
    'codes.manage': 'إيقاف وتفعيل الأكواد',
    'wallet.view': 'محافظ الطلاب ومشترياتهم',
    'payments.review': 'مراجعة طلبات الدفع (فودافون كاش)',
    'settings.edit': 'إعدادات الموقع والصيانة والتسجيل',
    'contacts.edit': 'أرقام التواصل وصفحة «عن المنصة»',
    'staff.manage': 'إنشاء وإدارة الحسابات',
    'security.manage': 'الحماية والحظر',
    'logs.view': 'عرض سجل الأمان',
    'logs.clear': 'مسح سجل الأمان',
    'audit.view': 'عرض سجل العمليات',
    'audit.clear': 'مسح سجل العمليات',
    'data.view': 'عرض كل البيانات',
    'data.export': 'تحميل كل البيانات',
    'data.edit': 'تعديل وحذف وإضافة صفوف بعد المراجعة',
    'data.import': 'استبدال الأوراق من ملف Excel',
    'system.view': 'كشف الخادم والملفات',
    'system.run': 'تشغيل دوال الصيانة'
  };
  const GROUP_LABELS = { students: 'الطلاب', content: 'المحتوى', assess: 'الواجبات والامتحانات', media: 'الملفات', money: 'الأكواد والمحافظ', site: 'الموقع', team: 'الفريق', security: 'الأمان والسجلات', data: 'البيانات', system: 'الخادم' };
  const ROLE_LABELS = { developer: 'مطور', owner: 'مالك', staff: 'موظف' };
  const STATUS = { wait: ['تحت المراجعة', 'warn'], done: ['مفعّل', 'ok'], ban: ['موقوف', 'bad'], reject: ['مرفوض', 'bad'], active: ['نشط', 'ok'], disabled: ['موقوف', 'bad'] };
  function applyTheme(t) {
    root.dataset.theme = t;
    document.querySelectorAll('[data-theme-toggle] use').forEach(u => u.setAttribute('href', t === 'dark' ? '#i-sun' : '#i-moon'));
  }
  applyTheme(local.get(THEME) === 'light' ? 'light' : 'dark');
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-theme-toggle]')) return;
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(t);
    local.set(THEME, t);
  });
  const APIS = window.PANEL_CONFIG.apis;
  let apiIdx = (() => { const rnd = () => (APIS.length > 1 ? Math.floor(Math.random() * APIS.length) : 0); try { const raw = sessionStorage.getItem('sc-panel-api'); if (raw === null) return rnd(); const v = Number(raw); return Number.isInteger(v) && v >= 0 && v < APIS.length ? v : rnd(); } catch { return rnd(); } })();
  function setApiIdx(idx) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= APIS.length || idx === apiIdx) return;
    apiIdx = idx;
    try { sessionStorage.setItem('sc-panel-api', String(idx)); } catch {}
  }
  async function apiOnce(idx, action, payload) {
    if (!APIS.length) return { ok: false, code: 'server_missing', _retry: false };
    if (!APIS[idx]) return { ok: false, code: 'server_missing', _retry: false };
    let res;
    try {
      res = await fetch(APIS[idx], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...payload }),
        credentials: 'omit',
        signal: AbortSignal.timeout(60000)
      });
    } catch { return { ok: false, code: 'network', _retry: true }; }
    try {
      const data = await res.json();
      if (!data || typeof data.ok !== 'boolean') return { ok: false, code: 'server', _retry: true };
      if (res.status >= 500 || res.status === 429 || data.code === 'server' || data.code === 'slow') data._retry = true;
      data._serverIdx = idx;
      return data;
    } catch { return { ok: false, code: res.status === 403 ? 'forbidden' : 'server', _retry: res.status >= 500 || res.status === 429 }; }
  }
  const serverHealth = APIS.map(() => ({ fails: 0, cooldownUntil: 0, latencyMs: 0 }));
  function rankedServers(preferred) {
    const now = Date.now();
    return APIS.map((_, i) => i).sort((a, b) => {
      const ha = serverHealth[a], hb = serverHealth[b];
      const ca = ha.cooldownUntil > now ? 1 : 0, cb = hb.cooldownUntil > now ? 1 : 0;
      if (ca !== cb) return ca - cb;
      if (a === preferred) return -1;
      if (b === preferred) return 1;
      return (ha.latencyMs || 9999) - (hb.latencyMs || 9999);
    });
  }
  const SAFE = /^admin\.(me|overview|stages|notices|community|content|centers|media|codes|events|blocks|settings|staff|health|files|audit|assess|assessGet|results|data|dataExport|eventsExport|students|studentDevices|studentMoney|fileViewers|mediaTicket)$/;
  async function api(action, payload = {}, opts = {}) {
    const pref = typeof opts.serverIdx === 'number' && opts.serverIdx >= 0 && opts.serverIdx < APIS.length ? opts.serverIdx : apiIdx;
    const ranked = rankedServers(pref);
    const order = APIS.length <= 1 ? [pref] : (opts.noFailover ? [pref] : !SAFE.test(action) ? [ranked[0]] : ranked);
    let best = null;
    for (const idx of order) {
      const t0 = performance.now();
      const res = await apiOnce(idx, action, payload);
      const ms = Math.round(performance.now() - t0);
      if (res._retry) {
        const h = serverHealth[idx]; h.fails++; h.cooldownUntil = Date.now() + Math.min(60000, 4000 * (1 << Math.min(h.fails - 1, 4)));
      } else {
        serverHealth[idx] = { fails: 0, cooldownUntil: 0, latencyMs: ms };
      }
      if (!best || (!res._retry && best._retry) || (res.code !== 'network' && best.code === 'network')) best = res;
      if (!res._retry) {
        if (idx !== apiIdx && !opts.noFailover) setApiIdx(idx);
        break;
      }
    }
    const data = best || { ok: false, code: 'network' };
    delete data._retry;
    return data;
  }
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v === null || v === undefined) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'selected') el[k] = !!v;
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    return el;
  }
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-' + name); svg.append(use);
    return svg;
  }
  function date(v, withTime) {
    const d = v ? new Date(v) : null;
    if (!d || Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('ar-EG', withTime ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function pill(status) { const s = STATUS[status] || [status || '—', '']; return h('span', { class: 'pill', 'data-tone': s[1], text: s[0] }); }
  function busy(btn, on) { if (!btn) return; btn.disabled = on; btn.classList.toggle('loading', on); btn.setAttribute('aria-busy', String(on)); }
  /* ---- Centered Popup Notifications (Admin Panel) ---- */
  const PANEL_DEV_RE = /(failed to fetch|networkerror|typeerror|syntaxerror|referenceerror|unexpected token|json\.parse|\bcors\b|\berr_[a-z_]+|\bhttp\s*[45]\d\d\b|workers\.dev|d1_error|sqlite|wrangler|cloudflare|stack\s*trace|undefined is not|cannot read prop|اعدادات\s+الوركر|إعدادات\s+الوركر|بايندنج|متغيرات\s+البيئة)/i;
  const PANEL_LOADING_RE = /^(جاري |جارٍ |يتم )/;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function sanitizePanelMsg(raw, type) {
    const t = String(raw || '').trim();
    if (!t) return '';
    if (PANEL_DEV_RE.test(t)) {
      return type === 'success'
        ? 'تمت العملية بنجاح.'
        : 'حدث خطأ في الاتصال بالخادم. جرّب تاني بعد شوية.';
    }
    return t;
  }
  function makePopupIcon(type) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(SVG_NS, 'path');
    if (type === 'success') p.setAttribute('d', 'M5 12.5l4.5 4.5L19 7.5');
    else if (type === 'error') p.setAttribute('d', 'M6.5 6.5l11 11M17.5 6.5l-11 11');
    else p.setAttribute('d', 'M12 11v5M12 7.5h.01');
    svg.append(p);
    return svg;
  }
  let popupStack = null;
  function getPopupStack() {
    if (!popupStack || !popupStack.isConnected) {
      popupStack = document.createElement('div');
      popupStack.id = 'alpha-popups';
      popupStack.className = 'alpha-popups';
      popupStack.setAttribute('aria-live', 'assertive');
      popupStack.setAttribute('aria-atomic', 'true');
      document.body.append(popupStack);
    }
    return popupStack;
  }
  function panelNotify(text, type = 'error') {
    const kind = type === 'success' ? 'success' : type === 'info' ? 'info' : 'error';
    const clean = sanitizePanelMsg(text, kind);
    if (!clean) return;
    if (kind === 'info' && PANEL_LOADING_RE.test(clean)) return;
    // Default 3s; scales gently with message length up to 5.4s max
    const duration = Math.min(5400, Math.max(3000, 3000 + Math.max(0, clean.length - 32) * 32));
    const host = getPopupStack();
    while (host.children.length >= 2) host.firstElementChild.remove();
    const card = document.createElement('div');
    card.className = `alpha-popup alpha-popup-${kind}`;
    card.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    card.style.setProperty('--popup-ms', `${duration}ms`);
    const iconWrap = document.createElement('span');
    iconWrap.className = 'alpha-popup-icon';
    iconWrap.append(makePopupIcon(kind));
    const msg = document.createElement('p');
    msg.className = 'alpha-popup-msg';
    msg.textContent = clean;
    const bar = document.createElement('span');
    bar.className = 'alpha-popup-bar';
    card.append(iconWrap, msg, bar);
    host.append(card);
    let closed = false, timer = 0;
    const dismiss = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      card.classList.add('is-leaving');
      setTimeout(() => card.remove(), 260);
    };
    card.addEventListener('click', dismiss);
    timer = setTimeout(dismiss, duration);
  }
  window.alphaNotify = panelNotify;
  function alert(el, text, type = 'error') {
    if (el) {
      const showInline = !!(text && type === 'info');
      el.textContent = showInline ? sanitizePanelMsg(text, type) : '';
      el.dataset.type = type;
      el.hidden = !showInline;
    }
    if (text && (type === 'error' || type === 'success' || type === 'info')) {
      panelNotify(text, type);
    }
  }
  const workerOrigin = idx => new URL(APIS[typeof idx === 'number' && idx >= 0 && idx < APIS.length ? idx : apiIdx]).origin;
  return { workerOrigin, apis: () => APIS.slice(), currentApiIndex: () => apiIdx, setApiIndex: setApiIdx, api, h, icon, date, pill, busy, alert, notify: panelNotify, message: c => messages[c] || (!c || c === 'server' ? messages.server : 'تعذر إتمام الطلب الآن. راجع البيانات وحاول مرة أخرى.'), PERM_LABELS, GROUP_LABELS, ROLE_LABELS, token: session.get, setToken: session.set, clearToken: session.del };
})();
