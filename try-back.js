/* TRY PAGE ONLY, comes out before going live: answers One Path Away's calls with made-up people, inside this browser only. */
(function () {
  var as = window.TRY_AS, name = { student: 'Maya', parent: 'Theo', teacher: 'Bryant', buyer: 'Alex' }[as], mail = { parent: 'dana@example.com', teacher: 'bryant@example.com', buyer: 'alex@example.com' }[as];
  var ok = function (d) { return Promise.resolve({ data: d, error: null }); }, no = function (m) { return Promise.resolve({ data: null, error: { message: m } }); };
  var ses = mail ? { user: { id: 'try-' + as, email: mail } } : null;
  window.supabase = { createClient: function () { return {
    auth: { onAuthStateChange: function (f) { setTimeout(function () { f('INITIAL_SESSION', ses); }, 0); return { data: { subscription: { unsubscribe: function () {} } } }; }, getSession: function () { return ok({ session: ses }); }, signOut: function () { location.href = 'try-back.html'; return ok({}); } },
    functions: { invoke: function () { return ok({ ok: true }); } },
    from: function (t) { var z = {}; ['select', 'eq', 'order', 'limit', 'insert', 'upsert', 'delete', 'gte', 'in', 'is'].forEach(function (n) { z[n] = function () { return z; }; }); z.then = function (a, b) { return ok(t === 'opa_profiles' ? [{ id: 'p1', username: name, created_at: '2026-01-01' }] : []).then(a, b); }; return z; },
    rpc: function (n) {
      if (/^portal_/.test(n)) return as === 'buyer' ? no('no_access') : ok([]);
      if (n === 'opa_is_member') return ok(true); if (n === 'opa_is_teacher') return ok(as === 'teacher'); if (n === 'opa_room_on') return ok(as !== 'buyer'); if (n === 'opa_my_plan') return ok({ buyer: as === 'buyer', active: as === 'buyer' });
      return ok(/^opa_code_/.test(n) ? { ok: true, id: 'try-student', username: name, rows: [] } : null);
    } }; } };
})();
