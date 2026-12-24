// PREVIEW ONLY, comes out before going live. The two frames on try.html use this in place of the real sign-in and database:
// made-up students, kept in that page's memory. Nothing is read from or sent to the real server.
(() => {
const S = parent.tryStore, teacher = window.name === 'opaTry-teacher', me = teacher ? S.profiles[0] : S.profiles[1];
try { ['opaCode', 'opaProfile:' + me.user].forEach(k => localStorage.removeItem(k)); localStorage.setItem('opaProfile:' + me.user, me.id); localStorage.removeItem('opaMine:' + me.id); Object.keys(localStorage).filter(k => k.startsWith('opaPlace:')).forEach(k => localStorage.removeItem(k)); } catch (e) {}
const user = { id: me.user, email: me.email }, session = { user, access_token: 'try' }, now = () => new Date().toISOString(), copy = x => x === undefined ? null : JSON.parse(JSON.stringify(x));
const F = {
  opa_is_member: () => true, opa_is_teacher: () => teacher, opa_my_plan: () => ({ buyer: false }), opa_room_on: () => false, opa_code_list: () => [], opa_teacher_signins: () => [], opa_room_list: () => [], opa_room_default: () => true
};
const of = pid => S.of(pid), list = l => l && l.list && { ...l.list }, talk = l => l.messages.map(m => ({ id: m.id, mine: m.mine, body: m.body, at: m.at, seen: m.seen })), say = (l, mine, body) => { l.messages.push({ id: ++S.n, mine, body, at: now(), seen: false }); };
if (!teacher) Object.assign(F, {
  opa_mine: () => { const l = of(me.id); return { ok: true, messages_on: l.on, list: list(l), talked: l.messages.length > 0, unread: l.messages.filter(m => m.mine && !m.seen).length }; },
  opa_mine_done: a => { const l = of(me.id).list; if (!l || l.id !== a.p_list) return { ok: false, reason: 'list' }; l.done = l.done.filter(x => x !== a.p_item); if (a.p_on) l.done.push(a.p_item); return { ok: true }; },
  opa_mine_talk: () => { const l = of(me.id); l.messages.forEach(m => { if (m.mine) m.seen = true; }); return { ok: true, messages_on: l.on, messages: talk(l) }; },
  opa_mine_send: a => { const l = of(me.id); if (!l.on) return { ok: false, reason: 'off' }; say(l, false, a.p_body); S.changed('teacher'); return { ok: true }; }
});
else Object.assign(F, {
  opa_teach_all: () => S.profiles.slice(1).map(p => { const l = of(p.id), m = l.messages.at(-1); return { profile: p.id, learner: p.id, messages_on: l.on, unread: l.messages.filter(x => !x.mine && !x.seen).length, last: m ? { body: m.body, at: m.at, mine: m.mine } : null, shared_at: l.list ? l.list.shared_at : null, due: l.list ? l.list.due : null, total: l.list ? l.list.items.length : null, done: l.list ? l.list.done.length : 0, draft: !!l.draft }; }),
  opa_teach_one: a => { const l = of(a.p_profile), r = { ok: true, learner: a.p_profile, messages_on: l.on, list: list(l), draft: l.draft, messages: talk(l), readers: [S.profiles.find(p => p.id === a.p_profile).email], code: false }; if (a.p_seen) l.messages.forEach(m => { if (!m.mine) m.seen = true; }); return r; },
  opa_teach_list: a => { const l = of(a.p_profile), d = { items: a.p_items, note: a.p_note, due: a.p_due }; if (!a.p_share) { l.draft = d; return { ok: true }; } const was = l.list ? l.list.done : []; l.list = { id: 'list' + (++S.n), ...d, shared_at: now(), done: a.p_items.filter(i => was.includes(i.id)).map(i => i.id) }; l.draft = null; S.changed('student'); return { ok: true }; },
  opa_teach_drop: a => { const l = of(a.p_profile); l[a.p_what === 'list' ? 'list' : 'draft'] = null; S.changed('student'); return { ok: true }; },
  opa_teach_reply: a => { say(of(a.p_profile), true, a.p_body); S.changed('student'); return { ok: true }; },
  opa_teach_messages: a => { of(a.p_profile).on = a.p_on; S.changed('student'); return { ok: true }; }, opa_teach_join: () => ({ ok: true })
});
const TABLES = { opa_profiles: () => S.profiles.map(p => ({ id: p.id, email: p.email, username: p.username, created_at: '2026-12-01T12:00:00Z' })) };
// enough of the database's own way of asking: every filter gives the chain back, and waiting on it gives the rows
const from = t => { let rows = (TABLES[t] || (() => []))(); const q = new Proxy({}, { get: (o, k) => k === 'then' ? (ok, no) => Promise.resolve({ data: copy(rows), error: null }).then(ok, no) : k === 'eq' ? (c, v) => { rows = rows.filter(r => !(c in r) || r[c] === v); return q; } : () => q }); return q; };
window.supabase = { createClient: () => ({
  auth: { getSession: async () => ({ data: { session } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: async () => ({}) },
  rpc: async (fn, a) => F[fn] ? { data: copy(F[fn](a || {})), error: null } : { data: null, error: { message: 'not in the try-out' } },
  from, functions: { invoke: async () => ({ data: { ok: true }, error: null }) }
}) };
addEventListener('load', () => setTimeout(() => { if (!teacher && window.opaMine) opaMine.opened(); }, 600)); // in the app this happens as the intro ends
window.tryAgain = () => { if (window.opaMine && typeof opaUser !== 'undefined' && opaUser) opaMine.check(); };
})();
