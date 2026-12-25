// The First Steps lesson videos. The files in /lessons/*.bin are locked (AES-256-CTR), because this project's code can be
// read by anyone. The app gets the key only after sign-in and hands it over in a cookie that is sent to this address alone;
// this function unlocks the part of the video the player asks for and sends it on. It keeps nothing and holds no key.
const CHECK = '541d9e71168449020567ca69e61be5d3'; // the start of sha256(key + ':check'), so a wrong key gets a plain no
const NAME = /^[a-z0-9-]{1,40}$/;
const enc = new TextEncoder();
const sha = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const hex = a => [...a].map(b => b.toString(16).padStart(2, '0')).join('');
const no = (status, text) => new Response(text, { status, headers: { 'content-type': 'text/plain', 'cache-control': 'no-store' } });

export default async req => {
  const url = new URL(req.url), name = url.pathname.split('/').pop().replace(/\.mp4$/, '');
  if (req.method !== 'GET' && req.method !== 'HEAD') return no(405, 'no');
  const k = (/(?:^|;\s*)lk=([0-9a-f]{64})(?:;|$)/.exec(req.headers.get('cookie') || '') || [])[1];
  if (!NAME.test(name) || !k || hex(await sha(k + ':check')).slice(0, 32) !== CHECK) return no(403, 'Sign in to One Path Away to watch this lesson.');

  // which part the player wants, moved back to the start of a 16-byte block
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''), from = m ? +m[1] : 0, start = from - from % 16;
  const src = await fetch(new URL('/lessons/' + name + '.bin', url), { headers: { range: 'bytes=' + start + '-' + (m && m[2] ? m[2] : ''), 'accept-encoding': 'identity' } });
  if (src.status === 416) return new Response(null, { status: 416, headers: { 'content-range': src.headers.get('content-range') || 'bytes */*' } });
  if (!src.ok || !src.body) return no(src.status === 404 ? 404 : 502, 'This lesson did not load.');
  const part = src.status === 206, size = part ? +src.headers.get('content-range').split('/')[1] : +src.headers.get('content-length');
  if (!size) return no(502, 'This lesson did not load.');
  if (from >= size) return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + size } });
  const to = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;

  const head = { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, no-store', 'content-length': String(to - from + 1), 'x-robots-tag': 'noindex' };
  if (m) head['content-range'] = 'bytes ' + from + '-' + to + '/' + size;
  if (req.method === 'HEAD') { src.body.cancel(); return new Response(null, { status: m ? 206 : 200, headers: head }); }

  const key = await crypto.subtle.importKey('raw', Uint8Array.from(k.match(/../g), h => parseInt(h, 16)), 'AES-CTR', false, ['decrypt']);
  const iv = (await sha('lesson:' + name)).slice(0, 16); iv.fill(0, 12);
  const unlock = async (bytes, at) => { const c = iv.slice(); new DataView(c.buffer).setUint32(12, at / 16); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-CTR', counter: c, length: 32 }, key, bytes)); };
  let at = part ? start : 0, rest = new Uint8Array(0); // at: where rest begins in the file
  const send = (out, base, ctl) => { const a = Math.max(0, from - base), b = Math.min(out.length, to + 1 - base); if (b > a) ctl.enqueue(out.subarray(a, b)); };
  const body = src.body.pipeThrough(new TransformStream({
    async transform(x, ctl) {
      if (at > to) return;
      const all = new Uint8Array(rest.length + x.length); all.set(rest); all.set(x, rest.length);
      const n = all.length - all.length % 16; rest = all.slice(n);
      if (n) { const base = at; at += n; if (at > start) send(await unlock(all.subarray(0, n), base), base, ctl); }
    },
    async flush(ctl) { if (rest.length && at <= to) send(await unlock(rest, at), at, ctl); }
  }));
  return new Response(body, { status: m ? 206 : 200, headers: head });
};
export const config = { path: '/lessons/play/*' };
