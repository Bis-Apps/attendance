/*
 * Attendance System - pages: app.js
 * Phase 3, Stage D, step 8 (students, enrollment, holidays, dd/mm/yyyy dates, loading speed). Version 1.0.0
 *
 * Sign-in (as proven in step 1c), the menu built from the user's roles, the
 * accounts screens (Owner and Admin) and the academic structure screens (step 4:
 * years, terms, levels, absence policies; step 5: groups, courses, term offerings and
 * group offerings; Supervisors see them read-only) and the staff screens (step 6: staff,
 * sign-in accounts for staff, teaching assignments; Professors and TAs see their own
 * assignments) and the classes (step 7: lectures and sections of each week, delay,
 * cancel, make-up, staff on each class; Professors and TAs see their own classes in
 * "حصصي"), and step 8: the students screen (add, edit, transfer, repeat or elective course,
 * end a course, status), the holidays page, course plan fields, every date shown and typed as
 * dd/mm/yyyy (stored as yyyy-mm-dd), and faster loading (the lists a screen needs come in one
 * call and are kept until something is saved; whole weeks of classes in one page). The page only shows and asks: every rule and
 * permission is checked again by the backend (Stage B 3, "hiding is not security").
 * The session token is kept in page memory only (Stage B 2): closing or reloading
 * the page signs out.
 */
(function () {
  'use strict';
  var CFG = window.ATTENDANCE_CONFIG || {};
  var ROLE_AR = { Owner: 'مالك النظام', Admin: 'مسؤول', Supervisor: 'مشرف', Professor: 'أستاذ', TA: 'معيد' };
  var ROLES = ['Owner', 'Admin', 'Supervisor', 'Professor', 'TA'];
  var FIELD_AR = {
    REQUIRED: 'هذا الحقل مطلوب.',
    INVALID_EMAIL: 'البريد الإلكتروني غير صحيح.',
    DUPLICATE_RECORD: 'مسجل بالفعل في النظام.',
    TOO_LONG: 'النص أطول من المسموح.',
    INVALID_TEXT: 'النص غير صالح.',
    FORMULA_NOT_ALLOWED: 'لا يمكن أن يبدأ النص بعلامة =.',
    INVALID_FOREIGN_KEY: 'السجل المرتبط غير موجود.',
    NOT_IN_LIST: 'قيمة غير مسموح بها.',
    UNKNOWN_FIELD: 'حقل غير معروف.',
    INVALID_YEAR_LABEL: 'اكتب العام بالشكل 2026/2027 (السنة الثانية تلي الأولى).',
    END_BEFORE_START: 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية.',
    OUTSIDE_YEAR: 'التاريخ خارج العام الدراسي.',
    EXCLUDES_TERM: 'يوجد فصل دراسي خارج هذه التواريخ.',
    OUT_OF_RANGE: 'القيمة خارج المدى المسموح.',
    INVALID_INTEGER: 'اكتب رقماً صحيحاً.',
    INVALID_DATE: 'تاريخ غير صحيح.',
    WEEKS_LONGER_THAN_TERM: 'آخر أسبوع دراسة يبدأ بعد تاريخ نهاية الفصل. يحفظ ذلك مالك النظام فقط.',
    INACTIVE_LEVEL: 'هذا المستوى غير مفعّل.',
    INACTIVE_COURSE: 'هذا المقرر غير مفعّل.',
    INVALID_COURSE_CODE: 'الكود حروف إنجليزية كبيرة وأرقام فقط، مثل BIS201.',
    PREREQ_SELF: 'لا يكون المقرر متطلباً لنفسه.',
    PREREQ_LOOP: 'هذا الاختيار يجعل المتطلبات تدور في حلقة.',
    WRONG_YEAR_OR_LEVEL: 'المجموعة ليست من عام ومستوى هذا المقرر.',
    STAFF_NOT_ACTIVE: 'عضو هيئة التدريس ليس في حالة «يعمل».',
    CGO_CLOSED: 'المقرر مغلق أو ملغى لهذه المجموعة.',
    NO_SECTION: 'هذا المقرر ليس له سكشن.',
    NEEDS_FACULTY: 'المحاضرات لأعضاء هيئة التدريس فقط (أستاذ، أستاذ مساعد، مدرس).',
    OUTSIDE_TERM: 'التاريخ خارج تواريخ الفصل.',
    ALREADY_ASSIGNED: 'مكلّف بالفعل بهذا المقرر لهذه المجموعة في نفس الفترة.',
    MAIN_TAKEN: 'للمجموعة القائم الأساسي المسموح به في هذه الفترة (محاضر واحد، أو اثنان للسكشن). اختر «بديل» أو أنهِ التكليف الحالي.',
    NOT_LINKED: 'مجموعات غير مرتبطة بهذا المقرر.',
    NO_GROUPS: 'لا توجد مجموعات مفتوحة لهذا المقرر.',
    HAS_LECTURES: 'له تكليفات محاضرات قائمة، فلا يتغير لقبه إلى لقب لا يُسمح له بالمحاضرات.',
    INVALID_LIST: 'قائمة غير صحيحة.',
    INVALID_TIME: 'اكتب الوقت بالشكل 09:30.',
    INVALID_FORMAT: 'قيمة غير صحيحة.',
    WEEK_OUTSIDE_TERM: 'رقم الأسبوع خارج أسابيع الدراسة في هذا الفصل.',
    WEEK_TAKEN: 'لهذه المجموعة محاضرة أو سكشن من هذا المقرر في هذا الأسبوع بالفعل.',
    NOT_SCHEDULED: 'متاح فقط قبل بدء الحصة (وهي مجدولة).',
    NOT_CANCELLABLE: 'لا تُلغى حصة منتهية أو ملغاة.',
    NOT_CANCELLED: 'الحصة التعويضية لحصة ملغاة فقط.',
    HAS_MAKEUP: 'لهذه الحصة حصة تعويضية بالفعل.',
    NOT_OPEN_FOR_STAFF: 'لا يُضاف أعضاء لحصة منتهية أو ملغاة.',
    ASSIGNMENT_MISMATCH: 'هذا التكليف ليس لهذا المقرر والمجموعة والنوع في تاريخ الحصة.',
    ALREADY_ON_SESSION: 'هذا العضو مُسند لهذه الحصة بالفعل.',
    SESSION_FULL: 'اكتمل العدد: المحاضرة لعضو واحد، والسكشن لعضوين على الأكثر.',
    STAFF_NOT_VALID: 'تكليف هذا العضو لا يشمل التاريخ الجديد:',
    NO_ACTIVE_TERM: 'لا يوجد فصل جارٍ.',
    GROUP_NOT_OPEN: 'المجموعة يجب أن تكون مجموعة عادية مفعّلة في العام الحالي.',
    OWNER_ONLY: 'يعدّله مالك النظام فقط.',
    INVALID_STATUS_MOVE: 'لا يمكن الانتقال من الحالة الحالية إلى هذه الحالة.',
    HAS_ACTIVE_ENROLLMENTS: 'للطالب مقررات مسجلة ما زالت قائمة، عددها:',
    STUDENT_NOT_ACTIVE: 'الطالب ليس مقيداً (منسحب أو متخرج).',
    NO_HOME_GROUP: 'لا توجد للطالب مجموعة حالية.',
    SAME_GROUP: 'الطالب في هذه المجموعة بالفعل.',
    BEFORE_MEMBERSHIP: 'تاريخ النقل يجب أن يكون بعد بداية المجموعة الحالية، وهي:',
    NOT_HOME_GROUP: 'التسجيل «أساسي» يكون في مجموعة الطالب فقط. للمقرر مع مجموعة أخرى اختر «إعادة / مع مجموعة أخرى».',
    ALREADY_ENROLLED: 'الطالب مسجل في هذا المقرر هذا الفصل بالفعل:',
    NOT_ACTIVE: 'هذا التسجيل منتهٍ بالفعل.',
    HOLIDAY: 'هذا اليوم إجازة:'
  };
  var RULE_AR = {
    'C-2': 'لا تبدأ الحصة قبل يومها.',
    B10: 'فات موعد هذه الحصة ولم تبدأ: يؤجلها المسؤول إلى اليوم ثم تبدأ، أو يلغيها.',
    B13: 'لا يتغير الغياب بعد إنهاء الحصة إلا من مالك النظام، مع ذكر السبب.',
    B11: 'الطالب غير مسجل في هذا المقرر لهذه المجموعة في تاريخ الحصة.',
    B18: 'تم البت في هذه المراجعة من قبل.',
    U24: 'لكل بريد إلكتروني حساب واحد فقط.',
    U25: 'لكل عضو هيئة تدريس حساب واحد فقط.',
    U27: 'هذا الدور ممنوح لهذا الحساب بالفعل.',
    U28: 'يجب أن يبقى للنظام مالك واحد بحساب مفعّل.',
    U02: 'هذا العام مسجل بالفعل.',
    U03: 'يكون عام واحد فقط هو العام الحالي.',
    U04: 'لكل عام فصل أول واحد وفصل ثانٍ واحد وفصل صيفي واحد.',
    U05: 'يوجد فصل آخر جارٍ بالفعل. أغلقه أولاً.',
    U06: 'رقم المستوى مستخدم بالفعل.',
    U22: 'لكل فصل سياسة واحدة للمحاضرات وواحدة للسكاشن.',
    B05: 'توجد محاضرات أو سكاشن ستقع خارج تواريخ الفصل أو عدد أسابيعه.',
    B21: 'يجب ضبط سياستي الغياب (المحاضرات والسكاشن) قبل بدء الفصل، ويضبطهما المالك فقط.',
    'C-5': 'لا يمكن إغلاق الفصل وفيه محاضرة أو سكشن مفتوح لم يُنهَ بعد.',
    U07: 'رقم المجموعة مستخدم بالفعل في هذا المستوى وهذا العام.',
    U11: 'كود المقرر مستخدم بالفعل.',
    U12: 'هذا المقرر مضاف بالفعل لهذا الفصل.',
    U13: 'هذا المقرر مضاف بالفعل لهذه المجموعة.',
    B01: 'المجموعة يجب أن تكون من نفس العام والمستوى، ولا يتغير ذلك بعد ربط المجموعات أو الطلاب.',
    B02: 'السكشن للمقررات التي لها سكشن فقط، ولا يُلغى السكشن مع وجود تكليفات أو سكاشن مسجلة له.',
    B19: 'لا يُلغى ما له محاضرات أو سكاشن مسجلة؛ يُغلق بدلاً من ذلك.',
    'S4-2': 'نقل الفصل إلى عام دراسي آخر لمالك النظام فقط.',
    'S4-3': 'حفظ فصل يبدأ آخر أسابيعه بعد تاريخ نهايته لمالك النظام فقط.',
    'S4-4': 'تغيير تواريخ العام الدراسي لمالك النظام فقط، ولا يمكن تغيير فصل مغلق.',
    B20: 'دورا الأستاذ والمعيد يحتاجان ربط الحساب بسجل عضو هيئة تدريس، ولا يُمنح حساب النظام أي دور، ودورا المالك والمسؤول يمنحهما المالك فقط.',
    U14: 'لكل بريد إلكتروني سجل واحد في هيئة التدريس.',
    U15: 'لا يتكرر تكليف نفس العضو بنفس المقرر والمجموعة والنوع في فترتين متداخلتين.',
    B03: 'المحاضرات لأعضاء هيئة التدريس (أستاذ، أستاذ مساعد، مدرس) فقط، والسكاشن لأي لقب.',
    B04: 'التكليف الجديد لعضو في حالة «يعمل» فقط.',
    'S6-1': 'في الوقت نفسه: محاضر أساسي واحد للمجموعة، وحتى اثنين أساسيين للسكشن. البدلاء بلا حد.',
    'S6-2': 'تاريخا التكليف داخل تواريخ الفصل.',
    'S6-3': 'لا تكليف جديد لمقرر مغلق أو ملغى.',
    B06: 'من يدرّس الحصة يجب أن يكون مكلّفاً بنفس المقرر والمجموعة والنوع في تاريخها، وللمحاضرة عضو واحد وللسكشن عضو أو اثنان.',
    B07: 'الحصة التعويضية لحصة ملغاة، بنفس المقرر والمجموعة والنوع والأسبوع.',
    B08: 'الحصة: مجدولة ← جارية ← منتهية، أو تُلغى وهي مجدولة أو جارية. المنتهية والملغاة لا تتغير.',
    B09: 'يُغيَّر تاريخ الحصة ووقتها قبل بدئها فقط، مع ذكر السبب، ويبقى رقم الأسبوع كما هو.',
    U16: 'لكل مقرر ومجموعة محاضرة واحدة وسكشن واحد في الأسبوع (الملغاة لا تُحسب).',
    U17: 'لكل حصة ملغاة حصة تعويضية واحدة.',
    U18: 'لا يتكرر نفس التكليف في الحصة.',
    U19: 'لا يتكرر نفس العضو في الحصة.',
    'S7-1': 'لا حصص جديدة لمقرر مغلق أو ملغى لهذه المجموعة.',
    'S7-2': 'تغيير الموعد الأسبوعي يشمل الحصص المجدولة فقط، ويُنفَّذ كله أو لا شيء.',
    U08: 'هذا الرقم الجامعي مسجل لطالب آخر.',
    U09: 'هذا البريد مسجل لطالب آخر.',
    U20: 'لا يُسجَّل الطالب في نفس المقرر مرتين في نفس الفصل.',
    U29: 'هذا اليوم مسجل إجازة بالفعل.',
    B14: 'التسجيل «أساسي» في مجموعة الطالب فقط، و«الإعادة» تحتاج ملاحظة.',
    B15: 'النقل ينهي المجموعة القديمة ويبدأ الجديدة في نفس الخطوة، مع نقل المقررات.',
    B22: 'للطالب مجموعة حالية واحدة، والسجل القديم يبقى.',
    'C-3': 'لا يتخرج الطالب وله مقررات مسجلة قائمة. أنهِ تسجيلاتها أولاً.',
    'C-6': 'يُنهى التسجيل القائم فقط، مع ذكر السبب.',
    'S8-1': 'إضافة إجازة تلغي حصص ذلك اليوم المجدولة.',
    'S8-2': 'لا حصة ولا تعويض ولا تأجيل في يوم إجازة.',
    NOT_YET: 'لا تبدأ الحصة قبل موعدها (يومها).',
    OVERDUE: 'فات موعد هذه الحصة ولم تبدأ. يؤجلها المسؤول إلى اليوم ثم تبدأ، أو يلغيها.',
    NO_STAFF: 'لا يوجد عضو هيئة تدريس مسند لهذه الحصة.',
    NOT_HELD: 'الحصة ليست جارية الآن.',
    NOT_SCHEDULED: 'الحصة ليست مجدولة.',
    STALE_PAGE: 'عدّل زميل الغياب بعد فتحك للصفحة. أعد فتح الحصة.',
    STUDENT_NOT_ELIGIBLE: 'طالب غير مسجل في هذه الحصة.',
    NOT_PENDING: 'تم البت في هذه المراجعة من قبل.',
    NOT_FINALIZED: 'الحصة لم تنته بعد.',
    'S8-5': 'النقل داخل نفس العام ونفس الفرقة فقط.',
    'S8-6': 'الحالات: مقيد ↔ موقوف، والمنسحب يمكن إعادة قيده، والمتخرج نهائي.'
  };
  var PAGE_SIZE = 50;
  var TERM_AR = { First: 'الفصل الأول', Second: 'الفصل الثاني', Summer: 'الفصل الصيفي' };
  var SEMSTATUS_AR = { Planned: 'مخطط', Active: 'جارٍ', Closed: 'مغلق' };
  var TYPE_AR = { Lecture: 'المحاضرات', Section: 'السكاشن' };
  var OFFSTATUS_AR = { Planned: 'مخطط', Active: 'جارٍ', Closed: 'مغلق', Cancelled: 'ملغى' };
  var TITLE_AR = { Professor: 'أستاذ', AssociateProfessor: 'أستاذ مساعد', Lecturer: 'مدرس', AssistantLecturer: 'مدرس مساعد', TeachingAssistant: 'معيد' };
  var STAFFSTATUS_AR = { Active: 'يعمل', OnLeave: 'في إجازة', Inactive: 'متوقف' };
  var ASGROLE_AR = { Main: 'أساسي', Substitute: 'بديل' };
  var ONE_TYPE_AR = { Lecture: 'محاضرة', Section: 'سكشن' };
  var ASGSTATE_AR = { Current: 'قائم', Upcoming: 'يبدأ لاحقاً', Ended: 'منتهٍ' };
  var SESSTATUS_AR = { Scheduled: 'مجدولة', Held: 'جارية', Finalized: 'منتهية', Cancelled: 'ملغاة' };
  var DAY_AR = { Saturday: 'السبت', Sunday: 'الأحد', Monday: 'الاثنين', Tuesday: 'الثلاثاء', Wednesday: 'الأربعاء', Thursday: 'الخميس', Friday: 'الجمعة' };
  var WEEK_DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  var JS_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var STUSTATUS_AR = { Active: 'مقيد', Suspended: 'موقوف', Withdrawn: 'منسحب', Graduated: 'متخرج' };
  var STU_MOVES = { Active: ['Suspended', 'Withdrawn', 'Graduated'], Suspended: ['Active', 'Withdrawn', 'Graduated'], Withdrawn: ['Active'], Graduated: [] };
  var ENRTYPE_AR = { Regular: 'أساسي (مع مجموعته)', Repeat: 'إعادة / مع مجموعة أخرى' };
  var COURSETYPE_AR = { Mandatory: 'إجباري', Elective: 'اختياري' };
  var PLANTERM_AR = { First: 'الفصل الأول', Second: 'الفصل الثاني' };
  var REVSTATUS_AR = { Pending: 'بانتظار القرار', Approved: 'حرمان (تم الإسقاط)', Rejected: 'لا حرمان' };

  var S = {
    token: null, user: null, roles: [], menus: [], grantable: [],
    rows: [], total: 0, page: 1, current: null
  };
  var logLines = [];

  // ------------------------------------------------------------------ small helpers
  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rid() { return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function log(line) {
    logLines.push(new Date().toTimeString().slice(0, 8) + ' ' + line);
    if (logLines.length > 60) logLines.shift();
    el('log').textContent = logLines.join('\n');
  }
  function roleText(r) { return ROLE_AR[r] || r; }
  function rolesText(list) { return list && list.length ? list.map(roleText).join('، ') : 'لا توجد أدوار'; }

  function show(view) {
    ['vSignin', 'vHome', 'vAccounts', 'vCreate', 'vAccount', 'vAcademic', 'vEntity', 'vMark'].forEach(function (v) { el(v).hidden = v !== view; });
    window.scrollTo(0, 0);
  }
  function message(cls, html) {
    var m = el('msg');
    if (!html) { m.hidden = true; return; }
    m.className = 'card ' + cls; m.innerHTML = dmyText(html); m.hidden = false;
  }
  function failText(res) {
    var t = esc(res && res.message || 'تعذّر تنفيذ الطلب.');
    if (res && res.rule && RULE_AR[res.rule]) t += '<br>' + esc(RULE_AR[res.rule]);
    return t;
  }
  /** "and it was added to N groups/courses" after a save that linked term courses and groups by itself. */
  function linksText(res) {
    var n = res && res.data && res.data.cgosCreated ? res.data.cgosCreated.length : 0;
    return n ? ' وتم الربط تلقائياً: ' + n + ' (مقرر × مجموعة).' : '';
  }

  function warningsText(res) {
    return (res && res.warnings || []).map(function (w) { return esc(w.message || w); }).join('<br>');
  }

  // ------------------------------------------------------------------ backend calls
  var pending = 0;
  function call(op, input, extra) {
    var req = { op: op, clientRequestId: rid() };
    if (S.token) req.token = S.token;
    if (input) req.input = input;
    if (extra && extra.pageLoadedAt) req.pageLoadedAt = extra.pageLoadedAt;     // stale-page check on saves
    pending++; el('busy').style.display = 'block';
    return fetch(CFG.BACKEND_URL, { method: 'POST', body: JSON.stringify(req), redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .catch(function (err) {
        return { success: false, errorCode: 'CALL_FAILED', message: 'تعذّر الاتصال بالخادم. تحقق من الإنترنت وحاول مرة أخرى.', detail: String(err && err.message || err) };
      })
      .then(function (res) {
        pending--; if (!pending) el('busy').style.display = 'none';
        log(op + ': ' + (res.success ? 'OK' : res.errorCode + (res.rule ? ' ' + res.rule : '') + (res.detail ? ' ' + res.detail : '')) + '  id=' + (res.requestId || req.clientRequestId));
        if (!res.success && (res.errorCode === 'UNAUTHORIZED' || res.errorCode === 'NOT_REGISTERED') && S.token) {
          signOut(failText(res));
        }
        return res;
      });
  }

  function busyButton(btn, promise) {
    btn.disabled = true;
    return promise.then(function (x) { btn.disabled = false; return x; });
  }

  // ------------------------------------------------------------------ sign-in (step 1c)
  function startSignIn() {
    show('vSignin');
    el('gbtn').innerHTML = '';
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(CFG.BACKEND_URL || '')) {
      el('signinText').textContent = 'لم يُضبط عنوان الخادم في config.js بعد.';
      log('START: BACKEND_URL not set in config.js');
      return;
    }
    el('signinText').textContent = 'جارٍ التحضير…';
    call('auth.startSignIn').then(function (res) {
      if (!res.success) { el('signinText').innerHTML = failText(res); return; }
      if (!res.data.clientId) { el('signinText').textContent = 'لم يُضبط GOOGLE_CLIENT_ID في الخادم بعد.'; return; }
      loadGoogle(res.data.clientId, res.data.nonce);
    });
  }

  function loadGoogle(clientId, nonce) {
    var init = function () {
      try {
        google.accounts.id.initialize({
          client_id: clientId, nonce: nonce, callback: onCredential,
          ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true
        });
        google.accounts.id.renderButton(el('gbtn'), { theme: 'outline', size: 'large', text: 'signin_with', locale: 'ar', width: 280 });
        el('signinText').textContent = 'اضغط زر Google واختر حسابك المسجل في النظام.';
      } catch (e) {
        el('signinText').textContent = 'تعذّر تشغيل تسجيل الدخول من Google.';
        log('GOOGLE: init error ' + e);
      }
    };
    if (window.google && google.accounts && google.accounts.id) { init(); return; }
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = init;
    s.onerror = function () { el('signinText').textContent = 'تعذّر تحميل تسجيل الدخول من Google.'; log('GOOGLE: library failed to load'); };
    document.head.appendChild(s);
  }

  function onCredential(resp) {
    if (!resp || !resp.credential) { el('signinText').textContent = 'لم يُرسل Google بيانات الدخول.'; return; }
    el('signinText').textContent = 'جارٍ التحقق…';
    el('gbtn').innerHTML = '';
    call('auth.signInWithGoogle', { credential: resp.credential }).then(function (res) {
      if (!res.success) {
        el('signinText').innerHTML = failText(res);
        var again = document.createElement('button');
        again.textContent = 'تسجيل الدخول بحساب آخر';
        again.onclick = startSignIn;
        el('gbtn').appendChild(again);
        return;
      }
      S.token = res.data.token; forgetLists();          // nothing kept from an earlier sign-in
      loadHome();
    });
  }

  function signOut(why) {
    S.token = null; S.user = null; S.roles = []; S.menus = []; S.current = null;
    forgetLists();
    el('who').textContent = ''; el('btnOut').hidden = true;
    try { google.accounts.id.disableAutoSelect(); } catch (e) { /* not loaded */ }
    message(why ? 'bad' : '', why || '');
    startSignIn();
  }

  // ------------------------------------------------------------------ home and menu
  var MENU = {
    academic: { label: 'الهيكل الأكاديمي', hint: 'الأعوام والفصول والمستويات والسياسات والمجموعات والمقررات', open: function () { openSection('academic'); } },
    teaching: { label: 'هيئة التدريس والتكليفات', hint: 'أعضاء هيئة التدريس وحساباتهم، ومن يدرّس ماذا لكل مجموعة', open: function () { openSection('teaching'); } },
    accounts: { label: 'الحسابات والأدوار', hint: 'إنشاء الحسابات ومنح الأدوار وتفعيلها', open: function () { openAccounts(); } },
    students: { label: 'الطلاب', hint: 'الطلاب ومجموعاتهم ومقرراتهم: إضافة، نقل، إعادة مقرر، إيقاف أو انسحاب', open: function () { openEntity('students'); } },
    sessions: { label: 'الجدول والحصص', hint: 'محاضرات وسكاشن كل أسبوع، والتأجيل والإلغاء والتعويض، ومن يدرّس كل حصة', open: function () { openEntity('sessions'); } },
    reviews: { label: 'مراجعات الحرمان', hint: 'طلاب تجاوزوا حد الغياب: القرار بالحرمان أو عدمه', open: function () { openEntity('reviews'); } },
    myclasses: { label: 'حصصي', hint: 'محاضراتك وسكاشنك: بدء الحصة وتسجيل الغياب', open: function () { openEntity('myclasses'); } },
    myteaching: { label: 'تكليفاتي', hint: 'المقررات والمجموعات المكلّف بها', open: function () { openEntity('myassignments'); } }
  };

  function loadHome() {
    call('auth.me').then(function (res) {
      if (!res.success) { if (S.token) message('bad', failText(res)); return; }
      S.user = res.data.user; S.menus = res.data.menus || []; S.roles = res.data.roles || [];
      el('who').innerHTML = esc(S.user.DisplayName || S.user.Email) + '<br>' + esc(rolesText(res.data.roles));
      el('btnOut').hidden = false;
      el('homeHello').textContent = 'مرحباً، ' + (S.user.DisplayName || S.user.Email);
      el('homeRoles').textContent = 'أدوارك: ' + rolesText(res.data.roles);
      var m = el('menu'); m.innerHTML = '';
      S.menus.forEach(function (k) {
        if (!MENU[k]) return;
        var b = document.createElement('button');
        b.innerHTML = '<b>' + esc(MENU[k].label) + '</b><div class="muted">' + esc(MENU[k].hint) + '</div>';
        b.onclick = function () { message(); MENU[k].open(); };
        m.appendChild(b);
      });
      el('noMenu').hidden = S.menus.length > 0;
      message();
      show('vHome');
    });
  }

  // ------------------------------------------------------------------ accounts list
  function filters(page) {
    var f = { page: page, pageSize: PAGE_SIZE };
    var q = el('fQuery').value.trim(); if (q) f.query = q;
    if (el('fRole').value) f.role = el('fRole').value;
    if (el('fActive').value) f.isActive = el('fActive').value === 'true';
    return f;
  }

  function openAccounts() {
    show('vAccounts');
    loadList(1);
  }

  function loadList(page) {
    return call('users.list', filters(page)).then(function (res) {
      if (!res.success) { message('bad', failText(res)); return res; }
      S.grantable = res.data.grantableRoles || [];
      S.rows = page === 1 ? res.data.rows : S.rows.concat(res.data.rows);
      S.total = res.data.total; S.page = page;
      renderList();
      return res;
    });
  }

  function renderList() {
    el('listCount').textContent = S.total ? ('عدد الحسابات: ' + S.total) : 'لا توجد حسابات مطابقة.';
    var box = el('list'); box.innerHTML = '';
    S.rows.forEach(function (u) {
      var b = document.createElement('button');
      b.className = 'item';
      b.innerHTML = '<b>' + esc(u.DisplayName || u.StaffName || '—') + '</b>' +
        '<span class="email">' + esc(u.LoginEmail) + '</span><br>' +
        '<span class="chip ' + (u.IsActive ? 'on' : 'off') + '">' + (u.IsActive ? 'مفعّل' : 'غير مفعّل') + '</span>' +
        (u.roles.length ? u.roles.map(function (r) { return '<span class="chip">' + esc(roleText(r.Role)) + '</span>'; }).join('')
                        : '<span class="chip off">بدون دور</span>');
      b.onclick = function () { message(); openAccount(u); };
      box.appendChild(b);
    });
    el('btnMore').hidden = S.rows.length >= S.total;
  }

  // ------------------------------------------------------------------ one account
  function openAccount(u) {
    S.current = u;
    el('aTitle').textContent = u.DisplayName || u.StaffName || u.LoginEmail;
    var info = [
      ['البريد', '<span class="email">' + esc(u.LoginEmail) + '</span>'],
      ['رقم المستخدم', '<span dir="ltr">' + esc(u.UserID) + '</span>'],
      ['عضو هيئة التدريس', u.StaffID ? esc(u.StaffName || u.StaffID) : 'غير مرتبط'],
      ['الحالة', u.IsActive ? 'مفعّل' : 'غير مفعّل'],
      ['تاريخ الإنشاء', '<span dir="ltr">' + esc(String(u.CreatedAt || '').replace('T', ' ').slice(0, 16)) + '</span>']
    ];
    el('aInfo').innerHTML = dmyText(info.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join(''));

    var can = u.canManage === true;
    el('aLocked').hidden = can;
    el('aLocked').textContent = 'حسابات المالك والمسؤولين يعدّلها المالك فقط، لذلك تظهر هنا للاطلاع.';
    el('aEdit').hidden = !can;
    el('aName').value = u.DisplayName || '';
    el('aNameErr').textContent = '';

    var held = u.roles.map(function (r) { return r.Role; });
    el('aRoles').innerHTML = '';
    if (!u.roles.length) el('aRoles').innerHTML = '<p class="muted">لا توجد أدوار لهذا الحساب.</p>';
    u.roles.forEach(function (r) {
      var line = document.createElement('div');
      line.className = 'roleline';
      line.innerHTML = '<span>' + esc(roleText(r.Role)) + '</span>';
      if (can && S.grantable.indexOf(r.Role) >= 0) {
        var x = document.createElement('button');
        x.className = 'secondary'; x.textContent = 'إزالة';
        x.onclick = function () {
          confirmSheet('إزالة دور «' + roleText(r.Role) + '» من هذا الحساب؟ سيتوقف أثره من الطلب التالي لصاحبه.', function () {
            busyButton(x, call('users.revokeRole', { userRoleId: r.UserRoleID })).then(function (res) { afterChange(res, 'تمت إزالة الدور.'); });
          });
        };
        line.appendChild(x);
      }
      el('aRoles').appendChild(line);
    });

    var options = S.grantable.filter(function (r) { return held.indexOf(r) < 0; });
    el('aAddRole').hidden = !can || !options.length;
    el('aRoleSel').innerHTML = options.map(function (r) {
      var needsStaff = (r === 'Professor' || r === 'TA') && !u.StaffID;
      return '<option value="' + r + '"' + (needsStaff ? ' disabled' : '') + '>' + esc(roleText(r)) + (needsStaff ? ' (يحتاج ربطاً بعضو هيئة تدريس)' : '') + '</option>';
    }).join('');
    var firstOk = options.filter(function (r) { return !((r === 'Professor' || r === 'TA') && !u.StaffID); })[0];
    if (firstOk) el('aRoleSel').value = firstOk;
    el('btnGrant').disabled = !firstOk;
    el('aRoleNote').textContent = u.StaffID ? '' : 'دورا الأستاذ والمعيد يتاحان بعد إضافة شاشة أعضاء هيئة التدريس وربط الحساب بها.';

    el('aActive').hidden = !can;
    el('aActiveText').textContent = u.IsActive ? 'الحساب مفعّل، ويمكن لصاحبه الدخول.' : 'الحساب غير مفعّل، ولا يمكن لصاحبه الدخول.';
    el('btnActive').textContent = u.IsActive ? 'إيقاف الحساب' : 'تفعيل الحساب';
    el('btnActive').className = u.IsActive ? 'danger' : '';
    show('vAccount');
  }

  function afterChange(res, okText) {
    if (!res.success) { message('bad', failText(res)); window.scrollTo(0, 0); return; }
    var w = warningsText(res);
    message(w ? 'warn' : 'ok', esc(okText) + (w ? '<br>' + w : ''));
    reloadCurrent();
  }

  /** Re-reads the account from the backend, so the screen shows what was saved. */
  function reloadCurrent(userId) {
    var id = userId || (S.current && S.current.UserID);
    return call('users.list', { query: id, pageSize: 200 }).then(function (res) {
      if (!res.success) { message('bad', failText(res)); return; }
      S.grantable = res.data.grantableRoles || [];
      var u = res.data.rows.filter(function (x) { return x.UserID === id; })[0];
      if (u) openAccount(u); else openAccounts();
    });
  }

  // ------------------------------------------------------------------ academic structure (steps 4 and 5)
  // One generic screen: a list, an add/edit form built from the entity's fields, and
  // per-row actions. The backend says in each list whether this user may edit (canEdit).
  function dates(a, b) { return '<span dir="ltr">' + esc(a) + '</span> إلى <span dir="ltr">' + esc(b) + '</span>'; }
  function opts(list, labels) { return list.map(function (v) { return { v: v, t: labels ? labels[v] : v }; }); }
  function isOwner() { return (S.roles || []).indexOf('Owner') >= 0; }
  var lookup = { years: [], semesters: [], levels: [], courses: [], groups: [], offerings: [], staff: [], cgos: [], holidays: [] };
  var lkLoaded = {};          // lists already loaded in this session (data only; the backend checks permissions on every call)
  /** Loading speed (step 8): the lists a screen needs come in ONE call, and are kept until something is saved. */
  function loadNeeds(list) {
    var names = (list || []).filter(function (n) { return !lkLoaded[n]; });
    if (!names.length) return Promise.resolve();
    return call('lookups.get', { names: names }).then(function (res) {
      if (!res.success) return res;
      names.forEach(function (n) { if (res.data[n]) { lookup[n] = res.data[n]; lkLoaded[n] = true; } });
      return res;
    });
  }
  function staleLookups() { lkLoaded = {}; }
  /** On sign-in and sign-out: drop every kept list, so one person never sees what was loaded for another. */
  function forgetLists() {
    lkLoaded = {}; metaCache = {};
    Object.keys(lookup).forEach(function (k) { lookup[k] = []; });
  }
  function semLabel(s) { return (TERM_AR[s.Term] || s.Term) + ' ' + (s.YearLabel || ''); }
  function activeSem() { return lookup.semesters.filter(function (s) { return s.Status === 'Active'; })[0] || null; }
  function activeSemId() { var s = activeSem(); return s ? s.SemesterID : ''; }
  function currentYearId() { var y = lookup.years.filter(function (x) { return x.IsCurrent; })[0]; return y ? y.AcademicYearID : ''; }
  function courseLabel(c) { return c.CourseCode + ' · ' + c.NameAr; }
  /** Home groups: active, regular (not summer), current year, optionally one level. */
  function homeGroups(levelId) {
    var y = currentYearId();
    return lookup.groups.filter(function (g) { return g.IsActive && g.GroupType !== 'Summer' && (!y || g.AcademicYearID === y) && (!levelId || g.LevelID === levelId); });
  }
  function groupLabel(g) { return (g.LevelNameAr || '') + ' · مجموعة ' + g.GroupNumber; }
  function staffLabel(s) { return s.NameAr + ' · ' + (TITLE_AR[s.AcademicTitle] || s.AcademicTitle); }
  /** Dates are stored as yyyy-mm-dd and always shown and typed as dd/mm/yyyy (your request, 9 Dec). */
  function dmy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(iso || ''); }
  function dmyText(t) {
    return String(t).replace(/(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?/g,
      function (all, y, mo, d, hm) { return d + '/' + mo + '/' + y + (hm ? ' ' + hm : ''); });
  }
  /** Reads dd/mm/yyyy (also d/m/yyyy, with - or . and Arabic digits) into yyyy-mm-dd; null if it is not a real date. */
  function isoFromDmy(v) {
    v = String(v).replace(/[٠-٩]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(x); }).trim();
    var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(v);
    if (!m) return null;
    var d = Number(m[1]), mo = Number(m[2]), y = Number(m[3]), t = new Date(Date.UTC(y, mo - 1, d));
    if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
    return y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
  }
  /** Adds the slashes while typing: 05122026 becomes 05/12/2026. */
  /** Phone typing: digits only become dd/mm/yyyy as they are typed (31122026 -> 31/12/2026). Typing a "/" yourself
   *  (for example 5/12/2026) switches the help off for that field until it is emptied; deleting is never undone. */
  function dateTyping(e) {
    var x = e.target, v = x.value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[^0-9\/]/g, '');
    var prev = x.getAttribute('data-auto') || '';
    if (!v) x.removeAttribute('data-manual');
    var added = v.length > prev.length && v.indexOf(prev) === 0 ? v.slice(prev.length) : '';
    if (/\//.test(added)) x.setAttribute('data-manual', '1');
    if (added && /^\d+$/.test(added) && !x.hasAttribute('data-manual')) {
      var d = v.replace(/\D/g, '').slice(0, 8);
      v = d.length <= 2 ? d : (d.length <= 4 ? d.slice(0, 2) + '/' + d.slice(2) : d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4));
    }
    x.value = v.slice(0, 10);
    x.setAttribute('data-auto', x.value);
  }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /** The active groups of the chosen term course's level and year (for the assignment form). */
  function groupsOfOffering(offeringId) {
    var o = lookup.offerings.filter(function (x) { return x.OfferingID === offeringId; })[0];
    if (!o) return [];
    var sem = lookup.semesters.filter(function (s) { return s.SemesterID === o.SemesterID; })[0] || {};
    return lookup.groups.filter(function (g) { return g.IsActive && g.LevelID === o.LevelID && g.AcademicYearID === sem.AcademicYearID; })
      .map(function (g) { return { v: g.GroupID, t: String(g.GroupNumber) }; });
  }
  function asgCard(r) {
    return '<span class="muted">' + esc(r.LevelNameAr) + ' · مجموعة ' + r.GroupNumber + ' · ' + esc((TERM_AR[r.Term] || r.Term) + ' ' + r.YearLabel) +
      '<br>من <span dir="ltr">' + esc(r.ValidFrom) + '</span>' + (r.ValidTo ? ' إلى <span dir="ltr">' + esc(r.ValidTo) + '</span>' : ' (مستمر)') +
      (r.Notes ? '<br>' + esc(r.Notes) : '') + '</span>';
  }
  function asgChips(r) {
    return [[ONE_TYPE_AR[r.SessionType] || r.SessionType, ''], [ASGROLE_AR[r.AssignmentRole] || r.AssignmentRole, r.AssignmentRole === 'Main' ? 'on' : ''],
      [ASGSTATE_AR[r.State] || r.State, r.State === 'Ended' ? 'off' : (r.State === 'Current' ? 'on' : '')]];
  }
  // ---- classes (step 7): weeks and days are counted like the backend (week 1 starts on the term's first day)
  function addDays(day, n) { var p = day.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }
  function dayOf(day) { var p = day.split('-').map(Number); return JS_DAYS[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; }
  function dateInWeek(week, dayName) {
    var start = addDays(E.meta.startDate, 7 * (week - 1));
    return addDays(start, (JS_DAYS.indexOf(dayName) - JS_DAYS.indexOf(dayOf(start)) + 7) % 7);
  }
  function weekOptions() { var out = []; for (var w = 1; w <= (E.meta.teachingWeeks || 0); w++) out.push({ v: String(w), t: 'الأسبوع ' + w + ' (من ' + addDays(E.meta.startDate, 7 * (w - 1)).slice(5).split('-').reverse().join('/') + ')' }); return out; }
  function defaultWeek() { return String(E.meta.defaultWeek || 1); }
  /** Today, when the screen opens on this week; otherwise every day of the week shown. */
  function defaultDay() { var d = dayOf(todayStr()); return E.meta.defaultWeek === E.meta.currentWeek && WEEK_DAYS.indexOf(d) >= 0 ? d : ''; }
  function sessionListInput() {
    var f = E.filter, input = {};
    if (f.week) {
      input.weekNumber = Number(f.week);
      if (f.day && E.meta.startDate) { input.from = dateInWeek(Number(f.week), f.day); input.to = input.from; }
    }
    if (f.levelId) input.levelId = f.levelId;
    if (f.groupId) input.groupId = f.groupId;
    if (f.state === 'unstaffed') input.unstaffed = true;
    else if (f.state === 'overdue') input.overdue = true;
    else if (f.state) input.status = f.state;
    return input;
  }
  function sessionHead(r) { return r.CourseCode + ' · ' + r.CourseNameAr; }
  function sessionBody(r) {
    var staff = r.Staff.length ? r.Staff.map(function (x) { return esc(x.NameAr) + (x.AssignmentRole === 'Substitute' ? ' (بديل)' : ''); }).join('، ') : 'لم يُسند لأحد بعد';
    return '<span class="muted">' + esc(r.LevelNameAr) + ' · مجموعة ' + r.GroupNumber + ' · ' + (ONE_TYPE_AR[r.SessionType] || r.SessionType) +
      '<br>' + esc(DAY_AR[r.Day] || r.Day) + ' <span dir="ltr">' + esc(r.SessionDate) + '</span> · <span dir="ltr">' + esc(r.StartTime) + '–' + esc(r.EndTime) + '</span> · الأسبوع ' + r.WeekNumber +
      '<br>يدرّسها: ' + staff +
      (r.CancellationReason ? '<br>سبب الإلغاء: ' + esc(r.CancellationReason) : '') +
      (r.MakeupSessionID ? '<br>لها حصة تعويضية.' : '') + (r.ReplacesSessionID ? '<br>حصة تعويضية عن حصة ملغاة.' : '') + '</span>';
  }
  function sessionChips(r) {
    var out = [[SESSTATUS_AR[r.Status] || r.Status, r.Status === 'Cancelled' ? 'off' : (r.Status === 'Finalized' ? 'on' : '')]];
    if (r.Overdue) out.push(['متأخرة لم تبدأ', 'warn']);
    if (!r.Staff.length && (r.Status === 'Scheduled' || r.Status === 'Held')) out.push(['بدون عضو', 'warn']);
    return out;
  }
  function timeFields(r, withReason) {
    var f = [
      { k: 'sessionDate', label: 'التاريخ', type: 'date', req: true, def: function () { return r.SessionDate; } },
      { k: 'startTime', label: 'من الساعة', type: 'time', req: true, def: function () { return r.StartTime; } },
      { k: 'endTime', label: 'إلى الساعة', type: 'time', req: true, def: function () { return r.EndTime; } }
    ];
    if (withReason) f.push({ k: 'reason', label: 'السبب', type: 'text', req: true });
    return f;
  }
  function statusChip(st) { return [[OFFSTATUS_AR[st] || st, st === 'Active' ? 'on' : (st === 'Closed' || st === 'Cancelled' ? 'off' : '')]]; }
  /** Status buttons for offerings and group offerings: forward only; Cancelled only with no sessions (checked by the server). */
  function statusActions(op, key, id, st, name) {
    var input = function (to) { var o = { status: to }; o[key] = id; return o; };
    var out = [];
    if (st === 'Planned') out.push({ label: 'تفعيل', op: op, input: input('Active'), ok: 'تم التفعيل.' });
    if (st === 'Active') out.push({ label: 'إغلاق', op: op, input: input('Closed'), ok: 'تم الإغلاق.', danger: true,
      confirm: 'إغلاق «' + name + '» نهائياً؟ لا يمكن إعادة فتحه.' });
    if (st === 'Planned' || st === 'Active') out.push({ label: 'إلغاء', op: op, input: input('Cancelled'), ok: 'تم الإلغاء.', danger: true,
      confirm: 'إلغاء «' + name + '» نهائياً؟ لا يُسمح بالإلغاء إذا وُجدت محاضرات أو سكاشن، وعندها يُغلق بدلاً من ذلك.' });
    return out;
  }

  var ENT = {
    years: {
      title: 'الأعوام الدراسية', list: 'years.list', id: 'AcademicYearID', idKey: 'academicYearId',
      create: 'years.create', update: 'years.update',
      hint: 'تغيير تواريخ عام مسجل لمالك النظام فقط، وتتحرك معه الفصول: الفصل الذي يبدأ مع بداية العام أو ينتهي مع نهايته يتبع التاريخ الجديد، وأي فصل يخرج عن التواريخ الجديدة يُقص ليناسبها.',
      fields: [
        { k: 'yearLabel', col: 'YearLabel', label: 'العام', type: 'text', ltr: true, ph: '2026/2027', req: true },
        { k: 'startDate', col: 'StartDate', label: 'تاريخ بداية العام', type: 'date', req: true, ownerOnlyEdit: true },
        { k: 'endDate', col: 'EndDate', label: 'تاريخ نهاية العام', type: 'date', req: true, ownerOnlyEdit: true }
      ],
      head: function (r) { return r.YearLabel; },
      body: function (r) { return dates(r.StartDate, r.EndDate) + '<br><span class="muted">عدد الفصول: ' + r.Semesters + '</span>'; },
      chips: function (r) { return r.IsCurrent ? [['العام الحالي', 'on']] : []; },
      actions: function (r) {
        return r.IsCurrent ? [] : [{ label: 'تعيين كعام حالي', op: 'years.setCurrent', input: { academicYearId: r.AcademicYearID }, ok: 'تم تعيين العام الحالي.' }];
      },
      okText: function (res) {
        var n = res.data && res.data.termsMoved ? res.data.termsMoved.length : 0;
        return 'تم الحفظ.' + (n ? ' وتحركت معه تواريخ ' + n + ' فصل.' : '');
      }
    },
    semesters: {
      title: 'الفصول الدراسية', list: 'semesters.list', id: 'SemesterID', idKey: 'semesterId',
      create: 'semesters.create', update: 'semesters.update', needs: ['years'],
      hint: 'يبدأ الفصل «مخططاً»، ثم «جارٍ» بعد ضبط سياستي الغياب، ثم «مغلق» نهائياً. الأسبوع الأول هو 7 أيام تبدأ من تاريخ بداية الفصل. نقل الفصل إلى عام آخر، وحفظ فصل يبدأ آخر أسابيعه بعد تاريخ نهايته، لمالك النظام فقط.',
      fields: [
        { k: 'academicYearId', col: 'AcademicYearID', label: 'العام الدراسي', type: 'select', req: true, ownerOnlyEdit: true, def: currentYearId,
          options: function () { return lookup.years.map(function (y) { return { v: y.AcademicYearID, t: y.YearLabel }; }); } },
        { k: 'term', col: 'Term', label: 'الفصل', type: 'select', req: true, options: function () { return opts(['First', 'Second', 'Summer'], TERM_AR); } },
        { k: 'startDate', col: 'StartDate', label: 'تاريخ بداية الفصل (أول يوم في الأسبوع الأول)', type: 'date', req: true },
        { k: 'endDate', col: 'EndDate', label: 'تاريخ نهاية الفصل', type: 'date', req: true },
        { k: 'teachingWeeks', col: 'TeachingWeeks', label: 'عدد أسابيع الدراسة (1 إلى 20)', type: 'number', req: true }
      ],
      head: function (r) { return semLabel(r); },
      body: function (r) {
        return dates(r.StartDate, r.EndDate) + '<br><span class="muted">أسابيع الدراسة: ' + r.TeachingWeeks +
          ' · سياسة المحاضرات: ' + (r.HasLecturePolicy ? 'مضبوطة' : 'غير مضبوطة') + ' · سياسة السكاشن: ' + (r.HasSectionPolicy ? 'مضبوطة' : 'غير مضبوطة') + '</span>';
      },
      chips: function (r) { return [[SEMSTATUS_AR[r.Status] || r.Status, r.Status === 'Active' ? 'on' : (r.Status === 'Closed' ? 'off' : '')]]; },
      editable: function (r) { return r.Status !== 'Closed'; },
      actions: function (r) {
        if (r.Status === 'Planned') return [{ label: 'بدء الفصل (جارٍ)', op: 'semesters.setStatus', input: { semesterId: r.SemesterID, status: 'Active' }, ok: 'أصبح الفصل جارياً.',
          confirm: 'بدء «' + semLabel(r) + '»؟ لا يكون إلا فصل واحد جارٍ في نفس الوقت.' }];
        if (r.Status === 'Active') return [{ label: 'إغلاق الفصل', op: 'semesters.setStatus', input: { semesterId: r.SemesterID, status: 'Closed' }, ok: 'تم إغلاق الفصل.', danger: true,
          confirm: 'إغلاق «' + semLabel(r) + '» نهائياً؟ لا يمكن إعادة فتحه بعد الإغلاق.' }];
        return [];
      }
    },
    levels: {
      title: 'المستويات', list: 'levels.list', id: 'LevelID', idKey: 'levelId',
      create: 'levels.create', update: 'levels.update',
      fields: [
        { k: 'levelNumber', col: 'LevelNumber', label: 'رقم المستوى', type: 'number', req: true },
        { k: 'nameAr', col: 'NameAr', label: 'الاسم بالعربي', type: 'text', req: true, ph: 'الفرقة الأولى' },
        { k: 'nameEn', col: 'NameEn', label: 'الاسم بالإنجليزي (اختياري)', type: 'text', ltr: true },
        { k: 'isActive', col: 'IsActive', label: 'المستوى مفعّل', type: 'check', updateOnly: true }
      ],
      head: function (r) { return r.NameAr; },
      body: function (r) { return '<span class="muted">رقم المستوى: ' + r.LevelNumber + (r.NameEn ? ' · <span dir="ltr">' + esc(r.NameEn) + '</span>' : '') + '</span>'; },
      chips: function (r) { return [[r.IsActive ? 'مفعّل' : 'غير مفعّل', r.IsActive ? 'on' : 'off']]; }
    },
    policies: {
      title: 'سياسات الغياب', list: 'policies.list', id: 'PolicyID', create: 'policies.set', setStyle: true, needs: ['semesters'],
      hint: 'سياسة لكل فصل: واحدة للمحاضرات وواحدة للسكاشن. يضبطها مالك النظام فقط، ويطبَّق أي تغيير على المراجعات التي تُفتح بعده.',
      fields: [
        { k: 'semesterId', col: 'SemesterID', label: 'الفصل', type: 'select', lockOnEdit: true, req: true,
          options: function () { return lookup.semesters.map(function (x) { return { v: x.SemesterID, t: semLabel(x) }; }); } },
        { k: 'sessionType', col: 'SessionType', label: 'النوع', type: 'select', lockOnEdit: true, req: true, options: function () { return opts(['Lecture', 'Section'], TYPE_AR); } },
        { k: 'maxAllowedAbsences', col: 'MaxAllowedAbsences', label: 'أقصى عدد غيابات مسموح', type: 'number', req: true },
        { k: 'finalizationDeadlineDays', col: 'FinalizationDeadlineDays', label: 'مهلة إنهاء المحاضرة بالأيام (0 = نفس اليوم)', type: 'number', req: true },
        { k: 'notes', col: 'Notes', label: 'ملاحظات (اختياري)', type: 'text' }
      ],
      head: function (r) { return (TYPE_AR[r.SessionType] || r.SessionType) + ' · ' + (TERM_AR[r.Term] || r.Term) + ' ' + r.YearLabel; },
      body: function (r) {
        return 'أقصى غياب مسموح: <b>' + r.MaxAllowedAbsences + '</b><br>مهلة الإنهاء: ' + (r.FinalizationDeadlineDays === 0 ? 'نفس اليوم' : r.FinalizationDeadlineDays + ' يوم') +
          (r.Notes ? '<br><span class="muted">' + esc(r.Notes) + '</span>' : '');
      },
      chips: function () { return []; }
    },
    groups: {
      title: 'المجموعات', list: 'groups.list', id: 'GroupID', idKey: 'groupId',
      create: 'groups.create', update: 'groups.update', needs: ['years', 'levels'], search: true,
      hint: 'كل مجموعة تتبع عاماً دراسياً ومستوى، ولها رقم لا يتكرر في نفس المستوى والعام. المجموعة الجديدة تُضاف تلقائياً لكل مقررات مستواها في الفصل.',
      fields: [
        { k: 'academicYearId', col: 'AcademicYearID', label: 'العام الدراسي', type: 'select', req: true, def: currentYearId,
          options: function () { return lookup.years.map(function (y) { return { v: y.AcademicYearID, t: y.YearLabel }; }); } },
        { k: 'levelId', col: 'LevelID', label: 'المستوى', type: 'select', req: true,
          options: function () { return lookup.levels.filter(function (l) { return l.IsActive; }).map(function (l) { return { v: l.LevelID, t: l.NameAr }; }); } },
        { k: 'groupNumber', col: 'GroupNumber', label: 'رقم المجموعة', type: 'number', req: true },
        { k: 'isActive', col: 'IsActive', label: 'المجموعة مفعّلة', type: 'check', updateOnly: true }
      ],
      add2: {
        label: '+ إضافة عدة مجموعات مرة واحدة (من رقم إلى رقم)', title: 'إضافة عدة مجموعات', op: 'groups.createRange',
        fields: [
          { k: 'academicYearId', label: 'العام الدراسي', type: 'select', req: true, def: currentYearId,
            options: function () { return lookup.years.map(function (y) { return { v: y.AcademicYearID, t: y.YearLabel }; }); } },
          { k: 'levelId', label: 'المستوى', type: 'select', req: true,
            options: function () { return lookup.levels.filter(function (l) { return l.IsActive; }).map(function (l) { return { v: l.LevelID, t: l.NameAr }; }); } },
          { k: 'fromNumber', label: 'من رقم', type: 'number', req: true, def: function () { return 1; } },
          { k: 'toNumber', label: 'إلى رقم', type: 'number', req: true }
        ],
        okText: function (res) {
          var d = res.data || {};
          return 'تمت إضافة ' + (d.created || []).length + ' مجموعة.' + ((d.skippedNumbers || []).length ? ' الأرقام الموجودة من قبل لم تتكرر: ' + d.skippedNumbers.join('، ') + '.' : '') + linksText(res);
        }
      },
      okText: function (res) { return 'تم الحفظ.' + linksText(res); },
      head: function (r) { return groupLabel(r); },
      body: function (r) { return '<span class="muted">' + esc(r.YearLabel) + ' · عدد المقررات: ' + r.Offerings + '</span>'; },
      chips: function (r) { return [[r.IsActive ? 'مفعّلة' : 'غير مفعّلة', r.IsActive ? 'on' : 'off']]; }
    },
    courses: {
      title: 'المقررات', list: 'courses.list', id: 'CourseID', idKey: 'courseId',
      create: 'courses.create', update: 'courses.update', needs: ['courses'], search: true,
      hint: 'المتطلب السابق للعلم فقط، ولا يمنع التسجيل.',
      fields: [
        { k: 'courseCode', col: 'CourseCode', label: 'كود المقرر', type: 'text', ltr: true, ph: 'BIS201', req: true },
        { k: 'nameAr', col: 'NameAr', label: 'الاسم بالعربي', type: 'text', req: true },
        { k: 'nameEn', col: 'NameEn', label: 'الاسم بالإنجليزي', type: 'text', ltr: true, req: true },
        { k: 'creditHours', col: 'CreditHours', label: 'الساعات المعتمدة (1 إلى 6)', type: 'number', req: true },
        { k: 'theoryHours', col: 'TheoryHours', label: 'الساعات النظرية (0 إلى 6)', type: 'number', req: true },
        { k: 'practicalHours', col: 'PracticalHours', label: 'الساعات العملية (0 إلى 6)', type: 'number', req: true, def: function () { return 0; } },
        { k: 'prerequisiteCourseId', col: 'PrerequisiteCourseID', label: 'المتطلب السابق (اختياري)', type: 'select', optional: true, clearKey: 'clearPrerequisite',
          options: function (row) {
            return lookup.courses.filter(function (c) { return !row || c.CourseID !== row.CourseID; }).map(function (c) { return { v: c.CourseID, t: courseLabel(c) }; });
          } },
        { k: 'courseType', col: 'CourseType', label: 'نوع المقرر', type: 'select', req: true, def: function () { return 'Mandatory'; }, options: function () { return opts(['Mandatory', 'Elective'], COURSETYPE_AR); } },
        { k: 'planLevel', col: 'PlanLevel', label: 'فرقته في الخطة (اختياري، 1 إلى 4)', type: 'number', clearKey: 'clearPlan' },
        { k: 'planTerm', col: 'PlanTerm', label: 'فصله في الخطة (اختياري)', type: 'select', optional: true, clearKey: 'clearPlan', options: function () { return opts(['First', 'Second'], PLANTERM_AR); } },
        { k: 'isActive', col: 'IsActive', label: 'المقرر مفعّل', type: 'check', updateOnly: true }
      ],
      head: function (r) { return courseLabel(r); },
      body: function (r) {
        return '<span dir="ltr">' + esc(r.NameEn) + '</span><br><span class="muted">ساعات معتمدة ' + r.CreditHours + ' · نظري ' + r.TheoryHours + ' · عملي ' + r.PracticalHours +
          '<br>' + (r.PrerequisiteCode ? 'المتطلب السابق: ' + esc(r.PrerequisiteCode + ' · ' + r.PrerequisiteNameAr) : 'بدون متطلب سابق') +
          '<br>الخطة: ' + (r.PlanLevel ? 'الفرقة ' + r.PlanLevel + (r.PlanTerm ? '، ' + esc(PLANTERM_AR[r.PlanTerm] || r.PlanTerm) : '') : 'غير محددة') + '</span>';
      },
      chips: function (r) { return [[COURSETYPE_AR[r.CourseType] || 'إجباري', r.CourseType === 'Elective' ? 'warn' : '']].concat([[r.IsActive ? 'مفعّل' : 'غير مفعّل', r.IsActive ? 'on' : 'off']]); }
    },
    offerings: {
      title: 'مقررات الفصل', list: 'offerings.list', id: 'OfferingID', idKey: 'offeringId',
      create: 'offerings.create', update: 'offerings.update', needs: ['semesters', 'courses', 'levels'], search: true,
      listInput: function () { return activeSemId() ? { semesterId: activeSemId() } : {}; },
      hint: 'مقرر في فصل لمستوى، ويُضاف تلقائياً لكل مجموعات مستواه المفعّلة. تُعرض مقررات الفصل الجاري.',
      okText: function (res) { return 'تم الحفظ.' + linksText(res); },
      fields: [
        { k: 'semesterId', col: 'SemesterID', label: 'الفصل', type: 'select', req: true, createOnly: true, def: activeSemId,
          options: function () { return lookup.semesters.filter(function (s) { return s.Status !== 'Closed'; }).map(function (s) { return { v: s.SemesterID, t: semLabel(s) }; }); } },
        { k: 'courseId', col: 'CourseID', label: 'المقرر', type: 'select', req: true, createOnly: true,
          options: function () { return lookup.courses.filter(function (c) { return c.IsActive; }).map(function (c) { return { v: c.CourseID, t: courseLabel(c) }; }); } },
        { k: 'levelId', col: 'LevelID', label: 'المستوى', type: 'select', req: true, createOnly: true,
          options: function () { return lookup.levels.filter(function (l) { return l.IsActive; }).map(function (l) { return { v: l.LevelID, t: l.NameAr }; }); } },
        { k: 'hasSection', col: 'HasSection', label: 'للمقرر سكشن', type: 'check', def: function () { return true; } }
      ],
      head: function (r) { return r.CourseCode + ' · ' + r.CourseNameAr; },
      body: function (r) {
        return '<span class="muted">' + esc(r.LevelNameAr) + ' · ' + esc((TERM_AR[r.Term] || r.Term) + ' ' + r.YearLabel) +
          '<br>سكشن: ' + (r.HasSection ? 'نعم' : 'لا') + ' · المجموعات: ' + r.GroupsLinked + ' من ' + r.GroupsInLevel + '</span>';
      },
      chips: function (r) { return statusChip(r.Status); },
      editable: function (r) { return r.Status === 'Planned' || r.Status === 'Active'; },
      actions: function (r) {
        var out = [];
        if ((r.Status === 'Planned' || r.Status === 'Active') && r.GroupsMissing > 0) {   // repair only: links are made automatically
          out.push({ label: 'إضافة لكل مجموعات المستوى', op: 'cgos.createForAllGroups', input: { offeringId: r.OfferingID },
            okFn: function (res) { return 'تمت إضافة المقرر إلى ' + (res.data.created || []).length + ' مجموعة.'; } });
        }
        return out.concat(statusActions('offerings.setStatus', 'offeringId', r.OfferingID, r.Status, r.CourseCode));
      }
    },
    cgos: {
      title: 'مقررات المجموعات', list: 'cgos.list', id: 'CGOID', create: 'cgos.create', needs: ['semesters', 'offerings', 'groups'], search: true,
      listInput: function () { return activeSemId() ? { semesterId: activeSemId() } : {}; },
      hint: 'كل مقرر لكل مجموعة في الفصل الجاري. تُضاف تلقائياً عند إضافة مقرر للفصل أو مجموعة جديدة، وهذه الشاشة للإضافة اليدوية عند الحاجة.',
      fields: [
        { k: 'offeringId', col: 'OfferingID', label: 'مقرر الفصل', type: 'select', req: true,
          options: function () { return lookup.offerings.filter(function (o) { return o.Status === 'Planned' || o.Status === 'Active'; }).map(function (o) { return { v: o.OfferingID, t: o.CourseCode + ' · ' + o.CourseNameAr + ' (' + o.LevelNameAr + ')' }; }); } },
        { k: 'groupId', col: 'GroupID', label: 'المجموعة', type: 'select', req: true,
          options: function () { return lookup.groups.filter(function (g) { return g.IsActive; }).map(function (g) { return { v: g.GroupID, t: groupLabel(g) + ' (' + g.YearLabel + ')' }; }); } }
      ],
      head: function (r) { return r.CourseCode + ' · ' + r.CourseNameAr; },
      body: function (r) { return '<span class="muted">' + esc(r.LevelNameAr) + ' · مجموعة ' + r.GroupNumber + ' · ' + esc((TERM_AR[r.Term] || r.Term) + ' ' + r.YearLabel) + '</span>'; },
      chips: function (r) { return statusChip(r.Status); },
      editable: function () { return false; },
      actions: function (r) {
        var out = [];
        if (r.Status === 'Planned' || r.Status === 'Active') {
          out.push({ label: 'تسجيل طلاب المجموعة', op: 'enrollments.enrollGroup', input: { cgoId: r.CGOID },
            confirm: 'تسجيل كل طلاب ' + r.LevelNameAr + ' · مجموعة ' + r.GroupNumber + ' في ' + r.CourseCode + '؟ من سُجّل في المقرر هذا الفصل لا يتكرر.',
            okFn: function (res) { return 'تم تسجيل ' + res.data.created.length + ' طالب.' + (res.data.skipped.length ? ' ' + res.data.skipped.length + ' مسجلون من قبل.' : ''); } });
        }
        return out.concat(statusActions('cgos.setStatus', 'cgoId', r.CGOID, r.Status, r.CourseCode + ' · مجموعة ' + r.GroupNumber));
      }
    },
    staff: {
      title: 'أعضاء هيئة التدريس', section: 'teaching', list: 'staff.list', id: 'StaffID', idKey: 'staffId',
      create: 'staff.create', update: 'staff.update', search: true,
      hint: 'البريد هو حساب Gmail الذي يدخل به العضو. عند الإضافة يمكن إنشاء حساب دخول له بدور أستاذ (أستاذ، أستاذ مساعد، مدرس) أو معيد (مدرس مساعد، معيد).',
      fields: [
        { k: 'nameAr', col: 'NameAr', label: 'الاسم الكامل بالعربي', type: 'text', req: true },
        { k: 'email', col: 'Email', label: 'البريد (Gmail)', type: 'email', ltr: true, ph: 'name@gmail.com', req: true },
        { k: 'academicTitle', col: 'AcademicTitle', label: 'اللقب العلمي', type: 'select', req: true,
          options: function () { return opts(['Professor', 'AssociateProfessor', 'Lecturer', 'AssistantLecturer', 'TeachingAssistant'], TITLE_AR); } },
        { k: 'nameEn', col: 'NameEn', label: 'الاسم بالإنجليزي (اختياري)', type: 'text', ltr: true, clearKey: 'clearNameEn' },
        { k: 'phone', col: 'Phone', label: 'الهاتف (اختياري)', type: 'text', ltr: true, clearKey: 'clearPhone' },
        { k: 'department', col: 'Department', label: 'القسم (اختياري)', type: 'text', clearKey: 'clearDepartment' },
        { k: 'createAccount', label: 'إنشاء حساب دخول بهذا البريد', type: 'check', createOnly: true, def: function () { return true; } }
      ],
      head: function (r) { return r.NameAr; },
      body: function (r) {
        return '<span class="muted">' + esc(TITLE_AR[r.AcademicTitle] || r.AcademicTitle) + (r.Department ? ' · ' + esc(r.Department) : '') +
          '<br><span class="email">' + esc(r.Email) + '</span>' +
          '<br>حساب الدخول: ' + (r.AccountUserID ? (r.AccountActive ? 'موجود' : 'موجود وغير مفعّل') : 'لا يوجد') + ' · التكليفات القائمة: ' + r.CurrentAssignments + '</span>';
      },
      chips: function (r) { return [[STAFFSTATUS_AR[r.Status] || r.Status, r.Status === 'Active' ? 'on' : 'off']]; },
      okText: function (res) {
        var d = res.data || {};
        return d.role ? 'تم الحفظ، وأصبح له حساب دخول بدور «' + roleText(d.role) + '».' : 'تم الحفظ.';
      },
      actions: function (r) {
        var out = [];
        if (!r.AccountUserID) out.push({ label: 'إنشاء حساب دخول', op: 'staff.createAccount', input: { staffId: r.StaffID },
          okFn: function (res) { return 'أصبح للعضو حساب دخول بدور «' + roleText(res.data.role) + '».'; } });
        ['Active', 'OnLeave', 'Inactive'].forEach(function (st) {
          if (st === r.Status) return;
          out.push({ label: st === 'Active' ? 'يعمل' : (st === 'OnLeave' ? 'إجازة' : 'إيقاف'), op: 'staff.setStatus', input: { staffId: r.StaffID, status: st },
            ok: 'تم تغيير الحالة إلى «' + STAFFSTATUS_AR[st] + '».', danger: st !== 'Active',
            confirm: st === 'Active' ? null : 'تغيير حالة «' + r.NameAr + '» إلى «' + STAFFSTATUS_AR[st] + '»؟ لا تنتهي تكليفاته تلقائياً، وستظهر لك قائمة بما يحتاج بديلاً.' });
        });
        return out;
      }
    },
    assignments: {
      title: 'التكليفات', section: 'teaching', list: 'assignments.list', id: 'AssignmentID',
      create: 'assignments.createMany', needs: ['semesters', 'years', 'staff', 'offerings', 'groups'], search: true,
      listInput: function () { return activeSemId() ? { semesterId: activeSemId() } : {}; },
      hint: 'من يدرّس ماذا لكل مجموعة في الفصل الجاري. اختر العضو والمقرر والنوع، ثم المجموعات (بدون اختيار = كل مجموعات المقرر).',
      fields: [
        { k: 'staffId', col: 'StaffID', label: 'عضو هيئة التدريس', type: 'select', req: true,
          options: function () { return lookup.staff.filter(function (s) { return s.Status === 'Active'; }).map(function (s) { return { v: s.StaffID, t: staffLabel(s) }; }); } },
        { k: 'offeringId', col: 'OfferingID', label: 'مقرر الفصل', type: 'select', req: true,
          options: function () { return lookup.offerings.filter(function (o) { return o.Status === 'Planned' || o.Status === 'Active'; }).map(function (o) { return { v: o.OfferingID, t: o.CourseCode + ' · ' + o.CourseNameAr + ' (' + o.LevelNameAr + ')' }; }); } },
        { k: 'sessionType', col: 'SessionType', label: 'النوع', type: 'select', req: true, options: function () { return opts(['Lecture', 'Section'], ONE_TYPE_AR); } },
        { k: 'groupIds', label: 'المجموعات (بدون اختيار = كل المجموعات)', type: 'checks', dependsOn: 'offeringId', options: function (row, dep) { return groupsOfOffering(dep); } },
        { k: 'assignmentRole', col: 'AssignmentRole', label: 'الصفة', type: 'select', req: true, def: function () { return 'Main'; }, options: function () { return opts(['Main', 'Substitute'], ASGROLE_AR); } },
        { k: 'validFrom', col: 'ValidFrom', label: 'من تاريخ (اتركه فارغاً = بداية الفصل)', type: 'date' },
        { k: 'validTo', col: 'ValidTo', label: 'إلى تاريخ (اختياري)', type: 'date' },
        { k: 'notes', col: 'Notes', label: 'ملاحظات (اختياري)', type: 'text' }
      ],
      head: function (r) { return r.StaffNameAr + ' · ' + r.CourseCode; },
      body: function (r) { return '<span class="muted">' + esc(r.CourseNameAr) + '</span><br>' + asgCard(r); },
      chips: asgChips,
      editable: function () { return false; },
      okText: function (res) { return 'تم إنشاء ' + ((res.data && res.data.created) || []).length + ' تكليف.'; },
      actions: function (r) {
        if (r.State === 'Ended') return [];
        return [{ label: 'إنهاء التكليف', danger: true, form: { title: 'إنهاء تكليف: ' + r.StaffNameAr + ' · ' + r.CourseCode + ' · مجموعة ' + r.GroupNumber,
          op: 'assignments.end', input: { assignmentId: r.AssignmentID },
          fields: [
            { k: 'validTo', label: 'آخر يوم في التكليف', type: 'date', req: true, def: todayStr },
            { k: 'notes', label: 'السبب أو ملاحظة (اختياري)', type: 'text' }
          ], okText: function () { return 'تم إنهاء التكليف. يبقى في السجل.'; } } }];
      }
    },
    myassignments: {
      title: 'تكليفاتي', section: 'home', list: 'assignments.list', id: 'AssignmentID', search: true,
      hint: 'المقررات والمجموعات المكلّف بها. محاضراتك وسكاشنك نفسها في «حصصي».',
      fields: [],
      head: function (r) { return r.CourseCode + ' · ' + r.CourseNameAr; },
      body: asgCard,
      chips: asgChips,
      editable: function () { return false; }
    },
    sessions: {
      title: 'الجدول والحصص', section: 'home', list: 'sessions.list', weeks: true, id: 'SessionID', create: 'sessions.create', search: true, allPages: true,
      needs: ['semesters', 'levels', 'groups', 'cgos'],
      hint: 'محاضرات وسكاشن الفصل الجاري. اختر الأسبوع واليوم. التأجيل والإلغاء والتعويض قبل بدء الحصة، ومن يدرّس كل حصة يأتي من التكليفات.',
      filters: [
        { k: 'week', label: 'الأسبوع', options: weekOptions, def: defaultWeek },
        { k: 'day', label: 'اليوم', all: 'كل الأيام', options: function () { return WEEK_DAYS.map(function (d) { return { v: d, t: DAY_AR[d] }; }); }, def: defaultDay },
        { k: 'levelId', label: 'المستوى', all: 'كل المستويات', options: function () { return lookup.levels.filter(function (l) { return l.IsActive; }).map(function (l) { return { v: l.LevelID, t: l.NameAr }; }); } },
        { k: 'groupId', label: 'المجموعة', all: 'كل المجموعات', options: function () {
          var y = currentYearId();
          return lookup.groups.filter(function (g) { return g.IsActive && (!y || g.AcademicYearID === y) && (!E.filter.levelId || g.LevelID === E.filter.levelId); })
            .map(function (g) { return { v: g.GroupID, t: groupLabel(g) }; });
        } },
        { k: 'state', label: 'الحالة', all: 'كل الحالات', options: function () {
          return [{ v: 'Scheduled', t: 'مجدولة' }, { v: 'Held', t: 'جارية (بدأت ولم تنته)' }, { v: 'Finalized', t: 'منتهية' }, { v: 'Cancelled', t: 'ملغاة' }, { v: 'unstaffed', t: 'بدون عضو هيئة تدريس' }, { v: 'overdue', t: 'متأخرة لم تبدأ' }];
        } }
      ],
      listInput: sessionListInput,
      fields: [
        { k: 'cgoId', label: 'المقرر والمجموعة', type: 'select', req: true,
          options: function () {
            return lookup.cgos.filter(function (c) { return c.Status === 'Planned' || c.Status === 'Active'; })
              .map(function (c) { return { v: c.CGOID, t: c.CourseCode + ' · ' + c.LevelNameAr + ' · مجموعة ' + c.GroupNumber }; });
          } },
        { k: 'sessionType', label: 'النوع', type: 'select', req: true, options: function () { return opts(['Lecture', 'Section'], ONE_TYPE_AR); } },
        { k: 'weekNumber', label: 'رقم الأسبوع', type: 'number', req: true, def: function () { return E.filter.week || ''; } },
        { k: 'sessionDate', label: 'التاريخ', type: 'date', req: true },
        { k: 'startTime', label: 'من الساعة', type: 'time', req: true },
        { k: 'endTime', label: 'إلى الساعة', type: 'time', req: true }
      ],
      okText: function (res) { return res.data && res.data.staffed ? 'تمت إضافة الحصة وإسنادها لعضو هيئة التدريس المكلّف.' : 'تمت إضافة الحصة.'; },
      add2: {
        label: 'ربط الحصص بأعضاء هيئة التدريس (من التكليفات)', title: 'ربط الحصص بأعضاء هيئة التدريس', op: 'sessions.staffFromAssignments',
        fields: [{ k: 'from', label: 'للحصص من تاريخ', type: 'date', req: true, def: todayStr }],
        okText: function (res) {
          var d = res.data || {};
          return 'تم ربط ' + d.linked + ' عضو بـ ' + d.sessions + ' حصة. ' + (d.stillUnstaffed ? 'ما زالت ' + d.stillUnstaffed + ' حصة بدون عضو، لأنه لا يوجد لها تكليف أساسي.' : 'كل الحصص لها عضو.');
        }
      },
      head: sessionHead, body: sessionBody, chips: sessionChips,
      rowButtons: attendanceButtons,
      editable: function () { return false; },
      actions: function (r) {
        var out = [], name = r.CourseCode + ' · مجموعة ' + r.GroupNumber + ' · ' + (DAY_AR[r.Day] || r.Day) + ' ' + r.SessionDate;
        if (r.Status === 'Scheduled') {
          out.push({ label: 'تأجيل', form: { title: 'تأجيل: ' + name, op: 'sessions.reschedule', input: { sessionId: r.SessionID }, fields: timeFields(r, true),
            okText: function () { return 'تم تغيير موعد الحصة. رقم الأسبوع كما هو.'; } } });
          out.push({ label: 'تغيير الموعد الأسبوعي', form: { title: 'تغيير الموعد الأسبوعي: ' + r.CourseCode + ' · مجموعة ' + r.GroupNumber + ' · ' + (ONE_TYPE_AR[r.SessionType] || ''),
            op: 'sessions.bulkReschedule', input: { cgoId: r.CGOID, sessionType: r.SessionType },
            fields: [
              { k: 'fromWeek', label: 'من الأسبوع', type: 'number', req: true, def: function () { return r.WeekNumber; } },
              { k: 'newDay', label: 'اليوم الجديد', type: 'select', req: true, def: function () { return r.Day; }, options: function () { return WEEK_DAYS.map(function (d) { return { v: d, t: DAY_AR[d] }; }); } },
              { k: 'newStartTime', label: 'من الساعة', type: 'time', req: true, def: function () { return r.StartTime; } },
              { k: 'newEndTime', label: 'إلى الساعة', type: 'time', req: true, def: function () { return r.EndTime; } },
              { k: 'reason', label: 'السبب', type: 'text', req: true }
            ],
            okText: function (res) { return 'تم نقل ' + res.data.rescheduled + ' حصة إلى الموعد الجديد.' + (res.data.untouched ? ' لم تتغير ' + res.data.untouched + ' حصة (بدأت أو انتهت أو أُلغيت).' : ''); } } });
        }
        if ((r.Status === 'Scheduled' || r.Status === 'Held') && (r.StaffOptions || []).length) {
          out.push({ label: 'إضافة عضو', form: { title: 'إضافة عضو: ' + name, op: 'sessions.addStaff', input: { sessionId: r.SessionID },
            fields: [{ k: 'assignmentId', label: 'عضو هيئة التدريس', type: 'select', req: true,
              options: function () { return r.StaffOptions.map(function (o) { return { v: o.AssignmentID, t: o.NameAr + ' (' + (ASGROLE_AR[o.AssignmentRole] || o.AssignmentRole) + ')' }; }); } }],
            okText: function () { return 'تمت إضافة العضو للحصة.'; } } });
        }
        if (r.Status === 'Scheduled') {
          r.Staff.forEach(function (x) {
            out.push({ label: 'إزالة ' + x.NameAr, op: 'sessions.removeStaff', input: { sessionStaffId: x.SessionStaffID }, danger: true,
              confirm: 'إزالة «' + x.NameAr + '» من هذه الحصة؟', ok: 'تمت إزالة العضو من الحصة.' });
          });
        }
        if (r.Status === 'Scheduled' || r.Status === 'Held') {
          out.push({ label: 'إلغاء الحصة', danger: true, form: { title: 'إلغاء: ' + name, op: 'sessions.cancel', input: { sessionId: r.SessionID },
            fields: [{ k: 'reason', label: 'سبب الإلغاء', type: 'text', req: true }],
            okText: function () { return 'تم إلغاء الحصة. يمكن إضافة حصة تعويضية لها.'; } } });
        }
        if (r.Status === 'Cancelled' && !r.MakeupSessionID) {
          out.push({ label: 'حصة تعويضية', form: { title: 'حصة تعويضية عن: ' + name, op: 'sessions.createMakeup', input: { replacesSessionId: r.SessionID },
            fields: timeFields({ SessionDate: '', StartTime: r.StartTime, EndTime: r.EndTime }, false),
            okText: function (res) { return 'تمت إضافة الحصة التعويضية' + (res.data.staffed ? ' وإسنادها لعضو هيئة التدريس.' : '.'); } } });
        }
        return out;
      }
    },
    students: {
      title: 'الطلاب', section: 'home', list: 'students.list', id: 'StudentID', idKey: 'studentId', allPages: true,
      create: 'students.create', update: 'students.update', search: true, needs: ['semesters', 'years', 'levels', 'groups', 'cgos'],
      hint: 'الطالب الجديد يُسجَّل تلقائياً في كل مقررات مجموعته هذا الفصل (محاضرة وسكشن). إذا كان لفرقته أكثر من مقرر اختياري، اختر له مقرره من «إضافة مقرر». الرقم الجامعي يعدّله مالك النظام فقط.',
      filters: [
        { k: 'levelId', label: 'الفرقة', all: 'كل الفرق', def: function () { var l = lookup.levels.filter(function (x) { return x.IsActive; })[0]; return l ? l.LevelID : ''; },
          options: function () { return lookup.levels.filter(function (l) { return l.IsActive; }).map(function (l) { return { v: l.LevelID, t: l.NameAr }; }); } },
        { k: 'groupId', label: 'المجموعة', all: 'كل المجموعات', options: function () { return homeGroups(E.filter.levelId).map(function (g) { return { v: g.GroupID, t: groupLabel(g) }; }); } },
        { k: 'status', label: 'الحالة', all: 'كل الحالات', options: function () { return opts(['Active', 'Suspended', 'Withdrawn', 'Graduated'], STUSTATUS_AR); } }
      ],
      listInput: function () { return { levelId: E.filter.levelId || undefined, groupId: E.filter.groupId || undefined, status: E.filter.status || undefined }; },
      fields: [
        { k: 'universityId', col: 'UniversityID', label: 'الرقم الجامعي', type: 'text', ltr: true, req: true, ownerOnlyEdit: true },
        { k: 'nameAr', col: 'NameAr', label: 'الاسم بالعربي', type: 'text', req: true },
        { k: 'nameEn', col: 'NameEn', label: 'الاسم بالإنجليزي (اختياري)', type: 'text', ltr: true, clearKey: 'clearNameEn' },
        { k: 'email', col: 'Email', label: 'البريد الإلكتروني', type: 'email', ltr: true, req: true, ph: 'name@gmail.com' },
        { k: 'groupId', col: 'GroupID', label: 'المجموعة', type: 'select', req: true, createOnly: true, def: function () { return E.filter.groupId || ''; },
          options: function () { return homeGroups(E.filter.levelId).map(function (g) { return { v: g.GroupID, t: groupLabel(g) }; }); } },
        { k: 'startDate', label: 'في المجموعة من تاريخ (اتركه فارغاً = اليوم)', type: 'date', createOnly: true }
      ],
      head: function (r) { return r.NameAr; },
      body: function (r) {
        var courses = (r.Courses || []).map(function (c) { return esc(c.CourseCode) + (c.EnrollmentType === 'Repeat' ? ' (إعادة، ' + esc(c.GroupLabel) + ')' : ''); });
        return '<span class="muted"><span dir="ltr">' + esc(r.UniversityID) + '</span>' + (r.NameEn ? ' · <span dir="ltr">' + esc(r.NameEn) + '</span>' : '') +
          '<br><span class="email">' + esc(r.Email) + '</span>' +
          '<br>' + (r.GroupID ? esc(r.LevelNameAr + ' · مجموعة ' + r.GroupNumber) + ' منذ ' + esc(r.GroupSince) : 'بدون مجموعة حالية') +
          '<br>مقررات هذا الفصل (' + courses.length + '): ' + (courses.length ? courses.join('، ') : 'لا يوجد') + '</span>';
      },
      chips: function (r) { return [[STUSTATUS_AR[r.Status] || r.Status, r.Status === 'Active' ? 'on' : (r.Status === 'Suspended' ? 'warn' : 'off')]]; },
      editable: function (r) { return r.Status !== 'Graduated'; },
      okText: function (res) {
        var d = res.data || {};
        if (!d.enrolled) return 'تم الحفظ.';
        return 'تمت إضافة الطالب وتسجيله في ' + d.enrolled.length + ' مقرر' + (d.enrolled.length ? ' (' + d.enrolled.join('، ') + ')' : '') + '.';
      },
      actions: function (r) {
        var out = [], name = r.NameAr;
        if (r.Status === 'Active' || r.Status === 'Suspended') {
          out.push({ label: 'إضافة مقرر', form: { title: 'إضافة مقرر: ' + name, op: 'enrollments.create', input: { studentId: r.StudentID },
            fields: [
              { k: 'cgoId', label: 'المقرر والمجموعة التي يحضر معها', type: 'select', req: true, options: function () {
                return lookup.cgos.filter(function (c) { return c.Status === 'Planned' || c.Status === 'Active'; })
                  .map(function (c) { return { v: c.CGOID, t: c.CourseCode + ' · ' + c.CourseNameAr + ' · ' + c.LevelNameAr + ' · مجموعة ' + c.GroupNumber }; });
              } },
              { k: 'enrollmentType', label: 'نوع التسجيل', type: 'select', req: true, def: function () { return 'Repeat'; }, options: function () { return opts(['Regular', 'Repeat'], ENRTYPE_AR); } },
              { k: 'notes', label: 'ملاحظة (مطلوبة للإعادة)', type: 'text' },
              { k: 'startDate', label: 'من تاريخ (اتركه فارغاً = اليوم)', type: 'date' }
            ], okText: function () { return 'تم تسجيل الطالب في المقرر.'; } } });
          if (r.GroupID) out.push({ label: 'نقل لمجموعة أخرى', form: { title: 'نقل: ' + name + ' (الآن ' + r.LevelNameAr + ' · مجموعة ' + r.GroupNumber + ')', op: 'memberships.transfer', input: { studentId: r.StudentID },
            fields: [
              { k: 'newGroupId', label: 'المجموعة الجديدة', type: 'select', req: true, options: function () {
                return homeGroups(r.LevelID).filter(function (g) { return g.GroupID !== r.GroupID; }).map(function (g) { return { v: g.GroupID, t: groupLabel(g) }; });
              } },
              { k: 'transferDate', label: 'أول يوم في المجموعة الجديدة', type: 'date', req: true, def: todayStr },
              { k: 'notes', label: 'السبب أو ملاحظة (اختياري)', type: 'text' }
            ], okText: function (res) { return 'تم نقل الطالب، ونُقلت مقرراته (' + res.data.moved.length + ') إلى المجموعة الجديدة.'; } } });
          if ((r.Courses || []).length) out.push({ label: 'إنهاء تسجيل مقرر', danger: true, form: { title: 'إنهاء تسجيل مقرر: ' + name, op: 'enrollments.end', input: {},
            fields: [
              { k: 'enrollmentId', label: 'المقرر', type: 'select', req: true, options: function () {
                return r.Courses.map(function (c) { return { v: c.EnrollmentID, t: c.CourseCode + ' · ' + c.CourseNameAr + (c.EnrollmentType === 'Repeat' ? ' (إعادة)' : '') }; });
              } },
              { k: 'status', label: 'النوع', type: 'select', req: true, def: function () { return 'Dropped'; }, options: function () { return [{ v: 'Dropped', t: 'حذف المقرر (أو سُجّل بالخطأ)' }, { v: 'Withdrawn', t: 'انسحاب من المقرر' }]; } },
              { k: 'endDate', label: 'آخر يوم', type: 'date', req: true, def: todayStr },
              { k: 'reason', label: 'السبب', type: 'text', req: true }
            ], okText: function () { return 'تم إنهاء التسجيل. يبقى في السجل.'; } } });
        }
        (STU_MOVES[r.Status] || []).forEach(function (st) {
          var label = st === 'Active' ? (r.Status === 'Withdrawn' ? 'إعادة القيد' : 'رفع الإيقاف') : (st === 'Suspended' ? 'إيقاف القيد' : (st === 'Withdrawn' ? 'انسحاب' : 'تخرج'));
          var note = st === 'Withdrawn' ? 'تنتهي كل مقرراته المسجلة.' : (st === 'Suspended' ? 'يبقى مسجلاً في مقرراته.' : (st === 'Graduated' ? 'نهائي، وبعد إنهاء كل مقرراته فقط.' : ''));
          out.push({ label: label, danger: st === 'Withdrawn' || st === 'Graduated', form: { title: label + ': ' + name + (note ? ' (' + note + ')' : ''), op: 'students.setStatus', input: { studentId: r.StudentID, status: st },
            fields: [
              { k: 'effectiveDate', label: 'التاريخ', type: 'date', req: true, def: todayStr },
              { k: 'reason', label: 'السبب', type: 'text', req: true }
            ], okText: function (res) { return 'أصبحت الحالة «' + STUSTATUS_AR[st] + '».' + (res.data.enrollmentsEnded ? ' انتهى ' + res.data.enrollmentsEnded + ' تسجيل.' : ''); } } });
        });
        return out;
      }
    },
    holidays: {
      title: 'الإجازات', list: 'holidays.list', id: 'HolidayID', create: 'holidays.create',
      hint: 'أيام لا دراسة فيها. إضافة يوم تلغي حصصه المجدولة، ولا تُضاف فيه حصص أو تعويضات. حذف اليوم لا يعيد الحصص الملغاة؛ أضف حصصاً تعويضية إن لزم.',
      fields: [
        { k: 'holidayDate', label: 'التاريخ', type: 'date', req: true },
        { k: 'nameAr', label: 'اسم الإجازة', type: 'text', req: true, ph: 'مثل: عيد الميلاد المجيد' }
      ],
      head: function (r) { return r.NameAr; },
      body: function (r) { return '<span dir="ltr">' + esc(r.HolidayDate) + '</span> · ' + esc(DAY_AR[dayOf(r.HolidayDate)] || '') + '<br><span class="muted">حصص ملغاة في هذا اليوم: ' + r.CancelledClasses + '</span>'; },
      chips: function () { return []; },
      editable: function () { return false; },
      okText: function (res) { return 'تمت إضافة الإجازة' + (res.data.cancelled ? '، وأُلغيت ' + res.data.cancelled + ' حصة في هذا اليوم.' : '.'); },
      actions: function (r) {
        return [{ label: 'حذف', danger: true, op: 'holidays.delete', input: { holidayId: r.HolidayID }, ok: 'تم حذف الإجازة.',
          confirm: 'حذف إجازة «' + r.NameAr + '» يوم ' + r.HolidayDate + '؟ الحصص التي أُلغيت بسببها تبقى ملغاة.' }];
      }
    },
    reviews: {
      title: 'مراجعات الحرمان', section: 'home', list: 'reviews.list', id: 'ReviewID', allPages: true, search: true,
      hint: 'تُفتح مراجعة تلقائياً عندما يتجاوز غياب الطالب الحد المسموح في محاضرات أو سكاشن مقرر (الغياب في الحصص المنتهية فقط). «حرمان» يسقط تسجيل الطالب في المقرر من اليوم، و«لا حرمان» يبقيه، وتُفتح مراجعة جديدة إذا زاد غيابه بعد ذلك.',
      filters: [
        { k: 'status', label: 'الحالة', all: 'كل المراجعات', def: function () { return 'Pending'; }, options: function () { return opts(['Pending', 'Approved', 'Rejected'], REVSTATUS_AR); } }
      ],
      listInput: function () { return E.filter.status ? { status: E.filter.status } : {}; },
      fields: [],
      head: function (r) { return r.NameAr; },
      body: function (r) {
        return '<span class="muted"><span dir="ltr">' + esc(r.UniversityID) + '</span> · ' + esc(r.LevelNameAr) + ' · مجموعة ' + r.GroupNumber +
          '<br>' + esc(r.CourseCode + ' · ' + r.CourseNameAr) + ' · ' + (TYPE_AR[r.SessionType] || r.SessionType) +
          '<br>عدد الغياب: <b>' + r.AbsenceCount + '</b>' + (r.MaxAllowed !== undefined && r.MaxAllowed !== null ? ' (المسموح ' + r.MaxAllowed + ')' : '') +
          ' · فُتحت <span dir="ltr">' + esc(r.TriggeredAt) + '</span>' +
          (r.Status !== 'Pending' ? '<br>القرار: ' + esc(r.DecidedByName) + ' <span dir="ltr">' + esc(r.DecidedAt) + '</span>' + (r.DecisionNotes ? ' · ' + esc(r.DecisionNotes) : '') : '') + '</span>';
      },
      chips: function (r) { return [[REVSTATUS_AR[r.Status] || r.Status, r.Status === 'Pending' ? 'warn' : (r.Status === 'Approved' ? 'off' : 'on')]]; },
      editable: function () { return false; },
      actions: function (r) {
        if (r.Status !== 'Pending') return [];
        var name = r.NameAr + ' · ' + r.CourseCode + ' · ' + (ONE_TYPE_AR[r.SessionType] || '');
        return [
          { label: 'حرمان', danger: true, form: { title: 'حرمان: ' + name, op: 'reviews.decide', input: { reviewId: r.ReviewID, decision: 'Approved' },
            fields: [{ k: 'notes', label: 'ملاحظة القرار', type: 'text', req: true }],
            okText: function (res) { return 'تم الحرمان' + (res.data.dropped ? '، وأُسقط تسجيل الطالب في المقرر من اليوم.' : '.'); } } },
          { label: 'لا حرمان', form: { title: 'لا حرمان: ' + name, op: 'reviews.decide', input: { reviewId: r.ReviewID, decision: 'Rejected' },
            fields: [{ k: 'notes', label: 'سبب القرار', type: 'text', req: true }],
            okText: function () { return 'تم حفظ القرار. يبقى الطالب مسجلاً في المقرر.'; } } }
        ];
      }
    },
    myclasses: {
      title: 'حصصي', section: 'home', list: 'sessions.list', weeks: true, id: 'SessionID', search: true, allPages: true,
      hint: 'محاضراتك وسكاشنك. في يوم الحصة اضغط «بدء الحصة»: يظهر كل الطلاب حاضرين، فاضغط على اسم الغائب فقط ثم «حفظ الغياب». الحصة تنتهي تلقائياً آخر اليوم، أو اضغط «إنهاء الحصة».',
      filters: [
        { k: 'week', label: 'الأسبوع', options: weekOptions, def: defaultWeek },
        { k: 'day', label: 'اليوم', all: 'كل الأيام', options: function () { return WEEK_DAYS.map(function (d) { return { v: d, t: DAY_AR[d] }; }); } }
      ],
      listInput: sessionListInput,
      fields: [],
      rowButtons: attendanceButtons,
      head: sessionHead, body: sessionBody, chips: sessionChips,
      editable: function () { return false; }
    }
  };

  var E = { name: null, rows: [], canEdit: false, editing: null, mode: null, filter: {}, meta: {} };
  var SECTIONS = {
    academic: { title: 'الهيكل الأكاديمي', back: '→ الرجوع للهيكل الأكاديمي', list: ['years', 'semesters', 'levels', 'policies', 'holidays', 'groups', 'courses', 'offerings', 'cgos'] },
    teaching: { title: 'هيئة التدريس والتكليفات', back: '→ الرجوع لهيئة التدريس', list: ['staff', 'assignments'] }
  };
  var currentSection = 'academic';

  function openSection(key) {
    currentSection = key;
    el('acTitle').textContent = SECTIONS[key].title;
    var m = el('acMenu'); m.innerHTML = '';
    SECTIONS[key].list.forEach(function (k) {
      var b = document.createElement('button');
      b.innerHTML = '<b>' + esc(ENT[k].title) + '</b>';
      b.onclick = function () { message(); openEntity(k); };
      m.appendChild(b);
    });
    show('vAcademic');
  }
  function openAcademic() { openSection('academic'); }

  function openEntity(name) {
    E.name = name; E.editing = null; E.mode = null; E.seq = (E.seq || 0) + 1;
    var ent = ENT[name];
    el('eTitle').textContent = ent.title;
    el('eHint').textContent = ent.hint || '';
    var sec = ent.section || 'academic';
    el('eBack').textContent = sec === 'home' ? '→ الرجوع للقائمة' : SECTIONS[sec].back;
    el('eBack').onclick = function () { message(); if (sec === 'home') loadHome(); else openSection(sec); };
    el('eForm').hidden = true;
    el('eAdd').hidden = true; el('eAdd2').hidden = true;
    el('eFilter').hidden = !ent.search; el('eSearch').value = '';
    el('eFilters').hidden = true; el('eFilters').innerHTML = '';
    el('eList').innerHTML = '';
    E.filter = {}; E.meta = {};
    show('vEntity');
    var seq = E.seq;
    Promise.all([loadNeeds(ent.needs), ent.filters ? loadMeta(ent) : null]).then(function () {
      if (seq !== E.seq || ENT[E.name] !== ent) return;
      if (ent.filters) {                               // defaults need both the lists and the term's weeks
        ent.filters.forEach(function (fl) { E.filter[fl.k] = fl.def ? fl.def() : ''; });
        renderFilters(ent);
      }
      return loadEntity();
    });
  }

  /** Lists with filters (classes): the term's weeks come with the list itself, then the filters are drawn. */
  var metaCache = {};          // the term's weeks, read once per list per session
  function loadMeta(ent) {
    var setMeta = function (m) { E.meta = m; };
    if (!ent.weeks) { setMeta({}); return Promise.resolve(); }      // only the class lists need the term's weeks
    if (metaCache[ent.list]) { setMeta(metaCache[ent.list]); return Promise.resolve(); }
    return call(ent.list, { pageSize: 1 }).then(function (res) {
      if (!res.success) return;
      metaCache[ent.list] = { startDate: res.data.startDate, teachingWeeks: res.data.teachingWeeks || 0, currentWeek: res.data.currentWeek || 1, defaultWeek: res.data.defaultWeek || 1 };
      if (ENT[E.name] === ent) setMeta(metaCache[ent.list]);
    });
  }
  function renderFilters(ent) {
    var box = el('eFilters'); box.innerHTML = '';
    ent.filters.forEach(function (fl) {
      var d = document.createElement('div');
      var html = '<label for="flt_' + fl.k + '">' + esc(fl.label) + '</label><select id="flt_' + fl.k + '">' + (fl.all ? '<option value="">' + esc(fl.all) + '</option>' : '');
      html += fl.options().map(function (o) { return '<option value="' + esc(o.v) + '"' + (String(E.filter[fl.k]) === String(o.v) ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('') + '</select>';
      d.innerHTML = html; box.appendChild(d);
      d.querySelector('select').onchange = function (ev) {
        E.filter[fl.k] = ev.target.value;
        if (fl.k === 'levelId') { E.filter.groupId = ''; renderFilters(ent); }
        message(); loadEntity();
      };
    });
    box.hidden = false;
  }

  function loadEntity() {
    var ent = ENT[E.name], seq = E.seq = (E.seq || 0) + 1, name = E.name;   // a late answer for another screen or filter is ignored
    var input = Object.assign({ pageSize: ent.allPages ? 1000 : 200 }, ent.listInput ? ent.listInput() : {});
    var more = function (res, page) {           // lists marked allPages read every page (a week of classes can pass 200)
      if (!res.success || !ent.allPages || res.data.rows.length >= res.data.total || page >= 10) return res;
      return call(ent.list, Object.assign({}, input, { page: page + 1 })).then(function (r2) {
        if (!r2.success) return r2;
        r2.data.rows = res.data.rows.concat(r2.data.rows);
        return more(r2, page + 1);
      });
    };
    return call(ent.list, input).then(function (res) { return more(res, 1); }).then(function (res) {
      if (seq !== E.seq || name !== E.name) return;
      if (!res.success) { message('bad', failText(res)); return; }
      E.rows = res.data.rows; E.canEdit = res.data.canEdit === true; E.total = res.data.total;
      el('eAdd').hidden = !(E.canEdit && ent.create);
      el('eAdd2').hidden = !(E.canEdit && ent.add2);
      if (ent.add2) el('eAdd2').textContent = ent.add2.label;
      renderEntity();
    });
  }

  function renderEntity() {
    var ent = ENT[E.name], box = el('eList');
    var q = el('eSearch').value.trim().toLowerCase();
    box.innerHTML = '';
    if (!E.rows.length) { box.innerHTML = '<p class="muted">لا توجد سجلات بعد.</p>'; return; }
    var shown = 0;
    var countLine = document.createElement('p'); countLine.className = 'muted count'; box.appendChild(countLine);
    E.rows.forEach(function (r) {
      var card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = dmyText('<b>' + esc(ent.head(r)) + '</b> ' +
        ent.chips(r).map(function (c) { return '<span class="chip ' + c[1] + '">' + esc(c[0]) + '</span>'; }).join('') +
        '<div style="margin-top:6px">' + ent.body(r) + '</div>');
      if (q && card.textContent.toLowerCase().indexOf(q) < 0) return;
      shown++;
      var rb = ent.rowButtons ? ent.rowButtons(r) : [];          // step 9: attendance buttons, for everyone allowed (not only editors)
      if (rb.length) {
        var bx = document.createElement('div'); bx.className = 'actions';
        rb.forEach(function (a) {
          var b = document.createElement('button'); b.textContent = a.label; if (a.cls) b.className = a.cls;
          b.onclick = function () { message(); a.run(b); };
          bx.appendChild(b);
        });
        card.appendChild(bx);
      }
      if (E.canEdit) {
        var act = document.createElement('div'); act.className = 'actions';
        if (!ent.editable || ent.editable(r)) {
          var ed = document.createElement('button'); ed.className = 'secondary'; ed.textContent = 'تعديل';
          ed.onclick = function () { openForm(r); };
          act.appendChild(ed);
        }
        (ent.actions ? ent.actions(r) : []).forEach(function (a) {
          var b = document.createElement('button'); b.textContent = a.label; if (a.danger) b.className = 'danger';
          b.onclick = function () {
            if (a.form) { message(); openForm(r, 'action', a.form); return; }
            var go = function () {
              busyButton(b, call(a.op, a.input)).then(function (res) { afterEntity(res, res.success && a.okFn ? a.okFn(res) : a.ok); });
            };
            if (a.confirm) confirmSheet(a.confirm, go); else go();
          };
          act.appendChild(b);
        });
        if (act.children.length) card.appendChild(act);
      }
      box.appendChild(card);
    });
    countLine.textContent = q ? 'المعروض ' + shown + ' من ' + E.rows.length : 'العدد: ' + E.rows.length + (E.total > E.rows.length ? ' (من ' + E.total + ')' : '');
  }

  /** Fields of the form being shown: the entity's own, or its second add form (add2). */
  function formFields() { return E.mode === 'add2' ? ENT[E.name].add2.fields : (E.mode === 'action' ? E.action.fields : ENT[E.name].fields); }
  function lockedField(fd, row) { return !!row && (fd.lockOnEdit || (fd.ownerOnlyEdit && !isOwner())); }

  function checksHtml(fd, row) {
    var dep = fd.dependsOn ? (el('f_' + fd.dependsOn) || {}).value : null;
    var list = fd.options(row, dep);
    if (!list.length) return '<p class="muted">' + (fd.dependsOn ? 'اختر المقرر أولاً.' : 'لا توجد خيارات.') + '</p>';
    return list.map(function (o) { return '<label class="check"><input type="checkbox" value="' + esc(o.v) + '"> ' + esc(o.t) + '</label>'; }).join('');
  }

  function openForm(row, mode, action) {
    var ent = ENT[E.name];
    E.mode = mode || null; E.action = action || null;
    E.editing = mode === 'action' ? null : (row || null); E.actionRow = mode === 'action' ? row : null;
    el('eFormTitle').textContent = dmyText(mode === 'add2' ? ent.add2.title : (mode === 'action' ? action.title : (row ? 'تعديل: ' + ent.head(row) : 'إضافة')));
    if (mode === 'action') row = null;
    var f = el('eFields'); f.innerHTML = '';
    formFields().forEach(function (fd) {
      if (row && fd.createOnly) return;
      if (!row && fd.updateOnly) return;
      var v = row ? row[fd.col] : (fd.def ? fd.def() : '');
      var id = 'f_' + fd.k, html, lock = lockedField(fd, row);
      if (fd.type === 'checks') {
        html = '<label>' + esc(fd.label) + '</label><div class="checks" id="' + id + '"></div>';
      } else if (fd.type === 'check') {
        html = '<label class="check"><input type="checkbox" id="' + id + '"' + (v ? ' checked' : '') + '> ' + esc(fd.label) + '</label>';
      } else {
        html = '<label for="' + id + '">' + esc(fd.label) + (lock && fd.ownerOnlyEdit ? ' <span class="muted">(يعدّله مالك النظام فقط)</span>' : '') + '</label>';
        if (fd.type === 'select') {
          html += '<select id="' + id + '"' + (lock ? ' disabled' : '') + '><option value="">' + (fd.optional ? 'بدون' : 'اختر…') + '</option>' +
            fd.options(row).map(function (o) { return '<option value="' + esc(o.v) + '"' + (String(v) === String(o.v) ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('') + '</select>';
        } else {
          var isDate = fd.type === 'date';
          if (isDate) v = dmy(v);
          html += '<input id="' + id + '" type="' + (fd.type === 'number' || isDate ? 'text' : fd.type) + '"' + (fd.type === 'number' || isDate ? ' inputmode="numeric"' : '') +
            (lock ? ' disabled' : '') + (fd.ltr || isDate ? ' class="ltr"' : '') + (isDate ? ' placeholder="dd/mm/yyyy" maxlength="10"' : (fd.ph ? ' placeholder="' + esc(fd.ph) + '"' : '')) +
            ' value="' + esc(v === undefined || v === null ? '' : v) + '" autocomplete="off">';
        }
      }
      html += '<div class="err" id="' + id + '_err"></div>';
      var d = document.createElement('div'); d.innerHTML = html; f.appendChild(d);
      if (fd.type === 'date' && el(id)) el(id).addEventListener('input', dateTyping);
    });
    formFields().forEach(function (fd) {
      if (fd.type !== 'checks' || !el('f_' + fd.k)) return;
      var fill = function () { el('f_' + fd.k).innerHTML = checksHtml(fd, row); };
      fill();
      if (fd.dependsOn && el('f_' + fd.dependsOn)) el('f_' + fd.dependsOn).addEventListener('change', fill);
    });
    el('eForm').hidden = false;
    el('eForm').scrollIntoView({ behavior: 'smooth' });
  }

  function readField(fd) {
    var e = el('f_' + fd.k);
    if (!e) return undefined;
    if (fd.type === 'check') return e.checked;
    if (fd.type === 'checks') {
      var picked = Array.prototype.filter.call(e.querySelectorAll('input'), function (x) { return x.checked; }).map(function (x) { return x.value; });
      return picked.length ? picked : undefined;
    }
    var v = e.value.trim();
    if (v === '') return undefined;
    if (fd.type === 'date') { var iso = isoFromDmy(v); return iso === null ? { badDate: v } : iso; }
    if (fd.type === 'number') { var n = Number(v.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })); return isNaN(n) ? v : n; }
    return v;
  }

  function saveForm() {
    var ent = ENT[E.name], row = E.editing, input = {}, missing = false, add2 = E.mode === 'add2', act = E.mode === 'action' ? E.action : null;
    formFields().forEach(function (fd) {
      if (row && fd.createOnly) return;
      if (!row && fd.updateOnly) return;
      el('f_' + fd.k + '_err').textContent = '';
      if (row && fd.ownerOnlyEdit && !isOwner()) return;            // shown, not sent
      var v = readField(fd);
      if (row && fd.lockOnEdit) v = row[fd.col];
      if (v && v.badDate !== undefined) { el('f_' + fd.k + '_err').textContent = 'اكتب التاريخ بالشكل يوم/شهر/سنة، مثل 05/12/2026.'; missing = true; return; }
      if (v === undefined) {
        if (row && fd.clearKey && row[fd.col]) { input[fd.clearKey] = true; return; }
        if (fd.req && (!row || ent.setStyle)) { el('f_' + fd.k + '_err').textContent = FIELD_AR.REQUIRED; missing = true; }
        return;
      }
      if (row && !ent.setStyle && String(v) === String(row[fd.col])) return;   // send only what changed
      input[fd.k] = v;
    });
    if (missing) return;
    if (act) Object.keys(act.input).forEach(function (k) { input[k] = act.input[k]; });
    if (row && !ent.setStyle) {
      if (!Object.keys(input).length) { message('', 'لم يتغير شيء.'); el('eForm').hidden = true; return; }
      input[ent.idKey] = row[ent.id];
    }
    var op = act ? act.op : (add2 ? ent.add2.op : (row && !ent.setStyle ? ent.update : ent.create));
    busyButton(el('eSave'), call(op, input)).then(function (res) {
      (res.fieldErrors || []).forEach(function (fe) {
        var k = String(fe.field).replace(/^input\./, ''), box = el('f_' + k + '_err');
        if (box) box.textContent = dmyText((FIELD_AR[fe.code] || fe.code) + (fe.message && FIELD_AR[fe.code] ? ' ' + fe.message : ''));
      });
      if (!res.success) { message('bad', failText(res)); return; }
      el('eForm').hidden = true;
      if (res.data && res.data.changed === false) { message('', 'لم يتغير شيء.'); return; }
      var okText = act ? act.okText(res) : (add2 ? ent.add2.okText(res) : (ent.okText ? ent.okText(res) : 'تم الحفظ.'));
      afterEntity(res, okText);
    });
  }

  function afterEntity(res, okText) {
    if (!res.success) { message('bad', failText(res)); window.scrollTo(0, 0); return; }
    var w = warningsText(res);
    message(w ? 'warn' : 'ok', esc(okText) + (w ? '<br>' + w : ''));
    window.scrollTo(0, 0);
    staleLookups();                                    // a save may change any list: reload what this screen needs, with the list itself
    Promise.all([loadNeeds(ENT[E.name].needs), loadEntity()]);
  }

  // ------------------------------------------------------------------ taking attendance (step 9)
  // Opening a class marks every student present; staff tap the absent ones and save. Professors and TAs
  // never see absence counts (P4); Admins and Supervisors see each student's absences so far.
  var M = { id: null, data: null, absent: {}, dirty: false, backTo: null };

  function attendanceButtons(r) {
    var out = [];
    if (r.CanOpen) out.push({ label: 'بدء الحصة', run: function (b) {
      busyButton(b, call('sessions.open', { sessionId: r.SessionID })).then(function (res) {
        if (!res.success) { message('bad', failText(res) + fieldNote(res)); window.scrollTo(0, 0); return; }
        var d = res.data, note = d.alreadyOpen ? 'الحصة بدأت من قبل.' : 'بدأت الحصة: ' + d.prefilled + ' طالب حاضر. اضغط على اسم كل غائب ثم «حفظ الغياب».';
        if (d.skippedSuspended && d.skippedSuspended.length) note += ' طلاب موقوفون لم يُدرجوا: ' + d.skippedSuspended.join('، ') + '.';
        openMark(r.SessionID, note + (warningsText(res) ? '<br>' + warningsText(res) : ''));
      });
    } });
    if (r.CanMark) out.push({ label: 'تسجيل الغياب', run: function () { openMark(r.SessionID); } });
    else if (r.CanView) out.push({ label: 'عرض الحضور', cls: 'secondary', run: function () { openMark(r.SessionID); } });
    return out;
  }
  function fieldNote(res) {
    return (res.fieldErrors || []).map(function (f) { return FIELD_AR[f.code] ? '<br>' + esc(FIELD_AR[f.code]) : ''; }).join('');
  }

  function openMark(sessionId, note) {
    M.backTo = E.name && ENT[E.name] && ENT[E.name].rowButtons ? E.name : (M.backTo || 'myclasses');
    return call('attendance.getSessionSheet', { sessionId: sessionId }).then(function (res) {
      if (!res.success) { message('bad', failText(res)); window.scrollTo(0, 0); return; }
      M.id = sessionId; M.data = res.data; M.dirty = false; M.absent = {};
      res.data.students.forEach(function (x) { if (x.Status === 'Absent') M.absent[x.StudentID] = true; });
      el('mSearch').value = '';
      show('vMark');
      message(note ? 'ok' : '', note || '');
      renderMark();
    });
  }

  function renderMark() {
    var d = M.data; if (!d) return;
    var s = d.session, q = el('mSearch').value.trim().toLowerCase();
    var head = '<b>' + esc(s.CourseCode + ' · ' + s.CourseNameAr) + '</b> <span class="chip ' + (s.Status === 'Finalized' ? 'on' : (s.Status === 'Held' ? 'warn' : '')) + '">' + esc(SESSTATUS_AR[s.Status] || s.Status) + '</span>' +
      '<div class="muted" style="margin-top:6px">' + esc(s.LevelNameAr) + ' · مجموعة ' + s.GroupNumber + ' · ' + esc(ONE_TYPE_AR[s.SessionType] || s.SessionType) +
      '<br>' + esc(DAY_AR[dayOf(s.SessionDate)] || '') + ' <span dir="ltr">' + esc(s.SessionDate) + '</span> · <span dir="ltr">' + esc(s.StartTime) + '–' + esc(s.EndTime) + '</span> · الأسبوع ' + s.WeekNumber +
      '<br>يدرّسها: ' + esc(s.Staff.join('، ') || '—') +
      (s.Status === 'Finalized' ? '<br>انتهت ' + (s.FinalizationMethod === 'Auto' ? 'تلقائياً آخر اليوم' : 'يدوياً') + (s.FinalizedByName ? ' · ' + esc(s.FinalizedByName) : '') + ' <span dir="ltr">' + esc(s.FinalizedAt) + '</span>' : '') + '</div>';
    el('mHead').innerHTML = dmyText(head);
    var n = d.students.length, abs = d.students.filter(function (x) { return M.absent[x.StudentID]; }).length;
    el('mTally').innerHTML = '<div><b>' + (n - abs) + '</b>حاضر</div><div><b style="color:#b91c1c">' + abs + '</b>غائب</div><div><b>' + n + '</b>الكل</div>';
    var notes = [];
    if (d.suspended && d.suspended.length) notes.push('طلاب موقوفون غير مدرجين: ' + esc(d.suspended.join('، ')) + '.');
    if (d.students.some(function (x) { return !x.Marked; }) && d.canMark) notes.push('الطلاب بإطار متقطع أُضيفوا للمقرر بعد بدء الحصة: يُحفظون مع «حفظ الغياب».');
    el('mNote').innerHTML = notes.join('<br>'); el('mNote').hidden = !notes.length;
    el('mHint').textContent = d.canMark ? 'الكل حاضر في البداية. اضغط على اسم الغائب (يصبح أحمر)، واضغط مرة أخرى للتراجع. لا تنسَ «حفظ الغياب».' :
      (d.canOwnerEdit ? 'الحصة منتهية. بصفتك مالك النظام يمكنك تغيير حالة طالب بالضغط على اسمه مع ذكر السبب.' : 'عرض فقط.');
    el('mBar').hidden = !d.canMark;
    el('mFinalize').hidden = !d.canFinalize;
    var box = el('mList'); box.innerHTML = '';
    if (!n) { box.innerHTML = '<p class="muted">لا يوجد طلاب في هذه الحصة.</p>'; return; }
    d.students.forEach(function (x) {
      if (q && (x.NameAr + ' ' + x.UniversityID).toLowerCase().indexOf(q) < 0) return;
      var isAbs = !!M.absent[x.StudentID];
      var b = document.createElement('button');
      b.className = 'stu' + (isAbs ? ' absent' : '') + (x.Marked ? '' : ' new');
      var extra = '';
      if (x.Repeat) extra += '<span class="chip">إعادة' + (x.HomeGroup ? ' · مجموعته ' + esc(x.HomeGroup) : '') + '</span>';
      if (d.showCounts && x.Absences !== undefined) {
        var over = d.maxAllowed !== null && x.Absences >= d.maxAllowed;
        extra += '<span class="chip ' + (over ? 'off' : (x.Absences ? 'warn' : '')) + '">غياب سابق ' + x.Absences + (d.maxAllowed !== null ? ' من ' + d.maxAllowed : '') + '</span>';
      }
      b.innerHTML = '<span class="nm">' + esc(x.NameAr) + '<small>' + esc(x.UniversityID) + '</small>' + extra + '</span><span class="st">' + (isAbs ? 'غائب' : 'حاضر') + '</span>';
      if (d.canMark) {
        b.onclick = function () { if (M.absent[x.StudentID]) delete M.absent[x.StudentID]; else M.absent[x.StudentID] = true; M.dirty = true; renderMark(); };
      } else if (d.canOwnerEdit && x.AttendanceID) {
        b.onclick = function () {
          var to = x.Status === 'Absent' ? 'Present' : 'Absent';
          confirmSheet('تغيير «' + x.NameAr + '» إلى ' + (to === 'Absent' ? 'غائب' : 'حاضر') + ' في حصة منتهية؟ يُعاد حساب غيابه. اكتب السبب:', function (why) {
            call('attendance.ownerEdit', { attendanceId: x.AttendanceID, status: to, reason: why }).then(function (res) {
              if (!res.success) { message('bad', failText(res)); window.scrollTo(0, 0); return; }
              openMark(M.id, 'تم التغيير.' + (res.data.reviewsOpened ? ' فُتحت مراجعة حرمان.' : ''));
            });
          }, true);
        };
      } else b.disabled = true;
      box.appendChild(b);
    });
  }

  function absentIds() { return Object.keys(M.absent).filter(function (k) { return M.absent[k]; }); }

  function markSave(thenFinalize) {
    var btn = thenFinalize ? el('mFinalize') : el('mSave');
    return busyButton(btn, call('attendance.save', { sessionId: M.id, absentStudentIds: absentIds() }, { pageLoadedAt: M.data.loadedAt })).then(function (res) {
      if (!res.success) {
        var stale = res.errorCode === 'CONCURRENT_MODIFICATION';
        message('bad', failText(res) + fieldNote(res) + (stale ? '<br>أُعيد تحميل القائمة كما حفظها زميلك. راجعها وسجّل الغياب مرة أخرى.' : ''));
        window.scrollTo(0, 0);
        if (stale) openMark(M.id, '');
        return false;
      }
      M.dirty = false;
      if (thenFinalize) return true;
      return openMark(M.id, 'تم حفظ الغياب: ' + res.data.absentCount + ' غائب، ' + res.data.presentCount + ' حاضر.').then(function () { return true; });
    });
  }

  function markFinalize() {
    var abs = absentIds().length;
    confirmSheet('إنهاء الحصة بـ ' + abs + ' غائب؟ يُحفظ الغياب الظاهر الآن، وبعد الإنهاء لا يتغير إلا من مالك النظام.', function () {
      markSave(true).then(function (ok) {
        if (!ok) return;
        busyButton(el('mFinalize'), call('sessions.finalize', { sessionId: M.id })).then(function (res) {
          if (!res.success) { message('bad', failText(res) + fieldNote(res)); window.scrollTo(0, 0); return; }
          var t = 'انتهت الحصة: ' + res.data.absentCount + ' غائب من ' + res.data.marks + '.';
          if (res.data.reviewsOpened) t += ' فُتحت ' + res.data.reviewsOpened + ' مراجعة حرمان (تجاوز حد الغياب).';
          openMark(M.id, t + (warningsText(res) ? '<br>' + warningsText(res) : ''));
        });
      });
    });
  }

  function markLeave() {
    var back = function () { M.dirty = false; message(); openEntity(M.backTo || 'myclasses'); };
    if (M.dirty) confirmSheet('لم تحفظ الغياب الذي سجلته. الخروج بدون حفظ؟', back); else back();
  }

  // ------------------------------------------------------------------ confirmation sheet
  var confirmAction = null, confirmNeedsReason = false;
  function confirmSheet(text, action, withReason) {
    el('confirmText').textContent = dmyText(text);
    confirmAction = action; confirmNeedsReason = !!withReason;
    el('confirmReason').hidden = !withReason; el('confirmReason').value = '';
    el('overlay').style.display = 'flex';
    if (withReason) el('confirmReason').focus();
  }
  function closeSheet() { el('overlay').style.display = 'none'; confirmAction = null; }

  // ------------------------------------------------------------------ field errors on forms
  function showFieldErrors(res, map) {
    Object.keys(map).forEach(function (k) { el(map[k]).textContent = ''; });
    (res.fieldErrors || []).forEach(function (f) {
      if (map[f.field]) el(map[f.field]).textContent = dmyText(FIELD_AR[f.code] || f.message || f.code);
    });
  }

  // ------------------------------------------------------------------ wiring
  function wire() {
    el('btnOut').onclick = function () { signOut(); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (b) {
      b.onclick = function () {
        message();
        var go = b.getAttribute('data-go');
        if (go === 'home') loadHome(); else if (go === 'accounts') openAccounts(); else if (go === 'academic') openSection('academic');
      };
    });
    ROLES.forEach(function (r) {
      var o = document.createElement('option'); o.value = r; o.textContent = roleText(r); el('fRole').appendChild(o);
    });
    var t = null;
    el('fQuery').oninput = function () { clearTimeout(t); t = setTimeout(function () { loadList(1); }, 400); };
    el('fRole').onchange = function () { loadList(1); };
    el('fActive').onchange = function () { loadList(1); };
    el('btnMore').onclick = function () { busyButton(el('btnMore'), loadList(S.page + 1)); };

    el('btnNew').onclick = function () {
      message();
      el('cEmail').value = ''; el('cName').value = ''; el('cEmailErr').textContent = ''; el('cNameErr').textContent = '';
      show('vCreate');
      el('cEmail').focus();
    };
    el('btnCreate').onclick = function () {
      var input = { loginEmail: el('cEmail').value.trim() };
      if (el('cName').value.trim()) input.displayName = el('cName').value.trim();
      busyButton(el('btnCreate'), call('users.create', input)).then(function (res) {
        showFieldErrors(res, { 'input.loginEmail': 'cEmailErr', 'input.displayName': 'cNameErr' });
        if (!res.success) { message('bad', failText(res)); window.scrollTo(0, 0); return; }
        var w = warningsText(res);
        message('warn', 'تم إنشاء الحساب ' + esc(res.data.userId) + '. أضف له دوراً من الأسفل.' + (w ? '<br>' + w : ''));
        reloadCurrent(res.data.userId);
      });
    };

    el('btnSaveName').onclick = function () {
      var name = el('aName').value.trim();
      if (!name) { el('aNameErr').textContent = FIELD_AR.REQUIRED; return; }
      busyButton(el('btnSaveName'), call('users.update', { userId: S.current.UserID, displayName: name })).then(function (res) {
        showFieldErrors(res, { 'input.displayName': 'aNameErr' });
        if (res.success && !res.data.changed) { message('', 'لم يتغير شيء.'); return; }
        afterChange(res, 'تم حفظ الاسم.');
      });
    };
    el('btnGrant').onclick = function () {
      var role = el('aRoleSel').value;
      if (!role) return;
      busyButton(el('btnGrant'), call('users.grantRole', { userId: S.current.UserID, role: role })).then(function (res) {
        afterChange(res, 'تمت إضافة دور «' + roleText(role) + '».');
      });
    };
    el('btnActive').onclick = function () {
      var u = S.current, to = !u.IsActive;
      var go = function () {
        busyButton(el('btnActive'), call('users.update', { userId: u.UserID, isActive: to })).then(function (res) {
          afterChange(res, to ? 'تم تفعيل الحساب.' : 'تم إيقاف الحساب.');
        });
      };
      if (to) go(); else confirmSheet('إيقاف هذا الحساب؟ لن يتمكن صاحبه من الدخول، ويخرج من النظام في طلبه التالي. يمكن تفعيله لاحقاً.', go);
    };
    el('eAdd').onclick = function () { message(); openForm(null); };
    el('eAdd2').onclick = function () { message(); openForm(null, 'add2'); };
    el('eSearch').oninput = function () { renderEntity(); };
    el('eSave').onclick = saveForm;
    el('eCancel').onclick = function () { el('eForm').hidden = true; };
    el('confirmYes').onclick = function () {
      var a = confirmAction, why = el('confirmReason').value.trim();
      if (confirmNeedsReason && !why) { el('confirmReason').focus(); return; }
      closeSheet(); if (a) a(why);
    };
    el('mSave').onclick = function () { markSave(false); };
    el('mFinalize').onclick = markFinalize;
    el('mSearch').oninput = renderMark;
    el('mBack').onclick = function () { markLeave(); };
    el('confirmNo').onclick = closeSheet;
  }

  wire();
  startSignIn();
})();
