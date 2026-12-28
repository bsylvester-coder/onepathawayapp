// The Path of Songs: Classical laid out like the folk books (Bryant, Dec 28: "the same way we have it laid out on book 1A, 1B, 1C, 1D").
// Every level is split into books A to E, easiest first. A piece keeps its key, so its stars and old links stay with it.
const sgTone = x => SG_BOOKS.find(q => q.id === '2' + x).c;
function sgShelve(tab, x0){
  const at = SG_BOOKS.findIndex(B => (B.tab || B.id) === tab), old = SG_BOOKS.filter(B => (B.tab || B.id) === tab), out = [];
  old.forEach((B, l) => { const S = (B.songs || []).map((s, i) => s.key ? s : Object.assign(s, { key: B.id + '-' + (i + 1) })), n = Math.ceil(S.length / 5);
    'ABCDE'.split('').forEach((x, i) => { const songs = S.slice(i * n, i * n + n); if (songs.length) out.push({ id: (x0 || tab[0]) + (l + 1) + x, tab, lv: String(l + 1), sec: 'Milestone ' + (l + 1) + x, c: sgTone(x), what: B.what, songs }); }); });
  for (let i = SG_BOOKS.length - 1; i >= 0; i--) if (old.includes(SG_BOOKS[i])) SG_BOOKS.splice(i, 1);
  SG_BOOKS.splice(at, 0, ...out);
}
sgShelve('Classical');
